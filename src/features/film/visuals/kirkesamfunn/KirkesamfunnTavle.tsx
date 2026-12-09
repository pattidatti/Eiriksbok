import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Tavlene i kirkesamfunn-filmen, tegnet på 1600x900.
 *
 * - «filioque»: Faderen, Sønnen og Ånden. Vestkirken: Ånden fra begge. Østkirken: fra Faderen.
 *   Pilene viser bare hva hver side sa, med avsender over hvert panel.
 * - «avlat»: Luther, avlaten, de 95 læresetningene og skriftene som blir trykt.
 * - «familier»: de tre familiene. Stolper for medlemstallene og en enkel tegning av hvem som
 *   leder: paven øverst, mange selvstyrende kirker i en ring, og spredte menigheter.
 */

type Modus = 'filioque' | 'avlat' | 'familier';

const B = 1600;
const H = 900;

const Vis = ({ nar, children }: { nar: boolean; children: ReactNode }) =>
    nar ? (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    ) : null;

function T({
    x,
    y,
    children,
    str = 34,
    farge = FARGE.tekst,
    vekt = 800,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    vekt?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text x={x} y={y} textAnchor={anker} fontSize={str} fontWeight={vekt} fill={farge}>
            {children}
        </text>
    );
}

/* ---------------- Filioque ---------------- */

type P = [number, number];

function Person({ p, r, linjer, farge }: { p: P; r: number; linjer: string[]; farge: string }) {
    const str = r > 100 ? 34 : 30;
    return (
        <g>
            <circle cx={p[0]} cy={p[1]} r={r} fill="#ffffff" stroke={farge} strokeWidth={8} />
            {linjer.map((l, i) => (
                <T
                    key={l}
                    x={p[0]}
                    y={p[1] + 12 + (i - (linjer.length - 1) / 2) * 38}
                    str={str}
                    farge={farge}
                >
                    {l}
                </T>
            ))}
        </g>
    );
}

