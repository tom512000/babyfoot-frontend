import type { FileProps } from "./common";
import type { GameMatchProps } from "./game-match";
import type { PlayerStatsProps } from "./player-stats";

export interface PlayerProps {
    id: string;
    firstName: string;
    lastName: string;
    nickname: string;
    avatar: FileProps;
    createdDate: string;
    editedDate: string;
    winGameMatches: GameMatchProps;
    loseGameMatches: GameMatchProps;
    playerStats: PlayerStatsProps;
}
