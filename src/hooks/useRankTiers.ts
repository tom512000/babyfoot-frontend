import { useMemo } from 'react';
import { useGetRanksQuery } from '../api/ranksApi';
import type { Rank } from '../types/api';

export interface RankTier {
    index: number;
    total: number;
}

export function sortRanks(ranks: Rank[] = []): Rank[] {
    return [...ranks].sort((a, b) => a.minPoints - b.minPoints);
}

export function useRankTiers(): Map<string, RankTier> {
    const { data } = useGetRanksQuery();

    return useMemo(() => {
        const sorted = sortRanks(data?.member);
        return new Map(sorted.map((rank, index) => [rank.id, { index, total: sorted.length }]));
    }, [data]);
}
