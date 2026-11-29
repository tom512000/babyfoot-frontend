import { Button, Tooltip } from 'antd';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import MatchCard from '../components/MatchCard';
import { ErrorMessage, PageLoader } from '../components/PageState';
import { useGetModesQuery } from '../api/modesApi';
import { useGetRanksQuery } from '../api/ranksApi';
import { useGetMatchesQuery } from '../api/matchesApi';

export default function HomePage() {
    const modes = useGetModesQuery();
    const ranks = useGetRanksQuery();
    const matches = useGetMatchesQuery({ itemsPerPage: 5 });

    if (modes.isLoading || ranks.isLoading || matches.isLoading) {
        return <PageLoader />;
    }

    return (
        <>
            <ErrorMessage error={modes.error ?? ranks.error ?? matches.error} />

            <section className="w-full flex flex-col">
                <p className="font-lexend font-medium text-white">
                    Modes de jeu ({modes.data?.totalItems ?? 0})
                </p>
                <div className="flex gap-3 mt-1.5 p-1.5 rounded-lg bg-[#323645]">
                    {modes.data?.member.map((mode) => (
                        <Tooltip key={mode.id} title={mode.name}>
                            <Link to={`/modes/${mode.id}`}>
                                <Button
                                    shape="circle"
                                    size="large"
                                    color="default"
                                    variant="filled"
                                >
                                    <Avatar filePath={mode.image?.filePath} alt={mode.name} />
                                </Button>
                            </Link>
                        </Tooltip>
                    ))}
                </div>
            </section>

            <section className="w-full flex flex-col">
                <p className="font-lexend font-medium text-white">
                    Rangs ({ranks.data?.totalItems ?? 0})
                </p>
                <div className="flex gap-3 mt-1.5 p-1.5 rounded-lg bg-[#323645] overflow-x-auto">
                    {ranks.data?.member.map((rank) => (
                        <Tooltip
                            key={rank.id}
                            title={`${rank.name} : ${rank.minPoints} – ${rank.maxPoints} pts`}
                        >
                            <span className="shrink-0">
                                <Avatar filePath={rank.image?.filePath} alt={rank.name} />
                            </span>
                        </Tooltip>
                    ))}
                </div>
            </section>

            <section className="w-full flex flex-col">
                <p className="font-lexend font-medium text-white">Derniers matchs</p>
                <div className="flex flex-col gap-3 mt-1.5">
                    {matches.data?.member.length ? (
                        matches.data.member.map((match) => (
                            <MatchCard key={match.id} match={match} />
                        ))
                    ) : (
                        <p className="text-gray-400 text-sm">Aucun match pour l’instant.</p>
                    )}
                </div>
            </section>
        </>
    );
}
