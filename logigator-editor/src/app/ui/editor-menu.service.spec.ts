import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DialogService, type MenuItem } from '@logigator/ui';
import { configureTestBed } from '../../testing/configure-test-bed';
import { SettingsComponent } from '../settings/settings.component';
import { WorkModeService } from '../work-mode/work-mode.service';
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

  it.each(['items', 'compactItems'] as const)(
    'locks the entries that change the circuit in %s during a simulation',
    (model) => {
      const workMode = TestBed.inject(WorkModeService);
      const menu = TestBed.inject(EditorMenuService);
      const locked = () =>
        flatten(menu[model]())
          .filter((item) => item.disabled)
          .map((item) => item.label);
      expect(locked()).toEqual([]);

      workMode.setSimulationMode(true);
      const edits = ['undo', 'redo', 'cut', 'paste', 'delete', 'repairWires'];
      expect(locked()).toEqual(
        (model === 'items' ? edits : ['repairWires']).map(
          (edit) => `titleBar.menuBar.edit.items.${edit}.label`
        )
      );

      workMode.setSimulationMode(false);
      expect(locked()).toEqual([]);
    }
  );
});
