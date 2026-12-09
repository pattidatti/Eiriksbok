import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Kartene i kirkesamfunn-filmen.
 *
 * - «roma»: Romerriket, øst (gresk, biskopene sammen) og vest (latin, paven i Roma). Halvdelene
 *   er uskarpe skyer, for artikkelen gir ingen grense mellom dem.
 * - «brudd»: 1054, Roma og Konstantinopel stenger hverandre ute. Katolsk og ortodoks.
 * - «reformasjon»: Zürich, Genève og Speyer. Bare punktene, ingen land fargelagt (Genève
 *   var ikke en del av Sveits den gangen, og artikkelen sier ikke noe om grensene).
 * - «norge»: Danmark-Norge, reformasjonen ovenfra i 1536, kirkeloven 1537, og Den norske
 *   kirke i dag.
 */

type Modus = 'roma' | 'brudd' | 'reformasjon' | 'norge';
type LL = [number, number];

const B = 1600;
const H = 900;
const NORGE = 578;
const DANMARK = 208;

const ROMA: LL = [12.5, 41.9];
const KONST: LL = [28.97, 41.01];
const ZURICH: LL = [8.54, 47.37];
const GENEVE: LL = [6.14, 46.2];
const SPEYER: LL = [8.43, 49.32];

const OPPSETT: Record<Modus, { ramme: [LL, LL]; hent?: Utsnitt }> = {
    roma: {
        ramme: [
            [-4, 30],
            [40, 50],
        ],
    },
    brudd: {
        ramme: [
            [-4, 30],
            [40, 50],
        ],
    },
    reformasjon: {
        ramme: [
            [0.5, 44.6],
            [16.5, 51.6],
        ],
        hent: [
            [0, 44],
            [17, 52],
        ],
    },
    norge: {
        ramme: [
            [-2, 53.6],
            [34, 71.4],
        ],
        hent: [
            [-12, 50],
            [42, 72],
        ],
    },
};

const BRIKKE: Record<Modus, string[]> = {
    roma: [
        '300-tallet: keiser Konstantin godtar kristendommen',
        'Kirken blir en egen organisasjon',
        'Øst: biskopene bestemmer sammen',
        'Vest: paven i Roma regnes som leder',
        'Halvdelene glir fra hverandre',
    ],
    brudd: [
        'Det store bruddet',
        'Paven og patriarken stenger hverandre ute',
        'To ord å kunne',
        'Vest: katolsk',
        'Øst: ortodoks',
    ],
    reformasjon: [
        'Zürich: Ulrich Zwingli',
        'Genève: Jean Calvin',
        'Speyer, 1529',
        'Protestanter. Selv: helst evangeliske',
    ],
    norge: [
        '1536: reformasjonen kommer ovenfra',
        'Norge mister statusen som eget rike',
        '1537: ny kirkelov',
        'Den norske kirke skilles fra staten',
        'Den norske kirke i 2024',
    ],
};

function Kort({ children, plass }: { children: ReactNode; plass: CSSProperties }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
            style={plass}
        >
            {children}
        </motion.div>
    );
}

const NEDE_V: CSSProperties = { left: '3%', bottom: '6%', maxWidth: '40%' };
const NEDE_H: CSSProperties = { right: '3%', bottom: '6%', maxWidth: '40%' };
const MIDT_H: CSSProperties = { right: '3%', top: '28%', maxWidth: '30%' };

const Liten = ({ children }: { children: ReactNode }) => (
    <div className="text-xl font-bold text-slate-500">{children}</div>
);
const Stor = ({ children, farge = FARGE.tekst }: { children: ReactNode; farge?: string }) => (
    <div className="text-3xl font-black" style={{ color: farge }}>
        {children}
    </div>
);

