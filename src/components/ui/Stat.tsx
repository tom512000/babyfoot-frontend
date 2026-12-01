import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface StatProps {
    value: ReactNode;
    label: string;
    hint?: ReactNode;
    size?: 'sm' | 'md' | 'lg';
    tone?: 'ink' | 'accent' | 'muted' | 'success' | 'danger';
    align?: 'start' | 'end' | 'center';
    className?: string;
}

const sizes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl tablet:text-7xl',
};

const tones = {
    ink: 'text-ink',
    accent: 'text-lime',
    muted: 'text-secondary',
    success: 'text-success',
    danger: 'text-danger',
};

const aligns = {
    start: 'items-start text-left',
    end: 'items-end text-right',
    center: 'items-center text-center',
};

export default function Stat({
    value,
    label,
    hint,
    size = 'md',
    tone = 'ink',
    align = 'start',
    className,
}: StatProps) {
    return (
        <div className={cn('flex flex-col gap-1', aligns[align], className)}>
            <span className={cn('numeral leading-[0.9]', sizes[size], tones[tone])}>{value}</span>
            <span className="kicker text-muted">{label}</span>
            {hint && <span className="text-xs text-secondary">{hint}</span>}
        </div>
    );
}
