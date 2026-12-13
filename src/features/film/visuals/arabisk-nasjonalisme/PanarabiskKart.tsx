import { useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';

/**
 * Kartet i filmen om arabisk nasjonalisme. Fire moduser, hver med sitt utsnitt:
 * union (Egypt og Syria blir ett land, 1958-1961), drommen (fra Marokko til Irak),
 * opproret (Hussein ibn Ali, Hijaz og oppdelingen) og seksdager (1967, fint kart).
 */

type Modus = 'union' | 'drommen' | 'opproret' | 'seksdager';
type LL = [number, number];

const B = 1600;
const H = 900;

const ID = {
    egypt: 818,
    syria: 760,
    marokko: 504,
    irak: 368,
    jordan: 400,
    libanon: 422,
    saudi: 682,
    tyrkia: 792,
    israel: 376,
    palestina: 275,
    libya: 434,
    sudan: 729,
};

const BY: Record<string, LL> = {
    damaskus: [36.29, 33.51],
    kairo: [31.24, 30.04],
    mekka: [39.83, 21.42],
    medina: [39.61, 24.47],
    jerusalem: [35.23, 31.78],
};

const UTSNITT: Record<Modus, Utsnitt> = {
    union: [
        [22, 20],
        [46, 38.5],
    ],
    drommen: [
        [-17, 11],
        [62, 41],
    ],
    opproret: [
        [24, 17],
        [52, 41.5],
    ],
    seksdager: [
        [28.6, 27.4],
        [39.4, 34.2],
    ],
};

const LAND = '#ece4d6';
const HAV = '#cfe3f2';
const UAR = '#d97706';
const GRONN = '#15803d';
const ISRAEL = '#4f6d9a';
const TATT = '#93a8c9';

/** Fyllfarge per land for modus og beat. Land som ikke står her, får grunnfargen. */
function farger(modus: Modus, beat: number): Partial<Record<number, string>> {
    switch (modus) {
        case 'union': {
            if (beat >= 4) return { [ID.egypt]: UAR, [ID.syria]: '#a8a29e' };
            const f: Partial<Record<number, string>> = { [ID.syria]: UAR };
            if (beat >= 1) f[ID.egypt] = UAR;
            return f;
        }
        case 'drommen':
            if (beat >= 3 && beat <= 4) return { [ID.marokko]: GRONN, [ID.irak]: GRONN };
            if (beat >= 5) return { [ID.syria]: GRONN };
            return {};
        case 'opproret':
            if (beat === 0) return { [ID.tyrkia]: '#b91c1c' };
            if (beat === 4) return { [ID.jordan]: GRONN, [ID.irak]: GRONN };
            return {};
        case 'seksdager': {
            const f: Partial<Record<number, string>> = { [ID.israel]: ISRAEL };
            if (beat >= 1 && beat <= 3)
                Object.assign(f, {
                    [ID.egypt]: '#f3d9a8',
                    [ID.jordan]: '#f3d9a8',
                    [ID.syria]: '#f3d9a8',
                });
            if (beat >= 4) f[ID.egypt] = '#f3d9a8';
            return f;
        }
    }
}

/** Tekst med hvit kant, så den leses oppå kartet. */
function Navn({
    xy,
    children,
    str = 34,
    farge = '#0f172a',
    forsinkelse = 0,
    anker = 'middle',
}: {
    xy: [number, number];
    children: ReactNode;
    str?: number;
    farge?: string;
    forsinkelse?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <motion.text
            x={xy[0]}
            y={xy[1]}
            textAnchor={anker}
            fontSize={str}
            fontWeight={900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={str / 5}
            paintOrder="stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            {children}
        </motion.text>
    );
}

function Prikk({
    xy,
    farge = '#b91c1c',
    r = 12,
    puls = false,
}: {
    xy: [number, number];
    farge?: string;
    r?: number;
    puls?: boolean;
}) {
    return (
        <g>
            {puls && (
                <circle cx={xy[0]} cy={xy[1]} r={r} fill="none" stroke={farge} strokeWidth={4}>
                    <animate
                        attributeName="r"
                        from={r}
                        to={r * 4}
                        dur="1.8s"
                        repeatCount="indefinite"
                    />
                    <animate
                        attributeName="opacity"
                        from="0.9"
                        to="0"
                        dur="1.8s"
                        repeatCount="indefinite"
                    />
                </circle>
            )}
            <circle cx={xy[0]} cy={xy[1]} r={r} fill={farge} stroke="#fff" strokeWidth={4} />
        </g>
    );
}

/** En liten krone tegnet med streker (konge). */
function Krone({ xy, farge = '#ca8a04' }: { xy: [number, number]; farge?: string }) {
    const [x, y] = xy;
    return (
        <motion.path
            d={`M ${x - 26} ${y + 14} L ${x - 26} ${y - 12} L ${x - 13} ${y + 2} L ${x} ${y - 18} L ${x + 13} ${y + 2} L ${x + 26} ${y - 12} L ${x + 26} ${y + 14} Z`}
            fill={farge}
            stroke="#fff"
            strokeWidth={4}
            strokeLinejoin="round"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
    );
}

/** Uskarp sky over et område uten skarpe grenser, klippet til land. */
function Sky({
    ring,
    p,
    farge,
    id,
    opacity = 0.6,
}: {
    ring: LL[];
    p: GeoProjection;
    farge: string;
    id: string;
    opacity?: number;
}) {
    const d = geoPath(p)({ type: 'Polygon', coordinates: [[...ring, ring[0]]] } as never) ?? '';
    return (
        <motion.path
            d={d}
            fill={farge}
            filter={`url(#${id})`}
            clipPath="url(#panarabisk-land)"
            initial={{ opacity: 0 }}
            animate={{ opacity }}
            transition={{ duration: 1.2 }}
        />
    );
}

/** Det arabiske området fra Marokko til Irak, grovt (lengde, bredde). Mot klokka. */
const ARABISK_OMRADE: LL[] = [
    [-13, 27.5],
    [-6, 36],
    [10, 37.5],
    [20, 33],
    [33, 32],
    [36, 37],
    [42, 37.5],
    [46, 36.5],
    [48.5, 30],
    [56, 25],
    [59, 22],
    [52, 16],
    [43, 12.5],
    [38, 18],
    [33, 22],
    [25, 20],
    [10, 20],
    [-4, 21],
    [-17, 21],
];

/** Hijaz, stripen langs Rødehavet rundt Mekka og Medina. Grovt tegnet. */
const HIJAZ: LL[] = [
    [36.4, 28.6],
    [38.3, 28.2],
    [41.2, 24.2],
    [42.2, 20.3],
    [40.3, 19.8],
    [38.6, 22.4],
    [36.9, 25.4],
];

/** Store deler av den arabiske verden under osmansk styre, grovt. */
const OSMANSK: LL[] = [
    [34.5, 36.5],
    [42, 37.3],
    [48.4, 30.5],
    [45, 26],
    [42.4, 19],
    [38.3, 21],
    [34.6, 28.5],
    [33.8, 31.5],
];

/** Klipp for Sinai: øst for Suezkanalen og Suezbukta (grovt). */
const SINAI_KLIPP: LL[] = [
    [32.31, 31.9],
    [36, 31.9],
    [36, 26.5],
    [34.1, 26.5],
    [33.6, 28.0],
    [33.0, 29.1],
    [32.56, 29.93],
    [32.33, 30.4],
    [32.28, 30.9],
];

/** Golanhøydene, grovt tegnet. */
const GOLAN: LL[] = [
    [35.63, 33.27],
    [35.84, 33.33],
    [35.98, 33.05],
    [35.93, 32.73],
    [35.66, 32.68],
    [35.64, 32.95],
];

/** Gaza og Vestbredden er én «Palestina»-figur i kartet. Delt på lengdegrad 34.65. */
const GAZA_KLIPP: LL[] = [
    [33.8, 31.0],
    [34.65, 31.0],
    [34.65, 31.9],
    [33.8, 31.9],
];
const VEST_KLIPP: LL[] = [
    [34.65, 31.0],
    [36, 31.0],
    [36, 32.8],
    [34.65, 32.8],
];

function Lag({ modus, beat, p }: { modus: Modus; beat: number; p: GeoProjection }) {
    const q = (ll: LL) => p(ll) as [number, number];
    const sti = geoPath(p);
    const ring = (r: LL[]) => sti({ type: 'Polygon', coordinates: [[...r, r[0]]] } as never) ?? '';
    switch (modus) {
        case 'union': {
            const dam = q(BY.damaskus);
            return (
                <>
                    <Prikk xy={dam} puls={beat === 0} />
                    <Navn xy={[dam[0] + 24, dam[1] - 22]} anker="start" str={32}>
                        Damaskus
                    </Navn>
                    <Navn xy={q([38.6, 35.3])} str={40} forsinkelse={0.2}>
                        Syria
                    </Navn>
                    {beat >= 1 && (
                        <Navn xy={q([29.2, 26.2])} str={44} forsinkelse={0.3}>
                            Egypt
                        </Navn>
                    )}
                    {beat >= 1 && beat <= 3 && (
                        <motion.path
                            d={`M ${q([31.2, 30.6]).join(' ')} Q ${q([33.5, 33.6]).join(' ')} ${q([36.1, 33.7]).join(' ')}`}
                            fill="none"
                            stroke={UAR}
                            strokeWidth={10}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1, delay: 0.4 }}
                        />
                    )}
                    {beat >= 2 && beat <= 3 && (
                        <Navn xy={q([40.5, 27.5])} str={40} farge="#92400e" forsinkelse={0.4}>
                            flere arabiske land?
                        </Navn>
                    )}
                    {beat === 3 && (
                        <Sky
                            ring={ARABISK_OMRADE}
                            p={p}
                            farge={UAR}
                            id="panarabisk-blur"
                            opacity={0.35}
                        />
                    )}
                    {beat >= 4 && (
                        <>
                            <motion.path
                                d={`M ${q([35.6, 32.4]).join(' ')} L ${q([36.6, 33.4]).join(' ')} L ${q([35.9, 34.3]).join(' ')} L ${q([36.8, 35.4]).join(' ')}`}
                                fill="none"
                                stroke="#0f172a"
                                strokeWidth={8}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.8, delay: 0.5 }}
                            />
                            <Navn xy={q([41.8, 32.4])} str={36} farge="#7f1d1d" forsinkelse={1}>
                                Syria bryter ut
                            </Navn>
                        </>
                    )}
                </>
            );
        }
        case 'drommen': {
            return (
                <>
                    <Sky
                        ring={ARABISK_OMRADE}
                        p={p}
                        farge="#f59e0b"
                        id="panarabisk-blur"
                        opacity={0.55}
                    />
                    {beat === 0 && (
                        <Navn xy={q([18, 27])} str={46} farge="#92400e" forsinkelse={0.6}>
                            Arabisk som morsmål: ett folk?
                        </Navn>
                    )}
                    {beat === 2 && (
                        <>
                            <Navn xy={q([18, 27])} str={72} farge="#92400e" forsinkelse={0.3}>
                                pan = alle
                            </Navn>
                            <Navn xy={q([18, 23.2])} str={40} farge="#92400e" forsinkelse={0.8}>
                                alle araberne
                            </Navn>
                        </>
                    )}
                    {beat >= 3 && beat <= 4 && (
                        <>
                            <Navn xy={q([-6.5, 31.8])} str={36} forsinkelse={0.2}>
                                Marokko
                            </Navn>
                            <Navn xy={q([-6.5, 29.4])} str={28} farge="#475569" forsinkelse={0.3}>
                                i vest
                            </Navn>
                            <Navn xy={q([43.8, 33.4])} str={36} forsinkelse={0.4}>
                                Irak
                            </Navn>
                            <Navn xy={q([43.8, 31])} str={28} farge="#475569" forsinkelse={0.5}>
                                i øst
                            </Navn>
                            <motion.path
                                d={`M ${q([-3, 34.2]).join(' ')} Q ${q([20, 42]).join(' ')} ${q([41.5, 35.6]).join(' ')}`}
                                fill="none"
                                stroke={GRONN}
                                strokeWidth={8}
                                strokeDasharray="18 12"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.8, delay: 0.6 }}
                            />
                            {beat === 3 && (
                                <Navn xy={q([18, 35.2])} str={40} farge={GRONN} forsinkelse={1}>
                                    Panarabistene: én stat
                                </Navn>
                            )}
                        </>
                    )}
                    {beat >= 5 && (
                        <>
                            <Prikk xy={q(BY.damaskus)} farge={GRONN} />
                            <Navn xy={q([38.6, 36.4])} str={36} forsinkelse={0.3}>
                                Syria
                            </Navn>
                        </>
                    )}
                </>
            );
        }
        case 'opproret': {
            const mekka = q(BY.mekka);
            const medina = q(BY.medina);
            return (
                <>
                    {beat === 0 && (
                        <>
                            <Sky
                                ring={OSMANSK}
                                p={p}
                                farge="#b91c1c"
                                id="panarabisk-blur"
                                opacity={0.35}
                            />
                            <Navn xy={q([41.5, 27.6])} str={30} farge="#7f1d1d" forsinkelse={0.6}>
                                store deler under osmansk styre
                            </Navn>
                        </>
                    )}
                    {beat === 2 && (
                        <>
                            <motion.path
                                d={ring(ARABISK_OMRADE)}
                                fill={GRONN}
                                fillOpacity={0.18}
                                stroke={GRONN}
                                strokeWidth={5}
                                strokeDasharray="16 10"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.6, duration: 0.8 }}
                            />
                            <Navn xy={q([44.5, 33.2])} str={32} farge={GRONN} forsinkelse={1}>
                                Husseins krav:
                            </Navn>
                            <Navn xy={q([44.5, 31.6])} str={32} farge={GRONN} forsinkelse={1.1}>
                                alle arabiske land
                            </Navn>
                        </>
                    )}
                    {beat >= 3 && beat <= 4 && (
                        <motion.path
                            d={ring(HIJAZ)}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1, fill: beat >= 4 ? '#a16207' : GRONN }}
                            transition={{ duration: 0.8 }}
                            fillOpacity={0.8}
                            stroke="#fff"
                            strokeWidth={3}
                        />
                    )}
                    {beat === 3 && (
                        <Navn
                            xy={q([42.6, 23])}
                            str={34}
                            farge={GRONN}
                            anker="start"
                            forsinkelse={0.6}
                        >
                            Hijaz: det stormaktene godtok
                        </Navn>
                    )}
                    {beat === 4 && (
                        <>
                            <Navn
                                xy={q([42.6, 23])}
                                str={34}
                                farge="#713f12"
                                anker="start"
                                forsinkelse={0.4}
                            >
                                1924: Ibn Saud tar Hijaz
                            </Navn>
                            <Krone xy={q([36.6, 31.1])} />
                            <Krone xy={q([43.6, 33.4])} />
                            <Navn xy={q([36.8, 29.8])} str={28} farge="#14532d" forsinkelse={0.7}>
                                Jordan
                            </Navn>
                            <Navn xy={q([43.6, 32])} str={28} farge="#14532d" forsinkelse={0.8}>
                                Irak
                            </Navn>
                        </>
                    )}
                    {beat >= 1 && beat <= 4 && (
                        <>
                            <Prikk xy={mekka} puls={beat === 1} farge={GRONN} />
                            <Navn xy={[mekka[0] - 24, mekka[1] + 10]} anker="end" str={30}>
                                Mekka
                            </Navn>
                        </>
                    )}
                    {beat >= 2 && beat <= 4 && (
                        <>
                            <Prikk xy={medina} farge={GRONN} r={10} />
                            <Navn xy={[medina[0] - 22, medina[1] + 10]} anker="end" str={30}>
                                Medina
                            </Navn>
                        </>
                    )}
                    {beat === 1 && (
                        <>
                            <Navn
                                xy={[mekka[0] + 30, mekka[1] - 50]}
                                anker="start"
                                str={34}
                                farge={GRONN}
                                forsinkelse={0.4}
                            >
                                Hussein ibn Ali: opprør
                            </Navn>
                            <Navn
                                xy={[mekka[0] + 30, mekka[1] - 12]}
                                anker="start"
                                str={28}
                                farge="#475569"
                                forsinkelse={0.7}
                            >
                                sammen med britene
                            </Navn>
                        </>
                    )}
                    {beat === 5 && <Streker p={p} />}
                </>
            );
        }
        case 'seksdager': {
            const egypt = q([30.6, 28.6]);
            const kairo = q(BY.kairo);
            const jer = q(BY.jerusalem);
            return (
                <>
                    {beat <= 3 && (
                        <>
                            <Navn xy={egypt} str={44}>
                                Egypt
                            </Navn>
                            <Navn xy={q([37.7, 30.4])} str={40}>
                                Jordan
                            </Navn>
                            <Navn xy={q([37.6, 33.7])} str={40}>
                                Syria
                            </Navn>
                            <Navn xy={q([34.1, 32.6])} str={32} farge="#1e3a8a" anker="end">
                                Israel
                            </Navn>
                        </>
                    )}
                    {beat === 1 &&
                        (
                            [
                                [
                                    [34.6, 30.8],
                                    [33.4, 30.2],
                                ],
                                [
                                    [35.05, 32.3],
                                    [36.3, 31.9],
                                ],
                                [
                                    [35.5, 32.95],
                                    [36.4, 33.5],
                                ],
                            ] as [LL, LL][]
                        ).map(([a, b], i) => {
                            const [x1, y1] = q(a);
                            const [x2, y2] = q(b);
                            const v = Math.atan2(y2 - y1, x2 - x1);
                            const s = 26;
                            return (
                                <motion.g
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 + i * 0.3 }}
                                >
                                    <line
                                        x1={x1}
                                        y1={y1}
                                        x2={x2}
                                        y2={y2}
                                        stroke="#1e3a8a"
                                        strokeWidth={9}
                                        strokeLinecap="round"
                                    />
                                    <path
                                        d={`M ${x2} ${y2} L ${x2 - s * Math.cos(v - 0.5)} ${y2 - s * Math.sin(v - 0.5)} L ${x2 - s * Math.cos(v + 0.5)} ${y2 - s * Math.sin(v + 0.5)} Z`}
                                        fill="#1e3a8a"
                                    />
                                </motion.g>
                            );
                        })}
                    {beat >= 2 && beat <= 3 && (
                        <Navn xy={q([33.75, 29.6])} str={34} farge="#1e3a8a" forsinkelse={0.6}>
                            Sinai
                        </Navn>
                    )}
                    {beat >= 2 && beat <= 3 && (
                        <Navn
                            xy={q([33.6, 31.6])}
                            str={30}
                            farge="#1e3a8a"
                            anker="end"
                            forsinkelse={0.8}
                        >
                            Gaza
                        </Navn>
                    )}
                    {beat === 3 && (
                        <>
                            <Prikk xy={jer} farge="#1e3a8a" r={9} />
                            <Navn
                                xy={[jer[0] + 22, jer[1] + 46]}
                                str={28}
                                farge="#1e3a8a"
                                anker="start"
                                forsinkelse={0.6}
                            >
                                Øst-Jerusalem
                            </Navn>
                            <Navn
                                xy={q([36.25, 32.35])}
                                str={30}
                                farge="#1e3a8a"
                                anker="start"
                                forsinkelse={0.4}
                            >
                                Vestbredden
                            </Navn>
                            <Navn
                                xy={q([36.25, 33.05])}
                                str={30}
                                farge="#1e3a8a"
                                anker="start"
                                forsinkelse={0.8}
                            >
                                Golanhøydene
                            </Navn>
                        </>
                    )}
                    {beat >= 4 && (
                        <>
                            <Prikk xy={kairo} puls={beat === 4} r={14} />
                            <Navn xy={[kairo[0] - 130, kairo[1] + 12]} str={36} anker="end">
                                Kairo
                            </Navn>
                            <Navn xy={q([30.6, 28.6])} str={44}>
                                Egypt
                            </Navn>
                        </>
                    )}
                    {beat === 4 && (
                        <Navn
                            xy={[kairo[0], kairo[1] - 60]}
                            str={38}
                            farge="#7f1d1d"
                            forsinkelse={0.5}
                        >
                            Nasser vil gå av
                        </Navn>
                    )}
                    {beat === 5 && (
                        <>
                            {Array.from({ length: 26 }, (_, i) => {
                                const a = i * 2.39996;
                                const r = 22 + Math.sqrt(i) * 16;
                                return (
                                    <motion.circle
                                        key={i}
                                        cx={kairo[0] + Math.cos(a) * r}
                                        cy={kairo[1] + Math.sin(a) * r * 0.7}
                                        r={7}
                                        fill="#b45309"
                                        stroke="#fff"
                                        strokeWidth={2}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 + i * 0.04 }}
                                    />
                                );
                            })}
                            <Navn
                                xy={[kairo[0], kairo[1] - 130]}
                                str={38}
                                farge="#7f1d1d"
                                forsinkelse={0.9}
                            >
                                Folk krever at han blir
                            </Navn>
                        </>
                    )}
                </>
            );
        }
    }
}

