import { loginPath } from '@/app/auth/return-path';

function normalizeUserId(userId?: string | null): number | null {
    const parsed = Number(userId);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function userProfileHref(
    isSignedIn: boolean,
    userId?: string | null,
): string {
    const id = normalizeUserId(userId);
    if (isSignedIn && id) return `/users?id=${id}`;
    if (isSignedIn) return '/users';
    return loginPath('/users');
}

export function userStarsHref(
    isSignedIn: boolean,
    userId?: string | null,
): string {
    const id = normalizeUserId(userId);
    if (isSignedIn && id) return `/users?id=${id}#stars`;
    if (isSignedIn) return '/users#stars';
    return loginPath('/users#stars');
}

export function userSettingsHref(isSignedIn: boolean): string {
    if (isSignedIn) return '/users/settings';
    return loginPath('/users/settings');
}