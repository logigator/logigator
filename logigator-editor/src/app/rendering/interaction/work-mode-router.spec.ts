import 'pixi.js/math-extras';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance
} from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Point, Rectangle } from 'pixi.js';
import { configureTestBed } from '../../../testing/configure-test-bed';
import {
  makeAnd,
  makeButton,
  makeGamepad,
  makePulseButton,
  makeMoveInput,
  makeSwitch,
  makeRom,
  makeWire
} from '../../../testing/factories';
import { FakeUserInput } from '../../../testing/fake-user-input';
import { Direction, WireDirection } from '@logigator/core';
import { Component, PortSide } from '../../components/component';
import { ComponentConfig } from '../../components/component-config.model';
import { andComponentConfig } from '../../components/component-types/and/and.config';
import { notComponentConfig } from '../../components/component-types/not/not.config';
import { tunnelComponentConfig } from '../../components/component-types/tunnel/tunnel.config';
import { inputComponentConfig } from '../../components/component-types/input/input.config';
import { ComponentProviderService } from '../../components/component-provider.service';
import { CustomComponentRegistry } from '../../components/custom/custom-component-registry.service';
import { CustomComponentService } from '../../custom-component/custom-component.service';
import { WorkModeService } from '../../work-mode/work-mode.service';
import { EditorSettingsService } from '../../settings/editor-settings.service';
import { ThemingService } from '../../theming/theming.service';
import { environment } from '../../../environments/environment';
import { Project, UserInputEvent } from '../../project/project';
import { WorkMode } from '../../work-mode/work-mode.enum';
import { PointerInput } from './pointer-input';
import { WorkModeRouter } from './work-mode-router';
import { DragSession } from '../drag-session';
import { groupGridBounds } from '../sessions/rotate-elements';

/**
 * PointerInput whose grid and global both sit at (x, y). `clickCount` 1 is a
 * fresh press; pass 2 for the second press of a double click.
 */
function makeInput(x: number, y: number, clickCount = 1): PointerInput {
  return makeMoveInput(x, y, clickCount);
}

/** A press-and-release without movement on the router under test. */
function tap(router: WorkModeRouter, x: number, y: number): void {
  router.down(makeInput(x, y));
  router.up();
}

/** A press that continues the previous tap into a double click. */
function secondClick(router: WorkModeRouter, x: number, y: number): void {
  router.down(makeInput(x, y, 2));
  router.up();
}

/**
 * Runs a gesture with the additive modifier held. The binding is a bare
 * modifier key, so the shortcut service reports it through the live key state —
 * and a tap resolves on release, which is inside this scope.
 */
function withAdditiveKey(body: () => void): void {
  window.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Control', ctrlKey: true })
  );
  try {
    body();
  } finally {
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Control' }));
  }
}

describe('WorkModeRouter in SIMULATION mode', () => {
  let project: Project;
  let router: WorkModeRouter;
  let emissions: UserInputEvent[];
  let tickerValues: string[];

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    emissions = [];
    tickerValues = [];
    project.userInput$.subscribe((event) => emissions.push(event));
    project.ticker$.subscribe((value) => tickerValues.push(value));
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  it('emits userInput$ for a tapped pulse button', () => {
    const button = makePulseButton(2, 2);
    project.addComponent(button);
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(2.4, 2.6));
    router.up(); // a tap (no movement) activates the button

    expect(emissions).toEqual([{ component: button, phase: 'tap', slot: 0 }]);
  });

  it('emits userInput$ for a tapped switch', () => {
    const switchComp = makeSwitch(0, 0);
    project.addComponent(switchComp);
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(0.5, 0.5));
    router.up();

    expect(emissions).toEqual([
      { component: switchComp, phase: 'tap', slot: 0 }
    ]);
  });

  it('emits inspectRequest$ for a tapped inspectable component', () => {
    const rom = makeRom(2, 4, '', 2, 2);
    project.addComponent(rom);
    const inspections: Component[] = [];
    project.inspectRequest$.subscribe((component) =>
      inspections.push(component)
    );
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(3, 3)); // inside the ROM body
    router.up();

    expect(inspections).toEqual([rom]);
    expect(emissions).toEqual([]); // an inspect tap is not user input
  });

  it('emits nothing for other components or empty canvas', () => {
    project.addComponent(makeAnd(2, undefined, 2, 2));
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(3, 3)); // inside the AND body
    router.up();
    router.down(makeInput(20, 20)); // empty canvas
    router.up();

    expect(emissions).toEqual([]);
  });

  it('operates no slot of a multi-slot input on the canvas, by press or by tap', () => {
    // A hold input with several slots and no inspection: a press could only
    // name slot 0, so it neither holds nor taps.
    const pad = new FakeUserInput(4);
    pad.position.set(2, 2);
    project.addComponent(pad);
    const inspections: Component[] = [];
    project.inspectRequest$.subscribe((component) =>
      inspections.push(component)
    );
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(2.5, 3));
    expect(emissions).toEqual([]);
    router.up();

    expect(emissions).toEqual([]);
    expect(inspections).toEqual([]);
  });

  it('opens a multi-slot input that declares an inspection rather than pressing it', () => {
    const pad = makeGamepad({}, 2, 2);
    project.addComponent(pad);
    const inspections: Component[] = [];
    project.inspectRequest$.subscribe((component) =>
      inspections.push(component)
    );
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(3, 3));
    router.up();

    expect(emissions).toEqual([]);
    expect(inspections).toEqual([pad]);
  });

  it('pans on a one-finger drag instead of activating a component', () => {
    const button = makePulseButton(2, 2);
    project.addComponent(button);
    const panSpy = vi.spyOn(project.viewport, 'pan');
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(2.4, 2.6));
    router.move(makeInput(60, 60)); // well past the tap threshold
    router.up();

    expect(panSpy).toHaveBeenCalled();
    expect(emissions).toEqual([]); // it was a pan, not a tap
  });

  it('reports a pan only once the drag passes the tap threshold', () => {
    router.setMode(WorkMode.SIMULATION);

    router.down(makeInput(2, 2));
    expect(router.hasSession()).toBe(true);
    expect(router.panning()).toBe(false);

    router.move(makeInput(60, 60));
    expect(router.panning()).toBe(true);

    router.up();
    expect(router.panning()).toBe(false);
    expect(router.hasSession()).toBe(false);
  });

  describe('a press on a button', () => {
    let button: Component;

    beforeEach(() => {
      button = makeButton(2, 2);
      project.addComponent(button);
      router.setMode(WorkMode.SIMULATION);
    });

    const press = { component: expect.anything(), phase: 'press', slot: 0 };
    const release = { component: expect.anything(), phase: 'release', slot: 0 };

    it('presses on pointerdown and releases on pointerup', () => {
      router.down(makeInput(2.4, 2.6));
      expect(emissions).toEqual([
        { component: button, phase: 'press', slot: 0 }
      ]);

      router.up();
      expect(emissions).toEqual([
        { component: button, phase: 'press', slot: 0 },
        { component: button, phase: 'release', slot: 0 }
      ]);
      expect(router.hasActiveSession).toBe(false);
    });

    it('stays held and does not pan while the pointer moves', () => {
      const panSpy = vi.spyOn(project.viewport, 'pan');

      router.down(makeInput(2.4, 2.6));
      router.move(makeInput(60, 60)); // far off the body, well past a tap
      expect(emissions).toEqual([press]);

      router.up();
      expect(panSpy).not.toHaveBeenCalled();
      expect(emissions).toEqual([press, release]);
    });

    it('releases when the pointer stream is cancelled', () => {
      router.down(makeInput(2.4, 2.6));
      router.cancel();
      router.up(); // a late release finds no session

      expect(emissions).toEqual([press, release]);
    });

    it('releases on Escape', () => {
      router.down(makeInput(2.4, 2.6));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(emissions).toEqual([press, release]);
      expect(router.hasActiveSession).toBe(false);
    });

    it('releases when the mode changes or the project goes', () => {
      router.down(makeInput(2.4, 2.6));
      router.setMode(WorkMode.PAN);
      expect(emissions).toEqual([press, release]);

      router.setMode(WorkMode.SIMULATION);
      router.down(makeInput(2.4, 2.6));
      router.setProject(null);
      expect(emissions).toEqual([press, release, press, release]);
    });
  });

  it('entering simulation mode cancels an active drag', () => {
    router.setMode(WorkMode.WIRE_TOOL);
    router.down(makeInput(5, 5));
    expect(tickerValues).toContain('on');
    tickerValues.length = 0;

    router.setMode(WorkMode.SIMULATION);

    expect(tickerValues).toContain('off');
  });

  it('switching projects cancels an active drag on the old one', () => {
    router.setMode(WorkMode.WIRE_TOOL);
    router.down(makeInput(5, 5));
    tickerValues.length = 0;

    const other = new Project();
    router.setProject(other);

    expect(tickerValues).toContain('off');
    router.setProject(null);
    other.destroy({ children: true });
  });
});

