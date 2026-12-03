'use client';

import { useCallback, useEffect, useState } from 'react';
import { getReadyForReview } from '@/lib/api/applications';
import { useSession } from '@/lib/auth/auth-client';
import { type ReadyForReviewItem } from '@/lib/types/reviewing.types';
import { HttpException } from '@/lib/utils/errors.utils';

/**
 * Graded, undecided applications for the Home dashboard. The endpoint is recruiter-or-above;
 * for lower roles a 403 just means "nothing for you here", so it isn't reported as an error.
 */
export default function useReadyForReview() {
    const { data: session } = useSession();
    const activeOrganizationId = session?.session.activeOrganizationId;

    const [items, setItems] = useState<ReadyForReviewItem[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchReadyForReview = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const result = await getReadyForReview();
            setItems(result.items);
            setTotal(result.total);
        } catch (err) {
            setItems([]);
            setTotal(0);
            if (!(err instanceof HttpException && err.status === 403)) {
                setError((err as Error).message);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!activeOrganizationId) return;
        fetchReadyForReview();
    }, [activeOrganizationId, fetchReadyForReview]);

    return { items, total, loading, error, refetch: fetchReadyForReview };
}
