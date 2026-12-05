'use client';

import { use, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { ArrowUpDown, SlidersHorizontal, ExternalLink } from 'lucide-react';
import { type DecisionStatus } from '@/generated/prisma';
import useCandidates from '@/lib/hooks/useCandidates';
import useCandidateSelection from '@/lib/hooks/useCandidateSelection';
import useSearch from '@/lib/hooks/useSearch';
import { Search } from '@/lib/components/core/Search';
import { Button } from '@/lib/components/ui/Button';
import Breadcrumbs from '@/lib/components/core/Breadcrumbs';
import { DecisionTable } from '@/lib/components/reviewing/DecisionTable';

export default function ReviewPosition({ params }: { params: Promise<{ positionId: string }> }) {
    const { positionId } = use(params);

    const { candidates, loading, error, positionTitle, updateDecision } =
        useCandidates(positionId);

    const { value: searchValue, onChange: onSearchChange } = useSearch('applications');

    const displayedCandidates = useMemo(
        () =>
            searchValue.trim().length
                ? candidates.filter((c) =>
                      c.candidate.name.toLowerCase().includes(searchValue.trim().toLowerCase())
                  )
                : candidates,
        [candidates, searchValue]
    );

    const { rowSelection, setRowSelection } = useCandidateSelection(displayedCandidates);

    const handleDecisionChange = useCallback(
        (candidateId: string, decisionStatus: DecisionStatus) =>
            updateDecision(candidateId, decisionStatus),
        [updateDecision]
    );

    return (
        <div className="flex max-h-screen flex-col gap-8 px-8 py-7 pb-20">
            <div className="sticky flex items-center gap-2">
                <Breadcrumbs
                    segments={[{ label: 'Live Assessments', href: '/crm/reviewing' }]}
                    currentPage={positionTitle ?? 'Assessment'}
                />
            </div>
            <hr />
            <div className="sticky flex items-center gap-4">
                <div className="flex flex-1 items-center gap-4">
                    <div className="max-w-[680px] flex-1">
                        <Search
                            value={searchValue}
                            onChange={onSearchChange}
                            placeholder="Type to search"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="border-sarge-gray-200 text-sarge-gray-600 hover:bg-sarge-gray-100 flex items-center gap-2 rounded-lg border bg-white px-3 py-2.5">
                            <SlidersHorizontal className="size-5" />
                            <span className="text-label-s">Filter</span>
                        </button>
                        <button className="border-sarge-gray-200 text-sarge-gray-600 hover:bg-sarge-gray-100 flex items-center gap-2 rounded-lg border bg-white px-3 py-2.5">
                            <ArrowUpDown className="size-5" />
                            <span className="text-label-s">Sort</span>
                        </button>
                    </div>
                </div>
                <div className="flex shrink-0">
                    <Link href={`/crm/positions/${positionId}`}>
                        <Button className="px-4 py-2">
                            Go to Position
                            <ExternalLink className="size-4" />
                        </Button>
                    </Link>
                </div>
            </div>

            {loading && <p>Loading candidates...</p>}
            {error && <p className="text-sarge-error-700">Error: {error}</p>}
            {!loading && !error && (
                <DecisionTable
                    positionId={positionId}
                    candidates={displayedCandidates}
                    rowSelection={rowSelection}
                    onRowSelectionChange={setRowSelection}
                    onDecisionChange={handleDecisionChange}
                />
            )}
        </div>
    );
}
