import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { KRIM, rammePunkter, type LngLat } from '../../kart/grenser';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';

/**
 * Kartet i sanksjonsfilmen, i fire moduser:
 * «hvem»: verden. Sikkerhetsrådet binder alle FN-land, Norges lov fra 1968, EU, og Norge som
 *   følger EU og USA mot Russland etter Krim.
 * «sorafrika»: Sør-Afrika, apartheid og våpenembargoen fra 1963 til 1986, med årene som kort.
 * «russland»: Europa i 2022. Angrepet, landene som setter inn sanksjoner, og Norges handel.
 * «inntekter»: kartet dempes, og et kort viser olje og gass i statens inntekter (Becker).
 */

const B = 1600;
const H = 900;
type Modus = 'hvem' | 'sorafrika' | 'russland' | 'inntekter';

const NORGE = 578;
const USA = 840;
const RUSSLAND = 643;
const UKRAINA = 804;
const SOR_AFRIKA = 710;
const EU = new Set([
    40, 56, 100, 191, 196, 203, 208, 233, 246, 250, 276, 300, 348, 372, 380, 428, 440, 442, 470,
    528, 616, 620, 642, 703, 705, 724, 752,
]);

const HAV = '#cfe3f0';
const LAND = '#ece6d8';
const KANT = '#b9ad92';
const BLA = '#3b82f6';
const LYSBLA = '#93c5fd';
const GUL = '#facc15';
const ROD = '#dc2626';

const SOR_UTSNITT: Utsnitt = [
    [4, -37],
    [56, -15],
];

function lagProjeksjon(modus: Modus) {
    if (modus === 'sorafrika') {
        return geoMercator().fitExtent(
            [
                [20, 130],
                [B - 20, H - 20],
            ],
            rammePunkter(SOR_UTSNITT[0], SOR_UTSNITT[1]) as never
        );
    }
    if (modus === 'hvem') {
        return geoNaturalEarth1().fitExtent(
            [
                [30, 120],
                [B - 30, H - 20],
            ],
            rammePunkter([-168, -56], [180, 78]) as never
        );
    }
    return geoNaturalEarth1()
        .rotate([-30, 0])
        .fitExtent(
            [
                [20, 120],
                [B - 20, H - 10],
            ],
            rammePunkter([-14, 36], [72, 71]) as never
        );
}

function landFarge(modus: Modus, beat: number, id: number): string {
    if (modus === 'hvem') {
        if (beat === 2) return BLA;
        if (beat === 3) return id === NORGE ? GUL : LYSBLA;
        if (beat === 4) return EU.has(id) ? BLA : LAND;
        if (beat >= 5) {
            if (id === RUSSLAND) return ROD;
            if (id === NORGE) return GUL;
            if (EU.has(id) || id === USA) return BLA;
        }
        return LAND;
    }
    if (modus === 'sorafrika') {
        if (id === SOR_AFRIKA) return beat >= 4 ? '#fca5a5' : '#fcd34d';
        return LAND;
    }
    if (modus === 'russland') {
        if (id === RUSSLAND) return '#f87171';
        if (id === UKRAINA) return GUL;
        if (beat >= 1 && id === NORGE) return '#7c3aed';
        if (beat >= 1 && EU.has(id)) return BLA;
        return LAND;
    }
    // inntekter
    if (id === RUSSLAND) return '#fca5a5';
    return '#e7e5e4';
}

