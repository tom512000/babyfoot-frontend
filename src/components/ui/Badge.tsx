import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

type Tone = 'neutral' | 'accent' | 'success' | 'danger' | 'warning' | 'solid';

const tones: Record<Tone, string> = {
    neutral: 'border-line-strong text-secondary',
    accent: 'border-lime/50 bg-lime-muted text-lime',
    success: 'border-success/50 text-success',
    danger: 'border-danger/50 text-danger',
    warning: 'border-warning/50 text-warning',
    solid: 'border-lime bg-lime text-on-accent',
};

interface BadgeProps {
    tone?: Tone;
    icon?: ReactNode;
    className?: string;
    children: ReactNode;
}

export default function Badge({ tone = 'neutral', icon, className, children }: BadgeProps) {
    return (
        <span
            className={cn(
                'kicker inline-flex h-6 items-center gap-1.5 rounded-xs border px-2 leading-none whitespace-nowrap',
                tones[tone],
                className
            )}
        >
            {icon}
            {children}
        </span>
    );
}
