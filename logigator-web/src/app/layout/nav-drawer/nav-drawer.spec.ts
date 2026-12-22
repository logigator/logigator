import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { NavDrawer } from './nav-drawer';

async function openDrawer(): Promise<ComponentFixture<NavDrawer>> {
  const f = TestBed.createComponent(NavDrawer);
  f.componentRef.setInput('visible', true);
  await f.whenStable();
  return f;
}

describe('NavDrawer', () => {
  beforeEach(() => {
    configureTestBed();
  });

  afterEach(() => {
    document
      .querySelectorAll('.cdk-overlay-container')
      .forEach((el) => el.remove());
    TestBed.resetTestingModule();
  });

  it('asks to be closed by every link in it', async () => {
    // The bar outlives the navigation, so a link that left the drawer open
    // would cover the page it leads to.
    const f = await openDrawer();
    const requests: boolean[] = [];
    f.componentInstance.visibleChange.subscribe((v) => requests.push(v));

    const anchors = document.querySelectorAll<HTMLAnchorElement>(
      '.cdk-overlay-container a'
    );
    expect(anchors.length).toBeGreaterThan(0);
    // Cancelled before the links see it, so none of them navigates.
    const cancel = (event: Event) => event.preventDefault();
    document.addEventListener('click', cancel, { capture: true });
    // A modified click, which the router leaves to the browser.
    anchors.forEach((anchor) =>
      anchor.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          ctrlKey: true
        })
      )
    );
    document.removeEventListener('click', cancel, { capture: true });

    expect(requests).toEqual(Array(anchors.length).fill(false));
  });
});
