function positiveInt(value: string | null): string | null {
    if (!value || !/^\d+$/.test(value)) return null;
    return value;
}

export function resolveLegacyFileApiPath(
    searchParams: URLSearchParams,
): string | null {
    const handler = (searchParams.get('handler') ?? '').trim().toLowerCase();
    const id = positiveInt(searchParams.get('id'));
    if (!id) return null;
    if (handler === 'crystalrun') return `/api/reports/attachments/${id}`;
    if (handler === 'cube') return `/api/reports/${id}/cube`;
    return null;
}

export function resolveLegacyImgApiPath(
    searchParams: URLSearchParams,
): string | null {
    const handler = (searchParams.get('handler') ?? 'Thumb').trim().toLowerCase();

    if (handler === 'placeholder') {
        const size = searchParams.get('size')?.trim();
        return size
            ? `/api/reports/images/placeholder?${new URLSearchParams({ size }).toString()}`
            : '/api/reports/images/placeholder';
    }

    if (handler !== 'thumb') return null;

    const id = positiveInt(searchParams.get('id'));
    if (!id) return null;

    const params = new URLSearchParams();
    const size = searchParams.get('size')?.trim();
    const imgId = searchParams.get('imgId')?.trim();
    const type = searchParams.get('type')?.trim();
    if (size) params.set('size', size);
    if (imgId) params.set('imgId', imgId);
    if (type) params.set('type', type);
    const query = params.toString();
    return query
        ? `/api/reports/${id}/thumbnail?${query}`
        : `/api/reports/${id}/thumbnail`;
}
