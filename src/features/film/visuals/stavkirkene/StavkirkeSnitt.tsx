import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Snitt og tegninger i 2D for stavkirke-filmen.
 * «laft»: laftehus mot stavkirke, hvem som bærer vekten. «jord»: stolpekirken som råtner
 * nede i den våte jorda. «tre»: malmfurua som tørker på rot, harpiksen og sponen. «portal»:
 * nordportalen på Urnes, tidslinja og dragen på skipsstevnen.
 */

type Modus = 'laft' | 'jord' | 'tre' | 'portal';

const B = 1600;
const H = 900;
const MORK = '#0f172a';
const TRE = '#8a5a32';
const TRE_MORK = '#5c3b22';
const GULL = '#f59e0b';
const ROD = '#b91c1c';
const BLA = '#2563eb';

function Etikett({
    x,
    y,
    tekst,
    farge = MORK,
    anker = 'middle',
    str = 38,
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    str?: number;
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
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** Pil nedover: tyngden som presses mot bakken. */
function PilNed({
    x,
    y,
    lengde = 70,
    farge = ROD,
}: {
    x: number;
    y: number;
    lengde?: number;
    farge?: string;
}) {
    return (
        <g>
            <line
                x1={x}
                y1={y}
                x2={x}
                y2={y + lengde - 18}
                stroke={farge}
                strokeWidth={9}
                strokeLinecap="round"
            />
            <polygon
                points={`${x - 16},${y + lengde - 22} ${x + 16},${y + lengde - 22} ${x},${y + lengde}`}
                fill={farge}
            />
        </g>
    );
}

/* ------------------------------------------------------------------ laft */

const BAKKE = 770;

function Laft({ beat }: { beat: number }) {
    const stokker = Array.from({ length: 7 }, (_, i) => BAKKE - 52 - i * 52);
    const kirkeTopp = beat >= 3 ? 200 : 420;
    const stavX = [940, 1150, 1360];
    const plankeX: number[] = [];
    for (let i = 0; i < stavX.length - 1; i++)
        for (let x = stavX[i] + 30; x < stavX[i + 1] - 20; x += 26) plankeX.push(x);
    return (
        <g>
            <rect x={0} y={BAKKE} width={B} height={H - BAKKE} fill="#7d9a5b" />
            {/* Laftehuset */}
            <g>
                {stokker.map((y, i) => (
                    <rect
                        key={i}
                        x={190}
                        y={y}
                        width={500}
                        height={50}
                        rx={25}
                        fill={beat === 1 ? '#d9a441' : TRE}
                        stroke={TRE_MORK}
                        strokeWidth={4}
                    />
                ))}
                <polygon
                    points={`170,${stokker[6]} 710,${stokker[6]} 440,${stokker[6] - 150}`}
                    fill="#3b2a1f"
                />
                <Etikett x={440} y={BAKKE + 70} tekst="Laftehus" />
                {beat === 1 &&
                    stokker.map((y, i) => (
                        <Inn key={i} forsinkelse={i * 0.12}>
                            <PilNed x={i % 2 ? 330 : 550} y={y - 30} lengde={60} />
                        </Inn>
                    ))}
                {beat === 1 && (
                    <Inn forsinkelse={0.6}>
                        <Etikett
                            x={440}
                            y={stokker[6] - 175}
                            tekst="Hver stokk bærer"
                            farge={ROD}
                        />
                    </Inn>
                )}
                {beat === 3 && <Etikett x={440} y={stokker[6] - 175} tekst="Lavt" farge={ROD} />}
            </g>
            {/* Stavkirken */}
            {beat >= 2 && (
                <Inn>
                    <motion.g initial={false} animate={{ opacity: 1 }}>
                        <rect x={900} y={BAKKE - 36} width={500} height={30} fill={TRE_MORK} />
                        {plankeX.map((x) => (
                            <motion.rect
                                key={x}
                                x={x}
                                width={22}
                                fill={beat >= 2 ? '#c7b8a4' : TRE}
                                stroke="#a8977f"
                                strokeWidth={2}
                                initial={{ y: 420, height: BAKKE - 36 - 420 }}
                                animate={{ y: kirkeTopp, height: BAKKE - 36 - kirkeTopp }}
                                transition={{ duration: 1.4 }}
                            />
                        ))}
                        {stavX.map((x) => (
                            <motion.rect
                                key={x}
                                x={x - 22}
                                width={44}
                                fill={GULL}
                                stroke={TRE_MORK}
                                strokeWidth={4}
                                initial={{ y: 420, height: BAKKE - 36 - 420 }}
                                animate={{ y: kirkeTopp, height: BAKKE - 36 - kirkeTopp }}
                                transition={{ duration: 1.4 }}
                            />
                        ))}
                        <motion.rect
                            x={900}
                            width={500}
                            height={28}
                            fill={TRE_MORK}
                            initial={{ y: 392 }}
                            animate={{ y: kirkeTopp - 28 }}
                            transition={{ duration: 1.4 }}
                        />
                        {beat === 2 &&
                            stavX.map((x) => (
                                <motion.g
                                    key={`p${x}`}
                                    initial={{ y: 0 }}
                                    animate={{ y: kirkeTopp - 420 }}
                                    transition={{ duration: 1.4 }}
                                >
                                    <PilNed x={x} y={340} lengde={70} />
                                </motion.g>
                            ))}
                    </motion.g>
                    <Etikett x={1150} y={BAKKE + 70} tekst="Stavkirke" />
                    {beat === 2 && (
                        <Inn forsinkelse={0.6}>
                            <Etikett
                                x={1150}
                                y={560}
                                tekst="Planker: bærer"
                                farge="#334155"
                                str={34}
                            />
                            <Etikett
                                x={1150}
                                y={605}
                                tekst="nesten ingenting"
                                farge="#334155"
                                str={34}
                            />
                        </Inn>
                    )}
                    {beat === 3 && (
                        <Inn forsinkelse={1.2}>
                            <Etikett x={1150} y={160} tekst="Høy og luftig" farge={ROD} />
                        </Inn>
                    )}
                </Inn>
            )}
        </g>
    );
}

/* ------------------------------------------------------------------ jord */

const JORD = 520;

function Jord({ beat, playing }: { beat: number; playing: boolean }) {
    const stolper = [560, 800, 1040];
    const dybde = 170;
    const faller = beat === 3;
    return (
        <g>
            <rect x={0} y={JORD} width={B} height={H - JORD} fill="#6b4f36" />
            <rect x={0} y={JORD} width={B} height={26} fill="#4f7a3e" />
            {/* Fukt i jorda */}
            {beat >= 1 &&
                Array.from({ length: 46 }, (_, i) => (
                    <motion.circle
                        key={i}
                        cx={60 + ((i * 97) % 1480)}
                        cy={JORD + 50 + ((i * 53) % 300)}
                        r={7}
                        fill="#60a5fa"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: beat === 4 ? 0.35 : 0.85 }}
                        transition={{ delay: playing ? (i % 10) * 0.08 : 0 }}
                    />
                ))}
            {beat === 1 && (
                <Inn forsinkelse={0.5}>
                    <Etikett x={1340} y={JORD + 120} tekst="Våt jord" farge={MORK} />
                </Inn>
            )}
            {/* Stolpekirken */}
            {beat <= 3 && (
                <motion.g
                    initial={false}
                    animate={faller ? { rotate: 14, y: 46, x: 30 } : { rotate: 0, y: 0, x: 0 }}
                    transition={{ duration: 2.4, ease: 'easeIn' }}
                    style={{ transformOrigin: '1040px 520px', transformBox: 'view-box' }}
                >
                    {stolper.map((x) => (
                        <g key={x}>
                            <rect
                                x={x - 24}
                                y={250}
                                width={48}
                                height={JORD - 250 + dybde}
                                fill={TRE}
                                stroke={TRE_MORK}
                                strokeWidth={4}
                            />
                            {beat >= 2 && (
                                <motion.rect
                                    x={x - 24}
                                    y={JORD - 30}
                                    width={48}
                                    height={dybde + 30}
                                    fill="#2b1d14"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 0.92 }}
                                    transition={{ duration: 1.2 }}
                                />
                            )}
                        </g>
                    ))}
                    <rect
                        x={500}
                        y={250}
                        width={600}
                        height={JORD - 250}
                        fill="#a77b4f"
                        opacity={0.55}
                    />
                    <polygon points={`470,252 1130,252 800,95`} fill="#3b2a1f" />
                </motion.g>
            )}
            {beat === 0 && (
                <Inn forsinkelse={0.4}>
                    <Etikett x={1110} y={JORD + 110} tekst="Stolpe gravd ned" anker="start" />
                </Inn>
            )}
            {beat === 2 && (
                <Inn forsinkelse={0.8}>
                    <Etikett x={1100} y={JORD + 100} tekst="Råte her" anker="start" farge={MORK} />
                </Inn>
            )}
            {beat === 4 &&
                stolper.map((x, i) => (
                    <Inn key={x} forsinkelse={i * 0.3}>
                        <ellipse
                            cx={x}
                            cy={JORD + 90}
                            rx={40}
                            ry={95}
                            fill="#2b1d14"
                            opacity={0.85}
                        />
                    </Inn>
                ))}
            {beat === 4 && (
                <Inn forsinkelse={1}>
                    <Etikett x={800} y={JORD - 60} tekst="Stolpehull: mørke flekker i jorda" />
                </Inn>
            )}
        </g>
    );
}