describe('WorkModeRouter in SELECT mode', () => {
  let project: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    router.setMode(WorkMode.SELECT);
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  describe('with the pan key held', () => {
    const holdSpace = () =>
      window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    afterEach(() =>
      window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }))
    );

    it('pans on a drag instead of moving the selection', () => {
      const comp = makeAnd(2);
      comp.position.set(3, 3);
      project.addComponent(comp);
      project.selectionManager.select([comp], []);
      const panSpy = vi.spyOn(project.viewport, 'pan');

      holdSpace();
      expect(router.panKeyHeld()).toBe(true);
      router.down(makeInput(4, 4));
      router.move(makeInput(60, 60));
      expect(router.panning()).toBe(true);
      router.up();

      expect(panSpy).toHaveBeenCalled();
      expect(comp.position.x).toBe(3);
      expect(comp.position.y).toBe(3);
    });

    it('leaves the selection alone on a tap', () => {
      const comp = makeAnd(2);
      comp.position.set(3, 3);
      project.addComponent(comp);
      project.selectionManager.select([comp], []);

      holdSpace();
      tap(router, 20, 20);

      expect(project.selectionManager.selectedComponents.has(comp)).toBe(true);
    });
  });

  it('dragging from the grab margin (off the element bounds) moves the selection', () => {
    // AND at (3,3): gridBounds x ∈ [2.5, 5.5], y ∈ [3, 5].
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    // Outside the component bounds but inside the padded grab rect.
    router.down(makeInput(2, 5.5));
    router.move(makeInput(6, 5.5));
    router.up();

    expect(comp.position.x).toBe(7);
    expect(comp.position.y).toBe(3);
  });

  it('freezes a selection move on an invalid release instead of discarding it', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.addComponent(makeAnd(2, undefined, 8, 3));
    project.selectionManager.select([comp], []);

    router.down(makeInput(2, 5.5));
    router.move(makeInput(7, 5.5)); // overlaps the second AND
    router.up(); // released over a collision

    expect(router.hasActiveSession).toBe(true); // still frozen, awaiting a valid drop

    // The release ended the gesture, so the frozen group needs a fresh press
    // before it moves again, and the move commits from where that press
    // landed rather than the first one.
    router.down(makeInput(7, 5.5));
    router.move(makeInput(3, 5.5));
    router.up();
    expect(router.hasActiveSession).toBe(false);
    expect(comp.position.x).toBe(4);
  });

  it('narrows the selection to the element a plain click lands on', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    const other = makeAnd(2, undefined, 8, 3);
    project.addComponent(comp);
    project.addComponent(other);
    project.selectionManager.select([comp, other], []);

    // A press on the selection, let go without moving: the move never happens
    // and the click narrows the selection to what it landed on.
    router.down(makeInput(9, 4));
    router.up();

    expect(project.selectionManager.selectedComponents.has(other)).toBe(true);
    expect(project.selectionManager.selectedComponents.has(comp)).toBe(false);
    expect(other.position.x).toBe(8);
  });

  it('toggles an element out on a modified click inside the marquee', () => {
    // AND at (3,3): body x ∈ [3, 5], y ∈ [3, 5], with a second AND to keep.
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    const other = makeAnd(2, undefined, 8, 3);
    project.addComponent(comp);
    project.addComponent(other);
    project.selectionManager.select([comp, other], []);

    // A press on the selection, let go without moving: the move never happens,
    // so the click toggles that one element out and leaves the rest.
    withAdditiveKey(() => {
      router.down(makeInput(4, 4));
      router.up();
    });

    expect(project.selectionManager.selectedComponents.has(comp)).toBe(false);
    expect(project.selectionManager.selectedComponents.has(other)).toBe(true);
    expect(comp.position.x).toBe(3);
  });

  it('adds an element outside the selection on a modified click', () => {
    const first = makeAnd(2);
    first.position.set(3, 3);
    const second = makeAnd(2, undefined, 8, 3);
    project.addComponent(first);
    project.addComponent(second);
    project.selectionManager.select([first], []);

    withAdditiveKey(() => {
      router.down(makeInput(9, 4));
      router.up();
    });

    expect(project.selectionManager.selectedComponents.has(first)).toBe(true);
    expect(project.selectionManager.selectedComponents.has(second)).toBe(true);
  });

  it('moves the selection on a modified drag, as it does without the modifier', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    withAdditiveKey(() => {
      router.down(makeInput(4, 4));
      router.move(makeInput(8, 4));
      router.up();
    });

    expect(comp.position.x).toBe(7);
  });

  it('joins what a modified marquee touches to the selection', () => {
    const first = makeAnd(2);
    first.position.set(3, 3);
    const second = makeAnd(2, undefined, 8, 3);
    project.addComponent(first);
    project.addComponent(second);
    project.selectionManager.select([first], []);

    withAdditiveKey(() => {
      router.down(makeInput(6, 0)); // clear of the first AND
      router.move(makeInput(12, 6)); // sweeping over the second
      router.up();
    });

    expect(project.selectionManager.selectedComponents.has(first)).toBe(true);
    expect(project.selectionManager.selectedComponents.has(second)).toBe(true);
  });

  it('pressing outside the grab rect starts a new selection instead', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    // Well outside the grab rect: a fresh, empty click-select.
    router.down(makeInput(10, 10));
    router.up();

    expect(comp.position.x).toBe(3);
    expect(project.selectionManager.isEmpty).toBe(true);
  });

  it('a plain marquee selects a crossing wire whole', () => {
    // x ∈ [0.5, 4.5] at y 2.5 — extends past the marquee's right edge.
    const wire = makeWire(0, 2, WireDirection.HORIZONTAL, 4);
    project.addWire(wire);

    router.down(makeInput(0, 0));
    router.move(makeInput(2.5, 3));
    router.up();

    expect(Array.from(project.wires)).toHaveLength(1);
    expect(project.selectionManager.selectedWires.has(wire)).toBe(true);
  });

  it('keeps a click on a scissor cut piece selecting a live wire', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));

    // Alt + marquee: the cut registers and the inside piece is selected.
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Alt', altKey: true })
    );
    try {
      router.down(makeInput(0, 0));
      router.move(makeInput(2.5, 3));
      router.up();
    } finally {
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));
    }
    const piece = Array.from(project.selectionManager.selectedWires)[0];
    expect(piece).toBeDefined();

    // Click the piece: the clear retracts the cut, which replaces the piece
    // with the restored original — the click has to end up holding that one.
    router.down(makeInput(1.5, 2.5));
    router.up();

    const selected = Array.from(project.selectionManager.selectedWires);
    expect(selected).toHaveLength(1);
    expect(selected[0].destroyed).toBe(false);
    expect(selected[0]).not.toBe(piece);
  });

  it('does not turn a drag that returned to its start into a click', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    const other = makeAnd(2, undefined, 8, 3);
    project.addComponent(comp);
    project.addComponent(other);
    project.selectionManager.select([comp, other], []);

    router.down(makeInput(4, 4));
    router.move(makeInput(9, 4)); // away
    router.move(makeInput(4, 4)); // and back
    router.up();

    // The net delta is zero, but the pointer left its starting cell: this was
    // a drag that ended where it began, not a click.
    expect(project.selectionManager.selectedComponents.size).toBe(2);
    expect(comp.position.x).toBe(3);
  });

  it('holding the scissor key scissors wires at the marquee edge', () => {
    const wire = makeWire(0, 2, WireDirection.HORIZONTAL, 4);
    project.addWire(wire);

    // Default SELECT_SCISSOR binding: a bare Alt.
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Alt', altKey: true })
    );
    try {
      router.down(makeInput(0, 0));
      router.move(makeInput(2.5, 3));
      router.up();
    } finally {
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));
    }

    // Cut at x = 2.5, the first half-grid position at or outside the rect's
    // right edge: the inside piece is selected, the outside remnant is not.
    const wires = Array.from(project.wires);
    expect(wires).toHaveLength(2);
    const selected = Array.from(project.selectionManager.selectedWires);
    expect(selected).toHaveLength(1);
    expect(selected[0].length).toBe(2);
  });

  it('the scissor mode set by the toggle scissors without any key held', () => {
    const wire = makeWire(0, 2, WireDirection.HORIZONTAL, 4);
    project.addWire(wire);
    router.setMode(WorkMode.SELECT_EXACT);

    router.down(makeInput(0, 0));
    router.move(makeInput(2.5, 3));
    router.up();

    expect(Array.from(project.wires)).toHaveLength(2);
  });
});

