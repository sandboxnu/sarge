'use client';

import { useCallback, useEffect, useState } from 'react';
import { getLiveAssessmentCounts } from '@/lib/api/positions';
import { useSession } from '@/lib/auth/auth-client';
import { type LiveAssessmentCounts } from '@/lib/types/reviewing.types';

const EMPTY_COUNTS: LiveAssessmentCounts = {
    inProgress: 0,
    notStarted: 0,
    completed: 0,
    archived: 0,
};

/**
 * Home dashboard view of live assessments: status counts for the stats row and bar, from a
 * lightweight endpoint that doesn't load reviews. The Recently Graded list is left empty for
 * now (it gets its own ticket).
 */
export default function useHomeLiveAssessments() {
    const { data: session } = useSession();
    const activeOrganizationId = session?.session.activeOrganizationId;

    const [counts, setCounts] = useState<LiveAssessmentCounts>(EMPTY_COUNTS);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCounts = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setCounts(await getLiveAssessmentCounts());
        } catch (err) {
            setError((err as Error).message);
            setCounts(EMPTY_COUNTS);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!activeOrganizationId) return;
        fetchCounts();
    }, [activeOrganizationId, fetchCounts]);

    return { counts, loading, error, refetch: fetchCounts };
}
