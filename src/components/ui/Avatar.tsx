import { useState } from 'react';
import { assetUrl } from '../../config';
import { cn } from '../../utils/cn';

interface AvatarProps {
    filePath?: string | null;
    name: string;
    size?: number;
    shape?: 'circle' | 'square';
    highlight?: boolean;
    decorative?: boolean;
    className?: string;
}

function initialsOf(name: string): string {
    const parts = name
        .trim()
        .split(/[\s._-]+/)
        .filter(Boolean);
    const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
    return letters.toUpperCase();
}

export default function Avatar({
    filePath,
    name,
    size = 40,
    shape = 'circle',
    highlight = false,
    decorative = false,
    className,
}: AvatarProps) {
    const [failedPath, setFailedPath] = useState<string | null>(null);
    const showImage = Boolean(filePath) && failedPath !== filePath;

    return (
        <span
            role={decorative ? undefined : 'img'}
            aria-label={decorative ? undefined : name}
            aria-hidden={decorative || undefined}
            style={{ width: size, height: size, fontSize: Math.max(11, size * 0.36) }}
            className={cn(
                'relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-elevated font-display font-bold text-secondary select-none',
                shape === 'circle' ? 'rounded-full' : 'rounded-xs',
                highlight ? 'ring-2 ring-lime ring-offset-2 ring-offset-pitch' : 'ring-1 ring-line',
                className
            )}
        >
            {showImage ? (
                <img
                    src={assetUrl(filePath)}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                    onError={() => setFailedPath(filePath ?? null)}
                />
            ) : (
                <span aria-hidden>{initialsOf(name)}</span>
            )}
        </span>
    );
}