function Pil({
    fra,
    til,
    r,
    farge,
    bredde = 9,
}: {
    fra: P;
    til: P;
    r: number;
    farge: string;
    bredde?: number;
}) {
    const dx = til[0] - fra[0];
    const dy = til[1] - fra[1];
    const l = Math.hypot(dx, dy);
    const a: P = [fra[0] + (dx / l) * (r + 8), fra[1] + (dy / l) * (r + 8)];
    const b: P = [til[0] - (dx / l) * (r + 26), til[1] - (dy / l) * (r + 26)];
    return (
        <motion.line
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke={farge}
            strokeWidth={bredde}
            markerEnd={`url(#ks-pil-${farge.slice(1)})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        />
    );
}

const FARGER_PIL = [FARGE.katolsk, FARGE.ortodoks, FARGE.gull, '#475569'];

function Treenighet({ p, r, farge }: { p: { f: P; s: P; a: P }; r: number; farge: string }) {
    return (
        <>
            <Person p={p.f} r={r} linjer={['Faderen']} farge={farge} />
            <Person p={p.s} r={r} linjer={['Sønnen']} farge={farge} />
            <Person p={p.a} r={r} linjer={['Ånden']} farge={farge} />
        </>
    );
}

function Filioque({ beat }: { beat: number }) {
    const stor = beat <= 1;
    const V = { f: [400, 300] as P, s: [220, 580] as P, a: [580, 580] as P };
    const O = { f: [1200, 300] as P, s: [1020, 580] as P, a: [1380, 580] as P };
    return (
        <>
            {stor && (
                <>
                    <Person p={[800, 330]} r={125} linjer={['Gud Fader']} farge={FARGE.dempet} />
                    <Person p={[560, 650]} r={125} linjer={['Sønnen']} farge={FARGE.dempet} />
                    <Person
                        p={[1040, 650]}
                        r={125}
                        linjer={['Den hellige', 'ånd']}
                        farge={FARGE.dempet}
                    />
                    <Vis nar={beat === 1}>
                        <ellipse
                            cx={800}
                            cy={520}
                            rx={470}
                            ry={360}
                            fill="none"
                            stroke={FARGE.gull}
                            strokeWidth={10}
                            strokeDasharray="4 0"
                        />
                        <rect x={1150} y={150} width={430} height={110} rx={16} fill="#ffffff" />
                        <T x={1365} y={195} str={30} farge={FARGE.gull}>
                            Begge sider:
                        </T>
                        <T x={1365} y={238} str={30} farge={FARGE.gull}>
                            én Gud i tre personer
                        </T>
                    </Vis>
                </>
            )}
            {!stor && (
                <>
                    <rect
                        x={30}
                        y={150}
                        width={740}
                        height={720}
                        rx={26}
                        fill="#fff7ed"
                        stroke={FARGE.katolsk}
                        strokeWidth={4}
                    />
                    <T x={400} y={208} str={40} farge={FARGE.katolsk}>
                        Vestkirken:
                    </T>
                    <Treenighet p={V} r={95} farge={FARGE.katolsk} />
                    <Pil fra={V.f} til={V.a} r={95} farge={FARGE.katolsk} />
                    <Pil
                        fra={V.s}
                        til={V.a}
                        r={95}
                        farge={beat >= 4 ? FARGE.gull : FARGE.katolsk}
                        bredde={beat >= 4 ? 14 : 9}
                    />
                    <T x={400} y={735} str={30} farge={FARGE.katolsk}>
                        Ånden kommer fra Faderen og Sønnen
                    </T>
                    <Vis nar={beat >= 3}>
                        <rect
                            x={830}
                            y={150}
                            width={740}
                            height={720}
                            rx={26}
                            fill="#ecfeff"
                            stroke={FARGE.ortodoks}
                            strokeWidth={4}
                        />
                        <T x={1200} y={208} str={40} farge={FARGE.ortodoks}>
                            Østkirken:
                        </T>
                        <Treenighet p={O} r={95} farge={FARGE.ortodoks} />
                        <Pil fra={O.f} til={O.a} r={95} farge={FARGE.ortodoks} />
                        <T x={1200} y={735} str={30} farge={FARGE.ortodoks}>
                            Ånden kommer bare fra Faderen
                        </T>
                    </Vis>
                    <Vis nar={beat >= 4}>
                        <rect
                            x={60}
                            y={760}
                            width={680}
                            height={100}
                            rx={14}
                            fill="#ffffff"
                            stroke={FARGE.gull}
                            strokeWidth={4}
                        />
                        <T x={400} y={803} str={36} farge={FARGE.gull}>
                            filioque = og fra Sønnen
                        </T>
                        <T x={400} y={843} str={28} farge="#57534e" vekt={700}>
                            vanlig i vest på 400- og 500-tallet
                        </T>
                    </Vis>
                </>
            )}
        </>
    );
}

/* ---------------- Avlat ---------------- */

function Munk({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M -60 0 L -42 -170 Q 0 -196 42 -170 L 60 0 Z" fill="#57534e" />
            <circle cy={-222} r={46} fill="#f2c9a0" />
            <path
                d="M -46 -232 A 46 46 0 0 1 46 -232 L 32 -244 A 32 20 0 0 0 -32 -244 Z"
                fill="#5b3a1e"
            />
            <rect x={-34} y={-130} width={68} height={50} rx={5} fill="#1f2937" />
        </g>
    );
}

function Ark({
    x,
    y,
    rot = 0,
    tekst = true,
}: {
    x: number;
    y: number;
    rot?: number;
    tekst?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${rot})`}>
            <rect
                x={-110}
                y={-145}
                width={220}
                height={290}
                rx={6}
                fill="#fffbeb"
                stroke="#a16207"
                strokeWidth={4}
            />
            {tekst &&
                Array.from({ length: 9 }, (_, i) => (
                    <rect
                        key={i}
                        x={-80}
                        y={-110 + i * 26}
                        width={i % 3 === 2 ? 110 : 160}
                        height={8}
                        rx={4}
                        fill="#d6c7ae"
                    />
                ))}
        </g>
    );
}

