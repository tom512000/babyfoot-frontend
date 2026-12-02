import { useState } from 'react';
import { App } from 'antd';
import { ArrowLeft, Crown, Pencil, Play, Swords, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage, isNotFound } from '../api/errors';
import { useGetMatchesQuery } from '../api/matchesApi';
import {
    useDeleteTournamentMutation,
    useGetBracketQuery,
    useGetTournamentQuery,
    useResetMatchMutation,
    useStartTournamentMutation,
} from '../api/tournamentsApi';
import MatchList from '../components/match/MatchList';
import BracketView from '../components/tournament/BracketView';
import EncounterCard from '../components/tournament/EncounterCard';
import GameDialog from '../components/tournament/GameDialog';
import StandingsTable from '../components/tournament/StandingsTable';
import TeamsEditor from '../components/tournament/TeamsEditor';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import FitText from '../components/ui/FitText';
import SectionHeading from '../components/ui/SectionHeading';
import { PageSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/States';
import { useSession } from '../store';
import type { BracketMatch } from '../types/api';
import {
    STATUS_LABELS,
    bestOfLabel,
    byRound,
    formatLabel,
    groupName,
    teamFormationLabel,
    teamIndex,
} from '../utils/tournament';

export default function TournamentPage() {
    const { id = '' } = useParams<{ id: string }>();
    const session = useSession();
    const navigate = useNavigate();
    const { message, modal } = App.useApp();
    const tournament = useGetTournamentQuery(id);
    const bracket = useGetBracketQuery(id);
    const games = useGetMatchesQuery({ tournament: id, itemsPerPage: 20 });
    const [startTournament, startState] = useStartTournamentMutation();
    const [deleteTournament] = useDeleteTournamentMutation();
    const [resetMatch] = useResetMatchMutation();
    const [playing, setPlaying] = useState<BracketMatch | null>(null);

    if (tournament.isLoading || bracket.isLoading) {
        return <PageSkeleton />;
    }
    if (!tournament.data || !bracket.data) {
        const error = tournament.error ?? bracket.error;
        return (
            <div className="flex flex-col items-start gap-4">
                <ErrorState
                    error={
                        error && !isNotFound(error)
                            ? error
                            : { status: 404, data: { detail: 'Tournoi introuvable.' } }
                    }
                    className="self-stretch"
                />
                <Button to="/tournaments" icon={<ArrowLeft className="size-4" aria-hidden />}>
                    Tous les tournois
                </Button>
            </div>
        );
    }

    const data = tournament.data;
    const board = bracket.data;
    const teams = teamIndex(board.teams);
    const draft = 'draft' === data.status;
    const winner = board.winner ? teams.get(board.winner) : undefined;
    const league = 'round_robin' === data.format;
    const groups = 'groups_knockout' === data.format;
    const double = 'double_elimination' === data.format;
    const losersRounds = Math.max(
        0,
        ...board.matches.filter((match) => 'losers' === match.stage).map((match) => match.round)
    );
    const grandFinal = board.matches.find((match) => 'grand_final' === match.stage);
    const card = (match: BracketMatch) => (
        <EncounterCard
            match={match}
            teams={teams}
            bestOf={data.bestOf}
            canPlay={canPlay(match)}
            canReset={canReset(match)}
            onPlay={setPlaying}
            onReset={onReset}
        />
    );
    const canPlay = (match: BracketMatch) => Boolean(session?.isMember) && 'ready' === match.status;
    const canReset = (match: BracketMatch) =>
        Boolean(session?.isAdmin) && 'bye' !== match.status && match.games.length > 0;
    const onReset = (match: BracketMatch) =>
        modal.confirm({
            title: 'Annuler cette rencontre ?',
            content: 'Ses manches seront supprimées et la rencontre redeviendra à jouer.',
            okText: 'Annuler la rencontre',
            okButtonProps: { danger: true },
            cancelText: 'Garder',
            onOk: async () => {
                try {
                    await resetMatch({ tournament: data.id, match: match.id }).unwrap();
                    message.success('Rencontre annulée.');
                } catch (error) {
                    message.error(getErrorMessage(error));
                }
            },
        });

    return (
        <div className="flex flex-col gap-10 tablet:gap-14">
            <Button
                to="/tournaments"
                variant="tertiary"
                icon={<ArrowLeft className="size-4" aria-hidden />}
                className="-ml-3 self-start"
            >
                Tournois
            </Button>

            <header className="grain relative -mx-4 -mt-6 overflow-hidden border-y border-line px-4 py-8 tablet:mx-0 tablet:rounded-md tablet:border tablet:p-10">
                <div aria-hidden className="halftone absolute inset-0" />
                <div className="relative flex flex-col gap-6">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="kicker flex items-center gap-2 text-lime">
                            <Swords className="size-3.5" aria-hidden />
                            Tournoi
                        </p>
                        <Badge tone={'in_progress' === data.status ? 'solid' : 'neutral'}>
                            {STATUS_LABELS[data.status]}
                        </Badge>
                        {!data.countsForRanking && <Badge tone="warning">Amical</Badge>}
                    </div>
                    <FitText
                        as="h1"
                        text={data.name}
                        className="text-title uppercase tablet:text-hero"
                    />
                    {data.description && (
                        <p className="max-w-(--reading-max) text-secondary">{data.description}</p>
                    )}
                    <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5 tablet:grid-cols-4">
                        {[
                            ['Format', formatLabel(data.format)],
                            ['Mode', data.mode.name],
                            ['Équipes', teamFormationLabel(data.teamFormation)],
                            ['Rencontres', bestOfLabel(data.bestOf)],
                        ].map(([label, value]) => (
                            <div key={label} className="flex flex-col">
                                <dt className="kicker order-2 text-muted">{label}</dt>
                                <dd className="order-1 font-display text-lg font-semibold">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    {winner && (
                        <div className="flex items-center gap-4 rounded-sm border border-lime/50 bg-lime-muted/40 p-4">
                            <Crown className="size-8 shrink-0 text-lime" aria-hidden />
                            <div className="min-w-0">
                                <p className="kicker text-lime">Vainqueur</p>
                                <p className="truncate font-display text-2xl font-bold uppercase">
                                    {winner.name}
                                </p>
                            </div>
                        </div>
                    )}
                    {session?.isAdmin && (
                        <div className="flex flex-wrap gap-2">
                            {draft && (
                                <Button
                                    variant="primary"
                                    icon={<Play className="size-4" aria-hidden />}
                                    loading={startState.isLoading}
                                    onClick={() =>
                                        modal.confirm({
                                            title: 'Lancer le tournoi ?',
                                            content:
                                                'Le tableau sera généré. Les équipes et le format ne pourront plus changer.',
                                            okText: 'Lancer',
                                            cancelText: 'Pas encore',
                                            onOk: async () => {
                                                try {
                                                    await startTournament(data.id).unwrap();
                                                    message.success('Tournoi lancé.');
                                                } catch (error) {
                                                    message.error(getErrorMessage(error));
                                                }
                                            },
                                        })
                                    }
                                >
                                    Lancer le tournoi
                                </Button>
                            )}
                            <Button
                                to={`/tournaments/${data.id}/edit`}
                                variant="secondary"
                                icon={<Pencil className="size-4" aria-hidden />}
                            >
                                Modifier
                            </Button>
                            <Button
                                variant="danger"
                                icon={<Trash2 className="size-4" aria-hidden />}
                                onClick={() =>
                                    modal.confirm({
                                        title: 'Supprimer ce tournoi ?',
                                        content: draft
                                            ? 'Le tournoi et ses équipes seront supprimés.'
                                            : 'Le tournoi, ses équipes et toutes ses manches seront supprimés. Les points seront recalculés.',
                                        okText: 'Supprimer',
                                        okButtonProps: { danger: true },
                                        cancelText: 'Annuler',
                                        onOk: async () => {
                                            try {
                                                await deleteTournament(data.id).unwrap();
                                                message.success('Tournoi supprimé.');
                                                navigate('/tournaments');
                                            } catch (error) {
                                                message.error(getErrorMessage(error));
                                            }
                                        },
                                    })
                                }
                            >
                                Supprimer
                            </Button>
                        </div>
                    )}
                </div>
            </header>

            {draft ? (
                <section aria-labelledby="teams-title">
                    <SectionHeading
                        index="01"
                        kicker={`${'random' === data.teamFormation ? board.participants.length : board.teams.length} inscrit(s)`}
                        title={'random' === data.teamFormation ? 'Participants' : 'Équipes'}
                        id="teams-title"
                    />
                    <TeamsEditor
                        tournament={data}
                        bracket={board}
                        editable={Boolean(session?.isAdmin)}
                    />
                </section>
            ) : (
                <>
                    {groups && (
                        <section aria-labelledby="groups-title" className="min-w-0">
                            <SectionHeading
                                index="01"
                                kicker={`${board.groups.length} poules · ${data.qualifiersPerGroup ?? 0} qualifié(s) par poule`}
                                title="Poules"
                                id="groups-title"
                            />
                            <div className="grid gap-10 laptop:grid-cols-2">
                                {board.groups.map((group) => (
                                    <article
                                        key={group.number}
                                        aria-labelledby={`group-${group.number}`}
                                        className="flex min-w-0 flex-col gap-3"
                                    >
                                        <header className="flex items-center justify-between gap-3">
                                            <h3
                                                id={`group-${group.number}`}
                                                className="font-display text-2xl font-bold uppercase"
                                            >
                                                Poule {groupName(group.number)}
                                            </h3>
                                            <Badge tone={group.complete ? 'accent' : 'neutral'}>
                                                {group.complete ? 'Terminée' : 'En cours'}
                                            </Badge>
                                        </header>
                                        <StandingsTable
                                            rows={group.standings}
                                            teams={teams}
                                            finished={false}
                                            qualifiers={group.qualifiers}
                                        />
                                        <ul className="grid gap-2 tablet:grid-cols-2">
                                            {board.matches
                                                .filter(
                                                    (match) =>
                                                        'group' === match.stage &&
                                                        group.number === match.group
                                                )
                                                .map((match) => (
                                                    <li key={match.id}>{card(match)}</li>
                                                ))}
                                        </ul>
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}
                    <section aria-labelledby="board-title" className="min-w-0">
                        <SectionHeading
                            index={groups ? '02' : '01'}
                            kicker={
                                league
                                    ? 'Championnat'
                                    : groups
                                      ? 'Croisement des poules'
                                      : double
                                        ? 'Double élimination'
                                        : 'Élimination directe'
                            }
                            title={
                                league
                                    ? 'Classement'
                                    : groups
                                      ? 'Phase finale'
                                      : double
                                        ? 'Tableau principal'
                                        : 'Tableau'
                            }
                            id="board-title"
                        />
                        {league ? (
                            <div className="flex flex-col gap-8">
                                <StandingsTable
                                    rows={board.standings}
                                    teams={teams}
                                    finished={'finished' === data.status}
                                />
                                <div className="flex flex-col gap-6">
                                    {byRound(board.matches).map((round) => (
                                        <div key={round[0].round} className="flex flex-col gap-3">
                                            <h3 className="kicker text-secondary">
                                                Journée {round[0].round}
                                            </h3>
                                            <ul className="grid gap-3 tablet:grid-cols-2 desktop:grid-cols-3">
                                                {round.map((match) => (
                                                    <li key={match.id}>
                                                        <EncounterCard
                                                            match={match}
                                                            teams={teams}
                                                            bestOf={data.bestOf}
                                                            canPlay={canPlay(match)}
                                                            canReset={canReset(match)}
                                                            onPlay={setPlaying}
                                                            onReset={onReset}
                                                        />
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <BracketView
                                matches={board.matches}
                                teams={teams}
                                bestOf={data.bestOf}
                                canPlay={canPlay}
                                canReset={canReset}
                                onPlay={setPlaying}
                                onReset={onReset}
                                roundName={double ? (round) => `Tour ${round}` : undefined}
                            />
                        )}
                    </section>
                    {double && (
                        <section aria-labelledby="losers-title" className="min-w-0">
                            <SectionHeading
                                index="02"
                                kicker="Une défaite, une seconde chance"
                                title="Tableau des perdants"
                                id="losers-title"
                            />
                            <BracketView
                                matches={board.matches}
                                teams={teams}
                                bestOf={data.bestOf}
                                canPlay={canPlay}
                                canReset={canReset}
                                onPlay={setPlaying}
                                onReset={onReset}
                                stage="losers"
                                label="Tableau des perdants"
                                roundName={(round) =>
                                    round === losersRounds ? 'Finale des perdants' : `Tour ${round}`
                                }
                            />
                        </section>
                    )}
                    {double && grandFinal && (
                        <section aria-labelledby="grand-final-title" className="min-w-0">
                            <SectionHeading
                                index="03"
                                kicker="Vainqueur du tableau principal contre vainqueur des perdants"
                                title="Grande finale"
                                id="grand-final-title"
                            />
                            <div className="max-w-md">{card(grandFinal)}</div>
                        </section>
                    )}
                </>
            )}

            {!draft && (
                <section aria-labelledby="games-title">
                    <SectionHeading
                        index={groups ? '03' : double ? '04' : '02'}
                        kicker="Historique"
                        title="Manches jouées"
                        id="games-title"
                    />
                    <MatchList
                        query={games}
                        showMode={false}
                        className="desktop:grid desktop:grid-cols-2"
                        emptyText="Aucune manche jouée pour l’instant."
                    />
                </section>
            )}

            <GameDialog
                tournamentId={data.id}
                match={playing}
                teams={teams}
                onClose={() => setPlaying(null)}
            />
        </div>
    );
}
