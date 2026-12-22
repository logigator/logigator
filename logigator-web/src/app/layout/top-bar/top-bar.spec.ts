import { beforeEach, describe, expect, it } from 'vitest';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { SiteLinks } from '../site-links';
import { TopBar } from './top-bar';

@Component({ template: '' })
class BlankPage {}

/** The paths of the bar's links marked as current on the page at `url`. */
async function currentLinks(url: string): Promise<(string | null)[]> {
  const f = TestBed.createComponent(TopBar);
  await TestBed.inject(Router).navigateByUrl(url);
  await f.whenStable();
  return [
    ...(f.nativeElement as HTMLElement).querySelectorAll(
      'a[aria-current="page"]'
    )
  ].map((link) => link.getAttribute('href'));
}

describe('TopBar', () => {
  beforeEach(() => {
    configureTestBed();
    // The real routes resolve their content from the API before activating.
    TestBed.inject(Router).resetConfig([{ path: '**', component: BlankPage }]);
  });

  it.each([
    '/en/community/projects?page=2',
    '/en/community/components',
    '/en/community/components/some-link',
    '/en/community/users/some-id'
  ])('marks the community entry on %s', async (url) => {
    const community = TestBed.inject(SiteLinks).communityProjects();
    expect(await currentLinks(url)).toEqual([community]);
  });

  it('marks nothing on a page the bar has no entry for', async () => {
    expect(await currentLinks('/en/my/projects')).toEqual([]);
  });
});
