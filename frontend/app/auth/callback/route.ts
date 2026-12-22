import { NextResponse } from 'next/server';
import { getServerApiBase } from '@/lib/api-base';
import { getAuthRedirectOrigin } from '../redirect-origin';
import { loginPath, safeReturnPath } from '../return-path';
import { setAuthCookie } from '../session-cookie';

export async function GET(request: Request) {
    const url = new URL(request.url);
    const redirectOrigin = getAuthRedirectOrigin(request.url);
    const returnTo = safeReturnPath(url.searchParams.get('returnTo'));
    const code = url.searchParams.get('code');
    const token = code ? await redeemLoginCode(code) : null;

    if (!token) {
        return NextResponse.redirect(
            new URL(loginPath(returnTo), redirectOrigin),
        );
    }

    const response = NextResponse.redirect(new URL(returnTo, redirectOrigin));
    setAuthCookie(response, token, redirectOrigin);

    return response;
}

async function redeemLoginCode(code: string): Promise<string | null> {
    const apiBase = getServerApiBase();
    if (!apiBase) return null;

    const response = await fetch(`${apiBase}/api/auth/session`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code }),
        cache: 'no-store',
    });
    if (!response.ok) return null;

    const body = (await response.json()) as { token?: unknown };
    return typeof body.token === 'string' && body.token.length > 0
        ? body.token
        : null;
}