export function SanksjonerKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'hvem';
    const { geographies } = useFilmVerden(modus === 'sorafrika' ? SOR_UTSNITT : undefined);
    const projeksjon = useMemo(() => lagProjeksjon(modus), [modus]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LngLat) => projeksjon(ll) as [number, number];
    const visKrim = (modus === 'hvem' && beat >= 5) || modus === 'russland';

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <marker
                        id="sank-pil"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="3"
                        markerHeight="3"
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#92400e" />
                    </marker>
                    <marker
                        id="sank-pil-rod"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="3"
                        markerHeight="3"
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill={ROD} />
                    </marker>
                </defs>
                <Land
                    geographies={geographies}
                    sti={sti}
                    farge={(id) => landFarge(modus, beat, id)}
                    nokkel={`${modus}-${beat}`}
                />
                {visKrim && (
                    <path
                        d={sti(KRIM as never) ?? ''}
                        fill={modus === 'hvem' ? ROD : '#f87171'}
                        stroke={KANT}
                        strokeWidth={1}
                    />
                )}
                {modus === 'hvem' && <Hvem beat={beat} p={p} />}
                {modus === 'sorafrika' && <SorAfrika beat={beat} p={p} />}
                {modus === 'russland' && <Russland beat={beat} p={p} />}
            </svg>

            {modus === 'sorafrika' && (
                <>
                    <Oversiktskart
                        utsnitt={[
                            [15, -35],
                            [33, -22],
                        ]}
                        omrade={[
                            [-20, -38],
                            [55, 38],
                        ]}
                        synlig={beat <= 1}
                        etikett="Afrika"
                        plassering="nede-venstre"
                    />
                    <Arstall beat={beat} />
                </>
            )}
            {modus === 'hvem' && beat === 1 && (
                <Kort plass={{ left: '50%', bottom: '8%' }} sentrert bredde={620}>
                    <div className="font-display font-black text-3xl text-slate-900">
                        FNs sikkerhetsråd
                    </div>
                    <div className="font-display font-bold text-2xl text-slate-700 mt-1">
                        kan vedta sanksjoner etter kapittel VII i FN-pakten
                    </div>
                </Kort>
            )}
            {modus === 'russland' && beat >= 2 && <Handel beat={beat} />}
            {modus === 'russland' && beat === 1 && (
                <Kort plass={{ left: '3%', bottom: '7%' }} bredde={420}>
                    <div className="font-display font-black text-2xl text-blue-800">
                        EU, USA og mange andre land
                    </div>
                    <div className="font-display font-bold text-2xl text-slate-700 mt-1">
                        Norge slutter seg til
                    </div>
                </Kort>
            )}
            {modus === 'inntekter' && <Inntekter beat={beat} />}

            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...brikke(modus, beat)} />
            </AnimatePresence>
        </div>
    );
}

function brikke(modus: Modus, beat: number): { tekst: string; farge?: 'rod' | 'mork' | 'bla' } {
    const lister: Record<Modus, { tekst: string; farge?: 'rod' | 'mork' | 'bla' }[]> = {
        hvem: [
            { tekst: 'Som regel bestemmer hvert land selv' },
            { tekst: 'Ett viktig unntak', farge: 'bla' },
            { tekst: 'Da må alle land i FN følge dem', farge: 'bla' },
            { tekst: 'Norge: egen lov siden 1968' },
            { tekst: 'Sikkerhetsrådet uenige? Grupper som EU', farge: 'bla' },
            { tekst: 'Norge følger EU og USA: Russland, 2014', farge: 'mork' },
        ],
        sorafrika: [
            { tekst: 'Sør-Afrika: et hvitt mindretall styrer' },
            { tekst: 'Apartheid: adskilt ved lov', farge: 'mork' },
            { tekst: '1963: FN ber om stopp i våpensalg. Frivillig.' },
            { tekst: '1976: opprøret i Soweto', farge: 'rod' },
            { tekst: 'November 1977: våpenembargo alle må følge', farge: 'rod' },
            { tekst: '1986: også deler via andre land', farge: 'rod' },
        ],
        russland: [
            { tekst: 'Februar 2022: fullskala angrep på Ukraina', farge: 'rod' },
            { tekst: 'Harde sanksjoner mot Russland', farge: 'bla' },
            { tekst: 'Norges handel med Russland' },
            { tekst: 'Juni 2022: forbud mot russisk olje', farge: 'rod' },
            { tekst: 'Fra desember 2022: i praksis ingen russisk olje', farge: 'mork' },
        ],
        inntekter: [
            { tekst: 'Har sanksjonene virket?', farge: 'mork' },
            { tekst: 'Økonomen Torbjörn Becker mener:' },
            { tekst: 'Becker: olje og gass i statens inntekter' },
            { tekst: 'Becker: olje og gass i statens inntekter' },
            { tekst: 'Siden 2022: flere tall er ikke lagt fram', farge: 'mork' },
            { tekst: 'Beckers spørsmål', farge: 'mork' },
        ],
    };
    const l = lister[modus];
    return l[Math.min(beat, l.length - 1)];
}

