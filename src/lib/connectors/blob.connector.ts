import { issueSignedToken, presignUrl, head, BlobNotFoundError } from '@vercel/blob';
import {
    type SignedUpload,
    type StorageConnector,
    type UploadType,
} from '@/lib/types/storage.types';
import {
    createUploadKey,
    MAX_UPLOAD_BYTES,
    SIGNED_URL_TTL_SECONDS,
} from '@/lib/utils/upload.utils';

export class BlobConnector implements StorageConnector {
    async getSignedURL(type: UploadType, id: string, mime: string): Promise<SignedUpload> {
        const key = createUploadKey(type, id, mime);
        const validUntil = Date.now() + SIGNED_URL_TTL_SECONDS * 1000;

        const token = await issueSignedToken({
            pathname: key,
            operations: ['put'],
            validUntil,
            allowedContentTypes: [mime],
            maximumSizeInBytes: MAX_UPLOAD_BYTES,
        });

        const { presignedUrl } = await presignUrl(token, {
            operation: 'put',
            pathname: key,
            access: 'public',
            validUntil,
        });

        return { signedURL: presignedUrl, mime, key };
    }

    async getPublicURL(key: string): Promise<string | null> {
        try {
            const blob = await head(key);
            return blob.url;
        } catch (error) {
            if (error instanceof BlobNotFoundError) return null;
            throw error;
        }
    }
}
