import { memo, useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoNaturalEarth1, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { KRIM, rammePunkter, type LngLat } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';

/**
 * Kartet i bistandsfilmen, i to moduser:
 * «historie»: Norge og India. Fondet og fiskeriprosjektet i 1952, egen etat i 1968 (Norad),
 *   og hva Norad gjør.
 * «mottakere»: 2025. Hvor mye Norge ga, og de tre landene som fikk mest: Ukraina, Palestina, Brasil.
 */

const B = 1600;
const H = 900;
type Modus = 'historie' | 'mottakere';

const NORGE = 578;
const INDIA = 356;
const UKRAINA = 804;
const PALESTINA = 275;
const BRASIL = 76;

const HAV = '#cfe3f0';
const LAND = '#ece6d8';
const KANT = '#b9ad92';
const NORSK = '#b91c1c';
const GULL = '#ca8a04';
const MOTTAKER = '#f59e0b';

const OSLO: LngLat = [10.7, 59.9];

function lagProjeksjon(modus: Modus) {
    if (modus === 'historie') {
        return geoNaturalEarth1()
            .rotate([-45, 0])
            .fitExtent(
                [
                    [20, 130],
                    [B - 20, H - 10],
                ],
                rammePunkter([-8, 2], [98, 72]) as never
            );
    }
    return geoNaturalEarth1()
        .rotate([10, 0])
        .fitExtent(
            [
                [20, 130],
                [B - 20, H - 10],
            ],
            rammePunkter([-78, -30], [58, 70]) as never
        );
}

function landFarge(modus: Modus, beat: number, id: number): string {
    if (id === NORGE) return NORSK;
    if (modus === 'historie') {
        if (id === INDIA && beat >= 1) return GULL;
        return LAND;
    }
    if (id === UKRAINA && beat >= 1) return MOTTAKER;
    if ((id === PALESTINA || id === BRASIL) && beat >= 2) return MOTTAKER;
    return LAND;
}

type P = (ll: LngLat) => [number, number];

/** En bue fra a til b som tegnes opp. Ingen pilspiss: den viser en avtale eller penger, ikke en rute. */
function Bue({
    a,
    b,
    farge,
    forsinkelse = 0.3,
}: {
    a: [number, number];
    b: [number, number];
    farge: string;
    forsinkelse?: number;
}) {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.25;
    return (
        <motion.path
            d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`}
            fill="none"
            stroke={farge}
            strokeWidth={7}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: forsinkelse, ease: 'easeInOut' }}
        />
    );
}

function Etikett({
    pos,
    tekst,
    farge = '#0f172a',
    stor,
    dy = 0,
    anker = 'middle',
}: {
    pos: [number, number];
    tekst: string;
    farge?: string;
    stor?: boolean;
    dy?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <motion.text
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            x={pos[0]}
            y={pos[1] + dy}
            textAnchor={anker}
            dominantBaseline="middle"
            fontSize={stor ? 56 : 42}
            fontWeight={900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </motion.text>
    );
}

function Ring({ pos, r, farge }: { pos: [number, number]; r: number; farge: string }) {
    return (
        <circle cx={pos[0]} cy={pos[1]} r={r} fill="none" stroke={farge} strokeWidth={6}>
            <animate
                attributeName="r"
                values={`${r};${r * 1.3};${r}`}
                dur="1.8s"
                repeatCount="indefinite"
            />
        </circle>
    );
}

function Kort({
    plass,
    bredde,
    children,
}: {
    plass: Record<string, string>;
    bredde: number;
    children: ReactNode;
}) {
    return (
        <div className="absolute" style={plass}>
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="rounded-2xl bg-white/95 shadow-xl px-6 py-4 font-display"
                style={{ width: bredde }}
            >
                {children}
            </motion.div>
        </div>
    );
}

const Land = memo(
    function Land({
        geographies,
        sti,
        farge,
    }: {
        geographies: { id?: string | number }[];
        sti: GeoPath;
        farge: (id: number) => string;
        nokkel: string;
    }) {
        return (
            <>
                {geographies.map((g, i) => (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={farge(Number(g.id))}
                        stroke={KANT}
                        strokeWidth={1}
                        style={{ transition: 'fill 1.1s ease' }}
                    />
                ))}
            </>
        );
    },
    (a, b) => a.nokkel === b.nokkel && a.geographies === b.geographies && a.sti === b.sti
);

function Historie({ beat, p }: { beat: number; p: P }) {
    const oslo = p(OSLO);
    const india = p([78, 22]);
    return (
        <g>
            <Etikett pos={p([3, 59])} tekst="Norge" farge={NORSK} anker="end" />
            {beat >= 1 && (
                <>
                    <Bue a={oslo} b={india} farge={GULL} />
                    <Etikett pos={india} tekst="India" farge="#78350f" stor dy={-10} />
                    <Etikett pos={india} tekst="1952: fiskeriprosjekt" farge="#78350f" dy={70} />
                </>
            )}
            {beat >= 2 && (
                <>
                    <circle
                        cx={oslo[0]}
                        cy={oslo[1]}
                        r={11}
                        fill="#ffffff"
                        stroke={NORSK}
                        strokeWidth={5}
                    />
                </>
            )}
        </g>
    );
}

function Mottakere({ beat, p }: { beat: number; p: P }) {
    const oslo = p(OSLO);
    const ukraina = p([31, 49]);
    const palestina = p([35.2, 31.9]);
    const brasil = p([-52, -10]);
    return (
        <g>
            <Etikett pos={p([3, 59])} tekst="Norge" farge={NORSK} anker="end" />
            {beat >= 1 && (
                <>
                    <Bue a={oslo} b={ukraina} farge={GULL} />
                    <Etikett pos={ukraina} tekst="1. Ukraina" farge="#78350f" dy={-60} />
                </>
            )}
            {beat >= 2 && (
                <>
                    <Bue a={oslo} b={palestina} farge={GULL} />
                    <Bue a={oslo} b={brasil} farge={GULL} forsinkelse={0.6} />
                    <Ring pos={palestina} r={22} farge="#b45309" />
                    <Etikett pos={palestina} tekst="2. Palestina" farge="#78350f" dy={55} />
                    <Etikett pos={brasil} tekst="3. Brasil" farge="#78350f" />
                </>
            )}
        </g>
    );
}

function brikke(modus: Modus, beat: number): { tekst: string; farge?: 'rod' | 'mork' | 'bla' } {
    const lister: Record<Modus, { tekst: string; farge?: 'rod' | 'mork' | 'bla' }[]> = {
        historie: [
            { tekst: 'Norge: bistand i over 70 år', farge: 'mork' },
            { tekst: '1952: et fond for fattige land, og avtale med India', farge: 'bla' },
            { tekst: '1968: egen etat. I dag: Norad', farge: 'bla' },
            { tekst: 'Norad gir pengene og sjekker etterpå', farge: 'mork' },
        ],
        mottakere: [
            { tekst: 'Norges bistand i 2025', farge: 'mork' },
            { tekst: 'Fikk mest: Ukraina', farge: 'bla' },
            { tekst: 'Deretter: Palestina og Brasil', farge: 'bla' },
        ],
    };
    const l = lister[modus];
    return l[Math.min(beat, l.length - 1)];
}

/** Kortet om Norad: to steg, gi pengene og sjekke etterpå. */
function NoradKort({ beat }: { beat: number }) {
    return (
        <Kort plass={{ left: '3%', bottom: '7%' }} bredde={470}>
            <div className="text-3xl font-black text-slate-900">Norad</div>
            {beat === 2 ? (
                <div className="text-2xl font-bold text-slate-600 mt-1">
                    Norges etat for bistand, fra 1968
                </div>
            ) : (
                <div className="mt-2 space-y-2">
                    <div className="text-2xl font-bold text-slate-700">
                        1. Gir penger til andre som driver prosjektene
                    </div>
                    <div className="text-2xl font-bold text-teal-700">
                        2. Sjekker etterpå om pengene ble brukt godt
                    </div>
                </div>
            )}
        </Kort>
    );
}

export function BistandKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'historie';
    const { geographies } = useFilmVerden();
    const projeksjon = useMemo(() => lagProjeksjon(modus), [modus]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p: P = (ll) => projeksjon(ll) as [number, number];
    const visKrim = modus === 'mottakere' && beat >= 1;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Land
                    geographies={geographies}
                    sti={sti}
                    farge={(id) => landFarge(modus, beat, id)}
                    nokkel={`${modus}-${beat}`}
                />
                {visKrim && (
                    <path
                        d={sti(KRIM as never) ?? ''}
                        fill={MOTTAKER}
                        stroke={KANT}
                        strokeWidth={1}
                    />
                )}
                {modus === 'historie' ? (
                    <Historie beat={beat} p={p} />
                ) : (
                    <Mottakere beat={beat} p={p} />
                )}
            </svg>
            {modus === 'historie' && beat >= 2 && <NoradKort beat={beat} />}
            {modus === 'mottakere' && (
                <Kort plass={{ right: '3%', bottom: '7%' }} bredde={440}>
                    <div className="text-2xl font-bold text-slate-500">Norge ga i 2025</div>
                    <div className="text-5xl font-black text-red-700">58,9 milliarder kr</div>
                    {beat >= 1 && (
                        <div className="text-2xl font-bold text-amber-700 mt-2">
                            Ukraina: 11,7 milliarder kr
                        </div>
                    )}
                </Kort>
            )}
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...brikke(modus, beat)} />
            </AnimatePresence>
        </div>
    );
}
