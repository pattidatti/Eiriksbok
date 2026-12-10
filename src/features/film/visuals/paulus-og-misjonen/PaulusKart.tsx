import { useMemo, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';

/**
 * Kartet over Paulus sitt liv: oppveksten (Tarsos, Jerusalem), møtet i Jerusalem og
 * sammenstøtet i Antiokia, reisene (Lilleasia, Hellas, Korint, Efesos) og slutten
 * (Jerusalem, Cæsarea, Roma). Ingen piler: artikkelen sier ikke hvilke veier han tok.
 */

type Modus = 'oppvekst' | 'mote' | 'reiser' | 'slutten';
type LL = [number, number];

const B = 1600;
const H = 900;
const UTSNITT: Utsnitt = [
    [-12, 26],
    [44, 48],
];

const STED: Record<string, LL> = {
    tarsos: [34.9, 36.92],
    jerusalem: [35.23, 31.78],
    damaskus: [36.29, 33.51],
    antiokia: [36.16, 36.2],
    korint: [22.93, 37.94],
    efesos: [27.34, 37.94],
    caesarea: [34.89, 32.5],
    roma: [12.5, 41.9],
};

/** Hjørnene (sørvest, nordøst) i hver modus. Litt bredere enn 16:9, så ingenting kuttes. */
const RAMME: Record<Modus, [LL, LL]> = {
    oppvekst: [
        [25.5, 29.2],
        [43, 39.6],
    ],
    mote: [
        [26.5, 29.4],
        [42.5, 38.6],
    ],
    reiser: [
        [17, 33.2],
        [36, 43.6],
    ],
    slutten: [
        [-10, 28.5],
        [40, 47],
    ],
};

const TYRKIA = 792;
const HAV = '#cfe3f1';
const LAND = '#e7dcc6';
const KANT = '#a8977a';
const MERKE = '#b45309';

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
            {children}
        </motion.g>
    );
}

/** Et punkt med navn. `side` sier hvor navnet står. */
function Punkt({
    p,
    navn,
    side = 'h',
    farge = MERKE,
    stor = false,
}: {
    p: LL;
    navn: string;
    side?: 'h' | 'v' | 'o' | 'n';
    farge?: string;
    stor?: boolean;
}) {
    const r = stor ? 16 : 12;
    const fs = stor ? 44 : 38;
    const [tx, ty, anker] =
        side === 'h'
            ? [p[0] + r + 12, p[1] + fs * 0.35, 'start']
            : side === 'v'
              ? [p[0] - r - 12, p[1] + fs * 0.35, 'end']
              : side === 'o'
                ? [p[0], p[1] - r - 14, 'middle']
                : [p[0], p[1] + r + fs, 'middle'];
    return (
        <g>
            {stor && (
                <circle cx={p[0]} cy={p[1]} r={r + 14} fill={farge} opacity={0.25}>
                    <animate
                        attributeName="r"
                        values={`${r + 6};${r + 22};${r + 14}`}
                        dur="1.6s"
                        fill="freeze"
                    />
                </circle>
            )}
            <circle cx={p[0]} cy={p[1]} r={r} fill={farge} stroke="#fff" strokeWidth={4} />
            <text
                x={tx}
                y={ty}
                textAnchor={anker as 'start' | 'end' | 'middle'}
                fontSize={fs}
                fontWeight={900}
                fill="#1f2937"
                stroke="#fffdf7"
                strokeWidth={9}
                paintOrder="stroke"
            >
                {navn}
            </text>
        </g>
    );
}

