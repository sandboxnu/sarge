import { type Application } from '@/generated/prisma';
import { type ApplicationWithReviewData } from '@/lib/types/position.types';
import { type ReadyForReviewResult } from '@/lib/types/reviewing.types';

/** Error carrying the HTTP status, so callers can treat e.g. 403 differently. */
export class ApiError extends Error {
    constructor(
        message: string,
        public status: number
    ) {
        super(message);
    }
}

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
        throw new ApiError(json.message, res.status);
    }

    return json.data;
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
