import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Tidslinja over hvem som styrte hvem langs Nilen.
 * - `makt`: Kerma på sitt sterkeste, Egypt slår tilbake rundt 1500 fvt, fem hundre år som provins.
 * - `begge`: hele historien fra Kerma til de kristne kongedømmene, og pilene som viser at
 *   makten gikk begge veier.
 *
 * År før vår tid er negative tall.
 */

type Modus = 'makt' | 'begge';

const KUSJ = '#b45309';
const EGYPT = '#1d4ed8';
const KRISTEN = '#0f766e';

const OMRADE: Record<Modus, [number, number]> = {
    makt: [-2600, -850],
    begge: [-2600, 650],
};

const VENSTRE = 110;
const HOYRE = B - 110;

const OVERSKRIFT: Record<Modus, string[]> = {
    makt: [
        'Kerma på sitt sterkeste: en fare for Egypt',
        'Rundt 1500 fvt: Egypt slår tilbake',
        'Kusj blir en egyptisk provins',
    ],
    begge: [
        'Nubia forsvinner ikke',
        'En gammel påstand om Afrika',
        'Kusj viser at påstanden er feil',
        'Makten langs Nilen gikk begge veier',
    ],
};

function arTekst(ar: number) {
    if (ar < 0) return `${-ar} fvt`;
    return `${ar} evt`;
}

export function KusjTid({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'makt';
    const [fra, til] = OMRADE[modus];
    const x = (ar: number) => VENSTRE + ((ar - fra) / (til - fra)) * (HOYRE - VENSTRE);
    const tekster = OVERSKRIFT[modus];
    const tekst = tekster[Math.min(beat, tekster.length - 1)];

    return (
        <Flate bakgrunn="#f4ead8">
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'makt' ? <Makt beat={beat} x={x} /> : <Begge beat={beat} x={x} />}
            </svg>
            {modus === 'begge' && (
                <>
                    <Kort
                        synlig={beat === 1 || beat === 2}
                        venstre={250}
                        topp={110}
                        bredde={500}
                        farge="#475569"
                        storrelse={24}
                    >
                        Gammel påstand: Afrika sør for Sahara hadde ingen stater, byer eller skrift
                        før europeerne kom
                    </Kort>
                </>
            )}
            <Overskrift tekst={tekst} />
        </Flate>
    );
}

type X = (ar: number) => number;

const Y_KUSJ = 470;
const Y_EGYPT = 290;
const HOYDE = 100;

function Akse({ x, ar, y }: { x: X; ar: number[]; y: number }) {
    return (
        <g>
            <line x1={VENSTRE} y1={y} x2={HOYRE} y2={y} stroke="#78716c" strokeWidth={4} />
            {ar.map((a) => (
                <g key={a}>
                    <line x1={x(a)} y1={y} x2={x(a)} y2={y + 16} stroke="#78716c" strokeWidth={4} />
                    <text
                        x={x(a)}
                        y={y + 56}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill="#44403c"
                    >
                        {arTekst(a)}
                    </text>
                </g>
            ))}
        </g>
    );
}

function Felt({
    x,
    fra,
    til,
    y,
    farge,
    synlig = true,
    dempet = false,
}: {
    x: X;
    fra: number;
    til: number;
    y: number;
    farge: string;
    synlig?: boolean;
    dempet?: boolean;
}) {
    if (!synlig) return null;
    return (
        <motion.rect
            x={x(fra)}
            y={y}
            height={HOYDE}
            fill={farge}
            rx={10}
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: x(til) - x(fra), opacity: dempet ? 0.35 : 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
        />
    );
}

function Makt({ beat, x }: { beat: number; x: X }) {
    return (
        <>
            <Tekst x={VENSTRE} y={Y_EGYPT - 22} storrelse={40} anker="start" farge={EGYPT}>
                Egypt
            </Tekst>
            <Tekst x={VENSTRE} y={Y_KUSJ - 22} storrelse={40} anker="start" farge={KUSJ}>
                Kusj
            </Tekst>
            <rect
                x={VENSTRE}
                y={Y_EGYPT}
                width={HOYRE - VENSTRE}
                height={HOYDE}
                rx={10}
                fill="#dbe4f5"
            />
            <rect
                x={VENSTRE}
                y={Y_KUSJ}
                width={HOYRE - VENSTRE}
                height={HOYDE}
                rx={10}
                fill="#f1dcc0"
            />
            {/* Kerma, og perioden der riket var sterkest */}
            <Felt x={x} fra={-2500} til={-1500} y={Y_KUSJ} farge="#e3b47a" />
            <Felt x={x} fra={-1750} til={-1550} y={Y_KUSJ} farge={KUSJ} />
            <Tekst x={x(-2050)} y={Y_KUSJ + 64} storrelse={38} farge="#78350f">
                Kerma
            </Tekst>
            <Tekst x={x(-1650)} y={Y_KUSJ + HOYDE + 110} storrelse={32} farge={KUSJ}>
                sterkest 1750-1550
            </Tekst>
            <Vis synlig={beat === 0}>
                <Tekst x={x(-1650)} y={Y_EGYPT + 64} storrelse={32} farge={EGYPT}>
                    svakt og splittet
                </Tekst>
                <Tekst x={x(-1900)} y={Y_KUSJ - 22} storrelse={32} farge="#475569">
                    Kerma går sammen med Egypts fiender
                </Tekst>
            </Vis>
            {/* 1500: Egypt slår tilbake */}
            <Vis synlig={beat >= 1}>
                <line
                    x1={x(-1500)}
                    y1={Y_EGYPT + HOYDE + 6}
                    x2={x(-1500)}
                    y2={Y_KUSJ - 12}
                    stroke={EGYPT}
                    strokeWidth={10}
                />
                <path
                    d={`M ${x(-1500) - 20} ${Y_KUSJ - 30} L ${x(-1500)} ${Y_KUSJ - 2} L ${x(-1500) + 20} ${Y_KUSJ - 30} Z`}
                    fill={EGYPT}
                />
                <Tekst
                    x={x(-1500) + 30}
                    y={Y_EGYPT + 64}
                    storrelse={34}
                    anker="start"
                    farge={EGYPT}
                >
                    ca. 1500 fvt: erobrer Nubia
                </Tekst>
            </Vis>
            <Felt x={x} fra={-1500} til={-1000} y={Y_KUSJ} farge={EGYPT} synlig={beat >= 2} />
            <Vis synlig={beat >= 2}>
                <Tekst x={x(-1250)} y={Y_KUSJ + 64} storrelse={34} farge="#ffffff" kant={EGYPT}>
                    egyptisk provins
                </Tekst>
                <Tekst x={x(-1250)} y={Y_KUSJ + HOYDE + 110} storrelse={34} farge={EGYPT}>
                    ca. 500 år
                </Tekst>
            </Vis>
            <Akse x={x} ar={[-2500, -2000, -1500, -1000]} y={Y_KUSJ + HOYDE + 14} />
        </>
    );
}

