import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LgButton, LgDrawer } from '@logigator/ui';
import { SiteLinks } from '../site-links';
import { TranslateDirective } from '../../translation/translate.directive';
import { TranslationKey } from '../../translation/translation-key.model';
import { DRAWER_LINK_ACTIVE_CLASS, DRAWER_LINK_CLASS } from '../link-classes';

interface NavEntry {
  readonly labelKey: TranslationKey;
  readonly icon: string;
  readonly path: string;
}

interface NavGroup {
  readonly headingKey?: TranslationKey;
  readonly entries: readonly NavEntry[];
}

/**
 * The compact-viewport navigation: the editor, the destinations the bar drops
 * below `md`, and the footer's links. The account rows and the language and
 * theme controls are in the account panel, which the bar keeps at every width.
 * `visible` is one-way, as `LgDrawer`'s own is — the bar owns the state and
 * re-derives it from `visibleChange`.
 */
@Component({
  selector: 'web-nav-drawer',
  imports: [
    RouterLink,
    RouterLinkActive,
    LgButton,
    LgDrawer,
    TranslateDirective
  ],
  templateUrl: './nav-drawer.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavDrawer {
  public readonly visible = input(false);
  public readonly visibleChange = output<boolean>();

  protected readonly links = inject(SiteLinks);
  protected readonly drawerLinkClass = DRAWER_LINK_CLASS;
  protected readonly drawerLinkActiveClass = DRAWER_LINK_ACTIVE_CLASS;

  protected readonly groups = computed<readonly NavGroup[]>(() => [
    {
      entries: [
        {
          labelKey: 'header.docs',
          icon: 'ph ph-book-open',
          path: this.links.docs()
        },
        {
          labelKey: 'header.examples',
          icon: 'ph ph-flask',
          path: this.links.examples()
        }
      ]
    },
    {
      headingKey: 'header.community',
      entries: [
        {
          labelKey: 'pages.community.nav.projects',
          icon: 'ph ph-folder-open',
          path: this.links.communityProjects()
        },
        {
          labelKey: 'pages.community.nav.components',
          icon: 'ph ph-circuitry',
          path: this.links.communityComponents()
        }
      ]
    }
  ]);

  protected close(): void {
    this.visibleChange.emit(false);
  }
}
