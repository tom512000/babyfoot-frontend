import type { FileProps } from "./common";
import type { PlayerStatsProps } from "./player-stats";

export interface RankProps {
    id: string;
    name: string;
    description: string;
    image: FileProps;
    minPoints: number;
    maxPoints: number;
    createdDate: string;
    editedDate: string;
    playerStats: PlayerStatsProps;
}
