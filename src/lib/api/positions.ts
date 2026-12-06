import {
    type PositionPreviewResponse,
    type ApplicationDisplayInfo,
} from '@/lib/types/position.types';
import { type DecisionStatus } from '@/generated/prisma';
import { type AddApplicationWithCandidateDataDTO } from '@/lib/schemas/application.schema';
import {
    type BatchAddResult,
    type BatchRemoveResult,
    type PositionWithCounts,
    type PositionListOptions,
} from '@/lib/types/position.types';
import { type Position } from '@/generated/prisma';
import { type LiveAssessmentCounts, type LiveAssessmentSummary } from '@/lib/types/reviewing.types';

export async function getLiveAssessments(): Promise<LiveAssessmentSummary[]> {
    const res = await fetch('/api/positions/live-assessments');

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/positions/live-assessments/counts
 */
export async function getLiveAssessmentCounts(): Promise<LiveAssessmentCounts> {
    const res = await fetch('/api/positions/live-assessments/counts');

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * POST /api/positions
 */
export async function createPosition(title: string): Promise<Position> {
    const res = await fetch(`/api/positions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title }),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * DELETE /api/positions/:positionId
 */
export async function deletePosition(positionId: string): Promise<Position> {
    const res = await fetch(`/api/positions/${positionId}`, {
        method: 'DELETE',
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * PATCH /api/positions/:positionId/archive
 */
export async function archivePosition(positionId: string): Promise<Position> {
    const res = await fetch(`/api/positions/${positionId}/archive`, {
        method: 'PATCH',
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * PATCH /api/positions/:positionId/unarchive
 */
export async function unarchivePosition(positionId: string): Promise<Position> {
    const res = await fetch(`/api/positions/${positionId}/unarchive`, {
        method: 'PATCH',
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/positions/:positionId/applications
 */
export async function getCandidates(positionId: string): Promise<ApplicationDisplayInfo[]> {
    const res = await fetch(`/api/positions/${positionId}/applications`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/positions/:positionId
 */
export async function getPosition(positionId: string): Promise<Position> {
    const res = await fetch(`/api/positions/${positionId}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json?.message);
    }

    return json.data;
}

/**
 * GET /api/positions[?sort=recent][&limit=...][&archived=true|false]
 */
export async function getPositions(
    options: PositionListOptions = {}
): Promise<PositionWithCounts[]> {
    const params = new URLSearchParams();
    if (options.sort) params.set('sort', options.sort);
    if (options.limit) params.set('limit', String(options.limit));
    if (options.archived !== undefined) params.set('archived', String(options.archived));
    const query = params.toString();
    const res = await fetch(query ? `/api/positions?${query}` : '/api/positions');

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * POST /api/positions/:positionId/applications
 */
export async function createCandidate(
    positionId: string,
    payload: AddApplicationWithCandidateDataDTO
): Promise<ApplicationDisplayInfo> {
    const res = await fetch(`/api/positions/${positionId}/applications`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * POST /api/positions/:positionId/applications/batch
 */
export async function batchCreateCandidates(
    positionId: string,
    candidates: AddApplicationWithCandidateDataDTO[]
): Promise<BatchAddResult> {
    const res = await fetch(`/api/positions/${positionId}/applications/batch`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applications: candidates }),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * DELETE /api/positions/:positionId/applications/batch
 */
export async function batchDeleteCandidates(
    positionId: string,
    candidateIds: string[]
): Promise<BatchRemoveResult> {
    const res = await fetch(`/api/positions/${positionId}/applications/batch`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ candidateIds }),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * POST /api/positions/:positionId/applications/csv
 */
export async function csvCreateCandidates(
    positionId: string,
    formData: FormData
): Promise<AddApplicationWithCandidateDataDTO[]> {
    const res = await fetch(`/api/positions/${positionId}/applications/csv`, {
        method: 'POST',
        body: formData,
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * PATCH /api/positions/:positionId/applications/:candidateId/decision
 */
export async function updateDecisionStatus(
    positionId: string,
    candidateId: string,
    decisionStatus: DecisionStatus
): Promise<ApplicationDisplayInfo> {
    const res = await fetch(`/api/positions/${positionId}/applications/${candidateId}/decision`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ decisionStatus }),
    });

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/positions/:positionId/preview
 */
export async function getPositionPreview(positionId: string): Promise<PositionPreviewResponse> {
    const res = await fetch(`/api/positions/${positionId}/preview`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * GET /api/positions/search/?title=...
 */
export async function searchPositions(title: string): Promise<PositionWithCounts[]> {
    const res = await fetch(`/api/positions/search/?title=${title}`);

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}

/**
 * PUT /api/positions/:positionId/assessment-template/:assessmentTemplateId
 */
export async function assignAssessmentTemplateToPosition(
    positionId: string,
    assessmentTemplateId: string
): Promise<{ positionId: string; assessmentTemplateId: string; assessmentsCreated: number }> {
    const res = await fetch(
        `/api/positions/${positionId}/assessment-template/${assessmentTemplateId}`,
        {
            method: 'PUT',
        }
    );

    const json = await res.json();

    if (!res.ok) {
        throw new Error(json.message);
    }

    return json.data;
}
