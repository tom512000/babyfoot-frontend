import type { PlayerProps } from "./player";
import type { GameMatchModeProps } from "./game-match-mode";
import type { RankProps } from "./rank";

export interface PlayerStatsProps {
    id: string;
    currentPoints: number;
    minPoints: number;
    maxPoints: number;
    createdDate: string;
    editedDate: string;
    player: PlayerProps;
    gameMatchMode: GameMatchModeProps;
    rank: RankProps;
}
