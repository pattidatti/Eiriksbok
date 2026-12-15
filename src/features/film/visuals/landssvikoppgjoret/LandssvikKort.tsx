import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { FARGE } from './felles';

/**
 * Tilbakevirkende kraft: et medlemskort i NS og en tidslinje over krigsårene.
 * Beat 0: kortet. 1: regelen fra London gjør medlemskap etter 9. april 1940 straffbart.
 * 2: da folk meldte seg inn, var det lovlig. 3: straffen kommer etterpå og peker bakover.
 * 4: Norge alene blant de okkuperte landene i Vest-Europa.
 * Tegnet på en flate på 1000x562.
 */

const OVERSKRIFT = [
    'Den mest omstridte regelen',
    'Regelen fra London',
    'Men da folk meldte seg inn ...',
    'Tilbakevirkende kraft',
    'Unikt blant de okkuperte i Vest-Europa',
];

const X0 = 420;
const PR_AR = 88;
const xAr = (ar: number) => X0 + (ar - 1940) * PR_AR;
const LINJE_Y = 300;
const APRIL = xAr(1940.27);
const FRED = xAr(1945.36);

function Stempel({ tekst, farge, rot }: { tekst: string; farge: string; rot: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 1.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.3 }}
            className="absolute font-black text-center"
            style={{
                left: 60,
                top: 268,
                width: 300,
                fontSize: 25,
                color: farge,
                border: `5px solid ${farge}`,
                borderRadius: 12,
                padding: '2px 8px',
                rotate: `${rot}deg`,
                whiteSpace: 'nowrap',
                background: 'rgba(255,255,255,0.85)',
            }}
        >
            {tekst}
        </motion.div>
    );
}

