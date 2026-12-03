import { type Application } from '@/generated/prisma';
import { type ApplicationWithReviewData } from '@/lib/types/position.types';
import { type ReadyForReviewItem, type ReadyForReviewResult } from '@/lib/types/reviewing.types';
import { HttpException } from '@/lib/utils/errors.utils';

/**
 * GET /api/applications/ready-for-review[?limit=N]
 */
export async function getReadyForReview(limit?: number): Promise<ReadyForReviewResult> {
    const res = await fetch(
        limit
            ? `/api/applications/ready-for-review?limit=${limit}`
            : '/api/applications/ready-for-review'
    );

    const json = await res.json();

    if (!res.ok) {
        // Keeps the status so callers can tell a 403 apart from other failures.
        throw new HttpException(res.status, json.message);
    }

    // JSON carries dates as ISO strings; turn them back into Dates.
    const data: {
        items: (Omit<ReadyForReviewItem, 'gradedAt'> & { gradedAt: string })[];
        total: number;
    } = json.data;
    return {
        total: data.total,
        items: data.items.map((item) => ({ ...item, gradedAt: new Date(item.gradedAt) })),
    };
}

/**
 * GET /api/applications/search/?name=...
 */
export async function searchApplications(name: string): Promise<Application[]> {
    const res = await fetch(`/api/applications/search/?name=${name}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/applications/:applicationId
 */
export async function getApplicationForReview(
    applicationId: string
): Promise<ApplicationWithReviewData> {
    const res = await fetch(`/api/applications/${applicationId}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}
