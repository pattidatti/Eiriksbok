import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Kryss, Maskin, Overskrift, Pil, Vis } from './felles';
import { FONT } from './verktoy';

/**
 * Hvordan en KI lærer. «hverdag»: chatboten, sangforslaget og søppelfilteret en vanlig kveld.
 * «katt»: maskinlæring med kattebilder som treningsdata. «tall»: KI-en ser bare tall, ikke en katt.
 */

type Modus = 'hverdag' | 'katt' | 'tall';

/** En enkel katt (hode med ører, øyne og værhår) sentrert i (0, 0), ca. 100 bred. */
function Katt({ farge = '#f59e0b' }: { farge?: string }) {
    return (
        <g>
            <path d="M -44 -18 L -36 -62 L -10 -38 Z" fill={farge} />
            <path d="M 44 -18 L 36 -62 L 10 -38 Z" fill={farge} />
            <circle cx={0} cy={0} r={46} fill={farge} />
            <ellipse cx={-17} cy={-6} rx={7} ry={10} fill="#0f172a" />
            <ellipse cx={17} cy={-6} rx={7} ry={10} fill="#0f172a" />
            <path d="M -6 12 L 6 12 L 0 19 Z" fill="#be185d" />
            <g stroke="#0f172a" strokeWidth={2.5}>
                <line x1={-12} y1={20} x2={-52} y2={14} />
                <line x1={-12} y1={24} x2={-52} y2={30} />
                <line x1={12} y1={20} x2={52} y2={14} />
                <line x1={12} y1={24} x2={52} y2={30} />
            </g>
        </g>
    );
}

/** Et lite bilde (kort med ramme) med en katt i. */
function Kattebilde({ x, y, skala = 1, farge }: { x: number; y: number; skala?: number; farge?: string }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <rect x={-75} y={-75} width={150} height={150} rx={14} fill="#ffffff" stroke="#94a3b8" strokeWidth={4} />
            <rect x={-62} y={-62} width={124} height={124} rx={8} fill="#dbeafe" />
            <g transform="translate(0 10) scale(0.9)">
                <Katt farge={farge} />
            </g>
        </g>
    );
}

const KATTEFARGER = ['#f59e0b', '#78716c', '#1f2937', '#fb923c', '#d6d3d1', '#a16207'];

/** Panel i hverdag-modusen: en skjerm med innhold. */
function Panel({ x, tittel, children }: { x: number; tittel: string; children: ReactNode }) {
    return (
        <g transform={`translate(${x} 0)`}>
            <rect x={-200} y={200} width={400} height={520} rx={40} fill="#0f172a" />
            <rect x={-180} y={240} width={360} height={440} rx={20} fill="#f8fafc" />
            <text x={0} y={292} textAnchor="middle" fontSize={34} fontWeight={800} fill="#334155" style={FONT}>
                {tittel}
            </text>
            {children}
        </g>
    );
}

