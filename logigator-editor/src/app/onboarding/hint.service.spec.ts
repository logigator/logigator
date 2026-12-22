import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApplicationRef, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Subject } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { configureTestBed } from '../../testing/configure-test-bed';
import { ProjectService } from '../project/project.service';
import { ConsentService } from '../consent/consent.service';
import { DocumentationService } from '../documentation/documentation.service';
import { SimulationService } from '../simulation/simulation.service';
import { WorkModeService } from '../work-mode/work-mode.service';
import { WorkMode } from '../work-mode/work-mode.enum';
import { PortTapOutcome, Project } from '../project/project';
import {
  ProjectMetadata,
  ProjectMetadataStore
} from '../persistence/project-metadata.store';
import { OnboardingService } from './onboarding.service';
import { HintService } from './hint.service';
import { OnboardingTargetRegistry } from './onboarding-target-registry.service';
import { EditorSettingsService } from '../settings/editor-settings.service';

function popover(): Element | null {
  return document.querySelector('.cdk-overlay-container app-hint-popover');
}

function popoverCount(): number {
  return document.querySelectorAll('.cdk-overlay-container app-hint-popover')
    .length;
}

function pressEscape(): void {
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
  );
}

/** A floated overlay sits in a global wrapper; an anchored one does not. */
function isFloating(): boolean {
  return !!popover()?.closest('.cdk-global-overlay-wrapper');
}

/** A stand-in for the active project, exposing just the streams HintService taps. */
function makeFakeProject() {
  return {
    componentCount: 0,
    pasteRequest$: new Subject<unknown>(),
    portTap$: new Subject<PortTapOutcome>(),
    selectionManager: {
      selectionChange$: new Subject<void>(),
      selectedComponents: new Set<unknown>(),
      selectedWires: new Set<unknown>()
    }
  };
}

