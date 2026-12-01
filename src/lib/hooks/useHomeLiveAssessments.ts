'use client';

import { useMemo } from 'react';
import useLiveAssessments from '@/lib/hooks/useLiveAssessments';
import { getAwaitingYourReviewItems, getLiveAssessmentCounts } from '@/lib/utils/reviewing.utils';

/**
 * Home dashboard view of live assessments: status counts for the stats row/bar, plus the
 * current user's Needs Review list (same rules as the Reviewing page's "Awaiting Your Review").
 * Continue Grading is intentionally left out of Home for now.
 */
export default function useHomeLiveAssessments() {
    const { liveAssessments, loading, error, refetch } = useLiveAssessments();

    const { counts, needsReview } = useMemo(
        () => ({
            counts: getLiveAssessmentCounts(liveAssessments),
            needsReview: getAwaitingYourReviewItems(liveAssessments),
        }),
        [liveAssessments]
    );

    return { counts, needsReview, loading, error, refetch };
}
