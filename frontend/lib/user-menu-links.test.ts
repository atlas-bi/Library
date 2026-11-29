import { describe, expect, it } from 'vitest';
import {
    userProfileHref,
    userSettingsHref,
    userStarsHref,
} from '@/lib/user-menu-links';

describe('user-menu-links', () => {
    it('builds profile and stars links with id when signed in', () => {
        expect(userProfileHref(true, '42')).toBe('/users?id=42');
        expect(userStarsHref(true, '42')).toBe('/users?id=42#stars');
    });

    it('falls back to login with returnTo when signed out', () => {
        expect(userProfileHref(false, '42')).toBe('/auth/login?returnTo=%2Fusers');
        expect(userStarsHref(false, null)).toBe(
            '/auth/login?returnTo=%2Fusers%23stars',
        );
        expect(userSettingsHref(false)).toBe(
            '/auth/login?returnTo=%2Fusers%2Fsettings',
        );
    });
});