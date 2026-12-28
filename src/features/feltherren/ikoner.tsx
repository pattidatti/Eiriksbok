// Merkene til avdelingene (samme strek på knappene og på flaggene), og tinnsoldatene på kortene.

import { useEffect, useRef } from 'react';
import { IKON } from './ikonstreker';
import { lagModellbord } from './stiler/modellbord';
import type { Stil } from './stiler/typer';
import type { Enhet, EnhetType, Punkt } from './typer';

export function EnhetIkon({
    type,
    className = 'h-6 w-6',
}: {
    type: EnhetType;
    className?: string;
}) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
            <path
                d={IKON[type]}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

let stil: Stil | undefined;
const STAAR: Record<EnhetType, Punkt[]> = {
    spyd: [
        { x: 14, y: 26 },
        { x: 25, y: 29 },
        { x: 36, y: 26 },
    ],
    sverd: [
        { x: 15, y: 26 },
        { x: 26, y: 29 },
        { x: 37, y: 26 },
    ],
    bue: [
        { x: 15, y: 26 },
        { x: 27, y: 29 },
        { x: 39, y: 26 },
    ],
    rytter: [{ x: 28, y: 28 }],
};

/** Noen få tinnsoldater, malt med de samme penslene som på bordet. */
export function Soldater({
    type,
    className = '-ml-2 h-15 w-22 shrink-0',
}: {
    type: EnhetType;
    className?: string;
}) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        stil ??= lagModellbord();
        const ctx = ref.current!.getContext('2d')!;
        const skala = 4;
        stil.stempler.settSkala(skala);
        ctx.setTransform(skala, 0, 0, skala, 0, 0);
        ctx.clearRect(0, 0, 60, 40);
        stil.tegnFolk(ctx, {
            e: { type, side: 0, tilstand: 'klar', skjult: false } as Enhet,
            form: stil.form[type],
            figurer: STAAR[type].map((p, n) => ({ ...p, n })),
            fx: 1,
            fy: 0,
            flykter: false,
            valgt: false,
            jubel: false,
            steg: 0,
            x: 0,
            y: 0,
        });
    }, [type]);
    return <canvas ref={ref} width={240} height={160} className={className} aria-hidden="true" />;
}