function Avlat({ beat }: { beat: number }) {
    return (
        <>
            <Munk x={260} y={820} />
            <T x={260} y={860} str={36} farge="#44403c">
                Martin Luther
            </T>
            <Vis nar={beat === 0}>
                <rect x={560} y={300} width={760} height={190} rx={20} fill="#ffffff" />
                <T x={940} y={370} str={36} farge="#57534e">
                    en tysk munk
                </T>
                <T x={940} y={430} str={36} farge="#57534e">
                    som underviste i kristen lære
                </T>
            </Vis>
            <Vis nar={beat === 1 || beat === 2}>
                {/* Penger går til kirken. */}
                <rect x={980} y={520} width={300} height={200} rx={14} fill="#92400e" />
                <rect x={980} y={500} width={300} height={40} rx={10} fill="#b45309" />
                <rect x={1100} y={506} width={60} height={10} rx={4} fill="#1f2937" />
                <T x={1130} y={640} str={40} farge="#fef3c7">
                    kirken
                </T>
                {[0, 1, 2].map((i) => (
                    <motion.g
                        key={i}
                        initial={{ y: -260, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.9, delay: i * 0.35 }}
                    >
                        <circle
                            cx={1100 + i * 30}
                            cy={460 - i * 40}
                            r={26}
                            fill="#fbbf24"
                            stroke="#a16207"
                            strokeWidth={4}
                        />
                    </motion.g>
                ))}
                <rect x={440} y={230} width={540} height={150} rx={18} fill="#ffffff" />
                <T x={710} y={290} str={34} farge="#57534e">
                    Avlat:
                </T>
                <T x={710} y={345} str={34} farge="#b45309">
                    betale penger for syndene
                </T>
            </Vis>
            <Vis nar={beat === 2}>
                <rect
                    x={440}
                    y={400}
                    width={540}
                    height={170}
                    rx={18}
                    fill="#ffffff"
                    stroke="#e2e8f0"
                    strokeWidth={3}
                />
                <T x={710} y={456} str={30} farge="#57534e">
                    i stedet for å
                </T>
                <T x={710} y={510} str={34} farge="#1d4ed8">
                    angre og gjøre opp
                </T>
                <T x={710} y={550} str={26} farge="#57534e" vekt={700}>
                    for det de hadde gjort
                </T>
            </Vis>
            <Vis nar={beat === 3}>
                <Ark x={900} y={500} />
                <rect x={1080} y={360} width={440} height={260} rx={20} fill="#ffffff" />
                <T x={1300} y={440} str={72} farge={FARGE.brudd} vekt={900}>
                    95
                </T>
                <T x={1300} y={500} str={36} farge="#44403c">
                    læresetninger
                </T>
                <T x={1300} y={570} str={32} farge="#57534e">
                    kjent 31. oktober 1517
                </T>
            </Vis>
            <Vis nar={beat >= 4}>
                {Array.from({ length: 7 }, (_, i) => (
                    <motion.g
                        key={i}
                        initial={{ x: 0, y: 0, opacity: 0 }}
                        animate={{ x: (i - 3) * 150, y: Math.abs(i - 3) * 30, opacity: 1 }}
                        transition={{ duration: 0.9, delay: i * 0.12 }}
                    >
                        <Ark x={1000} y={480} rot={(i - 3) * 6} />
                    </motion.g>
                ))}
                <rect x={620} y={760} width={760} height={90} rx={18} fill="#ffffff" />
                <T x={1000} y={818} str={36} farge="#44403c">
                    trykt og solgt i by etter by
                </T>
            </Vis>
        </>
    );
}

/* ---------------- Tre familier ---------------- */

const KOL = [300, 800, 1300];
const BUNN = 860;
const MAKS = 300;
const VERDI = [1360, 260, 800];