describe('HintService', () => {
  let workMode: WorkModeService;
  let onboarding: OnboardingService;
  let activeProject: WritableSignal<ReturnType<typeof makeFakeProject> | null>;
  let docsOpen: ReturnType<typeof vi.fn>;
  let conflictShown$: Subject<void>;
  let consentPending: WritableSignal<boolean>;

  const tick = () => TestBed.inject(ApplicationRef).tick();
  const enterWireTool = () => {
    workMode.setMode(WorkMode.WIRE_TOOL);
    tick();
  };
  /** Opens a component editor, which serves the (non-tool) ports hint. */
  const openComponentEditor = () => {
    const project = makeFakeProject();
    TestBed.inject(ProjectMetadataStore).register(
      project as unknown as Project,
      { type: 'comp' } as ProjectMetadata,
      false
    );
    activeProject.set(project);
    tick();
    return project;
  };
  /** Enters simulation, which serves the sim-controls hint. */
  const enterSimulation = () => {
    workMode.setSimulationMode(true);
    tick();
  };
  const selectTwo = (project: ReturnType<typeof makeFakeProject>) => {
    project.selectionManager.selectedComponents.add({});
    project.selectionManager.selectedWires.add({});
    project.selectionManager.selectionChange$.next();
    tick();
  };

  beforeEach(async () => {
    localStorage.clear();
    activeProject = signal<ReturnType<typeof makeFakeProject> | null>(null);
    conflictShown$ = new Subject<void>();
    consentPending = signal(false);
    configureTestBed([
      {
        provide: ProjectService,
        useValue: { mainProject: () => ({ componentCount: 0 }), activeProject }
      },
      {
        provide: DocumentationService,
        useValue: { open: (docsOpen = vi.fn()) }
      },
      { provide: SimulationService, useValue: { conflictShown$ } },
      { provide: ConsentService, useValue: { pending: consentPending } }
    ]);
    const transloco = TestBed.inject(TranslocoService);
    await firstValueFrom(transloco.load('en'));
    transloco.setActiveLang('en');

    TestBed.inject(HintService); // subscribes to triggers
    workMode = TestBed.inject(WorkModeService);
    onboarding = TestBed.inject(OnboardingService);
    tick();
  });

  afterEach(() => {
    document.querySelector('.cdk-overlay-container')?.remove();
    localStorage.clear();
  });

  it('shows the wire hint on first wire-tool entry and marks it seen', () => {
    enterWireTool();
    expect(popover()).not.toBeNull();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(true);
  });

  it('does not show a hint twice', () => {
    enterWireTool();
    workMode.setMode(WorkMode.PAN); // dismisses the showing hint
    tick();
    expect(popover()).toBeNull();

    enterWireTool(); // already seen
    expect(popover()).toBeNull();
  });

  it('is suppressed while a tutorial is running', () => {
    onboarding.startTutorial('getting-started');
    enterWireTool();
    expect(popover()).toBeNull();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(false);
    onboarding.skipCurrent();
  });

  it('is suppressed when tips are turned off', () => {
    onboarding.disableAllTips();
    enterWireTool();
    expect(popover()).toBeNull();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(false);
  });

  // A hint's target can enter the DOM only after its trigger fires; the
  // reactive registry read anchors it once the element registers.
  it('anchors a hint to its target element when the target is registered', () => {
    const wire = document.createElement('div');
    document.body.appendChild(wire);
    TestBed.inject(OnboardingTargetRegistry).register('tool-wire', wire);

    enterWireTool();

    expect(popover()).not.toBeNull();
    expect(isFloating()).toBe(false); // anchored to the target, not floated

    wire.remove();
  });

  it('floats a hint bottom-centre when its target is not registered', () => {
    enterWireTool(); // no tool-wire registered

    expect(popover()).not.toBeNull();
    expect(isFloating()).toBe(true);
  });

  it('re-anchors a floating hint once its target registers later', () => {
    enterWireTool(); // target not registered yet → floats
    expect(isFloating()).toBe(true);

    // The target appears later, as the sim controls do.
    const wire = document.createElement('div');
    document.body.appendChild(wire);
    TestBed.inject(OnboardingTargetRegistry).register('tool-wire', wire);
    tick(); // the per-hint effect re-runs on the registry change

    expect(isFloating()).toBe(false); // now anchored to the element
    wire.remove();
  });

  // Floating is for a target that has not appeared yet. Losing one the hint had
  // already anchored to means its surface closed, so the hint goes with it.
  it('dismisses an anchored hint once its target leaves the DOM', async () => {
    const registry = TestBed.inject(OnboardingTargetRegistry);
    const wire = document.createElement('div');
    document.body.appendChild(wire);
    registry.register('tool-wire', wire);

    enterWireTool();
    expect(isFloating()).toBe(false);

    registry.unregister('tool-wire', wire);
    wire.remove();
    tick();
    await Promise.resolve(); // the deferred re-check

    expect(popover()).toBeNull();
  });

  // A merely re-created anchor unregisters and registers again; the hint
  // follows it rather than reading the loss as a close.
  it('re-anchors an anchored hint to a re-created target', async () => {
    const registry = TestBed.inject(OnboardingTargetRegistry);
    const wire = document.createElement('div');
    document.body.appendChild(wire);
    registry.register('tool-wire', wire);

    enterWireTool();
    expect(isFloating()).toBe(false);

    registry.unregister('tool-wire', wire);
    wire.remove();
    const replacement = document.createElement('div');
    document.body.appendChild(replacement);
    registry.register('tool-wire', replacement);
    tick();
    await Promise.resolve();

    expect(popover()).not.toBeNull();
    expect(isFloating()).toBe(false);
    replacement.remove();
  });

  it('shows the selection hint only once two or more elements are selected', () => {
    const project = makeFakeProject();
    activeProject.set(project);
    tick();

    // A single-element selection is below the threshold — no hint yet.
    project.selectionManager.selectedComponents.add({});
    project.selectionManager.selectionChange$.next();
    tick();
    expect(popover()).toBeNull();

    // A second element crosses the threshold.
    project.selectionManager.selectedWires.add({});
    project.selectionManager.selectionChange$.next();
    tick();
    expect(popover()).not.toBeNull();
    expect(onboarding.hasSeenHint('selection-actions')).toBe(true);
  });

  it('shows the ports hint when a custom-component editor becomes active', () => {
    const project = makeFakeProject();
    TestBed.inject(ProjectMetadataStore).register(
      project as unknown as Project,
      { type: 'comp' } as ProjectMetadata,
      false // no action manager on the fake project to track
    );
    activeProject.set(project);
    tick();

    expect(popover()).not.toBeNull();
    expect(onboarding.hasSeenHint('ports-panel')).toBe(true);
  });

  // Picking a tool is what several non-tool hints ask for, so only tool hints
  // clear on a mode change — otherwise following a hint would close it.
  it('keeps a non-tool hint open across a work-mode change', () => {
    const project = makeFakeProject();
    TestBed.inject(ProjectMetadataStore).register(
      project as unknown as Project,
      { type: 'comp' } as ProjectMetadata,
      false
    );
    activeProject.set(project);
    tick();
    expect(popover()).not.toBeNull();

    enterWireTool();

    expect(popover()).not.toBeNull();
    // The tool hint is dropped rather than consumed, so it can still fire later.
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(false);
  });

  it('does not show the ports hint for a plain project', () => {
    const project = makeFakeProject();
    TestBed.inject(ProjectMetadataStore).register(
      project as unknown as Project,
      { type: 'project' } as ProjectMetadata,
      false
    );
    activeProject.set(project);
    tick();

    expect(onboarding.hasSeenHint('ports-panel')).toBe(false);
  });

  it('shows the paste hint on the first paste', () => {
    const project = makeFakeProject();
    activeProject.set(project);
    tick();

    project.pasteRequest$.next({});
    tick();
    expect(popover()).not.toBeNull();
    expect(onboarding.hasSeenHint('paste-placement')).toBe(true);
  });

  it('explains the first negation bubble once the wire hint is out of the way', () => {
    const project = makeFakeProject();
    activeProject.set(project);
    enterWireTool(); // its own hint opens first

    project.portTap$.next('negated');
    expect(onboarding.hasSeenHint('port-negated')).toBe(false);

    pressEscape();
    tick();
    expect(popoverCount()).toBe(1);
    expect(onboarding.hasSeenHint('port-negated')).toBe(true);
  });

  it('says once that a custom component takes no bubble, until tips are reset', () => {
    onboarding.markHintSeen('wire-tap-actions');
    const project = makeFakeProject();
    activeProject.set(project);
    enterWireTool();
    const tapPort = () => {
      project.portTap$.next('custom-refused');
      tick();
      const shown = popover() !== null;
      pressEscape();
      tick();
      return shown;
    };

    expect(tapPort()).toBe(true);
    expect(tapPort()).toBe(false);
    onboarding.showTipsAgain();
    expect(tapPort()).toBe(true);
    expect(onboarding.hasSeenHint('port-negated')).toBe(false);
  });

  it('floats the conflict hint the first time the board shows a conflict', () => {
    conflictShown$.next();
    tick();
    expect(popover()).not.toBeNull();
    expect(isFloating()).toBe(true);
    expect(onboarding.hasSeenHint('wire-conflict')).toBe(true);
  });

  // The first-simulation case: the controls hint opens on entry, and a
  // conflict already on the board fires straight after it.
  it('shows a hint that fired while another was up once that one closes', () => {
    enterSimulation();
    expect(onboarding.hasSeenHint('sim-controls')).toBe(true);

    conflictShown$.next();
    tick();
    expect(popoverCount()).toBe(1);
    expect(onboarding.hasSeenHint('wire-conflict')).toBe(false);

    pressEscape();
    tick();
    expect(popoverCount()).toBe(1);
    expect(onboarding.hasSeenHint('wire-conflict')).toBe(true);
  });

  it('drops a waiting conflict hint once its simulation has ended', () => {
    enterSimulation();
    conflictShown$.next();
    tick();

    workMode.setSimulationMode(false); // also closes the sim-controls hint
    tick();
    expect(popover()).toBeNull();
    expect(onboarding.hasSeenHint('wire-conflict')).toBe(false);

    // Still unseen, so the next session's conflict serves it.
    enterSimulation();
    conflictShown$.next();
    tick();
    expect(onboarding.hasSeenHint('wire-conflict')).toBe(true);
  });

  it('drops a waiting hint that a tutorial started meanwhile suppresses', () => {
    enterSimulation();
    conflictShown$.next();
    tick();

    onboarding.startTutorial('getting-started');
    pressEscape();
    tick();
    expect(popover()).toBeNull();
    expect(onboarding.hasSeenHint('wire-conflict')).toBe(false);
    onboarding.skipCurrent();
  });

  it('forgets waiting hints when tips are turned off', () => {
    enterSimulation();
    conflictShown$.next();
    tick();

    onboarding.disableAllTips();
    tick();
    TestBed.inject(EditorSettingsService).onboardingTips.set(true);
    pressEscape();
    tick();
    expect(popover()).toBeNull();
    expect(onboarding.hasSeenHint('wire-conflict')).toBe(false);
  });

  // The queue holds two: a repeat of a waiting trigger must not take the slot
  // a different hint needs.
  it('queues a hint once however often its trigger repeats', () => {
    const project = openComponentEditor();
    selectTwo(project);
    project.selectionManager.selectionChange$.next();
    tick();
    enterWireTool();

    pressEscape(); // the ports hint
    tick();
    expect(onboarding.hasSeenHint('selection-actions')).toBe(true);
    pressEscape();
    tick();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(true);
    expect(popoverCount()).toBe(1);
  });

  it('never queues a hint already seen', () => {
    onboarding.markHintSeen('selection-actions');
    const project = openComponentEditor();
    selectTwo(project);
    project.selectionManager.selectionChange$.next();
    tick();
    enterWireTool();

    pressEscape(); // the ports hint
    tick();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(true);
    expect(popoverCount()).toBe(1);
  });

  it('holds a hint until the consent question is answered', () => {
    consentPending.set(true);
    enterWireTool();
    expect(popover()).toBeNull();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(false);

    consentPending.set(false);
    tick();
    expect(popover()).not.toBeNull();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(true);
  });

  it('drops a hint held for the consent question once its tool is left', () => {
    consentPending.set(true);
    enterWireTool();
    workMode.setMode(WorkMode.PAN);
    tick();

    consentPending.set(false);
    tick();
    expect(popover()).toBeNull();
    expect(onboarding.hasSeenHint('wire-tap-actions')).toBe(false);
  });

  it('opens the linked documentation page from the learn-more action', () => {
    enterWireTool();
    const learnMore = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '.cdk-overlay-container app-hint-popover button'
      )
    ).find((button) => button.textContent?.includes('Learn more'));
    expect(learnMore).toBeDefined();

    learnMore!.click();
    tick();
    expect(docsOpen).toHaveBeenCalledWith('wires-and-connections', undefined);
    expect(popover()).toBeNull();
  });

  it('dismisses on Escape', () => {
    enterWireTool();
    expect(popover()).not.toBeNull();
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    expect(popover()).toBeNull();
  });

  it('turns off all tips from the hint and closes it', () => {
    enterWireTool();
    const turnOff = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '.cdk-overlay-container app-hint-popover button'
      )
    ).find((button) => button.textContent?.includes('Turn off all tips'));
    turnOff?.click();
    expect(onboarding.tipsEnabled()).toBe(false);
    expect(popover()).toBeNull();
  });
});
