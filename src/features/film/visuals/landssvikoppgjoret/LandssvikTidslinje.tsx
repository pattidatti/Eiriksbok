import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Tidslinjer.
 * «dodsstraff»: 1876, straffeloven fra 1902 og dødsstraffen som kom tilbake i oktober 1941.
 * «mildere»: en skisse av hvor harde straffene var fra 1945 til 1948, sitatet fra Sørensen,
 * den siste henrettelsen, 1950 og 1957.
 * «unnskyldning»: fra 1945 til unnskyldningen i 2018, sitatet og hva en rettsstat er.
 */

type Modus = 'dodsstraff' | 'mildere' | 'unnskyldning';

const B = 1600;
const H = 900;
const VENSTRE = 150;
const HOYRE = 1450;

const SPENN: Record<Modus, [number, number]> = {
    dodsstraff: [1865, 1955],
    mildere: [1944.5, 1958],
    unnskyldning: [1938, 2026],
};
const AKSE_Y: Record<Modus, number> = { dodsstraff: 520, mildere: 640, unnskyldning: 330 };

const OVERSKRIFT: Record<Modus, string[]> = {
    dodsstraff: ['Dødsstraff i Norge', 'Straffeloven fra 1902', 'Oktober 1941', 'Hvorfor da?'],
    mildere: [
        'Like etter krigen',
        'Etter noen år',
        'En historiker ser tilbake',
        'Samme handling, ulik straff',
        'Den siste henrettelsen',
        'De siste slipper ut',
    ],
    unnskyldning: ['Over 70 år senere', 'Erna Solberg, 2018', 'Hva er en rettsstat?'],
};

function xAr(modus: Modus, ar: number) {
    const [a, b] = SPENN[modus];
    return VENSTRE + ((ar - a) / (b - a)) * (HOYRE - VENSTRE);
}

/** Et kort med én eller flere linjer. Bredden måles ut fra den lengste linja. */
function Kort({
    x,
    y,
    linjer,
    farge = '#0f172a',
    str = 36,
    forsinkelse = 0.2,
    anker = 'midt',
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    str?: number;
    forsinkelse?: number;
    anker?: 'midt' | 'venstre' | 'hoyre';
}) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const w = lengst * str * 0.6 + 56;
    const h = linjer.length * str * 1.3 + 30;
    const venstre = anker === 'midt' ? x - w / 2 : anker === 'venstre' ? x : x - w;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: forsinkelse, duration: 0.5 }}>
            <rect x={venstre} y={y} width={w} height={h} rx={16} fill="#ffffff" stroke={farge} strokeWidth={4} />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={venstre + w / 2}
                    y={y + 15 + str * 1.05 + i * str * 1.3}
                    textAnchor="middle"
                    fontSize={str}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? farge : '#334155'}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

function Akse({ modus, ar }: { modus: Modus; ar: number[] }) {
    const y = AKSE_Y[modus];
    return (
        <g>
            <line x1={VENSTRE - 20} y1={y} x2={HOYRE + 20} y2={y} stroke="#334155" strokeWidth={5} />
            {ar.map((a) => (
                <g key={a}>
                    <line x1={xAr(modus, a)} y1={y - 10} x2={xAr(modus, a)} y2={y + 10} stroke="#334155" strokeWidth={4} />
                    <text x={xAr(modus, a)} y={y + 48} textAnchor="middle" fontSize={34} fontWeight={800} fill="#334155">
                        {a}
                    </text>
                </g>
            ))}
        </g>
    );
}

function Prikk({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <motion.circle
            cx={x}
            cy={y}
            r={16}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={5}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
        />
    );
}