function Begge({ beat, x }: { beat: number; x: X }) {
    const y = 470;
    const pilene = beat >= 3;
    const kortene = beat === 1 || beat === 2;
    return (
        <>
            <rect x={VENSTRE} y={y} width={HOYRE - VENSTRE} height={HOYDE} rx={10} fill="#e7dcc6" />
            <Felt x={x} fra={-2500} til={-1500} y={y} farge="#e3b47a" dempet={kortene} />
            <Felt x={x} fra={-1500} til={-1000} y={y} farge={EGYPT} dempet={kortene} />
            <Felt x={x} fra={-750} til={-722} y={y} farge="#e3b47a" dempet={kortene} />
            <Felt x={x} fra={-722} til={-655} y={y} farge="#7c2d12" dempet={kortene} />
            <Felt x={x} fra={-655} til={350} y={y} farge="#e3b47a" dempet={kortene} />
            <Felt x={x} fra={500} til={600} y={y} farge={KRISTEN} dempet={kortene} />
            {!kortene && (
                <>
                    <Tekst x={x(-2000)} y={y + 64} storrelse={36} farge="#78350f">
                        Kerma
                    </Tekst>
                    <Tekst x={x(-150)} y={y + 64} storrelse={36} farge="#78350f">
                        Meroë
                    </Tekst>
                </>
            )}
            <Vis synlig={beat === 0}>
                <Tekst x={x(560)} y={y - 70} storrelse={34} anker="end" farge={KRISTEN}>
                    500-tallet: tre kristne
                </Tekst>
                <Tekst x={x(560)} y={y - 28} storrelse={34} anker="end" farge={KRISTEN}>
                    kongedømmer i Nubia
                </Tekst>
            </Vis>
            {/* Beviset: det Kusj hadde */}
            <Vis synlig={beat === 2}>
                <g>
                    <path
                        d="M 1260 250 L 1320 310 M 1320 250 L 1260 310"
                        stroke="#b91c1c"
                        strokeWidth={14}
                        strokeLinecap="round"
                    />
                </g>
                {['Byer', 'Egen skrift', 'Jernindustri', 'Handel med Roma og India'].map((t, i) => (
                    <g key={t}>
                        <circle
                            cx={250 + (i % 2) * 620}
                            cy={680 + Math.floor(i / 2) * 80}
                            r={18}
                            fill={FARGE.gronn}
                        />
                        <Tekst
                            x={285 + (i % 2) * 620}
                            y={692 + Math.floor(i / 2) * 80}
                            storrelse={38}
                            anker="start"
                            farge={FARGE.gronn}
                        >
                            {t}
                        </Tekst>
                    </g>
                ))}
            </Vis>
            {/* Pilene: hvem styrte hvem */}
            <Vis synlig={pilene}>
                <PilNed x0={x(-1250)} y0={y - 160} y1={y - 10} farge={EGYPT} />
                <Tekst x={x(-1250)} y={y - 190} storrelse={36} farge={EGYPT}>
                    Egypt styrer Kusj
                </Tekst>
                <PilOpp x0={x(-688)} y0={y - 10} y1={y - 160} farge="#7c2d12" />
                <Tekst x={x(-688) + 40} y={y - 190} storrelse={36} anker="start" farge="#7c2d12">
                    Kusj styrer Egypt
                </Tekst>
            </Vis>
            {!kortene && <Akse x={x} ar={[-2500, -1500, -500, 500]} y={y + HOYDE + 14} />}
        </>
    );
}

function PilNed({ x0, y0, y1, farge }: { x0: number; y0: number; y1: number; farge: string }) {
    return (
        <g>
            <line x1={x0} y1={y0} x2={x0} y2={y1 - 24} stroke={farge} strokeWidth={12} />
            <path
                d={`M ${x0 - 24} ${y1 - 30} L ${x0} ${y1} L ${x0 + 24} ${y1 - 30} Z`}
                fill={farge}
            />
        </g>
    );
}

function PilOpp({ x0, y0, y1, farge }: { x0: number; y0: number; y1: number; farge: string }) {
    return (
        <g>
            <line x1={x0} y1={y0} x2={x0} y2={y1 + 24} stroke={farge} strokeWidth={12} />
            <path
                d={`M ${x0 - 24} ${y1 + 30} L ${x0} ${y1} L ${x0 + 24} ${y1 + 30} Z`}
                fill={farge}
            />
        </g>
    );
}
