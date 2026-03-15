import type { FileProps } from "./common";
import type { PlayerStatsProps } from "./player-stats";

export interface GameMatchModeProps {
    id: string;
    name: string;
    description: string;
    image: FileProps;
    totalPlayerNumber: number;
    teamPlayerNumber: number;
    winPoints: number;
    losePoints: number;
    gameMatches: never;
    playerStats: PlayerStatsProps;
}
