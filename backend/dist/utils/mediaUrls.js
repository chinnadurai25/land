import { env } from '../config/env.js';
export function getPropertyMediaUrl(storageKey) {
    if (env.STORAGE_DRIVER !== 's3') {
        return `/api/v1/media/${storageKey}`;
    }
    const baseUrl = env.S3_PUBLIC_BASE_URL
        ? env.S3_PUBLIC_BASE_URL.replace(/\/$/, '')
        : `https://${env.S3_BUCKET}.s3.${env.S3_REGION}.amazonaws.com`;
    return `${baseUrl}/${storageKey}`;
}
