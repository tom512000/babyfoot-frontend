import type { GameMatchModeProps } from "./game-match-mode";
import type { PlayerProps } from "./player";
import type { RankProps } from "./rank";

export interface FileProps {
    id?: string;
    name: string;
    filePath: string;
    createdDate: string;
    player?: PlayerProps;
    gameMatchMode?: GameMatchModeProps;
    rank?: RankProps;
}

export interface DateProps {
    date: string;
    timezone_type: number;
    timezone: string;
}
