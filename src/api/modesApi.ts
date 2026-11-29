import { baseApi, jsonLd, mergePatch } from './baseApi';
import type { Collection, GameMatchMode, GameMatchModeInput, LeaderboardRow } from '../types/api';

export const modesApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getModes: build.query<Collection<GameMatchMode>, void>({
            query: () => '/game_match_modes',
            providesTags: (result) => [
                { type: 'Mode', id: 'LIST' },
                ...(result?.member ?? []).map(({ id }) => ({ type: 'Mode' as const, id })),
            ],
        }),
        getMode: build.query<GameMatchMode, string>({
            query: (id) => `/game_match_modes/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Mode', id }],
        }),
        getLeaderboard: build.query<LeaderboardRow[], string>({
            query: (id) => `/game_match_modes/${id}/leaderboard`,
            providesTags: (_result, _error, id) => [{ type: 'Leaderboard', id }],
        }),
        createMode: build.mutation<GameMatchMode, GameMatchModeInput>({
            query: (body) => jsonLd('/game_match_modes', 'POST', body),
            invalidatesTags: [{ type: 'Mode', id: 'LIST' }],
        }),
        updateMode: build.mutation<GameMatchMode, { id: string } & GameMatchModeInput>({
            query: ({ id, ...body }) => mergePatch(`/game_match_modes/${id}`, body),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'Mode', id },
                { type: 'Mode', id: 'LIST' },
                { type: 'Leaderboard', id },
                'Player',
            ],
        }),
        deleteMode: build.mutation<void, string>({
            query: (id) => ({ url: `/game_match_modes/${id}`, method: 'DELETE' }),
            invalidatesTags: [{ type: 'Mode', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetModesQuery,
    useGetModeQuery,
    useGetLeaderboardQuery,
    useCreateModeMutation,
    useUpdateModeMutation,
    useDeleteModeMutation,
} = modesApi;
