import { type NextRequest } from 'next/server';
import ApplicationService from '@/lib/services/application.service';
import { handleError } from '@/lib/utils/errors.utils';
import { getSession } from '@/lib/utils/auth.utils';
import { assertRecruiterOrAbove } from '@/lib/utils/permissions.utils';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * GET /api/applications/ready-for-review[?limit=N]
 * Graded, undecided applications in the active org (Home dashboard "Ready for Review").
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getSession();
        await assertRecruiterOrAbove(request.headers);

        const limitParam = parseInt(request.nextUrl.searchParams.get('limit') ?? '');
        const limit =
            Number.isInteger(limitParam) && limitParam > 0
                ? Math.min(limitParam, MAX_LIMIT)
                : DEFAULT_LIMIT;

        const result = await ApplicationService.getReadyForReview(
            session.activeOrganizationId,
            limit
        );
        return Response.json({ data: result }, { status: 200 });
    } catch (err) {
        return handleError(err);
    }
}
