import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { SvgKort, Vis } from './felles';

/**
 * Kartene i Kelterne-filmen. Fem moduser:
 *  - stammer: hvor det bodde folk som snakket keltisk, og hva som bandt dem sammen
 *  - krig:    Roma 390 fvt, Delfi 279 fvt og Caesars erobring av Gallia
 *  - sprak:   de fire språkene som lever i dag
 *  - spredning: fra nord for Alpene til De britiske øyer (brukt av KelterneTid)
 *  - romersk: fram mot år 100 evt (brukt av KelterneLandsby)
 * Områdene er omtrentlige og tegnet som uskarpe skyer. Landene er dagens.
 */

type Modus = 'stammer' | 'krig' | 'sprak' | 'spredning' | 'romersk';
type LngLat = [number, number];
type XY = [number, number];

const B = 1600;
const H = 900;
const SPRAK_UTSNITT: Utsnitt = [
    [-19, 46.6],
    [9, 59.8],
];
const RAMME: Record<Modus, [LngLat, LngLat]> = {
    stammer: [
        [-14, 34.5],
        [41, 60],
    ],
    spredning: [
        [-14, 40],
        [27, 58.5],
    ],
    romersk: [
        [-14, 34.5],
        [41, 60],
    ],
    krig: [
        [-9, 35],
        [31, 53.5],
    ],
    sprak: SPRAK_UTSNITT,
};
const GRONN = '#3f7d4e';
const ROD = '#b91c1c';

const Land = memo(function Land({ geographies, sti }: { geographies: unknown[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill="#efe5cd"
                    stroke="#b3a585"
                    strokeWidth={1.4}
                />
            ))}
        </>
    );
});

/** Uskarpt område. */
function Sky({
    pt,
    sted,
    rx,
    ry,
    rot = 0,
    farge = GRONN,
    styrke = 0.72,
    forsinkelse = 0,
}: {
    pt: (l: LngLat) => XY;
    sted: LngLat;
    rx: number;
    ry: number;
    rot?: number;
    farge?: string;
    styrke?: number;
    forsinkelse?: number;
}) {
    const [x, y] = pt(sted);
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: styrke }}
            transition={{ duration: 1.1, delay: forsinkelse }}
        >
            <ellipse
                cx={x}
                cy={y}
                rx={rx}
                ry={ry}
                fill={farge}
                transform={`rotate(${rot} ${x} ${y})`}
                filter="url(#kelt-sky)"
            />
        </motion.g>
    );
}

