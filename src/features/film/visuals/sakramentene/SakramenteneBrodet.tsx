import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { FARGE } from './felles';

/**
 * Brødet i nattverden, tegnet på flaten på 1000x562.
 * «snitt»: oblaten sett ovenfra, delt i det som er utenpå (utseende, lukt, smak) og det brødet
 * egentlig er. I katolsk lære skifter kjernen farge, mens ringen utenpå blir som før.
 * «fire»: fire syn side om side: Den katolske kirken, Luther, Zwingli og Calvin.
 * «offer»: messeoffer (en pil opp fra alteret), reformasjonen deler kirken, og pila snus til en
 * gave der alle er med.
 */

type Modus = 'snitt' | 'fire' | 'offer';

const LAPP: Record<Modus, string[]> = {
    snitt: [
        'Hva skjer med brødet?',
        'Den katolske kirken',
        'Den katolske kirken',
        'Den katolske kirken',
    ],
    fire: [
        'Fire syn på brødet',
        'Fire syn på brødet',
        'Fire syn på brødet',
        'Fire syn på brødet',
        'Fire syn på brødet',
    ],
    offer: ['Nattverden som offer', 'Messeoffer', 'Reformasjonen, 1500-tallet', 'En gave fra Gud'],
};

function Inn({
    children,
    stil,
    forsinkelse = 0.2,
}: {
    children: ReactNode;
    stil: CSSProperties;
    forsinkelse?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
            className="absolute"
            style={stil}
        >
            {children}
        </motion.div>
    );
}

/* ---------------- Snitt ---------------- */

function Snitt({ beat }: { beat: number }) {
    const cx = 330;
    const cy = 300;
    const R = 190;
    const r = 140;
    const kjerneFarge = beat >= 1 ? '#f59e0b' : '#fdf6e3';
    const ringFarge = '#fdf6e3';
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                {/* Skygge */}
                <ellipse cx={cx + 8} cy={cy + 12} rx={R} ry={R} fill="#cbd5e1" />
                {/* Ringen utenpå */}
                <motion.circle
                    cx={cx}
                    cy={cy}
                    r={R}
                    stroke="#d6c7ab"
                    strokeWidth={4}
                    initial={false}
                    animate={{ fill: ringFarge }}
                    transition={{ duration: 0.8 }}
                />
                {/* Kjernen: det brødet egentlig er */}
                <motion.circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    stroke={beat >= 1 ? '#b45309' : '#e7dcc4'}
                    strokeWidth={beat >= 1 ? 5 : 3}
                    strokeDasharray={beat >= 1 ? undefined : '10 8'}
                    initial={false}
                    animate={{ fill: kjerneFarge }}
                    transition={{ duration: 1.2 }}
                />
                {beat >= 1 && (
                    <motion.circle
                        cx={cx}
                        cy={cy}
                        r={r + 6}
                        fill="none"
                        stroke="#fde047"
                        strokeWidth={10}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        transition={{ duration: 1, delay: 0.4 }}
                    />
                )}
            </svg>
            {/* Merkelapper inni brødet */}
            <div
                className="absolute flex items-center justify-center text-center"
                style={{ left: cx - 120, top: cy - 50, width: 240, height: 100 }}
            >
                <div
                    style={{
                        fontSize: 26,
                        fontWeight: 900,
                        color: beat >= 1 ? '#7c2d12' : FARGE.dempet,
                        lineHeight: 1.15,
                    }}
                >
                    {beat >= 1 ? 'Jesu kropp' : 'Det brødet egentlig er'}
                </div>
            </div>
            {/* Høyre side: forklaringen per beat */}
            {beat === 0 && (
                <Inn stil={{ left: 590, top: 200, width: 370 }}>
                    <div style={{ fontSize: 30, fontWeight: 900, color: FARGE.tekst }}>
                        Et stykke brød
                    </div>
                    <div style={{ fontSize: 23, fontWeight: 700, color: FARGE.dempet }}>
                        Hva skjer med det i nattverden?
                    </div>
                </Inn>
            )}
            {beat === 1 && (
                <Inn key="b1" stil={{ left: 590, top: 170, width: 380 }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: FARGE.katolsk }}>
                        Katolsk lære:
                    </div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: FARGE.tekst }}>
                        Presten velsigner brødet.
                    </div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: FARGE.tekst }}>
                        På innsiden blir det Jesu kropp.
                    </div>
                </Inn>
            )}
            {beat === 2 && (
                <Inn key="b2" stil={{ left: 570, top: 160, width: 410 }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: FARGE.katolsk }}>
                        Katolsk lære:
                    </div>
                    <div style={{ fontSize: 33, fontWeight: 900, color: FARGE.tekst }}>
                        Transsubstansiasjon
                    </div>
                    <div
                        style={{
                            fontSize: 25,
                            fontWeight: 700,
                            color: FARGE.dempet,
                            marginTop: 6,
                        }}
                    >
                        Det brødet egentlig er, blir noe annet.
                    </div>
                </Inn>
            )}
            {beat >= 3 && (
                <>
                    <Inn key="b3" stil={{ left: 590, top: 130, width: 380 }}>
                        <div style={{ fontSize: 24, fontWeight: 800, color: FARGE.katolsk }}>
                            Katolsk lære:
                        </div>
                        <div style={{ fontSize: 30, fontWeight: 900, color: FARGE.tekst }}>
                            Utenpå er alt som før
                        </div>
                    </Inn>
                    {['Samme utseende', 'Samme lukt', 'Samme smak'].map((t, i) => (
                        <Inn
                            key={t}
                            stil={{ left: 590, top: 250 + i * 62, width: 330 }}
                            forsinkelse={0.4 + i * 0.35}
                        >
                            <div
                                className="rounded-xl shadow"
                                style={{
                                    background: '#ccfbf1',
                                    padding: '6px 16px',
                                    fontSize: 26,
                                    fontWeight: 900,
                                    color: '#115e59',
                                }}
                            >
                                {t}
                            </div>
                        </Inn>
                    ))}
                </>
            )}
        </>
    );
}