function Hverdag({ beat }: { beat: number }) {
    const dempet = beat >= 3;
    return (
        <>
            <motion.g initial={false} animate={{ opacity: dempet ? 0.2 : 1 }} transition={{ duration: 0.8 }}>
                <Panel x={320} tittel="Leksehjelp">
                    <rect x={-150} y={330} width={260} height={70} rx={20} fill="#2563eb" />
                    <text x={-20} y={375} textAnchor="middle" fontSize={26} fontWeight={700} fill="#fff" style={FONT}>
                        Kan du hjelpe meg?
                    </text>
                    <Vis vis={beat >= 0}>
                        <rect x={-110} y={430} width={260} height={110} rx={20} fill="#e2e8f0" />
                        <text x={20} y={475} textAnchor="middle" fontSize={26} fontWeight={700} fill="#0f172a" style={FONT}>
                            Ja! Vi tar
                        </text>
                        <text x={20} y={512} textAnchor="middle" fontSize={26} fontWeight={700} fill="#0f172a" style={FONT}>
                            det steg for steg.
                        </text>
                    </Vis>
                    <text x={0} y={640} textAnchor="middle" fontSize={30} fontWeight={800} fill="#2563eb" style={FONT}>
                        Chatbot
                    </text>
                </Panel>
                <Vis vis={beat >= 1}>
                    <Panel x={800} tittel="Neste sang">
                        <circle cx={0} cy={430} r={90} fill="#7c3aed" />
                        <path d="M -20 470 L -20 385 L 40 370 L 40 450" stroke="#fff" strokeWidth={12} fill="none" strokeLinejoin="round" />
                        <circle cx={-34} cy={470} r={18} fill="#fff" />
                        <circle cx={26} cy={452} r={18} fill="#fff" />
                        <text x={0} y={580} textAnchor="middle" fontSize={28} fontWeight={700} fill="#334155" style={FONT}>
                            Foreslått for deg
                        </text>
                        <text x={0} y={640} textAnchor="middle" fontSize={30} fontWeight={800} fill="#7c3aed" style={FONT}>
                            Musikkapp
                        </text>
                    </Panel>
                    <Panel x={1280} tittel="Innboks">
                        {/* Søppelpost glir ned i papirkurven */}
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }}>
                            <rect x={-50} y={440} width={100} height={60} rx={6} fill="#fee2e2" stroke="#dc2626" strokeWidth={4} />
                            <path d="M -50 440 L 0 476 L 50 440" stroke="#dc2626" strokeWidth={4} fill="none" />
                            <text x={0} y={400} textAnchor="middle" fontSize={26} fontWeight={700} fill="#991b1b" style={FONT}>
                                Søppelpost
                            </text>
                        </motion.g>
                        <path d="M -60 520 L 60 520 L 48 620 L -48 620 Z" fill="#64748b" />
                        <rect x={-72} y={505} width={144} height={18} rx={6} fill="#475569" />
                        <text x={0} y={662} textAnchor="middle" fontSize={30} fontWeight={800} fill="#dc2626" style={FONT}>
                            Søppelfilter
                        </text>
                    </Panel>
                </Vis>
                <Vis vis={beat === 2}>
                    {[320, 800, 1280].map((x) => (
                        <g key={x}>
                            <circle cx={x + 170} cy={215} r={52} fill="#0ea5e9" stroke="#fff" strokeWidth={6} />
                            <text x={x + 170} y={232} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff" style={FONT}>
                                KI
                            </text>
                        </g>
                    ))}
                </Vis>
            </motion.g>
            {/* Ung person ved pulten */}
            <Vis vis={beat === 0}>
                <Figur x={760} y={760} farge="#0d9488" skala={1.3} />
                <rect x={600} y={760} width={420} height={26} rx={8} fill="#92400e" />
            </Vis>
            <Vis vis={dempet}>
                <Maskin x={800} y={470} skala={1.2} />
                {/* Pil i ring rundt maskinen: den justerer seg selv */}
                <motion.g
                    initial={{ rotate: 0 }}
                    animate={{ rotate: 300 }}
                    transition={{ duration: 3, ease: 'easeOut' }}
                    style={{ transformOrigin: '800px 470px', transformBox: 'view-box' }}
                >
                    <path d="M 800 250 A 220 220 0 1 1 590 410" stroke="#0ea5e9" strokeWidth={14} fill="none" strokeLinecap="round" />
                    <polygon points="575,445 560,395 612,402" fill="#0ea5e9" />
                </motion.g>
                <Kort x={800} y={780} tekst="Justerer sin egen aktivitet" str={38} farge="#e0f2fe" kant="#0ea5e9" tekstFarge="#075985" />
            </Vis>
            <Overskrift
                tekst={['En vanlig kveld', 'Hjelp du kanskje ikke merker', 'Alt dette er kunstig intelligens', 'Derfor kan den virke intelligent'][Math.min(beat, 3)]}
            />
        </>
    );
}

