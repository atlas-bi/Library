import type { NextRequest } from 'next/server';
import { proxyLegacyBackend } from '@/lib/legacy-data-proxy';

export async function GET(request: NextRequest) {
    return proxyLegacyBackend(`/Data/Code${request.nextUrl.search}`);
}
