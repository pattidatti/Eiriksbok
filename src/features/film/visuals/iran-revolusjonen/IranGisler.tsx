import { useEffect, useRef } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Gisselkrisen, november 1979 til januar 1981. Ambassaden med 52 gisler, en teller som går
 * til 444 dager, redningen som stopper i ørkenen, gislene som går ut, og til slutt USA og Iran
 * med en brutt forbindelse. Alt styres av beat, så eleven kan hoppe rett til en beat.
 */

const B = 1600;
const H = 900;

const BRIKKER = [
    '444 dager som fanger',
    'President Carter får dem ikke fri',
    'Redningen mislykkes i ørkenen',
    'Januar 1981: gislene er fri',
    'USA og Iran: forholdet er knust',
];

// Ambassaden
const AMB = { x: 120, y: 250, b: 720, h: 470 };
const KOL = 13;
const RADER = 4;

/** 52 gisler i et rutenett, 13 x 4, inne i ambassaden og ute på plassen. */
function plass(i: number, ute: boolean) {
    const kol = i % KOL;
    const rad = Math.floor(i / KOL);
    if (!ute) {
        return { x: AMB.x + 70 + kol * 48, y: AMB.y + 185 + rad * 68 };
    }
    return { x: 900 + kol * 50, y: 520 + rad * 66 };
}

function Person({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle cx={0} cy={-22} r={10} fill={farge} />
            <path d="M -14 14 Q -14 -8 0 -8 Q 14 -8 14 14 Z" fill={farge} />
        </g>
    );
}

function Dagteller({ beat }: { beat: number }) {
    const ref = useRef<SVGTextElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (beat > 0) {
            el.textContent = '444';
            return;
        }
        el.textContent = '0';
        const styring = animate(0, 444, {
            duration: 3.2,
            ease: 'easeOut',
            onUpdate: (v) => {
                el.textContent = String(Math.round(v));
            },
        });
        return () => styring.stop();
    }, [beat]);
    return (
        <g>
            <text
                x={1220}
                y={300}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill="#475569"
            >
                Dager som fanger
            </text>
            <text
                ref={ref}
                x={1220}
                y={410}
                textAnchor="middle"
                fontSize={120}
                fontWeight={900}
                fill="#b91c1c"
            >
                444
            </text>
        </g>
    );
}

