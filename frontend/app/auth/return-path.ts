const fallbackOrigin = 'https://atlas.invalid';

export type SearchParamsLike = Record<
    string,
    string | string[] | undefined
>;

export function safeReturnPath(value: string | null | undefined): string {
    if (!value) return '/';

    const trimmed = value.trim();
    if (
        !trimmed.startsWith('/') ||
        trimmed.startsWith('//') ||
        trimmed.includes('\\') ||
        trimmed.includes('\0')
    ) {
        return '/';
    }

    let parsed: URL;
    try {
        parsed = new URL(trimmed, fallbackOrigin);
    } catch {
        return '/';
    }

    if (parsed.origin !== fallbackOrigin) return '/';
    return `${parsed.pathname}${parsed.search}${parsed.hash}` || '/';
}

/** Build pathname + query for login returnTo from page searchParams. */
export function pathWithQuery(
    pathname: string,
    searchParams?: SearchParamsLike | null,
): string {
    if (!searchParams) return pathname;

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
        if (value === undefined) continue;
        if (Array.isArray(value)) {
            for (const item of value) {
                if (item !== undefined) params.append(key, item);
            }
        } else {
            params.set(key, value);
        }
    }

    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
}

export function loginPath(returnTo: string): string {
    const safe = safeReturnPath(returnTo);
    if (safe === '/') return '/auth/login';
    return `/auth/login?returnTo=${encodeURIComponent(safe)}`;
}

export function buildLoginCallbackUrl(
    origin: string,
    returnTo: string | null,
): string {
    const callback = new URL('/auth/callback', origin.replace(/\/+$/, ''));
    const safe = safeReturnPath(returnTo);
    if (safe !== '/') callback.searchParams.set('returnTo', safe);
    return callback.toString();
}