function Navn({
    xy,
    tekst,
    str = 38,
    farge = '#1f2937',
}: {
    xy: XY;
    tekst: string;
    str?: number;
    farge?: string;
}) {
    return (
        <text
            x={xy[0]}
            y={xy[1]}
            textAnchor="middle"
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#fffdf7"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** Liten høvding eller dronning ved en stamme. */
function Leder({ xy, dronning }: { xy: XY; dronning?: boolean }) {
    return (
        <g style={{ transform: `translate(${xy[0]}px, ${xy[1]}px)` }}>
            <circle
                r={58}
                fill="#fffdf7"
                stroke={dronning ? '#7c3aed' : '#7c4f28'}
                strokeWidth={6}
            />
            <g transform="scale(1.3)">
                <path
                    d={
                        dronning
                            ? 'M-19,-10 Q-30,24 -20,28 L20,28 Q30,24 19,-10 Z'
                            : 'M-16,-12 L-16,4 L16,4 L16,-12 Z'
                    }
                    fill={dronning ? '#b5652b' : '#8a4f24'}
                />
                <path
                    d="M-26,34 Q-24,18 0,17 Q24,18 26,34 Z"
                    fill={dronning ? '#7c3aed' : '#2f5d50'}
                />
                <circle r={15} cy={-2} fill="#e0b08a" />
                <circle r={2.2} cx={-5} cy={-4} fill="#1f2937" />
                <circle r={2.2} cx={5} cy={-4} fill="#1f2937" />
                {!dronning && (
                    <path d="M-14,2 Q-12,24 0,25 Q12,24 14,2 Q0,10 -14,2 Z" fill="#8a4f24" />
                )}
                <path
                    d="M-16,-16 L-18,-32 L-8,-23 L0,-35 L8,-23 L18,-32 L16,-16 Z"
                    fill={dronning ? '#e8b54a' : 'none'}
                />
                {!dronning && (
                    <path d="M-16,-7 Q-14,-22 0,-22 Q14,-22 16,-7 Q0,-14 -16,-7 Z" fill="#8a4f24" />
                )}
                <path
                    d="M-11,24 Q0,34 11,24"
                    fill="none"
                    stroke="#e8b54a"
                    strokeWidth={5}
                    strokeLinecap="round"
                />
            </g>
        </g>
    );
}

const STAMMER: LngLat[] = [
    [-7.8, 53.2],
    [-2.2, 52.6],
    [-5.2, 40.8],
    [-0.4, 47.6],
    [3.4, 45.2],
    [4.6, 49.4],
    [10.2, 48.6],
    [15.4, 47.6],
    [32.6, 39.6],
];

/** Hvilke stammer som er koblet sammen i siste beat. */
const BAND = [
    [0, 1],
    [1, 3],
    [3, 5],
    [3, 4],
    [4, 2],
    [5, 6],
    [4, 6],
    [6, 7],
    [7, 8],
];

function Stammer({ beat, pt }: { beat: number; pt: (l: LngLat) => XY }) {
    const p = STAMMER.map(pt);
    return (
        <>
            {/* Tyrkia i øst først, så resten vestover. */}
            <Sky pt={pt} sted={[32.6, 39.6]} rx={95} ry={52} />
            {beat >= 1 && (
                <>
                    <Sky pt={pt} sted={[13, 47.8]} rx={190} ry={62} rot={4} />
                    <Sky pt={pt} sted={[2.6, 47]} rx={165} ry={110} forsinkelse={0.4} />
                    <Sky pt={pt} sted={[-4.6, 41]} rx={105} ry={80} forsinkelse={0.8} />
                    <Sky pt={pt} sted={[-2.6, 53.6]} rx={70} ry={125} rot={-14} forsinkelse={1.1} />
                    <Sky pt={pt} sted={[-7.9, 53.2]} rx={62} ry={72} forsinkelse={1.3} />
                </>
            )}
            {beat <= 1 && (
                <Navn xy={[pt([32.6, 39.6])[0], pt([32.6, 39.6])[1] - 66]} tekst="Dagens Tyrkia" />
            )}
            {beat === 1 && (
                <>
                    <Navn xy={pt([-4.6, 40.4])} tekst="Spania" />
                    <Navn xy={[pt([-4.4, 57])[0], pt([-4.4, 57.2])[1]]} tekst="De britiske øyer" />
                </>
            )}
            {(beat === 2 || beat === 4) &&
                p.map(([x, y], i) => {
                    const r = [20, 26, 24, 30, 20, 34, 26, 20, 26][i];
                    return (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.12 }}
                        >
                            <circle
                                cx={x}
                                cy={y}
                                r={r}
                                fill="#fffdf7"
                                stroke={GRONN}
                                strokeWidth={8}
                            />
                        </motion.g>
                    );
                })}
            <Vis vis={beat === 2} forsinkelse={0.8}>
                <SvgKort
                    x={1180}
                    y={200}
                    b={600}
                    linjer={['Mange stammer,', 'aldri ett rike med én konge']}
                    farge={GRONN}
                />
            </Vis>
            {beat === 3 &&
                p.map((xy, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Leder xy={xy} dronning={i === 1} />
                    </motion.g>
                ))}
            <Vis vis={beat === 3} forsinkelse={0.9}>
                <SvgKort
                    x={1180}
                    y={200}
                    b={640}
                    linjer={['Høvding i hver stamme,', 'noen ganger en dronning']}
                    farge="#7c4f28"
                />
            </Vis>
            <Vis vis={beat === 4}>
                {BAND.map(([a, b]) => (
                    <path
                        key={`${a}-${b}`}
                        d={`M${p[a][0]},${p[a][1]} Q${(p[a][0] + p[b][0]) / 2},${(p[a][1] + p[b][1]) / 2 - 50} ${p[b][0]},${p[b][1]}`}
                        fill="none"
                        stroke="#e8a020"
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                ))}
                {['Språk', 'Håndverk', 'Guder'].map((o, i) => (
                    <SvgKort
                        key={o}
                        x={880 + i * 255}
                        y={190}
                        b={230}
                        linjer={[o]}
                        farge="#9a5b00"
                    />
                ))}
            </Vis>
        </>
    );
}

