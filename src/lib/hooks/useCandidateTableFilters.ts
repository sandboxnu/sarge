'use client';

import { useMemo, useState } from 'react';
import { type DecisionStatus, type AssessmentStatus } from '@/generated/prisma';
import { type ApplicationDisplayInfo } from '@/lib/types/position.types';
import { getAssessmentStatusLabel, getDecisionStatusLabel } from '@/lib/utils/status.utils';

export type CandidateSortBy =
    | 'name-asc'
    | 'name-desc'
    | 'grad-year-asc'
    | 'grad-year-desc'
    | 'assessment-status'
    | 'decision-status';

export const CANDIDATE_SORT_OPTIONS: { value: CandidateSortBy; label: string }[] = [
    { value: 'name-asc', label: 'Name (A → Z)' },
    { value: 'name-desc', label: 'Name (Z → A)' },
    { value: 'grad-year-asc', label: 'Grad year (oldest first)' },
    { value: 'grad-year-desc', label: 'Grad year (newest first)' },
    { value: 'assessment-status', label: 'Assessment status' },
    { value: 'decision-status', label: 'Decision status' },
];

const ASSESSMENT_STATUS_OPTIONS: AssessmentStatus[] = [
    'NOT_ASSIGNED',
    'NOT_SENT',
    'NOT_STARTED',
    'IN_PROGRESS',
    'TIMED_OUT',
    'SUBMITTED',
    'EXPIRED',
    'GRADED',
];

const DECISION_STATUS_OPTIONS: DecisionStatus[] = ['PENDING', 'ACCEPTED', 'REJECTED'];

export const CANDIDATE_ASSESSMENT_STATUS_OPTIONS = ASSESSMENT_STATUS_OPTIONS.map((value) => ({
    value,
    label: getAssessmentStatusLabel(value),
}));

export const CANDIDATE_DECISION_STATUS_OPTIONS = DECISION_STATUS_OPTIONS.map((value) => ({
    value,
    label: getDecisionStatusLabel(value),
}));

function gradYear(item: ApplicationDisplayInfo) {
    const value = Number(item.candidate.graduationDate);
    return Number.isFinite(value) ? value : 0;
}

function compare(sortBy: CandidateSortBy, a: ApplicationDisplayInfo, b: ApplicationDisplayInfo) {
    switch (sortBy) {
        case 'name-asc':
            return a.candidate.name.localeCompare(b.candidate.name);
        case 'name-desc':
            return b.candidate.name.localeCompare(a.candidate.name);
        case 'grad-year-asc':
            return gradYear(a) - gradYear(b);
        case 'grad-year-desc':
            return gradYear(b) - gradYear(a);
        case 'assessment-status':
            return (
                a.assessmentStatus.localeCompare(b.assessmentStatus) ||
                a.candidate.name.localeCompare(b.candidate.name)
            );
        case 'decision-status':
            return (
                a.decisionStatus.localeCompare(b.decisionStatus) ||
                a.candidate.name.localeCompare(b.candidate.name)
            );
    }
}

export default function useCandidateTableFilters(candidates: ApplicationDisplayInfo[]) {
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState<CandidateSortBy>('name-asc');
    const [assessmentStatusFilter, setAssessmentStatusFilter] = useState<AssessmentStatus[]>([]);
    const [decisionStatusFilter, setDecisionStatusFilter] = useState<DecisionStatus[]>([]);

    function toggleAssessmentStatusFilter(status: AssessmentStatus) {
        setAssessmentStatusFilter((prev) =>
            prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
        );
    }

    function toggleDecisionStatusFilter(status: DecisionStatus) {
        setDecisionStatusFilter((prev) =>
            prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
        );
    }

    const activeFilterCount = assessmentStatusFilter.length + decisionStatusFilter.length;

    const filteredCandidates = useMemo(() => {
        const query = search.trim().toLowerCase();

        return candidates
            .filter((item) => !query || item.candidate.name.toLowerCase().includes(query))
            .filter(
                (item) =>
                    assessmentStatusFilter.length === 0 ||
                    assessmentStatusFilter.includes(item.assessmentStatus)
            )
            .filter(
                (item) =>
                    decisionStatusFilter.length === 0 ||
                    decisionStatusFilter.includes(item.decisionStatus)
            )
            .sort((a, b) => compare(sortBy, a, b));
    }, [candidates, search, sortBy, assessmentStatusFilter, decisionStatusFilter]);

    return {
        search,
        setSearch,
        sortBy,
        setSortBy,
        assessmentStatusFilter,
        toggleAssessmentStatusFilter,
        decisionStatusFilter,
        toggleDecisionStatusFilter,
        activeFilterCount,
        isFiltering: search.trim().length > 0 || activeFilterCount > 0,
        filteredCandidates,
    };
}
