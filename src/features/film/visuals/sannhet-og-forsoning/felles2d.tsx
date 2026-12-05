import { AnimatePresence, motion } from 'framer-motion';

/** Felles 2D-deler i sannhet-og-forsoning-filmen, tegnet på en SVG-flate på 1600x900. */

/** Et kort med én eller flere linjer tekst. Bredden regnes ut fra den lengste linja. */
export function Kort({
    x,
    y,
    linjer,
    farge,
    fs = 36,
    midt = false,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge: string;
    fs?: number;
    /** x er midten av kortet, ikke venstre kant. */
    midt?: boolean;
}) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const bredde = Math.round(lengst * fs * 0.6 + 64);
    const hoyde = Math.round(linjer.length * fs * 1.25 + 36);
    const venstre = midt ? x - bredde / 2 : x;
    return (
        <g>
            <rect
                x={venstre}
                y={y}
                width={bredde}
                height={hoyde}
                rx={18}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <text fontSize={fs} fontWeight={800} fill="#0f172a">
                {linjer.map((l, i) => (
                    <tspan key={i} x={venstre + 32} y={y + 18 + fs * 0.95 + i * fs * 1.25}>
                        {l}
                    </tspan>
                ))}
            </text>
        </g>
    );
}

/** En enkel figur: hode og kropp. y er der føttene står. */
export function Person({
    x,
    y,
    farge,
    skala = 1,
}: {
    x: number;
    y: number;
    farge: string;
    skala?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -42 0 L -42 -95 Q -42 -135 0 -135 Q 42 -135 42 -95 L 42 0 Z" fill={farge} />
            <circle cx={0} cy={-170} r={32} fill="#e8c4a0" />
        </g>
    );
}

/** Overskriften øverst i bildet, som DOM-aktig kort i SVG. */
export function Tittel({ tekst }: { tekst: string }) {
    const fs = 46;
    const bredde = Math.round(tekst.length * fs * 0.6 + 80);
    return (
        <AnimatePresence mode="wait">
            <motion.g
                key={tekst}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
            >
                <rect
                    x={800 - bredde / 2}
                    y={36}
                    width={bredde}
                    height={84}
                    rx={22}
                    fill="#ffffff"
                />
                <text
                    x={800}
                    y={93}
                    textAnchor="middle"
                    fontSize={fs}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    {tekst}
                </text>
            </motion.g>
        </AnimatePresence>
    );
}
