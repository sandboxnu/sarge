import { BlobConnector } from '@/lib/connectors/blob.connector';
import { S3Connector } from '@/lib/connectors/s3.connector';
import { type StorageConnector } from '@/lib/types/storage.types';
import { InternalServerException } from '@/lib/utils/errors.utils';

export type StorageProvider = 'blob' | 's3';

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
