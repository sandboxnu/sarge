import { PutObjectCommand, S3Client, NotFound, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
    type SignedUpload,
    type StorageConnector,
    type UploadType,
} from '@/lib/types/storage.types';
import { createUploadKey, SIGNED_URL_TTL_SECONDS } from '@/lib/utils/upload.utils';
import { InternalServerException } from '@/lib/utils/errors.utils';

export class S3Connector implements StorageConnector {
    private client: S3Client;
    private bucket: string;

    constructor() {
        this.client = new S3Client({
            region: 'us-east-2',
        });
        this.bucket = process.env.AWS_BUCKET_NAME ?? '';
    }

    async getSignedURL(type: UploadType, id: string, mime: string): Promise<SignedUpload> {
        const key = createUploadKey(type, id, mime);

        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            ContentType: mime,
        });

        const signedURL = await getSignedUrl(this.client, command, {
            expiresIn: SIGNED_URL_TTL_SECONDS,
        });

        return { signedURL, mime, key };
    }

    async getPublicURL(key: string): Promise<string | null> {
        try {
            await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
        } catch (error) {
            if (error instanceof NotFound) return null;
            throw error;
        }

        const cdnBase = process.env.NEXT_PUBLIC_CDN_BASE;
        if (!cdnBase) throw new InternalServerException('Could not retrieve CDN URL');

        return `${cdnBase}/${key}`;
    }
}

const s3Connector = new S3Connector();
export default s3Connector;