/** Et kort med 1-3 linjer. Bredden regnes ut fra den lengste linja. */
function Kort({
    x,
    y,
    linjer,
    tittel,
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    linjer: string[];
    tittel?: string;
    farge?: string;
}) {
    const fs = 34;
    const tfs = 38;
    const lengst = Math.max(
        ...linjer.map((l) => l.length * fs * 0.56),
        tittel ? tittel.length * tfs * 0.62 : 0
    );
    const bredde = lengst + 56;
    const hoyde = (tittel ? tfs + 18 : 0) + linjer.length * (fs + 12) + 34;
    return (
        <g>
            <rect x={x} y={y} width={bredde} height={hoyde} rx={22} fill="#fff" opacity={0.96} />
            <rect x={x} y={y} width={10} height={hoyde} rx={5} fill={farge} />
            {tittel && (
                <text x={x + 32} y={y + tfs + 12} fontSize={tfs} fontWeight={900} fill={farge}>
                    {tittel}
                </text>
            )}
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + 32}
                    y={y + (tittel ? tfs + 18 : 0) + (i + 1) * (fs + 12) + 4}
                    fontSize={fs}
                    fontWeight={700}
                    fill="#334155"
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

export function PaulusKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'oppvekst';
    const { geographies } = useFilmVerden(UTSNITT);
    const projeksjon = useMemo(() => {
        const [sv, no] = RAMME[modus];
        return geoMercator().fitExtent(
            [
                [30, 30],
                [B - 30, H - 30],
            ],
            { type: 'MultiPoint', coordinates: [sv, no] } as never
        );
    }, [modus]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LL) => projeksjon(ll) as LL;
    const tyrkiaLys = modus === 'oppvekst' && beat >= 1;

    return (
        <div className="absolute inset-0" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <filter id="paulus-sky" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="28" />
                    </filter>
                </defs>
                {geographies.map((g, i) => {
                    const id = Number(g.id);
                    return (
                        <motion.path
                            key={`${g.id ?? 'x'}-${i}`}
                            d={sti(g as never) ?? undefined}
                            initial={false}
                            animate={{ fill: id === TYRKIA && tyrkiaLys ? '#f2c98a' : LAND }}
                            transition={{ duration: 0.9 }}
                            stroke={KANT}
                            strokeWidth={1.2}
                        />
                    );
                })}

                {modus === 'oppvekst' && (
                    <>
                        <Vis nar={beat >= 1}>
                            <text
                                x={p([33.5, 39])[0]}
                                y={p([33.5, 39])[1]}
                                textAnchor="middle"
                                fontSize={46}
                                fontWeight={900}
                                fill="#92400e"
                                opacity={0.85}
                            >
                                Dagens Tyrkia
                            </text>
                        </Vis>
                        <Punkt p={p(STED.tarsos)} navn="Tarsos" side="o" stor={beat <= 1} />
                        <Vis nar={beat === 0}>
                            <Kort
                                x={140}
                                y={560}
                                tittel="Vokste opp i Tarsos"
                                linjer={['født rundt år 1, eller litt senere']}
                            />
                        </Vis>
                        <Vis nar={beat === 1}>
                            <Kort
                                x={140}
                                y={560}
                                tittel="Tarsos"
                                linjer={['på sørkysten av dagens Tyrkia']}
                            />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            <Punkt
                                p={p(STED.jerusalem)}
                                navn="Jerusalem"
                                side="v"
                                stor={beat === 2}
                            />
                        </Vis>
                        <Vis nar={beat === 2}>
                            <Kort
                                x={140}
                                y={500}
                                tittel="Jødisk opplæring"
                                linjer={['kanskje hos rabbineren', 'Gamaliel i Jerusalem']}
                            />
                        </Vis>
                        <Vis nar={beat === 3}>
                            <Kort
                                x={140}
                                y={470}
                                tittel="Gresk-romersk skole"
                                linjer={['lærte talekunst', 'trolig romersk borger']}
                            />
                        </Vis>
                        <Vis nar={beat >= 4}>
                            <Punkt p={p(STED.damaskus)} navn="Damaskus" side="h" />
                            <Kort
                                x={140}
                                y={470}
                                tittel="Farisé"
                                farge={MERKE}
                                linjer={[
                                    'la stor vekt på loven',
                                    'forfulgte de første Jesus-troende',
                                ]}
                            />
                        </Vis>
                    </>
                )}

                {modus === 'mote' && (
                    <>
                        <Punkt p={p(STED.jerusalem)} navn="Jerusalem" side="v" stor={beat <= 3} />
                        <Vis nar={beat === 0}>
                            <Kort
                                x={120}
                                y={140}
                                tittel="År 48: apostelmøtet"
                                linjer={['apostel = utsending']}
                            />
                        </Vis>
                        <Vis nar={beat === 1}>
                            <Kort
                                x={120}
                                y={140}
                                tittel="Enige om"
                                linjer={[
                                    'hvordan jøder og ikke-jøder',
                                    'skal forholde seg til hverandre',
                                ]}
                            />
                        </Vis>
                        <Vis nar={beat === 2}>
                            <Kort
                                x={120}
                                y={140}
                                tittel="Paulus:"
                                farge="#4f46e5"
                                linjer={['særlig blant ikke-jødene']}
                            />
                            <Kort
                                x={120}
                                y={360}
                                tittel="De andre:"
                                farge="#d97706"
                                linjer={['blant jødene']}
                            />
                        </Vis>
                        <Vis nar={beat === 3}>
                            <Kort
                                x={120}
                                y={110}
                                tittel="Peter"
                                linjer={['åpnet for at ikke-jøder', 'kunne døpes']}
                            />
                            <Kort
                                x={120}
                                y={400}
                                tittel="Jakob, Jesu bror"
                                linjer={['leder i Jerusalem', 'ifølge Lukas: støttet Paulus']}
                            />
                        </Vis>
                        <Vis nar={beat >= 4}>
                            <Punkt
                                p={p(STED.antiokia)}
                                navn="Antiokia"
                                side="v"
                                farge="#dc2626"
                                stor
                            />
                            <Kort
                                x={120}
                                y={140}
                                tittel="Kort etter, i Antiokia"
                                farge="#dc2626"
                                linjer={['sammenstøt mellom', 'Paulus og Peter']}
                            />
                        </Vis>
                    </>
                )}

                {modus === 'reiser' && (
                    <>
                        <Vis nar={beat >= 0}>
                            <g filter="url(#paulus-sky)" opacity={beat === 0 ? 0.75 : 0.4}>
                                <ellipse
                                    cx={p([29, 38.7])[0]}
                                    cy={p([29, 38.7])[1]}
                                    rx={240}
                                    ry={150}
                                    fill="#f59e0b"
                                />
                                <ellipse
                                    cx={p([22.3, 39])[0]}
                                    cy={p([22.3, 39])[1]}
                                    rx={130}
                                    ry={190}
                                    fill="#f59e0b"
                                />
                            </g>
                            <text
                                x={p([31, 39.9])[0]}
                                y={p([31, 39.9])[1]}
                                textAnchor="middle"
                                fontSize={42}
                                fontWeight={900}
                                fill="#92400e"
                            >
                                Lilleasia
                            </text>
                            <text
                                x={p([22, 40.6])[0]}
                                y={p([22, 40.6])[1]}
                                textAnchor="middle"
                                fontSize={42}
                                fontWeight={900}
                                fill="#92400e"
                            >
                                Hellas
                            </text>
                        </Vis>
                        <Vis nar={beat >= 1}>
                            <Punkt p={p(STED.korint)} navn="Korint" side="v" stor={beat === 1} />
                            <Kort
                                x={p(STED.korint)[0] - 330}
                                y={p(STED.korint)[1] + 50}
                                linjer={beat >= 2 ? ['år 50-52', 'og 55-56'] : ['år 50-52']}
                            />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            <Punkt p={p(STED.efesos)} navn="Efesos" side="h" stor={beat === 2} />
                            <Kort
                                x={p(STED.efesos)[0] + 20}
                                y={p(STED.efesos)[1] + 50}
                                linjer={['år 53-55']}
                            />
                        </Vis>
                        <Vis nar={beat === 3}>
                            <Kort
                                x={760}
                                y={690}
                                tittel="Her ble de sikre brevene skrevet"
                                farge={MERKE}
                                linjer={['alle i Korint og Efesos']}
                            />
                        </Vis>
                        <Vis nar={beat >= 4}>
                            <Kort
                                x={720}
                                y={660}
                                tittel="Medarbeidere, kvinner og menn"
                                linjer={['blant dem Timoteus, Apollos,', 'Barnabas og Føbe']}
                            />
                        </Vis>
                    </>
                )}

                {modus === 'slutten' && (
                    <>
                        <Punkt
                            p={p(STED.roma)}
                            navn="Roma"
                            side="o"
                            stor={beat === 0 || beat >= 3}
                        />
                        <text
                            x={p([-4, 40])[0]}
                            y={p([-4, 40])[1]}
                            textAnchor="middle"
                            fontSize={48}
                            fontWeight={900}
                            fill="#92400e"
                            opacity={beat === 0 ? 1 : 0.55}
                        >
                            Spania
                        </text>
                        <Vis nar={beat === 0}>
                            <Kort
                                x={p([-4, 40])[0] - 120}
                                y={p([-4, 40])[1] + 50}
                                tittel="Planen, midt på 50-tallet"
                                linjer={['Roma og Spania']}
                            />
                        </Vis>
                        <Vis nar={beat >= 1}>
                            <Punkt
                                p={p(STED.jerusalem)}
                                navn="Jerusalem"
                                side="n"
                                stor={beat === 1}
                            />
                        </Vis>
                        <Vis nar={beat === 1}>
                            <Kort
                                x={420}
                                y={600}
                                tittel="Først til Jerusalem"
                                linjer={['med en pengegave til menigheten']}
                            />
                        </Vis>
                        <Vis nar={beat >= 2}>
                            <Punkt p={p(STED.caesarea)} navn="Cæsarea" side="o" stor={beat === 2} />
                        </Vis>
                        <Vis nar={beat === 2}>
                            <Kort
                                x={420}
                                y={600}
                                tittel="Arrestert av romerne"
                                farge="#dc2626"
                                linjer={['grunnen er uklar', 'ca. to år fengslet i Cæsarea']}
                            />
                        </Vis>
                        <Vis nar={beat === 3}>
                            <Kort
                                x={420}
                                y={600}
                                tittel="Husarrest i Roma"
                                linjer={['venter på at keiseren', 'skal behandle saken']}
                            />
                        </Vis>
                        <Vis nar={beat >= 4}>
                            <Kort
                                x={420}
                                y={600}
                                tittel="Drept for troen"
                                farge="#0f172a"
                                linjer={['mellom år 60 og 64', 'Den katolske kirken: rundt år 67']}
                            />
                        </Vis>
                    </>
                )}
            </svg>
        </div>
    );
}
