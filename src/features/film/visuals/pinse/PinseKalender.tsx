import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Datoene i pinsefilmen, som SVG på 1600x900.
 * «femti»: femti dager fra første påskedag, én rute per dag, én kolonne per uke. Søndagene
 * står øverst, så pinsedagen havner som sjuende søndag etter påske.
 * «shavuot»: to like tidslinjer, pesach til shavuot og påske til pinse, og innhøstingen.
 * «dato»: når kirkene feirer: fra 200-tallet, vest mellom 10. mai og 13. juni, øst senere.
 */

type Modus = 'femti' | 'shavuot' | 'dato';

const B = 1600;
const H = 900;

const DAGER = ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'];

function Tekst({
    x,
    y,
    t,
    str = 34,
    farge = FARGE.tekst,
    anker = 'start',
    vekt = 900,
}: {
    x: number;
    y: number;
    t: string;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
}) {
    return (
        <text x={x} y={y} fontSize={str} fontWeight={vekt} fill={farge} textAnchor={anker}>
            {t}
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

/* ---------- Femti dager ---------- */

const RUTE = 84;
const X0 = 170;
const Y0 = 190;

function rute(dag: number) {
    const kol = Math.floor((dag - 1) / 7);
    const rad = (dag - 1) % 7;
    return { x: X0 + kol * (RUTE + 10), y: Y0 + rad * (RUTE + 8) };
}

function Femti({ beat }: { beat: number }) {
    const fylt = beat >= 3 ? 50 : beat >= 1 ? 1 : 0;
    const panelX = 970;
    return (
        <g>
            {DAGER.map((d, i) => (
                <Tekst
                    key={d}
                    x={X0 - 18}
                    y={Y0 + i * (RUTE + 8) + 54}
                    t={d}
                    str={26}
                    anker="end"
                    farge={i === 0 ? FARGE.rod : FARGE.dempet}
                />
            ))}
            {Array.from({ length: 50 }, (_, i) => {
                const dag = i + 1;
                const { x, y } = rute(dag);
                const erFylt = dag <= fylt;
                const pinse = dag === 50 && beat >= 3;
                const paske = dag === 1 && beat >= 1;
                const himmel = dag === 40 && beat >= 2;
                const sondag = beat >= 4 && (dag - 1) % 7 === 0 && dag > 1;
                let farge = '#ffffff';
                if (erFylt) farge = '#fde68a';
                if (sondag) farge = '#fecaca';
                if (himmel) farge = '#bae6fd';
                if (paske) farge = '#fbbf24';
                if (pinse) farge = FARGE.rod;
                return (
                    <motion.g
                        key={dag}
                        initial={false}
                        animate={{ opacity: 1 }}
                        transition={{ delay: beat === 3 ? dag * 0.04 : 0 }}
                    >
                        <motion.rect
                            x={x}
                            y={y}
                            width={RUTE}
                            height={RUTE}
                            rx={12}
                            initial={false}
                            animate={{ fill: farge }}
                            transition={{
                                delay: beat === 3 && dag > 1 ? dag * 0.05 : 0,
                                duration: 0.3,
                            }}
                            stroke="#cbd5e1"
                            strokeWidth={2}
                        />
                        <text
                            x={x + RUTE / 2}
                            y={y + RUTE / 2 + 12}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={800}
                            fill={pinse ? '#ffffff' : '#334155'}
                        >
                            {dag}
                        </text>
                    </motion.g>
                );
            })}
            {/* Forklaringer til høyre */}
            <rect
                x={panelX - 30}
                y={150}
                width={640}
                height={660}
                rx={28}
                fill="#ffffff"
                opacity={0.96}
            />
            <Tekst x={panelX} y={230} t="Pentekosté" str={60} farge={FARGE.rod} />
            <Tekst x={panelX} y={290} t="= femtiende (gresk)" str={38} />
            {beat >= 1 && (
                <Inn>
                    <rect x={panelX} y={340} width={36} height={36} rx={8} fill="#fbbf24" />
                    <Tekst x={panelX + 54} y={371} t="Første påskedag = dag 1" str={34} />
                </Inn>
            )}
            {beat >= 2 && (
                <Inn>
                    <rect x={panelX} y={410} width={36} height={36} rx={8} fill="#bae6fd" />
                    <Tekst x={panelX + 54} y={441} t="Kristi himmelfartsdag" str={34} />
                    <Tekst
                        x={panelX + 54}
                        y={481}
                        t="ti dager før pinse"
                        str={30}
                        farge="#334155"
                        vekt={800}
                    />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn forsinkelse={1.6}>
                    <rect x={panelX} y={520} width={36} height={36} rx={8} fill={FARGE.rod} />
                    <Tekst x={panelX + 54} y={551} t="Første pinsedag = dag 50" str={34} />
                    <Tekst
                        x={panelX + 54}
                        y={591}
                        t="49 dager etter påskedagen"
                        str={30}
                        farge="#334155"
                        vekt={800}
                    />
                </Inn>
            )}
            {beat >= 4 && (
                <Inn>
                    <rect x={panelX} y={630} width={36} height={36} rx={8} fill="#fecaca" />
                    <Tekst x={panelX + 54} y={661} t="Sju søndager etter påske" str={34} />
                    <Tekst
                        x={panelX}
                        y={740}
                        t="Jul, påske, pinse:"
                        str={30}
                        farge={FARGE.dempet}
                        vekt={800}
                    />
                    <Tekst
                        x={panelX}
                        y={784}
                        t="pinse er kirkens tredje store fest"
                        str={30}
                        farge={FARGE.rod}
                    />
                </Inn>
            )}
            {beat >= 4 &&
                [8, 15, 22, 29, 36, 43, 50].map((dag, i) => {
                    const { x, y } = rute(dag);
                    return (
                        <Inn key={dag} forsinkelse={0.2 + i * 0.15}>
                            <circle cx={x + RUTE / 2} cy={y - 2} r={17} fill={FARGE.rod} />
                            <text
                                x={x + RUTE / 2}
                                y={y + 8}
                                textAnchor="middle"
                                fontSize={24}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                {i + 1}
                            </text>
                        </Inn>
                    );
                })}
        </g>
    );
}

/* ---------- Shavuot ---------- */

function Linje({
    y,
    fra,
    til,
    farge,
    hvem,
    midt = '50 dager',
}: {
    midt?: string;
    y: number;
    fra: string;
    til: string;
    farge: string;
    hvem: string;
}) {
    const x1 = 330;
    const x2 = 1300;
    return (
        <Inn>
            <Tekst x={x1} y={y - 62} t={hvem} str={30} farge={FARGE.dempet} vekt={800} />
            <motion.line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={farge}
                strokeWidth={10}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4 }}
            />
            <circle cx={x1} cy={y} r={22} fill={farge} stroke="#ffffff" strokeWidth={5} />
            <circle cx={x2} cy={y} r={22} fill={farge} stroke="#ffffff" strokeWidth={5} />
            <Tekst x={x1} y={y + 64} t={fra} str={36} anker="middle" farge={farge} />
            <Tekst x={x2} y={y + 64} t={til} str={36} anker="middle" farge={farge} />
            <rect
                x={(x1 + x2) / 2 - 120}
                y={y - 34}
                width={240}
                height={68}
                rx={34}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={4}
            />
            <Tekst x={(x1 + x2) / 2} y={y + 13} t={midt} str={36} anker="middle" farge={farge} />
        </Inn>
    );
}