/* ------------------------------------------------------------------ tre */

function Snokrystall({ x, y }: { x: number; y: number }) {
    return (
        <g
            transform={`translate(${x} ${y})`}
            stroke="#1d4ed8"
            strokeWidth={6}
            strokeLinecap="round"
        >
            {[0, 60, 120].map((r) => (
                <line key={r} x1={-24} y1={0} x2={24} y2={0} transform={`rotate(${r})`} />
            ))}
        </g>
    );
}

function Sol({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={16} fill="#f59e0b" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
                <line
                    key={r}
                    x1={22}
                    y1={0}
                    x2={30}
                    y2={0}
                    stroke="#f59e0b"
                    strokeWidth={5}
                    transform={`rotate(${r})`}
                />
            ))}
        </g>
    );
}

function Kort({
    y,
    tittel,
    tekst,
    farge,
    forsinkelse,
    children,
}: {
    y: number;
    tittel: string;
    tekst: string;
    farge: string;
    forsinkelse: number;
    children: ReactNode;
}) {
    return (
        <Inn forsinkelse={forsinkelse}>
            <rect
                x={780}
                y={y}
                width={740}
                height={170}
                rx={24}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <g transform={`translate(870 ${y + 85})`}>{children}</g>
            <text x={980} y={y + 72} fontSize={44} fontWeight={900} fill={farge}>
                {tittel}
            </text>
            <text x={980} y={y + 128} fontSize={34} fontWeight={700} fill="#334155">
                {tekst}
            </text>
        </Inn>
    );
}

