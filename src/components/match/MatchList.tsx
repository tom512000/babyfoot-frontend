import { Swords } from 'lucide-react';
import type { Collection, GameMatch } from '../../types/api';
import { cn } from '../../utils/cn';
import { SkeletonList } from '../ui/Skeleton';
import { EmptyState, ErrorState } from '../ui/States';
import Scoreboard from './Scoreboard';

interface MatchListProps {
    query: {
        data?: Collection<GameMatch>;
        isLoading: boolean;
        error?: unknown;
        refetch: () => void;
    };
    playerId?: string;
    showMode?: boolean;
    emptyText?: string;
    className?: string;
}

export default function MatchList({
    query,
    playerId,
    showMode = true,
    emptyText = 'Aucun match pour l’instant.',
    className,
}: MatchListProps) {
    if (query.isLoading) {
        return <SkeletonList rows={3} className={className} />;
    }
    if (query.error) {
        return <ErrorState error={query.error} onRetry={query.refetch} className={className} />;
    }
    if (!query.data?.member.length) {
        return (
            <EmptyState
                icon={<Swords />}
                title="Aucun match"
                text={emptyText}
                className={className}
            />
        );
    }

    return (
        <ol className={cn('flex flex-col gap-2.5', className)}>
            {query.data.member.map((match, index) => (
                <li key={match.id}>
                    <Scoreboard
                        match={match}
                        playerId={playerId}
                        showMode={showMode}
                        className="animate-rise"
                        style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                    />
                </li>
            ))}
        </ol>
    );
}
