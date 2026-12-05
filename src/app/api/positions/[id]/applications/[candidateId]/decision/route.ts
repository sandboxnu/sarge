import ApplicationService from '@/lib/services/application.service';
import { handleError } from '@/lib/utils/errors.utils';
import { type NextRequest } from 'next/server';
import { getSession } from '@/lib/utils/auth.utils';
import { assertRecruiterOrAbove } from '@/lib/utils/permissions.utils';
import { updateDecisionStatusSchema } from '@/lib/schemas/application.schema';

/**
 * PATCH /api/positions/[id]/applications/[candidateId]/decision
 * Update a candidate's decision status for a position
 */
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; candidateId: string }> }
) {
    try {
        const session = await getSession();
        await assertRecruiterOrAbove(request.headers);
        const { id: positionId, candidateId } = await params;
        const body = await request.json();
        const { decisionStatus } = updateDecisionStatusSchema.parse(body);

        const result = await ApplicationService.updateDecisionStatus({
            candidateId,
            positionId,
            decisionStatus,
            orgId: session.activeOrganizationId,
        });

        return Response.json({ data: result }, { status: 200 });
    } catch (err) {
        return handleError(err);
    }
}