function Stolpe({
    i,
    farge,
    etikett,
    under,
}: {
    i: number;
    farge: string;
    etikett: string;
    under?: string;
}) {
    const h = (VERDI[i] / VERDI[0]) * MAKS;
    return (
        <g>
            <motion.rect
                x={KOL[i] - 80}
                width={160}
                fill={farge}
                initial={{ y: BUNN, height: 0 }}
                animate={{ y: BUNN - h, height: h }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
            <T x={KOL[i]} y={BUNN - h - (under ? 52 : 16)} str={40} farge={farge} vekt={900}>
                {etikett}
            </T>
            {under && (
                <T x={KOL[i]} y={BUNN - h - 14} str={28} farge="#57534e" vekt={700}>
                    {under}
                </T>
            )}
        </g>
    );
}

function Familier({ beat }: { beat: number }) {
    // Ringen av selvstyrende ortodokse kirker.
    const ring = Array.from({ length: 7 }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
        return [KOL[1] + Math.cos(a) * 90, 330 + Math.sin(a) * 90] as P;
    });
    const spredt: P[] = [
        [1190, 260],
        [1260, 330],
        [1350, 250],
        [1420, 340],
        [1230, 410],
        [1320, 420],
        [1400, 440],
        [1170, 350],
    ];
    return (
        <>
            {KOL.map((x, i) => (
                <line
                    key={i}
                    x1={x - 120}
                    x2={x + 120}
                    y1={BUNN}
                    y2={BUNN}
                    stroke="#94a3b8"
                    strokeWidth={4}
                />
            ))}
            <T x={KOL[0]} y={195} str={42} farge={FARGE.katolsk}>
                Den katolske kirke
            </T>
            <T x={KOL[1]} y={195} str={42} farge={FARGE.ortodoks}>
                Ortodokse kirker
            </T>
            <T x={KOL[2]} y={195} str={42} farge={FARGE.protestant}>
                Protestantiske kirker
            </T>

            <Vis nar={beat >= 1}>
                <Stolpe
                    i={0}
                    farge={FARGE.katolsk}
                    etikett="ca. 1,36 milliarder"
                    under="kirkens egne tall, 2020"
                />
            </Vis>
            <Vis nar={beat >= 2}>
                {/* Paven øverst, makten ovenfra og ned. */}
                <circle cx={KOL[0]} cy={250} r={22} fill={FARGE.katolsk} />
                {[-60, 0, 60].map((dx) => (
                    <g key={dx}>
                        <line
                            x1={KOL[0]}
                            y1={272}
                            x2={KOL[0] + dx}
                            y2={318}
                            stroke={FARGE.katolsk}
                            strokeWidth={4}
                        />
                        <circle
                            cx={KOL[0] + dx}
                            cy={330}
                            r={14}
                            fill={FARGE.katolsk}
                            opacity={0.8}
                        />
                        {[-24, 0, 24].map((d2) => (
                            <g key={d2}>
                                <line
                                    x1={KOL[0] + dx}
                                    y1={344}
                                    x2={KOL[0] + dx + d2}
                                    y2={378}
                                    stroke={FARGE.katolsk}
                                    strokeWidth={3}
                                    opacity={0.6}
                                />
                                <circle
                                    cx={KOL[0] + dx + d2}
                                    cy={386}
                                    r={8}
                                    fill={FARGE.katolsk}
                                    opacity={0.6}
                                />
                            </g>
                        ))}
                    </g>
                ))}
                <T x={KOL[0] + 36} y={262} str={32} farge="#57534e" vekt={800} anker="start">
                    paven
                </T>
                <T x={KOL[0]} y={446} str={32} farge={FARGE.katolsk}>
                    ovenfra og ned
                </T>
            </Vis>
            <Vis nar={beat >= 3}>
                <Stolpe i={1} farge={FARGE.ortodoks} etikett="ca. 260 millioner" />
                {ring.map(([x, y], i) => (
                    <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={i === 0 && beat >= 4 ? 26 : 20}
                        fill={FARGE.ortodoks}
                        stroke={i === 0 && beat >= 4 ? '#f59e0b' : '#ffffff'}
                        strokeWidth={i === 0 && beat >= 4 ? 6 : 3}
                    />
                ))}
                <T x={KOL[1]} y={470} str={32} farge={FARGE.ortodoks}>
                    ingen felles sjef
                </T>
            </Vis>
            <Vis nar={beat === 4}>
                <rect
                    x={KOL[1] - 320}
                    y={590}
                    width={640}
                    height={110}
                    rx={14}
                    fill="#ffffff"
                    stroke="#f59e0b"
                    strokeWidth={3}
                />
                <T x={KOL[1]} y={632} str={28} farge="#92400e">
                    Konstantinopel: første blant likemenn
                </T>
                <T x={KOL[1]} y={678} str={26} farge="#57534e" vekt={700}>
                    men de ortodokse er uenige om makten
                </T>
            </Vis>
            <Vis nar={beat >= 5}>
                <Stolpe i={2} farge={FARGE.protestant} etikett="ca. 800 millioner" />
                {spredt.map(([x, y], i) => (
                    <motion.circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={14}
                        fill={FARGE.protestant}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.25 }}
                    />
                ))}
                <T x={KOL[2]} y={500} str={32} farge={FARGE.protestant}>
                    ingen felles organisasjon
                </T>
            </Vis>
        </>
    );
}

const BRIKKE: Record<Modus, string[]> = {
    filioque: ['Treenighetslæren', 'Én Gud i tre personer', 'Vestkirken', 'Østkirken', 'Filioque'],
    avlat: ['Martin Luther', 'Avlat', 'Avlat', '31. oktober 1517', 'Boktrykk'],
    familier: [
        'Tre store familier',
        'Den katolske kirke: størst',
        'Paven i Vatikanet',
        'De ortodokse kirkene',
        'Den første blant likemenn',
        'De protestantiske kirkene',
    ],
};

export function KirkesamfunnTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'filioque';
    const liste = BRIKKE[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f4f1ea' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    {FARGER_PIL.map((f) => (
                        <marker
                            key={f}
                            id={`ks-pil-${f.slice(1)}`}
                            viewBox="0 0 10 10"
                            refX="5"
                            refY="5"
                            markerWidth="4"
                            markerHeight="4"
                            orient="auto"
                        >
                            <path d="M0,0 L10,5 L0,10 z" fill={f} />
                        </marker>
                    ))}
                </defs>
                {modus === 'filioque' && <Filioque beat={beat} />}
                {modus === 'avlat' && <Avlat beat={beat} />}
                {modus === 'familier' && <Familier beat={beat} />}
            </svg>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
