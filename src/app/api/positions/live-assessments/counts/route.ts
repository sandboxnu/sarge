import { type NextRequest } from 'next/server';
import { handleError } from '@/lib/utils/errors.utils';
import { getSession } from '@/lib/utils/auth.utils';
import PositionService from '@/lib/services/position.service';

/** Live assessment status counts for the Home dashboard (no per-review data). */
export async function GET(_req: NextRequest) {
    try {
        const session = await getSession();
        const counts = await PositionService.getLiveAssessmentCountsByOrgId(
            session.activeOrganizationId
        );

        return Response.json({ data: counts }, { status: 200 });
    } catch (err) {
        return handleError(err);
    }
}
