import { Plus, RotateCcw } from 'lucide-react';
import type { BracketMatch, BracketTeam, MatchSide } from '../../types/api';
import { sourceLabel } from '../../utils/tournament';
import { cn } from '../../utils/cn';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

const STATUS: Record<BracketMatch['status'], string> = {
    pending: 'En attente',
    ready: 'À jouer',
    played: 'Terminée',
    bye: 'Exempt',
};

interface EncounterCardProps {
    match: BracketMatch;
    teams: Map<string, BracketTeam>;
    bestOf: number;
    canPlay?: boolean;
    canReset?: boolean;
    onPlay?: (match: BracketMatch) => void;
    onReset?: (match: BracketMatch) => void;
    className?: string;
}

function TeamLine({
    team,
    wins,
    won,
    decided,
    showWins,
    placeholder,
}: {
    team?: BracketTeam;
    placeholder?: string;
    wins: number;
    won: boolean;
    decided: boolean;
    showWins: boolean;
}) {
    return (
        <div
            className={cn(
                'relative flex min-h-12 items-center gap-3 px-3 py-2',
                won && 'bg-lime-muted/40',
                decided && !won && 'opacity-55'
            )}
        >
            {won && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-lime" />}
            {team ? (
                <>
                    <span aria-hidden className="flex -space-x-2">
                        {team.players.map((player) => (
                            <Avatar
                                key={player.id}
                                filePath={player.avatar?.filePath}
                                name={player.nickname}
                                size={26}
                                decorative
                            />
                        ))}
                    </span>
                    <span
                        className={cn(
                            'min-w-0 flex-1 truncate font-display text-sm font-semibold',
                            won && 'text-lime'
                        )}
                    >
                        {team.name}
                        {team.seed && (
                            <span className="ml-1.5 numeral text-xs font-medium text-muted">
                                #{team.seed}
                            </span>
                        )}
                    </span>
                </>
            ) : (
                <span className="flex-1 truncate text-sm text-muted italic">
                    {placeholder ?? 'À déterminer'}
                </span>
            )}
            {showWins && (
                <span className={cn('numeral text-xl', won ? 'text-lime' : 'text-secondary')}>
                    {wins}
                </span>
            )}
        </div>
    );
}

export default function EncounterCard({
    match,
    teams,
    bestOf,
    canPlay,
    canReset,
    onPlay,
    onReset,
    className,
}: EncounterCardProps) {
    const teamA = match.teamA ? teams.get(match.teamA) : undefined;
    const teamB = match.teamB ? teams.get(match.teamB) : undefined;
    const decided = null !== match.winner;
    const bye = 'bye' === match.status;
    const side = (id: string | null): MatchSide | null =>
        null === id ? null : id === match.teamA ? 'a' : 'b';
    const winnerSide = side(match.winner);
    const placeholderA = sourceLabel(match.sources.a);
    const placeholderB = sourceLabel(match.sources.b);
    const summary = `${teamA?.name ?? placeholderA ?? 'À déterminer'} contre ${teamB?.name ?? (bye ? 'personne' : (placeholderB ?? 'à déterminer'))}`;

    return (
        <article
            aria-label={summary}
            className={cn(
                'relative overflow-hidden rounded-sm border bg-graphite',
                'ready' === match.status ? 'border-lime/40' : 'border-line',
                className
            )}
        >
            <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
                <span
                    className={cn('kicker', 'ready' === match.status ? 'text-lime' : 'text-muted')}
                >
                    {STATUS[match.status]}
                </span>
                {bestOf > 1 && !bye && (
                    <span className="kicker text-muted">Meilleur des {bestOf}</span>
                )}
            </header>
            <TeamLine
                team={teamA}
                placeholder={placeholderA}
                wins={match.wins.a}
                won={'a' === winnerSide}
                decided={decided && !bye}
                showWins={!bye}
            />
            {!bye && (
                <TeamLine
                    team={teamB}
                    placeholder={placeholderB}
                    wins={match.wins.b}
                    won={'b' === winnerSide}
                    decided={decided}
                    showWins
                />
            )}
            {match.games.length > 1 && (
                <p className="border-t border-line px-3 py-1.5 text-xs text-muted">
                    {match.games
                        .map((game) =>
                            'a' === game.winner
                                ? `${game.scoreWinners}-${game.scoreLosers}`
                                : `${game.scoreLosers}-${game.scoreWinners}`
                        )
                        .join(' · ')}
                </p>
            )}
            {1 === match.games.length && (
                <p className="sr-only">
                    Score {match.games[0].scoreWinners} à {match.games[0].scoreLosers}
                </p>
            )}
            {(canPlay || canReset) && (
                <footer className="flex gap-1 border-t border-line p-1.5">
                    {canPlay && (
                        <Button
                            variant="primary"
                            icon={<Plus className="size-4" aria-hidden />}
                            onClick={() => onPlay?.(match)}
                            className="flex-1 text-xs"
                        >
                            {match.games.length ? 'Manche suivante' : 'Saisir le résultat'}
                        </Button>
                    )}
                    {canReset && (
                        <Button
                            variant="tertiary"
                            icon={<RotateCcw className="size-4" aria-hidden />}
                            onClick={() => onReset?.(match)}
                            aria-label={`Annuler la rencontre ${summary}`}
                            className="text-xs"
                        >
                            Annuler
                        </Button>
                    )}
                </footer>
            )}
        </article>
    );
}
