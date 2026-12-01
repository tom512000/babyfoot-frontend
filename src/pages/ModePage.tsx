import { ArrowLeft, Trophy } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useGetLeaderboardQuery, useGetModeQuery, useGetModesQuery } from '../api/modesApi';
import { useGetMatchesQuery } from '../api/matchesApi';
import { isNotFound } from '../api/errors';
import ImageUploader from '../components/ImageUploader';
import Podium from '../components/leaderboard/Podium';
import StandingsList from '../components/leaderboard/StandingsList';
import MatchList from '../components/match/MatchList';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import FitText from '../components/ui/FitText';
import SectionHeading from '../components/ui/SectionHeading';
import { PageSkeleton, SkeletonList } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { useSession } from '../store';
import { cn } from '../utils/cn';
import { formatDelta } from '../utils/format';

function ModeSwitcher({ currentId }: { currentId: string }) {
    const { data } = useGetModesQuery();
    if (!data || data.member.length < 2) {
        return null;
    }

    return (
        <nav
            aria-label="Modes de jeu"
            className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 tablet:mx-0 tablet:px-0"
        >
            {data.member.map((mode) => {
                const active = mode.id === currentId;
                return (
                    <Link
                        key={mode.id}
                        to={`/modes/${mode.id}`}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                            'inline-flex h-11 shrink-0 items-center rounded-sm border px-5 font-display text-sm font-semibold tracking-[0.06em] uppercase transition-colors duration-(--duration-ui)',
                            active
                                ? 'border-lime bg-lime text-on-accent'
                                : 'border-line-strong text-secondary hover:border-secondary hover:text-ink'
                        )}
                    >
                        {mode.name}
                    </Link>
                );
            })}
        </nav>
    );
}

export default function ModePage() {
    const { id = '' } = useParams<{ id: string }>();
    const session = useSession();
    const mode = useGetModeQuery(id);
    const leaderboard = useGetLeaderboardQuery(id);
    const matches = useGetMatchesQuery({ mode: id, itemsPerPage: 5 });

    if (mode.isLoading) {
        return <PageSkeleton />;
    }
    if (!mode.data) {
        return (
            <div className="flex flex-col items-start gap-4">
                <ErrorState
                    error={
                        mode.error && !isNotFound(mode.error)
                            ? mode.error
                            : { status: 404, data: { detail: 'Mode introuvable.' } }
                    }
                    className="self-stretch"
                />
                <Button to="/" icon={<ArrowLeft className="size-4" aria-hidden />}>
                    Retour à l’accueil
                </Button>
            </div>
        );
    }

    const { data } = mode;
    const rows = leaderboard.data ?? [];

    return (
        <div className="flex flex-col gap-10 tablet:gap-14">
            <ModeSwitcher currentId={data.id} />

            <header className="relative flex flex-col gap-8">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                        <p className="kicker flex items-center gap-2 text-lime">
                            <Trophy className="size-3.5" aria-hidden />
                            Classement
                        </p>
                        <FitText
                            as="h1"
                            text={data.name}
                            className={cn(
                                'mt-3 uppercase',
                                data.name.length <= 6 ? 'text-mega' : 'text-hero'
                            )}
                        />
                        {data.description && (
                            <p className="mt-4 max-w-(--reading-max) text-secondary">
                                {data.description}
                            </p>
                        )}
                    </div>
                    {data.image?.filePath && (
                        <Avatar
                            filePath={data.image.filePath}
                            name={data.name}
                            size={80}
                            shape="square"
                            decorative
                            className="cut-corner"
                        />
                    )}
                </div>

                <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
                    <div className="flex flex-col gap-1 py-4 pr-3">
                        <dt className="kicker order-2 text-muted">Par équipe</dt>
                        <dd className="numeral order-1 text-3xl tablet:text-4xl">
                            {data.teamPlayerNumber}
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1 px-3 py-4 tablet:px-5">
                        <dt className="kicker order-2 text-muted">Victoire</dt>
                        <dd className="numeral order-1 text-3xl text-lime tablet:text-4xl">
                            {formatDelta(data.winPoints)}
                        </dd>
                    </div>
                    <div className="flex flex-col gap-1 py-4 pl-3 tablet:pl-5">
                        <dt className="kicker order-2 text-muted">Défaite</dt>
                        <dd className="numeral order-1 text-3xl text-danger tablet:text-4xl">
                            {formatDelta(data.losePoints)}
                        </dd>
                    </div>
                </dl>
                <div className="-mt-4 flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
                    <p className="text-sm text-muted">
                        {data.totalPlayerNumber} joueurs par match. Points attribués à chaque membre
                        de l’équipe, jamais sous 0.
                    </p>
                    {session?.isAdmin && (
                        <ImageUploader target="mode" id={data.id} label="Image du mode" />
                    )}
                </div>
            </header>

            <div className="flex flex-col gap-12 tablet:gap-14">
                <section aria-labelledby="standings-title">
                    <SectionHeading
                        index="01"
                        kicker={`${rows.length} joueur${rows.length > 1 ? 's' : ''} classé${rows.length > 1 ? 's' : ''}`}
                        title="Classement"
                        id="standings-title"
                    />
                    {leaderboard.isLoading ? (
                        <SkeletonList rows={6} />
                    ) : leaderboard.error ? (
                        <ErrorState error={leaderboard.error} onRetry={leaderboard.refetch} />
                    ) : rows.length ? (
                        <div className="flex flex-col gap-8">
                            <Podium rows={rows} />
                            <StandingsList rows={rows} from={Math.min(3, rows.length)} />
                        </div>
                    ) : (
                        <EmptyState
                            icon={<Trophy />}
                            title="Classement vide"
                            text="Aucun match joué dans ce mode."
                            action={
                                session?.isMember && (
                                    <Button to="/matches/new" variant="primary">
                                        Saisir un match
                                    </Button>
                                )
                            }
                        />
                    )}
                </section>

                <section aria-labelledby="mode-matches-title">
                    <SectionHeading
                        index="02"
                        kicker={data.name}
                        title="Derniers matchs"
                        id="mode-matches-title"
                    />
                    <MatchList
                        query={matches}
                        showMode={false}
                        className="desktop:grid desktop:grid-cols-2"
                        emptyText="Aucun match joué dans ce mode."
                    />
                </section>
            </div>
        </div>
    );
}