function Dodsstraff({ beat }: { beat: number }) {
    const m: Modus = 'dodsstraff';
    const y = AKSE_Y[m];
    const x1876 = xAr(m, 1876);
    const x1902 = xAr(m, 1902);
    const x1941 = xAr(m, 1941.8);
    return (
        <>
            <Akse modus={m} ar={[1870, 1880, 1890, 1900, 1910, 1920, 1930, 1940, 1950]} />
            {/* Uten dødsstraff i loven fra 1902, med den igjen fra oktober 1941 */}
            {beat >= 1 && (
                <motion.rect
                    x={x1902}
                    y={y - 34}
                    width={(beat >= 2 ? x1941 : xAr(m, 1955)) - x1902}
                    height={22}
                    rx={8}
                    fill="#94a3b8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                />
            )}
            {beat >= 2 && (
                <motion.rect
                    x={x1941}
                    y={y - 34}
                    width={xAr(m, 1950) - x1941}
                    height={22}
                    rx={8}
                    fill={FARGE.straff}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                />
            )}
            <Prikk x={x1876} y={y} farge="#0f172a" />
            <line x1={x1876} y1={y - 20} x2={x1876} y2={y - 120} stroke="#0f172a" strokeWidth={3} />
            <Kort x={x1876 - 60} y={y - 250} anker="venstre" linjer={['1876', 'den siste henrettelsen', 'i fredstid']} />
            {beat >= 1 && (
                <>
                    <Prikk x={x1902} y={y} farge="#475569" />
                    <line x1={x1902} y1={y + 60} x2={x1902} y2={y + 110} stroke="#475569" strokeWidth={3} />
                    <Kort x={x1902 + 60} y={y + 110} anker="hoyre" linjer={['Straffeloven fra 1902', 'tar bort dødsstraffen']} farge="#475569" />
                </>
            )}
            {beat >= 2 && (
                <>
                    <Prikk x={x1941} y={y} farge={FARGE.straff} />
                    <line x1={x1941} y1={y - 20} x2={x1941} y2={y - 120} stroke={FARGE.straff} strokeWidth={3} />
                    <Kort
                        x={x1941 + 120}
                        y={y - 250}
                        anker="hoyre"
                        linjer={['Oktober 1941', 'Regjeringen i London:', 'dødsstraff igjen']}
                        farge={FARGE.straff}
                    />
                </>
            )}
            {beat >= 3 && (
                <Kort
                    x={xAr(m, 1955)}
                    y={y + 110}
                    anker="hoyre"
                    str={32}
                    linjer={['Etter at tyskerne skjøt', 'Viggo Hansteen og Rolf Wickstrøm']}
                    farge={FARGE.straff}
                    forsinkelse={0.4}
                />
            )}
        </>
    );
}

/** Skissen: hvor harde straffene var. Artikkelen gir ingen tall, bare at de ble mildere. */
function hardhet(ar: number) {
    if (ar <= 1946) return 1;
    if (ar >= 1948.5) return 0.35;
    const t = (ar - 1946) / (1948.5 - 1946);
    return 1 - 0.65 * (t * t * (3 - 2 * t));
}

function Mildere({ beat }: { beat: number }) {
    const m: Modus = 'mildere';
    const y = AKSE_Y[m];
    const topp = 250;
    const yFor = (ar: number) => y - 40 - hardhet(ar) * (y - 40 - topp);
    const slutt = beat === 0 ? 1946.2 : 1957.5;
    const pkt: string[] = [];
    for (let a = 1945; a <= slutt; a += 0.1) pkt.push(`${xAr(m, a)},${yFor(a)}`);
    const x45 = xAr(m, 1945.4);
    const x48 = xAr(m, 1948.66);
    const x50 = xAr(m, 1950);
    const x57 = xAr(m, 1957);
    return (
        <>
            <Akse modus={m} ar={[1945, 1947, 1949, 1951, 1953, 1955, 1957]} />
            <text x={VENSTRE} y={topp - 50} fontSize={32} fontWeight={800} fill="#475569">
                Hvor harde straffene var
            </text>
            <motion.polyline
                key={beat === 0 ? 'kort' : 'lang'}
                points={pkt.join(' ')}
                fill="none"
                stroke={FARGE.straff}
                strokeWidth={10}
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: beat >= 4 ? 0.35 : 1 }}
                transition={{ duration: 0.8 }}
            />
            {beat === 0 && <Kort x={x45 + 60} y={topp - 10} anker="venstre" linjer={['Sinnet er stort', 'harde straffer']} farge={FARGE.straff} />}
            {beat === 1 && (
                <Kort x={xAr(m, 1949.2)} y={yFor(1949) - 200} anker="venstre" linjer={['Folk har roet seg', 'mildere straff for det samme']} farge="#475569" />
            )}
            {beat === 2 && (
                <Kort
                    x={xAr(m, 1952.2)}
                    y={topp - 30}
                    str={32}
                    linjer={[
                        'Historikeren Øystein Sørensen:',
                        'Noen som ble henrettet i 1945 og 1946,',
                        'ville neppe fått dødsdom i 1948.',
                    ]}
                    farge="#0f172a"
                />
            )}
            {beat === 3 && (
                <>
                    <Prikk x={x45} y={yFor(1945.4)} farge={FARGE.straff} />
                    <Prikk x={x48} y={yFor(1948.66)} farge="#f87171" />
                    <Kort x={x45 + 80} y={topp - 10} anker="venstre" str={32} linjer={['Sak like etter krigen', 'hard straff']} farge={FARGE.straff} />
                    <Kort x={x48 + 40} y={yFor(1948.66) + 30} anker="venstre" str={32} linjer={['Omtrent samme sak noen år senere', 'mildere straff']} farge="#b91c1c" forsinkelse={0.6} />
                </>
            )}
            {beat >= 4 && (
                <>
                    <Prikk x={x48} y={y} farge="#0f172a" />
                    <Prikk x={x50} y={y} farge={FARGE.lov} />
                    <line x1={x48} y1={y - 20} x2={x48} y2={y - 140} stroke="#0f172a" strokeWidth={3} />
                    <line x1={x50} y1={y - 20} x2={x50} y2={y - 290} stroke={FARGE.lov} strokeWidth={3} />
                    <Kort x={40} y={y - 300} anker="venstre" str={32} linjer={['28. august 1948', 'Ragnar Skancke, NS-minister:', 'den siste som blir skutt']} />
                    <Kort x={x50 - 20} y={y - 440} anker="venstre" str={32} linjer={['1950', 'Stortinget tar bort', 'dødsstraffen i fredstid']} farge={FARGE.lov} />
                </>
            )}
            {beat >= 5 && (
                <>
                    <Prikk x={x57} y={y} farge={FARGE.lovlig} />
                    <line x1={x57} y1={y - 20} x2={x57} y2={y - 90} stroke={FARGE.lovlig} strokeWidth={3} />
                    <Kort x={x57 + 40} y={y - 250} anker="hoyre" str={32} linjer={['1957', 'De siste med livstid', 'slipper ut']} farge={FARGE.lovlig} />
                </>
            )}
            <text x={HOYRE} y={H - 40} textAnchor="end" fontSize={32} fontWeight={800} fill="#334155">
                Tegningen viser retningen, ikke ekte tall
            </text>
        </>
    );
}