/** Grensene trekkes opp: Storbritannia og Frankrike deler området. */
function Streker({ p }: { p: GeoProjection }) {
    const { geographies } = useFilmVerden();
    const sti = geoPath(p);
    const valgt = geographies.filter((g) =>
        [ID.syria, ID.libanon, ID.jordan, ID.irak, ID.israel, ID.palestina].includes(Number(g.id))
    );
    const q = (ll: LL) => p(ll) as [number, number];
    return (
        <>
            {valgt.map((g, i) => (
                <motion.path
                    key={`${g.id}-${i}`}
                    d={sti(g as never) ?? ''}
                    fill="none"
                    stroke="#1f2937"
                    strokeWidth={6}
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6, delay: 0.2 + i * 0.2 }}
                />
            ))}
            <Navn xy={q([44.8, 27.2])} str={34} farge="#1f2937" forsinkelse={1.4}>
                Nye grenser, tegnet av andre
            </Navn>
        </>
    );
}

/** Fint kart (seksdager): fargelegg Sinai, Gaza, Vestbredden og Golan. */
function Tatt({
    beat,
    p,
    egyptD,
    palD,
}: {
    beat: number;
    p: GeoProjection;
    egyptD: string;
    palD: string;
}) {
    const sti = geoPath(p);
    const ring = (r: LL[]) => sti({ type: 'Polygon', coordinates: [[...r, r[0]]] } as never) ?? '';
    if (beat < 2) return null;
    return (
        <g>
            <defs>
                <clipPath id="panarabisk-sinai">
                    <path d={ring(SINAI_KLIPP)} />
                </clipPath>
                <clipPath id="panarabisk-gaza">
                    <path d={ring(GAZA_KLIPP)} />
                </clipPath>
                <clipPath id="panarabisk-vest">
                    <path d={ring(VEST_KLIPP)} />
                </clipPath>
            </defs>
            <motion.path
                d={egyptD}
                fill={TATT}
                clipPath="url(#panarabisk-sinai)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.2 }}
            />
            <motion.path
                d={palD}
                fill={TATT}
                stroke="#1e3a8a"
                strokeWidth={2}
                clipPath="url(#panarabisk-gaza)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.4 }}
            />
            {beat >= 3 && (
                <>
                    <motion.path
                        d={palD}
                        fill={TATT}
                        stroke="#1e3a8a"
                        strokeWidth={2}
                        clipPath="url(#panarabisk-vest)"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.9, delay: 0.2 }}
                    />
                    <motion.path
                        d={ring(GOLAN)}
                        fill={TATT}
                        stroke="#1e3a8a"
                        strokeWidth={2}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.9, delay: 0.6 }}
                    />
                </>
            )}
        </g>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    union: [
        'Damaskus, februar 1958',
        'To land blir ett',
        'Mange tror: flere blir med',
        'Drømmen: ett folk, én stat',
        'September 1961',
    ],
    drommen: [
        'Arabisk nasjonalisme',
        'Nasjon: folk som hører sammen',
        'Panarabisme: pan = alle',
        'Fra Marokko til Irak',
        'Bindemiddel: språket',
        'Michel Aflaq, Baath-partiet',
    ],
    opproret: [
        'Osmanerriket',
        'Første verdenskrig: opprør',
        'Mekka og Medina',
        'Stormaktene sier nei',
        '1924',
        'Etter første verdenskrig',
    ],
    seksdager: [
        'Juni 1967',
        'Seks dager med krig',
        'Tatt fra Egypt',
        'Tatt fra Jordan og Syria',
        'Et enormt nederlag',
        'Nasser blir sittende',
    ],
};

