import { cn } from '../../utils/cn';

const RODS: Array<{ team: 'home' | 'away'; players: number }> = [
    { team: 'home', players: 1 },
    { team: 'home', players: 2 },
    { team: 'away', players: 3 },
    { team: 'home', players: 5 },
    { team: 'away', players: 5 },
    { team: 'home', players: 3 },
    { team: 'away', players: 2 },
    { team: 'away', players: 1 },
];

const WIDTH = 400;
const HEIGHT = 260;
const TOP = 20;
const BOTTOM = 240;

interface FieldIllustrationProps {
    className?: string;
    showTrajectory?: boolean;
}

export default function FieldIllustration({
    className,
    showTrajectory = true,
}: FieldIllustrationProps) {
    const spacing = (WIDTH - 80) / (RODS.length - 1);

    return (
        <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            aria-hidden
            className={cn('h-auto w-full', className)}
            fill="none"
        >
            <rect
                x="10"
                y={TOP}
                width={WIDTH - 20}
                height={BOTTOM - TOP}
                rx="6"
                strokeWidth="1.5"
                className="stroke-line-strong"
            />
            <path
                d={`M${WIDTH / 2} ${TOP}V${BOTTOM}`}
                strokeWidth="1.5"
                className="stroke-line-strong"
            />
            <circle
                cx={WIDTH / 2}
                cy={HEIGHT / 2}
                r="34"
                strokeWidth="1.5"
                className="stroke-line-strong"
            />
            <rect
                x="10"
                y="85"
                width="34"
                height="90"
                strokeWidth="1.5"
                className="stroke-line-strong"
            />
            <rect
                x={WIDTH - 44}
                y="85"
                width="34"
                height="90"
                strokeWidth="1.5"
                className="stroke-line-strong"
            />
            <rect x="2" y="105" width="8" height="50" className="fill-line-strong" />
            <rect x={WIDTH - 10} y="105" width="8" height="50" className="fill-lime" />

            {RODS.map((rod, rodIndex) => {
                const x = 40 + rodIndex * spacing;
                return (
                    <g key={rodIndex}>
                        <path d={`M${x} 4V${HEIGHT - 4}`} strokeWidth="2" className="stroke-line" />
                        {Array.from({ length: rod.players }, (_, playerIndex) => {
                            const y =
                                TOP + ((BOTTOM - TOP) * (playerIndex + 1)) / (rod.players + 1);
                            return (
                                <rect
                                    key={playerIndex}
                                    x={x - 4.5}
                                    y={y - 8}
                                    width="9"
                                    height="16"
                                    rx="2"
                                    className={rod.team === 'home' ? 'fill-lime' : 'fill-secondary'}
                                />
                            );
                        })}
                    </g>
                );
            })}

            {showTrajectory && (
                <g>
                    <path
                        d="M152 196C214 236 268 58 386 130"
                        strokeWidth="2"
                        strokeDasharray="2 7"
                        strokeLinecap="round"
                        className="stroke-lime"
                    />
                    <path
                        d="M126 206 104 214M130 216 112 226"
                        strokeWidth="2"
                        strokeLinecap="round"
                        className="stroke-lime/50"
                    />
                    <circle cx="146" cy="201" r="7" className="fill-ink" />
                </g>
            )}
        </svg>
    );
}