function Treet({ beat, playing }: { beat: number; playing: boolean }) {
    const dor = beat >= 2;
    const harpiks = beat >= 2 ? 0.85 : 0;
    const stammeTopp = 230;
    const stammeBunn = 800;
    const hoyde = stammeBunn - stammeTopp;
    const dempet = beat >= 4;
    return (
        <g>
            <rect x={0} y={stammeBunn} width={B} height={H - stammeBunn} fill="#7d9a5b" />
            <motion.g animate={{ opacity: dempet ? 0.3 : 1 }} transition={{ duration: 0.8 }}>
                {/* Krona */}
                <motion.g
                    animate={{ opacity: beat === 1 ? 0.75 : 1 }}
                    transition={{ duration: 0.8 }}
                >
                    {[0, 1, 2].map((i) => (
                        <motion.ellipse
                            key={i}
                            cx={400 + (i - 1) * 110}
                            cy={200 - (i === 1 ? 40 : 0)}
                            rx={130}
                            ry={80}
                            initial={false}
                            animate={{ fill: dor ? '#9a8a52' : '#2f5a3a' }}
                            transition={{ duration: 2.2 }}
                        />
                    ))}
                </motion.g>
                {/* Stammen */}
                <rect
                    x={360}
                    y={stammeTopp}
                    width={80}
                    height={hoyde}
                    fill="#9b5b34"
                    stroke="#5c3b22"
                    strokeWidth={4}
                />
                <motion.rect
                    x={366}
                    width={68}
                    fill="#f59e0b"
                    initial={false}
                    animate={{
                        y: stammeBunn - hoyde * harpiks,
                        height: hoyde * harpiks,
                        opacity: harpiks ? 0.75 : 0,
                    }}
                    transition={{ duration: playing ? 3 : 0 }}
                />
                {beat >= 1 && (
                    <>
                        <rect
                            x={356}
                            y={560}
                            width={88}
                            height={46}
                            fill="#ead9b8"
                            stroke="#5c3b22"
                            strokeWidth={3}
                        />
                        <line
                            x1={260}
                            y1={175}
                            x2={540}
                            y2={175}
                            stroke={ROD}
                            strokeWidth={6}
                            strokeDasharray="16 10"
                        />
                    </>
                )}
            </motion.g>
            {beat === 1 && (
                <>
                    <Inn forsinkelse={0.3}>
                        <Etikett x={470} y={596} tekst="Barken ringes av" anker="start" />
                    </Inn>
                    <Inn forsinkelse={0.8}>
                        <Etikett
                            x={665}
                            y={250}
                            tekst="eller toppen kappes"
                            anker="start"
                            farge={ROD}
                        />
                    </Inn>
                </>
            )}
            {beat === 2 && (
                <>
                    {[Snokrystall, Sol, Snokrystall, Sol].map((Ikon, i) => (
                        <Inn key={i} forsinkelse={i * 0.35}>
                            <Ikon x={760 + i * 110} y={330} />
                        </Inn>
                    ))}
                    <Inn forsinkelse={1.4}>
                        <text x={1200} y={344} fontSize={46} fontWeight={900} fill={MORK}>
                            …
                        </text>
                        <Etikett
                            x={760}
                            y={440}
                            tekst="År etter år står treet på rot"
                            anker="start"
                        />
                        <Etikett
                            x={760}
                            y={600}
                            tekst="Harpiksen fyller veden"
                            anker="start"
                            farge="#b45309"
                        />
                    </Inn>
                </>
            )}
            {beat === 3 && (
                <Inn>
                    <g transform="translate(1060 480)">
                        <circle r={210} fill="#c98b3c" stroke="#5c3b22" strokeWidth={10} />
                        {[170, 130, 90, 50].map((r) => (
                            <circle key={r} r={r} fill="none" stroke="#8a5a2a" strokeWidth={4} />
                        ))}
                        <circle r={210} fill="#f59e0b" opacity={0.35} />
                        {[-50, -20, 15, 45].map((a, i) => (
                            <motion.g
                                key={a}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 + i * 0.2 }}
                                transform={`rotate(${a - 90}) translate(0 -250)`}
                            >
                                <path d="M 0 -24 Q 16 0 0 14 Q -16 0 0 -24 Z" fill="#3b82f6" />
                            </motion.g>
                        ))}
                    </g>
                    <Etikett x={1060} y={790} tekst="Harpiksen tetter veden" farge={BLA} />
                </Inn>
            )}
            {beat === 4 && <Spon playing={playing} />}
            {beat === 5 && (
                <>
                    <Kort
                        y={190}
                        tittel="Under"
                        tekst="stein og sviller"
                        farge="#475569"
                        forsinkelse={0}
                    >
                        <rect x={-50} y={-6} width={100} height={22} fill={TRE_MORK} />
                        <ellipse cx={-28} cy={30} rx={26} ry={16} fill="#8d8f8c" />
                        <ellipse cx={28} cy={30} rx={26} ry={16} fill="#8d8f8c" />
                    </Kort>
                    <Kort
                        y={400}
                        tittel="Inni"
                        tekst="harpiks i veden"
                        farge="#b45309"
                        forsinkelse={0.5}
                    >
                        <circle r={50} fill="#f59e0b" stroke="#5c3b22" strokeWidth={6} />
                        <circle r={28} fill="none" stroke="#8a5a2a" strokeWidth={4} />
                    </Kort>
                    <Kort
                        y={610}
                        tittel="Utenpå"
                        tekst="spon og tjære"
                        farge="#1f1611"
                        forsinkelse={1}
                    >
                        {[0, 1].map((r) =>
                            [0, 1, 2].map((i) => (
                                <path
                                    key={`${r}${i}`}
                                    d={`M ${-48 + i * 32 + r * 16} ${-34 + r * 30} h 28 v 18 q -14 16 -28 0 Z`}
                                    fill="#4a3528"
                                    stroke="#120c09"
                                    strokeWidth={2}
                                />
                            ))
                        )}
                    </Kort>
                </>
            )}
        </g>
    );
}

