'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { ColumnDef, OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { LinkButton } from '@/lib/components/ui/LinkButton';
import { Checkbox } from '@/lib/components/ui/Checkbox';
import { Chip } from '@/lib/components/ui/Chip';
import { DataTable } from '@/lib/components/ui/DataTable';
import { PositionAssessmentCard } from '@/lib/components/core/PositionAssessmentCard';
import { EvaluationsList } from '@/lib/components/reviewing/EvaluationsList';
import { DecisionDropdown } from '@/lib/components/reviewing/DecisionDropdown';
import type { ApplicationDisplayInfo } from '@/lib/types/position.types';
import type { DecisionStatus } from '@/generated/prisma';
import { getAssessmentStatusLabel, getAssessmentStatusVariant } from '@/lib/utils/status.utils';

interface DecisionTableProps {
    positionId: string;
    candidates: ApplicationDisplayInfo[];
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
    onDecisionChange: (candidateId: string, decisionStatus: DecisionStatus) => void;
}

const ensureAbsoluteUrl = (url: string) =>
    url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;

const HeaderLabel = ({ children }: { children: string }) => (
    <span className="text-body-s text-sarge-gray-700 font-normal tracking-[0.406px] normal-case">
        {children}
    </span>
);

export function DecisionTable({
    positionId,
    candidates,
    rowSelection,
    onRowSelectionChange,
    onDecisionChange,
}: DecisionTableProps) {
    const router = useRouter();

    const columns = useMemo<ColumnDef<ApplicationDisplayInfo>[]>(
        () => [
            {
                id: 'select',
                header: ({ table }) => (
                    <Checkbox
                        aria-label="Select all candidates"
                        indicator="dash"
                        checked={table.getIsAllRowsSelected()}
                        onCheckedChange={(value) => table.toggleAllRowsSelected(value === true)}
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        aria-label={`Select ${row.original.candidate.name}`}
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(value === true)}
                    />
                ),
            },
            {
                accessorKey: 'candidate.name',
                header: () => <HeaderLabel>Name/Grad Year</HeaderLabel>,
                cell: ({ row }) => (
                    <button
                        type="button"
                        onClick={() =>
                            router.push(
                                `/crm/reviewing/position/${positionId}/application/${row.original.id}`
                            )
                        }
                        className="flex flex-col gap-1 text-left hover:underline"
                    >
                        <span className="text-body-s text-sarge-gray-800 font-normal tracking-[0.406px]">
                            {row.original.candidate.name}
                        </span>
                        <span className="text-body-xs text-sarge-gray-500 font-normal tracking-[0.406px]">
                            {row.original.candidate.graduationDate ?? '—'}
                        </span>
                    </button>
                ),
            },
            {
                accessorKey: 'candidate.resumeUrl',
                header: () => <HeaderLabel>Resume</HeaderLabel>,
                cell: ({ row }) =>
                    row.original.candidate.resumeUrl ? (
                        <LinkButton
                            href={ensureAbsoluteUrl(row.original.candidate.resumeUrl)}
                            label="resume.pdf"
                        />
                    ) : (
                        <span className="text-body-s text-sarge-gray-600">—</span>
                    ),
            },
            {
                accessorKey: 'assessmentStatus',
                header: () => <HeaderLabel>Assessment</HeaderLabel>,
                cell: ({ row }) => {
                    if (!row.original.assessment) {
                        return <span className="text-body-s text-sarge-gray-600">N/A</span>;
                    }
                    const assessmentStatus = row.original.assessmentStatus;
                    return (
                        <PositionAssessmentCard
                            onClick={() =>
                                router.push(
                                    `/crm/reviewing/position/${positionId}/application/${row.original.id}`
                                )
                            }
                            className="border-sarge-gray-200 bg-sarge-gray-0 h-9 gap-2 rounded-md p-2"
                            iconClassName="h-4 w-4"
                        >
                            <Chip variant={getAssessmentStatusVariant(assessmentStatus)}>
                                {getAssessmentStatusLabel(assessmentStatus)}
                            </Chip>
                        </PositionAssessmentCard>
                    );
                },
            },
            {
                id: 'evaluations',
                header: () => <HeaderLabel>Evaluations</HeaderLabel>,
                cell: ({ row }) => <EvaluationsList evaluations={row.original.evaluations} />,
            },
            {
                accessorKey: 'decisionStatus',
                header: () => <HeaderLabel>Decision</HeaderLabel>,
                cell: ({ row }) => (
                    <DecisionDropdown
                        value={row.original.decisionStatus}
                        onChange={(decisionStatus) =>
                            onDecisionChange(row.original.candidate.id, decisionStatus)
                        }
                    />
                ),
            },
        ],
        [positionId, router, onDecisionChange]
    );

    return (
        <div className="decision-table border-sarge-gray-200 bg-sarge-gray-0 border">
            <DataTable
                columns={columns}
                data={candidates}
                headerClassName="bg-sarge-gray-50"
                rowSelection={rowSelection}
                onRowSelectionChange={onRowSelectionChange}
                getRowId={(row) => row.candidate.id}
            />
        </div>
    );
}
