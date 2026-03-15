import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Button, Spin, Tooltip } from "antd";
import { LoadingOutlined } from '@ant-design/icons';
import { getMatches, matchesSelector } from "../../store/slices/matches-slice";
import { getModes, modesSelector } from "../../store/slices/modes-slice";
import { getRanks, ranksSelector } from "../../store/slices/ranks-slice";
import { backendUrl } from "../../services/fetch-api";
import dayjs from 'dayjs';
import type { GameMatchModeProps } from "../../utils/types/game-match-mode";
import type { GameMatchProps } from "../../utils/types/game-match";
import type { RankProps } from "../../utils/types/rank";
import type { AppDispatch } from '../../store';

export default function Home() {
    const dispatch = useDispatch<AppDispatch>();
    const {
        matches,
        isLoading: isLoadingMatches,
    }: {
        matches: GameMatchProps[];
        isLoading: boolean;
    } = useSelector(matchesSelector);
    const {
        modes,
        isLoading: isLoadingModes,
    }: {
        modes: GameMatchModeProps[];
        isLoading: boolean;
    } = useSelector(modesSelector);
    const {
        ranks,
        isLoading: isLoadingRanks,
    }: {
        ranks: RankProps[];
        isLoading: boolean;
    } = useSelector(ranksSelector);

    useEffect(() => {
        dispatch(getModes());
        dispatch(getRanks());
        dispatch(getMatches());
    }, [dispatch]);

    return (
        <>
            {isLoadingModes && isLoadingRanks && isLoadingMatches ? (
                <div className="w-full h-full flex justify-center items-center">
                    <Spin tip="Chargement..." indicator={<LoadingOutlined spin />}><div className="p-14 bg-gray-300 rounded-lg" /></Spin>
                </div>
            ) : (
                <>
                    <div className="w-full flex flex-col">
                        <p className="font-lexend font-medium text-white">Modes de jeu ({modes.length})</p>
                        <div className="flex gap-3 mt-1.5 p-1.5 rounded-lg bg-[#323645]">
                            {modes.map((mode) => (
                                <Link to={`/modes/${mode.id}`} key={mode.id} className="w-10.25 h-10.25">
                                    <Button shape="circle" size="large" color="default" variant="filled">
                                        <img src={mode.image
                                            ? `${backendUrl}${mode.image.filePath}`
                                            : '/images/none.png'} alt={mode.name} width="40" height="40" className="rounded-full" />
                                    </Button>
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div className="w-full flex flex-col mt-5">
                        <p className="font-lexend font-medium text-white">Rangs ({ranks.length})</p>
                        <div className="flex gap-3 mt-1.5 p-1.5 rounded-lg bg-[#323645] overflow-x-auto custom-scrollbar">
                            {ranks.map((rank) => (
                                <Button shape="circle" size="large" color="default" variant="filled" key={rank.id}>
                                    <img src={rank.image
                                        ? `${backendUrl}${rank.image.filePath}`
                                        : '/images/none.png'} alt={rank.name} width="40" height="40" className="rounded-full" />
                                </Button>
                            ))}
                        </div>
                    </div>
                    <div className="w-full flex flex-col mt-5">
                        <p className="font-lexend font-medium text-white">Derniers matchs (5)</p>
                        <div className="flex flex-col gap-3 mt-1.5 p-1.5">
                            {matches.slice(0, 5).map((match) => (
                                <div className="flex justify-center items-center gap-5 p-1.5 rounded-lg bg-[#323645]" key={match.id}>
                                    <div className="flex gap-2">
                                        {match.winners.map((winner) => (
                                            <Tooltip key={winner.id} title={`${winner.firstName} ${winner.lastName} (${winner.nickname})`} placement="top">
                                                <img src={'/images/none.png'} alt={winner.nickname} width="40" height="40" className="rounded-full cursor-pointer" />
                                            </Tooltip>
                                        ))}
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <div className="flex justify-center items-center text-white font-medium text-2xl">
                                            <span>{match.scoreWinners}</span>
                                            <span className="mx-4">-</span>
                                            <span>{match.scoreLosers}</span>
                                        </div>
                                        <span className="-m-0.5 text-gray-400 text-[10px] font-poppins">{dayjs(match.playedDate).format('DD/MM/YYYY')}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        {match.losers.map((loser) => (
                                            <Tooltip key={loser.id} title={`${loser.firstName} ${loser.lastName} (${loser.nickname})`} placement="top">
                                                <img src={'/images/none.png'} alt={loser.nickname} width="40" height="40" className="rounded-full cursor-pointer" />
                                            </Tooltip>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </>
    );
}
