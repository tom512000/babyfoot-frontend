export type Iri = string;

export interface Collection<T> {
    member: T[];
    totalItems: number;
}

export interface Resource {
    '@id': Iri;
    id: string;
}

export interface FileRef {
    id: string;
    name?: string;
    filePath: string;
}

export interface GameMatchMode extends Resource {
    name: string;
    description?: string;
    image?: FileRef;
    totalPlayerNumber: number;
    teamPlayerNumber: number;
    winPoints: number;
    losePoints: number;
}

export interface Rank extends Resource {
    name: string;
    description?: string;
    image?: FileRef;
    minPoints: number;
    maxPoints: number;
    createdDate: string;
    editedDate?: string;
}

export interface PlayerSummary extends Resource {
    firstName?: string;
    lastName?: string;
    nickname: string;
    avatar?: FileRef;
}

export interface Player extends PlayerSummary {
    archived: boolean;
    createdDate: string;
    editedTime?: string;
}

export interface PlayerStats {
    id: string;
    mode: Pick<GameMatchMode, '@id' | 'id' | 'name'>;
    rank?: Pick<Rank, 'id' | 'name' | 'image' | 'minPoints' | 'maxPoints'>;
    currentPoints: number;
    minPoints: number;
    maxPoints: number;
    wins: number;
    losses: number;
}

export interface PlayerDetail extends Player {
    playerStats: PlayerStats[];
}

export interface GameMatch extends Resource {
    winners: PlayerSummary[];
    losers: PlayerSummary[];
    scoreWinners: number;
    scoreLosers: number;
    playedDate: string;
    mode: Pick<GameMatchMode, '@id' | 'id' | 'name' | 'image' | 'teamPlayerNumber'>;
    regulation?: Pick<Regulation, '@id' | 'id' | 'name'>;
    createdDate: string;
    createdBy?: string;
}

export interface LeaderboardRow {
    position: number;
    player: {
        id: string;
        firstName: string | null;
        lastName: string | null;
        nickname: string | null;
        avatar: FileRef | null;
    };
    points: {
        currentPoints: number;
        minPoints: number;
        maxPoints: number;
    };
    wins: number;
    losses: number;
    matches: number;
    rank: { id: string; name: string; image: FileRef | null } | null;
}

export interface Rule extends Resource {
    name: string;
    description?: string;
    isAllowed: boolean;
}

export interface Regulation extends Resource {
    name: string;
    description?: string;
    rules: Rule[];
}

export interface AccessCode extends Resource {
    label: string;
    active: boolean;
    expiresAt?: string;
    lastUsedAt?: string;
    createdDate: string;
    editedDate?: string;
    code?: string;
}

export interface TokenResponse {
    token: string;
}

export interface Me {
    name: string | null;
    roles: string[];
    isAdmin: boolean;
}

export interface GameMatchInput {
    mode: Iri;
    winners: Iri[];
    losers: Iri[];
    scoreWinners: number;
    scoreLosers: number;
    playedDate?: string;
    regulation?: Iri | null;
}

export interface PlayerInput {
    nickname?: string;
    firstName?: string | null;
    lastName?: string | null;
    archived?: boolean;
}

export interface GameMatchModeInput {
    name?: string;
    description?: string | null;
    teamPlayerNumber?: number;
    winPoints?: number;
    losePoints?: number;
}

export interface RankInput {
    name?: string;
    description?: string | null;
    minPoints?: number;
    maxPoints?: number;
}

export interface AccessCodeInput {
    label?: string;
    code?: string;
    active?: boolean;
    expiresAt?: string | null;
}

export type ImageTarget = 'player' | 'mode' | 'rank';

export type TournamentFormat =
    | 'single_elimination'
    | 'double_elimination'
    | 'round_robin'
    | 'groups_knockout';

export type TeamFormation = 'seeded' | 'draw' | 'random';

export type TournamentStatus = 'draft' | 'in_progress' | 'finished';

export interface Tournament extends Resource {
    name: string;
    description?: string;
    mode: Pick<GameMatchMode, '@id' | 'id' | 'name' | 'teamPlayerNumber'>;
    regulation?: Pick<Regulation, '@id' | 'id' | 'name'>;
    format: TournamentFormat;
    teamFormation: TeamFormation;
    countsForRanking: boolean;
    bestOf: number;
    thirdPlaceMatch: boolean;
    groupCount?: number;
    qualifiersPerGroup?: number;
    status: TournamentStatus;
    winner?: { '@id': Iri; id: string; name: string };
    teamCount: number;
    createdDate: string;
    startedDate?: string;
    finishedDate?: string;
}

export interface TournamentInput {
    name?: string;
    description?: string | null;
    mode?: Iri;
    regulation?: Iri | null;
    format?: TournamentFormat;
    teamFormation?: TeamFormation;
    countsForRanking?: boolean;
    bestOf?: number;
    thirdPlaceMatch?: boolean;
    groupCount?: number | null;
    qualifiersPerGroup?: number | null;
    participants?: Iri[];
}

export interface BracketPlayer {
    id: string;
    nickname: string;
    firstName: string | null;
    lastName: string | null;
    archived: boolean;
    avatar: FileRef | null;
}

export interface BracketTeam {
    id: string;
    name: string;
    seed: number | null;
    group: number | null;
    players: BracketPlayer[];
}

export type MatchSide = 'a' | 'b';

export interface BracketGame {
    id: string;
    winner: MatchSide;
    scoreWinners: number;
    scoreLosers: number;
    playedDate: string | null;
}

export interface BracketMatch {
    id: string;
    stage: 'league' | 'group' | 'main' | 'losers' | 'grand_final' | 'third_place';
    round: number;
    position: number;
    group: number | null;
    sources: Record<MatchSide, GroupSource | null>;
    status: 'pending' | 'ready' | 'played' | 'bye';
    teamA: string | null;
    teamB: string | null;
    winner: string | null;
    nextMatch: string | null;
    wins: Record<MatchSide, number>;
    games: BracketGame[];
}

export interface GroupSource {
    group: number;
    rank: number;
}

export interface GroupBoard {
    number: number;
    qualifiers: number;
    complete: boolean;
    standings: StandingRow[];
}

export interface StandingRow {
    team: string;
    played: number;
    wins: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
}

export interface Bracket {
    id: string;
    status: TournamentStatus;
    winner: string | null;
    teams: BracketTeam[];
    participants: BracketPlayer[];
    matches: BracketMatch[];
    standings: StandingRow[];
    groups: GroupBoard[];
}

export interface TournamentGameInput {
    winner: MatchSide;
    scoreWinners: number;
    scoreLosers: number;
}
