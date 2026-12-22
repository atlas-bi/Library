import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeRunListPanelView } from '@/components/home/home-run-list-panel';

describe('HomeRunListPanelView', () => {
    it('normalizes backslash run-list hrefs to report paths', () => {
        render(
            <HomeRunListPanelView
                panel={{
                    kind: 'report-runs',
                    title: 'Report Runs',
                    emptyMessage: 'No report runs to show.',
                    rows: [
                        {
                            id: 'census-0',
                            name: 'Daily Census',
                            href: '\\reports?id=16',
                            runs: 2,
                        },
                    ],
                }}
            />,
        );

        expect(screen.getByRole('link', { name: 'Daily Census' })).toHaveAttribute(
            'href',
            '/reports?id=16',
        );
    });
});
