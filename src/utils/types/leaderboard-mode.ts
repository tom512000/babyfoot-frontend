import type { PlayerStatsProps } from "./player-stats";
import type { PlayerProps } from "./player";
import type { RankProps } from "./rank";

export interface ModeLeaderboardProps {
    player: PlayerProps;
    points: PlayerStatsProps;
    rank: RankProps;
}
