'use client';

import { useMemo } from 'react';
import useLiveAssessments from '@/lib/hooks/useLiveAssessments';
import { getLiveAssessmentCounts } from '@/lib/utils/reviewing.utils';

/**
 * Home dashboard view of live assessments: status counts for the stats row and bar.
 * The Recently Graded list is left empty for now (it gets its own ticket).
 */
export default function useHomeLiveAssessments() {
    const { liveAssessments, loading, error, refetch } = useLiveAssessments();

    const counts = useMemo(() => getLiveAssessmentCounts(liveAssessments), [liveAssessments]);

    return { counts, loading, error, refetch };
}
