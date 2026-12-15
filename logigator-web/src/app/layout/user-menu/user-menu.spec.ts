import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ComponentFixture } from '@angular/core/testing';
import type { UserResponse } from '@logigator/contract';
import { AVAILABLE_LANGUAGES } from '@logigator/core';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { Router } from '@angular/router';
import { PreferencesService } from '../../storage/preferences.service';
import { TranslationService } from '../../translation/translation.service';
import { SessionService } from '../../user/session.service';
import { SiteLinks } from '../site-links';
import { HomeContentService } from '../../pages/home/home-content.service';
import { UserMenu } from './user-menu';

/**
 * The home route resolves its listings before it activates, and a language
 * switch is a navigation — so without this the switch under test would wait on
 * three API reads that have nothing to do with it.
 */
const resolvedHomeContent = {
  provide: HomeContentService,
  useValue: { resolve: () => Promise.resolve() }
};

function overlay(selector: string): HTMLElement[] {
  return [
    ...document.querySelectorAll<HTMLElement>(
      `.cdk-overlay-container ${selector}`
    )
  ];
}

/**
 * Opens the account panel, then the language select inside it. Awaited because
 * `ngModel` writes the control's value a microtask after the binding runs, and
 * the selected option is what these assert on.
 */
async function openLanguages(): Promise<ComponentFixture<UserMenu>> {
  const f = TestBed.createComponent(UserMenu);
  f.detectChanges();
  (f.nativeElement.querySelector('button') as HTMLButtonElement).click();
  f.detectChanges();
  overlay('lg-select [role=combobox]')[0].click();
  await f.whenStable();
  return f;
}

describe('UserMenu', () => {
  beforeEach(() => {
    configureTestBed([resolvedHomeContent]);
  });

  afterEach(() => {
    document
      .querySelectorAll('.cdk-overlay-container')
      .forEach((el) => el.remove());
    document.cookie = 'preferences=; max-age=0; path=/';
    TestBed.resetTestingModule();
  });

  it('links to the my area only while somebody is signed in', () => {
    const links = TestBed.inject(SiteLinks);
    const myArea = [links.myProjects(), links.myComponents(), links.account()];
    const offered = () => {
      const hrefs = overlay('a').map((a) => a.getAttribute('href'));
      return myArea.filter((path) => hrefs.includes(path));
    };

    const f = TestBed.createComponent(UserMenu);
    f.detectChanges();
    (f.nativeElement.querySelector('button') as HTMLButtonElement).click();
    f.detectChanges();
    expect(offered()).toEqual([]);

    TestBed.inject(SessionService).signedIn({
      username: 'marek_h'
    } as UserResponse);
    f.detectChanges();
    expect(offered()).toEqual(myArea);
  });

  it('offers every language, marking the one the document is rendered in', async () => {
    await openLanguages();

    const options = overlay('[role=option]');
    expect(options.map((option) => option.textContent?.trim())).toEqual(
      AVAILABLE_LANGUAGES.map((language) => language.label)
    );
    expect(
      options
        .filter((option) => option.getAttribute('aria-selected') === 'true')
        .map((option) => option.textContent?.trim())
    ).toEqual(['English']);
  });

  it('switches the document to the chosen language, on the page it is on', async () => {
    // The language is a segment of every URL, so the switch is the table and
    // the prefix together; the shared cookie is what carries the choice to the
    // editor and to the language the API writes mails in.
    const f = await openLanguages();

    overlay('[role=option]')
      .find((option) => option.textContent?.trim() === 'Deutsch')
      ?.click();
    f.detectChanges();

    expect(TestBed.inject(PreferencesService).get('lang')).toBe('de');
    await vi.waitFor(() => {
      expect(TestBed.inject(TranslationService).getActiveLang()).toBe('de');
      expect(TestBed.inject(Router).url).toBe('/de');
    });
  });
});
