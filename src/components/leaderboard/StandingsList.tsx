import { Link } from 'react-router-dom';
import type { LeaderboardRow } from '../../types/api';
import { cn } from '../../utils/cn';
import { formatDelta, formatPoints, nicknameOf, padPosition, realName } from '../../utils/format';
import Avatar from '../ui/Avatar';
import RankBadge from '../ui/RankBadge';

const columns =
    'grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 laptop:grid-cols-[3rem_minmax(0,1fr)_2.5rem_2.5rem_3.5rem_5.5rem] laptop:gap-4 desktop:grid-cols-[3rem_minmax(0,1fr)_minmax(0,13rem)_3rem_3rem_4rem_6rem]';

interface StandingsListProps {
    rows: LeaderboardRow[];
    from?: number;
}

export default function StandingsList({ rows, from = 0 }: StandingsListProps) {
    const visible = rows.slice(from);
    if (!visible.length) {
        return null;
    }

    return (
        <div>
            <div
                aria-hidden
                className={cn(columns, 'kicker hidden px-4 pb-2 text-muted laptop:grid')}
            >
                <span>Pos.</span>
                <span>Joueur</span>
                <span className="hidden desktop:block">Rang</span>
                <span className="text-right">V</span>
                <span className="text-right">D</span>
                <span className="text-right">Écart</span>
                <span className="text-right">Points</span>
            </div>
            <ol className="flex flex-col gap-1.5">
                {visible.map((row, index) => {
                    const previous = rows[from + index - 1];
                    const gap = previous
                        ? row.points.currentPoints - previous.points.currentPoints
                        : null;
                    const name = nicknameOf(row.player);
                    const fullName = realName(row.player);

                    return (
                        <li
                            key={row.player.id}
                            className={cn(
                                columns,
                                'relative min-h-16 rounded-sm border border-transparent bg-graphite px-4 py-2.5 transition-colors duration-(--duration-ui) hover:border-line-strong hover:bg-hover animate-rise'
                            )}
                            style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
                        >
                            <span className="numeral text-2xl text-muted">
                                <span className="sr-only">Position </span>
                                {padPosition(row.position)}
                            </span>

                            <div className="flex min-w-0 items-center gap-3">
                                <Avatar
                                    filePath={row.player.avatar?.filePath}
                                    name={name}
                                    size={40}
                                    decorative
                                />
                                <div className="min-w-0">
                                    <Link
                                        to={`/players/${row.player.id}`}
                                        className="stretched-link block truncate font-semibold"
                                    >
                                        {name}
                                    </Link>
                                    <p className="truncate text-xs text-muted laptop:hidden">
                                        <span className="tabular-nums">
                                            {row.wins} V · {row.losses} D
                                        </span>
                                        {row.rank && ` · ${row.rank.name}`}
                                    </p>
                                    <p className="hidden truncate text-xs text-muted laptop:block desktop:hidden">
                                        {row.rank?.name ?? fullName}
                                    </p>
                                    {fullName && (
                                        <p className="hidden truncate text-xs text-muted desktop:block">
                                            {fullName}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <span className="hidden min-w-0 desktop:flex">
                                {row.rank ? (
                                    <RankBadge rank={row.rank} />
                                ) : (
                                    <span className="text-muted">—</span>
                                )}
                            </span>
                            <span className="hidden text-right tabular-nums laptop:block">
                                <span className="sr-only">Victoires : </span>
                                {row.wins}
                            </span>
                            <span className="hidden text-right text-secondary tabular-nums laptop:block">
                                <span className="sr-only">Défaites : </span>
                                {row.losses}
                            </span>
                            <span className="hidden text-right text-sm text-muted tabular-nums laptop:block">
                                {null === gap ? '—' : formatDelta(gap)}
                                <span className="sr-only">
                                    {' '}
                                    points d’écart avec le joueur précédent
                                </span>
                            </span>

                            <div className="flex flex-col items-end">
                                <span className="numeral text-xl leading-none laptop:text-2xl">
                                    {formatPoints(row.points.currentPoints)}
                                    <span className="ml-1 font-sans text-xs font-medium tracking-normal text-muted">
                                        pts
                                    </span>
                                </span>
                                {null !== gap && (
                                    <span className="mt-1 text-xs text-muted tabular-nums laptop:hidden">
                                        {formatDelta(gap)}
                                    </span>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
