import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { GameMatch, PlayerSummary } from '../../types/api';
import { cn } from '../../utils/cn';
import { formatDateTime } from '../../utils/format';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';

interface TeamProps {
    players: PlayerSummary[];
    won: boolean;
    align: 'start' | 'end';
}

function Team({ players, won, align }: TeamProps) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-col gap-2',
                align === 'end' ? 'items-end' : 'items-start'
            )}
        >
            <div
                className={cn(
                    'flex -space-x-2',
                    align === 'end' && 'flex-row-reverse space-x-reverse'
                )}
            >
                {players.map((player) => (
                    <Avatar
                        key={player.id}
                        filePath={player.avatar?.filePath}
                        name={player.nickname}
                        size={36}
                        decorative
                        className="ring-2 ring-graphite"
                    />
                ))}
            </div>
            <ul
                className={cn(
                    'flex max-w-full min-w-0 flex-col',
                    align === 'end' && 'items-end text-right'
                )}
            >
                {players.map((player) => (
                    <li key={player.id} className="max-w-full truncate">
                        <Link
                            to={`/players/${player.id}`}
                            className={cn(
                                'relative z-10 text-sm font-semibold hover:underline',
                                won ? 'text-ink' : 'text-secondary'
                            )}
                        >
                            {player.nickname}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

interface ScoreboardProps {
    match: GameMatch;
    playerId?: string;
    showMode?: boolean;
    className?: string;
    style?: CSSProperties;
}

export default function Scoreboard({
    match,
    playerId,
    showMode = true,
    className,
    style,
}: ScoreboardProps) {
    const names = (players: PlayerSummary[]) =>
        players.map((player) => player.nickname).join(' et ');
    const outcome = playerId
        ? match.winners.some((player) => player.id === playerId)
            ? 'win'
            : 'loss'
        : null;

    return (
        <article
            style={style}
            className={cn(
                'relative overflow-hidden rounded-sm border border-line bg-graphite transition-colors duration-(--duration-ui) hover:border-line-strong',
                className
            )}
        >
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-lime" />
            <p className="sr-only">
                {`Victoire de ${names(match.winners)} contre ${names(match.losers)}, ${match.scoreWinners} à ${match.scoreLosers}.`}
            </p>
            <header className="flex items-center justify-between gap-3 px-4 pt-3 pl-5">
                <div className="flex min-w-0 items-center gap-2">
                    {outcome && (
                        <Badge tone={outcome === 'win' ? 'success' : 'danger'}>
                            {outcome === 'win' ? 'Victoire' : 'Défaite'}
                        </Badge>
                    )}
                    {showMode && (
                        <span className="kicker truncate text-secondary">{match.mode.name}</span>
                    )}
                </div>
                <time dateTime={match.playedDate} className="shrink-0 text-xs text-muted">
                    {formatDateTime(match.playedDate)}
                </time>
            </header>
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 pt-3 pb-4 pl-5">
                <Team players={match.winners} won align="start" />
                <div
                    aria-hidden
                    className="numeral flex items-baseline gap-1.5 text-4xl leading-none tablet:text-5xl"
                >
                    <span className="text-ink">{match.scoreWinners}</span>
                    <span className="text-2xl text-line-strong">:</span>
                    <span className="text-muted">{match.scoreLosers}</span>
                </div>
                <Team players={match.losers} won={false} align="end" />
            </div>
        </article>
    );
}
