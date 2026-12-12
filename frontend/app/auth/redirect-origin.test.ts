import { NextRequest } from 'next/server';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { GET as callbackGet } from './callback/route';
import { GET as logoutGet } from './logout/route';
import { getAuthRedirectOrigin } from './redirect-origin';

describe('getAuthRedirectOrigin', () => {
    const originalEnv = process.env.AUTH_RETURN_URL_ORIGIN;

    afterEach(() => {
        if (originalEnv === undefined) {
            delete process.env.AUTH_RETURN_URL_ORIGIN;
        } else {
            process.env.AUTH_RETURN_URL_ORIGIN = originalEnv;
        }
    });

    test('uses AUTH_RETURN_URL_ORIGIN when set', () => {
        process.env.AUTH_RETURN_URL_ORIGIN = 'https://library.atlas.bi';
        expect(getAuthRedirectOrigin('http://localhost:3001/auth/callback')).toBe(
            'https://library.atlas.bi',
        );
    });

    test('preserves local frontend:dev port 3001', () => {
        delete process.env.AUTH_RETURN_URL_ORIGIN;
        expect(getAuthRedirectOrigin('http://localhost:3001/auth/callback')).toBe(
            'http://localhost:3001',
        );
        expect(getAuthRedirectOrigin('http://127.0.0.1:3001/auth/callback')).toBe(
            'http://localhost:3001',
        );
    });

    test('maps internal hosts to localhost with the request port', () => {
        delete process.env.AUTH_RETURN_URL_ORIGIN;
        expect(getAuthRedirectOrigin('https://0.0.0.0:3000/auth/callback')).toBe(
            'http://localhost:3000',
        );
    });
});

describe('auth public redirect origin', () => {
    const originalEnv = process.env.AUTH_RETURN_URL_ORIGIN;
    const originalDemo = process.env.DEMO;
    const originalApiUrl = process.env.NEXT_PUBLIC_API_URL;
    const originalServerApiUrl = process.env.API_URL;

    afterEach(() => {
        if (originalEnv === undefined) {
            delete process.env.AUTH_RETURN_URL_ORIGIN;
        } else {
            process.env.AUTH_RETURN_URL_ORIGIN = originalEnv;
        }
        if (originalDemo === undefined) {
            delete process.env.DEMO;
        } else {
            process.env.DEMO = originalDemo;
        }
        if (originalApiUrl === undefined) {
            delete process.env.NEXT_PUBLIC_API_URL;
        } else {
            process.env.NEXT_PUBLIC_API_URL = originalApiUrl;
        }
        if (originalServerApiUrl === undefined) {
            delete process.env.API_URL;
        } else {
            process.env.API_URL = originalServerApiUrl;
        }
        vi.unstubAllGlobals();
    });

    function stubSessionExchange(token = 'session-token') {
        process.env.API_URL = 'http://library-api.test';
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => Response.json({ token })),
        );
    }

    test('callback redirects to configured public origin after setting token', async () => {
        process.env.AUTH_RETURN_URL_ORIGIN = 'https://library.atlas.bi';
        stubSessionExchange();

        const response = await callbackGet(
            new Request('https://0.0.0.0:3000/auth/callback?code=one-time'),
        );

        expect(response.headers.get('location')).toBe(
            'https://library.atlas.bi/',
        );
    });

    test('callback returns to the user route that started sign-in', async () => {
        process.env.AUTH_RETURN_URL_ORIGIN = 'https://library.atlas.bi';
        stubSessionExchange('session-token');

        const response = await callbackGet(
            new Request(
                'https://0.0.0.0:3000/auth/callback?code=one-time&returnTo=%2Fusers%2Fsettings',
            ),
        );

        expect(response.headers.get('location')).toBe(
            'https://library.atlas.bi/users/settings',
        );
        expect(response.headers.get('location')).not.toContain('session-token');
        expect(response.cookies.get('atlas_token')?.value).toBe('session-token');
    });

    test('callback ignores an off-site return path', async () => {
        process.env.AUTH_RETURN_URL_ORIGIN = 'https://library.atlas.bi';
        stubSessionExchange();

        const response = await callbackGet(
            new Request(
                'https://0.0.0.0:3000/auth/callback?code=one-time&returnTo=https://evil.test',
            ),
        );

        expect(response.headers.get('location')).toBe(
            'https://library.atlas.bi/',
        );
    });

    test('logout redirects to configured public origin', () => {
        process.env.DEMO = 'true';
        process.env.AUTH_RETURN_URL_ORIGIN = 'https://library.atlas.bi';

        const response = logoutGet(
            new NextRequest('https://0.0.0.0:3000/auth/logout'),
        );

        expect(response.headers.get('location')).toBe(
            'https://library.atlas.bi/',
        );
    });

    test('logout ends the SAML session when demo mode is off', () => {
        process.env.DEMO = 'false';
        process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000';
        process.env.AUTH_RETURN_URL_ORIGIN = 'http://localhost:3001';

        const response = logoutGet(
            new NextRequest('http://localhost:3001/auth/logout'),
        );

        expect(response.headers.get('location')).toBe(
            'http://localhost:5000/api/auth/logout?returnUrl=http%3A%2F%2Flocalhost%3A3001%2F',
        );
        expect(response.cookies.get('atlas_token')?.value).toBe('');
    });
});
