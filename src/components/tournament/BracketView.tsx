import type { BracketMatch, BracketTeam } from '../../types/api';
import { byRound, roundLabel } from '../../utils/tournament';
import EncounterCard from './EncounterCard';

interface BracketViewProps {
    matches: BracketMatch[];
    teams: Map<string, BracketTeam>;
    bestOf: number;
    canPlay: (match: BracketMatch) => boolean;
    canReset: (match: BracketMatch) => boolean;
    onPlay: (match: BracketMatch) => void;
    onReset: (match: BracketMatch) => void;
}

export default function BracketView({
    matches,
    teams,
    bestOf,
    canPlay,
    canReset,
    onPlay,
    onReset,
}: BracketViewProps) {
    const rounds = byRound(matches.filter((match) => 'main' === match.stage));
    const third = matches.find((match) => 'third_place' === match.stage);
    const card = (match: BracketMatch) => (
        <EncounterCard
            key={match.id}
            match={match}
            teams={teams}
            bestOf={bestOf}
            canPlay={canPlay(match)}
            canReset={canReset(match)}
            onPlay={onPlay}
            onReset={onReset}
        />
    );

    return (
        <div
            role="region"
            aria-label="Tableau du tournoi"
            tabIndex={0}
            className="scrollbar-none -mx-4 snap-x snap-mandatory overflow-x-auto px-4 pb-2 tablet:mx-0 tablet:px-0"
        >
            <ol className="grid auto-cols-[minmax(16rem,85vw)] grid-flow-col gap-4 tablet:auto-cols-[minmax(16rem,1fr)]">
                {rounds.map((round, index) => (
                    <li key={round[0].round} className="flex snap-start flex-col gap-3">
                        <h3 className="kicker flex items-center gap-2 text-secondary">
                            <span className="numeral text-lime">
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            {roundLabel(round[0].round, rounds.length)}
                        </h3>
                        <ul className="flex flex-1 flex-col justify-around gap-3">
                            {round.map((match) => (
                                <li key={match.id}>{card(match)}</li>
                            ))}
                        </ul>
                        {index === rounds.length - 1 && third && (
                            <div className="mt-6 flex flex-col gap-3">
                                <h3 className="kicker text-secondary">Match pour la 3e place</h3>
                                {card(third)}
                            </div>
                        )}
                    </li>
                ))}
            </ol>
        </div>
    );
}
