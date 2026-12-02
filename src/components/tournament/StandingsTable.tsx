import type { BracketTeam, StandingRow } from '../../types/api';
import { cn } from '../../utils/cn';
import { formatDelta } from '../../utils/format';

interface StandingsTableProps {
    rows: StandingRow[];
    teams: Map<string, BracketTeam>;
    finished: boolean;
    qualifiers?: number;
}

const COLUMNS = [
    { key: 'played', label: 'J', title: 'Rencontres jouées' },
    { key: 'wins', label: 'V', title: 'Victoires' },
    { key: 'losses', label: 'D', title: 'Défaites' },
    { key: 'goalsFor', label: 'BP', title: 'Buts marqués' },
] as const;

export default function StandingsTable({ rows, teams, finished, qualifiers }: StandingsTableProps) {
    return (
        <div className="overflow-x-auto rounded-sm border border-line">
            <table className="w-full min-w-md text-sm">
                <caption className="sr-only">
                    Classement : victoires, puis différence de buts, puis buts marqués, puis
                    confrontation directe
                </caption>
                <thead className="bg-elevated/60">
                    <tr className="kicker text-muted">
                        <th scope="col" className="w-12 px-3 py-2 text-left">
                            #
                        </th>
                        <th scope="col" className="px-3 py-2 text-left">
                            Équipe
                        </th>
                        {COLUMNS.map((column) => (
                            <th key={column.key} scope="col" className="w-12 px-2 py-2 text-right">
                                <abbr title={column.title} className="no-underline">
                                    {column.label}
                                </abbr>
                            </th>
                        ))}
                        <th scope="col" className="w-16 px-3 py-2 text-right">
                            <abbr title="Différence de buts" className="no-underline">
                                +/-
                            </abbr>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => {
                        const leader = 0 === index && finished;
                        const qualified = undefined !== qualifiers && index < qualifiers;
                        return (
                            <tr
                                key={row.team}
                                className={cn(
                                    'border-t border-line',
                                    leader && 'bg-lime-muted/40',
                                    qualified && 'shadow-[inset_3px_0_0_var(--color-lime)]'
                                )}
                            >
                                <td
                                    className={cn(
                                        'numeral px-3 py-3 text-lg',
                                        leader || qualified ? 'text-lime' : 'text-secondary'
                                    )}
                                >
                                    {index + 1}
                                    {qualified && (
                                        <span className="sr-only"> (place qualificative)</span>
                                    )}
                                </td>
                                <th
                                    scope="row"
                                    className={cn(
                                        'truncate px-3 py-3 text-left font-display font-semibold',
                                        leader && 'text-lime'
                                    )}
                                >
                                    {teams.get(row.team)?.name ?? '—'}
                                </th>
                                {COLUMNS.map((column) => (
                                    <td
                                        key={column.key}
                                        className="numeral px-2 py-3 text-right text-secondary"
                                    >
                                        {row[column.key]}
                                    </td>
                                ))}
                                <td className="numeral px-3 py-3 text-right">
                                    {0 === row.goalDifference
                                        ? '0'
                                        : formatDelta(row.goalDifference)}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
