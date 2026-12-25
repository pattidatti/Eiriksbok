import type { ReactNode } from 'react';

interface StatsProps {
    items: { value: ReactNode; label: string }[];
}

/** Noen få tall ved siden av hverandre: «4 dager på rad», «12 riktige». */
export function Stats({ items }: StatsProps) {
    return (
        <dl className="flex flex-wrap gap-x-9 gap-y-4">
            {items.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse">
                    <dt className="text-under text-dempet">{label}</dt>
                    <dd className="text-seksjon text-blekk tabular-nums">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

interface ProgressBarProps {
    /** Hvor langt eleven er kommet, fra 0 til 1. */
    value: number;
    /** Leses opp av skjermleser. */
    label: string;
}

/** Tynn strek som fylles opp. */
export function ProgressBar({ value, label }: ProgressBarProps) {
    const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-linje/60"
        >
            <div
                className="h-full rounded-full bg-aksent transition-[width] duration-700"
                style={{ width: `${pct}%` }}
            />
        </div>
    );
}