function Unnskyldning({ beat }: { beat: number }) {
    const m: Modus = 'unnskyldning';
    const y = AKSE_Y[m];
    const x45 = xAr(m, 1945);
    const x18 = xAr(m, 2018);
    return (
        <>
            <Akse modus={m} ar={[1940, 1960, 1980, 2000, 2020]} />
            <motion.rect
                x={x45}
                y={y - 34}
                width={x18 - x45}
                height={22}
                rx={8}
                fill={FARGE.kvinne}
                initial={{ opacity: 0 }}
                animate={{ opacity: beat === 0 ? 0.85 : 0.35 }}
            />
            <Prikk x={x45} y={y} farge={FARGE.kvinne} />
            <Prikk x={x18} y={y} farge={FARGE.lov} />
            {beat === 0 && (
                <>
                    <text x={(x45 + x18) / 2} y={y - 60} textAnchor="middle" fontSize={56} fontWeight={900} fill={FARGE.kvinne}>
                        over 70 år
                    </text>
                    <Kort x={x45 - 40} y={y + 90} anker="venstre" str={32} linjer={['Første året etter freden', 'Straffet uten dom']} farge={FARGE.kvinne} />
                    <Kort x={x18 + 60} y={y + 90} anker="hoyre" str={32} linjer={['2018', 'Statsminister Erna Solberg', 'ber om unnskyldning']} farge={FARGE.lov} />
                </>
            )}
            {beat === 1 && (
                <Kort
                    x={B / 2}
                    y={y + 80}
                    str={36}
                    linjer={[
                        'Erna Solberg, 2018:',
                        '«Vår konklusjon er at norske myndigheter',
                        'brøt med rettsstatens grunnprinsipp',
                        'om at ingen borger skal straffes uten dom',
                        'eller dømmes uten lov»',
                    ]}
                    farge={FARGE.lov}
                />
            )}
            {beat >= 2 && (
                <Kort
                    x={B / 2}
                    y={y + 90}
                    str={40}
                    linjer={['En rettsstat:', 'staten må selv følge lovene,', 'og ingen straffes uten en rettferdig rettssak']}
                    farge={FARGE.lov}
                />
            )}
        </>
    );
}

export function LandssvikTidslinje({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'dodsstraff';
    const linjer = OVERSKRIFT[modus];
    const tekst = linjer[Math.min(beat, linjer.length - 1)];
    return (
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #eef2f6 100%)' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <AnimatePresence mode="wait">
                    <motion.text
                        key={tekst}
                        x={B / 2}
                        y={96}
                        textAnchor="middle"
                        fontSize={56}
                        fontWeight={900}
                        fill="#0f172a"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {tekst}
                    </motion.text>
                </AnimatePresence>
                {modus === 'dodsstraff' && <Dodsstraff beat={beat} />}
                {modus === 'mildere' && <Mildere beat={beat} />}
                {modus === 'unnskyldning' && <Unnskyldning beat={beat} />}
            </svg>
        </div>
    );
}
