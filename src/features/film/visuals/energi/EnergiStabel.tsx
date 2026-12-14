import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Car, Plane, Ship } from 'lucide-react';
import type { VisualProps } from '../../types';
import { AAR, DATA, FARGER, NAVN, type Kilde } from './data';

/**
 * Verdens energibruk 1800-2025 (tallene fra Energistabelen i artikkelen). Tre moduser:
 * «olje»: søyler for kull, olje, gass og vann/atom i 1900, 1950 og 1975, og hvem som er størst.
 * «stafett»: slik mange tror det gikk (en stafett), mot slik det ble (lag oppå lag).
 * «kull»: kull og ved som linjer: mer enn dobbelt, og mer kull enn noen gang i 2025.
 */

type Modus = 'olje' | 'stafett' | 'kull';

const B = 1600;
const H = 900;
const X0 = 200;
const X1 = 1460;
const Y0 = 790;
const Y1 = 210;

function Tekst({
    x,
    y,
    children,
    str = 38,
    farge = '#0f172a',
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={str / 5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

function Merke({
    x,
    y,
    tekst,
    str = 36,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    bakgrunn?: string;
    farge?: string;
}) {
    const b = tekst.length * str * 0.62 + 40;
    const h = str + 24;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={14}
                fill={bakgrunn}
                opacity={0.97}
            />
            <text
                x={x}
                y={y + str * 0.35}
                textAnchor="middle"
                fontSize={str}
                fontWeight={800}
                fill={farge}
            >
                {tekst}
            </text>
        </g>
    );
}

function Inn({
    children,
    k,
    forsinkelse = 0,
}: {
    children: ReactNode;
    k: string;
    forsinkelse?: number;
}) {
    return (
        <motion.g
            key={k}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

function Akser({ tittel }: { tittel: string }) {
    return (
        <g>
            <line x1={X0} y1={Y0} x2={X1 + 20} y2={Y0} stroke="#334155" strokeWidth={4} />
            <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 30} stroke="#334155" strokeWidth={4} />
            <text
                x={0}
                y={0}
                transform={`translate(${X0 - 40} ${(Y0 + Y1) / 2}) rotate(-90)`}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill="#475569"
            >
                {tittel}
            </text>
        </g>
    );
}

// ---------- Olje ----------

const SOYLE_AAR = [2, 3, 4]; // 1900, 1950, 1975
const SOYLE_KILDER: Kilde[] = ['kull', 'olje', 'gass', 'vannAtom'];
const OLJE_MAKS = 34000;

function Olje({ beat }: { beat: number }) {
    const gruppeB = 300;
    const gx = (g: number) => X0 + 170 + g * 420;
    const yFor = (verdi: number) => Y0 - (verdi / OLJE_MAKS) * (Y0 - Y1);
    const synlig = (g: number) => g === 0 || beat >= 2;
    return (
        <g>
            <Akser tittel="TWh per år" />
            {SOYLE_AAR.map((ai, g) =>
                synlig(g) ? (
                    <g key={ai}>
                        {SOYLE_KILDER.map((k, i) => {
                            const verdi = DATA[k][ai];
                            const x = gx(g) + i * (gruppeB / 4);
                            const y = yFor(verdi);
                            return (
                                <motion.rect
                                    key={k}
                                    x={x}
                                    width={gruppeB / 4 - 10}
                                    initial={{ y: Y0, height: 0 }}
                                    animate={{ y, height: Y0 - y }}
                                    transition={{ duration: 1.1, delay: 0.2 + i * 0.15 }}
                                    fill={FARGER[k]}
                                />
                            );
                        })}
                        <text
                            x={gx(g) + gruppeB / 2 - 5}
                            y={Y0 + 50}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            {AAR[ai]}
                        </text>
                    </g>
                ) : null
            )}
            {/* Forklaring */}
            <g transform="translate(250 200)">
                {SOYLE_KILDER.map((k, i) => (
                    <g key={k} transform={`translate(0 ${i * 52})`}>
                        <rect x={0} y={-26} width={32} height={32} rx={6} fill={FARGER[k]} />
                        <text x={46} y={0} fontSize={34} fontWeight={700} fill="#0f172a">
                            {NAVN[k]}
                        </text>
                    </g>
                ))}
            </g>
            <AnimatePresence>
                {beat <= 1 && (
                    <Inn key="oljepil" k="oljepil">
                        <path
                            d={`M ${gx(0) + 110} ${Y0 - 120} L ${gx(0) + 92} ${Y0 - 14}`}
                            stroke="#92400e"
                            strokeWidth={6}
                        />
                        <text
                            x={gx(0) + 112}
                            y={Y0 - 132}
                            fontSize={36}
                            fontWeight={800}
                            fill="#92400e"
                        >
                            Olje
                        </text>
                    </Inn>
                )}
                {beat === 1 && (
                    <Inn key="motorer" k="motorer">
                        <rect x={560} y={300} width={460} height={260} rx={24} fill="#ffffff" />
                        <text
                            x={790}
                            y={360}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            Olje: lett å frakte
                        </text>
                        <Car x={600} y={390} width={110} height={110} color="#78350f" />
                        <Ship x={735} y={390} width={110} height={110} color="#78350f" />
                        <Plane x={870} y={390} width={110} height={110} color="#78350f" />
                        <text
                            x={790}
                            y={540}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={700}
                            fill="#475569"
                        >
                            biler, skip og fly
                        </text>
                    </Inn>
                )}
                {beat >= 3 && (
                    <Inn key="krone" k="krone">
                        <line
                            x1={1040}
                            y1={Y0}
                            x2={1040}
                            y2={Y1 - 10}
                            stroke="#b45309"
                            strokeWidth={6}
                            strokeDasharray="16 12"
                        />
                        <Merke
                            x={880}
                            y={Y1 + 70}
                            tekst="1965: olje blir nummer én"
                            bakgrunn="#78350f"
                            farge="#ffffff"
                        />
                        <Merke
                            x={gx(1) + 38}
                            y={yFor(DATA.kull[3]) - 46}
                            tekst="Nr. 1"
                            str={32}
                            bakgrunn="#111827"
                            farge="#ffffff"
                        />
                        <Merke
                            x={gx(2) + 113}
                            y={yFor(DATA.olje[4]) - 46}
                            tekst="Nr. 1"
                            str={32}
                            bakgrunn="#78350f"
                            farge="#ffffff"
                        />
                    </Inn>
                )}
            </AnimatePresence>
        </g>
    );
}

// ---------- Stafett ----------

const STABEL_REKKE: Kilde[] = ['ved', 'kull', 'olje', 'gass', 'vannAtom', 'solVind'];
const STABEL_MAKS = 180000;
const xAar = (aar: number) => X0 + ((aar - 1800) / (2025 - 1800)) * (X1 - X0);

function stabelSti(lag: number) {
    const yFor = (v: number) => Y0 - (v / STABEL_MAKS) * (Y0 - Y1);
    const sum = (ai: number, n: number) =>
        STABEL_REKKE.slice(0, n).reduce((s, k) => s + DATA[k][ai], 0);
    const topp = AAR.map((a, ai) => `${xAar(a)},${yFor(sum(ai, lag + 1))}`);
    const bunn = AAR.map((a, ai) => `${xAar(a)},${yFor(sum(ai, lag))}`).reverse();
    return `M ${topp.join(' L ')} L ${bunn.join(' L ')} Z`;
}

/** Hvor etiketten til et lag står: midt i laget i 2000 (eller 2025 for sol og vind). */
function lagEtikett(lag: number) {
    const ai = lag === 5 ? 6 : 5;
    const yFor = (v: number) => Y0 - (v / STABEL_MAKS) * (Y0 - Y1);
    const under = STABEL_REKKE.slice(0, lag).reduce((s, k) => s + DATA[k][ai], 0);
    const midt = under + DATA[STABEL_REKKE[lag]][ai] / 2;
    return { x: lag === 5 ? X1 + 10 : xAar(AAR[ai]) - 40, y: yFor(midt) };
}

function Stafett({ beat }: { beat: number }) {
    const etapper: { k: Kilde; navn: string }[] = [
        { k: 'ved', navn: 'Ved' },
        { k: 'kull', navn: 'Kull' },
        { k: 'olje', navn: 'Olje' },
        { k: 'solVind', navn: 'Sol og vind' },
    ];
    return (
        <AnimatePresence mode="wait">
            {beat === 0 ? (
                <Inn k="stafett">
                    <Tekst x={800} y={230} str={46}>
                        Slik tror mange: en stafett
                    </Tekst>
                    {etapper.map((e, i) => {
                        const x = 160 + i * 330;
                        return (
                            <g key={e.k}>
                                <motion.rect
                                    x={x}
                                    y={420}
                                    height={90}
                                    rx={16}
                                    fill={FARGER[e.k]}
                                    initial={{ width: 0 }}
                                    animate={{ width: 290 }}
                                    transition={{ duration: 0.7, delay: 0.3 + i * 0.6 }}
                                />
                                <motion.text
                                    x={x + 145}
                                    y={590}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={800}
                                    fill="#0f172a"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.5 + i * 0.6 }}
                                >
                                    {e.navn}
                                </motion.text>
                                {i < 3 && (
                                    <motion.path
                                        d={`M ${x + 270} 465 l 70 0 m -20 -18 l 20 18 l -20 18`}
                                        stroke="#0f172a"
                                        strokeWidth={8}
                                        fill="none"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.9 + i * 0.6 }}
                                    />
                                )}
                            </g>
                        );
                    })}
                    <Tekst x={800} y={700} str={36} farge="#475569">
                        Hver ny kilde tar over for den gamle?
                    </Tekst>
                </Inn>
            ) : (
                <Inn k="stabel">
                    <Akser tittel="TWh per år" />
                    <defs>
                        <clipPath id="energi-stabel-klipp">
                            <motion.rect
                                x={X0}
                                y={0}
                                height={H}
                                initial={{ width: 0 }}
                                animate={{ width: X1 - X0 + 2 }}
                                transition={{ duration: 2.2, ease: 'easeInOut' }}
                            />
                        </clipPath>
                    </defs>
                    <g clipPath="url(#energi-stabel-klipp)">
                        {STABEL_REKKE.map((k, lag) => (
                            <path
                                key={k}
                                d={stabelSti(lag)}
                                fill={FARGER[k]}
                                stroke="#ffffff"
                                strokeWidth={2}
                                opacity={beat === 3 ? 1 : 0.92}
                            />
                        ))}
                    </g>
                    {[1800, 1850, 1900, 1950, 2000, 2025].map((a) => (
                        <text
                            key={a}
                            x={xAar(a)}
                            y={Y0 + 46}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#334155"
                        >
                            {a}
                        </text>
                    ))}
                    <Tekst x={800} y={150} str={42}>
                        Slik ble det: verdens energibruk
                    </Tekst>
                    {beat === 2 && (
                        <Inn k="york">
                            <path
                                d={`M ${xAar(1800)} ${Y0 + 76} L ${xAar(1800)} ${Y0 + 92} L ${xAar(2017)} ${Y0 + 92} L ${xAar(2017)} ${Y0 + 76}`}
                                stroke="#0f172a"
                                strokeWidth={5}
                                fill="none"
                            />
                            <Merke x={640} y={420} tekst="York og Bell: 1800 til 2017" />
                        </Inn>
                    )}
                    {beat === 3 &&
                        STABEL_REKKE.map((k, lag) => {
                            const p = lagEtikett(lag);
                            if (lag === 5) {
                                return (
                                    <Inn key={k} k={k} forsinkelse={lag * 0.25}>
                                        <text
                                            x={p.x}
                                            y={p.y - 30}
                                            fontSize={30}
                                            fontWeight={800}
                                            fill="#0f172a"
                                            textAnchor="end"
                                        >
                                            {NAVN[k]}
                                        </text>
                                    </Inn>
                                );
                            }
                            return (
                                <Inn key={k} k={k} forsinkelse={lag * 0.25}>
                                    <Merke x={p.x} y={p.y} tekst={NAVN[k]} str={28} />
                                </Inn>
                            );
                        })}
                    {beat === 3 && (
                        <Inn k="oppaa" forsinkelse={1.6}>
                            <Merke
                                x={600}
                                y={300}
                                tekst="Ny energi kom oppå den gamle"
                                bakgrunn="#0f172a"
                                farge="#ffffff"
                            />
                        </Inn>
                    )}
                    {beat >= 4 && (
                        <Inn k="ord">
                            <rect x={330} y={240} width={600} height={220} rx={24} fill="#ffffff" />
                            <text x={380} y={325} fontSize={48} fontWeight={800} fill="#15803d">
                                Energitillegg
                            </text>
                            <path
                                d="M 820 300 l 22 24 l 44 -50"
                                stroke="#15803d"
                                strokeWidth={12}
                                fill="none"
                            />
                            <text x={380} y={420} fontSize={40} fontWeight={700} fill="#64748b">
                                Energiovergang
                            </text>
                            <path
                                d="M 820 385 l 44 44 m 0 -44 l -44 44"
                                stroke="#dc2626"
                                strokeWidth={12}
                                fill="none"
                            />
                        </Inn>
                    )}
                </Inn>
            )}
        </AnimatePresence>
    );
}