export function PanarabiskKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus && props.modus in UTSNITT ? props.modus : 'union';
    const { geographies } = useFilmVerden(modus === 'seksdager' ? UTSNITT.seksdager : undefined);
    const p = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 40],
                    [B - 40, H - 40],
                ],
                { type: 'MultiPoint', coordinates: UTSNITT[modus] } as never
            ),
        [modus]
    );
    const sti = useMemo(() => geoPath(p), [p]);
    const fyll = farger(modus, beat);
    const finn = (id: number) => {
        const g = geographies.find((x) => Number(x.id) === id);
        return g ? (sti(g as never) ?? '') : '';
    };
    const egyptD = modus === 'seksdager' ? finn(ID.egypt) : '';
    const palD = modus === 'seksdager' ? finn(ID.palestina) : '';
    const landD = useMemo(
        () => geographies.map((g) => sti(g as never) ?? '').join(' '),
        [geographies, sti]
    );
    const linjer = OVERSKRIFT[modus];
    const tittel = linjer[Math.min(beat, linjer.length - 1)];
    const brikker: string[] = [];
    if (modus === 'drommen' && beat === 1)
        brikker.push('samme språk', 'samme historie', 'samme kultur');
    if (modus === 'drommen' && beat === 4)
        brikker.push('språket, ikke religionen', 'muslimer og kristne');
    if (modus === 'drommen' && beat === 5) brikker.push('Michel Aflaq var kristen');
    if (modus === 'union' && beat >= 1 && beat <= 3) brikker.push('Den forente arabiske republikk');
    if (modus === 'opproret' && beat === 5)
        brikker.push('Storbritannia og Frankrike deler opp området');
    if (modus === 'seksdager' && beat >= 2 && beat <= 3) brikker.push('tatt av Israel i 1967');

    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <filter id="panarabisk-blur" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="22" />
                    </filter>
                    <clipPath id="panarabisk-land">
                        <path d={landD} />
                    </clipPath>
                </defs>
                {geographies.map((g, i) => {
                    const id = Number(g.id);
                    return (
                        <motion.path
                            key={`${g.id ?? 'x'}-${i}`}
                            d={sti(g as never) ?? undefined}
                            initial={false}
                            animate={{ fill: fyll[id] ?? LAND }}
                            transition={{ duration: 0.9 }}
                            stroke="#a8a29e"
                            strokeWidth={1.2}
                        />
                    );
                })}
                {modus === 'seksdager' && <Tatt beat={beat} p={p} egyptD={egyptD} palD={palD} />}
                <g key={`${modus}-${beat}`}>
                    <Lag modus={modus} beat={beat} p={p} />
                </g>
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${modus}-${tittel}`}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-[5%] left-[4%] px-5 py-2 rounded-2xl bg-white/95 shadow-xl font-display font-black text-3xl text-slate-900"
                >
                    {tittel}
                </motion.div>
            </AnimatePresence>
            {brikker.length > 0 && (
                <div
                    className="absolute bottom-[5%] left-[4%] flex flex-wrap gap-3 text-2xl font-bold"
                    key={`${modus}-b${beat}`}
                >
                    {brikker.map((t, i) => (
                        <motion.span
                            key={t}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + i * 0.35 }}
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 shadow text-slate-900"
                        >
                            {modus === 'seksdager' && (
                                <span
                                    className="w-5 h-5 rounded-full"
                                    style={{ background: TATT }}
                                />
                            )}
                            {t}
                        </motion.span>
                    ))}
                </div>
            )}
        </div>
    );
}
