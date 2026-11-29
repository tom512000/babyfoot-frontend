import { baseApi, jsonLd, mergePatch } from './baseApi';
import type { Collection, Rank, RankInput } from '../types/api';

const rankChanges = [
    { type: 'Rank' as const, id: 'LIST' },
    'Leaderboard' as const,
    'Player' as const,
];

export const ranksApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getRanks: build.query<Collection<Rank>, void>({
            query: () => '/ranks',
            providesTags: [{ type: 'Rank', id: 'LIST' }],
        }),
        createRank: build.mutation<Rank, RankInput>({
            query: (body) => jsonLd('/ranks', 'POST', body),
            invalidatesTags: rankChanges,
        }),
        updateRank: build.mutation<Rank, { id: string } & RankInput>({
            query: ({ id, ...body }) => mergePatch(`/ranks/${id}`, body),
            invalidatesTags: rankChanges,
        }),
        deleteRank: build.mutation<void, string>({
            query: (id) => ({ url: `/ranks/${id}`, method: 'DELETE' }),
            invalidatesTags: rankChanges,
        }),
    }),
});

export const {
    useGetRanksQuery,
    useCreateRankMutation,
    useUpdateRankMutation,
    useDeleteRankMutation,
} = ranksApi;
