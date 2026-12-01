import { cn } from '../../utils/cn';

export function Skeleton({ className }: { className?: string }) {
    return <div aria-hidden className={cn('skeleton rounded-sm', className)} />;
}

export function SkeletonList({ rows = 4, className }: { rows?: number; className?: string }) {
    return (
        <div role="status" aria-label="Chargement" className={cn('flex flex-col gap-2', className)}>
            {Array.from({ length: rows }, (_, index) => (
                <Skeleton key={index} className="h-18" />
            ))}
        </div>
    );
}

export function PageSkeleton() {
    return (
        <div role="status" aria-label="Chargement de la page" className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-16 w-3/4 tablet:h-24" />
                <Skeleton className="h-4 w-1/2" />
            </div>
            <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
            </div>
            <SkeletonList rows={5} />
        </div>
    );
}
