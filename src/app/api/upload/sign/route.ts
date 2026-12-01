import { prisma } from '@/lib/prisma';
import { getStorageConnector } from '@/lib/connectors/storage.connector';
import { type NextRequest } from 'next/server';
import { SignBodySchema } from '@/lib/schemas/upload.schema';
import { handleError, NotFoundException } from '@/lib/utils/errors.utils';
import { getSession } from '@/lib/utils/auth.utils';

export async function POST(request: NextRequest) {
    try {
        const session = await getSession();
        const parsed = SignBodySchema.parse(await request.json());

        const { type, mime } = parsed;

        if (type === 'organization') {
            const organizationId = session.activeOrganizationId;
            const organization = await prisma.organization.findFirst({
                where: {
                    id: organizationId,
                },
            });

            if (!organization) {
                throw new NotFoundException('Organization', organizationId);
            }

            const res = await getStorageConnector().getSignedURL(type, organizationId, mime);
            return Response.json({ data: res }, { status: 200 });
        }

        const res = await getStorageConnector().getSignedURL(type, session.userId, mime);
        return Response.json({ data: res }, { status: 200 });
    } catch (err) {
        return handleError(err);
    }
}