function Spon({ playing }: { playing: boolean }) {
    const rader = 6;
    return (
        <Inn>
            <g transform="translate(760 200)">
                <rect x={-10} y={-10} width={720} height={rader * 80 + 40} rx={20} fill="#120c09" />
                {Array.from({ length: rader }, (_, r) =>
                    Array.from({ length: 12 }, (_, i) => {
                        const x = i * 60 + (r % 2) * 30 - 30;
                        if (x < -10 || x > 670) return null;
                        return (
                            <path
                                key={`${r}-${i}`}
                                d={`M ${x} ${r * 80} h 56 v 52 q -28 34 -56 0 Z`}
                                fill={i % 3 ? '#3d2c22' : '#4a3528'}
                                stroke="#0b0705"
                                strokeWidth={3}
                            />
                        );
                    })
                )}
                {[80, 250, 420, 590].map((x, i) => (
                    <motion.path
                        key={x}
                        d="M 0 -20 Q 12 0 0 10 Q -12 0 0 -20 Z"
                        fill="#93c5fd"
                        initial={{ x, y: -40 }}
                        animate={playing ? { x, y: [-40, rader * 80 + 20] } : { x, y: 200 }}
                        transition={{
                            duration: 2.4,
                            delay: i * 0.5,
                            repeat: playing ? Infinity : 0,
                            ease: 'linear',
                        }}
                    />
                ))}
            </g>
            <Etikett x={1110} y={770} tekst="Tusenvis av trefliser, smurt med tjære" str={34} />
        </Inn>
    );
}

