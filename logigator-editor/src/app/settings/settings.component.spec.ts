import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { configureTestBed } from '../../testing/configure-test-bed';
import { EditorSettingsService } from './editor-settings.service';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    configureTestBed([], [SettingsComponent]);
  });

  afterEach(() => localStorage.clear());

  it('gives every setting a switch that writes it and names its explanation', async () => {
    const { settings } = TestBed.inject(EditorSettingsService);
    const fixture = TestBed.createComponent(SettingsComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    for (const setting of settings) {
      const input = host.querySelector<HTMLInputElement>(
        `#setting-${setting.key}`
      )!;
      const described = input.getAttribute('aria-describedby');
      expect(host.querySelector(`#${described}`)).not.toBeNull();

      const before = setting.value();
      expect(input.checked).toBe(before);
      input.click();
      expect(setting.value()).toBe(!before);
    }
  });
});
