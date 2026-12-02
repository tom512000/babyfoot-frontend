import { baseApi, jsonLd, mergePatch } from './baseApi';
import type {
    Bracket,
    Collection,
    Iri,
    Tournament,
    TournamentGameInput,
    TournamentInput,
} from '../types/api';

const played = [
    { type: 'Tournament' as const, id: 'LIST' },
    { type: 'Match' as const, id: 'LIST' },
    'Leaderboard' as const,
    'Player' as const,
];

function tournamentTags(id: string) {
    return [
        { type: 'Tournament' as const, id },
        { type: 'Tournament' as const, id: 'LIST' },
        { type: 'Bracket' as const, id },
    ];
}

export const tournamentsApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getTournaments: build.query<Collection<Tournament>, void>({
            query: () => ({ url: '/tournaments', params: { itemsPerPage: 100 } }),
            providesTags: (result) => [
                { type: 'Tournament', id: 'LIST' },
                ...(result?.member ?? []).map(({ id }) => ({ type: 'Tournament' as const, id })),
            ],
        }),
        getTournament: build.query<Tournament, string>({
            query: (id) => `/tournaments/${id}`,
            providesTags: (_result, _error, id) => [{ type: 'Tournament', id }],
        }),
        getBracket: build.query<Bracket, string>({
            query: (id) => `/tournaments/${id}/bracket`,
            providesTags: (_result, _error, id) => [{ type: 'Bracket', id }],
        }),
        createTournament: build.mutation<Tournament, TournamentInput>({
            query: (body) => jsonLd('/tournaments', 'POST', body),
            invalidatesTags: [{ type: 'Tournament', id: 'LIST' }],
        }),
        updateTournament: build.mutation<Tournament, { id: string } & TournamentInput>({
            query: ({ id, ...body }) => mergePatch(`/tournaments/${id}`, body),
            invalidatesTags: (_result, _error, { id }) => [...played, ...tournamentTags(id)],
        }),
        deleteTournament: build.mutation<void, string>({
            query: (id) => ({ url: `/tournaments/${id}`, method: 'DELETE' }),
            invalidatesTags: played,
        }),
        addTeam: build.mutation<unknown, { tournament: string; players: Iri[]; name?: string }>({
            query: ({ tournament, ...body }) =>
                jsonLd('/tournament_teams', 'POST', {
                    ...body,
                    tournament: `/api/tournaments/${tournament}`,
                }),
            invalidatesTags: (_result, _error, { tournament }) => tournamentTags(tournament),
        }),
        deleteTeam: build.mutation<void, { tournament: string; team: string }>({
            query: ({ team }) => ({ url: `/tournament_teams/${team}`, method: 'DELETE' }),
            invalidatesTags: (_result, _error, { tournament }) => tournamentTags(tournament),
        }),
        startTournament: build.mutation<Bracket, string>({
            query: (id) => ({ url: `/tournaments/${id}/start`, method: 'POST' }),
            invalidatesTags: (_result, _error, id) => tournamentTags(id),
        }),
        recordGame: build.mutation<
            Bracket,
            { tournament: string; match: string } & TournamentGameInput
        >({
            query: ({ match, winner, scoreWinners, scoreLosers }) => ({
                url: `/tournament_matches/${match}/games`,
                method: 'POST',
                body: { winner, scoreWinners, scoreLosers },
            }),
            invalidatesTags: (_result, _error, { tournament }) => [
                ...played,
                ...tournamentTags(tournament),
            ],
        }),
        resetMatch: build.mutation<Bracket, { tournament: string; match: string }>({
            query: ({ match }) => ({ url: `/tournament_matches/${match}/reset`, method: 'POST' }),
            invalidatesTags: (_result, _error, { tournament }) => [
                ...played,
                ...tournamentTags(tournament),
            ],
        }),
    }),
});

export const {
    useGetTournamentsQuery,
    useGetTournamentQuery,
    useGetBracketQuery,
    useCreateTournamentMutation,
    useUpdateTournamentMutation,
    useDeleteTournamentMutation,
    useAddTeamMutation,
    useDeleteTeamMutation,
    useStartTournamentMutation,
    useRecordGameMutation,
    useResetMatchMutation,
} = tournamentsApi;
