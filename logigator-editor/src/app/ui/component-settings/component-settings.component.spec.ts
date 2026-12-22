import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Rectangle } from 'pixi.js';

import { ComponentSettingsComponent } from './component-settings.component';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { Component } from '../../components/component';
import { WorkModeService } from '../../work-mode/work-mode.service';
import { BuiltInComponentType, Direction } from '@logigator/core';
import { ProjectService } from '../../project/project.service';
import { ProjectMetadataStore } from '../../persistence/project-metadata.store';
import { Project } from '../../project/project';
import { NumberOptionInputComponent } from '../../components/component-options/number/number-option-input.component';
import { LgSelectButton } from '@logigator/ui';
import { WorkMode } from '../../work-mode/work-mode.enum';
import { textComponentConfig } from '../../components/component-types/text/text.config';
import { TextAreaOptionInputComponent } from '../../components/component-options/text-area/text-area-option-input.component';
import { makeAnd, makeGamepad } from '../../../testing/factories';
import { NameMapOptionInputComponent } from '../../components/component-options/name-map/name-map-option-input.component';
import { CustomComponentRegistry } from '../../components/custom/custom-component-registry.service';

describe('ComponentSettingsComponent', () => {
  let fixture: ComponentFixture<ComponentSettingsComponent>;
  let workModeService: WorkModeService;

  beforeEach(() => {
    configureTestBed([], [ComponentSettingsComponent]);
    workModeService = TestBed.inject(WorkModeService);
    fixture = TestBed.createComponent(ComponentSettingsComponent);
    fixture.detectChanges();
  });

  it('renders no panel while nothing is being placed or selected', () => {
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('lg-card')).toBeNull();
  });

  it("renders a custom component's description as markdown", () => {
    // The description is what the author wrote in the details dialog's
    // markdown field; flattening it to text would show its syntax instead.
    const typeId = TestBed.inject(CustomComponentRegistry).createMaster(
      { symbol: 'X', description: 'Adds **two** numbers on `A`.' },
      'browser'
    );
    workModeService.setSelectedComponentType(typeId);
    fixture.detectChanges();

    const description = (fixture.nativeElement as HTMLElement).querySelector(
      'lg-card lg-markdown'
    )!;
    expect(description.querySelector('strong')?.textContent).toBe('two');
    expect(description.querySelector('code')?.textContent).toBe('A');
    expect(description.textContent).not.toMatch(/[*`]/);
  });

  it('omits inspector-hidden options from the rendered form', () => {
    // The INPUT plug's options are `label` and the inspector-hidden `index`.
    // The hidden one must not render; the direction row renders regardless.
    workModeService.setSelectedComponentType(BuiltInComponentType.INPUT);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('lg-card')).not.toBeNull();
    expect(host.querySelector('app-text-input-option-input')).not.toBeNull();
    expect(host.querySelector('lg-select-button')).not.toBeNull();
    expect(host.querySelector('app-number-option-input')).toBeNull();
  });

  it('offers the text of a placed label, but not of one being placed', () => {
    const textRow = () =>
      fixture.debugElement.query(By.directive(TextAreaOptionInputComponent));
    const workMode = TestBed.inject(WorkModeService);

    workMode.setSelectedComponentType(BuiltInComponentType.TEXT);
    fixture.detectChanges();
    expect(
      fixture.debugElement.query(By.directive(NumberOptionInputComponent))
    ).not.toBeNull();
    expect(textRow()).toBeNull();

    const project = new Project();
    const label = Component.deserialize(
      { pos: [0, 0], options: { fontSize: 12, text: 'Carry' } },
      textComponentConfig
    );
    project.addComponent(label);
    TestBed.inject(ProjectService).setMainProject(project);
    workMode.setMode(WorkMode.SELECT);
    project.selectionManager.commit(new Rectangle(0, 0, 1, 1), WorkMode.SELECT);
    fixture.detectChanges();
    expect(textRow()).not.toBeNull();

    project.destroy({ children: true });
  });

  it('commits a placed component option edit as an undoable, dirtying action', () => {
    // A placed component's `commit` must route through ChangeOptionAction so
    // the edit is undoable and dirties the project, not write the option.
    const projectService = TestBed.inject(ProjectService);
    const metadataStore = TestBed.inject(ProjectMetadataStore);

    const project = new Project();
    const and = makeAnd();
    and.position.set(0, 0);
    project.addComponent(and);
    metadataStore.register(project, {
      id: 'p',
      name: 'P',
      type: 'project',
      source: 'browser',
      visibility: 'private'
    });
    projectService.setMainProject(project);
    project.selectionManager.commit(new Rectangle(0, 0, 3, 3), WorkMode.SELECT);
    fixture.detectChanges();

    const numberInput = fixture.debugElement.query(
      By.directive(NumberOptionInputComponent)
    ).componentInstance as NumberOptionInputComponent;
    // numInputs starts at 2; committing 3 must dispatch the action that applies it.
    numberInput.commit()(3);

    expect(and.options.numInputs.value).toBe(3);
    expect(metadataStore.isDirty(project)).toBe(true);

    project.actionManager.undo();
    expect(and.options.numInputs.value).toBe(2);

    project.destroy({ children: true });
  });

  it('routes a placed component direction edit through selection rotation', () => {
    // A direction change must rotate about the midpoint like the rotate
    // buttons, so it delegates to the selection-rotate command in signed
    // quarter-turns rather than pinning the body's top-left corner.
    const projectService = TestBed.inject(ProjectService);
    const metadataStore = TestBed.inject(ProjectMetadataStore);

    const project = new Project();
    const and = makeAnd();
    and.position.set(0, 0);
    project.addComponent(and);
    metadataStore.register(project, {
      id: 'p',
      name: 'P',
      type: 'project',
      source: 'browser',
      visibility: 'private'
    });
    projectService.setMainProject(project);
    project.selectionManager.commit(new Rectangle(0, 0, 3, 3), WorkMode.SELECT);
    fixture.detectChanges();

    const requested: number[] = [];
    const sub = project.rotateRequest$.subscribe((steps) =>
      requested.push(steps)
    );

    // For an AND gate the direction row is the only lg-select-button;
    // numInputs renders as a number input.
    const directionRow = fixture.debugElement.query(
      By.directive(LgSelectButton)
    );
    // From the default E, committing W is a half turn: two clockwise steps.
    directionRow.triggerEventHandler('ngModelChange', Direction.W);

    expect(requested).toEqual([2]);
    // The command carries the rotation; the panel never mutates the component
    // or dirties the project.
    expect(and.direction).toBe(Direction.E);
    expect(metadataStore.isDirty(project)).toBe(false);

    sub.unsubscribe();
    project.destroy({ children: true });
  });

  it('stores a placement-ghost direction edit as the sticky per-type direction', () => {
    // The ghost has no live instance to rotate: its direction row writes the
    // sticky per-type placement direction fresh ghosts start from.
    workModeService.setSelectedComponentType(BuiltInComponentType.INPUT);
    fixture.detectChanges();

    const directionRow = fixture.debugElement.query(
      By.directive(LgSelectButton)
    );
    directionRow.triggerEventHandler('ngModelChange', Direction.S);

    expect(
      workModeService.placementDirectionFor(BuiltInComponentType.INPUT)
    ).toBe(Direction.S);
    // Other types keep their own default.
    expect(
      workModeService.placementDirectionFor(BuiltInComponentType.AND)
    ).toBe(Direction.E);
  });

  it('records a name-map commit only when the names change by value', () => {
    const projectService = TestBed.inject(ProjectService);
    const metadataStore = TestBed.inject(ProjectMetadataStore);

    const project = new Project();
    const pad = makeGamepad({ names: { a: 'Jump', b: 'Fire' } });
    const names = pad.options.names;
    project.addComponent(pad);
    metadataStore.register(project, {
      id: 'p',
      name: 'P',
      type: 'project',
      source: 'browser',
      visibility: 'private'
    });
    projectService.setMainProject(project);
    project.selectionManager.commit(
      new Rectangle(-1, -1, 20, 20),
      WorkMode.SELECT
    );
    fixture.detectChanges();

    const row = fixture.debugElement.query(
      By.directive(NameMapOptionInputComponent)
    ).componentInstance as NameMapOptionInputComponent;
    const history = () => project.actionManager.history.length;
    const before = history();

    // Equal by value: another object, other key order, untrimmed.
    row.commit()({ b: 'Fire ', a: 'Jump' });
    expect(history()).toBe(before);
    expect(metadataStore.isDirty(project)).toBe(false);

    row.commit()({ a: 'Jump', b: 'Run' });
    expect(history()).toBe(before + 1);
    expect(names.value).toEqual({ a: 'Jump', b: 'Run' });

    project.actionManager.undo();
    expect(names.value).toEqual({ a: 'Jump', b: 'Fire' });

    project.destroy({ children: true });
  });
});
