import { Tooltip } from 'antd';
import dayjs from 'dayjs';
import Avatar from './Avatar';
import type { GameMatch, PlayerSummary } from '../types/api';

function fullName(player: PlayerSummary): string {
    const name = [player.firstName, player.lastName].filter(Boolean).join(' ');
    return name ? `${name} (${player.nickname})` : player.nickname;
}

function Team({ players }: { players: PlayerSummary[] }) {
    return (
        <div className="flex gap-2">
            {players.map((player) => (
                <Tooltip key={player.id} title={fullName(player)}>
                    <span>
                        <Avatar filePath={player.avatar?.filePath} alt={player.nickname} />
                    </span>
                </Tooltip>
            ))}
        </div>
    );
}

export default function MatchCard({ match }: { match: GameMatch }) {
    return (
        <div className="flex justify-center items-center gap-5 p-1.5 rounded-lg bg-[#323645]">
            <Team players={match.winners} />
            <div className="flex flex-col items-center">
                <div className="flex justify-center items-center text-white font-medium text-2xl">
                    <span>{match.scoreWinners}</span>
                    <span className="mx-4">-</span>
                    <span>{match.scoreLosers}</span>
                </div>
                <span className="-m-0.5 text-gray-400 text-[10px] font-poppins">
                    {match.mode.name} · {dayjs(match.playedDate).format('DD/MM/YYYY')}
                </span>
            </div>
            <Team players={match.losers} />
        </div>
    );
}
