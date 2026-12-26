import {
    mapUserStarsPayloadToPanel,
    type UserStarsPayload,
} from '@/lib/home/stars-mapper';
import type {
    HomeGroupsPanel,
    HomeRunListPanel,
    HomeSharedWithMeItem,
    HomeStarsWorkspacePanel,
    HomeSubscriptionsPanel,
    HomeTabId,
} from '@/lib/home/types';
import type { UserSharedObjects, UserStars } from '@/lib/users/types';

function normalizeSubscriptionsPanel(
    payload: Array<{
        reportId?: number | null;
        name: string;
        description?: string | null;
        lastStatus?: string | null;
        lastRun?: string | null;
        sentTo?: string | null;
    }>,
): HomeSubscriptionsPanel {
    return {
        kind: 'subscriptions',
        title: 'Subscriptions',
        emptyMessage: 'No subscriptions to show.',
        rows: payload.map((item, index) => ({
            id: String(item.reportId ?? index),
            name: item.name,
            description: item.description || undefined,
            lastStatus: item.lastStatus || undefined,
            lastRun: item.lastRun || undefined,
            sentTo: item.sentTo || undefined,
        })),
    };
}

function normalizeGroupsPanel(
    payload: Array<{
        id: number;
        name: string;
        type?: string | null;
        source?: string | null;
    }>,
): HomeGroupsPanel {
    return {
        kind: 'groups',
        title: 'Groups',
        emptyMessage: 'No groups to show.',
        rows: payload.map((item) => ({
            id: String(item.id),
            name: item.name,
            type: item.type || undefined,
            source: item.source || undefined,
            href: `/groups?id=${item.id}`,
        })),
    };
}

function normalizeRunListPanel(
    payload: Array<{
        name: string;
        type?: string | null;
        url?: string | null;
        runs?: number;
        lastRun?: string | null;
    }>,
): HomeRunListPanel {
    return {
        kind: 'report-runs',
        title: 'Report Runs',
        emptyMessage: 'No run data to show.',
        rows: payload.map((item, index) => ({
            id: `${item.name}-${index}`,
            name: item.name,
            type: item.type || undefined,
            href: item.url || undefined,
            runs: item.runs,
            lastRun: item.lastRun || undefined,
        })),
    };
}

type BrowserGetResult<T> =
    { ok: true; data: T } | { ok: false; status: number };

async function browserGet<T>(path: string): Promise<BrowserGetResult<T>> {
    const response = await fetch(path, {
        credentials: 'include',
        cache: 'no-store',
    });
    if (!response.ok) return { ok: false, status: response.status };
    return { ok: true, data: (await response.json()) as T };
}

async function getBrowserUserId(): Promise<
    { ok: true; userId: number } | { ok: false; error: string }
> {
    const me = await browserGet<{ userId?: string | number }>('/api/auth/me');
    if (!me.ok) return { ok: false, error: `http_${me.status}` };

    const userId = Number(me.data.userId);
    if (!Number.isFinite(userId) || userId <= 0) {
        return { ok: false, error: 'http_401' };
    }
    return { ok: true, userId };
}

function mapSharedWithMe(
    payload: UserSharedObjects | null | undefined,
): HomeSharedWithMeItem[] {
    return (
        payload?.sharedToMe.map((item) => ({
            id: item.id,
            name: item.name?.trim() || `Shared item ${item.id}`,
            href: item.url ?? undefined,
            sharedFrom: item.sharedFrom ?? undefined,
            shareDate: item.shareDate ?? undefined,
        })) ?? []
    );
}

function buildRunListPath(userId: number, reportTypeIds: number[]): string {
    const params = new URLSearchParams();
    params.set('id', String(userId));
    params.set('type', 'user');
    params.set('start_at', '-31536000');
    params.set('end_at', '0');
    for (const reportTypeId of reportTypeIds) {
        params.append('reportType', String(reportTypeId));
    }
    return `/api/profile/run-list?${params.toString()}`;
}

/** Browser fetch for homepage tabs. IIS sends `/api/*` to the C# API. */
export async function fetchHomeTabPanel(tabId: HomeTabId) {
    const user = await getBrowserUserId();
    if (!user.ok) return { ok: false as const, error: user.error };

    switch (tabId) {
        case 'stars': {
            const [stars, shared] = await Promise.all([
                browserGet<UserStars>(`/api/users/${user.userId}/stars`),
                browserGet<UserSharedObjects>('/api/users/me/shared-objects'),
            ]);
            if (!stars.ok) {
                return { ok: false as const, error: `http_${stars.status}` };
            }

            const sharedWithMe = shared.ok ? mapSharedWithMe(shared.data) : [];
            if (stars.data.canEditWorkspace && stars.data.isCurrentUser) {
                return {
                    ok: true as const,
                    data: {
                        kind: 'stars-workspace',
                        stars: stars.data,
                        sharedWithMe,
                    } satisfies HomeStarsWorkspacePanel,
                };
            }

            return {
                ok: true as const,
                data: mapUserStarsPayloadToPanel(
                    stars.data as unknown as UserStarsPayload,
                    sharedWithMe,
                ),
            };
        }
        case 'subscriptions': {
            const result = await browserGet<
                Array<{
                    reportId?: number | null;
                    name?: string | null;
                    description?: string | null;
                    lastStatus?: string | null;
                    lastRun?: string | null;
                    sentTo?: string | null;
                }>
            >(`/api/users/${user.userId}/subscriptions`);
            if (!result.ok) {
                return { ok: false as const, error: `http_${result.status}` };
            }
            return {
                ok: true as const,
                data: normalizeSubscriptionsPanel(
                    result.data.map((item) => ({
                        ...item,
                        name: item.name ?? '',
                    })),
                ),
            };
        }
        case 'groups': {
            const result = await browserGet<
                Array<{
                    id: number;
                    name?: string | null;
                    type?: string | null;
                    source?: string | null;
                }>
            >(`/api/users/${user.userId}/groups`);
            if (!result.ok) {
                return { ok: false as const, error: `http_${result.status}` };
            }
            return {
                ok: true as const,
                data: normalizeGroupsPanel(
                    result.data.map((item) => ({
                        ...item,
                        name: item.name ?? '',
                    })),
                ),
            };
        }
        case 'report-runs': {
            const page = await browserGet<{
                defaultReportTypeIds?: number[];
            }>(`/api/users/${user.userId}`);
            if (!page.ok) {
                return { ok: false as const, error: `http_${page.status}` };
            }
            const result = await browserGet<
                Array<{
                    name: string;
                    type?: string | null;
                    url?: string | null;
                    runs?: number;
                    lastRun?: string | null;
                }>
            >(
                buildRunListPath(
                    user.userId,
                    page.data.defaultReportTypeIds ?? [],
                ),
            );
            if (!result.ok) {
                return { ok: false as const, error: `http_${result.status}` };
            }
            return {
                ok: true as const,
                data: normalizeRunListPanel(result.data),
            };
        }
    }
}
