import { ArrowLeft, BarChart3, UserRound } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useGetPlayerQuery } from '../api/playersApi';
import { useGetMatchesQuery } from '../api/matchesApi';
import { isNotFound } from '../api/errors';
import ImageUploader from '../components/ImageUploader';
import MatchList from '../components/match/MatchList';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { RangeMeter, RatioBar } from '../components/ui/Meter';
import RankBadge from '../components/ui/RankBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { PageSkeleton } from '../components/ui/Skeleton';
import Stat from '../components/ui/Stat';
import { EmptyState, ErrorState } from '../components/ui/States';
import { useSession } from '../store';
import type { PlayerStats } from '../types/api';
import { cn } from '../utils/cn';
import { formatPoints, realName, winRate } from '../utils/format';

function ModeStats({ stats }: { stats: PlayerStats }) {
    return (
        <article className="overflow-hidden rounded-sm border border-line bg-graphite">
            <header className="flex items-center justify-between gap-3 border-b border-line bg-elevated/60 px-5 py-3">
                <Link
                    to={`/modes/${stats.mode.id}`}
                    className="font-display text-xl font-bold uppercase underline-offset-4 hover:text-lime hover:underline"
                >
                    {stats.mode.name}
                </Link>
                {stats.rank && <RankBadge rank={stats.rank} className="min-w-0" />}
            </header>
            <div className="flex flex-col gap-6 p-5">
                <div className="flex items-end justify-between gap-4">
                    <Stat
                        value={formatPoints(stats.currentPoints)}
                        label="Points"
                        size="lg"
                        tone="accent"
                    />
                    <div className="flex gap-5">
                        <Stat
                            value={formatPoints(stats.maxPoints)}
                            label="Plus haut"
                            size="sm"
                            align="end"
                        />
                        <Stat
                            value={formatPoints(stats.minPoints)}
                            label="Plus bas"
                            size="sm"
                            tone="muted"
                            align="end"
                        />
                    </div>
                </div>
                <RatioBar wins={stats.wins} losses={stats.losses} />
                {stats.rank && (
                    <div className="flex flex-col gap-2">
                        <p className="kicker text-muted">Position dans le rang {stats.rank.name}</p>
                        <RangeMeter
                            value={stats.currentPoints}
                            min={stats.rank.minPoints}
                            max={stats.rank.maxPoints}
                            label={`Points dans le rang ${stats.rank.name}`}
                        />
                    </div>
                )}
            </div>
        </article>
    );
}

export default function PlayerPage() {
    const { id = '' } = useParams<{ id: string }>();
    const session = useSession();
    const player = useGetPlayerQuery(id);
    const matches = useGetMatchesQuery({ player: id, itemsPerPage: 10 });

    if (player.isLoading) {
        return <PageSkeleton />;
    }
    if (!player.data) {
        return (
            <div className="flex flex-col items-start gap-4">
                <ErrorState
                    error={
                        player.error && !isNotFound(player.error)
                            ? player.error
                            : { status: 404, data: { detail: 'Joueur introuvable.' } }
                    }
                    className="self-stretch"
                />
                <Button to="/players" icon={<ArrowLeft className="size-4" aria-hidden />}>
                    Tous les joueurs
                </Button>
            </div>
        );
    }

    const { data } = player;
    const fullName = realName(data);
    const wins = data.playerStats.reduce((total, stats) => total + stats.wins, 0);
    const losses = data.playerStats.reduce((total, stats) => total + stats.losses, 0);
    const rate = winRate(wins, losses);

    return (
        <div className="flex flex-col gap-10 tablet:gap-14">
            <Button
                to="/players"
                variant="tertiary"
                icon={<ArrowLeft className="size-4" aria-hidden />}
                className="-ml-3 self-start"
            >
                Joueurs
            </Button>

            <header className="grain relative -mx-4 -mt-6 overflow-hidden border-y border-line px-4 py-8 tablet:mx-0 tablet:rounded-md tablet:border tablet:p-10">
                <div aria-hidden className="halftone absolute inset-0" />
                <span
                    aria-hidden
                    className="numeral outline-text pointer-events-none absolute -top-8 -right-6 hidden text-[16rem] leading-none whitespace-nowrap uppercase opacity-50 tablet:block"
                >
                    {data.nickname.slice(0, 3)}
                </span>

                <div className="relative flex flex-col gap-6 tablet:flex-row tablet:items-end">
                    <Avatar
                        filePath={data.avatar?.filePath}
                        name={data.nickname}
                        size={128}
                        shape="square"
                        decorative
                        className="cut-corner ring-0"
                    />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                            <p className="kicker flex items-center gap-2 text-lime">
                                <UserRound className="size-3.5" aria-hidden />
                                Joueur
                            </p>
                            {data.archived && <Badge>Archivé</Badge>}
                        </div>
                        <h1
                            className={cn(
                                'mt-2 break-words uppercase',
                                data.nickname.length <= 10
                                    ? 'text-title tablet:text-hero'
                                    : 'text-title'
                            )}
                        >
                            {data.nickname}
                        </h1>
                        {fullName && <p className="mt-2 text-secondary">{fullName}</p>}
                    </div>
                    {session?.isMember && (
                        <ImageUploader
                            target="player"
                            id={data.id}
                            label="Changer l’avatar"
                            className="self-start tablet:self-end"
                        />
                    )}
                </div>

                <dl className="relative mt-8 grid grid-cols-3 gap-4 border-t border-line pt-5 tablet:max-w-lg">
                    <div className="flex flex-col">
                        <dt className="kicker order-2 text-muted">Matchs</dt>
                        <dd className="numeral order-1 text-3xl">{wins + losses}</dd>
                    </div>
                    <div className="flex flex-col">
                        <dt className="kicker order-2 text-muted">Victoires</dt>
                        <dd className="numeral order-1 text-3xl">{wins}</dd>
                    </div>
                    <div className="flex flex-col">
                        <dt className="kicker order-2 text-muted">Réussite</dt>
                        <dd className="numeral order-1 text-3xl text-lime">
                            {null === rate ? '–' : `${rate}%`}
                        </dd>
                    </div>
                </dl>
            </header>

            <section aria-labelledby="stats-title">
                <SectionHeading
                    index="01"
                    kicker="Par mode"
                    title="Statistiques"
                    id="stats-title"
                />
                {data.playerStats.length ? (
                    <div className="grid gap-3 tablet:grid-cols-2">
                        {data.playerStats.map((stats) => (
                            <ModeStats key={stats.id} stats={stats} />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={<BarChart3 />}
                        title="Pas encore de statistiques"
                        text="Ce joueur n’a joué aucun match."
                    />
                )}
            </section>

            <section aria-labelledby="history-title">
                <SectionHeading
                    index="02"
                    kicker="Historique"
                    title="Derniers matchs"
                    id="history-title"
                />
                <MatchList
                    query={matches}
                    playerId={data.id}
                    className="desktop:grid desktop:grid-cols-2"
                    emptyText="Ce joueur n’a joué aucun match."
                />
            </section>
        </div>
    );
}
