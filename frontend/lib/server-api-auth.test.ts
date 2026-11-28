import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    buildServerAuthorizedHeaders,
    readAtlasClientContext,
} from '@/lib/server-api-auth';

const cookiesMock = vi.fn();
const getTokenMock = vi.fn();

vi.mock('next/headers', () => ({
    cookies: () => cookiesMock(),
}));

vi.mock('@/lib/auth', () => ({
    getToken: () => getTokenMock(),
}));

describe('server-api-auth', () => {
    beforeEach(() => {
        cookiesMock.mockReset();
        getTokenMock.mockReset();
    });

    it('readAtlasClientContext detects EPIC and AGL cookies', () => {
        expect(
            readAtlasClientContext({
                get: (name: string) =>
                    name === 'EPIC'
                        ? { value: '1' }
                        : name === 'AGL'
                          ? { value: '1' }
                          : undefined,
            } as Awaited<ReturnType<typeof import('next/headers').cookies>>),
        ).toEqual({ isHyperspace: true, isAgl: true });
    });

    it('buildServerAuthorizedHeaders forwards EPIC and AGL on the Cookie header', async () => {
        getTokenMock.mockResolvedValue('jwt-token');
        cookiesMock.mockResolvedValue({
            get: (name: string) => (name === 'EPIC' ? { value: '1' } : undefined),
        });

        const result = await buildServerAuthorizedHeaders();
        expect(result.ok).toBe(true);
        if (!result.ok) return;

        const authorization =
            result.headers.Authorization ?? result.headers.authorization;
        const cookie = result.headers.Cookie ?? result.headers.cookie;
        expect(authorization).toBe('Bearer jwt-token');
        expect(cookie).toBe('EPIC=1');
    });
});