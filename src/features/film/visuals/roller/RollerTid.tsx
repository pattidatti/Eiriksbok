import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Vis } from './felles';
import { ORANSJE, ORANSJE_MORK, SKRIFT } from './farger';

/**
 * Tidslinja i rollefilmen (SVG 1600x900). To moduser:
 * - goffman: Goffmans liv, boka fra 1959 og den norske utgaven fra 1974.
 * - endring: roller som endrer seg sakte. Farsrollen, ABC-boka fra 1951, og fedre i dag.
 */

type Modus = 'goffman' | 'endring';

function Tekst({
    x,
    y,
    t,
    s = 34,
    vekt = 800,
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    t: string;
    s?: number;
    vekt?: number;
    farge?: string;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={s}
            fontWeight={vekt}
            fill={farge}
            fontFamily={SKRIFT}
        >
            {t}
        </text>
    );
}

/** En liten bok med tittel på ryggen. */
function Bok({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <rect x={x - 40} y={y - 56} width={80} height={112} rx={6} fill={farge} />
            <rect x={x - 40} y={y - 56} width={12} height={112} fill="#0f172a" opacity={0.3} />
            <rect x={x - 18} y={y - 30} width={46} height={8} rx={3} fill="#ffffff" opacity={0.8} />
            <rect x={x - 18} y={y - 14} width={34} height={6} rx={3} fill="#ffffff" opacity={0.6} />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Goffman                                                              */
/* ------------------------------------------------------------------ */

const G_FRA = 1910;
const G_TIL = 1990;
const gx = (ar: number) => 160 + ((ar - G_FRA) / (G_TIL - G_FRA)) * 1280;
const G_AKSE = 620;

function Goffman({ beat }: { beat: number }) {
    return (
        <>
            {/* Personen: et kort, ikke et portrett */}
            <g>
                <rect
                    x={110}
                    y={170}
                    width={460}
                    height={300}
                    rx={26}
                    fill="#ffffff"
                    stroke="#334155"
                    strokeWidth={4}
                />
                <Figur x={220} y={420} h={210} farge="#334155" hud="#e0ac69" har="#44403c" />
                <Tekst x={420} y={290} t="Erving" s={40} />
                <Tekst x={420} y={338} t="Goffman" s={40} />
                <Tekst x={420} y={392} t="sosiolog" s={30} vekt={600} farge="#475569" />
                <Tekst x={420} y={430} t="fra Canada" s={30} vekt={600} farge="#475569" />
            </g>
            {/* Aksen */}
            <line
                x1={140}
                y1={G_AKSE}
                x2={1460}
                y2={G_AKSE}
                stroke="#94a3b8"
                strokeWidth={6}
                strokeLinecap="round"
            />
            <Vis nar={beat >= 1}>
                <motion.rect
                    x={gx(1922)}
                    y={G_AKSE - 36}
                    height={30}
                    rx={15}
                    fill={ORANSJE}
                    initial={{ width: 0 }}
                    animate={{ width: gx(1982) - gx(1922) }}
                    transition={{ duration: 1.6, delay: 0.3, ease: 'easeInOut' }}
                />
                <circle cx={gx(1922)} cy={G_AKSE} r={12} fill={ORANSJE_MORK} />
                <circle cx={gx(1982)} cy={G_AKSE} r={12} fill={ORANSJE_MORK} />
                <Tekst x={gx(1922)} y={G_AKSE + 56} t="1922" s={38} />
                <Tekst x={gx(1982)} y={G_AKSE + 56} t="1982" s={38} />
                <Tekst
                    x={(gx(1922) + gx(1982)) / 2}
                    y={G_AKSE - 52}
                    t="Goffmans liv"
                    s={30}
                    vekt={700}
                    farge={ORANSJE_MORK}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <line
                    x1={gx(1959)}
                    y1={G_AKSE}
                    x2={gx(1959)}
                    y2={480}
                    stroke="#1e40af"
                    strokeWidth={4}
                />
                <circle cx={gx(1959)} cy={G_AKSE} r={12} fill="#1e40af" />
                <rect
                    x={gx(1959) - 230}
                    y={200}
                    width={460}
                    height={280}
                    rx={24}
                    fill="#eff6ff"
                    stroke="#1e40af"
                    strokeWidth={4}
                />
                <Bok x={gx(1959) - 150} y={340} farge="#1e40af" />
                <Tekst x={gx(1959) + 50} y={270} t="1959" s={44} farge="#1e3a8a" />
                <Tekst x={gx(1959) + 50} y={330} t="Boka om hvordan" s={28} vekt={600} />
                <Tekst x={gx(1959) + 50} y={368} t="vi viser oss fram" s={28} vekt={600} />
                <Tekst x={gx(1959) + 50} y={406} t="i hverdagen" s={28} vekt={600} />
            </Vis>
            <Vis nar={beat >= 3}>
                <line
                    x1={gx(1974)}
                    y1={G_AKSE}
                    x2={gx(1974)}
                    y2={720}
                    stroke="#b91c1c"
                    strokeWidth={4}
                />
                <circle cx={gx(1974)} cy={G_AKSE} r={12} fill="#b91c1c" />
                <rect
                    x={gx(1974) - 400}
                    y={720}
                    width={540}
                    height={150}
                    rx={24}
                    fill="#fef2f2"
                    stroke="#b91c1c"
                    strokeWidth={4}
                />
                <Bok x={gx(1974) - 320} y={795} farge="#b91c1c" />
                <Tekst x={gx(1974) - 60} y={772} t="1974: på norsk" s={36} farge="#991b1b" />
                <Tekst
                    x={gx(1974) - 60}
                    y={828}
                    t="«Vårt rollespill til daglig»"
                    s={28}
                    vekt={700}
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Roller endrer seg                                                    */
/* ------------------------------------------------------------------ */

const E_FRA = 1940;
const E_IDAG = 2026;
const ex = (ar: number) => 160 + ((ar - E_FRA) / (E_IDAG - E_FRA)) * 1280;
const E_AKSE = 740;

function Endring({ beat }: { beat: number }) {
    return (
        <>
            <line
                x1={140}
                y1={E_AKSE}
                x2={1460}
                y2={E_AKSE}
                stroke="#94a3b8"
                strokeWidth={6}
                strokeLinecap="round"
            />
            <circle cx={ex(E_IDAG)} cy={E_AKSE} r={14} fill="#0f172a" />
            <Tekst x={ex(E_IDAG) - 20} y={E_AKSE + 56} t="I dag" s={36} />
            {beat === 0 && (
                <>
                    {/* En rolle som ligger nesten stille, så bøyer litt av */}
                    <path
                        d={`M 160 600 L 900 600 C 1100 600, 1250 560, 1440 500`}
                        fill="none"
                        stroke={ORANSJE}
                        strokeWidth={10}
                        strokeLinecap="round"
                    />
                    <Kort x={560} y={480} linjer={['Stabile over lang tid']} storrelse={38} />
                    <Kort
                        x={1240}
                        y={400}
                        linjer={['men kan endre seg sakte']}
                        storrelse={34}
                        kant={ORANSJE}
                    />
                </>
            )}
            <Vis nar={beat >= 1}>
                <path
                    d={`M ${ex(E_IDAG - 50)} ${E_AKSE + 90} L ${ex(E_IDAG - 50)} ${E_AKSE + 110} L ${ex(E_IDAG)} ${E_AKSE + 110} L ${ex(E_IDAG)} ${E_AKSE + 90}`}
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth={6}
                />
                <Tekst
                    x={(ex(E_IDAG - 50) + ex(E_IDAG)) / 2 - 60}
                    y={E_AKSE + 56}
                    t="De siste 50 årene"
                    s={32}
                    farge="#0f766e"
                />
            </Vis>
            {beat === 1 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <Figur x={1000} y={640} h={300} farge="#0f766e" hud="#c68642" har="#1c1917" />
                    <Kort
                        x={600}
                        y={440}
                        linjer={['Farsrollen', 'har endret seg mye']}
                        storrelse={40}
                        kant="#0f766e"
                    />
                    <Tekst
                        x={600}
                        y={560}
                        t="Store norske leksikon"
                        s={28}
                        vekt={600}
                        farge="#475569"
                    />
                </motion.g>
            )}
            {beat === 2 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <rect
                        x={260}
                        y={200}
                        width={1080}
                        height={420}
                        rx={30}
                        fill="#ffffff"
                        stroke="#334155"
                        strokeWidth={4}
                    />
                    <Tekst x={800} y={280} t="Kjønnsrolle" s={56} />
                    <Tekst
                        x={800}
                        y={350}
                        t="normene og forventningene som hører til"
                        s={34}
                        vekt={600}
                    />
                    <Tekst
                        x={800}
                        y={396}
                        t="det å være gutt eller jente, mann eller kvinne"
                        s={34}
                        vekt={600}
                    />
                    <Figur x={640} y={590} h={150} farge="#2563eb" hud="#e0ac69" har="#44403c" />
                    <Figur x={760} y={590} h={150} farge="#db2777" hud="#c68642" har="#1c1917" />
                    <Figur x={860} y={590} h={110} farge="#0891b2" hud="#ffdbac" har="#a16207" />
                    <Figur x={960} y={590} h={110} farge="#e11d48" hud="#8d5524" har="#1c1917" />
                </motion.g>
            )}
            <Vis nar={beat >= 3 && beat <= 4}>
                {/* ABC-boka fra 1951 */}
                <line
                    x1={ex(1951)}
                    y1={E_AKSE}
                    x2={ex(1951)}
                    y2={640}
                    stroke="#a16207"
                    strokeWidth={4}
                />
                <circle cx={ex(1951)} cy={E_AKSE} r={12} fill="#a16207" />
                <Tekst x={ex(1951)} y={E_AKSE + 56} t="1951" s={38} farge="#78350f" />
                <rect
                    x={120}
                    y={190}
                    width={640}
                    height={450}
                    rx={24}
                    fill="#fefce8"
                    stroke="#a16207"
                    strokeWidth={5}
                />
                <Tekst x={440} y={246} t="En norsk ABC-bok" s={38} farge="#78350f" />
                {/* Mor syr */}
                <Figur x={230} y={520} h={190} farge="#be185d" hud="#ffdbac" har="#a16207" />
                <rect
                    x={262}
                    y={430}
                    width={60}
                    height={40}
                    rx={6}
                    fill="#fde68a"
                    stroke="#78350f"
                    strokeWidth={2}
                />
                <line x1={300} y1={420} x2={312} y2={470} stroke="#334155" strokeWidth={3} />
                <Tekst x={230} y={590} t="mor syr" s={28} vekt={700} />
                {/* Far leser avisa */}
                <Figur x={440} y={520} h={190} farge="#1e3a8a" hud="#e0ac69" har="#44403c" />
                <rect
                    x={400}
                    y={380}
                    width={80}
                    height={90}
                    fill="#f1f5f9"
                    stroke="#475569"
                    strokeWidth={3}
                />
                {[400, 420, 440].map((y) => (
                    <line
                        key={y}
                        x1={410}
                        y1={y}
                        x2={470}
                        y2={y}
                        stroke="#94a3b8"
                        strokeWidth={4}
                    />
                ))}
                <Tekst x={440} y={590} t="far leser avisa" s={28} vekt={700} />
                {/* Datteren leker med dukken */}
                <Figur x={650} y={520} h={130} farge="#db2777" hud="#ffdbac" har="#a16207" />
                <circle cx={690} cy={470} r={11} fill="#fcd34d" />
                <rect x={682} y={480} width={16} height={26} rx={4} fill="#f472b6" />
                <Tekst x={650} y={590} t="datteren: dukke" s={28} vekt={700} />
            </Vis>
            <Vis nar={beat === 4}>
                <rect
                    x={860}
                    y={190}
                    width={620}
                    height={450}
                    rx={24}
                    fill="#f0fdfa"
                    stroke="#0f766e"
                    strokeWidth={5}
                />
                <Tekst x={1170} y={246} t="Den største endringen" s={38} farge="#115e59" />
                <Figur x={1080} y={560} h={240} farge="#0f766e" hud="#c68642" har="#1c1917" />
                <Figur x={1230} y={560} h={140} farge={ORANSJE} hud="#ffdbac" har="#a16207" />
                <path
                    d="M 1120 440 Q 1170 470 1210 470"
                    fill="none"
                    stroke="#c68642"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <Tekst
                    x={1170}
                    y={600}
                    t="Fedre: mye mer tid med barna enn før"
                    s={30}
                    vekt={700}
                />
                <line
                    x1={ex(E_IDAG)}
                    y1={E_AKSE}
                    x2={ex(E_IDAG)}
                    y2={640}
                    stroke="#0f766e"
                    strokeWidth={4}
                />
            </Vis>
            {beat >= 5 && (
                <>
                    {/* Én gjør det på en ny måte, så flere, så blir det vanlig */}
                    {[
                        { x: 330, n: 1, tekst: 'Noen gjør det nytt' },
                        { x: 800, n: 3, tekst: 'Flere gjør det' },
                        { x: 1270, n: 7, tekst: 'Det nye blir vanlig' },
                    ].map((g, i) => (
                        <motion.g
                            key={g.x}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.8 }}
                        >
                            <rect
                                x={g.x - 200}
                                y={200}
                                width={400}
                                height={440}
                                rx={26}
                                fill="#ffffff"
                                stroke="#cbd5e1"
                                strokeWidth={3}
                            />
                            <Tekst x={g.x} y={256} t={g.tekst} s={34} />
                            {Array.from({ length: g.n }, (_, j) => {
                                const kol = j % 4;
                                const rad = Math.floor(j / 4);
                                const bredde = Math.min(g.n, 4);
                                return (
                                    <Figur
                                        key={j}
                                        x={g.x - ((bredde - 1) * 80) / 2 + kol * 80}
                                        y={460 + rad * 150}
                                        h={130}
                                        farge={ORANSJE}
                                        hud={['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][j % 4]}
                                    />
                                );
                            })}
                        </motion.g>
                    ))}
                    {[565, 1035].map((x) => (
                        <polygon
                            key={x}
                            points={`${x - 18},${400} ${x + 18},${420} ${x - 18},${440}`}
                            fill="#94a3b8"
                        />
                    ))}
                </>
            )}
        </>
    );
}

/* ------------------------------------------------------------------ */

const OVERSKRIFTER: Record<Modus, string[]> = {
    goffman: [
        'Erving Goffman',
        'Han levde fra 1922 til 1982',
        'Boka kom i 1959',
        'På norsk i 1974',
    ],
    endring: [
        'Roller endrer seg sakte',
        'Farsrollen',
        'Kjønnsroller',
        'ABC-boka fra 1951',
        'Siden den gang',
        'Roller er ikke lover som står fast for alltid',
    ],
};

export function RollerTid({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'goffman';
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'goffman' && <Goffman beat={beat} />}
                {modus === 'endring' && <Endring beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
