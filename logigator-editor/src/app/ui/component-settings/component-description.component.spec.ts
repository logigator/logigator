import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { ComponentDescriptionComponent } from './component-description.component';

describe('ComponentDescriptionComponent', () => {
  let fixture: ComponentFixture<ComponentDescriptionComponent>;
  let fullHeight: number;

  const host = () => fixture.nativeElement as HTMLElement;
  const button = () => host().querySelector('button');
  const content = () => host().querySelector<HTMLElement>('[id]')!;

  beforeEach(() => {
    configureTestBed([], [ComponentDescriptionComponent]);
    // Two lines fit into 48 px, whatever the text's full height is.
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(48);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(
      () => fullHeight
    );
  });

  afterEach(() => vi.restoreAllMocks());

  function render(text: string, height: number): void {
    fullHeight = height;
    fixture.componentRef.setInput('text', text);
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ComponentDescriptionComponent);
  });

  it('offers no button for a text that fits', () => {
    render('Short', 48);
    expect(button()).toBeNull();
  });

  it('opens and closes a longer text, telling assistive technology which', () => {
    render('Long', 200);
    expect(button()!.getAttribute('aria-controls')).toBe(content().id);
    expect(button()!.getAttribute('aria-expanded')).toBe('false');

    button()!.click();
    fixture.detectChanges();
    expect(button()!.getAttribute('aria-expanded')).toBe('true');

    button()!.click();
    fixture.detectChanges();
    expect(button()!.getAttribute('aria-expanded')).toBe('false');
  });

  it('starts closed again for the next component', () => {
    render('Long', 200);
    button()!.click();
    fixture.detectChanges();

    render('Another long one', 200);
    expect(button()!.getAttribute('aria-expanded')).toBe('false');

    render('Short', 48);
    expect(button()).toBeNull();
  });

  it('starts the next text at its top', () => {
    render('Long', 400);
    button()!.click();
    fixture.detectChanges();
    content().scrollTop = 300;

    render('Another long one', 200);
    content().dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(content().scrollTop).toBe(0);
    expect(button()!.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens when the browser scrolls hidden text into view', () => {
    render('Long with a [link](https://example.com)', 200);
    content().scrollTop = 30;
    content().dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(button()!.getAttribute('aria-expanded')).toBe('true');
  });
});