// ---------- Kull ----------

const LINJE_MAKS = 60000;
const yLinje = (v: number) => Y0 - (v / LINJE_MAKS) * (Y0 - Y1);
/** Verdien i 2017, lest mellom 2000 og 2025. */
const i2017 = (k: Kilde) => DATA[k][5] + ((DATA[k][6] - DATA[k][5]) * 17) / 25;

function linje(k: Kilde) {
    return 'M ' + AAR.map((a, ai) => `${xAar(a)},${yLinje(DATA[k][ai])}`).join(' L ');
}

function Kull({ beat }: { beat: number }) {
    return (
        <g>
            <Akser tittel="TWh per år" />
            {[1800, 1850, 1900, 1950, 2000, 2025].map((a) => (
                <text
                    key={a}
                    x={xAar(a)}
                    y={Y0 + 46}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={700}
                    fill="#334155"
                >
                    {a}
                </text>
            ))}
            {/* Olje svakt, for sammenhengen */}
            <path
                d={linje('olje')}
                stroke={FARGER.olje}
                strokeWidth={6}
                fill="none"
                opacity={0.35}
            />
            <text
                x={xAar(2025) + 12}
                y={yLinje(DATA.olje[6]) + 10}
                fontSize={30}
                fontWeight={700}
                fill="#92400e"
                opacity={0.7}
            >
                Olje
            </text>
            <motion.path
                d={linje('kull')}
                stroke={FARGER.kull}
                strokeWidth={beat === 2 ? 6 : 12}
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1, opacity: beat === 2 ? 0.35 : 1 }}
                transition={{ duration: 2 }}
            />
            <text
                x={xAar(2025) + 12}
                y={yLinje(DATA.kull[6]) + 12}
                fontSize={34}
                fontWeight={800}
                fill="#111827"
            >
                Kull
            </text>
            <motion.path
                d={linje('ved')}
                stroke={FARGER.ved}
                strokeWidth={beat === 2 ? 12 : 6}
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1, opacity: beat === 2 ? 1 : 0.5 }}
                transition={{ duration: 2 }}
            />
            <text
                x={xAar(2025)}
                y={yLinje(DATA.ved[6]) - 26}
                textAnchor="end"
                fontSize={34}
                fontWeight={800}
                fill="#3f6212"
            >
                Ved og planter
            </text>
            <AnimatePresence>
                {beat === 1 && (
                    <Inn key="dobbelt-kull" k="dobbelt-kull">
                        <circle cx={xAar(1950)} cy={yLinje(DATA.kull[3])} r={14} fill="#111827" />
                        <circle cx={xAar(2017)} cy={yLinje(i2017('kull'))} r={14} fill="#111827" />
                        <Merke
                            x={xAar(1950)}
                            y={yLinje(DATA.kull[3]) - 80}
                            tekst="1950-tallet"
                            str={32}
                        />
                        <Merke
                            x={xAar(2017) - 120}
                            y={yLinje(i2017('kull')) - 80}
                            tekst="2017"
                            str={32}
                        />
                        <Merke
                            x={640}
                            y={300}
                            tekst="York og Bell: over dobbelt så mye kull i 2017 som på 1950-tallet"
                            str={30}
                            bakgrunn="#111827"
                            farge="#ffffff"
                        />
                    </Inn>
                )}
                {beat === 2 && (
                    <Inn key="dobbelt-ved" k="dobbelt-ved">
                        <circle cx={xAar(1800)} cy={yLinje(DATA.ved[0])} r={14} fill="#3f6212" />
                        <circle cx={xAar(2017)} cy={yLinje(i2017('ved'))} r={14} fill="#3f6212" />
                        <Merke
                            x={xAar(1800) + 60}
                            y={yLinje(DATA.ved[0]) - 70}
                            tekst="1800"
                            str={32}
                        />
                        <Merke
                            x={xAar(2017) - 40}
                            y={yLinje(i2017('ved')) + 60}
                            tekst="2017"
                            str={32}
                        />
                        <Merke
                            x={640}
                            y={300}
                            tekst="Ved og planter: mer enn dobbelt så mye som i 1800"
                            bakgrunn="#3f6212"
                            farge="#ffffff"
                        />
                    </Inn>
                )}
                {beat >= 3 && (
                    <Inn key="rekord" k="rekord">
                        <motion.circle
                            cx={xAar(2025)}
                            cy={yLinje(DATA.kull[6])}
                            r={22}
                            fill="#dc2626"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                        />
                        <Merke
                            x={1020}
                            y={yLinje(DATA.kull[6]) - 20}
                            tekst="2025: ca. 46 000 TWh kull"
                            bakgrunn="#dc2626"
                            farge="#ffffff"
                        />
                        <Merke
                            x={1060}
                            y={yLinje(DATA.kull[6]) + 60}
                            tekst="Mer enn noen gang før"
                            str={32}
                        />
                    </Inn>
                )}
            </AnimatePresence>
        </g>
    );
}

export function EnergiStabel({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'stafett';
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full"
            >
                {modus === 'olje' && <Olje beat={beat} />}
                {modus === 'stafett' && <Stafett beat={beat} />}
                {modus === 'kull' && <Kull beat={beat} />}
            </svg>
        </div>
    );
}
