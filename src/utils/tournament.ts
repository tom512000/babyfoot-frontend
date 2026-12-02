import type {
    BracketMatch,
    GroupSource,
    BracketTeam,
    TeamFormation,
    TournamentFormat,
    TournamentStatus,
} from '../types/api';

export const FORMATS: Array<{
    value: TournamentFormat;
    label: string;
    hint: string;
    available: boolean;
}> = [
    {
        value: 'single_elimination',
        label: 'Élimination directe',
        hint: 'Un tableau à élimination : le perdant de chaque rencontre est éliminé.',
        available: true,
    },
    {
        value: 'round_robin',
        label: 'Championnat',
        hint: 'Chaque équipe affronte toutes les autres, le classement désigne le vainqueur.',
        available: true,
    },
    {
        value: 'groups_knockout',
        label: 'Poules + phase finale',
        hint: 'Des poules en championnat, puis les meilleurs de chaque poule s’affrontent en élimination directe.',
        available: true,
    },
    {
        value: 'double_elimination',
        label: 'Double élimination',
        hint: 'Il faut perdre deux fois pour être éliminé : une première défaite envoie au tableau des perdants.',
        available: true,
    },
];

export const TEAM_FORMATIONS: Array<{ value: TeamFormation; label: string; hint: string }> = [
    {
        value: 'seeded',
        label: 'Têtes de série',
        hint: 'Vous composez les équipes, le tableau les place d’après leurs points.',
    },
    {
        value: 'draw',
        label: 'Tirage au sort',
        hint: 'Vous composez les équipes, le tableau est tiré au hasard.',
    },
    {
        value: 'random',
        label: 'Équipes au hasard',
        hint: 'Vous choisissez les joueurs, l’application forme les équipes au lancement.',
    },
];

export const STATUS_LABELS: Record<TournamentStatus, string> = {
    draft: 'Brouillon',
    in_progress: 'En cours',
    finished: 'Terminé',
};

export function formatLabel(format: TournamentFormat): string {
    return FORMATS.find((item) => item.value === format)?.label ?? format;
}

export function teamFormationLabel(formation: TeamFormation): string {
    return TEAM_FORMATIONS.find((item) => item.value === formation)?.label ?? formation;
}

export function bestOfLabel(bestOf: number): string {
    return 1 === bestOf ? 'Une manche' : `Meilleur des ${bestOf}`;
}

export function roundLabel(round: number, rounds: number): string {
    const fromEnd = rounds - round;
    if (0 === fromEnd) {
        return 'Finale';
    }
    if (1 === fromEnd) {
        return 'Demi-finales';
    }
    if (2 === fromEnd) {
        return 'Quarts de finale';
    }
    if (3 === fromEnd) {
        return 'Huitièmes de finale';
    }
    return `Tour ${round}`;
}

export function byRound(matches: BracketMatch[]): BracketMatch[][] {
    const rounds = new Map<number, BracketMatch[]>();
    for (const match of matches) {
        rounds.set(match.round, [...(rounds.get(match.round) ?? []), match]);
    }
    return [...rounds.entries()]
        .sort(([left], [right]) => left - right)
        .map(([, list]) => [...list].sort((left, right) => left.position - right.position));
}

export function teamIndex(teams: BracketTeam[]): Map<string, BracketTeam> {
    return new Map(teams.map((team) => [team.id, team]));
}

export function groupName(group: number): string {
    return String.fromCharCode(64 + group);
}

export function sourceLabel(source: GroupSource | null): string | undefined {
    if (!source) {
        return undefined;
    }
    return `${1 === source.rank ? '1er' : `${source.rank}e`} poule ${groupName(source.group)}`;
}
