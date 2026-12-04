import { useCallback, useEffect, useState } from 'react';
import { type PerformanceRating } from '@/generated/prisma';
import { getApplicationForReview } from '@/lib/api/applications';
import { type ApplicationWithReviewData } from '@/lib/types/position.types';

export default function useApplicationReview(applicationId: string | null) {
    const [application, setApplication] = useState<ApplicationWithReviewData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentTask, setCurrentTask] = useState(0);

    useEffect(() => {
        if (!applicationId) {
            setError('Missing application id');
            setLoading(false);
            return;
        }

        async function fetchApplicationReview() {
            try {
                setLoading(true);
                setError(null);
                const data = await getApplicationForReview(applicationId as string);
                setApplication(data);
            } catch (err) {
                setError((err as Error).message);
                setApplication(null);
            } finally {
                setLoading(false);
            }
        }

        fetchApplicationReview();
    }, [applicationId]);

    // Silent reload (no loading screen), e.g. after posting a comment
    const refetch = useCallback(async () => {
        if (!applicationId) return;
        setApplication(await getApplicationForReview(applicationId));
    }, [applicationId]);

    const tasks = (application?.assessment?.tasks ?? []).filter((t) => t.submittedAt !== null);
    const totalTasks = tasks.length;
    const currentTaskData = tasks[currentTask] ?? null;

    const [ratingDrafts, setRatingDrafts] = useState<Record<string, PerformanceRating>>({});

    const rating = currentTaskData
        ? (ratingDrafts[currentTaskData.id] ?? currentTaskData.reviews[0]?.rating ?? null)
        : null;
    const setRating = (value: PerformanceRating) => {
        if (!currentTaskData) return;
        setRatingDrafts((prev) => ({ ...prev, [currentTaskData.id]: value }));
    };
    // NOTE(laith): probably temporary, but basic ring buffer implementation
    const goPrevTask = () =>
        setCurrentTask((i) => (totalTasks === 0 ? 0 : (i - 1 + totalTasks) % totalTasks));
    const goNextTask = () => setCurrentTask((i) => (totalTasks === 0 ? 0 : (i + 1) % totalTasks));

    return {
        application,
        loading,
        error,
        tasks,
        totalTasks,
        currentTaskData,
        currentTask,
        setCurrentTask,
        goPrevTask,
        goNextTask,
        refetch,
        rating,
        setRating,
    };
}
