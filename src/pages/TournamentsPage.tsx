import { Crown, Plus, Swords } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGetTournamentsQuery } from '../api/tournamentsApi';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import SectionHeading from '../components/ui/SectionHeading';
import { SkeletonList } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/States';
import { useSession } from '../store';
import type { Tournament, TournamentStatus } from '../types/api';
import { cn } from '../utils/cn';
import { formatDate } from '../utils/format';
import { STATUS_LABELS, bestOfLabel, formatLabel } from '../utils/tournament';

const GROUPS: Array<{ status: TournamentStatus; title: string; kicker: string }> = [
    { status: 'in_progress', title: 'En cours', kicker: 'Sur le terrain' },
    { status: 'draft', title: 'À venir', kicker: 'En préparation' },
    { status: 'finished', title: 'Terminés', kicker: 'Palmarès' },
];

function TournamentRow({ tournament }: { tournament: Tournament }) {
    const live = 'in_progress' === tournament.status;

    return (
        <li
            className={cn(
                'group relative flex flex-col gap-3 rounded-sm border bg-graphite p-4 transition-colors duration-(--duration-ui) hover:bg-hover tablet:flex-row tablet:items-center tablet:gap-5 tablet:p-5',
                live ? 'border-lime/40' : 'border-line'
            )}
        >
            {live && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-lime" />}
            <div className="min-w-0 flex-1">
                <Link
                    to={`/tournaments/${tournament.id}`}
                    className="stretched-link block truncate font-display text-xl font-bold uppercase"
                >
                    {tournament.name}
                </Link>
                <p className="mt-1 truncate text-sm text-secondary">
                    {formatLabel(tournament.format)} · {tournament.mode.name} ·{' '}
                    {bestOfLabel(tournament.bestOf)}
                    {!tournament.countsForRanking && ' · Amical'}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 tablet:justify-end">
                {tournament.winner && (
                    <Badge tone="accent" icon={<Crown className="size-3.5" aria-hidden />}>
                        {tournament.winner.name}
                    </Badge>
                )}
                <Badge tone={live ? 'solid' : 'neutral'}>{STATUS_LABELS[tournament.status]}</Badge>
                <span className="kicker text-muted">
                    {tournament.teamCount} équipe{tournament.teamCount > 1 ? 's' : ''} ·{' '}
                    {formatDate(tournament.startedDate ?? tournament.createdDate)}
                </span>
            </div>
        </li>
    );
}

export default function TournamentsPage() {
    const session = useSession();
    const tournaments = useGetTournamentsQuery();
    const list = tournaments.data?.member ?? [];

    return (
        <div className="flex flex-col gap-10 tablet:gap-14">
            <header className="flex flex-col gap-6 tablet:flex-row tablet:items-end tablet:justify-between">
                <div>
                    <p className="kicker flex items-center gap-2 text-lime">
                        <Swords className="size-3.5" aria-hidden />
                        Compétition
                    </p>
                    <h1 className="mt-3 text-hero uppercase">Tournois</h1>
                </div>
                {session?.isAdmin && (
                    <Button
                        to="/tournaments/new"
                        variant="primary"
                        size="lg"
                        icon={<Plus className="size-5" aria-hidden />}
                    >
                        Nouveau tournoi
                    </Button>
                )}
            </header>

            {tournaments.isLoading ? (
                <SkeletonList rows={4} />
            ) : tournaments.error ? (
                <ErrorState error={tournaments.error} onRetry={tournaments.refetch} />
            ) : list.length ? (
                GROUPS.map((group, index) => {
                    const items = list.filter((tournament) => tournament.status === group.status);
                    return items.length ? (
                        <section key={group.status} aria-labelledby={`group-${group.status}`}>
                            <SectionHeading
                                index={String(index + 1).padStart(2, '0')}
                                kicker={group.kicker}
                                title={group.title}
                                id={`group-${group.status}`}
                            />
                            <ul className="flex flex-col gap-2">
                                {items.map((tournament) => (
                                    <TournamentRow key={tournament.id} tournament={tournament} />
                                ))}
                            </ul>
                        </section>
                    ) : null;
                })
            ) : (
                <EmptyState
                    icon={<Swords />}
                    title="Aucun tournoi"
                    text={
                        session?.isAdmin
                            ? 'Créez le premier tournoi pour lancer la compétition.'
                            : 'Aucun tournoi n’a encore été organisé.'
                    }
                    action={
                        session?.isAdmin && (
                            <Button to="/tournaments/new" variant="primary">
                                Créer un tournoi
                            </Button>
                        )
                    }
                />
            )}
        </div>
    );
}
