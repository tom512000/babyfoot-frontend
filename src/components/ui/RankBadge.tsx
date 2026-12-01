import { assetUrl } from '../../config';
import { useRankTiers } from '../../hooks/useRankTiers';
import { cn } from '../../utils/cn';
import type { FileRef } from '../../types/api';

interface RankBadgeProps {
    rank: { id: string; name: string; image?: FileRef | null };
    size?: 'sm' | 'md';
    showTier?: boolean;
    className?: string;
}

export function TierTicks({
    index,
    total,
    className,
}: {
    index: number;
    total: number;
    className?: string;
}) {
    return (
        <span aria-hidden className={cn('flex items-end gap-0.5', className)}>
            {Array.from({ length: total }, (_, tick) => (
                <span
                    key={tick}
                    className={cn(
                        'w-0.75 rounded-[1px]',
                        tick <= index ? 'bg-lime' : 'bg-line-strong'
                    )}
                    style={{ height: 4 + Math.round((tick / Math.max(1, total - 1)) * 8) }}
                />
            ))}
        </span>
    );
}

export default function RankBadge({
    rank,
    size = 'sm',
    showTier = true,
    className,
}: RankBadgeProps) {
    const tier = useRankTiers().get(rank.id);
    const imageSize = size === 'sm' ? 'size-5' : 'size-8';

    return (
        <span
            className={cn(
                'inline-flex max-w-full items-center gap-2 text-secondary',
                size === 'sm' ? 'text-xs' : 'text-sm',
                className
            )}
        >
            {rank.image?.filePath && (
                <img
                    src={assetUrl(rank.image.filePath)}
                    alt=""
                    className={cn(imageSize, 'shrink-0 object-contain')}
                />
            )}
            <span className="truncate font-medium">{rank.name}</span>
            {showTier && tier && (
                <>
                    <TierTicks index={tier.index} total={tier.total} className="shrink-0" />
                    <span className="sr-only">
                        rang {tier.index + 1} sur {tier.total}
                    </span>
                </>
            )}
        </span>
    );
}
