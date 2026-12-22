import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort } from './Kort';

/**
 * Sametinget: salen med 39 plasser, hva tinget bestemmer selv, hva staten må spørre om, at tinget
 * ikke kan stoppe et vedtak, og valgmanntallet som har vokst.
 */

const TRE = '#c98f52';

/** 39 plasser i tre buer (9 + 13 + 17). */
const PLASSER = [
    { r: 150, n: 9 },
    { r: 235, n: 13 },
    { r: 320, n: 17 },
].flatMap(({ r, n }) =>
    Array.from({ length: n }, (_, i) => {
        const a = Math.PI + (Math.PI * (i + 0.5)) / n;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.92 };
    })
);

function Sal({ x, y, skala }: { x: number; y: number; skala: number }) {
    return (
        <g
            style={{
                transform: `translate(${x}px, ${y}px) scale(${skala})`,
                transition: 'transform 1.1s ease-in-out',
            }}
        >
            <path d="M -390 40 A 390 372 0 0 1 390 40 Z" fill={TRE} />
            <path
                d="M -390 40 A 390 372 0 0 1 390 40 Z"
                fill="none"
                stroke="#8a5a2c"
                strokeWidth={10}
            />
            {PLASSER.map((p, i) => (
                <motion.circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={21}
                    fill="#2450a4"
                    stroke="#f2b632"
                    strokeWidth={5}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.04 }}
                />
            ))}
            <rect x={-52} y={-34} width={104} height={46} rx={8} fill="#7a4a22" />
        </g>
    );
}

function Tekst({
    x,
    y,
    fs = 44,
    children,
    farge = '#0f172a',
    vekt = 800,
}: {
    x: number;
    y: number;
    fs?: number;
    children: string;
    farge?: string;
    vekt?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            fontSize={fs}
            fontWeight={vekt}
            textAnchor="middle"
            fill={farge}
            fontFamily="Inter, sans-serif"
        >
            {children}
        </text>
    );
}

const TITTEL = [
    'Sametinget: 39 representanter',
    'Egne midler: tinget bestemmer selv',
    'Staten må spørre om råd',
    'Men ingen vetorett',
    'Valgmanntallet har vokst',
];

export function SamerettTinget({ beat }: VisualProps) {
    const salen =
        beat === 0
            ? { x: 800, y: 640, s: 1.2 }
            : beat === 1
              ? { x: 440, y: 620, s: 0.86 }
              : beat === 2
                ? { x: 400, y: 600, s: 0.72 }
                : { x: 580, y: 600, s: 0.72 };
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e4ecdf' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Tekst x={800} y={104} fs={62}>
                    {TITTEL[Math.min(beat, 4)]}
                </Tekst>
                {beat <= 3 && <Sal x={salen.x} y={salen.y} skala={salen.s} />}
                {beat === 0 && (
                    <>
                        <Tekst x={800} y={760}>
                            Valg hvert fjerde år
                        </Tekst>
                    </>
                )}
                {beat === 1 && (
                    <>
                        {['Språk', 'Kultur', 'Opplæring', 'Næring'].map((n, i) => (
                            <Midler key={n} navn={n} y={250 + i * 145} i={i} />
                        ))}
                    </>
                )}
                {beat === 2 && <Radforing />}
                {beat === 3 && <Vedtak />}
                {beat >= 2 && beat <= 3 && (
                    <Tekst x={salen.x} y={730}>
                        Sametinget
                    </Tekst>
                )}
                {beat >= 4 && <Manntall />}
            </svg>
        </div>
    );
}

/** Penger som går fra tinget til ett område. */
function Midler({ navn, y, i }: { navn: string; y: number; i: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.5 }}
        >
            <path
                d={`M 800 520 C 880 520 880 ${y} 985 ${y}`}
                fill="none"
                stroke="#d8a531"
                strokeWidth={13}
                strokeLinecap="round"
            />
            <rect
                x={1000}
                y={y - 55}
                width={440}
                height={110}
                rx={20}
                fill="#ffffff"
                stroke="#0f766e"
                strokeWidth={5}
            />
            <circle cx={1062} cy={y} r={30} fill="#f2c14e" stroke="#b98412" strokeWidth={5} />
            <text
                x={1062}
                y={y + 12}
                fontSize={32}
                fontWeight={900}
                textAnchor="middle"
                fill="#7a5408"
                fontFamily="Inter, sans-serif"
            >
                kr
            </text>
            <text
                x={1116}
                y={y + 17}
                fontSize={48}
                fontWeight={800}
                fill="#0f172a"
                fontFamily="Inter, sans-serif"
            >
                {navn}
            </text>
        </motion.g>
    );
}

/** Stat og regjering tegnet som en bygning med søyler. */
function Staten() {
    return (
        <g>
            <path d="M 1040 380 L 1240 280 L 1440 380 Z" fill="#7f8ea3" />
            <rect x={1050} y={380} width={380} height={28} fill="#65748a" />
            {[1075, 1155, 1235, 1315, 1385].map((x) => (
                <rect key={x} x={x - 6} y={408} width={34} height={180} fill="#9aa8bb" />
            ))}
            <rect x={1035} y={588} width={410} height={30} fill="#65748a" />
        </g>
    );
}