function By({ xy, navn, ar, farge }: { xy: XY; navn: string; ar: string; farge: string }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <circle cx={xy[0]} cy={xy[1]} r={36} fill={farge} opacity={0.25} />
            <circle cx={xy[0]} cy={xy[1]} r={16} fill={farge} stroke="#fff" strokeWidth={5} />
            <SvgKort x={xy[0] - 235} y={xy[1] + 14} b={360} linjer={[navn, ar]} farge={farge} />
        </motion.g>
    );
}

/** Buet pil fra a til b, med pilspiss. */
function Pil({ a, b, farge, bue = 0.2 }: { a: XY; b: XY; farge: string; bue?: number }) {
    const k: XY = [
        (a[0] + b[0]) / 2 + (b[1] - a[1]) * bue,
        (a[1] + b[1]) / 2 - (b[0] - a[0]) * bue,
    ];
    const v = Math.atan2(b[1] - k[1], b[0] - k[0]);
    const hjorne = (d: number) => `${b[0] - Math.cos(v + d) * 38},${b[1] - Math.sin(v + d) * 38}`;
    return (
        <g>
            <motion.path
                d={`M${a[0]},${a[1]} Q${k[0]},${k[1]} ${b[0] - Math.cos(v) * 24},${b[1] - Math.sin(v) * 24}`}
                fill="none"
                stroke={farge}
                strokeWidth={13}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4 }}
            />
            <motion.polygon
                points={`${b[0]},${b[1]} ${hjorne(0.55)} ${hjorne(-0.55)}`}
                fill={farge}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
            />
        </g>
    );
}

function Spredning({ pt }: { pt: (l: LngLat) => XY }) {
    const start = pt([10.5, 48.4]);
    return (
        <>
            <Sky pt={pt} sted={[10.5, 48.6]} rx={190} ry={75} />
            <Sky pt={pt} sted={[2.6, 47.6]} rx={170} ry={110} forsinkelse={0.7} styrke={0.6} />
            <Sky
                pt={pt}
                sted={[-3, 53.4]}
                rx={95}
                ry={170}
                rot={-12}
                forsinkelse={1.4}
                styrke={0.6}
            />
            <Sky pt={pt} sted={[-7.9, 53.2]} rx={80} ry={95} forsinkelse={1.7} styrke={0.6} />
            <Pil a={[start[0] - 60, start[1] - 40]} b={pt([-0.6, 52.2])} farge="#1f5132" />
            <Navn xy={[start[0] + 70, start[1] + 14]} tekst="Nord for Alpene" str={44} />
            <Vis vis forsinkelse={1.2}>
                <Navn xy={pt([-5.2, 55.6])} tekst="De britiske øyer" str={44} />
            </Vis>
            <SvgKort
                x={1200}
                y={150}
                b={640}
                linjer={['La Tène-tida:', 'da kelterne var sterkest']}
                farge="#2f6f5e"
                str={44}
            />
        </>
    );
}

