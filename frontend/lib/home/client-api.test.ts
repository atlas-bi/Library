import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { fetchHomeTabPanel } from './client-api';

const fetchMock =
    vi.fn<
        (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
    >();

function json(data: unknown, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

describe('fetchHomeTabPanel', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        fetchMock.mockReset();
    });

    test('loads stars from the C# user endpoints', async () => {
        fetchMock.mockImplementation((input) => {
            const url = String(input);
            if (url === '/api/auth/me') {
                return Promise.resolve(json({ userId: '7' }));
            }
            if (url === '/api/users/7/stars') {
                return Promise.resolve(
                    json({
                        canEditWorkspace: false,
                        isCurrentUser: true,
                        summary: { totalCount: 1, unsortedCount: 0 },
                        filters: {
                            hasReports: true,
                            hasCollections: false,
                            hasInitiatives: false,
                            hasTerms: false,
                            hasUsers: false,
                            hasGroups: false,
                            hasSearches: false,
                        },
                        folders: [],
                        items: [
                            {
                                starId: 1,
                                itemId: 1,
                                url: '/reports?id=1',
                                name: 'Executive Dashboard',
                                typeLabel: 'Report',
                            },
                        ],
                        suggestedReports: [],
                    }),
                );
            }
            if (url === '/api/users/me/shared-objects') {
                return Promise.resolve(
                    json({ sharedToMe: [], sharedFromMe: [] }),
                );
            }
            return Promise.resolve(json({ error: 'unknown' }, 500));
        });

        const result = await fetchHomeTabPanel('stars');

        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.data.kind).toBe('stars');
        }
        expect(fetchMock).toHaveBeenCalledWith(
            '/api/users/7/stars',
            expect.objectContaining({ credentials: 'include' }),
        );
    });

    test('returns http_401 when the session is missing', async () => {
        fetchMock.mockResolvedValue(json({ error: 'auth_required' }, 401));

        await expect(fetchHomeTabPanel('stars')).resolves.toEqual({
            ok: false,
            error: 'http_401',
        });
    });
});
