import { ArrowRight, KeyRound, Plus, Swords, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGetLeaderboardQuery, useGetModesQuery } from '../api/modesApi';
import { useGetRanksQuery } from '../api/ranksApi';
import { useGetMatchesQuery } from '../api/matchesApi';
import { useGetPlayersQuery } from '../api/playersApi';
import { useGetTournamentsQuery } from '../api/tournamentsApi';
import FieldIllustration from '../components/illustrations/FieldIllustration';
import MatchList from '../components/match/MatchList';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import FitText from '../components/ui/FitText';
import RankBadge, { TierTicks } from '../components/ui/RankBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { Skeleton, SkeletonList } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { sortRanks } from '../hooks/useRankTiers';
import { useSession } from '../store';
import type { GameMatchMode } from '../types/api';
import { cn } from '../utils/cn';
import { formatPoints, nicknameOf } from '../utils/format';

function Hero() {
    const session = useSession();
    const modes = useGetModesQuery();
    const matches = useGetMatchesQuery({ itemsPerPage: 5 });
    const players = useGetPlayersQuery();
    const firstMode = modes.data?.member[0];
    const activePlayers = players.data?.member.filter((player) => !player.archived).length;

    return (
        <section
            aria-labelledby="hero-title"
            className="grain relative -mx-4 -mt-6 overflow-hidden border-b border-line px-4 pt-8 pb-8 tablet:-mx-8 tablet:-mt-8 tablet:px-8 tablet:pt-12 tablet:pb-12 laptop:mx-0 laptop:mt-0 laptop:rounded-md laptop:border laptop:px-12 laptop:py-14"
        >
            <div
                aria-hidden
                className="halftone-lime absolute inset-y-0 right-0 w-2/3 opacity-25"
            />
            <div className="relative z-10 flex flex-col gap-8">
                <div>
                    <p className="kicker flex items-center gap-2 text-lime">
                        <span aria-hidden className="h-px w-6 bg-lime" />
                        Babyfoot · Classements
                    </p>
                    <h1 id="hero-title" className="mt-4 text-hero uppercase">
                        <span className="block">Play hard.</span>
                        <span className="block text-lime">Climb higher.</span>
                    </h1>
                    <p className="mt-5 max-w-md text-secondary">
                        Chaque match compte : les scores, les classements par mode et les rangs de
                        vos joueurs, au même endroit.
                    </p>
                </div>

                <dl className="grid max-w-xl grid-cols-[auto_1fr] items-end gap-x-6 gap-y-4 border-t border-line pt-6">
                    <div className="row-span-2 flex flex-col">
                        <dt className="kicker order-2 text-muted">Matchs joués</dt>
                        <dd className="numeral order-1 text-mega text-ink">
                            {matches.isLoading ? (
                                <Skeleton className="h-20 w-28" />
                            ) : (
                                (matches.data?.totalItems ?? 0)
                            )}
                        </dd>
                    </div>
                    <div className="flex gap-6">
                        <div className="flex flex-col">
                            <dt className="kicker order-2 text-muted">Joueurs</dt>
                            <dd className="numeral order-1 text-3xl">{activePlayers ?? '–'}</dd>
                        </div>
                        <div className="flex flex-col">
                            <dt className="kicker order-2 text-muted">Modes</dt>
                            <dd className="numeral order-1 text-3xl">
                                {modes.data?.totalItems ?? '–'}
                            </dd>
                        </div>
                    </div>
                </dl>

                <div className="flex flex-col gap-3 tablet:flex-row">
                    {session?.isMember ? (
                        <Button
                            to="/matches/new"
                            variant="primary"
                            size="lg"
                            icon={<Plus className="size-5" aria-hidden />}
                        >
                            Saisir un match
                        </Button>
                    ) : (
                        <Button
                            to="/login"
                            variant="primary"
                            size="lg"
                            icon={<KeyRound className="size-5" aria-hidden />}
                        >
                            Entrer le code d’accès
                        </Button>
                    )}
                    {firstMode && (
                        <Button
                            to={`/modes/${firstMode.id}`}
                            size="lg"
                            iconAfter={<ArrowRight className="size-4" aria-hidden />}
                        >
                            Voir le classement
                        </Button>
                    )}
                </div>
            </div>
            <FieldIllustration className="pointer-events-none relative -mr-24 -mb-24 ml-auto mt-4 w-[115%] max-w-none -rotate-6 opacity-40 tablet:absolute tablet:-right-10 tablet:-bottom-10 tablet:m-0 tablet:w-[62%] tablet:opacity-50 laptop:w-[55%] desktop:w-[52%]" />
        </section>
    );
}

