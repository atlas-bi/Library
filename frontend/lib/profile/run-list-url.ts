export function normalizeRunListUrl(
    url?: string | null,
): string | undefined {
    if (url == null) return undefined;
    const trimmed = url.trim();
    if (!trimmed) return undefined;

    const withSlashes = trimmed.replace(/\\/g, '/');
    if (/^[a-z][a-z0-9+.-]*:/i.test(withSlashes)) {
        return withSlashes;
    }

    const rooted = withSlashes.replace(/^\/+/, '/');
    return rooted.startsWith('/') ? rooted : `/${rooted}`;
}
