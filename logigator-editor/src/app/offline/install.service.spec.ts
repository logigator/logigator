import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import type { MenuItem } from '@logigator/ui';
import { configureTestBed } from '../../testing/configure-test-bed';
import { EditorMenuService } from '../ui/editor-menu.service';

describe('installing the editor', () => {
  let menu: EditorMenuService;

  beforeEach(() => {
    configureTestBed();
    menu = TestBed.inject(EditorMenuService);
  });

  function entries(): MenuItem[] {
    return [
      ...menu.items().flatMap((item) => item.items ?? []),
      ...menu.compactItems()
    ].filter(
      ({ label }) => label === 'titleBar.menuBar.file.items.installApp.label'
    );
  }

  function announce() {
    const event = Object.assign(
      new Event('beforeinstallprompt', { cancelable: true }),
      { prompt: vi.fn().mockResolvedValue(undefined) }
    );
    window.dispatchEvent(event);
    return event;
  }

  it('is offered in both menus once the browser can, without its banner', () => {
    expect(entries()).toHaveLength(0);
    const event = announce();
    expect(entries()).toHaveLength(2);
    expect(event.defaultPrevented).toBe(true);
  });

  it('uses an announcement once, as the browser allows', () => {
    const event = announce();
    entries()[0].command!({});
    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(entries()).toHaveLength(0);
  });

  it('is withdrawn when the editor is installed another way', () => {
    announce();
    window.dispatchEvent(new Event('appinstalled'));
    expect(entries()).toHaveLength(0);
  });
});