describe('WorkModeRouter in PAN mode', () => {
  let project: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
  });

  afterEach(() => {
    // The settings persist to localStorage, which outlives the TestBed: put
    // the default back so nothing leaks into the describes that follow.
    TestBed.inject(EditorSettingsService).dragSelectionInPanMode.set(true);
    router.destroy();
    project.destroy({ children: true });
  });

  it('drags the selection a tap just made, without panning', () => {
    // AND at (3,3): body x ∈ [3, 5], y ∈ [3, 5].
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    const panSpy = vi.spyOn(project.viewport, 'pan');

    tap(router, 4, 4);
    expect(project.selectionManager.selectedComponents.has(comp)).toBe(true);

    router.down(makeInput(4, 4)); // pressing the selection grabs it
    router.move(makeInput(8, 4));
    router.up();

    expect(comp.position.x).toBe(7);
    expect(comp.position.y).toBe(3);
    expect(panSpy).not.toHaveBeenCalled();
    expect(project.actionManager.undoAvailable).toBe(true);
  });

  it('grabs a rect-less floating selection again, without cancelling it', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    const other = makeAnd(2, undefined, 8, 3);
    project.addComponent(comp);
    project.addComponent(other);
    project.addComponent(makeAnd(2, undefined, 14, 3)); // the collision target

    // A rect-less two-element selection: ctrl-clicks, so no grab rect exists.
    withAdditiveKey(() => tap(router, 4, 4));
    withAdditiveKey(() => tap(router, 9, 4));
    expect(project.selectionManager.grabRect()).toBeNull();

    // Dragging onto the third AND freezes the session, the elements detached.
    router.down(makeInput(4, 4));
    router.move(makeInput(15, 4));
    router.up();
    expect(router.hasActiveSession).toBe(true);

    // Pressing the floating group anchors it again rather than cancelling —
    // and dragging it clear of the third AND commits the move.
    router.down(makeInput(15, 4));
    router.move(makeInput(1, 4));
    router.up();

    expect(router.hasActiveSession).toBe(false);
    expect(comp.position.x).toBe(0);
  });

  it('does not turn a keyboard round trip into a click', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    const other = makeAnd(2, undefined, 8, 3);
    project.addComponent(comp);
    project.addComponent(other);
    project.selectionManager.select([comp, other], []);

    router.down(makeInput(4, 4));
    for (let i = 0; i < 4; i++) {
      project.requestSelectionRotation(1); // four turns: net rotation zero
    }
    router.up();

    // Nothing was committed, but the gesture turned the group: not a click.
    expect(project.selectionManager.selectedComponents.size).toBe(2);
  });

  it('adds to the selection with the modifier held', () => {
    const first = makeAnd(2);
    first.position.set(3, 3);
    const second = makeAnd(2, undefined, 8, 3);
    project.addComponent(first);
    project.addComponent(second);

    tap(router, 4, 4); // selects `first`
    withAdditiveKey(() => tap(router, 9, 4)); // the second AND's body

    expect(project.selectionManager.selectedComponents.has(first)).toBe(true);
    expect(project.selectionManager.selectedComponents.has(second)).toBe(true);
  });

  it('toggles a selected element out on a modified click, without panning', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);
    const panSpy = vi.spyOn(project.viewport, 'pan');

    withAdditiveKey(() => {
      router.down(makeInput(4, 4));
      router.up();
    });

    expect(project.selectionManager.isEmpty).toBe(true);
    expect(panSpy).not.toHaveBeenCalled();
    expect(comp.position.x).toBe(3);
  });

  it('moves the selection on a modified drag, as it does without the modifier', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    withAdditiveKey(() => {
      router.down(makeInput(4, 4));
      router.move(makeInput(8, 4));
      router.up();
    });

    expect(comp.position.x).toBe(7);
  });

  it('narrows the selection on a plain click on one of its elements', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    const other = makeAnd(2, undefined, 8, 3);
    project.addComponent(comp);
    project.addComponent(other);
    project.selectionManager.select([comp, other], []);

    router.down(makeInput(9, 4)); // inside the move grab, released without moving
    router.up();

    expect(project.selectionManager.selectedComponents.has(other)).toBe(true);
    expect(project.selectionManager.selectedComponents.has(comp)).toBe(false);
    expect(other.position.x).toBe(8);
  });

  it('pans instead when the press misses the selection', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);
    const panSpy = vi.spyOn(project.viewport, 'pan');

    router.down(makeInput(20, 20));
    router.move(makeInput(60, 20));
    router.up();

    expect(panSpy).toHaveBeenCalled();
    expect(comp.position.x).toBe(3);
    // A pan is not a tap: the selection it started next to survives.
    expect(project.selectionManager.selectedComponents.has(comp)).toBe(true);
  });

  it('pans over the selection with the setting turned off', () => {
    const comp = makeAnd(2);
    comp.position.set(3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);
    // Restored in afterEach: the setting persists to localStorage, which
    // outlives the TestBed and would leak into every later describe.
    TestBed.inject(EditorSettingsService).dragSelectionInPanMode.set(false);
    const panSpy = vi.spyOn(project.viewport, 'pan');

    router.down(makeInput(4, 4));
    router.move(makeInput(44, 4));
    router.up();

    expect(panSpy).toHaveBeenCalled();
    expect(comp.position.x).toBe(3);
    expect(project.actionManager.undoAvailable).toBe(false);
  });
});