/** Kattebildene som ligger i haugen til venstre: faste plasser, litt skjeve. */
const HAUG = Array.from({ length: 24 }, (_, i) => {
    const kol = i % 6;
    const rad = Math.floor(i / 6);
    return {
        x: 150 + kol * 92 + (rad % 2) * 40,
        y: 330 + rad * 115,
        vri: ((i * 37) % 21) - 10,
        farge: KATTEFARGER[i % KATTEFARGER.length],
    };
});

function KattModus({ beat }: { beat: number }) {
    return (
        <>
            <Maskin x={1230} y={480} skala={1.3} />
            {/* Beat 0: noen eksempler går inn i maskinen */}
            <Vis vis={beat === 0}>
                {[0, 1, 2].map((i) => (
                    <motion.g
                        key={i}
                        initial={{ x: -300, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.4, duration: 0.9 }}
                    >
                        <Kattebilde x={330 + i * 190} y={480} farge={KATTEFARGER[i]} />
                    </motion.g>
                ))}
                <Pil x1={880} y1={480} x2={1060} y2={480} farge="#0ea5e9" />
                <Kort x={530} y={680} tekst="Eksempler" str={40} />
            </Vis>
            {/* Beat 1: ingen regelbok */}
            <Vis vis={beat === 1}>
                <g transform="translate(470 470)">
                    <rect x={-150} y={-190} width={300} height={380} rx={16} fill="#7c2d12" />
                    <rect x={-128} y={-170} width={256} height={340} rx={8} fill="#fef3c7" />
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <rect key={i} x={-100} y={-130 + i * 48} width={200 - (i % 3) * 40} height={14} rx={7} fill="#a8a29e" />
                    ))}
                </g>
                <Kryss x={700} y={300} r={44} />
                <Kort x={470} y={760} tekst="Ingen nøyaktige regler" str={40} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
            </Vis>
            {/* Beat 2 og 3: tusenvis av kattebilder */}
            <Vis vis={beat >= 2}>
                {HAUG.map((k, i) => (
                    <motion.g
                        key={i}
                        initial={{ x: -500, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: i * 0.07, duration: 0.7 }}
                    >
                        <g transform={`rotate(${k.vri} ${k.x} ${k.y})`}>
                            <Kattebilde x={k.x} y={k.y} skala={0.62} farge={k.farge} />
                        </g>
                    </motion.g>
                ))}
                <Pil x1={790} y1={480} x2={1050} y2={480} farge="#0ea5e9" tykk={12} />
                <Vis vis={beat === 2}>
                    <Kort x={1230} y={720} tekst="Finner mønsteret selv" str={36} farge="#e0f2fe" kant="#0ea5e9" tekstFarge="#075985" />
                </Vis>
            </Vis>
            <Vis vis={beat >= 3}>
                <Kort x={420} y={800} tekst="Treningsdata" str={42} farge="#0ea5e9" kant="#0ea5e9" tekstFarge="#ffffff" />
                <Kort x={1230} y={720} tekst="Aldri klokere enn dataene" str={36} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
            </Vis>
            <Overskrift
                tekst={['Maskinlæring: lære av eksempler', 'Ingen skriver inn nøyaktige regler', 'Tusenvis av kattebilder', 'Svakheten: dataene'][Math.min(beat, 3)]}
            />
        </>
    );
}

/** Lysstyrke (0-1) for en rute i et 12x12-rutenett som tegner kattehodet. */
function lys(r: number, k: number) {
    const x = (k + 0.5) / 12 - 0.5;
    const y = (r + 0.5) / 12 - 0.45;
    const hode = Math.hypot(x, y) < 0.3;
    const ore = (y < -0.18 && y > -0.45 && Math.abs(Math.abs(x) - 0.22) < 0.1 + (y + 0.18) * 0.35);
    const oye = Math.abs(y + 0.02) < 0.05 && Math.abs(Math.abs(x) - 0.1) < 0.04;
    if (oye) return 0.1;
    if (hode || ore) return 0.55;
    return 0.92;
}

