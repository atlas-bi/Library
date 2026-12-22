import { getServerApiBase } from '@/lib/api-base';
import { getToken } from '@/lib/auth';

export async function proxyLegacyApi(path: string): Promise<Response> {
    const token = await getToken();
    if (!token) {
        return new Response('Authentication required', { status: 401 });
    }

    const apiBase = getServerApiBase();
    if (!apiBase) {
        return new Response('API unavailable', { status: 503 });
    }

    const upstream = await fetch(`${apiBase}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
    });

    const headers = new Headers();
    const contentType = upstream.headers.get('content-type');
    const disposition = upstream.headers.get('content-disposition');
    if (contentType) headers.set('content-type', contentType);
    if (disposition) headers.set('content-disposition', disposition);
    headers.set('x-content-type-options', 'nosniff');

    return new Response(upstream.body, {
        status: upstream.status,
        headers,
    });
}

export async function proxyLegacyBackend(
    pathWithQuery: string,
): Promise<Response> {
    const apiBase = getServerApiBase();
    if (!apiBase) {
        return new Response('API unavailable', { status: 503 });
    }

    const upstream = await fetch(`${apiBase}${pathWithQuery}`, {
        cache: 'no-store',
    });
    const headers = new Headers();
    const contentType = upstream.headers.get('content-type');
    if (contentType) headers.set('content-type', contentType);
    return new Response(upstream.body, {
        status: upstream.status,
        headers,
    });
}