/* ---------------- Fire syn ---------------- */

interface Syn {
    hvem: string;
    farge: string;
    svar: string;
    detalj: string;
    fraBeat: number;
    kjerne: 'forvandlet' | 'tilstede' | 'brod' | 'himmel';
}

const SYN: Syn[] = [
    {
        hvem: 'Den katolske kirken',
        farge: FARGE.katolsk,
        svar: 'Blir Jesu kropp',
        detalj: 'på innsiden',
        fraBeat: 0,
        kjerne: 'forvandlet',
    },
    {
        hvem: 'Luther',
        farge: FARGE.luther,
        svar: 'Fortsatt brød',
        detalj: 'men Jesu kropp og blod er virkelig til stede: realpresens',
        fraBeat: 0,
        kjerne: 'tilstede',
    },
    {
        hvem: 'Zwingli',
        farge: FARGE.zwingli,
        svar: 'Ingenting i brødet gjøres om',
        detalj: 'mest et måltid til minne om Jesu død',
        fraBeat: 2,
        kjerne: 'brod',
    },
    {
        hvem: 'Calvin',
        farge: FARGE.calvin,
        svar: 'Jesu kropp er i himmelen',
        detalj: 'men til stede i ånden når menigheten spiser sammen',
        fraBeat: 3,
        kjerne: 'himmel',
    },
];

function LiteBrod({ kjerne, farge }: { kjerne: Syn['kjerne']; farge: string }) {
    return (
        <svg viewBox="0 0 200 150" width={200} height={150}>
            {kjerne === 'himmel' && (
                <>
                    <ellipse cx={150} cy={30} rx={40} ry={18} fill="#e0e7ff" />
                    <path
                        d="M 120 92 Q 135 60 148 44"
                        stroke={farge}
                        strokeWidth={4}
                        fill="none"
                        markerEnd="url(#pil-calvin)"
                    />
                    <defs>
                        <marker
                            id="pil-calvin"
                            viewBox="0 0 10 10"
                            refX="5"
                            refY="5"
                            markerWidth="5"
                            markerHeight="5"
                            orient="auto-start-reverse"
                        >
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={farge} />
                        </marker>
                    </defs>
                </>
            )}
            {kjerne === 'tilstede' && (
                <circle cx={80} cy={95} r={58} fill="none" stroke="#fde047" strokeWidth={9} />
            )}
            <circle cx={80} cy={95} r={48} fill="#fdf6e3" stroke="#d6c7ab" strokeWidth={3} />
            <circle
                cx={80}
                cy={95}
                r={32}
                fill={kjerne === 'forvandlet' ? '#f59e0b' : '#fdf6e3'}
                stroke={kjerne === 'forvandlet' ? '#b45309' : '#e7dcc4'}
                strokeWidth={3}
                strokeDasharray={kjerne === 'forvandlet' ? undefined : '6 5'}
            />
        </svg>
    );
}

