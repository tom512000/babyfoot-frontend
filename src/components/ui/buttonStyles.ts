import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';
export type ButtonSize = 'md' | 'lg';

interface ButtonStyleOptions {
    variant?: ButtonVariant;
    size?: ButtonSize;
    iconOnly?: boolean;
    block?: boolean;
    className?: string;
}

const variants: Record<ButtonVariant, string> = {
    primary:
        'bg-lime text-on-accent hover:bg-lime-hover active:bg-lime disabled:bg-lime-muted disabled:text-muted',
    secondary:
        'border border-line-strong bg-transparent text-ink hover:border-secondary hover:bg-hover disabled:text-muted',
    tertiary: 'bg-transparent text-secondary hover:bg-hover hover:text-ink disabled:text-muted',
    danger: 'border border-danger/60 bg-transparent text-danger hover:bg-danger hover:text-on-accent',
};

const sizes: Record<ButtonSize, string> = {
    md: 'h-11 min-w-11 px-4 text-[0.8125rem]',
    lg: 'h-12 min-w-12 px-6 text-sm',
};

export function buttonClasses({
    variant = 'secondary',
    size = 'md',
    iconOnly = false,
    block = false,
    className,
}: ButtonStyleOptions): string {
    return cn(
        'inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-sm font-display font-semibold uppercase tracking-[0.06em] whitespace-nowrap',
        'transition-[background-color,border-color,color,transform] duration-(--duration-press) ease-(--ease-sport) active:translate-y-px',
        'disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        iconOnly && 'px-0',
        block && 'w-full',
        className
    );
}
