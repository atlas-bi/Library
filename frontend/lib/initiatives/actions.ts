'use server';

import { getReportLookups } from '@/lib/reports/api';
import { searchUsersForTypeahead } from '@/lib/users/search';
import {
    createInitiative,
    deleteInitiative,
    searchInitiativeCollections,
    toggleStar,
    shareMail,
    updateInitiative,
    type ShareMailRequestDto,
} from './api';
import type { InitiativeLookupItemDto, InitiativeWriteBody } from './types';

export async function deleteInitiativeAction(id: number) {
    return deleteInitiative(id);
}

export async function searchInitiativeCollectionsAction(query: string) {
    return searchInitiativeCollections(query);
}

export async function searchInitiativeUsersAction(query: string) {
    return searchUsersForTypeahead(query);
}

export async function getInitiativeLookupOptionsAction(): Promise<{
    financialImpacts: InitiativeLookupItemDto[];
    strategicImportances: InitiativeLookupItemDto[];
}> {
    const [financial, strategic] = await Promise.all([
        getReportLookups('financial-impact'),
        getReportLookups('strategic-importance'),
    ]);

    return {
        financialImpacts: (financial.data ?? [])
            .filter((item) => Number.isFinite(item.id))
            .map((item) => ({
                id: item.id,
                name: item.name?.trim() || item.label?.trim() || `Option ${item.id}`,
            })),
        strategicImportances: (strategic.data ?? [])
            .filter((item) => Number.isFinite(item.id))
            .map((item) => ({
                id: item.id,
                name: item.name?.trim() || item.label?.trim() || `Option ${item.id}`,
            })),
    };
}

export async function createInitiativeAction(body: InitiativeWriteBody) {
    return createInitiative(body);
}

export async function updateInitiativeAction(
    id: number,
    body: InitiativeWriteBody,
) {
    return updateInitiative(id, body);
}

export async function toggleStarAction(id: number) {
    return toggleStar(id);
}

export async function shareMailAction(data: ShareMailRequestDto) {
    return shareMail(data);
}