describe('WorkModeRouter cancel shortcut (Escape)', () => {
  let project: Project;
  let router: WorkModeRouter;
  let setMode: MockInstance<(mode: WorkMode) => void>;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    setMode = vi.spyOn(TestBed.inject(WorkModeService), 'setMode');
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  /** The default CANCEL binding is a bare Escape. */
  function pressEscape(): void {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  }

  it('clears a live selection before touching the tool', () => {
    router.setMode(WorkMode.SELECT);
    const comp = makeAnd(2, undefined, 3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    pressEscape();

    expect(project.selectionManager.isEmpty).toBe(true);
    expect(setMode).not.toHaveBeenCalled(); // stays in SELECT
  });

  it('falls back to the pan tool once the selection is empty', () => {
    router.setMode(WorkMode.SELECT);
    const comp = makeAnd(2, undefined, 3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    pressEscape(); // first: clears the selection
    expect(project.selectionManager.isEmpty).toBe(true);
    expect(setMode).not.toHaveBeenCalled();

    pressEscape(); // second: nothing left to clear → back to pan
    expect(setMode).toHaveBeenCalledWith(WorkMode.PAN);
  });

  it('returns to the pan tool from any non-pan tool with nothing selected', () => {
    router.setMode(WorkMode.WIRE_TOOL);

    pressEscape();

    expect(setMode).toHaveBeenCalledWith(WorkMode.PAN);
  });

  it('does nothing extra when already in the pan tool with no selection', () => {
    router.setMode(WorkMode.PAN);

    pressEscape();

    expect(setMode).not.toHaveBeenCalled();
  });

  it('aborts an active drag first and does not also escalate on that press', () => {
    router.setMode(WorkMode.SELECT);
    router.down(makeInput(0, 0));
    router.move(makeInput(3, 3)); // a marquee drag is now live
    expect(router.hasActiveSession).toBe(true);

    pressEscape();

    expect(router.hasActiveSession).toBe(false); // drag aborted
    expect(setMode).not.toHaveBeenCalled(); // no escalation on the same press
  });
});

describe('WorkModeRouter move-selection shortcuts (arrow keys)', () => {
  let project: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    router.setMode(WorkMode.SELECT);
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  function press(key: string): void {
    window.dispatchEvent(new KeyboardEvent('keydown', { key }));
  }

  it('moves the committed selection one grid unit and records one undo step', () => {
    const comp = makeAnd(2, undefined, 3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    press('ArrowDown');

    expect(comp.position.x).toBe(3);
    expect(comp.position.y).toBe(4);
    expect(router.hasActiveSession).toBe(false); // committed synchronously
    expect(project.selectionManager.selectedComponents.has(comp)).toBe(true);

    project.actionManager.undo();
    expect(comp.position.y).toBe(3);
    expect(project.actionManager.undoAvailable).toBe(false); // one entry per press
  });

  it('maps each arrow key to its axis', () => {
    const comp = makeAnd(2, undefined, 5, 5);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    press('ArrowUp');
    press('ArrowUp');
    press('ArrowLeft');
    press('ArrowRight');

    expect(comp.position.x).toBe(5);
    expect(comp.position.y).toBe(3);
  });

  it('keeps the session floating on a colliding move; Escape reverts it', () => {
    // The bodies touch edge-on; one step down makes them overlap.
    const stationary = makeAnd(2, undefined, 3, 5);
    project.addComponent(stationary);
    const comp = makeAnd(2, undefined, 3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    press('ArrowDown');

    expect(router.hasActiveSession).toBe(true); // floats instead of committing
    expect(project.actionManager.undoAvailable).toBe(false);

    press('Escape');

    expect(router.hasActiveSession).toBe(false);
    expect(comp.position.x).toBe(3);
    expect(comp.position.y).toBe(3); // move reverted
  });

  it('commits a floating session the moment a further move clears the collision', () => {
    const stationary = makeAnd(2, undefined, 3, 5);
    project.addComponent(stationary);
    const comp = makeAnd(2, undefined, 3, 3);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    press('ArrowDown'); // collides → session stays open
    press('ArrowLeft'); // still overlapping stationary's body
    press('ArrowLeft'); // still overlapping stationary's input stubs
    expect(router.hasActiveSession).toBe(true);

    press('ArrowLeft'); // clear of it now → the float commits in place

    expect(router.hasActiveSession).toBe(false);
    expect(comp.position.x).toBe(0);
    expect(comp.position.y).toBe(4);
    expect(project.selectionManager.selectedComponents.has(comp)).toBe(true);

    // The whole float-then-recover run is one undo step.
    project.actionManager.undo();
    expect(comp.position.x).toBe(3);
    expect(comp.position.y).toBe(3);
    expect(project.actionManager.undoAvailable).toBe(false);
  });

  it('is inert with an empty selection and in simulation mode', () => {
    const comp = makeAnd(2, undefined, 3, 3);
    project.addComponent(comp);

    press('ArrowDown'); // nothing selected
    expect(comp.position.y).toBe(3);

    project.selectionManager.select([comp], []);
    router.setMode(WorkMode.SIMULATION);

    press('ArrowDown'); // editing locked
    expect(comp.position.y).toBe(3);
  });
});

describe('WorkModeRouter rotate-selection requests', () => {
  let project: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    router.setMode(WorkMode.SELECT);
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  it('rotates the committed selection and commits synchronously when clear', () => {
    const comp = makeAnd(3, Direction.E, 5, 5);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);
    const before = comp.direction;

    project.requestSelectionRotation(1);

    expect(router.hasActiveSession).toBe(false); // committed in place
    expect(comp.direction).not.toBe(before);
    expect(project.actionManager.undoAvailable).toBe(true);
  });

  it('commits a colliding rotation once a second turn clears it — no revert on click-off', () => {
    // The obstacle sits only in the one-quarter-turn footprint, so the first
    // rotate floats and the second clears it.
    const obstacle = makeAnd(2, Direction.E, 2, 6);
    project.addComponent(obstacle);
    const comp = makeAnd(3, Direction.E, 5, 5);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    project.requestSelectionRotation(1); // collides → session floats
    expect(router.hasActiveSession).toBe(true);
    expect(project.actionManager.undoAvailable).toBe(false);

    project.requestSelectionRotation(1); // clear now → the float commits

    expect(router.hasActiveSession).toBe(false);
    expect(comp.direction).toBe(Direction.W);
    expect(project.selectionManager.selectedComponents.has(comp)).toBe(true);
    expect(project.actionManager.undoAvailable).toBe(true);

    project.actionManager.undo();
    expect(comp.direction).toBe(Direction.E); // the whole recovery is one step
  });

  it('does not revert a committed rotation on a later press off the selection', () => {
    const obstacle = makeAnd(2, Direction.E, 2, 6);
    project.addComponent(obstacle);
    const comp = makeAnd(3, Direction.E, 5, 5);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    project.requestSelectionRotation(1); // floats
    project.requestSelectionRotation(1); // clears → commits
    expect(router.hasActiveSession).toBe(false);

    // A press elsewhere must not snap back a rotation that already committed.
    router.down(makeInput(20, 20));
    expect(comp.direction).toBe(Direction.W);
  });

  it('does not auto-commit a rotate mid pointer-drag even when momentarily valid', () => {
    const comp = makeAnd(3, Direction.E, 5, 5);
    project.addComponent(comp);
    project.selectionManager.select([comp], []);

    // A live drag has its anchor locked, so isAwaitingGrab() is false and the
    // auto-commit guard must not fire.
    router.down(makeInput(6, 6));
    router.move(makeInput(8, 8));
    expect(router.hasActiveSession).toBe(true);

    project.requestSelectionRotation(1); // collision-free, but held under cursor

    expect(router.hasActiveSession).toBe(true); // stays live — no commit
    expect(project.actionManager.undoAvailable).toBe(false);

    router.up(); // release is what commits
    expect(router.hasActiveSession).toBe(false);
    expect(project.actionManager.undoAvailable).toBe(true);
  });
});

describe('WorkModeRouter wire-tool taps (WIRE_TOOL mode)', () => {
  let project: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    router.setMode(WorkMode.WIRE_TOOL);
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  it('toggles negation on the tapped input port, undoably', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints; // 0,1 inputs; 2 output

    tap(router, cp[0].x, cp[0].y);

    expect(and.isPortNegated('in', 0)).toBe(true);
    expect(project.actionManager.undoAvailable).toBe(true);

    project.actionManager.undo();
    expect(and.isPortNegated('in', 0)).toBe(false);
  });

  it('toggles the output port back off on a second tap', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const out = and.connectionPoints[2];

    tap(router, out.x, out.y);
    expect(and.isPortNegated('out', 0)).toBe(true);

    tap(router, out.x, out.y);
    expect(and.isPortNegated('out', 0)).toBe(false);
  });

  it('splits crossing wires on a tap and rejoins them on a second tap', () => {
    // The wires cross at (2.5, 2.5) without either ending there.
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));

    tap(router, 2.5, 2.5);
    expect(Array.from(project.wires)).toHaveLength(4);

    tap(router, 2.5, 2.5);
    expect(Array.from(project.wires)).toHaveLength(2);
  });

  it('negates the port rather than toggling a connection when both are in reach', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];
    const toggleSpy = vi.spyOn(project.topology, 'toggleConnectionAt');

    tap(router, cp.x, cp.y);

    expect(and.isPortNegated('in', 0)).toBe(true);
    expect(toggleSpy).not.toHaveBeenCalled();
  });

  it('picks the port on the tapped side where an output meets an input', () => {
    // Bodies 2..4 and 5..7: the output stub tip and the input stub tip meet.
    const driver = makeAnd(2, undefined, 2, 2);
    const load = makeAnd(2, undefined, 5, 2);
    project.addComponent(driver);
    project.addComponent(load);
    const tip = driver.connectionPoints[2];
    expect(load.connectionPoints[0]).toEqual(tip);

    tap(router, tip.x - 0.2, tip.y);
    expect(driver.isPortNegated('out', 0)).toBe(true);
    expect(load.isPortNegated('in', 0)).toBe(false);

    tap(router, tip.x + 0.2, tip.y);
    expect(load.isPortNegated('in', 0)).toBe(true);
    expect(driver.isPortNegated('out', 0)).toBe(true);
  });

  it('previews the port on the hovered side of a met stub pair', () => {
    const driver = makeAnd(2, undefined, 2, 2);
    const load = makeAnd(2, undefined, 5, 2);
    project.addComponent(driver);
    project.addComponent(load);
    const tip = driver.connectionPoints[2];
    const show = vi.spyOn(project.floatingLayer, 'showNegationGhost');

    router.hover(makeInput(tip.x - 0.2, tip.y));
    expect(show).toHaveBeenLastCalledWith(
      driver.negationBubbleAnchor('out', 0),
      'out',
      expect.anything(),
      false
    );

    router.hover(makeInput(tip.x + 0.2, tip.y));
    expect(show).toHaveBeenLastCalledWith(
      load.negationBubbleAnchor('in', 0),
      'in',
      expect.anything(),
      false
    );
  });

  /** A tunnel and an Input plug, the transparent types no bubble is offered on. */
  function addNonNegatable(): Component[] {
    const tunnel = tunnelComponentConfig.create({
      label: tunnelComponentConfig.options.label.clone('bus')
    });
    tunnel.position.set(2, 2);
    const plug = inputComponentConfig.create({
      label: inputComponentConfig.options.label.clone(''),
      index: inputComponentConfig.options.index.clone(0)
    });
    plug.position.set(8, 2);
    project.addComponent(tunnel);
    project.addComponent(plug);
    return [tunnel, plug];
  }

  it('leaves a tunnel or a plug alone: their ports carry no negatable signal', () => {
    const show = vi.spyOn(project.floatingLayer, 'showNegationGhost');

    for (const comp of addNonNegatable()) {
      const cp = comp.connectionPoints[0];
      const side: PortSide = comp.numInputs > 0 ? 'in' : 'out';
      router.hover(makeInput(cp.x, cp.y));
      tap(router, cp.x, cp.y);
      expect(comp.isPortNegated(side, 0)).toBe(false);
    }
    expect(show).not.toHaveBeenCalled();
  });

  it('still removes a bubble an older board left on one', () => {
    for (const comp of addNonNegatable()) {
      const side: PortSide = comp.numInputs > 0 ? 'in' : 'out';
      comp.setPortNegated(side, 0, true);
      const cp = comp.connectionPoints[0];

      tap(router, cp.x, cp.y);
      expect(comp.isPortNegated(side, 0)).toBe(false);
    }
  });

  it('does nothing when the tap is outside port tolerance on empty canvas', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];

    // 0.51gu away — within the quad-tree query box but past the 0.5gu hit test.
    tap(router, cp.x + 0.51, cp.y);

    expect(and.isPortNegated('in', 0)).toBe(false);
    expect(project.actionManager.undoAvailable).toBe(false);
  });

  it('moves a selected component on a drag instead of drawing a wire', () => {
    const and = makeAnd(2, undefined, 2, 2); // body 2..4
    project.addComponent(and);
    tap(router, 3, 3); // selects it
    expect(project.selectionManager.selectedComponents.has(and)).toBe(true);

    router.down(makeInput(3, 3));
    router.move(makeInput(7, 3));
    router.up();

    expect(and.position.x).toBe(6);
    expect(Array.from(project.wires)).toHaveLength(0); // no run started
  });

  it('still draws from a port of a selected component', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    tap(router, 3, 3); // selects it
    const tip = and.connectionPoints[2];

    router.down(makeInput(tip.x, tip.y));
    router.move(makeInput(tip.x + 4, tip.y));
    router.up();

    expect(and.position.x).toBe(2); // the component stayed put
    expect(Array.from(project.wires)).toHaveLength(1);
  });

  it('adds to the selection with the modifier held, over a port', () => {
    const first = makeAnd(2, undefined, 2, 2);
    const second = makeAnd(2, undefined, 8, 2);
    project.addComponent(first);
    project.addComponent(second);

    tap(router, 9, 3); // the second AND's body
    // The first port tip sits on the component's own bounds, so this is both a
    // port in reach and an element to select: the modifier takes the selection.
    withAdditiveKey(() =>
      tap(router, first.connectionPoints[0].x, first.connectionPoints[0].y)
    );

    expect(first.isPortNegated('in', 0)).toBe(false);
    expect(project.selectionManager.selectedComponents.has(first)).toBe(true);
    expect(project.selectionManager.selectedComponents.has(second)).toBe(true);
  });

  it('does not restore a selection something else changed since the tap', () => {
    const and = makeAnd(2, undefined, 2, 2);
    const other = makeAnd(2, undefined, 8, 2);
    project.addComponent(and);
    project.addComponent(other);
    project.selectionManager.select([other], []);

    tap(router, 3, 3); // selects the AND, recording `other` as what it replaced
    expect(project.selectionManager.selectedComponents.has(and)).toBe(true);

    project.selectionManager.clear(); // Escape, as the router runs it

    secondClick(router, 3, 3);

    // The record is stale — the selection changed under it — so the press is
    // an ordinary click: it selects what it landed on and does not resurrect
    // the pre-tap selection.
    expect(project.selectionManager.selectedComponents.has(and)).toBe(true);
    expect(project.selectionManager.selectedComponents.has(other)).toBe(false);
  });

  it('takes an element back out with the modifier held', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);

    tap(router, 3, 3);
    expect(project.selectionManager.selectedComponents.has(and)).toBe(true);

    withAdditiveKey(() => tap(router, 3, 3));

    expect(project.selectionManager.selectedComponents.has(and)).toBe(false);
    expect(project.selectionManager.isEmpty).toBe(true);
  });

  it('selects what is under a tap that would toggle nothing', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);

    tap(router, 3, 3); // body centre: no port in reach, no junction to toggle

    expect(project.selectionManager.selectedComponents.has(and)).toBe(true);
    expect(and.isPortNegated('in', 0)).toBe(false);
    // A selection is not a circuit change: nothing lands in the history.
    expect(project.actionManager.undoAvailable).toBe(false);
  });

  it('reports a bubble a tap adds, not one it removes', () => {
    const taps: string[] = [];
    project.portTap$.subscribe((outcome) => taps.push(outcome));
    const comp = makeAnd(2, undefined, 2, 2);
    project.addComponent(comp);
    const port = comp.connectionPoints[0];

    tap(router, port.x, port.y);
    expect(taps).toEqual(['negated']);
    tap(router, port.x, port.y);
    expect(comp.isPortNegated('in', 0)).toBe(false);
    expect(taps).toEqual(['negated']);
  });

  it('reports a tap on a port of a custom component, which takes no bubble', () => {
    const taps: string[] = [];
    project.portTap$.subscribe((outcome) => taps.push(outcome));
    const type = TestBed.inject(CustomComponentRegistry).registerSnapshot({
      kind: 'snapshot',
      source: 'browser',
      name: 'Custom',
      symbol: 'C',
      description: '',
      numInputs: 1,
      numOutputs: 0,
      labels: ['A'],
      circuit: { components: [], wires: [] }
    });
    const custom = Component.deserialize(
      { pos: [2, 2], options: {} },
      TestBed.inject(ComponentProviderService).getComponent(type)!
    );
    project.addComponent(custom);
    const port = custom.connectionPoints[0];

    tap(router, port.x, port.y);
    expect(custom.isPortNegated('in', 0)).toBe(false);
    expect(taps).toEqual(['custom-refused']);

    // Its body and the empty board are no ports.
    tap(router, port.x + 1.5, port.y);
    tap(router, 40, 40);
    withAdditiveKey(() => tap(router, port.x, port.y));
    expect(taps).toEqual(['custom-refused']);
  });

  it('negates the tapped port instead of selecting it', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];

    tap(router, cp.x, cp.y);

    expect(and.isPortNegated('in', 0)).toBe(true);
    expect(project.selectionManager.isEmpty).toBe(true);
  });

  it('toggles a tapped junction instead of selecting the wires there', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));

    tap(router, 2.5, 2.5);

    expect(Array.from(project.wires)).toHaveLength(4); // split, not selected
    expect(project.selectionManager.isEmpty).toBe(true);
  });

  it('selects a wire body, and clears the selection on empty canvas', () => {
    const wire = makeWire(0, 2, WireDirection.HORIZONTAL, 4);
    project.addWire(wire);

    tap(router, 2.5, 2.5);
    expect(project.selectionManager.selectedWires.has(wire)).toBe(true);

    tap(router, 20, 20);
    expect(project.selectionManager.isEmpty).toBe(true);
  });

  it('leaves no negation bubble behind on a double click', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];

    tap(router, cp.x, cp.y);
    expect(and.isPortNegated('in', 0)).toBe(true);

    secondClick(router, cp.x, cp.y);

    expect(and.isPortNegated('in', 0)).toBe(false);
    // The pair cancels out: neither tap is left in the history.
    expect(project.actionManager.undoAvailable).toBe(false);
  });

  it('takes the first click back when a double click starts a wire drag', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const tip = and.connectionPoints[2];

    tap(router, tip.x, tip.y);
    expect(and.isPortNegated('out', 0)).toBe(true);

    router.down(makeInput(tip.x, tip.y, 2)); // the wire starts on the second click
    router.move(makeInput(tip.x + 4, tip.y, 2));
    router.up();

    expect(and.isPortNegated('out', 0)).toBe(false);
    expect(Array.from(project.wires)).toHaveLength(1);
    // Only the wire is undoable — the stray bubble left no history entry.
    project.actionManager.undo();
    expect(Array.from(project.wires)).toHaveLength(0);
    expect(and.isPortNegated('out', 0)).toBe(false);
  });

  it('takes a select tap back when a double click follows it', () => {
    const wire = makeWire(0, 2, WireDirection.HORIZONTAL, 4);
    const and = makeAnd(2, undefined, 2, 6);
    project.addWire(wire);
    project.addComponent(and);
    project.selectionManager.select([], [wire]);

    tap(router, 3, 7); // the AND's body: the tap selects it in place of the wire
    expect(project.selectionManager.selectedComponents.has(and)).toBe(true);
    expect(project.selectionManager.selectedWires.has(wire)).toBe(false);

    secondClick(router, 3, 7); // the second half of the double click

    // The pair collapses: the AND is not left selected by the stray click, and
    // the wire the user had picked is back.
    expect(project.selectionManager.selectedComponents.has(and)).toBe(false);
    expect(project.selectionManager.selectedWires.has(wire)).toBe(true);
  });

  it('gives a consumed wire back when the take-back undoes its own toggle', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));
    tap(router, 2.5, 2.5); // splits the crossing: four stubs, one junction
    expect(Array.from(project.wires)).toHaveLength(4);

    const stub = Array.from(project.wires)[0];
    tap(router, 1.5, 2.5); // the stub's body — a select tap, clear of the junction
    expect(project.selectionManager.selectedWires.has(stub)).toBe(true);

    tap(router, 2.5, 2.5); // the double click's first half: joins the stubs,
    expect(project.selectionManager.selectedWires.has(stub)).toBe(false); // consuming the stub
    secondClick(router, 2.5, 2.5);

    // The join is taken back and the stub is back with it — a fresh instance
    // carrying the id the selection held, since the toggle destroyed the one
    // the snapshot could have pointed at.
    const selected = Array.from(
      project.selectionManager.selectedWires,
      (w) => w.id
    );
    expect(selected).toEqual([stub.id]);
    expect(project.selectionManager.selectedWires.has(stub)).toBe(false);
  });

  it('does not pair across a press the router kept to itself', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const tip = and.connectionPoints[2];

    tap(router, tip.x, tip.y);
    expect(and.isPortNegated('out', 0)).toBe(true);

    // A paste session claims the next press and is cancelled by it, so the
    // click run advanced without this tool recording anything: the click after
    // it is not this tap's second half.
    project.startPasteSession([makeAnd()], []);
    router.down(makeInput(tip.x, tip.y, 2));
    router.up();
    expect(router.hasActiveSession).toBe(false);

    router.down(makeInput(tip.x, tip.y, 3));
    router.move(makeInput(tip.x + 4, tip.y, 3));
    router.up();

    expect(and.isPortNegated('out', 0)).toBe(true);
  });

  it('takes a junction toggle back when a double click starts a wire drag', () => {
    // A crossing at (2.5, 2.5): the first click splits it into four wires.
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));

    tap(router, 2.5, 2.5);
    expect(Array.from(project.wires)).toHaveLength(4);

    router.down(makeInput(2.5, 2.5, 2));
    router.move(makeInput(6.5, 2.5, 2));
    router.up();

    // The split is gone, so the drawn wire merged with the original horizontal
    // one instead of with a stub — the vertical piece is still whole.
    const lengths = () => Array.from(project.wires, (w) => w.length).sort();
    expect(lengths()).toEqual([4, 6]);

    project.actionManager.undo();
    expect(lengths()).toEqual([4, 4]);
  });

  it('a drag draws a wire and triggers no tap action', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));

    router.down(makeInput(2.5, 2.5)); // starts on the crossing
    router.move(makeInput(2.5, 8.5));
    router.up();

    // The new piece merges into the collinear vertical wire (y 0.5–8.5), and
    // the crossing is not split.
    const lengths = Array.from(project.wires, (w) => w.length).sort();
    expect(lengths).toEqual([4, 8]);
  });

  it('discards a wire dragged over a component body on release', () => {
    const and = makeAnd(2, undefined, 2, 2); // body around (2..4, 2..4)
    project.addComponent(and);

    router.down(makeInput(3, 8)); // clear of the body
    router.move(makeInput(3, 3)); // wire runs up into the body
    router.up(); // released while colliding

    expect(router.hasActiveSession).toBe(false); // discarded, not frozen
    expect(Array.from(project.wires)).toHaveLength(0);
    expect(project.actionManager.undoAvailable).toBe(false);
  });

  it('a drag that returns to its origin neither draws nor taps', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));

    router.down(makeInput(2.5, 2.5));
    router.move(makeInput(2.5, 8.5));
    router.move(makeInput(2.5, 2.5)); // back to a zero-length preview
    router.up();

    expect(Array.from(project.wires)).toHaveLength(2);
    expect(project.actionManager.undoAvailable).toBe(false);
  });

  it('previews removal for an already-negated port', () => {
    const and = makeAnd(2, undefined, 2, 2);
    and.setPortNegated('in', 0, true);
    project.addComponent(and);
    const show = vi.spyOn(project.floatingLayer, 'showNegationGhost');
    const cp = and.connectionPoints[0];

    router.hover(makeInput(cp.x, cp.y));

    expect(show).toHaveBeenCalledWith(
      expect.anything(),
      'in',
      expect.anything(),
      true // willRemove — the tap would take the bubble away
    );
  });

  it('shows the negation ghost over a port and hides it off-port', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];

    router.hover(makeInput(cp.x, cp.y));
    expect(project.floatingLayer.negationGhostVisible).toBe(true);

    router.hover(makeInput(20, 20));
    expect(project.floatingLayer.negationGhostVisible).toBe(false);
  });

  it('shows no circuit ghost while the additive modifier is held', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];
    const show = vi.spyOn(project.floatingLayer, 'showNegationGhost');

    withAdditiveKey(() => router.hover(makeInput(cp.x, cp.y)));

    expect(show).not.toHaveBeenCalled();
    expect(project.floatingLayer.negationGhostVisible).toBe(false);
  });

  it('hides the hover ghosts when leaving the mode', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];
    router.hover(makeInput(cp.x, cp.y));

    router.setMode(WorkMode.SELECT);

    expect(project.floatingLayer.negationGhostVisible).toBe(false);
  });

  it('keeps the negation ghost visible while pressed, hides it once the drag starts', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    const cp = and.connectionPoints[0];
    router.hover(makeInput(cp.x, cp.y));
    expect(project.floatingLayer.negationGhostVisible).toBe(true);

    router.down(makeInput(cp.x, cp.y));
    expect(project.floatingLayer.negationGhostVisible).toBe(true);

    router.move(makeInput(cp.x - 3, cp.y)); // away from the body: a real drag
    expect(project.floatingLayer.negationGhostVisible).toBe(false);
    router.up();
  });

  it('shows the connection ghost over a toggleable crossing and hides it off-wire', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));

    router.hover(makeInput(2.5, 2.5)); // pure crossing → split preview
    expect(project.floatingLayer.connectionGhostVisible).toBe(true);

    router.hover(makeInput(20, 20));
    expect(project.floatingLayer.connectionGhostVisible).toBe(false);
  });

  it('shows no connection ghost over a T-junction — a tap there is a no-op', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 2));
    project.addWire(makeWire(2, 2, WireDirection.HORIZONTAL, 3));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 2));

    router.hover(makeInput(2.5, 2.5));

    expect(project.floatingLayer.connectionGhostVisible).toBe(false);
  });

  it('refreshes the connection ghost in place after a tap toggles the junction', () => {
    project.addWire(makeWire(0, 2, WireDirection.HORIZONTAL, 4));
    project.addWire(makeWire(2, 0, WireDirection.VERTICAL, 4));
    router.hover(makeInput(2.5, 2.5));

    tap(router, 2.5, 2.5); // splits — the point is now a joinable CP

    expect(project.floatingLayer.connectionGhostVisible).toBe(true);
    expect(project.topology.connectionToggleKindAt(new Point(2.5, 2.5))).toBe(
      'join'
    );
  });
});