function Radforing() {
    return (
        <>
            <Staten />
            <Tekst x={1240} y={730}>
                Staten
            </Tekst>
            <Boble
                x={1140}
                y={190}
                tekst="Hva mener dere?"
                spiss={1240}
                forsinkelse={0.4}
                kant="#65748a"
            />
            <Boble
                x={400}
                y={265}
                tekst="Vårt råd er ..."
                spiss={400}
                forsinkelse={1.8}
                kant="#2450a4"
            />
            <Tekst x={800} y={820} fs={40} vekt={700} farge="#334155">
                I saker som betyr mye for samene
            </Tekst>
        </>
    );
}

function Boble({
    x,
    y,
    tekst,
    spiss,
    forsinkelse,
    kant,
}: {
    x: number;
    y: number;
    tekst: string;
    spiss: number;
    forsinkelse: number;
    kant: string;
}) {
    const b = 420;
    const s = Math.max(x - b / 2 + 40, Math.min(x + b / 2 - 40, spiss));
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse }}
        >
            <path
                d={`M ${s - 24} ${y + 40} L ${s} ${y + 92} L ${s + 24} ${y + 40} Z`}
                fill={kant}
            />
            <rect
                x={x - b / 2}
                y={y - 46}
                width={b}
                height={92}
                rx={28}
                fill="#ffffff"
                stroke={kant}
                strokeWidth={5}
            />
            <Tekst x={x} y={y + 14} fs={40}>
                {tekst}
            </Tekst>
        </motion.g>
    );
}

/** Vedtaket glir forbi Sametinget og videre, uten å bli stoppet. */
function Vedtak() {
    return (
        <>
            <Staten />
            <Boble
                x={580}
                y={235}
                tekst="Vi sier nei"
                spiss={580}
                forsinkelse={0.3}
                kant="#2450a4"
            />
            <Tekst x={1240} y={730}>
                Stortinget og regjeringen
            </Tekst>
            <motion.path
                d="M 1020 655 H 170 M 196 635 L 168 655 L 196 675"
                fill="none"
                stroke="#0f172a"
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6, duration: 0.8 }}
            />
            <motion.g
                initial={{ x: 1240, y: 480, opacity: 0 }}
                animate={{ x: 150, y: 480, opacity: 1 }}
                transition={{ duration: 3, delay: 0.6, ease: 'easeInOut' }}
            >
                <rect
                    x={-105}
                    y={-75}
                    width={210}
                    height={150}
                    rx={10}
                    fill="#fffdf6"
                    stroke="#0f172a"
                    strokeWidth={5}
                />
                <Tekst x={0} y={-8} fs={42}>
                    Vedtak
                </Tekst>
                <rect x={-70} y={16} width={140} height={8} fill="#c4bca8" />
                <rect x={-70} y={36} width={100} height={8} fill="#c4bca8" />
            </motion.g>
            <SvgKort
                x={800}
                y={815}
                linjer={['Sametinget kan ikke stoppe vedtaket']}
                kant="#c62828"
                fs={42}
                forsinkelse={1.6}
            />
        </>
    );
}

/** Én figur er 500 personer: 11 figurer i 1989 og 51 i 2025. */
function Manntall() {
    const grupper = useMemo(
        () => [
            { aar: '1989', tall: '5 505', n: 11, x: 340, kol: 6, farge: '#8a6a2f' },
            { aar: '2025', tall: '25 676', n: 51, x: 1090, kol: 13, farge: '#2450a4' },
        ],
        []
    );
    return (
        <>
            {grupper.map((g, k) => (
                <g key={g.aar}>
                    {Array.from({ length: g.n }, (_, i) => {
                        const x = g.x + ((i % g.kol) - (g.kol - 1) / 2) * 62;
                        const y = 600 - Math.floor(i / g.kol) * 104;
                        return (
                            <motion.g
                                key={i}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + k * 1.2 + i * 0.03 }}
                            >
                                <circle cx={x} cy={y - 62} r={15} fill={g.farge} />
                                <path
                                    d={`M ${x - 23} ${y} C ${x - 23} ${y - 52} ${x + 23} ${y - 52} ${x + 23} ${y} Z`}
                                    fill={g.farge}
                                />
                            </motion.g>
                        );
                    })}
                    <Tekst x={g.x} y={690} fs={72}>
                        {g.tall}
                    </Tekst>
                    <Tekst x={g.x} y={744} fs={44} vekt={700} farge="#334155">
                        {`personer i ${g.aar}`}
                    </Tekst>
                </g>
            ))}
            <Tekst x={800} y={840} fs={36} vekt={600} farge="#334155">
                Én figur er ca. 500 personer
            </Tekst>
        </>
    );
}
