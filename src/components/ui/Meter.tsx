import { cn } from '../../utils/cn';
import { formatPoints, winRate } from '../../utils/format';

interface RatioBarProps {
    wins: number;
    losses: number;
    className?: string;
}

export function RatioBar({ wins, losses, className }: RatioBarProps) {
    const rate = winRate(wins, losses);
    const total = wins + losses;

    return (
        <div className={cn('flex flex-col gap-2', className)}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>
                    <span className="numeral text-lg text-ink">{rate ?? 0}&nbsp;%</span>{' '}
                    <span className="text-secondary">de victoires</span>
                </span>
                <span className="text-xs text-muted tabular-nums">
                    {wins} V · {losses} D
                </span>
            </div>
            <div
                role="meter"
                aria-label="Taux de victoires"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={rate ?? 0}
                aria-valuetext={`${rate ?? 0} % de victoires sur ${total} matchs`}
                className="flex h-2 gap-0.5 overflow-hidden rounded-xs bg-line"
            >
                {total > 0 && (
                    <>
                        <span
                            className="h-full bg-lime transition-[width] duration-(--duration-data) ease-(--ease-sport)"
                            style={{ width: `${(wins / total) * 100}%` }}
                        />
                        <span className="h-full flex-1 bg-line-strong" />
                    </>
                )}
            </div>
        </div>
    );
}

interface RangeMeterProps {
    value: number;
    min: number;
    max: number;
    label: string;
    className?: string;
}

export function RangeMeter({ value, min, max, label, className }: RangeMeterProps) {
    const span = Math.max(1, max - min);
    const ratio = Math.min(1, Math.max(0, (value - min) / span));

    return (
        <div className={cn('flex flex-col gap-2', className)}>
            <div
                role="meter"
                aria-label={label}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={value}
                className="relative h-2 overflow-hidden rounded-xs bg-line"
            >
                <span
                    className="absolute inset-y-0 left-0 bg-lime transition-[width] duration-(--duration-data) ease-(--ease-sport)"
                    style={{ width: `${ratio * 100}%` }}
                />
            </div>
            <div className="flex justify-between text-xs text-muted tabular-nums">
                <span>{formatPoints(min)}</span>
                <span>{formatPoints(max)}</span>
            </div>
        </div>
    );
}
