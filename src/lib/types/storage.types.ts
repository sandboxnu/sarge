export type UploadType = 'user' | 'organization';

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