export function IranGisler({ beat }: VisualProps) {
    const brikke = BRIKKER[Math.min(beat, BRIKKER.length - 1)];
    const ute = beat >= 3;
    const knust = beat >= 4;
    const personFarge = ute ? '#0d9488' : '#334155';

    return (
        <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-slate-100 to-stone-200">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <motion.g
                    initial={false}
                    animate={{ opacity: knust ? 0 : 1 }}
                    transition={{ duration: 0.8 }}
                >
                    {/* Bakken */}
                    <rect
                        x={0}
                        y={AMB.y + AMB.h}
                        width={B}
                        height={H - AMB.y - AMB.h}
                        fill="#d6cfc2"
                    />
                    {/* Ambassaden */}
                    <rect
                        x={AMB.x}
                        y={AMB.y}
                        width={AMB.b}
                        height={AMB.h}
                        rx={8}
                        fill="#f8fafc"
                        stroke="#475569"
                        strokeWidth={5}
                    />
                    <rect
                        x={AMB.x - 20}
                        y={AMB.y - 30}
                        width={AMB.b + 40}
                        height={40}
                        rx={6}
                        fill="#94a3b8"
                    />
                    <text
                        x={AMB.x + AMB.b / 2}
                        y={AMB.y + 70}
                        textAnchor="middle"
                        fontSize={38}
                        fontWeight={800}
                        fill="#1e293b"
                    >
                        USAs ambassade i Teheran
                    </text>
                    {/* Porten */}
                    <motion.rect
                        x={AMB.x + AMB.b - 10}
                        y={AMB.y + AMB.h - 150}
                        width={20}
                        height={150}
                        initial={false}
                        animate={{ fill: ute ? '#0d9488' : '#7f1d1d' }}
                    />

                    {/* De 52 gislene */}
                    {Array.from({ length: KOL * RADER }, (_, i) => {
                        const p = plass(i, ute);
                        return (
                            <motion.g
                                key={i}
                                initial={false}
                                animate={{ x: p.x, y: p.y }}
                                transition={{
                                    duration: 1.4,
                                    delay: ute && beat === 3 ? (i % KOL) * 0.04 : 0,
                                }}
                            >
                                <Person x={0} y={0} farge={personFarge} />
                            </motion.g>
                        );
                    })}
                    <text
                        x={ute ? 1200 : AMB.x + AMB.b / 2}
                        y={ute ? 470 : AMB.y + 118}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill={ute ? '#0f766e' : '#475569'}
                    >
                        {ute ? '52 gisler løslatt' : '52 gisler'}
                    </text>

                    {/* Telleren, til høyre (bare mens de er fanget) */}
                    {!ute && <Dagteller beat={beat} />}
                </motion.g>
            </svg>

            {/* Carter */}
            <AnimatePresence>
                {beat === 1 && (
                    <motion.div
                        key="carter"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="absolute rounded-2xl bg-white shadow-xl px-6 py-4 text-slate-900"
                        style={{ left: '60%', top: '58%', width: '32%' }}
                    >
                        <div className="text-2xl font-semibold text-slate-500">USAs president</div>
                        <div className="text-3xl font-bold">Jimmy Carter</div>
                        <div className="mt-1 text-2xl font-semibold text-red-700">
                            greier ikke å få dem fri
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Ørkenen */}
            <AnimatePresence>
                {beat === 2 && (
                    <motion.div
                        key="orken"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, delay: 0.3 }}
                        className="absolute overflow-hidden rounded-2xl shadow-xl"
                        style={{
                            left: '56%',
                            top: '52%',
                            width: '38%',
                            height: '40%',
                            background: '#f2c88a',
                        }}
                    >
                        <svg viewBox="0 0 600 360" className="absolute inset-0 w-full h-full">
                            <path
                                d="M 0 250 Q 150 200 300 240 T 600 220 L 600 360 L 0 360 Z"
                                fill="#e0a95e"
                            />
                            <path
                                d="M 0 300 Q 200 270 400 300 T 600 290 L 600 360 L 0 360 Z"
                                fill="#c98a43"
                            />
                            {/* Ruta mot Teheran som stopper */}
                            <motion.path
                                d="M 40 200 Q 180 140 300 170"
                                fill="none"
                                stroke="#1e293b"
                                strokeWidth={8}
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.2, delay: 0.5 }}
                            />
                            <path
                                d="M 300 170 Q 420 190 560 120"
                                fill="none"
                                stroke="#1e293b"
                                strokeWidth={6}
                                strokeDasharray="14 14"
                                opacity={0.35}
                            />
                            <g transform="translate(318 170)">
                                <line
                                    x1={-26}
                                    y1={-26}
                                    x2={26}
                                    y2={26}
                                    stroke="#b91c1c"
                                    strokeWidth={12}
                                    strokeLinecap="round"
                                />
                                <line
                                    x1={26}
                                    y1={-26}
                                    x2={-26}
                                    y2={26}
                                    stroke="#b91c1c"
                                    strokeWidth={12}
                                    strokeLinecap="round"
                                />
                            </g>
                            <text
                                x={560}
                                y={100}
                                textAnchor="end"
                                fontSize={44}
                                fontWeight={700}
                                fill="#1e293b"
                            >
                                Teheran
                            </text>
                        </svg>
                        <div className="absolute left-4 bottom-3 right-4 rounded-xl bg-white/95 px-4 py-2 text-slate-900">
                            <div className="text-2xl font-bold">Redningsaksjonen stopper</div>
                            <div className="text-2xl font-semibold text-red-700">
                                Åtte amerikanske soldater døde
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Reagan */}
            <AnimatePresence>
                {beat === 3 && (
                    <motion.div
                        key="reagan"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, delay: 0.8 }}
                        className="absolute rounded-2xl bg-white shadow-xl px-6 py-4 text-slate-900"
                        style={{ left: '12%', top: '40%', width: '34%' }}
                    >
                        <div className="text-2xl font-semibold text-slate-500">Januar 1981</div>
                        <div className="text-3xl font-bold">Ronald Reagan blir president</div>
                        <div className="mt-1 text-2xl font-semibold text-slate-600">
                            Samme måned slipper gislene fri
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* USA og Iran, brutt forbindelse */}
            <AnimatePresence>
                {knust && (
                    <motion.div
                        key="knust"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="absolute inset-0"
                    >
                        <svg
                            viewBox={`0 0 ${B} ${H}`}
                            className="absolute inset-0 w-full h-full"
                            preserveAspectRatio="xMidYMid meet"
                        >
                            <rect x={160} y={340} width={420} height={200} rx={24} fill="#1e3a8a" />
                            <text
                                x={370}
                                y={465}
                                textAnchor="middle"
                                fontSize={80}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                USA
                            </text>
                            <rect
                                x={1020}
                                y={340}
                                width={420}
                                height={200}
                                rx={24}
                                fill="#166534"
                            />
                            <text
                                x={1230}
                                y={465}
                                textAnchor="middle"
                                fontSize={80}
                                fontWeight={900}
                                fill="#ffffff"
                            >
                                Iran
                            </text>
                            {/* Forbindelsen, brutt på midten: to stumper som glir fra hverandre */}
                            <motion.line
                                x1={580}
                                y1={440}
                                x2={770}
                                y2={440}
                                stroke="#7f1d1d"
                                strokeWidth={14}
                                strokeLinecap="round"
                                initial={{ x: 0 }}
                                animate={{ x: -50 }}
                                transition={{ duration: 1, delay: 1 }}
                            />
                            <motion.line
                                x1={830}
                                y1={440}
                                x2={1020}
                                y2={440}
                                stroke="#7f1d1d"
                                strokeWidth={14}
                                strokeLinecap="round"
                                initial={{ x: 0 }}
                                animate={{ x: 50 }}
                                transition={{ duration: 1, delay: 1 }}
                            />
                            <path
                                d="M 812 360 L 790 410 L 812 432 L 788 470 L 810 520"
                                fill="none"
                                stroke="#dc2626"
                                strokeWidth={10}
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                            <text
                                x={800}
                                y={640}
                                textAnchor="middle"
                                fontSize={44}
                                fontWeight={800}
                                fill="#7f1d1d"
                            >
                                Fortsatt knust i dag
                            </text>
                        </svg>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                <motion.div
                    key={beat}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`absolute top-[4%] left-1/2 -translate-x-1/2 px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-4xl whitespace-nowrap ${
                        beat === 2 || knust ? 'bg-red-700 text-white' : 'bg-white/95 text-slate-900'
                    }`}
                >
                    {brikke}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
