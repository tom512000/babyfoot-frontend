import { Minus, Plus } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ScoreStepperProps {
    id?: string;
    value?: number;
    onChange?: (value: number) => void;
    min?: number;
    max?: number;
    label: string;
    accent?: boolean;
    'aria-invalid'?: boolean;
}

const stepClasses =
    'inline-flex size-12 shrink-0 items-center justify-center rounded-sm border border-line-strong text-ink transition-colors duration-(--duration-press) hover:bg-hover active:bg-elevated disabled:text-muted disabled:hover:bg-transparent';

export default function ScoreStepper({
    id,
    value = 0,
    onChange,
    min = 0,
    max = 99,
    label,
    accent = false,
    ...rest
}: ScoreStepperProps) {
    const set = (next: number) => onChange?.(Math.min(max, Math.max(min, next)));

    return (
        <div className="flex items-center justify-between gap-2">
            <button
                type="button"
                className={stepClasses}
                aria-label={`${label} : retirer un but`}
                disabled={value <= min}
                onClick={() => set(value - 1)}
            >
                <Minus className="size-5" aria-hidden />
            </button>
            <input
                id={id}
                inputMode="numeric"
                pattern="[0-9]*"
                aria-label={label}
                aria-invalid={rest['aria-invalid']}
                value={value}
                onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, '');
                    set(digits ? Number(digits) : min);
                }}
                onFocus={(event) => event.target.select()}
                className={cn(
                    'numeral h-20 w-full min-w-0 bg-transparent text-center text-7xl leading-none outline-none focus-visible:rounded-sm focus-visible:bg-hover',
                    accent ? 'text-lime' : 'text-ink'
                )}
            />
            <button
                type="button"
                className={stepClasses}
                aria-label={`${label} : ajouter un but`}
                disabled={value >= max}
                onClick={() => set(value + 1)}
            >
                <Plus className="size-5" aria-hidden />
            </button>
        </div>
    );
}
