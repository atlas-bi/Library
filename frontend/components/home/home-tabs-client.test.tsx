import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeTabsClient } from '@/components/home/home-tabs-client';

const fetchMock = vi.fn<(input: RequestInfo | URL) => Promise<Response>>();

function json(data: unknown, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

function starsPayload() {
    return {
        canEditWorkspace: false,
        isCurrentUser: true,
        summary: { totalCount: 2, unsortedCount: 0 },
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
                description: 'Used for leadership review.',
                starCount: 3,
            },
        ],
        suggestedReports: [],
    };
}

describe('HomeTabsClient', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        fetchMock.mockReset();
    });

    it('loads the default stars tab and caches loaded tabs', async () => {
        fetchMock.mockImplementation((input) => {
            const url = String(input);
            if (url === '/api/auth/me') {
                return Promise.resolve(json({ userId: '7' }));
            }
            if (url === '/api/users/7/stars') {
                return Promise.resolve(json(starsPayload()));
            }
            if (url === '/api/users/me/shared-objects') {
                return Promise.resolve(
                    json({ sharedToMe: [], sharedFromMe: [] }),
                );
            }
            if (url === '/api/users/7/groups') {
                return Promise.resolve(
                    json([
                        { id: 12, name: 'Finance', type: 'AD', source: 'LDAP' },
                    ]),
                );
            }

            return Promise.resolve(json({ error: 'unknown' }, 500));
        });

        render(<HomeTabsClient />);

        expect(screen.getByRole('tab', { name: 'Stars' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(screen.getByText('Loading Stars...')).toBeInTheDocument();

        await screen.findByText('Executive Dashboard');
        expect(fetchMock.mock.calls.map(([input]) => String(input))).toEqual([
            '/api/auth/me',
            '/api/users/7/stars',
            '/api/users/me/shared-objects',
        ]);

        await userEvent.click(screen.getByRole('tab', { name: 'Groups' }));
        await screen.findByText('Finance');
        expect(fetchMock.mock.calls.map(([input]) => String(input))).toEqual([
            '/api/auth/me',
            '/api/users/7/stars',
            '/api/users/me/shared-objects',
            '/api/auth/me',
            '/api/users/7/groups',
        ]);

        await userEvent.click(screen.getByRole('tab', { name: 'Stars' }));
        await waitFor(() => {
            expect(screen.getByText('Executive Dashboard')).toBeInTheDocument();
        });
        expect(fetchMock).toHaveBeenCalledTimes(5);
    });

    it('renders rows from the C# homepage tab APIs', async () => {
        fetchMock.mockImplementation((input) => {
            const url = String(input);
            if (url === '/api/auth/me') {
                return Promise.resolve(json({ userId: '7' }));
            }
            if (url === '/api/users/7/stars') {
                return Promise.resolve(json(starsPayload()));
            }
            if (url === '/api/users/me/shared-objects') {
                return Promise.resolve(
                    json({ sharedToMe: [], sharedFromMe: [] }),
                );
            }
            if (url === '/api/users/7/subscriptions') {
                return Promise.resolve(
                    json([{ reportId: 1, name: 'Daily Census' }]),
                );
            }
            if (url === '/api/users/7') {
                return Promise.resolve(json({ defaultReportTypeIds: [3] }));
            }
            if (url.startsWith('/api/profile/run-list?')) {
                return Promise.resolve(json([{ name: 'Census Run' }]));
            }
            if (url === '/api/users/7/groups') {
                return Promise.resolve(json([{ id: 1, name: 'Nursing' }]));
            }
            return Promise.resolve(json({ error: 'unknown' }, 500));
        });

        render(<HomeTabsClient />);
        await screen.findByText('Executive Dashboard');
        await userEvent.click(
            screen.getByRole('tab', { name: 'Subscriptions' }),
        );
        await screen.findByText('Daily Census');
        await userEvent.click(screen.getByRole('tab', { name: 'Report Runs' }));
        await screen.findByText('Census Run');
        await userEvent.click(screen.getByRole('tab', { name: 'Groups' }));
        await screen.findByText('Nursing');
    });

    it('shows the sign-in prompt for unauthorized tab responses', async () => {
        fetchMock.mockResolvedValue(
            json({ ok: false, error: 'auth_required' }, 401),
        );

        render(<HomeTabsClient />);

        await screen.findByRole('link', { name: 'Sign in' });
        expect(
            screen.getByText('to view your stars.', { exact: false }),
        ).toBeInTheDocument();
    });
});
