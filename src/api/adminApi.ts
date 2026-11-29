import { baseApi, jsonLd, mergePatch } from './baseApi';
import type { AccessCode, AccessCodeInput, Collection, Regulation, Rule } from '../types/api';

export const adminApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getAccessCodes: build.query<Collection<AccessCode>, void>({
            query: () => '/access_codes',
            providesTags: [{ type: 'AccessCode', id: 'LIST' }],
        }),
        createAccessCode: build.mutation<AccessCode, AccessCodeInput>({
            query: (body) => jsonLd('/access_codes', 'POST', body),
            invalidatesTags: [{ type: 'AccessCode', id: 'LIST' }],
        }),
        updateAccessCode: build.mutation<AccessCode, { id: string } & AccessCodeInput>({
            query: ({ id, ...body }) => mergePatch(`/access_codes/${id}`, body),
            invalidatesTags: [{ type: 'AccessCode', id: 'LIST' }],
        }),
        deleteAccessCode: build.mutation<void, string>({
            query: (id) => ({ url: `/access_codes/${id}`, method: 'DELETE' }),
            invalidatesTags: [{ type: 'AccessCode', id: 'LIST' }],
        }),
        getRegulations: build.query<Collection<Regulation>, void>({
            query: () => '/regulations',
            providesTags: [{ type: 'Regulation', id: 'LIST' }],
        }),
        getRules: build.query<Collection<Rule>, void>({
            query: () => '/rules',
            providesTags: [{ type: 'Rule', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetAccessCodesQuery,
    useCreateAccessCodeMutation,
    useUpdateAccessCodeMutation,
    useDeleteAccessCodeMutation,
    useGetRegulationsQuery,
    useGetRulesQuery,
} = adminApi;
