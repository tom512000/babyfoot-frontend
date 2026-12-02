import { baseApi, jsonLd, mergePatch } from './baseApi';
import type { Collection, GameMatch, GameMatchInput } from '../types/api';

export interface MatchFilters {
    mode?: string;
    player?: string;
    tournament?: string;
    page?: number;
    itemsPerPage?: number;
}

const matchChanges = [
    { type: 'Match' as const, id: 'LIST' },
    'Leaderboard' as const,
    'Player' as const,
];

export const matchesApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getMatches: build.query<Collection<GameMatch>, MatchFilters | void>({
            query: (filters) => ({ url: '/game_matches', params: filters ?? undefined }),
            providesTags: (result) => [
                { type: 'Match', id: 'LIST' },
                ...(result?.member ?? []).map(({ id }) => ({ type: 'Match' as const, id })),
            ],
        }),
        getMatch: build.query<GameMatch, string>({
            query: (id) => `/game_matches/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Match', id }],
        }),
        createMatch: build.mutation<GameMatch, GameMatchInput>({
            query: (body) => jsonLd('/game_matches', 'POST', body),
            invalidatesTags: matchChanges,
        }),
        updateMatch: build.mutation<GameMatch, { id: string } & Partial<GameMatchInput>>({
            query: ({ id, ...body }) => mergePatch(`/game_matches/${id}`, body),
            invalidatesTags: (_result, _error, { id }) => [...matchChanges, { type: 'Match', id }],
        }),
        deleteMatch: build.mutation<void, string>({
            query: (id) => ({ url: `/game_matches/${id}`, method: 'DELETE' }),
            invalidatesTags: matchChanges,
        }),
    }),
});

export const {
    useGetMatchesQuery,
    useGetMatchQuery,
    useCreateMatchMutation,
    useUpdateMatchMutation,
    useDeleteMatchMutation,
} = matchesApi;