function Romersk({ pt }: { pt: (l: LngLat) => XY }) {
    return (
        <>
            <Sky pt={pt} sted={[32.6, 39.6]} rx={95} ry={52} farge={ROD} />
            <Sky pt={pt} sted={[13, 47.8]} rx={190} ry={62} rot={4} farge={ROD} />
            <Sky pt={pt} sted={[2.6, 47]} rx={165} ry={110} farge={ROD} forsinkelse={0.3} />
            <Sky pt={pt} sted={[-4.6, 41]} rx={105} ry={80} farge={ROD} forsinkelse={0.5} />
            <Sky pt={pt} sted={[-1.9, 52.6]} rx={62} ry={70} farge={ROD} forsinkelse={0.8} />
            <Sky pt={pt} sted={[-4.6, 57.3]} rx={42} ry={38} styrke={0.95} />
            <Sky pt={pt} sted={[-7.9, 53.2]} rx={58} ry={66} styrke={0.95} />
            <Vis vis forsinkelse={0.6}>
                <SvgKort
                    x={1180}
                    y={130}
                    b={520}
                    linjer={['Fram mot år 100 evt']}
                    farge="#1f2937"
                    str={44}
                />
                <SvgKort
                    x={1180}
                    y={250}
                    b={520}
                    linjer={['Under romersk styre']}
                    farge={ROD}
                    str={42}
                />
                <SvgKort
                    x={1180}
                    y={360}
                    b={520}
                    linjer={['Fortsatt utenfor']}
                    farge={GRONN}
                    str={42}
                />
            </Vis>
        </>
    );
}

function Krig({ beat, pt }: { beat: number; pt: (l: LngLat) => XY }) {
    const roma = pt([12.5, 41.9]);
    const delfi = pt([22.5, 38.5]);
    return (
        <>
            {beat <= 2 && <Sky pt={pt} sted={[9, 48]} rx={330} ry={95} styrke={0.55} />}
            {beat <= 2 && <Navn xy={pt([7.5, 47.6])} tekst="Keltiske stammer" />}
            {beat === 2 && (
                <>
                    <circle
                        cx={roma[0]}
                        cy={roma[1]}
                        r={16}
                        fill={ROD}
                        stroke="#fff"
                        strokeWidth={5}
                    />
                    <circle
                        cx={delfi[0]}
                        cy={delfi[1]}
                        r={16}
                        fill={ROD}
                        stroke="#fff"
                        strokeWidth={5}
                    />
                </>
            )}
            {beat <= 1 && (
                <Pil a={pt([11, 46.4])} b={[roma[0], roma[1] - 24]} farge="#1f5132" bue={-0.15} />
            )}
            {beat <= 1 && <By xy={roma} navn="Roma plyndres" ar="390 fvt" farge={ROD} />}
            {beat === 1 && (
                <Pil a={pt([17, 46.6])} b={[delfi[0], delfi[1] - 24]} farge="#1f5132" bue={-0.15} />
            )}
            {beat === 1 && <By xy={delfi} navn="Delfi angripes" ar="279 fvt" farge={ROD} />}
            <Vis vis={beat === 2} forsinkelse={0.2}>
                <Navn xy={[roma[0], roma[1] + 62]} tekst="Romerne" farge={ROD} />
                <Navn xy={[delfi[0] + 10, delfi[1] - 32]} tekst="Grekerne" farge={ROD} />
                <SvgKort
                    x={800}
                    y={120}
                    b={860}
                    linjer={['Grekere og romere skrev:', 'modige helt til det ufornuftige']}
                    farge={ROD}
                    str={44}
                />
            </Vis>
            {beat === 3 && (
                <>
                    <Sky pt={pt} sted={[2.4, 47]} rx={200} ry={150} styrke={0.55} farge={ROD} />
                    <Sky
                        pt={pt}
                        sted={[8, 46.8]}
                        rx={90}
                        ry={40}
                        styrke={0.5}
                        farge={ROD}
                        forsinkelse={0.5}
                    />
                    <Navn xy={pt([2.6, 46.9])} tekst="GALLIA" str={64} farge="#7f1d1d" />
                    <circle
                        cx={roma[0]}
                        cy={roma[1]}
                        r={16}
                        fill={ROD}
                        stroke="#fff"
                        strokeWidth={5}
                    />
                    <Navn xy={[roma[0] + 70, roma[1] + 14]} tekst="Roma" />
                    <Vis vis forsinkelse={0.8}>
                        <SvgKort
                            x={1240}
                            y={210}
                            b={520}
                            linjer={['Caesar erobrer Gallia', '58-51 fvt']}
                            farge={ROD}
                        />
                    </Vis>
                </>
            )}
        </>
    );
}