type P = (ll: LngLat) => [number, number];

function Hvem({ beat, p }: { beat: number; p: P }) {
    return (
        <g>
            {beat === 2 && <Etikett pos={[B / 2, 830]} tekst="Alle landene i FN" farge="#1e3a8a" />}
            {beat === 3 && (
                <>
                    <Ring pos={p([10, 62])} r={40} farge="#a16207" />
                    <Etikett pos={p([10, 62])} dy={-70} tekst="Norge" farge="#713f12" />
                </>
            )}
            {beat === 4 && <Etikett pos={p([14, 47])} dy={-110} tekst="EU" stor farge="#1e3a8a" />}
            {beat >= 5 && (
                <>
                    <Etikett pos={p([-100, 40])} tekst="USA" stor farge="#1e3a8a" />
                    <Etikett pos={p([10, 62])} dy={-50} tekst="Norge" liten farge="#713f12" />
                    <Etikett pos={p([95, 62])} tekst="Russland" stor farge="#991b1b" />
                    <Etikett pos={p([34, 45])} dy={50} tekst="Krim, 2014" liten farge="#991b1b" />
                </>
            )}
        </g>
    );
}

function SorAfrika({ beat, p }: { beat: number; p: P }) {
    const midt = p([24.5, -29.5]);
    const soweto = p([27.86, -26.26]);
    const tingene = ['Våpen', 'Ammunisjon', 'Militære kjøretøy', 'Reservedeler'];
    return (
        <g>
            <Etikett pos={midt} dy={beat >= 4 ? 0 : 20} tekst="SØR-AFRIKA" stor farge="#78350f" />
            {beat === 1 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                    <rect x={1010} y={250} width={520} height={150} rx={20} fill="#ffffff" />
                    <text x={1040} y={312} fontSize={38} fontWeight={800} fill="#0f172a">
                        Svarte og hvite: adskilt
                    </text>
                    <text x={1040} y={366} fontSize={38} fontWeight={800} fill="#b91c1c">
                        Flertallet: ingen stemme
                    </text>
                </motion.g>
            )}
            {beat >= 3 && (
                <g>
                    <circle cx={soweto[0]} cy={soweto[1]} r={13} fill={ROD} stroke="#fff" strokeWidth={4} />
                    {beat === 3 && (
                        <Etikett pos={soweto} dy={-46} tekst="Soweto" farge="#991b1b" />
                    )}
                </g>
            )}
            {beat === 4 && (
                <g>
                    {tingene.map((t, i) => {
                        const vinkel = -Math.PI * 0.85 + i * (Math.PI * 0.56);
                        const x = midt[0] + Math.cos(vinkel) * 330;
                        const y = midt[1] + Math.sin(vinkel) * 220;
                        const bredde = t.length * 19 + 90;
                        return (
                            <motion.g
                                key={t}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + i * 0.25 }}
                            >
                                <rect
                                    x={x - bredde / 2}
                                    y={y - 34}
                                    width={bredde}
                                    height={68}
                                    rx={16}
                                    fill="#ffffff"
                                    stroke={ROD}
                                    strokeWidth={4}
                                />
                                <g stroke={ROD} strokeWidth={7} strokeLinecap="round">
                                    <line x1={x - bredde / 2 + 22} y1={y - 14} x2={x - bredde / 2 + 50} y2={y + 14} />
                                    <line x1={x - bredde / 2 + 50} y1={y - 14} x2={x - bredde / 2 + 22} y2={y + 14} />
                                </g>
                                <text
                                    x={x - bredde / 2 + 66}
                                    y={y + 12}
                                    fontSize={34}
                                    fontWeight={800}
                                    fill="#0f172a"
                                >
                                    {t}
                                </text>
                            </motion.g>
                        );
                    })}
                </g>
            )}
            {beat >= 5 && (
                <g>
                    {[
                        { fra: [8, -24] as LngLat, til: [15.5, -27] as LngLat },
                        { fra: [44, -27] as LngLat, til: [34, -28.5] as LngLat },
                    ].map((pil, i) => {
                        const a = p(pil.fra);
                        const b = p(pil.til);
                        const mx = (a[0] + b[0]) / 2;
                        const my = (a[1] + b[1]) / 2;
                        return (
                            <g key={i}>
                                <motion.path
                                    d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`}
                                    stroke="#92400e"
                                    strokeWidth={12}
                                    strokeLinecap="round"
                                    markerEnd="url(#sank-pil)"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1, delay: 0.3 }}
                                />
                                <motion.g
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 1.3 }}
                                >
                                    <circle cx={mx} cy={my} r={34} fill="#ffffff" stroke={ROD} strokeWidth={6} />
                                    <g stroke={ROD} strokeWidth={9} strokeLinecap="round">
                                        <line x1={mx - 15} y1={my - 15} x2={mx + 15} y2={my + 15} />
                                        <line x1={mx + 15} y1={my - 15} x2={mx - 15} y2={my + 15} />
                                    </g>
                                </motion.g>
                            </g>
                        );
                    })}
                    <Etikett pos={p([11, -20.5])} tekst="via andre land" liten farge="#92400e" />
                </g>
            )}
        </g>
    );
}

/** Årene i Sør-Afrika-scenen som kort langs høyre kant, ett nytt per beat. */
function Arstall({ beat }: { beat: number }) {
    const ar: { ar: string; tekst: string; fraBeat: number; rod?: boolean }[] = [
        { ar: '1963', tekst: 'FN ber om stopp: frivillig', fraBeat: 2 },
        { ar: '1976', tekst: 'Opprøret i Soweto', fraBeat: 3, rod: true },
        { ar: '1977', tekst: 'Embargo alle må følge', fraBeat: 4, rod: true },
        { ar: '1986', tekst: 'Utvidet', fraBeat: 5, rod: true },
    ];
    return (
        <div
            className="absolute flex flex-col gap-2"
            style={{ right: '2.5%', top: '20%', width: 330 }}
        >
            {ar
                .filter((a) => beat >= a.fraBeat)
                .map((a) => (
                    <motion.div
                        key={a.ar}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="rounded-xl bg-white/95 shadow-lg px-4 py-2"
                        style={{ borderLeft: `8px solid ${a.rod ? ROD : '#64748b'}` }}
                    >
                        <div className="font-display font-black text-2xl text-slate-900">
                            {a.ar}
                        </div>
                        <div className="font-display font-bold text-xl text-slate-700">
                            {a.tekst}
                        </div>
                    </motion.div>
                ))}
        </div>
    );
}

function Russland({ beat, p }: { beat: number; p: P }) {
    const fra = p([34, 60]);
    const til = p([11, 60.5]);
    return (
        <g>
            <Etikett pos={p([48, 58])} tekst="RUSSLAND" stor farge="#991b1b" />
            <Etikett pos={p([31.5, 48.8])} tekst="Ukraina" farge="#713f12" />
            {beat >= 1 && <Etikett pos={p([10, 49])} tekst="EU" stor farge="#1e3a8a" />}
            {beat >= 1 && <Etikett pos={p([9.5, 63.5])} dy={-10} tekst="Norge" farge="#5b21b6" />}
            {beat >= 2 && (
                <motion.path
                    d={`M ${fra[0]} ${fra[1]} Q ${(fra[0] + til[0]) / 2} ${fra[1] - 120} ${til[0] + 30} ${til[1] - 10}`}
                    fill="none"
                    stroke="#92400e"
                    strokeWidth={beat >= 4 ? 4 : 18}
                    strokeLinecap="round"
                    markerEnd="url(#sank-pil)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1, opacity: beat >= 4 ? 0.35 : 1 }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                />
            )}
        </g>
    );
}

/** Kortet om handelen: varer fra Russland i 2021, så oljeforbudet. */
function Handel({ beat }: { beat: number }) {
    return (
        <Kort plass={{ left: '3%', bottom: '6%' }} bredde={540}>
            {beat === 2 && (
                <>
                    <div className="font-display font-bold text-2xl text-slate-600">
                        2021: Norge kjøpte varer fra Russland for
                    </div>
                    <div className="font-display font-black text-5xl text-amber-800 mt-1">
                        21,9 milliarder kr
                    </div>
                </>
            )}
            {beat >= 3 && (
                <div className="flex items-center gap-4">
                    <Fat stopp />
                    <div>
                        <div className="font-display font-black text-3xl text-slate-900">
                            Russisk olje
                        </div>
                        <div className="font-display font-bold text-2xl text-red-700">
                            {beat === 3 ? 'Forbudt fra juni 2022' : 'I praksis ikke kjøpt siden desember 2022'}
                        </div>
                    </div>
                </div>
            )}
        </Kort>
    );
}

function Fat({ stopp }: { stopp?: boolean }) {
    return (
        <svg width={90} height={100} viewBox="0 0 90 100">
            <rect x={15} y={10} width={60} height={80} rx={10} fill="#1f2937" />
            <rect x={15} y={30} width={60} height={6} fill="#4b5563" />
            <rect x={15} y={64} width={60} height={6} fill="#4b5563" />
            {stopp && (
                <g stroke={ROD} strokeWidth={10} strokeLinecap="round">
                    <line x1={8} y1={8} x2={82} y2={92} />
                    <line x1={82} y1={8} x2={8} y2={92} />
                </g>
            )}
        </svg>
    );
}

/** Kakediagram som glir fra én andel til en annen. */
function Kake({ andel }: { andel: number }) {
    const [vist, setVist] = useState(0);
    useEffect(() => {
        const c = animate(vist, andel, {
            duration: 1.4,
            delay: 0.4,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: setVist,
        });
        return () => c.stop();
        // Starter fra der den står; bare målet styrer animasjonen.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [andel]);
    const r = 120;
    const a = Math.max(0.0001, Math.min(0.9999, vist)) * Math.PI * 2;
    const x = 140 + Math.sin(a) * r;
    const y = 140 - Math.cos(a) * r;
    const stor = a > Math.PI ? 1 : 0;
    return (
        <svg width={280} height={280} viewBox="0 0 280 280">
            <circle cx={140} cy={140} r={r} fill="#e2e8f0" stroke="#ffffff" strokeWidth={4} />
            <path
                d={`M 140 140 L 140 ${140 - r} A ${r} ${r} 0 ${stor} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z`}
                fill="#92400e"
            />
        </svg>
    );
}

function Inntekter({ beat }: { beat: number }) {
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: '22%' }}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={beat <= 1 ? 'a' : beat <= 3 ? 'kake' : `b${beat}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="rounded-3xl bg-white/95 shadow-2xl px-8 py-6"
                    style={{ width: 760 }}
                >
                    {beat === 0 && (
                        <div className="flex flex-col gap-3">
                            <Linje tegn="=" tekst="Russlands økonomi har ikke brutt sammen" />
                            <Linje tegn="!" tekst="Krigen har fortsatt" rod />
                        </div>
                    )}
                    {beat === 1 && (
                        <div className="font-display font-black text-4xl text-slate-900 leading-tight">
                            Sanksjonene rammer hardere enn de offisielle tallene viser
                        </div>
                    )}
                    {(beat === 2 || beat === 3) && (
                        <div className="flex items-center gap-6">
                            <Kake andel={beat === 2 ? 0.5 : 0.25} />
                            <div>
                                <div className="font-display font-bold text-2xl text-slate-600">
                                    Olje og gass, del av statens inntekter
                                </div>
                                <div className="font-display font-black text-4xl text-amber-800 mt-2">
                                    {beat === 2 ? 'Før: om lag halvparten' : 'Så: om lag en fjerdedel'}
                                </div>
                            </div>
                        </div>
                    )}
                    {beat === 4 && (
                        <div>
                            <div className="font-display font-black text-3xl text-slate-900">
                                Russlands tall: ikke lagt fram
                            </div>
                            {[0.9, 0.6, 0.8, 0.5].map((b, i) => (
                                <div key={i} className="flex items-center gap-3 mt-3">
                                    <div className="h-5 rounded bg-slate-300" style={{ width: 180 }} />
                                    <motion.div
                                        className="h-8 rounded border-4 border-dashed border-slate-400 flex items-center justify-center font-black text-xl text-slate-500"
                                        style={{ width: 420 * b }}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.4 + i * 0.25, duration: 0.6 }}
                                    >
                                        ?
                                    </motion.div>
                                </div>
                            ))}
                            <div className="font-display font-bold text-2xl text-slate-600 mt-3">
                                Vanskelig å se hvordan det står til
                            </div>
                        </div>
                    )}
                    {beat >= 5 && (
                        <div className="flex flex-col gap-4">
                            <Linje tegn="✕" tekst="Stopper sanksjonene krigen over natta?" rod />
                            <Linje tegn="?" tekst="Blir krigen vanskeligere å betale over tid?" />
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function Linje({ tegn, tekst, rod }: { tegn: string; tekst: string; rod?: boolean }) {
    return (
        <div className="flex items-center gap-4">
            <div
                className={`flex items-center justify-center rounded-full font-black text-3xl text-white ${rod ? 'bg-red-600' : 'bg-slate-700'}`}
                style={{ width: 56, height: 56, flexShrink: 0 }}
            >
                {tegn}
            </div>
            <div className="font-display font-black text-3xl text-slate-900">{tekst}</div>
        </div>
    );
}

function Kort({
    plass,
    bredde,
    sentrert,
    children,
}: {
    plass: Record<string, string>;
    bredde: number;
    sentrert?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="absolute" style={{ ...plass, transform: sentrert ? 'translateX(-50%)' : undefined }}>
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="rounded-2xl bg-white/95 shadow-xl px-6 py-4"
                style={{ width: bredde }}
            >
                {children}
            </motion.div>
        </div>
    );
}

function Ring({ pos, r, farge }: { pos: [number, number]; r: number; farge: string }) {
    return (
        <circle cx={pos[0]} cy={pos[1]} r={r} fill="none" stroke={farge} strokeWidth={6}>
            <animate attributeName="r" values={`${r};${r * 1.3};${r}`} dur="1.8s" repeatCount="indefinite" />
        </circle>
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

function Etikett({
    pos,
    tekst,
    farge = '#0f172a',
    stor,
    liten,
    dy = 0,
}: {
    pos: [number, number];
    tekst: string;
    farge?: string;
    stor?: boolean;
    liten?: boolean;
    dy?: number;
}) {
    return (
        <motion.text
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            x={pos[0]}
            y={pos[1] + dy}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={stor ? 56 : liten ? 34 : 42}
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
