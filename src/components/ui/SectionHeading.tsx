import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface SectionHeadingProps {
    index?: string;
    kicker?: string;
    title: ReactNode;
    action?: ReactNode;
    id?: string;
    className?: string;
}

export default function SectionHeading({
    index,
    kicker,
    title,
    action,
    id,
    className,
}: SectionHeadingProps) {
    return (
        <div
            className={cn(
                'mb-4 flex items-end justify-between gap-4 border-b border-line pb-3',
                className
            )}
        >
            <div className="min-w-0">
                {(index || kicker) && (
                    <p className="kicker mb-1 flex items-center gap-2 text-muted">
                        {index && <span className="text-lime">{index}</span>}
                        {index && kicker && (
                            <span aria-hidden className="h-px w-5 bg-line-strong" />
                        )}
                        {kicker}
                    </p>
                )}
                <h2
                    id={id}
                    className="text-2xl leading-none tracking-tight uppercase tablet:text-3xl"
                >
                    {title}
                </h2>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