export function LandssvikKort({ beat }: VisualProps) {
    const tekst = OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)];
    return (
        <Flate bakgrunn="linear-gradient(180deg, #f8fafc 0%, #e7edf3 100%)">
            <div className="absolute inset-x-0 flex justify-center" style={{ top: 22 }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="font-display font-black text-slate-900"
                        style={{ fontSize: 38 }}
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Medlemskortet */}
            <motion.div
                initial={{ opacity: 0, y: 20, rotate: -5 }}
                animate={{ opacity: 1, y: 0, rotate: -2 }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                className="absolute rounded-xl shadow-2xl"
                style={{ left: 50, top: 110, width: 320, height: 250, background: '#fdf6e3', border: '3px solid #a8a29e' }}
            >
                <div className="px-5 pt-4" style={{ color: '#44403c' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 3 }}>MEDLEMSKORT</div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: '#1c1917' }}>Nasjonal Samling</div>
                    <div style={{ fontSize: 22, fontWeight: 700 }}>NS, partiet til Quisling</div>
                </div>
            </motion.div>
            {beat === 2 && <Stempel tekst="LOVLIG DA" farge={FARGE.lovlig} rot={-3} />}
            {beat >= 3 && <Stempel tekst="STRAFFET ETTERPÅ" farge={FARGE.straff} rot={-3} />}

            {/* Tidslinja */}
            {beat >= 1 && (
                <svg className="absolute inset-0" width={1000} height={562} viewBox="0 0 1000 562">
                    <defs>
                        <marker id="landssvik-tilbake" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                            <path d="M0,0 L10,5 L0,10 z" fill={FARGE.straff} />
                        </marker>
                    </defs>
                    <line x1={X0 - 10} y1={LINJE_Y} x2={xAr(1946.3)} y2={LINJE_Y} stroke="#334155" strokeWidth={4} />
                    {[1940, 1941, 1942, 1943, 1944, 1945, 1946].map((ar) => (
                        <g key={ar}>
                            <line x1={xAr(ar)} y1={LINJE_Y - 8} x2={xAr(ar)} y2={LINJE_Y + 8} stroke="#334155" strokeWidth={3} />
                            <text x={xAr(ar)} y={LINJE_Y + 34} textAnchor="middle" fontSize={22} fontWeight={700} fill="#334155">
                                {ar}
                            </text>
                        </g>
                    ))}
                    {/* Okkupasjonen: fra 9. april 1940 til freden */}
                    <motion.rect
                        x={APRIL}
                        y={LINJE_Y - 26}
                        width={FRED - APRIL}
                        height={18}
                        rx={6}
                        fill={beat === 2 ? FARGE.lovlig : FARGE.straff}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.85 }}
                        transition={{ duration: 0.6 }}
                    />
                    <line x1={APRIL} y1={LINJE_Y - 40} x2={APRIL} y2={LINJE_Y + 8} stroke="#0f172a" strokeWidth={3} />
                    {beat !== 3 && (
                        <text x={APRIL - 4} y={LINJE_Y - 50} fontSize={22} fontWeight={800} fill="#0f172a">
                            9. april 1940: tyskerne går inn i Norge
                        </text>
                    )}
                </svg>
            )}

            {/* Forklaringen under tidslinja */}
            <div className="absolute" style={{ left: 420, top: 360, width: 540 }}>
                <AnimatePresence mode="wait">
                    {beat === 1 && (
                        <motion.div
                            key="regel"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl shadow-xl px-5 py-3"
                            style={{ background: '#ffffff', borderLeft: `10px solid ${FARGE.straff}` }}
                        >
                            <div style={{ fontSize: 22, fontWeight: 700, color: '#475569' }}>Reglene fra London:</div>
                            <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.straff }}>
                                Medlem av NS etter 9. april 1940 = straffbart
                            </div>
                        </motion.div>
                    )}
                    {beat === 2 && (
                        <motion.div
                            key="lovlig"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl shadow-xl px-5 py-3"
                            style={{ background: '#ffffff', borderLeft: `10px solid ${FARGE.lovlig}` }}
                        >
                            <div style={{ fontSize: 22, fontWeight: 700, color: '#475569' }}>Da folk meldte seg inn:</div>
                            <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.lovlig }}>Ingen lov forbød NS</div>
                        </motion.div>
                    )}
                    {beat === 3 && (
                        <motion.div
                            key="tilbake"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl shadow-xl px-5 py-3"
                            style={{ background: '#ffffff', borderLeft: `10px solid ${FARGE.straff}` }}
                        >
                            <div style={{ fontSize: 22, fontWeight: 700, color: '#475569' }}>Tilbakevirkende kraft:</div>
                            <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.straff }}>
                                Straff for noe som var lovlig da det skjedde
                            </div>
                        </motion.div>
                    )}
                    {beat >= 4 && (
                        <motion.div
                            key="bare-norge"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex gap-3"
                        >
                            <div className="rounded-2xl shadow-xl px-4 py-3" style={{ background: '#ffffff', width: 200, borderTop: `8px solid ${FARGE.straff}` }}>
                                <div style={{ fontSize: 26, fontWeight: 900, color: '#0f172a' }}>Norge</div>
                                <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.straff }}>straffet NS-medlemskap etterpå</div>
                            </div>
                            <div className="rounded-2xl shadow-xl px-4 py-3" style={{ background: '#ffffff', width: 330, borderTop: '8px solid #475569' }}>
                                <div style={{ fontSize: 22, fontWeight: 900, color: '#0f172a' }}>
                                    Andre land i Vest-Europa okkupert av Tyskland
                                </div>
                                <div style={{ fontSize: 22, fontWeight: 700, color: '#475569' }}>ingen gjorde noe lignende</div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Pila bakover i tid */}
            {beat === 3 && (
                <svg className="absolute inset-0 pointer-events-none" width={1000} height={562} viewBox="0 0 1000 562">
                    <motion.path
                        d={`M ${FRED + 20} ${LINJE_Y - 40} C ${FRED - 60} ${LINJE_Y - 150}, ${APRIL + 120} ${LINJE_Y - 150}, ${APRIL + 30} ${LINJE_Y - 40}`}
                        fill="none"
                        stroke={FARGE.straff}
                        strokeWidth={6}
                        markerEnd="url(#landssvik-tilbake)"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.3 }}
                    />
                    <text x={FRED + 34} y={LINJE_Y - 30} textAnchor="start" fontSize={22} fontWeight={800} fill={FARGE.straff}>
                        dom
                    </text>
                </svg>
            )}
        </Flate>
    );
}
