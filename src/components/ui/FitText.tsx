import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

const SPACES = /(\s+)/;

interface Fit {
    scale: number;
    clamped: boolean;
    tracking: string;
    leading: string;
}

interface FitTextProps {
    text: string;
    as?: 'h1' | 'h2' | 'p' | 'span';
    minSize?: number;
    className?: string;
    id?: string;
}

export default function FitText({
    text,
    as: Tag = 'span',
    minSize = 1.5,
    className,
    id,
}: FitTextProps) {
    const boxRef = useRef<HTMLElement | null>(null);
    const wordsRef = useRef<HTMLSpanElement | null>(null);
    const [fit, setFit] = useState<Fit>({ scale: 1, clamped: false, tracking: '', leading: '' });

    useLayoutEffect(() => {
        const box = boxRef.current;
        const words = wordsRef.current;
        if (!box || !words) {
            return;
        }
        let active = true;

        const measure = () => {
            if (!active) {
                return;
            }
            const style = getComputedStyle(box);
            const fontSize = parseFloat(style.fontSize);
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            const current = parseFloat(words.style.fontSize) || 1;
            const widest = Math.max(
                0,
                ...Array.from(words.children, (word) =>
                    Array.from(word.getClientRects()).reduce((sum, rect) => sum + rect.width, 0)
                )
            );
            if (!fontSize || !widest || !box.clientWidth) {
                return;
            }
            const fitted = Math.floor((box.clientWidth / (widest / current)) * 1000) / 1000;
            const floor = Math.min(1, (minSize * rem) / fontSize);
            const tracking = parseFloat(style.letterSpacing) / fontSize;
            const leading = parseFloat(style.lineHeight) / fontSize;
            const next: Fit = {
                scale: Math.min(1, Math.max(floor, fitted)),
                clamped: fitted < floor,
                tracking: Number.isFinite(tracking) ? `${tracking}em` : '',
                leading: Number.isFinite(leading) ? String(leading) : '',
            };
            setFit((previous) =>
                previous.scale === next.scale &&
                previous.clamped === next.clamped &&
                previous.tracking === next.tracking &&
                previous.leading === next.leading
                    ? previous
                    : next
            );
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(box);
        document.fonts?.ready.then(measure);

        return () => {
            active = false;
            observer.disconnect();
        };
    }, [text, minSize]);

    return (
        <Tag
            id={id}
            ref={(node: HTMLElement | null) => {
                boxRef.current = node;
            }}
            className={cn('min-w-0', className)}
        >
            <span
                ref={wordsRef}
                className={cn('block', fit.clamped && 'wrap-anywhere')}
                style={{
                    fontSize: `${fit.scale}em`,
                    letterSpacing: fit.tracking || undefined,
                    lineHeight: fit.leading || undefined,
                }}
            >
                {text
                    .split(SPACES)
                    .map((part, index) =>
                        SPACES.test(part) ? part : <span key={index}>{part}</span>
                    )}
            </span>
        </Tag>
    );
}