function ModeLeader({ mode }: { mode: GameMatchMode }) {
    const leaderboard = useGetLeaderboardQuery(mode.id);
    const leader = leaderboard.data?.[0];
    return (
        <li className="group relative grid min-h-40 grid-cols-[5.5rem_minmax(0,1fr)] overflow-hidden rounded-sm border border-line bg-graphite transition-colors duration-(--duration-ui) hover:border-lime/60 tablet:grid-cols-[7rem_minmax(0,1fr)]">
            <div className="stripes relative flex items-center justify-center border-r border-line bg-elevated px-2">
                <FitText
                    text={mode.name}
                    minSize={0.625}
                    className="numeral w-full text-center text-4xl leading-none uppercase tablet:text-5xl"
                />
            </div>
            <div className="flex min-w-0 flex-col gap-3 p-4 tablet:p-5">
                <div className="flex items-start justify-between gap-3">
                    <p className="kicker flex items-center gap-2 text-muted">
                        <Trophy className="size-3.5 text-lime" aria-hidden />
                        En tête
                    </p>
                    {leader && (
                        <p className="-mt-1 text-right">
                            <span className="numeral text-3xl leading-none text-lime">
                                {formatPoints(leader.points.currentPoints)}
                            </span>
                            <span className="kicker ml-1 text-muted">pts</span>
                        </p>
                    )}
                </div>
                {leaderboard.isLoading ? (
                    <Skeleton className="h-12 w-full" />
                ) : leaderboard.error ? (
                    <ErrorState error={leaderboard.error} />
                ) : leader ? (
                    <div className="flex items-center gap-3">
                        <Avatar
                            filePath={leader.player.avatar?.filePath}
                            name={nicknameOf(leader.player)}
                            size={48}
                            highlight
                            decorative
                        />
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-xl leading-tight font-bold">
                                {nicknameOf(leader.player)}
                            </p>
                            {leader.rank && <RankBadge rank={leader.rank} />}
                        </div>
                    </div>
                ) : (
                    <p className="text-sm text-secondary">Aucun match joué dans ce mode.</p>
                )}
                <Link
                    to={`/modes/${mode.id}`}
                    className="stretched-link mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-colors group-hover:text-lime"
                >
                    Classement {mode.name}
                    <ArrowRight
                        className="size-4 transition-transform duration-(--duration-ui) group-hover:translate-x-0.5"
                        aria-hidden
                    />
                </Link>
            </div>
        </li>
    );
}

function RankLadder() {
    const ranks = useGetRanksQuery();
    const sorted = sortRanks(ranks.data?.member).reverse();

    if (ranks.isLoading) {
        return <SkeletonList rows={5} />;
    }
    if (ranks.error) {
        return <ErrorState error={ranks.error} onRetry={ranks.refetch} />;
    }
    if (!sorted.length) {
        return <EmptyState title="Aucun rang" text="Les rangs n’ont pas encore été configurés." />;
    }

    return (
        <ol className="flex flex-col border-l border-line">
            {sorted.map((rank, index) => {
                const tier = sorted.length - 1 - index;
                return (
                    <li
                        key={rank.id}
                        className="relative flex min-h-12 items-center gap-3 py-2 pl-4"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                'absolute top-1/2 -left-px h-6 w-0.5 -translate-y-1/2',
                                0 === index ? 'bg-lime' : 'bg-transparent'
                            )}
                        />
                        <TierTicks index={tier} total={sorted.length} className="w-14 shrink-0" />
                        <RankBadge
                            rank={rank}
                            showTier={false}
                            className="min-w-0 flex-1 text-sm text-ink"
                        />
                        <span className="shrink-0 text-xs text-muted tabular-nums">
                            {formatPoints(rank.minPoints)} – {formatPoints(rank.maxPoints)}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

function LiveTournaments() {
    const { data } = useGetTournamentsQuery();
    const live = (data?.member ?? []).filter((tournament) => 'in_progress' === tournament.status);
    if (!live.length) {
        return null;
    }

    return (
        <section aria-label="Tournois en cours" className="-mt-6 flex flex-col gap-2 laptop:-mt-10">
            {live.map((tournament) => (
                <Link
                    key={tournament.id}
                    to={`/tournaments/${tournament.id}`}
                    className="group relative flex min-h-16 items-center gap-4 overflow-hidden rounded-sm border border-lime/50 bg-lime-muted/30 px-4 py-3 transition-colors duration-(--duration-ui) hover:bg-lime-muted/60"
                >
                    <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-lime" />
                    <Swords className="size-6 shrink-0 text-lime" aria-hidden />
                    <span className="min-w-0 flex-1">
                        <span className="kicker block text-lime">Tournoi en cours</span>
                        <span className="block truncate font-display text-lg font-bold uppercase">
                            {tournament.name}
                        </span>
                    </span>
                    <span className="kicker hidden items-center gap-2 text-ink tablet:flex">
                        Voir le tableau
                        <ArrowRight className="size-4" aria-hidden />
                    </span>
                    <ArrowRight className="size-5 text-lime tablet:hidden" aria-hidden />
                </Link>
            ))}
        </section>
    );
}

export default function HomePage() {
    const modes = useGetModesQuery();
    const matches = useGetMatchesQuery({ itemsPerPage: 5 });

    return (
        <div className="flex flex-col gap-14 laptop:gap-20">
            <Hero />
            <LiveTournaments />

            <section aria-labelledby="leaders-title">
                <SectionHeading index="01" kicker="Par mode" title="Leaders" id="leaders-title" />
                {modes.isLoading ? (
                    <div className="grid gap-3 tablet:grid-cols-2">
                        <Skeleton className="h-40" />
                        <Skeleton className="h-40" />
                    </div>
                ) : modes.error ? (
                    <ErrorState error={modes.error} onRetry={modes.refetch} />
                ) : modes.data?.member.length ? (
                    <ul className="grid gap-3 tablet:grid-cols-2">
                        {modes.data.member.map((mode) => (
                            <ModeLeader key={mode.id} mode={mode} />
                        ))}
                    </ul>
                ) : (
                    <EmptyState
                        title="Aucun mode de jeu"
                        text="Un administrateur doit créer un mode."
                    />
                )}
            </section>

            <div className="grid gap-14 laptop:grid-cols-[minmax(0,1fr)_22rem] laptop:gap-12">
                <section aria-labelledby="matches-title">
                    <SectionHeading
                        index="02"
                        kicker="Résultats"
                        title="Derniers matchs"
                        id="matches-title"
                    />
                    <MatchList query={matches} />
                </section>
                <section aria-labelledby="ranks-title">
                    <SectionHeading
                        index="03"
                        kicker="Progression"
                        title="Échelle des rangs"
                        id="ranks-title"
                    />
                    <RankLadder />
                </section>
            </div>
        </div>
    );
}