const SPRAK: {
    navn: string;
    land: string;
    sted: LngLat;
    rx: number;
    ry: number;
    farge: string;
    kort: XY;
    fra: number;
}[] = [
    {
        navn: 'Irsk',
        land: 'Irland',
        sted: [-8.4, 53.3],
        rx: 100,
        ry: 110,
        farge: '#15803d',
        kort: [330, 480],
        fra: 1,
    },
    {
        navn: 'Skotsk-gælisk',
        land: 'Skottland',
        sted: [-5.4, 57.3],
        rx: 85,
        ry: 85,
        farge: '#1d4ed8',
        kort: [470, 130],
        fra: 1,
    },
    {
        navn: 'Walisisk',
        land: 'Wales',
        sted: [-3.8, 52.3],
        rx: 48,
        ry: 62,
        farge: '#b91c1c',
        kort: [1190, 430],
        fra: 2,
    },
    {
        navn: 'Bretonsk',
        land: 'Bretagne',
        sted: [-3.5, 48.2],
        rx: 75,
        ry: 36,
        farge: '#7c3aed',
        kort: [460, 770],
        fra: 2,
    },
];

function Sprak({ beat, pt }: { beat: number; pt: (l: LngLat) => XY }) {
    return (
        <>
            {SPRAK.map((s) => {
                const [x, y] = pt(s.sted);
                const naa = beat >= s.fra;
                return (
                    <g key={s.navn}>
                        <Sky
                            pt={pt}
                            sted={s.sted}
                            rx={s.rx}
                            ry={s.ry}
                            farge={naa ? s.farge : GRONN}
                            styrke={0.75}
                        />
                        {naa && (
                            <Vis vis forsinkelse={0.4}>
                                <path
                                    d={`M${x},${y} L${s.kort[0]},${s.kort[1]}`}
                                    stroke={s.farge}
                                    strokeWidth={5}
                                />
                                <circle
                                    cx={x}
                                    cy={y}
                                    r={11}
                                    fill={s.farge}
                                    stroke="#fff"
                                    strokeWidth={4}
                                />
                                <SvgKort
                                    x={s.kort[0]}
                                    y={s.kort[1]}
                                    b={340}
                                    linjer={[s.navn, s.land]}
                                    farge={s.farge}
                                    str={42}
                                />
                            </Vis>
                        )}
                    </g>
                );
            })}
            <Vis vis={beat === 0} forsinkelse={0.5}>
                <SvgKort
                    x={1190}
                    y={450}
                    b={520}
                    linjer={['Her lever keltiske', 'språk i dag']}
                    farge={GRONN}
                    str={46}
                />
            </Vis>
        </>
    );
}

export function KelterneKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'stammer';
    const { geographies } = useFilmVerden(modus === 'sprak' ? SPRAK_UTSNITT : undefined);
    const p = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: RAMME[modus] } as never
            ),
        [modus]
    );
    const sti = useMemo(() => geoPath(p), [p]);
    const pt = (l: LngLat) => p(l) as XY;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#a9cbdc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <filter id="kelt-sky" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation={20} />
                    </filter>
                </defs>
                <Land geographies={geographies} sti={sti} />
                {modus === 'stammer' && <Stammer beat={beat} pt={pt} />}
                {modus === 'krig' && <Krig beat={beat} pt={pt} />}
                {modus === 'spredning' && <Spredning pt={pt} />}
                {modus === 'romersk' && <Romersk pt={pt} />}
                {modus === 'sprak' && <Sprak beat={beat} pt={pt} />}
            </svg>
            <div
                className="absolute px-3 py-1 rounded-lg text-lg font-bold"
                style={{
                    [modus === 'krig' ? 'left' : 'right']: '2.5%',
                    bottom: '3%',
                    background: 'rgba(255,255,255,0.9)',
                    color: '#475569',
                }}
            >
                {(modus === 'krig' && beat <= 1) || modus === 'spredning'
                    ? 'Omtrentlig. Pilene viser ikke nøyaktig vei'
                    : 'Omtrentlige områder. Landene er dagens'}
            </div>
        </div>
    );
}
