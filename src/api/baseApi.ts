import {
    createApi,
    fetchBaseQuery,
    type BaseQueryFn,
    type FetchArgs,
    type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_URL } from '../config';
import { logout, selectToken } from '../store/authSlice';

const JSON_CONTENT_TYPE = /^application\/(?:[\w.-]+\+)?json(?:;|$)/;

const rawBaseQuery = fetchBaseQuery({
    baseUrl: API_URL,
    isJsonContentType: (headers) => JSON_CONTENT_TYPE.test(headers.get('Content-Type') ?? ''),
    prepareHeaders: (headers, { getState }) => {
        const token = selectToken(getState() as Parameters<typeof selectToken>[0]);
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        if (!headers.has('Accept')) {
            headers.set('Accept', 'application/ld+json');
        }
        return headers;
    },
});

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
    args,
    api,
    extraOptions
) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    const url = typeof args === 'string' ? args : args.url;
    const hadToken = null !== selectToken(api.getState() as Parameters<typeof selectToken>[0]);

    if (401 === result.error?.status && hadToken && !url.startsWith('/auth/')) {
        api.dispatch(logout());
        return rawBaseQuery(args, api, extraOptions);
    }

    return result;
};

export const baseApi = createApi({
    reducerPath: 'api',
    baseQuery,
    tagTypes: [
        'Mode',
        'Rank',
        'Match',
        'Player',
        'Leaderboard',
        'AccessCode',
        'Regulation',
        'Rule',
        'Tournament',
        'Bracket',
    ],
    endpoints: () => ({}),
});

export function jsonLd(url: string, method: 'POST' | 'PUT', body: unknown): FetchArgs {
    return { url, method, body, headers: { 'Content-Type': 'application/ld+json' } };
}

export function mergePatch(url: string, body: unknown): FetchArgs {
    return {
        url,
        method: 'PATCH',
        body,
        headers: { 'Content-Type': 'application/merge-patch+json' },
    };
}

export function iriToPath(iri: string): string {
    return iri.replace(/^\/api/, '');
}