/** Et lite aks: en stilk med korn på begge sider. */
function Aks({ x, y, farge, korn = 6 }: { x: number; y: number; farge: string; korn?: number }) {
    return (
        <g>
            <line
                x1={x}
                y1={y}
                x2={x}
                y2={y - 150}
                stroke={farge}
                strokeWidth={6}
                strokeLinecap="round"
            />
            {Array.from({ length: korn }, (_, i) => (
                <g key={i}>
                    <ellipse
                        cx={x - 12}
                        cy={y - 60 - i * 16}
                        rx={11}
                        ry={6}
                        fill={farge}
                        transform={`rotate(-30 ${x - 12} ${y - 60 - i * 16})`}
                    />
                    <ellipse
                        cx={x + 12}
                        cy={y - 60 - i * 16}
                        rx={11}
                        ry={6}
                        fill={farge}
                        transform={`rotate(30 ${x + 12} ${y - 60 - i * 16})`}
                    />
                </g>
            ))}
        </g>
    );
}

function Shavuot({ beat }: { beat: number }) {
    return (
        <g>
            {beat <= 1 && (
                <>
                    <Linje y={330} fra="Pesach" til="Shavuot" farge={FARGE.jodisk} hvem="Jødisk:" />
                    {beat >= 1 && (
                        <Linje
                            y={640}
                            fra="Påske"
                            til="Pinse"
                            farge={FARGE.kristen}
                            hvem="Kristen:"
                            midt="dag 50"
                        />
                    )}
                    {beat === 0 && (
                        <Inn forsinkelse={0.8}>
                            <rect x={980} y={540} width={480} height={130} rx={24} fill="#ffffff" />
                            <Tekst
                                x={1220}
                                y={600}
                                t="Pinsedagen i teksten"
                                str={34}
                                anker="middle"
                            />
                            <Tekst
                                x={1220}
                                y={645}
                                t="= jødenes shavuot"
                                str={34}
                                anker="middle"
                                farge={FARGE.jodisk}
                            />
                        </Inn>
                    )}
                </>
            )}
            {beat === 2 && (
                <Inn>
                    <Tekst
                        x={B / 2}
                        y={230}
                        t="Tre gamle pilegrimsfester"
                        str={50}
                        anker="middle"
                    />
                    {[0, 1, 2].map((i) => {
                        const x = 420 + i * 380;
                        const denne = i === 1;
                        return (
                            <g key={i}>
                                <circle
                                    cx={x}
                                    cy={430}
                                    r={110}
                                    fill={denne ? FARGE.jodisk : '#e2e8f0'}
                                />
                                <Tekst
                                    x={x}
                                    y={446}
                                    t={denne ? 'Shavuot' : 'en annen'}
                                    str={denne ? 44 : 32}
                                    anker="middle"
                                    farge={denne ? '#ffffff' : '#94a3b8'}
                                />
                            </g>
                        );
                    })}
                    {/* Veien opp til tempelet */}
                    <path
                        d="M 220 820 C 520 720 900 760 1180 640"
                        fill="none"
                        stroke="#a8a29e"
                        strokeWidth={14}
                        strokeLinecap="round"
                        strokeDasharray="2 26"
                    />
                    <rect
                        x={1180}
                        y={560}
                        width={220}
                        height={120}
                        fill="#e8d5b0"
                        stroke="#a16207"
                        strokeWidth={4}
                    />
                    <polygon
                        points="1170,560 1290,505 1410,560"
                        fill="#d6c09a"
                        stroke="#a16207"
                        strokeWidth={4}
                    />
                    <Tekst x={1290} y={720} t="tempelet i Jerusalem" str={30} anker="middle" />
                    <Tekst x={220} y={875} t="Mange reiste hit" str={30} />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn>
                    <Tekst
                        x={B / 2}
                        y={210}
                        t="Shavuot: en fest for innhøstingen"
                        str={48}
                        anker="middle"
                    />
                    {[
                        {
                            x: 380,
                            farge: '#a16207',
                            navn: 'Bygg',
                            under: 'slutten på bygginnhøstingen',
                        },
                        {
                            x: 800,
                            farge: '#ca8a04',
                            navn: 'Hvete',
                            under: 'starten på hveteinnhøstingen',
                        },
                        {
                            x: 1220,
                            farge: '#15803d',
                            navn: 'Nye frukter',
                            under: 'begynner å modnes',
                        },
                    ].map((k, i) => (
                        <Inn key={k.navn} forsinkelse={0.3 + i * 0.5}>
                            <rect
                                x={k.x - 190}
                                y={290}
                                width={380}
                                height={480}
                                rx={28}
                                fill="#ffffff"
                            />
                            {i < 2 ? (
                                <>
                                    <Aks x={k.x - 40} y={560} farge={k.farge} />
                                    <Aks x={k.x} y={580} farge={k.farge} korn={7} />
                                    <Aks x={k.x + 40} y={560} farge={k.farge} />
                                </>
                            ) : (
                                <g>
                                    <circle cx={k.x - 45} cy={480} r={44} fill="#65a30d" />
                                    <circle cx={k.x + 40} cy={500} r={40} fill="#84cc16" />
                                    <circle cx={k.x} cy={430} r={36} fill="#a3e635" />
                                    <path
                                        d={`M ${k.x} 394 q 10 -30 30 -36`}
                                        stroke="#3f6212"
                                        strokeWidth={6}
                                        fill="none"
                                    />
                                </g>
                            )}
                            <Tekst
                                x={k.x}
                                y={660}
                                t={k.navn}
                                str={44}
                                anker="middle"
                                farge={k.farge}
                            />
                            <Tekst
                                x={k.x}
                                y={715}
                                t={k.under}
                                str={26}
                                anker="middle"
                                farge={FARGE.dempet}
                                vekt={800}
                            />
                        </Inn>
                    ))}
                    <Tekst
                        x={B / 2}
                        y={850}
                        t="Røtter i jordbruket og i takken for maten"
                        str={34}
                        anker="middle"
                        farge={FARGE.korn}
                    />
                </Inn>
            )}
        </g>
    );
}

