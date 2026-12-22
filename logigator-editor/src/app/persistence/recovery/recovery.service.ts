import {
  DestroyRef,
  effect,
  inject,
  Injectable,
  Injector,
  untracked
} from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { decodeLgix, encodeLgix } from '@logigator/core';
import type { Action } from '../../actions/action';
import { CustomComponentRegistry } from '../../components/custom/custom-component-registry.service';
import { LoggingService } from '../../logging/logging.service';
import { Project } from '../../project/project';
import { CloudSessionService } from '../../user/cloud-session.service';
import { UserService } from '../../user/user.service';
import { whenIdle } from '../../utils/scheduling';
import { CircuitFileService } from '../file/circuit-file.service';
import {
  type ProjectMetadata,
  ProjectMetadataStore,
  type ProjectStoreChange
} from '../project-metadata.store';
import { type RecoveryCopy, RecoveryCopyStore } from './recovery-copy.store';
import { TabPresenceService } from './tab-presence.service';

/** Quiet time after an edit before its copy is written. */
const WRITE_DELAY_MS = 2000;
/** Longest an edit waits while others keep following it. */
const MAX_WRITE_DELAY_MS = 15_000;
/**
 * Serializing is synchronous. Waiting this many times its last duration keeps
 * it to about 2% of the time on a board of any size.
 */
const COST_FACTOR = 50;
const IDLE_TIMEOUT_MS = 1000;

const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

/** One changed document and its copy. */
interface TrackedProject {
  copyId: string;
  timer?: ReturnType<typeof setTimeout>;
  /** When the oldest edit not yet copied happened. */
  waitingSince?: number;
  /** What the last serialization took, in ms. */
  cost: number;
  /** Raised to abandon a write that is still running. */
  run: number;
  /** The state the copy holds, so an unchanged one is not written again. */
  written?: { dirtyVersion: number; metadata: ProjectMetadata };
}

/**
 * Keeps a copy of every document with unsaved changes in IndexedDB and deletes
 * it once the document is saved, closed or undone to its saved state. A failure
 * is logged and never shown: the copy is a safety net the user didn't ask for.
 */
@Injectable({ providedIn: 'root' })
export class RecoveryService {
  private readonly metadataStore = inject(ProjectMetadataStore);
  private readonly cloudSession = inject(CloudSessionService);
  private readonly userService = inject(UserService);
  private readonly circuitFile = inject(CircuitFileService);
  private readonly registry = inject(CustomComponentRegistry);
  private readonly copies = inject(RecoveryCopyStore);
  private readonly tabs = inject(TabPresenceService);
  private readonly logging = inject(LoggingService);
  private readonly injector = inject(Injector);

  private readonly _tracked = new Map<Project, TrackedProject>();
  /** The newest action of each document's saved state, where it is known. */
  private readonly _savedAt = new WeakMap<Project, Action | null>();
  private _attached = false;
  private _failureLogged = false;

