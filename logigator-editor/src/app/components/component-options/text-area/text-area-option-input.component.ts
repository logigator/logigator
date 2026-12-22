import { Component, input } from '@angular/core';
import type { ComponentOptionInput } from '../../component-option';
import type { TextAreaComponentOption } from './text-area.component-option';
import { DialogOptionButtonComponent } from '../dialog-option-button/dialog-option-button.component';
import { TextAreaDialogComponent } from './text-area-dialog.component';

@Component({
  selector: 'app-text-area-option-input',
  imports: [DialogOptionButtonComponent, TextAreaDialogComponent],
  template: `
    <app-dialog-option-button
      [label]="option().label"
      (open)="dialog.open(option().value)"
    />
    <app-text-area-dialog
      #dialog
      [option]="option()"
      (saved)="commit()($event)"
    />
  `
})
export class TextAreaOptionInputComponent implements ComponentOptionInput<string> {
  public readonly option = input.required<TextAreaComponentOption>();
  public readonly commit = input.required<(value: string) => void>();
}
