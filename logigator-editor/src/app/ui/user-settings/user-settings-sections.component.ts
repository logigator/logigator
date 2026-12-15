import { Component } from '@angular/core';
import { LgUserPanelSection } from '@logigator/ui';
import { ThemeSwitcherComponent } from '../../theming/theme-switcher/theme-switcher.component';
import { LanguageSwitcherComponent } from '../../translation/language-switcher/language-switcher.component';
import { TranslateDirective } from '../../translation/translate.directive';

/**
 * The settings sections of the user panel: the theme and the language, the two
 * preferences the whole origin shares. The editor's own settings are a dialog,
 * opened from the Edit menu and the compact project menu.
 */
@Component({
  selector: 'app-user-settings-sections',
  imports: [
    TranslateDirective,
    LgUserPanelSection,
    ThemeSwitcherComponent,
    LanguageSwitcherComponent
  ],
  host: { class: 'contents' },
  templateUrl: './user-settings-sections.component.html'
})
export class UserSettingsSectionsComponent {}
