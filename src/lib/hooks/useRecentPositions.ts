'use client';

import { useCallback, useEffect, useState } from 'react';
import { getPositions } from '@/lib/api/positions';
import { useSession } from '@/lib/auth/auth-client';
import { type PositionWithCounts } from '@/lib/types/position.types';

/** Newest non-archived positions in the active org, for the Home dashboard. */
export default function useRecentPositions(limit = 4) {
    const { data: session } = useSession();
    const activeOrganizationId = session?.session.activeOrganizationId;

    const [positions, setPositions] = useState<PositionWithCounts[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRecentPositions = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setPositions(await getPositions({ sort: 'recent', limit, archived: false }));
        } catch (err) {
            setError((err as Error).message);
            setPositions([]);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        if (!activeOrganizationId) return;
        fetchRecentPositions();
    }, [activeOrganizationId, fetchRecentPositions]);

    return { positions, loading, error, refetch: fetchRecentPositions };
}
