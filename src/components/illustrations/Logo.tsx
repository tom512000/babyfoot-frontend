import { cn } from '../../utils/cn';

export function LogoMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" aria-hidden className={cn('size-8 shrink-0', className)}>
            <rect width="32" height="32" rx="3" className="fill-lime" />
            <path
                d="M5 26 18 13"
                strokeWidth="3.5"
                strokeLinecap="square"
                className="stroke-pitch"
            />
            <path
                d="M5 19 11 13"
                strokeWidth="2"
                strokeLinecap="square"
                className="stroke-pitch/50"
            />
            <circle cx="22" cy="9.5" r="5" className="fill-pitch" />
        </svg>
    );
}

export default function Logo({ className }: { className?: string }) {
    return (
        <span className={cn('inline-flex items-center gap-2.5', className)}>
            <LogoMark />
            <span className="font-display text-xl leading-none font-bold tracking-[-0.04em] uppercase">
                Babyfoot
            </span>
        </span>
    );
}