describe('WorkModeRouter placement hover ghost (COMPONENT_PLACEMENT mode)', () => {
  let project: Project;
  let router: WorkModeRouter;
  let ensure: MockInstance<(masterTypeId: number) => Promise<boolean>>;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    ensure = vi.spyOn(
      TestBed.inject(CustomComponentService),
      'ensureMasterCircuit'
    );
    router.setMode(WorkMode.COMPONENT_PLACEMENT);
    router.componentToPlace = andComponentConfig as unknown as ComponentConfig;
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  const ghosts = () => project.floatingLayer.dragLayer.children;

  it('hovering shows a grid-snapped ghost of the component to place, centred on the cursor', () => {
    // The AND's 2×2 body centred on (3.3, 4.4) snaps to (2, 3).
    router.hover(makeInput(3.3, 4.4));

    expect(ghosts()).toHaveLength(1);
    expect(ghosts()[0].position).toMatchObject({ x: 2, y: 3 });
  });

  it('the ghost follows later hovers without stacking new instances', () => {
    router.hover(makeInput(2, 2));
    const ghost = ghosts()[0];

    router.hover(makeInput(6.6, 2.2));

    expect(ghosts()).toEqual([ghost]);
    expect(ghost.position).toMatchObject({ x: 6, y: 1 });
  });

  it('tints the ghost invalid over a collision and restores it off one', () => {
    project.addComponent(makeAnd(2, undefined, 2, 2));
    const invalid = TestBed.inject(ThemingService).currentTheme().invalid;

    router.hover(makeInput(2, 2));
    expect(ghosts()[0].tint).toBe(invalid);

    router.hover(makeInput(20, 20));
    expect(ghosts()[0].tint).not.toBe(invalid);
  });

  it('changing the palette selection rebuilds the ghost from the new config', () => {
    router.hover(makeInput(2, 2));

    router.componentToPlace = notComponentConfig as unknown as ComponentConfig;
    expect(ghosts()).toHaveLength(0);

    router.hover(makeInput(2, 2));
    expect((ghosts()[0] as Component).config.type).toBe(
      notComponentConfig.type
    );
  });

  it('a press hands off to the placement session without stacking ghosts', async () => {
    ensure.mockResolvedValue(true);
    router.hover(makeInput(2, 2));

    router.down(makeInput(3.4, 3.4));
    await Promise.resolve();
    await Promise.resolve();

    expect(ghosts()).toHaveLength(1); // the session's ghost, not the hover one
    expect(ghosts()[0].position).toMatchObject({ x: 2, y: 2 });
  });

  it('removes the ghost when the pointer leaves the canvas', () => {
    router.hover(makeInput(2, 2));

    router.leave();

    expect(ghosts()).toHaveLength(0);
  });

  it('a rotate request repaints the ghost without waiting for a pointer move', () => {
    router.hover(makeInput(2, 2));
    const frames: string[] = [];
    project.ticker$.subscribe((value) => frames.push(value));

    project.requestSelectionRotation(1);

    expect(frames).toContain('single');
  });

  it('a rotate request turns the hover ghost and sticks for the next one', () => {
    router.hover(makeInput(2, 2));

    project.requestSelectionRotation(1);

    expect((ghosts()[0] as Component).direction).toBe(Direction.S);
    // The selection rotate — and its undo entry — stayed out of it.
    expect(router.hasActiveSession).toBe(false);
    expect(project.actionManager.undoAvailable).toBe(false);

    router.leave();
    router.hover(makeInput(8, 8));
    expect((ghosts()[0] as Component).direction).toBe(Direction.S);
  });

  it('a sticky direction chosen while hovering turns the standing ghost', () => {
    router.hover(makeInput(2, 2));

    TestBed.inject(WorkModeService).setPlacementDirection(
      andComponentConfig.type,
      Direction.W
    );
    router.hover(makeInput(3, 2));

    expect((ghosts()[0] as Component).direction).toBe(Direction.W);
  });

  it('a rotate request with no ghost on the board still turns the next placement', () => {
    project.requestSelectionRotation(1);

    router.hover(makeInput(2, 2));

    expect((ghosts()[0] as Component).direction).toBe(Direction.S);
  });

  it('removes the ghost when switching modes', () => {
    router.hover(makeInput(2, 2));

    router.setMode(WorkMode.SELECT);

    expect(ghosts()).toHaveLength(0);
  });
});

