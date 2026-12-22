import {
  effect,
  inject,
  Injectable,
  Injector,
  signal,
  untracked
} from '@angular/core';
import { ConfirmationService, DialogRef, DialogService } from '@logigator/ui';
import { DialogId } from '../../analytics/analytics.mapping';
import { CustomComponentRegistry } from '../../components/custom/custom-component-registry.service';
import { CustomComponentService } from '../../custom-component/custom-component.service';
import { LoggingService } from '../../logging/logging.service';
import { ToastService } from '../../logging/toast.service';
import { BrowserComponentStore } from '../../persistence/browser/browser-component.store';
import { BrowserProjectStore } from '../../persistence/browser/browser-project.store';
import { buildProject } from '../../persistence/circuit-builder';
import { CircuitFileService } from '../../persistence/file/circuit-file.service';
import { warnSkippedCustoms } from '../../persistence/load-warnings';
import { PersistenceService } from '../../persistence/persistence.service';
import {
  type ProjectMetadata,
  ProjectMetadataStore
} from '../../persistence/project-metadata.store';
import type { RecoveryCopy } from '../../persistence/recovery/recovery-copy.store';
import { RecoveryService } from '../../persistence/recovery/recovery.service';
import { ServerPersistenceGateway } from '../../persistence/server/server-persistence.gateway';
import { Project } from '../../project/project';
import { ProjectService } from '../../project/project.service';
import { TranslationService } from '../../translation/translation.service';
import { UserService } from '../../user/user.service';
import { WorkMode } from '../../work-mode/work-mode.enum';
import { WorkModeService } from '../../work-mode/work-mode.service';
import { DiscardChangesService } from '../discard-changes.service';
import { RecoveryDialogComponent } from '../dialogs/recovery-dialog/recovery-dialog.component';

/** Where a restored circuit goes. */
interface RestoreTarget {
  metadata: ProjectMetadata;
  /** Set for a component. */
  masterTypeId?: number;
  /**
   * The document the copy was based on is gone or was changed since, so the
   * circuit comes back as a new one beside it.
   */
  separate: boolean;
}

/**
 * Offers the unsaved circuits that closed tabs left behind and restores or
 * discards them. The copies themselves are {@link RecoveryService}'s.
 */