/* ------------------------------------------------------------------ portal */

/** Lange dyr som slynger seg rundt døråpningen, forenklet. */
const DYR = [
    'M 220 760 C 200 620 330 600 300 480 C 270 360 200 330 240 250',
    'M 580 760 C 600 620 470 600 500 480 C 530 360 600 330 560 250',
    'M 240 250 C 320 200 360 330 400 300 C 440 270 480 200 560 250',
    'M 230 640 C 330 560 250 450 340 400 C 420 360 380 260 470 220',
    'M 570 640 C 470 560 550 450 460 400 C 380 360 420 260 330 220',
];

function Portal({ beat }: { beat: number }) {
    const fremhev = beat === 2;
    return (
        <g>
            <motion.g animate={{ opacity: beat === 3 ? 0.85 : 1 }}>
                <rect
                    x={170}
                    y={190}
                    width={460}
                    height={620}
                    rx={14}
                    fill="#9b6a3e"
                    stroke={TRE_MORK}
                    strokeWidth={6}
                />
                <path d="M 320 810 L 320 470 Q 400 360 480 470 L 480 810 Z" fill="#2b1a10" />
                {DYR.map((d, i) => (
                    <motion.path
                        key={i}
                        d={d}
                        fill="none"
                        stroke={fremhev ? GULL : '#5c3b22'}
                        strokeWidth={fremhev ? 16 : 13}
                        strokeLinecap="round"
                        initial={false}
                        animate={{ pathLength: 1 }}
                    />
                ))}
                {[
                    [240, 250],
                    [560, 250],
                    [470, 220],
                    [330, 220],
                ].map(([x, y], i) => (
                    <g key={i} transform={`translate(${x} ${y})`}>
                        <circle r={16} fill={fremhev ? GULL : '#5c3b22'} />
                        <circle r={4} cx={4} cy={-3} fill="#ffffff" />
                    </g>
                ))}
                <Etikett x={400} y={870} tekst="Nordportalen, Urnes" />
            </motion.g>

            {beat === 1 && (
                <Inn>
                    <line
                        x1={760}
                        y1={500}
                        x2={1520}
                        y2={500}
                        stroke="#475569"
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                    <circle cx={860} cy={500} r={20} fill={TRE} />
                    <Etikett x={860} y={440} tekst="ca. 1070-1080" />
                    <Etikett x={860} y={580} tekst="Portalen skjæres" str={34} farge="#334155" />
                    <circle cx={1390} cy={500} r={20} fill={ROD} />
                    <Etikett x={1390} y={440} tekst="1130-tallet" />
                    <Etikett x={1390} y={580} tekst="Ny kirke reises" str={34} farge="#334155" />
                    <path
                        d="M 900 650 Q 1125 760 1350 650"
                        fill="none"
                        stroke={TRE}
                        strokeWidth={7}
                    />
                    <polygon points="1350,650 1322,646 1336,672" fill={TRE} />
                    <Etikett
                        x={1125}
                        y={790}
                        tekst="Portalen brukes på nytt"
                        farge={TRE_MORK}
                        str={34}
                    />
                </Inn>
            )}
            {beat === 2 && (
                <Inn forsinkelse={0.3}>
                    <Etikett x={1100} y={420} tekst="Urnesstilen:" farge="#b45309" str={48} />
                    <Etikett x={1100} y={490} tekst="dyr i kamp," />
                    <Etikett x={1100} y={545} tekst="flettet inn i hverandre" />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn>
                    <g transform="translate(1100 560)">
                        <path
                            d="M -330 120 Q -60 210 240 110 L 250 90 L -340 100 Z"
                            fill="#6b4423"
                            stroke="#3b2a1f"
                            strokeWidth={5}
                        />
                        <path
                            d="M 240 110 C 300 40 290 -110 230 -190 C 210 -220 170 -215 160 -190"
                            fill="none"
                            stroke="#6b4423"
                            strokeWidth={26}
                            strokeLinecap="round"
                        />
                        <path d="M 150 -205 L 205 -232 L 186 -180 Z" fill="#3b2a1f" />
                        <circle cx={176} cy={-200} r={6} fill="#ffffff" />
                        <path d="M 140 -190 L 110 -170 L 150 -172 Z" fill={ROD} />
                    </g>
                    <Etikett x={1080} y={810} tekst="Drage på stevnen av et vikingskip" str={34} />
                </Inn>
            )}
            {beat === 4 && (
                <Inn forsinkelse={0.4}>
                    <Etikett x={1100} y={260} tekst="Den gamle troen: ute" farge="#475569" />
                    <Etikett x={1100} y={320} tekst="Håndverkerne: de samme" farge="#b45309" />
                </Inn>
            )}
        </g>
    );
}