function Kortene({ modus, beat }: { modus: Modus; beat: number }) {
    const k = (key: string, plass: CSSProperties, innhold: ReactNode) => (
        <Kort key={key} plass={plass}>
            {innhold}
        </Kort>
    );
    let kort: ReactNode = null;
    if (modus === 'roma') {
        if (beat === 2)
            kort = k(
                'r2',
                NEDE_H,
                <>
                    <Liten>Øst:</Liten>
                    <Stor farge={FARGE.ortodoks}>biskopene bestemmer sammen</Stor>
                </>
            );
        if (beat === 3)
            kort = k(
                'r3',
                NEDE_V,
                <>
                    <Liten>Vest:</Liten>
                    <Stor farge={FARGE.katolsk}>paven i Roma regnes som leder</Stor>
                </>
            );
    }
    if (modus === 'brudd') {
        if (beat === 2)
            kort = k(
                'b2',
                NEDE_V,
                <>
                    <Liten>Patriark =</Liten>
                    <Stor>lederen for en av de store kirkene i øst</Stor>
                    <div className="h-3" />
                    <Liten>Ekskommunisere =</Liten>
                    <Stor>å stenge noen ute av kirken</Stor>
                </>
            );
        if (beat === 3)
            kort = k(
                'b3',
                NEDE_V,
                <>
                    <Liten>Vestkirken kaller seg</Liten>
                    <Stor farge={FARGE.katolsk}>katolsk = universell</Stor>
                </>
            );
        if (beat === 4)
            kort = k(
                'b4',
                NEDE_H,
                <>
                    <Liten>Østkirken samler seg om</Liten>
                    <Stor farge={FARGE.ortodoks}>ortodoks = rett lære</Stor>
                </>
            );
    }
    if (modus === 'reformasjon') {
        if (beat === 0)
            kort = k(
                's0',
                MIDT_H,
                <>
                    <Liten>Den reformerte greina</Liten>
                    <Stor farge={FARGE.reformert}>begynner i Sveits</Stor>
                </>
            );
        if (beat === 1)
            kort = k(
                's1',
                MIDT_H,
                <>
                    <Liten>Senere:</Liten>
                    <Stor farge={FARGE.reformert}>Jean Calvin i Genève</Stor>
                </>
            );
        if (beat === 2)
            kort = k(
                's2',
                MIDT_H,
                <>
                    <Liten>Riksdagen i Speyer, 1529:</Liten>
                    <Stor farge={FARGE.protestant}>her kommer navnet protestanter fra</Stor>
                </>
            );
        if (beat === 3)
            kort = k(
                's3',
                MIDT_H,
                <>
                    <Liten>Tilhengerne av reformasjonen protesterer mot:</Liten>
                    <Stor>et forbud mot å spre den videre</Stor>
                    <div className="h-3" />
                    <Liten>Selv kaller de seg helst:</Liten>
                    <Stor farge={FARGE.protestant}>evangeliske</Stor>
                </>
            );
    }
    if (modus === 'norge') {
        if (beat === 0)
            kort = k(
                'n0',
                MIDT_H,
                <>
                    <Liten>Den danske kongen</Liten>
                    <Stor farge="#b91c1c">Christian 3. innfører reformasjonen</Stor>
                </>
            );
        if (beat === 1)
            kort = k(
                'n1',
                MIDT_H,
                <>
                    <Liten>Før 1536:</Liten>
                    <Stor>nesten ingen i Norge kjemper for å forandre kirken</Stor>
                </>
            );
        if (beat === 2)
            kort = k(
                'n2',
                MIDT_H,
                <>
                    <Liten>Kirkeordinansen, 1537:</Liten>
                    <Stor>klostrene legges ned</Stor>
                    <Stor>kirkens eiendommer går til kongen</Stor>
                </>
            );
        if (beat === 3)
            kort = k(
                'n3',
                MIDT_H,
                <>
                    <Liten>Statskirken varer til</Liten>
                    <Stor>Grunnloven ble endret i 2012</Stor>
                    <div className="h-3" />
                    <Liten>1. januar 2017:</Liten>
                    <Stor farge={FARGE.luthersk}>Den norske kirke skilt fra staten</Stor>
                </>
            );
    }
    return <AnimatePresence mode="wait">{kort}</AnimatePresence>;
}

