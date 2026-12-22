import {
  afterNextRender,
  afterRenderEffect,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild
} from '@angular/core';
import { LgMarkdown } from '@logigator/ui';
import { TranslateDirective } from '../../translation/translate.directive';

let nextId = 0;

/**
 * A component's description, two lines of it until the reader asks for more, so
 * the options below stay in reach on a small board.
 */
@Component({
  selector: 'app-component-description',
  imports: [LgMarkdown, TranslateDirective],
  host: { class: 'block' },
  // Markdown under the user-content rule for built-ins too: a custom
  // component's description is a member's text and needs it, and one renderer
  // keeps the two kinds looking alike in the same slot. It also parses
  // synchronously, so switching selection never shows the old description for a
  // frame.
  //
  // Open, it is capped and scrolled on its own, since an author's description
  // has no length limit. The padding is pulled out into the card's own by an
  // equal negative margin, so the text keeps its width and the gap only shows
  // once a scrollbar sits beside it. Closed, the height cap backs the line
  // clamp up for what is taller than a line of text, a heading or a picture.
  template: `
    <div
      #content
      [id]="contentId"
      [class]="
        expanded()
          ? '-mr-2 max-h-56 overflow-y-auto overscroll-contain pr-2'
          : 'line-clamp-2 max-h-16'
      "
      (scroll)="onScroll()"
    >
      <lg-markdown [data]="text()" userContent />
    </div>
    @if (truncated()) {
      <button
        *appTranslate="let t"
        type="button"
        class="mt-1 rounded-sm text-sm text-primary outline-none hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        [attr.aria-expanded]="expanded()"
        [attr.aria-controls]="contentId"
        (click)="toggle()"
      >
        {{ t(expanded() ? 'common.showLess' : 'common.showMore') }}
      </button>
    }
  `
})
export class ComponentDescriptionComponent {
  public readonly text = input.required<string>();

  protected readonly contentId = `component-description-${++nextId}`;
  /** Every description starts closed. */
  protected readonly expanded = linkedSignal<string, boolean>({
    source: this.text,
    computation: () => false
  });
  /** Whether the closed text hides anything. */
  protected readonly truncated = signal(false);

  private readonly content =
    viewChild.required<ElementRef<HTMLElement>>('content');

  constructor() {
    // The element outlives its text, and would keep the offset of the last one.
    afterRenderEffect(() => {
      this.text();
      this.content().nativeElement.scrollTop = 0;
    });
    afterRenderEffect(() => {
      this.text();
      this.measure();
    });

    // The card's width decides how many lines the text takes.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.content().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Only the closed text can tell; open, the last answer stands. */
  private measure(): void {
    if (this.expanded()) return;
    const { scrollHeight, clientHeight } = this.content().nativeElement;
    // Fractional line heights round to a pixel either way.
    this.truncated.set(scrollHeight > clientHeight + 1);
  }

  protected toggle(): void {
    this.expanded.update((expanded) => !expanded);
    this.content().nativeElement.scrollTop = 0;
  }

  /**
   * Closed, nothing but the browser scrolls the text: it brings a focused link
   * or a search match into view, which then must not stay cut off.
   */
  protected onScroll(): void {
    if (!this.expanded() && this.content().nativeElement.scrollTop > 0) {
      this.expanded.set(true);
    }
  }
}
