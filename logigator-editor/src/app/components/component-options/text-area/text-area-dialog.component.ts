import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LgButton, LgDialog, LgTextarea } from '@logigator/ui';
import type { TextAreaComponentOption } from './text-area.component-option';
import { TranslateDirective } from '../../../translation/translate.directive';

/** Edits a draft of a text-area option's value; `save` hands it over. */
@Component({
  selector: 'app-text-area-dialog',
  imports: [FormsModule, LgButton, LgDialog, LgTextarea, TranslateDirective],
  templateUrl: './text-area-dialog.component.html'
})
export class TextAreaDialogComponent {
  /** Supplies the title, the placeholder and the length limit. */
  public readonly option = input.required<TextAreaComponentOption>();
  public readonly saved = output<string>();

  protected readonly visible = signal(false);
  protected readonly draft = signal('');

  public open(draft: string): void {
    this.draft.set(draft);
    this.visible.set(true);
  }

  public close(): void {
    this.visible.set(false);
  }

  protected save(): void {
    this.saved.emit(this.draft());
    this.close();
  }
}