@Injectable({ providedIn: 'root' })
export class RecoveryCoordinatorService {
  private readonly recovery = inject(RecoveryService);
  private readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);
  private readonly metadataStore = inject(ProjectMetadataStore);
  private readonly persistence = inject(PersistenceService);
  private readonly customComponents = inject(CustomComponentService);
  private readonly circuitFile = inject(CircuitFileService);
  private readonly browserProjects = inject(BrowserProjectStore);
  private readonly browserComponents = inject(BrowserComponentStore);
  private readonly server = inject(ServerPersistenceGateway);
  private readonly registry = inject(CustomComponentRegistry);
  private readonly workMode = inject(WorkModeService);
  private readonly discardChanges = inject(DiscardChangesService);
  private readonly dialogService = inject(DialogService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly translation = inject(TranslationService);
  private readonly toast = inject(ToastService);
  private readonly logging = inject(LoggingService);
  private readonly injector = inject(Injector);

  private readonly _offers = signal<readonly RecoveryCopy[]>([]);
  /** The copies the current user can restore, newest first. */
  readonly offers = this._offers.asReadonly();

  private _dialog: DialogRef<void, RecoveryDialogComponent> | null = null;
  private _refreshRun = 0;
  private _restoring = false;

  /**
   * Offers what is there, and again whenever another account signs in, since a
   * cloud document's copy shows only to the account it belongs to.
   */
  async start(): Promise<void> {
    try {
      await this.recovery.purgeExpired();
    } catch (err) {
      this.logging.debug(err, 'RecoveryCoordinatorService');
      return; // browser storage is unavailable, so there is nothing to offer
    }
    effect(
      () => {
        this.userService.user();
        untracked(() => void this._offerNew());
      },
      { injector: this.injector }
    );
  }

  openDialog(): void {
    if (this._dialog) return;
    this._dialog = this.dialogService.open(RecoveryDialogComponent, {
      header: this.translation.translate('recoveryDialog.header'),
      width: '36rem',
      modal: true,
      closable: true,
      telemetryId: DialogId.Recovery,
      data: {
        offers: this.offers,
        restore: (copy) => void this.restore(copy),
        discard: (copy) => this._confirmDiscard(copy)
      }
    });
    this._dialog.onClose.subscribe(() => {
      this._dialog = null;
      void this._postponeAll();
    });
  }

  /** Resolves whether the copy was restored. */
  async restore(offer: RecoveryCopy): Promise<boolean> {
    if (this._restoring) return false;
    this._restoring = true;
    try {
      return await this._restore(offer);
    } finally {
      this._restoring = false;
    }
  }

  private async _restore(offer: RecoveryCopy): Promise<boolean> {
    if (!(await this._mayReplaceOpen(offer))) return false;

    let copy: RecoveryCopy | undefined;
    try {
      copy = await this.recovery.claim(offer);
      if (!copy) {
        this.toast.warn(
          this.translation.translate('recoveryDialog.gone'),
          'RecoveryCoordinatorService'
        );
        this._drop(offer);
        return false;
      }
      await this._open(copy);
    } catch (err) {
      if (copy) {
        await this.recovery
          .release(copy, offer.tabId)
          .catch(() => undefined /* the store failed, as reported below */);
      }
      this.toast.error(
        this.translation.translate('recoveryDialog.restoreFailed'),
        'RecoveryCoordinatorService',
        err
      );
      return false;
    }
    this._drop(offer);
    // Restoring a second project would replace this one, so the others wait in
    // the menu.
    this._dialog?.close();
    return true;
  }

  async discard(copy: RecoveryCopy): Promise<void> {
    try {
      await this.recovery.discard(copy);
      this._drop(copy);
    } catch (err) {
      this.toast.error(
        this.translation.translate('recoveryDialog.discardFailed'),
        'RecoveryCoordinatorService',
        err
      );
    }
    if (this.offers().length === 0) this._dialog?.close();
  }

  private async _offerNew(): Promise<void> {
    const run = ++this._refreshRun;
    let offers: RecoveryCopy[];
    try {
      offers = await this.recovery.listAbandoned();
    } catch (err) {
      this.logging.debug(err, 'RecoveryCoordinatorService');
      offers = [];
    }
    // The account may have changed while the store was read.
    if (run !== this._refreshRun) return;
    this._offers.set(offers);
    if (offers.length === 0) this._dialog?.close();
    else if (offers.some(({ postponed }) => !postponed)) this.openDialog();
  }

  private _confirmDiscard(copy: RecoveryCopy): void {
    this.confirmation.confirm({
      header: this.translation.translate('recoveryDialog.discardHeader'),
      message: this.translation.translate('recoveryDialog.discardMessage', {
        name: copy.metadata.name
      }),
      acceptButtonProps: { severity: 'danger' },
      acceptLabel: this.translation.translate('recoveryDialog.discard'),
      rejectButtonProps: { severity: 'secondary', outlined: true },
      rejectLabel: this.translation.translate('common.cancel'),
      accept: () => void this.discard(copy)
    });
  }

  private async _postponeAll(): Promise<void> {
    try {
      for (const copy of this.offers()) {
        if (!copy.postponed) await this.recovery.postpone(copy);
      }
    } catch (err) {
      this.logging.debug(err, 'RecoveryCoordinatorService');
    }
  }

  private _drop(copy: RecoveryCopy): void {
    this._offers.update((offers) => offers.filter(({ id }) => id !== copy.id));
  }

  /** Asks before the restored circuit takes the place of unsaved work. */
  private async _mayReplaceOpen(copy: RecoveryCopy): Promise<boolean> {
    if (this._goesToMain(copy.metadata)) {
      return this.discardChanges.confirmDiscardMain();
    }
    const open = this.projectService
      .openComponents()
      .find(
        (project) =>
          this.metadataStore.getMetadata(project)?.id === copy.metadata.id
      );
    if (!open || !this.metadataStore.isDirty(open)) return true;
    this.toast.warn(
      this.translation.translate('recoveryDialog.componentOpen'),
      'RecoveryCoordinatorService'
    );
    return false;
  }

  /** A component goes to a tab unless it is itself the main document. */
  private _goesToMain(metadata: ProjectMetadata): boolean {
    if (metadata.type === 'project') return true;
    const main = this.projectService.mainProject();
    return !!main && this.metadataStore.getMetadata(main)?.id === metadata.id;
  }

  private async _open(copy: RecoveryCopy): Promise<void> {
    const { attribution, components, wires, skippedCustom } =
      this.circuitFile.fromJson(await this.recovery.contentOf(copy));
    warnSkippedCustoms(
      this.toast,
      this.translation,
      skippedCustom,
      'RecoveryCoordinatorService'
    );
    const project = buildProject(components, wires);
    let target: RestoreTarget;
    try {
      target =
        copy.metadata.type === 'comp'
          ? await this._componentTarget(copy)
          : await this._projectTarget(copy);
    } catch (err) {
      project.destroy();
      throw err;
    }
    const metadata = { ...target.metadata, attribution };

    if (target.masterTypeId !== undefined && !this._goesToMain(metadata)) {
      // The tab opens for editing, which a running simulation rules out.
      if (this.workMode.mode() === WorkMode.SIMULATION) {
        this.workMode.setMode(WorkMode.PAN);
      }
      this.customComponents.openRestoredEditor(
        project,
        metadata,
        target.masterTypeId
      );
    } else {
      this.persistence.openRestoredAsMain(
        project,
        metadata,
        target.masterTypeId
      );
    }
    this.recovery.adopt(project, copy);

    this.toast.success(
      this.translation.translate(
        !target.separate
          ? 'recoveryDialog.restored'
          : metadata.type === 'comp'
            ? 'recoveryDialog.restoredAsNewComponent'
            : 'recoveryDialog.restoredAsNewProject'
      ),
      'RecoveryCoordinatorService'
    );
    if (target.separate && metadata.type === 'comp') {
      await this._saveNewComponent(project);
    }
  }

  /**
   * A new library entry needs its record, or it could not be opened again after
   * its tab is closed. A failure is toasted by the save, and the circuit keeps
   * its copy.
   */
  private async _saveNewComponent(project: Project): Promise<void> {
    await this.persistence.saveProject(project).catch(() => undefined);
  }

  private async _projectTarget({
    metadata
  }: RecoveryCopy): Promise<RestoreTarget> {
    // An untouched draft has nothing it could be out of step with.
    if (!metadata.id) return { metadata, separate: false };

    const unchanged =
      metadata.source === 'server'
        ? // One changed in the meantime conflicts on save, by its version.
          !(await this.server.isDeleted('project', metadata.id))
        : (await this.browserProjects.get(metadata.id))?.lastEdited ===
          metadata.storedAt;
    if (unchanged) return { metadata, separate: false };

    return {
      metadata: {
        id: '',
        name: metadata.name,
        type: 'project',
        source: 'browser',
        visibility: 'private'
      },
      separate: true
    };
  }

  private async _componentTarget({
    metadata,
    component
  }: RecoveryCopy): Promise<RestoreTarget> {
    const { id, name, version, link, visibility } = metadata;
    const known = this.registry.masterTypeIdForId(id);

    if (metadata.source === 'server') {
      if (!(await this.server.isDeleted('comp', id))) {
        const masterTypeId =
          this.registry.masterTypeIdForId(id) ??
          this.registry.createMaster(
            { id, name, version, link, visibility, ...component },
            'server'
          );
        return { metadata, masterTypeId, separate: false };
      }
    } else if (!this.registry.isPromotedId(id)) {
      const record = await this.browserComponents.get(id);
      if (record && record.lastEdited === metadata.storedAt) {
        const masterTypeId =
          known ?? this.registry.createMaster(record, 'browser');
        return { metadata, masterTypeId, separate: false };
      }
    }

    const masterTypeId = this.registry.createMaster(
      { name, ...component },
      'browser'
    );
    return {
      metadata: {
        id: this.registry.idForTypeId(masterTypeId)!,
        name,
        type: 'comp',
        source: 'browser',
        visibility: 'private'
      },
      masterTypeId,
      separate: true
    };
  }
}
