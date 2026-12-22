import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Point } from 'pixi.js';
import { BuiltInComponentType } from '@logigator/core';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { ClipboardService } from '../../clipboard/clipboard.service';
import { ComponentProviderService } from '../../components/component-provider.service';
import { Project } from '../../project/project';
import { ProjectService } from '../../project/project.service';
import { ComponentPlacementSession } from '../../rendering/sessions/component-placement.session';
import { PastePlacementSession } from '../../rendering/sessions/paste-placement.session';
import { PlacedTextEditorComponent } from './placed-text-editor.component';

describe('PlacedTextEditorComponent', () => {
  let project: Project;
  let fixture: ComponentFixture<PlacedTextEditorComponent>;

  const settle = () => {
    TestBed.inject(ApplicationRef).tick();
    fixture.detectChanges();
  };
  const field = () =>
    document.querySelector<HTMLTextAreaElement>(
      '.cdk-overlay-container textarea'
    );
  const labels = () =>
    [...project.components].map((c) => c.options['text']?.value);

  /** Places a component as a tap does: the release, then its click. */
  const place = (type: BuiltInComponentType) => {
    const config = TestBed.inject(ComponentProviderService).getComponent(type)!;
    new ComponentPlacementSession(
      project,
      project.floatingLayer.dragLayer,
      new Point(4, 4),
      config
    ).onEnd();
    settle();
  };
  const click = () => {
    document.body.click();
    settle();
  };
  /** The dialog's last button is Save. */
  const save = (text: string) => {
    field()!.value = text;
    field()!.dispatchEvent(new Event('input'));
    settle();
    [
      ...document.querySelectorAll<HTMLButtonElement>(
        '.cdk-overlay-container [role=dialog] button'
      )
    ]
      .at(-1)!
      .click();
    settle();
  };

  beforeEach(() => {
    configureTestBed([], [PlacedTextEditorComponent]);
    project = new Project();
    TestBed.inject(ProjectService).setMainProject(project);
    fixture = TestBed.createComponent(PlacedTextEditorComponent);
    settle();
  });

  afterEach(() => {
    fixture.destroy();
    project.destroy();
    document.querySelector('.cdk-overlay-container')?.remove();
  });

  it('asks for the text of a placed label, once its tap is over', () => {
    place(BuiltInComponentType.TEXT);
    expect(field()).toBeNull();

    click();
    expect(field()!.value).toBe('');

    save('Carry');
    expect(labels()).toEqual(['Carry']);
    project.actionManager.undo();
    expect(labels()).toEqual(['[insert text]']);
  });

  it('keeps the label as it is when nothing is typed', () => {
    place(BuiltInComponentType.TEXT);
    click();
    save('  ');

    expect(labels()).toEqual(['[insert text]']);
    expect(project.actionManager.pointer).toBe(1);
  });

  it('stays closed for other components, pasted labels and a redo', () => {
    place(BuiltInComponentType.AND);
    click();
    expect(field()).toBeNull();

    place(BuiltInComponentType.TEXT);
    project.actionManager.undo();
    click(); // the label is gone by now
    project.actionManager.redo();
    settle();
    click();
    expect(field()).toBeNull();

    project.pasteRequest$.subscribe(({ components, wires }) =>
      new PastePlacementSession(
        project,
        project.floatingLayer.dragLayer,
        components,
        wires
      ).onEnd()
    );
    const clipboard = TestBed.inject(ClipboardService);
    project.selectionManager.select([...project.components], []);
    clipboard.copy(project);
    clipboard.paste(project);
    settle();
    click();
    expect(project.componentCount).toBe(4);
    expect(field()).toBeNull();
  });
});
