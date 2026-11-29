import { baseApi, jsonLd, mergePatch } from './baseApi';
import type { Collection, Player, PlayerDetail, PlayerInput } from '../types/api';

export const playersApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getPlayers: build.query<
            Collection<Player>,
            { page?: number; itemsPerPage?: number } | void
        >({
            query: (params) => ({ url: '/players', params: params ?? { itemsPerPage: 200 } }),
            providesTags: (result) => [
                { type: 'Player', id: 'LIST' },
                ...(result?.member ?? []).map(({ id }) => ({ type: 'Player' as const, id })),
            ],
        }),
        getPlayer: build.query<PlayerDetail, string>({
            query: (id) => `/players/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Player', id }],
        }),
        createPlayer: build.mutation<Player, PlayerInput>({
            query: (body) => jsonLd('/players', 'POST', body),
            invalidatesTags: [{ type: 'Player', id: 'LIST' }],
        }),
        updatePlayer: build.mutation<Player, { id: string } & PlayerInput>({
            query: ({ id, ...body }) => mergePatch(`/players/${id}`, body),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'Player', id },
                { type: 'Player', id: 'LIST' },
                'Leaderboard',
                'Match',
            ],
        }),
        deletePlayer: build.mutation<void, string>({
            query: (id) => ({ url: `/players/${id}`, method: 'DELETE' }),
            invalidatesTags: [{ type: 'Player', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetPlayersQuery,
    useGetPlayerQuery,
    useCreatePlayerMutation,
    useUpdatePlayerMutation,
    useDeletePlayerMutation,
} = playersApi;
