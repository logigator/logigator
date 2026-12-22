import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LgToggleSwitch } from '@logigator/ui';
import { EditorSettingsService } from './editor-settings.service';
import { EditorSetting } from './editor-setting';
import { AnalyticsService } from '../analytics/analytics.service';
import { AnalyticsEvent } from '../analytics/analytics.mapping';
import { TranslateDirective } from '../translation/translate.directive';

/**
 * The editor settings dialog's content: an on/off switch with its explanation
 * for every setting in `EditorSettingsService`. A switch applies at once, so
 * the dialog has nothing to confirm.
 */
@Component({
  selector: 'app-settings',
  imports: [FormsModule, LgToggleSwitch, TranslateDirective],
  templateUrl: './settings.component.html'
})
export class SettingsComponent {
  protected readonly editorSettings = inject(EditorSettingsService);
  private readonly analytics = inject(AnalyticsService);

  protected setSetting(setting: EditorSetting, value: boolean): void {
    setting.set(value);
    this.analytics.capture(AnalyticsEvent.SettingChanged, {
      setting: setting.key,
      value
    });
  }
}