describe('WorkModeRouter component placement circuit load', () => {
  let project: Project;
  let router: WorkModeRouter;
  let ensure: MockInstance<(masterTypeId: number) => Promise<boolean>>;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
    ensure = vi.spyOn(
      TestBed.inject(CustomComponentService),
      'ensureMasterCircuit'
    );
    router.setMode(WorkMode.COMPONENT_PLACEMENT);
    router.componentToPlace = andComponentConfig as unknown as ComponentConfig;
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  /** The drag ghost the placement session adds while it is open. */
  const ghostCount = () => project.floatingLayer.dragLayer.children.length;

  it('opens the placement session once the circuit load resolves', async () => {
    ensure.mockResolvedValue(true);

    router.down(makeInput(2, 2));
    await Promise.resolve();
    await Promise.resolve();

    expect(ghostCount()).toBe(1);
  });

  it('opens no session when the pointer is released before the load resolves', async () => {
    let resolve!: (ready: boolean) => void;
    ensure.mockReturnValue(new Promise<boolean>((r) => (resolve = r)));

    router.down(makeInput(2, 2)); // arms the async circuit load
    router.up(); // pointer released while the load is still in flight

    resolve(true); // the load completes only now — the gesture is already over
    await Promise.resolve();
    await Promise.resolve();

    expect(ghostCount()).toBe(0);
  });

  it('opens no session when a failed load returns false', async () => {
    ensure.mockResolvedValue(false);

    router.down(makeInput(2, 2));
    await Promise.resolve();
    await Promise.resolve();

    expect(ghostCount()).toBe(0);
  });

  it('discards the placement on an invalid release instead of freezing it', async () => {
    ensure.mockResolvedValue(true);
    project.addComponent(makeAnd(2, undefined, 2, 2)); // occupies (2..,2..)

    router.down(makeInput(20, 20));
    await Promise.resolve();
    await Promise.resolve();
    expect(ghostCount()).toBe(1);

    router.move(makeInput(2, 2)); // ghost body lands on the existing AND
    router.up(); // released over a collision

    expect(router.hasActiveSession).toBe(false); // session gone, not frozen
    expect(ghostCount()).toBe(0); // the ghost disappeared
    expect(project.actionManager.undoAvailable).toBe(false); // nothing committed
  });
});

