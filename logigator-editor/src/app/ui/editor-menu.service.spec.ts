import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DialogService, type MenuItem } from '@logigator/ui';
import { configureTestBed } from '../../testing/configure-test-bed';
import { SettingsComponent } from '../settings/settings.component';
import { EditorMenuService } from './editor-menu.service';

function flatten(items: readonly MenuItem[]): MenuItem[] {
  return items.flatMap((item) => [item, ...flatten(item.items ?? [])]);
}

describe('EditorMenuService', () => {
  beforeEach(() => configureTestBed());

  // Neither layout shows the settings anywhere else.
  it.each(['items', 'compactItems'] as const)(
    'opens the editor settings from %s',
    (model) => {
      const open = vi
        .spyOn(TestBed.inject(DialogService), 'open')
        .mockReturnValue(undefined as never);
      const menu = TestBed.inject(EditorMenuService);
      const entry = flatten(menu[model]()).find(
        (item) => item.icon === 'ph ph-gear'
      );

      entry!.command!({});

      expect(open).toHaveBeenCalledWith(SettingsComponent, expect.anything());
    }
  );
});
