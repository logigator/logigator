import { Component, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import {
  EMPTY,
  filter,
  fromEvent,
  map,
  race,
  switchMap,
  take,
  timer
} from 'rxjs';
import { BuiltInComponentType, textMeta } from '@logigator/core';
import { ChangeOptionAction } from '../../actions/actions/change-option.action';
import { TextAreaDialogComponent } from '../../components/component-options/text-area/text-area-dialog.component';
import { textComponentConfig } from '../../components/component-types/text/text.config';
import { Project } from '../../project/project';
import { ProjectService } from '../../project/project.service';

/** How long a release may take to produce its click; a long press has none. */
const CLICK_TIMEOUT_MS = 300;

/**
 * Asks for the text of a label as soon as it is placed. The placement settings
 * leave the text out, so this is where a new label gets its own.
 */
@Component({
  selector: 'app-placed-text-editor',
  imports: [TextAreaDialogComponent],
  template: `<app-text-area-dialog [option]="option" (saved)="save($event)" />`
})
export class PlacedTextEditorComponent {
  protected readonly option = textComponentConfig.options.text;

  private readonly dialog = viewChild.required(TextAreaDialogComponent);
  private target: { project: Project; componentId: number } | null = null;

  constructor() {
    toObservable(inject(ProjectService).activeProject)
      .pipe(
        switchMap((project) =>
          project
            ? project.componentPlaced$.pipe(
                filter(
                  (component) =>
                    component.config.type === BuiltInComponentType.TEXT
                ),
                // The click or tap that placed the label still sends its click, which
                // would press whatever the dialog puts under the pointer.
                switchMap((component) =>
                  race(
                    fromEvent(document, 'click', { capture: true }),
                    timer(CLICK_TIMEOUT_MS)
                  ).pipe(
                    take(1),
                    map(() => ({ project, componentId: component.id }))
                  )
                )
              )
            : EMPTY
        ),
        takeUntilDestroyed()
      )
      .subscribe((target) => {
        const text = this.textOf(target);
        if (text === null) return;
        this.target = target;
        // The stand-in is there to be replaced, not edited.
        this.dialog().open(text === textMeta.options.text.default ? '' : text);
      });
  }

  /** An empty text would leave a label nobody can see, so it changes nothing. */
  protected save(text: string): void {
    const target = this.target;
    this.target = null;
    if (!target) return;
    const current = this.textOf(target);
    if (current === null || text.trim() === '' || text === current) return;
    target.project.actionManager.push(
      new ChangeOptionAction(target.componentId, 'text', current, text)
    );
  }

  /** The label's text, or null once the label is gone. */
  private textOf(target: {
    project: Project;
    componentId: number;
  }): string | null {
    if (target.project.destroyed) return null;
    const component = target.project.getComponentById(target.componentId);
    return component ? (component.options['text'].value as string) : null;
  }
}
