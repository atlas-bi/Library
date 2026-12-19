import type { NextRequest } from 'next/server';
import { resolveLegacyImgApiPath } from '@/lib/legacy-data';
import { proxyLegacyApi } from '@/lib/legacy-data-proxy';

export async function GET(request: NextRequest) {
    const apiPath = resolveLegacyImgApiPath(request.nextUrl.searchParams);
    if (!apiPath) {
        return new Response('Unsupported legacy image URL', { status: 400 });
    }
    return proxyLegacyApi(apiPath);
}
