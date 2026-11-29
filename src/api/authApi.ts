import { baseApi } from './baseApi';
import type { Me, TokenResponse } from '../types/api';

export const authApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        loginWithCode: build.mutation<
            TokenResponse & { expiresAt: string; roles: string[] },
            string
        >({
            query: (code) => ({ url: '/auth/code', method: 'POST', body: { code } }),
        }),
        loginAdmin: build.mutation<TokenResponse, { username: string; password: string }>({
            query: (credentials) => ({ url: '/auth/login', method: 'POST', body: credentials }),
        }),
        getMe: build.query<Me, void>({
            query: () => '/auth/me',
        }),
    }),
});

export const { useLoginWithCodeMutation, useLoginAdminMutation, useGetMeQuery } = authApi;
