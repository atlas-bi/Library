import type { NextRequest } from 'next/server';
import { resolveLegacyFileApiPath } from '@/lib/legacy-data';
import { proxyLegacyApi } from '@/lib/legacy-data-proxy';

export async function GET(request: NextRequest) {
    const apiPath = resolveLegacyFileApiPath(request.nextUrl.searchParams);
    if (!apiPath) {
        return new Response('Unsupported legacy file URL', { status: 400 });
    }
    return proxyLegacyApi(apiPath);
}