function Rutenett({ x, y, str }: { x: number; y: number; str: number }) {
    const s = str / 12;
    return (
        <g>
            {Array.from({ length: 144 }, (_, i) => {
                const r = Math.floor(i / 12);
                const k = i % 12;
                const l = lys(r, k);
                const g = Math.round(l * 230 + 15);
                return (
                    <motion.rect
                        key={i}
                        x={x + k * s}
                        y={y + r * s}
                        width={s - 3}
                        height={s - 3}
                        fill={`rgb(${g},${g},${g})`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: (r + k) * 0.03, duration: 0.3 }}
                    />
                );
            })}
        </g>
    );
}

function TallModus({ beat }: { beat: number }) {
    return (
        <>
            {beat < 2 ? (
                <Kattebilde x={400} y={470} skala={2} farge="#f59e0b" />
            ) : (
                <Rutenett x={250} y={320} str={300} />
            )}
            <Vis vis={beat >= 2}>
                <Kort x={400} y={710} tekst="Slik ser KI-en bildet" str={34} />
            </Vis>
            <Vis vis={beat === 0}>
                <Maskin x={1200} y={300} skala={0.9} />
                <text x={1330} y={230} fontSize={110} fontWeight={900} fill="#dc2626" style={FONT}>
                    ?
                </text>
                <Kort x={1150} y={540} tekst="Har aldri klappet en katt" str={34} />
                <Kryss x={1460} y={540} r={22} />
                <Kort x={1150} y={660} tekst="Har aldri hørt en katt male" str={34} />
                <Kryss x={1470} y={660} r={22} />
            </Vis>
            <Vis vis={beat === 1}>
                {[0, 1, 2].map((i) => (
                    <g key={i}>
                        <line x1={590} y1={470} x2={1000 + i * 190} y2={400} stroke="#0ea5e9" strokeWidth={5} strokeDasharray="14 10" />
                        <Kattebilde x={1000 + i * 190} y={330} skala={0.9} farge={KATTEFARGER[i + 1]} />
                    </g>
                ))}
                <Kort x={1190} y={200} tekst="Merket: katt" str={38} farge="#e0f2fe" kant="#0ea5e9" tekstFarge="#075985" />
                <Kort x={1100} y={640} tekst="Ligner? Da er det nok en katt" str={34} />
            </Vis>
            <Vis vis={beat >= 2}>
                <Pil x1={620} y1={470} x2={830} y2={470} farge="#0ea5e9" tykk={10} />
                <Maskin x={1010} y={470} skala={0.8} />
                <Kort x={1340} y={400} tekst="Tall" str={44} farge="#e0f2fe" kant="#0ea5e9" tekstFarge="#075985" />
                <Kort x={1340} y={540} tekst="Mening" str={44} farge="#ffffff" kant="#cbd5e1" tekstFarge="#94a3b8" />
                <Kryss x={1480} y={540} r={24} />
            </Vis>
            <Vis vis={beat >= 3}>
                <Kort x={1100} y={760} tekst="Avgjørende når vi snakker om ansvar" str={36} farge="#fef3c7" kant="#d97706" tekstFarge="#78350f" />
            </Vis>
            <Overskrift
                tekst={['KI-en vet ikke hva en katt er', 'Den regner ut hva bildet ligner', 'Tall, ikke mening', 'En liten detalj?'][Math.min(beat, 3)]}
            />
        </>
    );
}

export function KiEtikkLaering({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'hverdag';
    return (
        <Flate bakgrunn={modus === 'hverdag' ? '#e7e5f4' : '#eef2f7'}>
            {modus === 'hverdag' && <Hverdag beat={beat} />}
            {modus === 'katt' && <KattModus beat={beat} />}
            {modus === 'tall' && <TallModus beat={beat} />}
        </Flate>
    );
}
