import { Link } from 'react-router-dom';
import type { LeaderboardRow } from '../../types/api';
import { cn } from '../../utils/cn';
import { formatPoints, nicknameOf } from '../../utils/format';
import Avatar from '../ui/Avatar';

const placement = {
    1: {
        order: 'col-start-2 row-start-1',
        step: 'h-28 tablet:h-36 bg-lime text-on-accent',
        avatar: 72,
    },
    2: {
        order: 'col-start-1 row-start-1',
        step: 'h-20 tablet:h-26 bg-elevated text-ink',
        avatar: 56,
    },
    3: {
        order: 'col-start-3 row-start-1',
        step: 'h-14 tablet:h-18 bg-elevated text-ink',
        avatar: 56,
    },
} as const;

export default function Podium({ rows }: { rows: LeaderboardRow[] }) {
    const podium = rows.slice(0, 3);
    if (!podium.length) {
        return null;
    }

    return (
        <ol
            aria-label="Podium"
            className="mx-auto grid w-full max-w-3xl grid-cols-3 items-end gap-2 tablet:gap-4"
        >
            {podium.map((row, index) => {
                const style = placement[(index + 1) as 1 | 2 | 3];
                const name = nicknameOf(row.player);
                const leader = 0 === index;

                return (
                    <li
                        key={row.player.id}
                        className={cn(
                            'relative flex min-w-0 flex-col items-center animate-rise',
                            style.order
                        )}
                        style={{ animationDelay: `${(2 - index) * 60}ms` }}
                    >
                        <Avatar
                            filePath={row.player.avatar?.filePath}
                            name={name}
                            size={style.avatar}
                            highlight={leader}
                            decorative
                        />
                        <Link
                            to={`/players/${row.player.id}`}
                            className="stretched-link mt-3 max-w-full truncate px-1 text-center font-display text-sm font-semibold tablet:text-base"
                        >
                            {name}
                        </Link>
                        <p className="mt-0.5 text-xs text-secondary tabular-nums">
                            <span
                                className={cn(
                                    'numeral text-base',
                                    leader ? 'text-lime' : 'text-ink'
                                )}
                            >
                                {formatPoints(row.points.currentPoints)}
                            </span>{' '}
                            pts
                        </p>
                        <div
                            className={cn(
                                'relative mt-3 flex w-full items-start justify-center overflow-hidden rounded-t-sm pt-2',
                                style.step
                            )}
                        >
                            {leader && (
                                <span
                                    aria-hidden
                                    className="halftone absolute inset-0 opacity-30"
                                />
                            )}
                            <span className="numeral relative text-5xl leading-none tablet:text-6xl">
                                <span className="sr-only">Position </span>
                                {row.position}
                            </span>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