const Vis = ({ nar, children }: { nar: boolean; children: ReactNode }) =>
    nar ? (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    ) : null;

function Sted({
    p,
    navn,
    farge,
    anker = 'start',
    dy = 0,
}: {
    p: LL;
    navn: string;
    farge: string;
    anker?: 'start' | 'end' | 'middle';
    dy?: number;
}) {
    const dx = anker === 'start' ? 22 : anker === 'end' ? -22 : 0;
    return (
        <g>
            <circle cx={p[0]} cy={p[1]} r={13} fill={farge} stroke="#ffffff" strokeWidth={5} />
            <text
                x={p[0] + dx}
                y={p[1] + 14 + dy}
                textAnchor={anker}
                fontSize={44}
                fontWeight={900}
                fill={farge}
                stroke="#ffffff"
                strokeWidth={9}
                paintOrder="stroke"
            >
                {navn}
            </text>
        </g>
    );
}

function Stortekst({
    x,
    y,
    tekst,
    farge,
    str = 64,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    str?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={str}
            fontWeight={900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={10}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** En enkel krone, tegnet ved siden av en etikett. */
function Krone({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -36 18 L -36 -14 L -18 4 L 0 -24 L 18 4 L 36 -14 L 36 18 Z"
                fill="#f59e0b"
                stroke="#92400e"
                strokeWidth={4}
            />
            <rect x={-36} y={18} width={72} height={10} fill="#b45309" />
        </g>
    );
}

export function KirkesamfunnKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'roma';
    const { ramme, hent } = OPPSETT[modus];
    const { geographies } = useFilmVerden(hent);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [20, modus === 'norge' ? 110 : 20],
                    [B - 20, H - 20],
                ],
                { type: 'MultiPoint', coordinates: ramme } as never
            ),
        [ramme, modus]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LL) => projeksjon(ll) as LL;
    const liste = BRIKKE[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];

    const fyll = (id: number) => {
        if (modus === 'norge') {
            if (id === DANMARK) return '#fca5a5';
            if (id === NORGE) return beat >= 3 ? '#93c5fd' : '#fde68a';
        }
        return '#f5f0e6';
    };

    const roma = p(ROMA);
    const konst = p(KONST);
    const glid = modus === 'roma' && beat >= 4 ? 70 : 0;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bcd7ea' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <filter id="ks-uskarp" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="40" />
                    </filter>
                    <marker
                        id="ks-pil"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto"
                    >
                        <path d="M0,0 L10,5 L0,10 z" fill="#b91c1c" />
                    </marker>
                </defs>
                {modus === 'norge' && (
                    <defs>
                        <clipPath id="ks-fastlandet">
                            <rect x={p([2, 71.4])[0]} y={p([2, 71.4])[1]} width={B} height={H} />
                        </clipPath>
                    </defs>
                )}
                {geographies.map((g, i) => {
                    const id = Number(g.id);
                    const marker = modus === 'norge' && (id === NORGE || id === DANMARK);
                    return (
                        <path
                            key={`${g.id ?? 'x'}-${i}`}
                            d={sti(g as never) ?? undefined}
                            fill={fyll(id)}
                            stroke={marker ? '#7f1d1d' : '#a8a29e'}
                            strokeWidth={marker ? 2.5 : 1}
                            clipPath={
                                modus === 'norge' && id === NORGE
                                    ? 'url(#ks-fastlandet)'
                                    : undefined
                            }
                        />
                    );
                })}

                {(modus === 'roma' || modus === 'brudd') && (
                    <>
                        {/* Uskarpe skyer: Romerriket, så øst og vest. Ingen skarp grense. */}
                        <Vis nar={modus === 'roma' && beat <= 1}>
                            <ellipse
                                cx={(roma[0] + konst[0]) / 2}
                                cy={roma[1] + 60}
                                rx={620}
                                ry={230}
                                fill="#a8a29e"
                                opacity={0.45}
                                filter="url(#ks-uskarp)"
                            />
                            <Stortekst
                                x={(roma[0] + konst[0]) / 2}
                                y={roma[1] + 200}
                                tekst="Romerriket (omtrentlig)"
                                farge="#57534e"
                                str={48}
                            />
                        </Vis>
                        <motion.g animate={{ x: glid }} transition={{ duration: 1.6 }}>
                            <Vis nar={modus === 'brudd' || beat >= 2}>
                                <ellipse
                                    cx={konst[0] + 20}
                                    cy={konst[1] + 80}
                                    rx={300}
                                    ry={210}
                                    fill={FARGE.ortodoks}
                                    opacity={0.35}
                                    filter="url(#ks-uskarp)"
                                />
                                {modus === 'roma' && (
                                    <Stortekst
                                        x={konst[0] + 40}
                                        y={konst[1] + 190}
                                        tekst="Gresk"
                                        farge={FARGE.ortodoks}
                                    />
                                )}
                            </Vis>
                        </motion.g>
                        <motion.g animate={{ x: -glid }} transition={{ duration: 1.6 }}>
                            <Vis nar={modus === 'brudd' || beat >= 3}>
                                <ellipse
                                    cx={roma[0] - 80}
                                    cy={roma[1] + 40}
                                    rx={340}
                                    ry={220}
                                    fill={FARGE.katolsk}
                                    opacity={0.3}
                                    filter="url(#ks-uskarp)"
                                />
                                {modus === 'roma' && (
                                    <Stortekst
                                        x={roma[0] - 220}
                                        y={roma[1] + 170}
                                        tekst="Latin"
                                        farge={FARGE.katolsk}
                                    />
                                )}
                            </Vis>
                        </motion.g>
                        <Vis nar={modus === 'brudd' && beat === 1}>
                            <path
                                d={`M ${roma[0] + 26} ${roma[1] + 16} Q ${(roma[0] + konst[0]) / 2} ${roma[1] + 90} ${konst[0] - 30} ${konst[1] + 14}`}
                                fill="none"
                                stroke="#b91c1c"
                                strokeWidth={7}
                                markerEnd="url(#ks-pil)"
                            />
                            <path
                                d={`M ${konst[0] - 10} ${konst[1] + 30} Q ${(roma[0] + konst[0]) / 2} ${roma[1] + 260} ${roma[0] + 14} ${roma[1] + 34}`}
                                fill="none"
                                stroke="#b91c1c"
                                strokeWidth={7}
                                markerEnd="url(#ks-pil)"
                            />
                        </Vis>
                        <Vis nar={modus === 'brudd' || beat >= 1}>
                            <Sted
                                p={roma}
                                navn={modus === 'brudd' ? 'Roma: paven' : 'Roma'}
                                farge={FARGE.katolsk}
                                anker="end"
                                dy={-36}
                            />
                            <Sted
                                p={konst}
                                navn={
                                    modus === 'brudd'
                                        ? 'Konstantinopel: patriarken'
                                        : 'Konstantinopel'
                                }
                                farge={FARGE.ortodoks}
                                anker="middle"
                                dy={-50}
                            />
                        </Vis>
                        <Vis nar={modus === 'brudd' && beat === 0}>
                            <Stortekst
                                x={B / 2}
                                y={250}
                                tekst="1054"
                                farge={FARGE.brudd}
                                str={140}
                            />
                        </Vis>
                    </>
                )}

                {modus === 'reformasjon' && (
                    <>
                        <Vis nar={beat === 0}>
                            <Stortekst
                                x={p(ZURICH)[0] + 40}
                                y={p(ZURICH)[1] + 130}
                                tekst="Sveits"
                                farge="#78716c"
                                str={46}
                            />
                        </Vis>
                        <Sted p={p(ZURICH)} navn="Zürich" farge={FARGE.reformert} />
                        <Vis nar={beat >= 1}>
                            <Sted p={p(GENEVE)} navn="Genève" farge={FARGE.reformert} anker="end" />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            <Sted
                                p={p(SPEYER)}
                                navn="Speyer, 1529"
                                farge={FARGE.protestant}
                                anker="end"
                            />
                        </Vis>
                    </>
                )}

                {modus === 'norge' && (
                    <>
                        <Krone x={p([4.5, 56])[0]} y={p([4.5, 56])[1]} />
                        <Stortekst
                            x={p([15.5, 55.3])[0]}
                            y={p([15.5, 55.3])[1] + 16}
                            tekst="Danmark"
                            farge="#991b1b"
                            str={48}
                        />
                        <Vis nar={beat === 0}>
                            <path
                                d={`M ${p([10, 57.8])[0]} ${p([10, 57.8])[1]} Q ${p([8.2, 59])[0]} ${p([8.2, 59])[1]} ${p([9.3, 60.6])[0]} ${p([9.3, 60.6])[1]}`}
                                fill="none"
                                stroke="#b91c1c"
                                strokeWidth={9}
                                markerEnd="url(#ks-pil)"
                            />
                            <Stortekst
                                x={p([7.4, 58.6])[0] - 170}
                                y={p([7.4, 58.6])[1]}
                                tekst="ovenfra, 1536"
                                farge="#b91c1c"
                                str={44}
                            />
                        </Vis>
                        <Stortekst
                            x={p([13, 64.5])[0] - 150}
                            y={p([13, 64.5])[1]}
                            tekst="Norge"
                            farge="#1e3a8a"
                            str={52}
                        />
                        <Vis nar={beat === 1}>
                            <Stortekst
                                x={p([-2, 62.6])[0]}
                                y={p([-2, 62.6])[1]}
                                tekst="eget rike med"
                                farge="#334155"
                                str={40}
                            />
                            <Stortekst
                                x={p([-2, 62.6])[0]}
                                y={p([-2, 62.6])[1] + 50}
                                tekst="eget riksråd"
                                farge="#334155"
                                str={40}
                            />
                            <g
                                transform={`translate(${p([-2, 62.6])[0] - 200} ${p([-2, 62.6])[1] + 10})`}
                            >
                                <path
                                    d="M -26 -26 L 26 26 M 26 -26 L -26 26"
                                    stroke="#dc2626"
                                    strokeWidth={12}
                                    strokeLinecap="round"
                                />
                            </g>
                        </Vis>
                        <Vis nar={beat >= 4}>
                            <g transform={`translate(${p([-6, 64])[0]} ${p([-6, 64])[1]})`}>
                                <circle r={110} fill="#ffffff" stroke="#e2e8f0" strokeWidth={26} />
                                <g transform="rotate(-90)">
                                    <motion.circle
                                        r={110}
                                        fill="none"
                                        stroke={FARGE.luthersk}
                                        strokeWidth={26}
                                        initial={{ pathLength: 0 }}
                                        animate={{ pathLength: 0.62 }}
                                        transition={{ duration: 1.4 }}
                                    />
                                </g>
                                <text
                                    y={18}
                                    textAnchor="middle"
                                    fontSize={56}
                                    fontWeight={900}
                                    fill={FARGE.luthersk}
                                >
                                    62 %
                                </text>
                            </g>
                        </Vis>
                    </>
                )}
            </svg>
            {modus === 'norge' && beat >= 4 && (
                <Kort plass={MIDT_H}>
                    <Liten>Medlemmer i Den norske kirke, 2024:</Liten>
                    <Stor farge={FARGE.luthersk}>62 prosent av befolkningen</Stor>
                    <Stor farge={FARGE.luthersk}>3,4 millioner mennesker</Stor>
                </Kort>
            )}
            <Kortene modus={modus} beat={beat} />
            {modus === 'reformasjon' && (
                <Oversiktskart
                    utsnitt={[
                        [0.5, 44.6],
                        [16.5, 51.6],
                    ]}
                    etikett="Europa"
                    plassering="nede-venstre"
                />
            )}
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
