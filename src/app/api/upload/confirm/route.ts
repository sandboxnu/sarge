import { prisma } from '@/lib/prisma';
import { getStorageConnector } from '@/lib/connectors/storage.interface';
import { type NextRequest } from 'next/server';
import { ConfirmBodySchema } from '@/lib/schemas/upload.schema';
import { BadRequestException, handleError } from '@/lib/utils/errors.utils';
import { getSession } from '@/lib/utils/auth.utils';

export async function POST(request: NextRequest) {
    try {
        const session = await getSession();
        const parsed = ConfirmBodySchema.parse(await request.json());

        const { type, key } = parsed;

        const ownerId = type === 'user' ? session.userId : session.activeOrganizationId;
        if (!key.startsWith(`${type}/${ownerId}/`)) {
            throw new BadRequestException('Key does not match the provided ID');
        }

        const imageUrl = await getStorageConnector().getPublicURL(key);
        if (!imageUrl) throw new BadRequestException('Key does not exist');

        if (type === 'organization') {
            await prisma.organization.update({
                where: {
                    id: session.activeOrganizationId,
                },
                data: {
                    logo: imageUrl,
                },
            });

            return Response.json({ data: { imageUrl } }, { status: 200 });
        }

        await prisma.user.update({
            where: {
                id: session.userId,
            },
            data: {
                image: imageUrl,
            },
        });

        return Response.json({ data: { imageUrl } }, { status: 200 });
    } catch (error) {
        return handleError(error);
    }
}
