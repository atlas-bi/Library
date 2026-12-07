import { cookies } from 'next/headers';
import { getToken } from '@/lib/auth';

export type AtlasClientContext = {
    isHyperspace: boolean;
    isAgl: boolean;
};

export type BuildServerAuthorizedHeadersResult =
    | { ok: true; headers: Record<string, string> }
    | { ok: false; error: 'auth_required' };

export function readAtlasClientContext(
    cookieStore: Awaited<ReturnType<typeof cookies>>,
): AtlasClientContext {
    return {
        isHyperspace: cookieStore.get('EPIC')?.value === '1',
        isAgl: cookieStore.get('AGL')?.value === '1',
    };
}

export async function getAtlasClientContext(): Promise<AtlasClientContext> {
    const cookieStore = await cookies();
    return readAtlasClientContext(cookieStore);
}

/**
 * Forwards Bearer auth plus EPIC/AGL cookies so the API can build Hyperspace run URLs.
 */
export async function buildServerAuthorizedHeaders(
    extra?: HeadersInit,
): Promise<BuildServerAuthorizedHeadersResult> {
    const token = await getToken();
    if (!token) return { ok: false, error: 'auth_required' };

    const cookieStore = await cookies();
    const contextCookies: string[] = [];
    if (cookieStore.get('EPIC')?.value === '1') {
        contextCookies.push('EPIC=1');
    }
    if (cookieStore.get('AGL')?.value === '1') {
        contextCookies.push('AGL=1');
    }

    const headers = new Headers(extra);
    headers.set('Authorization', `Bearer ${token}`);
    if (contextCookies.length > 0) {
        const existing = headers.get('Cookie');
        headers.set(
            'Cookie',
            existing
                ? `${existing}; ${contextCookies.join('; ')}`
                : contextCookies.join('; '),
        );
    }

    return { ok: true, headers: Object.fromEntries(headers.entries()) };
}