/* ------------------------------------------------------------------ hoved */

const OVERSKRIFTER: Record<Modus, string[]> = {
    laft: [
        'Ikke en tømmerhytte',
        'Laftehus: stokkene bærer vekten',
        'Stavkirke: stavene bærer alt',
        'Høy og luftig, eller lav',
    ],
    jord: [
        'Stolpekirke: stolpene står i jorda',
        'Jorda er våt',
        'Stolpen råtner der fukten er',
        'Bygget synker, heller og faller',
        'Ikke én står igjen',
    ],
    tre: [
        'Malmfuru: furu tung av harpiks',
        'Først ringes barken av',
        'Treet tørker på rot i flere år',
        'Harpiks: klissete og vanntett',
        'Spon: regnet renner av',
        'Vannet holdes unna',
    ],
    portal: [
        'Nordportalen på Urnes',
        'Portalen er eldre enn kirken',
        'Urnesstilen',
        'Lært av dem som skar drager på skip',
        'Ny tro, samme hender',
    ],
};

const BAKGRUNN: Record<Modus, string> = {
    laft: '#dbe7f1',
    jord: '#d6e4ee',
    tre: '#dfeaf2',
    portal: '#efe6d8',
};

export function StavkirkeSnitt({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'laft';
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN[modus] }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'laft' && <Laft beat={beat} />}
                {modus === 'jord' && <Jord beat={beat} playing={playing} />}
                {modus === 'tre' && <Treet beat={beat} playing={playing} />}
                {modus === 'portal' && <Portal beat={beat} />}
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: '5%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-3xl shadow-xl text-center"
                        style={{ background: '#ffffff', maxWidth: '86%' }}
                    >
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
