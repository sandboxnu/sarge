import { randomUUID } from 'node:crypto';
import { type UploadType } from '@/lib/types/storage.types';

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
