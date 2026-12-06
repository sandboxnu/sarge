'use client';

import { use, useCallback } from 'react';
import Link from 'next/link';
import { ArrowUpDown, SlidersHorizontal, ExternalLink } from 'lucide-react';
import { type DecisionStatus } from '@/generated/prisma';
import useCandidates from '@/lib/hooks/useCandidates';
import useCandidateSelection from '@/lib/hooks/useCandidateSelection';
import useCandidateTableFilters, {
    CANDIDATE_SORT_OPTIONS,
    CANDIDATE_ASSESSMENT_STATUS_OPTIONS,
    CANDIDATE_DECISION_STATUS_OPTIONS,
    type CandidateSortBy,
} from '@/lib/hooks/useCandidateTableFilters';
import { Search } from '@/lib/components/core/Search';
import { Button } from '@/lib/components/ui/Button';
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
} from '@/lib/components/ui/Dropdown';
import Breadcrumbs from '@/lib/components/core/Breadcrumbs';
import { DecisionTable } from '@/lib/components/reviewing/DecisionTable';

export default function ReviewPosition({ params }: { params: Promise<{ positionId: string }> }) {
    const { positionId } = use(params);

    const { candidates, loading, error, positionTitle, updateDecision } = useCandidates(positionId);

    const {
        search,
        setSearch,
        sortBy,
        setSortBy,
        assessmentStatusFilter,
        toggleAssessmentStatusFilter,
        decisionStatusFilter,
        toggleDecisionStatusFilter,
        activeFilterCount,
        filteredCandidates,
    } = useCandidateTableFilters(candidates);

    const { rowSelection, setRowSelection } = useCandidateSelection(filteredCandidates);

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
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Type to search"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="border-sarge-gray-200 text-sarge-gray-600 hover:bg-sarge-gray-100 flex items-center gap-2 rounded-lg border bg-white px-3 py-2.5">
                                    <SlidersHorizontal className="size-5" />
                                    <span className="text-label-s">
                                        Filter{activeFilterCount > 0 && ` (${activeFilterCount})`}
                                    </span>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 bg-white">
                                <DropdownMenuLabel className="text-label-xs text-sarge-gray-500">
                                    Assessment status
                                </DropdownMenuLabel>
                                {CANDIDATE_ASSESSMENT_STATUS_OPTIONS.map((option) => (
                                    <DropdownMenuCheckboxItem
                                        key={option.value}
                                        checked={assessmentStatusFilter.includes(option.value)}
                                        onCheckedChange={() =>
                                            toggleAssessmentStatusFilter(option.value)
                                        }
                                    >
                                        {option.label}
                                    </DropdownMenuCheckboxItem>
                                ))}
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel className="text-label-xs text-sarge-gray-500">
                                    Decision
                                </DropdownMenuLabel>
                                {CANDIDATE_DECISION_STATUS_OPTIONS.map((option) => (
                                    <DropdownMenuCheckboxItem
                                        key={option.value}
                                        checked={decisionStatusFilter.includes(option.value)}
                                        onCheckedChange={() =>
                                            toggleDecisionStatusFilter(option.value)
                                        }
                                    >
                                        {option.label}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="border-sarge-gray-200 text-sarge-gray-600 hover:bg-sarge-gray-100 flex items-center gap-2 rounded-lg border bg-white px-3 py-2.5">
                                    <ArrowUpDown className="size-5" />
                                    <span className="text-label-s">Sort</span>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-white">
                                <DropdownMenuRadioGroup
                                    value={sortBy}
                                    onValueChange={(v) => setSortBy(v as CandidateSortBy)}
                                >
                                    {CANDIDATE_SORT_OPTIONS.map((option) => (
                                        <DropdownMenuRadioItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </DropdownMenuRadioItem>
                                    ))}
                                </DropdownMenuRadioGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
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
                    candidates={filteredCandidates}
                    rowSelection={rowSelection}
                    onRowSelectionChange={setRowSelection}
                    onDecisionChange={handleDecisionChange}
                />
            )}
        </div>
    );
}
