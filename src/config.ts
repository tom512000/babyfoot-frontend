declare global {
    interface Window {
        __ENV__?: {
            API_URL?: string;
        };
    }
}

export const API_ORIGIN = (window.__ENV__?.API_URL ?? 'http://localhost:8000').replace(/\/+$/, '');

export const API_URL = `${API_ORIGIN}/api`;

export const PLACEHOLDER_IMAGE = '/images/placeholder.svg';

export function assetUrl(filePath?: string | null): string {
    return filePath ? `${API_ORIGIN}${filePath}` : PLACEHOLDER_IMAGE;
}
