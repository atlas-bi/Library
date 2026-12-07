import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { ReportActionRail } from '@/components/reports/report-action-rail';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { ReportDetail } from '@/lib/reports/types';

function renderWithProviders(ui: ReactNode) {
    return render(<TooltipProvider>{ui}</TooltipProvider>);
}

const baseReport: ReportDetail = {
    id: 16,
    name: 'Crystal Census',
    canRun: true,
    runUrl: 'EpicAct:AC_RW_STATUS',
    attachments: [{ id: 1, name: 'Latest Output' }],
};

describe('ReportActionRail', () => {
    it('opens the crystal run dialog when attachments exist and AGL is off', () => {
        renderWithProviders(
            <ReportActionRail
                report={baseReport}
                title="Crystal Census"
                isAgl={false}
                profilePanel={null}
            />,
        );

        expect(screen.getByRole('button', { name: 'Run report' })).toBeInTheDocument();
    });

    it('uses the direct run link in AGL instead of the crystal dialog', () => {
        renderWithProviders(
            <ReportActionRail
                report={baseReport}
                title="Crystal Census"
                isAgl
                profilePanel={null}
            />,
        );

        expect(screen.queryByRole('button', { name: 'Run report' })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Run report' })).toHaveAttribute(
            'href',
            'EpicAct:AC_RW_STATUS',
        );
    });
});