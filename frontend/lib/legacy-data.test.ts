import { describe, expect, it } from 'vitest';
import {
    resolveLegacyFileApiPath,
    resolveLegacyImgApiPath,
} from '@/lib/legacy-data';

describe('legacy Data URL mapping', () => {
    it('maps CrystalRun and Cube file handlers to report APIs', () => {
        expect(
            resolveLegacyFileApiPath(
                new URLSearchParams('handler=CrystalRun&id=8'),
            ),
        ).toBe('/api/reports/attachments/8');
        expect(
            resolveLegacyFileApiPath(new URLSearchParams('handler=Cube&id=16')),
        ).toBe('/api/reports/16/cube');
    });

    it('maps Thumb and Placeholder image handlers to report image APIs', () => {
        expect(
            resolveLegacyImgApiPath(
                new URLSearchParams('handler=Thumb&id=16&size=256x256'),
            ),
        ).toBe('/api/reports/16/thumbnail?size=256x256');
        expect(
            resolveLegacyImgApiPath(
                new URLSearchParams('handler=Placeholder&size=128x128'),
            ),
        ).toBe('/api/reports/images/placeholder?size=128x128');
    });
});
