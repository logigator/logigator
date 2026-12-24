import { beforeEach, describe, expect, it } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { UserResponse } from '@logigator/contract';
import { configureTestBed } from '../../../testing/configure-test-bed';
import { makeUser } from '../../../testing/user-fixtures';
import { UserService } from '../../user/user.service';
import { UserMenuService } from './user-menu.service';

describe('UserMenuService', () => {
  const user = signal<UserResponse | null>(null);

  beforeEach(() => {
    user.set(null);
    configureTestBed([
      { provide: UserService, useValue: { user, offline: () => false } }
    ]);
  });

  it.each([null, makeUser('marek')])(
    'opens every website page in a tab of its own, so the board stays put',
    (account) => {
      user.set(account);
      const links = TestBed.inject(UserMenuService)
        .rows()
        .filter((row) => row.href);

      expect(links.length).toBeGreaterThan(0);
      expect(links.filter((row) => row.target !== '_blank')).toEqual([]);
    }
  );
});