  /** Starts keeping copies. Idempotent. */
  attach(): void {
    if (this._attached) return;
    this._attached = true;

    this.metadataStore.changes$.subscribe((change) => this._onChange(change));
    // Documents opened before this have announced themselves already.
    for (const { project } of this.metadataStore.getAllHandles()) {
      this._onChange({ project, kind: 'registered' });
    }
    // A tab that is discarded or killed gets no event later than these.
    const listeners = new AbortController();
    this.injector.get(DestroyRef).onDestroy(() => {
      listeners.abort();
      for (const { timer } of this._tracked.values()) clearTimeout(timer);
    });
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.visibilityState === 'hidden') this.flush();
      },
      listeners
    );
    window.addEventListener('pagehide', () => this.flush(), listeners);

    // A cloud document changed before the account is known has no owner to
    // record and is not copied until then.
    effect(
      () => {
        if (!this.userService.user()) return;
        untracked(() => {
          for (const [project, tracked] of this._tracked) {
            if (!tracked.written) this._schedule(project, tracked);
          }
        });
      },
      { injector: this.injector }
    );
  }

  /** Writes every outstanding copy now, for a page that may not come back. */
  flush(): void {
    for (const [project, tracked] of this._tracked) {
      void this._write(project, tracked, false);
    }
  }

  /**
   * The copies left behind by closed tabs that the current user may see, newest
   * first. A cloud document's copy is for its own account only.
   */
  async listAbandoned(): Promise<RecoveryCopy[]> {
    const userId = this.userService.user()?.id;
    return (await this._abandoned()).filter(
      ({ metadata, ownerId }) =>
        metadata.source !== 'server' ||
        (ownerId !== undefined && ownerId === userId)
    );
  }

  /** Deletes abandoned copies of any account that are past their age limit. */
  async purgeExpired(): Promise<void> {
    const limit = Date.now() - MAX_AGE_MS;
    for (const copy of await this._abandoned()) {
      if (copy.lastEdited < limit) await this.discard(copy);
    }
  }

  /**
   * Takes an abandoned copy over, so no other tab restores it as well.
   * `undefined` if it is gone or another tab was faster. It counts as new from
   * here on: if this tab ends without another edit, it is offered again.
   */
  claim(offer: RecoveryCopy): Promise<RecoveryCopy | undefined> {
    this.tabs.announce();
    return this.copies.handOver(offer.id, offer.tabId, {
      tabId: this.tabs.tabId,
      postponed: false,
      lastEdited: Date.now()
    });
  }

  /** Puts a claimed copy back as it was offered, after a restore that failed. */
  async release({
    id,
    tabId,
    postponed,
    lastEdited
  }: RecoveryCopy): Promise<void> {
    await this.copies.handOver(id, this.tabs.tabId, {
      tabId,
      postponed,
      lastEdited
    });
    this._withdrawIfDone();
  }

  /** Continues a claimed copy as the copy of the project restored from it. */
  adopt(project: Project, copy: RecoveryCopy): void {
    const tracked = this._track(project);
    tracked.copyId = copy.id;
    const metadata = this.metadataStore.getMetadata(project)!;
    if (
      metadata.source === copy.metadata.source &&
      metadata.id === copy.metadata.id
    ) {
      clearTimeout(tracked.timer);
      tracked.timer = undefined;
      tracked.waitingSince = undefined;
      tracked.written = {
        dirtyVersion: this.metadataStore.dirtyVersion(project),
        metadata
      };
    }
  }

  async discard(copy: RecoveryCopy): Promise<void> {
    await this.copies.remove(copy.id, copy.tabId);
  }

  async postpone(copy: RecoveryCopy): Promise<void> {
    await this.copies.postpone(copy.id, copy.tabId);
  }

  /** The document a copy holds, as JSON. */
  async contentOf({ content }: RecoveryCopy): Promise<string> {
    return typeof content === 'string' ? content : await decodeLgix(content);
  }

  private async _abandoned(): Promise<RecoveryCopy[]> {
    const copies = await this.copies.list();
    if (copies.length === 0) return [];
    const open = await this.tabs.openTabs();
    return copies.filter(({ tabId }) => !open.has(tabId));
  }

  private _onChange({ project, kind }: ProjectStoreChange): void {
    if (kind === 'removed') {
      this._forget(project);
      return;
    }
    if (!this.metadataStore.isDirty(project)) {
      if (kind === 'registered' || kind === 'saved') {
        this._savedAt.set(project, project.actionManager.topDone);
      }
      this._forget(project);
      return;
    }
    if (kind === 'edited') {
      if (this._savedAt.get(project) === project.actionManager.topDone) {
        this._forget(project);
        return;
      }
    } else {
      // Either the board changed outside the history, or a save wrote a state
      // that edits have already left. No undo leads back to the saved state.
      this._savedAt.delete(project);
    }
    this._schedule(project, this._track(project));
  }

  private _track(project: Project): TrackedProject {
    let tracked = this._tracked.get(project);
    if (!tracked) {
      tracked = { copyId: uuidv4(), cost: 0, run: 0 };
      this._tracked.set(project, tracked);
      this.tabs.announce();
    }
    return tracked;
  }

  private _forget(project: Project): void {
    const tracked = this._tracked.get(project);
    if (!tracked) return;
    clearTimeout(tracked.timer);
    tracked.run++;
    this._tracked.delete(project);
    // Also when nothing is known to be written: a write may just be landing.
    this.copies
      .remove(tracked.copyId, this.tabs.tabId)
      .catch((err: unknown) => this._logFailure(err))
      .finally(() => this._withdrawIfDone());
  }

  private _withdrawIfDone(): void {
    if (this._tracked.size === 0) this.tabs.withdraw();
  }

  private _schedule(project: Project, tracked: TrackedProject): void {
    const now = Date.now();
    tracked.waitingSince ??= now;
    const delay = Math.max(WRITE_DELAY_MS, tracked.cost * COST_FACTOR);
    const latest =
      tracked.waitingSince +
      Math.max(MAX_WRITE_DELAY_MS, tracked.cost * COST_FACTOR);
    clearTimeout(tracked.timer);
    tracked.timer = setTimeout(
      () => void this._writeWhenIdle(project, tracked),
      Math.max(0, Math.min(now + delay, latest) - now)
    );
  }

  private async _writeWhenIdle(
    project: Project,
    tracked: TrackedProject
  ): Promise<void> {
    const run = tracked.run;
    await whenIdle(IDLE_TIMEOUT_MS);
    if (tracked.run === run) await this._write(project, tracked, true);
  }

  private async _write(
    project: Project,
    tracked: TrackedProject,
    compress: boolean
  ): Promise<void> {
    const metadata = this.metadataStore.getMetadata(project);
    if (!metadata) return;
    const dirtyVersion = this.metadataStore.dirtyVersion(project);
    if (
      tracked.written?.dirtyVersion === dirtyVersion &&
      tracked.written.metadata === metadata
    ) {
      return;
    }
    if (project.actionManager.locked) {
      // A drag session holds elements outside the board.
      tracked.waitingSince = undefined;
      this._schedule(project, tracked);
      return;
    }
    const ownerId =
      metadata.source === 'server'
        ? this.cloudSession.ownerOf(project)
        : undefined;
    if (metadata.source === 'server' && ownerId === undefined) return;

    clearTimeout(tracked.timer);
    tracked.timer = undefined;
    tracked.waitingSince = undefined;
    const run = ++tracked.run;
    try {
      const start = performance.now();
      const json = this.circuitFile.toJson(
        project,
        metadata.name,
        metadata.attribution
      );
      tracked.cost = performance.now() - start;
      const component = this._componentDetails(metadata);
      const content = compress ? await encodeLgix(json) : json;
      if (tracked.run !== run) return;
      // Counts at once here: `visibilitychange` and `pagehide` both flush.
      if (!compress) tracked.written = { dirtyVersion, metadata };

      const copy: RecoveryCopy = {
        id: tracked.copyId,
        lastEdited: Date.now(),
        tabId: this.tabs.tabId,
        postponed: false,
        ownerId,
        metadata,
        component,
        content
      };
      if (!(await this.copies.write(copy))) {
        // Another tab restored this copy while the browser had this one
        // suspended. Both go on, each with its own.
        if (tracked.run !== run) return;
        tracked.copyId = uuidv4();
        await this.copies.write({ ...copy, id: tracked.copyId });
      }
      if (tracked.run === run) tracked.written = { dirtyVersion, metadata };
    } catch (err) {
      if (tracked.run === run) tracked.written = undefined;
      this._logFailure(err);
    }
  }

  private _componentDetails(
    metadata: ProjectMetadata
  ): RecoveryCopy['component'] {
    if (metadata.type !== 'comp') return undefined;
    const typeId = this.registry.masterTypeIdForId(metadata.id);
    const master =
      typeId !== undefined ? this.registry.getDefinition(typeId) : undefined;
    return {
      symbol: master?.symbol ?? '',
      description: master?.description ?? ''
    };
  }

  /** Once per session: a full or blocked store fails on every edit. */
  private _logFailure(err: unknown): void {
    if (this._failureLogged) return;
    this._failureLogged = true;
    this.logging.warn(err, 'RecoveryService');
  }
}
