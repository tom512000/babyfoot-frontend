import type { ReactNode } from 'react';
import { RotateCw, TriangleAlert } from 'lucide-react';
import { getErrorMessage } from '../../api/errors';
import { cn } from '../../utils/cn';
import Button from './Button';

interface EmptyStateProps {
    title: string;
    text?: ReactNode;
    icon?: ReactNode;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({ title, text, icon, action, className }: EmptyStateProps) {
    return (
        <div
            className={cn(
                'stripes flex flex-col items-start gap-3 rounded-sm border border-dashed border-line-strong p-5 tablet:p-6',
                className
            )}
        >
            {icon && <span className="text-lime [&>svg]:size-6">{icon}</span>}
            <div>
                <p className="font-display text-lg font-semibold">{title}</p>
                {text && <p className="mt-1 text-sm text-secondary">{text}</p>}
            </div>
            {action}
        </div>
    );
}

interface ErrorStateProps {
    error: unknown;
    onRetry?: () => void;
    className?: string;
}

export function ErrorState({ error, onRetry, className }: ErrorStateProps) {
    if (!error) {
        return null;
    }

    return (
        <div
            role="alert"
            className={cn(
                'flex items-start gap-3 rounded-sm border border-danger/40 border-l-4 border-l-danger bg-danger/10 p-4',
                className
            )}
        >
            <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <p className="text-sm">{getErrorMessage(error)}</p>
                {onRetry && (
                    <Button
                        variant="secondary"
                        icon={<RotateCw className="size-4" />}
                        onClick={onRetry}
                        className="self-start"
                    >
                        Réessayer
                    </Button>
                )}
            </div>
        </div>
    );
}
