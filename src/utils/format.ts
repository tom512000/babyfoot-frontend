import dayjs from 'dayjs';

interface NamedPlayer {
    nickname: string | null;
    firstName?: string | null;
    lastName?: string | null;
}

export function realName(player: NamedPlayer): string {
    return [player.firstName, player.lastName].filter(Boolean).join(' ');
}

export function nicknameOf(player: NamedPlayer): string {
    return player.nickname ?? (realName(player) || 'Joueur');
}

export function formatDelta(points: number): string {
    if (points > 0) {
        return `+${points}`;
    }
    return points < 0 ? `−${Math.abs(points)}` : '0';
}

export function formatPoints(points: number): string {
    return new Intl.NumberFormat('fr-FR').format(points);
}

export function formatDate(date: string): string {
    return dayjs(date).format('D MMM YYYY');
}

export function formatDateTime(date: string): string {
    return dayjs(date).format('D MMM · HH:mm');
}

export function winRate(wins: number, losses: number): number | null {
    const total = wins + losses;
    return total ? Math.round((wins / total) * 100) : null;
}

export function padPosition(position: number): string {
    return String(position).padStart(2, '0');
}