describe('WorkModeRouter history lock around drag sessions', () => {
  let project: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  it('locks undo/redo while a session is live and unlocks on commit', () => {
    router.setMode(WorkMode.PAN);

    router.down(makeInput(2, 2));
    expect(project.actionManager.locked).toBe(true);

    router.up();
    expect(project.actionManager.locked).toBe(false);
  });

  it('unlocks when a session is cancelled', () => {
    router.setMode(WorkMode.PAN);

    router.down(makeInput(2, 2));
    router.cancel();

    expect(project.actionManager.locked).toBe(false);
  });

  it('unlocks the old project when the router is re-homed mid-drag', () => {
    router.setMode(WorkMode.PAN);
    router.down(makeInput(2, 2));

    const other = new Project();
    router.setProject(other);

    expect(project.actionManager.locked).toBe(false);
    expect(other.actionManager.locked).toBe(false);
    other.destroy({ children: true });
  });
});

describe('WorkModeRouter paste placement', () => {
  let project: Project;
  let router: WorkModeRouter;

  // 800x600 CSS px at scale 1 and gridSize 16: a 50 x 37.5 grid view whose
  // centre sits at (25, 18.75) while the camera rests at the origin.
  const VIEW_CENTRE = new Point(25, 18.75);

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    project.viewport.resizeViewport(800, 600);
    router = new WorkModeRouter();
    router.setProject(project);
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  /**
   * Rests the cursor on a grid position. The router records the canvas-local
   * position, so the hover must carry a `global` matching the grid one.
   */
  function hoverOnGrid(gx: number, gy: number, pointerType = 'mouse'): void {
    router.hover({
      ...makeMoveInput(gx, gy),
      pointerType,
      global: new Point(gx * environment.gridSize, gy * environment.gridSize)
    });
  }

  /** Pastes one component copied from the origin and returns where it landed. */
  function pasteAtOrigin(): Point {
    const comp = makeAnd();
    project.startPasteSession([comp], []);
    const bounds = groupGridBounds([comp], [])!;
    return new Point(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  }

  /** The group is centred on `target` up to the half-unit snap to the grid. */
  function expectCentredOn(centre: Point, target: Point): void {
    expect(Math.abs(centre.x - target.x)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(centre.y - target.y)).toBeLessThanOrEqual(0.5);
  }

  it('centres the pasted group on the cursor', () => {
    hoverOnGrid(30, 12);

    expectCentredOn(pasteAtOrigin(), new Point(30, 12));
  });

  it('centres the pasted group in the view when the pointer left the canvas', () => {
    hoverOnGrid(30, 12);
    router.leave();

    expectCentredOn(pasteAtOrigin(), VIEW_CENTRE);
  });

  it('centres the pasted group in the view for touch input', () => {
    // A lifted finger leaves no cursor behind.
    hoverOnGrid(30, 12, 'touch');

    expectCentredOn(pasteAtOrigin(), VIEW_CENTRE);
  });

  it('reads the resting cursor through the camera it pastes under', () => {
    // A pan moves the camera with no pointer move behind it: the cursor rests
    // on the same canvas pixel, now a different part of the circuit.
    hoverOnGrid(30, 12);
    project.viewport.setPosition(new Point(-1600, -800)); // grid origin (100, 50)

    expectCentredOn(pasteAtOrigin(), new Point(130, 62));
  });

  it('follows the camera, so the group lands in view after a pan', () => {
    project.viewport.setPosition(new Point(-1600, -800)); // grid origin (100, 50)

    const centre = pasteAtOrigin();

    const view = project.viewport.gridView(new Rectangle());
    expect(view.contains(centre.x, centre.y)).toBe(true);
  });

  it('shifts wires by whole grid units, keeping them on their half-step', () => {
    const wire = makeWire(5, 3, WireDirection.HORIZONTAL); // (5.5, 3.5)
    project.startPasteSession([], [wire]);

    expect(wire.position.x % 1).toBe(0.5);
    expect(wire.position.y % 1).toBe(0.5);
  });

  it('drops the cursor when the router is re-homed to another project', () => {
    hoverOnGrid(30, 12);

    const other = new Project();
    other.viewport.resizeViewport(800, 600);
    router.setProject(other);

    const comp = makeAnd();
    other.startPasteSession([comp], []);
    const bounds = groupGridBounds([comp], [])!;
    expectCentredOn(
      new Point(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2),
      VIEW_CENTRE
    );

    router.setProject(null);
    other.destroy({ children: true });
  });
});

describe('WorkModeRouter when the open project is destroyed', () => {
  let project: Project;
  let next: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    next = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
  });

  afterEach(() => {
    router.destroy();
    next.destroy({ children: true });
  });

  /** The new board takes input: a paste opens a session and commits. */
  function expectNextBoardWorks(): void {
    router.setProject(next);
    expect(router.project).toBe(next);
    next.startPasteSession([makeAnd()], []);
    expect(router.hasActiveSession).toBe(true);
    router.cancel();
  }

  it('drops a floating paste', () => {
    project.startPasteSession(
      [makeAnd()],
      [makeWire(5, 3, WireDirection.HORIZONTAL)]
    );
    expect(router.hasActiveSession).toBe(true);

    project.destroy();

    expect(router.hasActiveSession).toBe(false);
    expectNextBoardWorks();
  });

  it('drops a selection being moved', () => {
    const and = makeAnd(2, undefined, 2, 2);
    project.addComponent(and);
    router.setMode(WorkMode.SELECT);
    project.selectionManager.select([and], []);
    router.down(makeInput(3, 3));
    router.move(makeInput(8, 8));
    expect(router.hasActiveSession).toBe(true);

    project.destroy();

    expect(router.hasActiveSession).toBe(false);
    expectNextBoardWorks();
  });

  it('drops an erase sweep', () => {
    project.addComponent(makeAnd(2, undefined, 2, 2));
    router.setMode(WorkMode.ERASE);
    router.down(makeInput(3, 3));
    expect(project.componentCount).toBe(0);

    project.destroy();

    expect(router.hasActiveSession).toBe(false);
    expectNextBoardWorks();
  });

  it('drops the hover ghost of an armed placement', () => {
    router.setMode(WorkMode.COMPONENT_PLACEMENT);
    router.componentToPlace = andComponentConfig;
    router.hover(makeInput(3, 3));

    project.destroy();
    router.setProject(next);
    router.hover(makeInput(4, 4));

    expect(next.floatingLayer.dragLayer.children).toHaveLength(1);
  });
});

