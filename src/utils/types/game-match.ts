import type { GameMatchModeProps } from "./game-match-mode";
import type { PlayerProps } from "./player";
import type { RegulationProps } from "./regulation";

export interface GameMatchProps {
    id: string;
    winners: PlayerProps[];
    losers: PlayerProps[];
    scoreWinners: number;
    scoreLosers: number;
    playedDate: string;
    mode: GameMatchModeProps;
    regulation: RegulationProps;
}
