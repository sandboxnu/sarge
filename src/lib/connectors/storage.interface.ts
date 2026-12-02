import { randomUUID } from 'node:crypto';
import { BlobConnector } from '@/lib/connectors/blob.connector';
import { S3Connector } from '@/lib/connectors/s3.connector';
import { InternalServerException } from '@/lib/utils/errors.utils';

// ---- Types ----

export type UploadType = 'user' | 'organization';
export type StorageProvider = 'blob' | 's3';

export interface SignedUpload {
    signedURL: string;
    mime: string;
    key: string;
}

export interface StorageConnector {
    /** Returns a short-lived URL the browser can PUT the file to directly. */
    getSignedURL(type: UploadType, id: string, mime: string): Promise<SignedUpload>;
    /** Returns the public URL of an uploaded object, or null if it does not exist. */
    getPublicURL(key: string): Promise<string | null>;
}

// ---- Upload utils ----

export const SIGNED_URL_TTL_SECONDS = 15 * 60;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/avif': 'avif',
};

export function createUploadKey(type: UploadType, id: string, mime: string): string {
    const ext = EXTENSIONS[mime];
    if (!ext) throw new Error(`Unsupported mime type: ${mime}`);
    return `${type}/${id}/${randomUUID()}.${ext}`;
}

// ---- Provider selection ----

export function getStorageProvider(): StorageProvider | null {
    if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return 'blob';
    if (process.env.AWS_BUCKET_NAME) return 's3';
    return null;
}

let connector: StorageConnector | null = null;

export function getStorageConnector(): StorageConnector {
    if (connector) return connector;

    const provider = getStorageProvider();
    if (provider === 'blob') connector = new BlobConnector();
    else if (provider === 's3') connector = new S3Connector();
    else {
        throw new InternalServerException(
            'File storage is not configured. Set BLOB_READ_WRITE_TOKEN (Vercel Blob) or AWS_BUCKET_NAME (S3).'
        );
    }

    return connector;
}
