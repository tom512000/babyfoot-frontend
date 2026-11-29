import { useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import ImageUploader from '../components/ImageUploader';
import MatchCard from '../components/MatchCard';
import { ErrorMessage, PageLoader } from '../components/PageState';
import { useGetLeaderboardQuery, useGetModeQuery } from '../api/modesApi';
import { useGetMatchesQuery } from '../api/matchesApi';
import { useSession } from '../store';

export default function ModePage() {
    const { id = '' } = useParams<{ id: string }>();
    const session = useSession();
    const mode = useGetModeQuery(id);
    const leaderboard = useGetLeaderboardQuery(id);
    const matches = useGetMatchesQuery({ mode: id, itemsPerPage: 5 });

    if (mode.isLoading || leaderboard.isLoading) {
        return <PageLoader />;
    }
    if (!mode.data) {
        return (
            <ErrorMessage
                error={mode.error ?? { status: 404, data: { detail: 'Mode introuvable.' } }}
            />
        );
    }

    const { data } = mode;

    return (
        <>
            <section className="flex gap-3 p-1.5 rounded-lg bg-[#323645] items-center">
                <Avatar filePath={data.image?.filePath} alt={data.name} size={70} />
                <div className="w-full flex flex-col justify-center">
                    <h1 className="text-white font-lexend font-bold text-3xl">{data.name}</h1>
                    {data.description && (
                        <p className="text-gray-400 font-lexend text-sm">{data.description}</p>
                    )}
                </div>
                {session?.isAdmin && <ImageUploader target="mode" id={data.id} label="Image" />}
            </section>

            <section>
                <p className="mb-1.5 font-lexend font-medium text-white">Détails du mode</p>
                <p className="p-1.5 rounded-lg bg-[#323645] text-justify text-gray-400 font-lexend text-sm">
                    <span className="font-semibold">{data.totalPlayerNumber} joueurs</span>, soit{' '}
                    <span className="font-semibold">{data.teamPlayerNumber} par équipe</span>. Une
                    victoire rapporte <span className="font-semibold">{data.winPoints} points</span>{' '}
                    à chaque membre de l’équipe, une défaite{' '}
                    <span className="font-semibold">{data.losePoints} points</span> (jamais sous 0).
                </p>
            </section>

            <section>
                <p className="mb-1.5 font-lexend font-medium text-white">
                    Classement ({leaderboard.data?.length ?? 0})
                </p>
                <ErrorMessage error={leaderboard.error} />
                <div className="flex flex-col gap-2">
                    {leaderboard.data?.map((row) => (
                        <div
                            key={row.player.id}
                            className="flex items-center gap-3 p-1.5 rounded-lg bg-[#323645]"
                        >
                            <span className="w-6 text-center text-white font-lexend font-bold">
                                {row.position}
                            </span>
                            <Avatar
                                filePath={row.player.avatar?.filePath}
                                alt={row.player.nickname ?? ''}
                            />
                            <div className="flex flex-col flex-1">
                                <span className="text-white font-lexend font-medium">
                                    {row.player.nickname}
                                </span>
                                <span className="text-gray-400 font-lexend text-xs">
                                    {row.wins} V · {row.losses} D
                                </span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-white font-lexend">
                                    {row.points.currentPoints} pts
                                </span>
                                {row.rank && (
                                    <span className="text-gray-400 font-lexend text-xs">
                                        {row.rank.name}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                    {0 === leaderboard.data?.length && (
                        <p className="text-gray-400 text-sm">Aucun match joué dans ce mode.</p>
                    )}
                </div>
            </section>

            <section>
                <p className="mb-1.5 font-lexend font-medium text-white">Derniers matchs</p>
                <div className="flex flex-col gap-3">
                    {matches.data?.member.map((match) => (
                        <MatchCard key={match.id} match={match} />
                    ))}
                </div>
            </section>
        </>
    );
}
