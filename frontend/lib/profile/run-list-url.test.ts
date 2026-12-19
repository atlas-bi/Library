import { describe, expect, it } from 'vitest';
import { normalizeRunListUrl } from '@/lib/profile/run-list-url';

describe('normalizeRunListUrl', () => {
    it('converts leading and embedded backslashes to report paths', () => {
        expect(normalizeRunListUrl('\\reports?id=16')).toBe('/reports?id=16');
        expect(normalizeRunListUrl('\\\\reports?id=16')).toBe('/reports?id=16');
        expect(normalizeRunListUrl('\\users?id=1')).toBe('/users?id=1');
    });

    it('keeps already-correct app paths', () => {
        expect(normalizeRunListUrl('/reports?id=16')).toBe('/reports?id=16');
        expect(normalizeRunListUrl('/users?id=7')).toBe('/users?id=7');
    });

    it('returns undefined for empty values', () => {
        expect(normalizeRunListUrl(null)).toBeUndefined();
        expect(normalizeRunListUrl('')).toBeUndefined();
        expect(normalizeRunListUrl('   ')).toBeUndefined();
    });
});