/* ---------- Datoene ---------- */

/** Dag fra 1. mai: mai har 31 dager, juni 30. */
function fraMai(maned: 5 | 6 | 7, dato: number) {
    return (maned === 5 ? 0 : maned === 6 ? 31 : 61) + dato - 1;
}

function Dato({ beat }: { beat: number }) {
    if (beat === 0) {
        const x0 = 200;
        const x1 = 1400;
        const xAar = (aar: number) => x0 + ((x1 - x0) * aar) / 2000;
        return (
            <g>
                <Tekst x={B / 2} y={220} t="Pinse i kirken" str={52} anker="middle" />
                <line
                    x1={x0}
                    y1={520}
                    x2={x1}
                    y2={520}
                    stroke="#94a3b8"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                {[0, 500, 1000, 1500, 2000].map((a) => (
                    <g key={a}>
                        <line
                            x1={xAar(a)}
                            y1={505}
                            x2={xAar(a)}
                            y2={535}
                            stroke="#94a3b8"
                            strokeWidth={4}
                        />
                        <Tekst
                            x={xAar(a)}
                            y={585}
                            t={a === 0 ? 'år 0' : String(a)}
                            str={28}
                            anker="middle"
                            farge={FARGE.dempet}
                            vekt={800}
                        />
                    </g>
                ))}
                <Inn forsinkelse={0.3}>
                    <circle
                        cx={xAar(205)}
                        cy={520}
                        r={22}
                        fill={FARGE.rod}
                        stroke="#fff"
                        strokeWidth={5}
                    />
                    <rect
                        x={xAar(205) - 40}
                        y={330}
                        width={420}
                        height={120}
                        rx={20}
                        fill="#ffffff"
                    />
                    <Tekst
                        x={xAar(205) - 16}
                        y={380}
                        t="Tidlig på 200-tallet"
                        str={32}
                        farge={FARGE.rod}
                    />
                    <Tekst x={xAar(205) - 16} y={424} t="pinse feires" str={30} vekt={800} />
                </Inn>
                <Inn forsinkelse={1.6}>
                    <circle
                        cx={xAar(1000)}
                        cy={520}
                        r={22}
                        fill={FARGE.rod}
                        stroke="#fff"
                        strokeWidth={5}
                    />
                    <rect
                        x={xAar(1000) - 40}
                        y={630}
                        width={440}
                        height={120}
                        rx={20}
                        fill="#ffffff"
                    />
                    <Tekst
                        x={xAar(1000) - 16}
                        y={680}
                        t="Fra 1000-tallet"
                        str={32}
                        farge={FARGE.rod}
                    />
                    <Tekst
                        x={xAar(1000) - 16}
                        y={724}
                        t="feiring over flere dager"
                        str={30}
                        vekt={800}
                    />
                </Inn>
            </g>
        );
    }
    if (beat >= 3) {
        return (
            <g>
                <Tekst
                    x={B / 2}
                    y={220}
                    t="Norge: helligdager etter loven"
                    str={50}
                    anker="middle"
                />
                {['Første pinsedag', 'Andre pinsedag'].map((t, i) => (
                    <Inn key={t} forsinkelse={i * 0.5}>
                        <rect
                            x={330 + i * 520}
                            y={320}
                            width={420}
                            height={420}
                            rx={30}
                            fill="#ffffff"
                            stroke={FARGE.rod}
                            strokeWidth={6}
                        />
                        <rect
                            x={330 + i * 520}
                            y={320}
                            width={420}
                            height={110}
                            rx={30}
                            fill={FARGE.rod}
                        />
                        <rect x={330 + i * 520} y={390} width={420} height={40} fill={FARGE.rod} />
                        <Tekst
                            x={540 + i * 520}
                            y={393}
                            t="Pinse"
                            str={44}
                            anker="middle"
                            farge="#ffffff"
                        />
                        <Tekst x={540 + i * 520} y={560} t={t} str={42} anker="middle" />
                        <Tekst
                            x={540 + i * 520}
                            y={640}
                            t="helligdag"
                            str={40}
                            anker="middle"
                            farge={FARGE.rod}
                        />
                    </Inn>
                ))}
            </g>
        );
    }
    // beat 1-2: kalenderstripe fra 1. mai
    const x0 = 120;
    const dagB = 15.5;
    const dx = (d: number) => x0 + d * dagB;
    const vestFra = fraMai(5, 10);
    const vestTil = fraMai(6, 13);
    return (
        <g>
            <Tekst x={B / 2} y={200} t="Når faller pinsedagen?" str={52} anker="middle" />
            {[
                { navn: 'mai', fra: 0, dager: 31 },
                { navn: 'juni', fra: 31, dager: 30 },
                { navn: 'juli', fra: 61, dager: 31 },
            ].map((m, i) => (
                <g key={m.navn}>
                    <rect
                        x={dx(m.fra)}
                        y={300}
                        width={m.dager * dagB - 6}
                        height={70}
                        rx={12}
                        fill={i % 2 ? '#e2e8f0' : '#f1f5f9'}
                    />
                    <Tekst
                        x={dx(m.fra) + 20}
                        y={350}
                        t={m.navn}
                        str={34}
                        farge={FARGE.dempet}
                        vekt={800}
                    />
                </g>
            ))}
            <Inn>
                <rect
                    x={dx(vestFra)}
                    y={410}
                    width={(vestTil - vestFra + 1) * dagB}
                    height={80}
                    rx={16}
                    fill={FARGE.rod}
                />
                <Tekst
                    x={dx(vestFra)}
                    y={540}
                    t="10. mai"
                    str={32}
                    anker="middle"
                    farge={FARGE.rod}
                />
                <Tekst
                    x={dx(vestTil + 1)}
                    y={540}
                    t="13. juni"
                    str={32}
                    anker="middle"
                    farge={FARGE.rod}
                />
                <Tekst x={dx(vestFra) + 24} y={462} t="Vestlige kirker" str={32} farge="#ffffff" />
            </Inn>
            {beat >= 2 && (
                <Inn>
                    <defs>
                        <linearGradient id="pinse-ost" x1="0" x2="1" y1="0" y2="0">
                            <stop offset="0" stopColor="#1d4ed8" stopOpacity={1} />
                            <stop offset="1" stopColor="#1d4ed8" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <rect
                        x={dx(vestTil + 1)}
                        y={600}
                        width={35 * dagB}
                        height={80}
                        rx={16}
                        fill="url(#pinse-ost)"
                    />
                    <Tekst
                        x={dx(vestTil + 1) - 20}
                        y={652}
                        t="Østlige kirker: opptil fem uker senere"
                        str={32}
                        anker="end"
                        farge="#1d4ed8"
                    />
                    <rect
                        x={dx(vestFra)}
                        y={720}
                        width={1050}
                        height={110}
                        rx={20}
                        fill="#ffffff"
                    />
                    <Tekst
                        x={dx(vestFra) + 24}
                        y={766}
                        t="Juliansk kalender:"
                        str={30}
                        farge="#1d4ed8"
                    />
                    <Tekst
                        x={dx(vestFra) + 24}
                        y={806}
                        t="kalenderen noen østlige kirker følger"
                        str={30}
                        vekt={800}
                    />
                </Inn>
            )}
        </g>
    );
}

export function PinseKalender({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'femti';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#fff7ed' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'femti' && <Femti beat={beat} />}
                {modus === 'shavuot' && <Shavuot beat={beat} />}
                {modus === 'dato' && <Dato beat={beat} />}
            </svg>
        </div>
    );
}
