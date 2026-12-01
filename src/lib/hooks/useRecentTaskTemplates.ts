'use client';

import { useCallback, useEffect, useState } from 'react';
import { getTaskTemplateList } from '@/lib/api/task-templates';
import { useSession } from '@/lib/auth/auth-client';
import { type TaskTemplateListItemDTO } from '@/lib/schemas/task-template.schema';

/** Newest task templates in the active org, for the Home dashboard. */
export default function useRecentTaskTemplates(limit = 4) {
    const { data: session } = useSession();
    const activeOrganizationId = session?.session.activeOrganizationId;

    const [taskTemplates, setTaskTemplates] = useState<TaskTemplateListItemDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRecentTaskTemplates = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const { data } = await getTaskTemplateList(0, limit, 'recent');
            setTaskTemplates(data);
        } catch (err) {
            setError((err as Error).message);
            setTaskTemplates([]);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        if (!activeOrganizationId) return;
        fetchRecentTaskTemplates();
    }, [activeOrganizationId, fetchRecentTaskTemplates]);

    return { taskTemplates, loading, error, refetch: fetchRecentTaskTemplates };
}