function Fire({ beat }: { beat: number }) {
    const fokus = beat <= 1 ? 1 : beat === 2 ? 2 : beat === 3 ? 3 : -1;
    return (
        <>
            {SYN.map((s, i) => {
                // Luther får en egen beat 0 der bare navnet og «nei» står.
                const vis = beat >= s.fraBeat;
                const lutherNei = i === 1 && beat === 0;
                const dempet = fokus !== -1 && fokus !== i;
                return (
                    <motion.div
                        key={s.hvem}
                        className="absolute rounded-2xl bg-white shadow-xl overflow-hidden"
                        style={{ left: 22 + i * 242, top: 96, width: 228, height: 360 }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: vis ? (dempet ? 0.55 : 1) : 0, y: vis ? 0 : 20 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div
                            style={{
                                background: s.farge,
                                color: '#fff',
                                fontSize: i === 0 ? 21 : 26,
                                fontWeight: 900,
                                padding: '8px 12px',
                                textAlign: 'center',
                            }}
                        >
                            {s.hvem}
                        </div>
                        <div className="flex justify-center" style={{ marginTop: 4 }}>
                            <LiteBrod kjerne={lutherNei ? 'brod' : s.kjerne} farge={s.farge} />
                        </div>
                        <div style={{ padding: '0 14px', textAlign: 'center' }}>
                            <div
                                style={{
                                    fontSize: 23,
                                    fontWeight: 900,
                                    color: FARGE.tekst,
                                    lineHeight: 1.15,
                                }}
                            >
                                {lutherNei ? 'Nei til at brødet forvandles' : s.svar}
                            </div>
                            {!lutherNei && (
                                <div
                                    style={{
                                        fontSize: 19,
                                        fontWeight: 700,
                                        color: FARGE.dempet,
                                        marginTop: 4,
                                        lineHeight: 1.2,
                                    }}
                                >
                                    {s.detalj}
                                </div>
                            )}
                        </div>
                    </motion.div>
                );
            })}
            {beat >= 4 && (
                <Inn stil={{ left: 80, top: 472, width: 840 }}>
                    <div
                        className="rounded-2xl shadow-xl text-center"
                        style={{
                            background: '#0f172a',
                            color: '#fff',
                            padding: '10px 18px',
                            fontSize: 26,
                            fontWeight: 900,
                        }}
                    >
                        Alle fire: de samme ordene, «Dette er min kropp»
                    </div>
                </Inn>
            )}
        </>
    );
}

/* ---------------- Offer eller gave ---------------- */

function Hode({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <circle cx={x} cy={y} r={13} fill="#e0b48a" />
            <rect x={x - 15} y={y + 15} width={30} height={36} rx={12} fill={farge} />
        </g>
    );
}

const RUNDT = [
    { x: 330, y: 395, f: '#475569' },
    { x: 395, y: 425, f: '#9a3412' },
    { x: 465, y: 440, f: '#1e40af' },
    { x: 535, y: 440, f: '#3f6212' },
    { x: 605, y: 425, f: '#6b21a8' },
    { x: 670, y: 395, f: '#0f766e' },
];

function Offer({ beat }: { beat: number }) {
    const gave = beat >= 3;
    const delt = beat === 2;
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                <defs>
                    <marker
                        id="pil-offer"
                        viewBox="0 0 10 10"
                        refX="5"
                        refY="5"
                        markerWidth="4"
                        markerHeight="4"
                        orient="auto-start-reverse"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill={gave ? FARGE.gronn : FARGE.gull} />
                    </marker>
                </defs>
                {/* Alteret */}
                <g transform={delt ? 'translate(-40 0)' : undefined}>
                    <rect x={380} y={300} width={240} height={80} rx={6} fill="#7c4a1e" />
                    <rect x={370} y={292} width={260} height={14} rx={4} fill="#fafaf9" />
                    <circle
                        cx={470}
                        cy={284}
                        r={14}
                        fill="#fdf6e3"
                        stroke="#d4a017"
                        strokeWidth={4}
                    />
                    <rect x={522} y={258} width={18} height={34} rx={4} fill="#d4a017" />
                    <rect x={512} y={250} width={38} height={14} rx={6} fill="#d4a017" />
                </g>
                {/* Pila: opp (offer) eller ned (gave). */}
                {!delt && (
                    <motion.path
                        key={gave ? 'ned' : 'opp'}
                        d={gave ? 'M 500 110 L 500 236' : 'M 500 240 L 500 110'}
                        stroke={gave ? FARGE.gronn : FARGE.gull}
                        strokeWidth={14}
                        strokeLinecap="round"
                        fill="none"
                        markerEnd="url(#pil-offer)"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, delay: 0.2 }}
                    />
                )}
                {/* Reformasjonen: kirken deles i flere retninger. */}
                {delt && (
                    <>
                        {[
                            'M 500 470 L 500 380',
                            'M 500 470 Q 380 420 250 330',
                            'M 500 470 Q 620 420 750 330',
                        ].map((d, i) => (
                            <motion.path
                                key={d}
                                d={d}
                                stroke={[FARGE.katolsk, FARGE.luther, FARGE.reformert][i]}
                                strokeWidth={16}
                                strokeLinecap="round"
                                fill="none"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.8, delay: 0.3 + i * 0.25 }}
                            />
                        ))}
                    </>
                )}
                {gave && RUNDT.map((p) => <Hode key={p.x} x={p.x} y={p.y} farge={p.f} />)}
                {gave &&
                    RUNDT.map((p, i) => (
                        <motion.circle
                            key={`b${p.x}`}
                            cx={p.x + 18}
                            cy={p.y + 22}
                            r={8}
                            fill="#fdf6e3"
                            stroke="#d6c7ab"
                            strokeWidth={2}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 + i * 0.12 }}
                        />
                    ))}
            </svg>
            {beat <= 1 && (
                <Inn key="opp" stil={{ left: 560, top: 120, width: 400 }}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.tekst }}>
                        Vise fram igjen det Jesus ofret
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet }}>
                        da han ble korsfestet
                    </div>
                </Inn>
            )}
            {beat === 1 && (
                <Inn key="mid" stil={{ left: 40, top: 150, width: 320 }} forsinkelse={0.5}>
                    <div style={{ fontSize: 34, fontWeight: 900, color: FARGE.gull }}>
                        Messeoffer
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet }}>
                        stadig viktigere gjennom middelalderen
                    </div>
                </Inn>
            )}
            {delt && (
                <>
                    <Inn key="delt" stil={{ left: 40, top: 110, width: 420 }}>
                        <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.tekst }}>
                            Kirken deles i flere retninger
                        </div>
                    </Inn>
                    <Inn key="kritikk" stil={{ left: 620, top: 110, width: 340 }} forsinkelse={0.9}>
                        <div className="flex items-center" style={{ gap: 12 }}>
                            <span style={{ fontSize: 40, fontWeight: 900, color: FARGE.rod }}>
                                ✕
                            </span>
                            <span style={{ fontSize: 26, fontWeight: 900, color: FARGE.tekst }}>
                                Messeoffer
                            </span>
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet }}>
                            tanken blir kritisert
                        </div>
                    </Inn>
                </>
            )}
            {gave && (
                <>
                    <Inn key="gave" stil={{ left: 560, top: 110, width: 400 }}>
                        <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                            Luther, Zwingli og Calvin:
                        </div>
                        <div style={{ fontSize: 30, fontWeight: 900, color: FARGE.gronn }}>
                            En gave fra Gud
                        </div>
                    </Inn>
                    <Inn key="alle" stil={{ left: 30, top: 150, width: 300 }} forsinkelse={0.8}>
                        <div style={{ fontSize: 26, fontWeight: 900, color: FARGE.tekst }}>
                            Alle kristne skal være med,
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet }}>
                            spise brødet og drikke vinen
                        </div>
                    </Inn>
                </>
            )}
        </>
    );
}

export function SakramenteneBrodet({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'snitt';
    const lapper = LAPP[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    return (
        <Flate bakgrunn="#f5f1e8">
            {modus === 'snitt' && <Snitt beat={beat} />}
            {modus === 'fire' && <Fire beat={beat} />}
            {modus === 'offer' && <Offer beat={beat} />}
            <div className="absolute inset-x-0 flex justify-center" style={{ top: 22 }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={lapp}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-2xl bg-white text-slate-900 shadow-xl whitespace-nowrap"
                        style={{ padding: '8px 24px', fontSize: 32, fontWeight: 900 }}
                    >
                        {lapp}
                    </motion.div>
                </AnimatePresence>
            </div>
        </Flate>
    );
}