describe('WorkModeRouter session retirement', () => {
  let project: Project;
  let router: WorkModeRouter;

  beforeEach(() => {
    configureTestBed();
    project = new Project();
    router = new WorkModeRouter();
    router.setProject(project);
  });

  afterEach(() => {
    router.destroy();
    project.destroy({ children: true });
  });

  /** A session whose terminal callback fails the way a commit can. */
  function makeFailingSession(on: 'end' | 'cancel'): DragSession {
    return {
      onMove: vi.fn(),
      onEnd: vi.fn(() => {
        if (on === 'end') throw new Error('commit failed');
      }),
      onCancel: vi.fn(() => {
        if (on === 'cancel') throw new Error('cancel failed');
      }),
      canEnd: () => true
    };
  }

  it('retires a session whose commit throws', () => {
    const session = makeFailingSession('end');
    router.startSession(session);

    expect(() => router.up()).toThrow('commit failed');

    expect(router.hasActiveSession).toBe(false);
    expect(project.actionManager.locked).toBe(false);

    // Nothing left for the next release to re-enter.
    router.up();
    expect(session.onEnd).toHaveBeenCalledTimes(1);
  });

  it('retires a session whose cancel throws', () => {
    const session = makeFailingSession('cancel');
    router.startSession(session);

    expect(() => router.abortActiveDrag()).toThrow('cancel failed');

    expect(router.hasActiveSession).toBe(false);
    expect(project.actionManager.locked).toBe(false);

    router.abortActiveDrag();
    expect(session.onCancel).toHaveBeenCalledTimes(1);
  });
});
