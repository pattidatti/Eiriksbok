import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Hake, Kort, Krone, Kryss, Tekst } from './figurer';

/**
 * Makta i Danmark-Norge som et snitt. «enevelde»: kongen i København, embetsmennene i
 * bygdene, bøndene nederst, og gebyrene som går oppover. «klage»: veiene vi har i dag, mot
 * den ene lovlige veien i 1786. «1814»: den trange veien, grunnloven og forskjellen
 * Georg Sverdrup skrev om.
 */

type Modus = 'enevelde' | 'klage' | '1814';

const BONDER = Array.from({ length: 11 }, (_, i) => 300 + i * 100);

const OVERSKRIFTER: Record<Modus, string[]> = {
    enevelde: [
        'Danmark-Norge',
        'Eneveldet',
        'Kongens embetsmenn',
        'Fogd og sorenskriver',
        'Gebyrene',
    ],
    klage: ['I dag', 'Under eneveldet', 'Den eneste lovlige veien'],
    '1814': [
        'Under eneveldet: trangt',
        'Bøndenes krav',
        'Den som prøvde, ble opprører',
        '1814: Grunnloven',
        'Historikeren Georg Sverdrup:',
        'Opprør ble politikk',
    ],
};

export function LofthusMakt({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'enevelde';
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 bg-[#f4efe4] overflow-hidden">
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'enevelde' && <Enevelde beat={beat} playing={playing} />}
                {modus === 'klage' && <Klage beat={beat} playing={playing} />}
                {modus === '1814' && <Grunnlov beat={beat} />}
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none"
                >
                    <div className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl whitespace-nowrap">
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function Vis({ nar, children }: { nar: boolean; children: React.ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {children}
        </motion.g>
    );
}

function Enevelde({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <g>
            {/* Toppen: København */}
            <rect x={560} y={160} width={480} height={150} rx={24} fill="#1e3a8a" />
            <text
                x={800}
                y={beat >= 1 ? 285 : 250}
                textAnchor="middle"
                fontSize={44}
                fontWeight={800}
                fill="#ffffff"
            >
                {beat >= 1 ? 'Kongen i København' : 'København'}
            </text>
            <Vis nar={beat >= 1}>
                <Krone x={800} y={236} s={1} />
            </Vis>
            <Vis nar={beat === 1}>
                <Tekst x={1080} y={250} anker="start" str={44} farge="#1e3a8a">
                    All makt
                </Tekst>
            </Vis>

            {/* Linja ned til Norge */}
            <Vis nar={beat <= 1}>
                <line
                    x1={800}
                    y1={310}
                    x2={800}
                    y2={640}
                    stroke="#1e3a8a"
                    strokeWidth={8}
                    strokeDasharray="4 14"
                    strokeLinecap="round"
                />
                <polygon points="780,640 820,640 800,672" fill="#1e3a8a" />
                <Tekst x={830} y={480} anker="start" farge="#1e3a8a">
                    styrt herfra
                </Tekst>
            </Vis>

            {/* Embetsmennene */}
            <Vis nar={beat >= 2}>
                <line x1={680} y1={310} x2={560} y2={380} stroke="#1e3a8a" strokeWidth={5} />
                <line x1={920} y1={310} x2={1040} y2={380} stroke="#1e3a8a" strokeWidth={5} />
                <Figur x={540} y={530} farge="#1e3a8a" skala={1.3} />
                <Figur x={1060} y={530} farge="#1e3a8a" skala={1.3} />
                {beat === 2 && (
                    <>
                        <Tekst x={480} y={500} anker="end">
                            Embetsmann
                        </Tekst>
                        <Tekst x={1120} y={500} anker="start">
                            Embetsmann
                        </Tekst>
                    </>
                )}
                {beat >= 3 && (
                    <>
                        <Tekst x={480} y={500} anker="end">
                            Fogd: krever inn skatt
                        </Tekst>
                        <Tekst x={1120} y={500} anker="start">
                            Sorenskriver: dommer
                        </Tekst>
                    </>
                )}
            </Vis>

            {/* Bøndene */}
            {beat >= 4 && <Mynter playing={playing} />}
            {BONDER.map((x) => (
                <Figur key={x} x={x} y={800} farge="#6b6359" skala={0.85} />
            ))}
            <Tekst x={800} y={860}>
                Bøndene i Norge
            </Tekst>
            <Vis nar={beat >= 4}>
                <Kort
                    x={800}
                    y={610}
                    linjer={['Gebyrer: altfor mye, mente mange bønder']}
                    kant="#a16207"
                    str={32}
                />
            </Vis>
        </g>
    );
}

/** Mynter som går fra bøndene opp til embetsmennene. */
function Mynter({ playing }: { playing: boolean }) {
    const ruter = [
        { fra: 300, til: 330, d: 0 },
        { fra: 400, til: 330, d: 0.8 },
        { fra: 1300, til: 1270, d: 0.4 },
        { fra: 1200, til: 1270, d: 1.2 },
        { fra: 350, til: 330, d: 1.6 },
        { fra: 1250, til: 1270, d: 2 },
    ];
    return (
        <g>
            {ruter.map((r, i) => (
                <motion.circle
                    key={i}
                    r={16}
                    cx={0}
                    cy={0}
                    fill="#eab308"
                    stroke="#a16207"
                    strokeWidth={3}
                    initial={{ x: r.fra, y: 720, opacity: 0 }}
                    animate={
                        playing
                            ? {
                                  x: [r.fra, r.til, r.til === 330 ? 500 : 1100],
                                  y: [700, 560, 470],
                                  opacity: [0, 1, 1, 0],
                              }
                            : { x: r.til, y: 560, opacity: 1 }
                    }
                    transition={{
                        duration: 2.2,
                        delay: r.d,
                        repeat: playing ? Infinity : 0,
                        ease: 'easeInOut',
                    }}
                />
            ))}
        </g>
    );
}

function Urne() {
    return (
        <g>
            <rect x={-70} y={-50} width={140} height={110} rx={10} fill="#1e3a8a" />
            <rect x={-40} y={-56} width={80} height={10} rx={4} fill="#0f172a" />
            <rect
                x={-26}
                y={-110}
                width={52}
                height={66}
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={3}
                transform="rotate(-8)"
            />
        </g>
    );
}
function Liste() {
    return (
        <g>
            <rect
                x={-60}
                y={-90}
                width={120}
                height={160}
                rx={8}
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            {[0, 1, 2, 3, 4].map((i) => (
                <path
                    key={i}
                    d={`M -40 ${-60 + i * 26} q 12 -10 24 0 t 24 0 t 24 0`}
                    fill="none"
                    stroke="#1e3a8a"
                    strokeWidth={4}
                />
            ))}
        </g>
    );
}
function Avis() {
    return (
        <g>
            <rect
                x={-80}
                y={-80}
                width={160}
                height={150}
                rx={6}
                fill="#f8fafc"
                stroke="#64748b"
                strokeWidth={4}
            />
            <rect x={-62} y={-64} width={124} height={22} fill="#334155" />
            {[0, 1, 2, 3].map((i) => (
                <rect
                    key={i}
                    x={-62}
                    y={-28 + i * 22}
                    width={i % 2 ? 90 : 124}
                    height={10}
                    fill="#94a3b8"
                />
            ))}
        </g>
    );
}

const VEIER = [
    { x: 400, tekst: 'Stemme ved valg', ikon: <Urne /> },
    { x: 800, tekst: 'Underskriftskampanje', ikon: <Liste /> },
    { x: 1200, tekst: 'Skrive i avisen', ikon: <Avis /> },
];

function Klage({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <g>
            {VEIER.map((vei) => (
                <motion.g
                    key={vei.x}
                    animate={{ opacity: beat >= 2 ? 0.12 : 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <g transform={`translate(${vei.x} 420)`}>{vei.ikon}</g>
                    {beat <= 1 && (
                        <Tekst x={vei.x} y={560}>
                            {vei.tekst}
                        </Tekst>
                    )}
                    {beat === 0 && <Hake x={vei.x + 110} y={330} r={34} />}
                    {beat === 1 && <Kryss x={vei.x + 110} y={330} r={34} />}
                </motion.g>
            ))}
            <Vis nar={beat === 1}>
                <Kort x={800} y={640} linjer={['Ingen folkevalgte']} kant="#dc2626" str={40} />
            </Vis>
            <Vis nar={beat >= 2}>
                <Figur x={330} y={760} farge="#6b6359" skala={1.4} />
                <Tekst x={330} y={820}>
                    En bonde
                </Tekst>
                <rect x={1040} y={210} width={420} height={150} rx={24} fill="#1e3a8a" />
                <Krone x={1250} y={290} s={0.9} />
                <text
                    x={1250}
                    y={338}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill="#ffffff"
                >
                    Kongen i København
                </text>
                <motion.path
                    d="M 400 640 C 600 600 820 520 1030 330"
                    fill="none"
                    stroke="#a16207"
                    strokeWidth={10}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: playing ? 2 : 0 }}
                />
                <polygon
                    points="0,-18 34,0 0,18"
                    fill="#a16207"
                    transform="translate(1030 330) rotate(-42)"
                />
                <Kort
                    x={760}
                    y={670}
                    linjer={['Skrive brev,', 'eller reise dit selv']}
                    kant="#a16207"
                />
            </Vis>
        </g>
    );
}

function Grunnlov({ beat }: { beat: number }) {
    const trang = beat <= 2;
    return (
        <g>
            {/* Den trange veien: to vegger som snevrer seg inn mot en liten dør. */}
            <Vis nar={trang}>
                <path d="M 120 170 L 1240 400 L 1240 170 Z" fill="#78716c" />
                <path d="M 120 860 L 1240 500 L 1240 860 Z" fill="#78716c" />
                <rect x={1240} y={170} width={60} height={690} fill="#57534e" />
                <rect
                    x={1240}
                    y={400}
                    width={60}
                    height={100}
                    fill={beat === 2 ? '#57534e' : '#eab308'}
                />
                <Tekst x={1340} y={465} anker="start" str={34}>
                    Kongen
                </Tekst>
                {beat === 2 && <Kryss x={1270} y={450} r={34} />}
                <Figur x={380} y={640} farge={beat === 2 ? '#b91c1c' : '#5b3a1e'} skala={1.5} />
            </Vis>
            <Vis nar={beat === 1}>
                <Kort x={680} y={430} linjer={['Rimelige gebyrer']} kant="#0d9488" />
                <Kort x={680} y={540} linjer={['Selge varene fritt']} kant="#0d9488" />
            </Vis>
            <Vis nar={beat === 2}>
                <Kort
                    x={380}
                    y={290}
                    linjer={['Opprører']}
                    kant="#b91c1c"
                    fyll="#b91c1c"
                    tekstfarge="#ffffff"
                    str={40}
                />
            </Vis>

            {/* Grunnloven */}
            <Vis nar={beat === 3}>
                <rect x={380} y={210} width={840} height={560} rx={18} fill="#7c2d12" />
                <rect x={410} y={235} width={780} height={510} rx={10} fill="#fffbeb" />
                <text
                    x={800}
                    y={330}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill="#7c2d12"
                >
                    Grunnloven, 1814
                </text>
                <text
                    x={800}
                    y={470}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={700}
                    fill="#0f172a"
                >
                    Ingen kan dømmes uten etter lov,
                </text>
                <text
                    x={800}
                    y={540}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={700}
                    fill="#0f172a"
                >
                    eller straffes uten etter dom.
                </text>
            </Vis>

            {/* Før og etter 1814 */}
            <Vis nar={beat >= 4}>
                <line x1={800} y1={180} x2={800} y2={820} stroke="#cbd5e1" strokeWidth={6} />
                <Tekst x={420} y={250} str={48} farge="#b91c1c">
                    Før 1814
                </Tekst>
                <Tekst x={1180} y={250} str={48} farge="#0d9488">
                    Etter 1814
                </Tekst>
                <Figur x={420} y={640} farge="#5b3a1e" skala={1.5} />
                <Kort
                    x={420}
                    y={690}
                    linjer={['Sverdrup: bøndenes', 'ledere var forbrytere']}
                    kant="#b91c1c"
                />
                {/* Stortinget: en halvsirkel med seter. */}
                {[0, 1, 2].map((rad) =>
                    Array.from({ length: 7 + rad * 2 }, (_, i) => {
                        const vinkel = Math.PI + (Math.PI * (i + 0.5)) / (7 + rad * 2);
                        const r = 110 + rad * 55;
                        return (
                            <circle
                                key={`${rad}-${i}`}
                                cx={1180 + Math.cos(vinkel) * r}
                                cy={560 + Math.sin(vinkel) * r}
                                r={14}
                                fill="#0d9488"
                            />
                        );
                    })
                )}
                <Figur x={1180} y={600} farge="#5b3a1e" skala={1.1} />
                <Kort
                    x={1180}
                    y={690}
                    linjer={['Sverdrup: bøndenes', 'ledere ble stortingsmenn']}
                    kant="#0d9488"
                />
            </Vis>
            <Vis nar={beat >= 5}>
                <path
                    d="M 600 470 L 900 470"
                    stroke="#a16207"
                    strokeWidth={12}
                    strokeLinecap="round"
                />
                <polygon points="900,446 944,470 900,494" fill="#a16207" />
                <Kort
                    x={760}
                    y={330}
                    linjer={['Klager: fra opprør', 'til politikk']}
                    kant="#a16207"
                />
            </Vis>
        </g>
    );
}
