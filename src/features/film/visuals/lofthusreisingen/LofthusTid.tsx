import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, Tekst } from './figurer';

/**
 * Hva som skjedde med Lofthus etterpå. «straff»: en tidslinje fra arrestasjonen i 1787 til
 * dommen i 1792 og døden i 1797, med de tretten tilhengerne. «minne»: ingen helgen, men en
 * helt for mange på Sørlandet, og minnesmerket i Lillesand i 2002.
 */

type Modus = 'straff' | 'minne';

const X0 = 180;
const PR_AR = 1240 / 12;
const xFor = (ar: number) => X0 + (ar - 1787) * PR_AR;
const AKSE_Y = 560;

const OVERSKRIFTER: Record<Modus, string[]> = {
    straff: ['Fem år uten dom', '1792: dømt til livstid', 'Straff og belønning', 'Død på Akershus'],
    minne: ['Ingen helgen', 'En helt for mange på Sørlandet', '2002: minnesmerke i Lillesand'],
};

export function LofthusTid({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'straff';
    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 bg-[#f1ece2] overflow-hidden">
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'straff' ? (
                    <Straff beat={beat} playing={playing} />
                ) : (
                    <Minne beat={beat} />
                )}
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

function Lenke({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`} fill="none" stroke="#334155" strokeWidth={7}>
            <ellipse cx={-26} cy={0} rx={18} ry={11} />
            <ellipse cx={0} cy={0} rx={18} ry={11} transform="rotate(90)" />
            <ellipse cx={26} cy={0} rx={18} ry={11} />
        </g>
    );
}

function Straff({ beat, playing }: { beat: number; playing: boolean }) {
    return (
        <g>
            {/* Aksen */}
            <line
                x1={X0 - 40}
                y1={AKSE_Y}
                x2={xFor(1799) + 40}
                y2={AKSE_Y}
                stroke="#475569"
                strokeWidth={6}
                strokeLinecap="round"
            />
            {[1787, 1792, 1797].map((ar) => (
                <g key={ar}>
                    <line
                        x1={xFor(ar)}
                        y1={AKSE_Y - 16}
                        x2={xFor(ar)}
                        y2={AKSE_Y + 16}
                        stroke="#475569"
                        strokeWidth={6}
                    />
                    {(ar === 1787 || (ar === 1792 && beat >= 1) || (ar === 1797 && beat >= 3)) && (
                        <Tekst x={xFor(ar)} y={AKSE_Y + 58} str={38}>
                            {String(ar)}
                        </Tekst>
                    )}
                </g>
            ))}

            {/* Fem år i fengsel uten dom */}
            <motion.rect
                x={xFor(1787)}
                y={AKSE_Y - 70}
                height={44}
                rx={10}
                fill="#64748b"
                initial={{ width: 0 }}
                animate={{ width: xFor(1792) - xFor(1787) }}
                transition={{ duration: playing ? 2.4 : 0, ease: 'easeInOut' }}
            />
            <Tekst x={(xFor(1787) + xFor(1792)) / 2} y={AKSE_Y - 96} str={34}>
                fem år i fengsel uten dom
            </Tekst>
            <Lenke x={xFor(1787)} y={AKSE_Y - 160} />
            <Tekst x={xFor(1787)} y={AKSE_Y - 200} str={30} farge="#334155">
                arrestert
            </Tekst>

            {/* Dommen: livstid */}
            <Vis nar={beat >= 1}>
                <motion.rect
                    x={xFor(1792)}
                    y={AKSE_Y - 70}
                    height={44}
                    rx={10}
                    fill="#b91c1c"
                    initial={{ width: 0 }}
                    animate={{ width: (beat >= 3 ? xFor(1797) : xFor(1799)) - xFor(1792) }}
                    transition={{ duration: playing ? 2 : 0 }}
                />
                <Kort
                    x={xFor(1792) + 60}
                    y={200}
                    linjer={['Dømt: festningsarbeid', 'i jern, på livstid']}
                    kant="#b91c1c"
                    str={34}
                />
            </Vis>

            {/* Tretten tilhengere, og de som jaget ham */}
            <Vis nar={beat === 2}>
                <Tekst x={150 + 6 * 62} y={690} str={32}>
                    13 tilhengere: kortere straffer
                </Tekst>
                {Array.from({ length: 13 }, (_, i) => (
                    <Figur key={i} x={150 + i * 62} y={850} farge="#6b6359" skala={0.6} />
                ))}
                <Kort
                    x={1270}
                    y={650}
                    linjer={['De som jaget Lofthus:', 'gaver og bedre stillinger']}
                    kant="#a16207"
                    str={30}
                />
            </Vis>

            {/* Døden, og Høyesterett */}
            <Vis nar={beat >= 3}>
                <circle cx={xFor(1797)} cy={AKSE_Y - 48} r={22} fill="#0f172a" />
                <Kort
                    x={1150}
                    y={660}
                    linjer={['1797: døde på Akershus']}
                    kant="#0f172a"
                    str={34}
                />
                <line
                    x1={xFor(1799)}
                    y1={AKSE_Y - 16}
                    x2={xFor(1799)}
                    y2={AKSE_Y + 16}
                    stroke="#475569"
                    strokeWidth={6}
                />
                <Kort
                    x={1150}
                    y={770}
                    linjer={['To år etter: Høyesterett godkjente dommen']}
                    kant="#475569"
                    str={30}
                />
            </Vis>
        </g>
    );
}

function Minne({ beat }: { beat: number }) {
    return (
        <g>
            {/* Ingen helgen: haugen med rettssaker og temperamentet */}
            <Vis nar={beat === 0}>
                {Array.from({ length: 11 }, (_, i) => (
                    <rect
                        key={i}
                        x={250 + ((i * 37) % 60) - 30}
                        y={720 - i * 18}
                        width={170}
                        height={110}
                        rx={6}
                        fill="#fffdf5"
                        stroke="#94a3b8"
                        strokeWidth={3}
                        transform={`rotate(${((i * 53) % 14) - 7} ${330} ${780 - i * 18})`}
                    />
                ))}
                <Tekst x={330} y={880} str={36}>
                    Mange rettssaker
                </Tekst>
                <path
                    d="M 1000 340 L 1050 300 L 1080 340 L 1140 300 L 1160 350 L 1230 340 L 1190 390 L 1240 430 L 1170 440 L 1180 500 L 1110 460 L 1070 510 L 1040 460 L 980 480 L 1000 430 L 950 400 Z"
                    fill="#dc2626"
                />
                <text
                    x={1095}
                    y={418}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={900}
                    fill="#ffffff"
                >
                    Hissig
                </text>
            </Vis>

            {/* En helt: stråler og sokkel */}
            <Vis nar={beat === 1}>
                {Array.from({ length: 14 }, (_, i) => {
                    const a = (i / 14) * Math.PI * 2;
                    return (
                        <line
                            key={i}
                            x1={800 + Math.cos(a) * 170}
                            y1={560 + Math.sin(a) * 170}
                            x2={800 + Math.cos(a) * 300}
                            y2={560 + Math.sin(a) * 300}
                            stroke="#facc15"
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                    );
                })}
                <rect x={680} y={760} width={240} height={70} rx={8} fill="#a8a29e" />
                <Kort
                    x={330}
                    y={290}
                    linjer={[
                        'Et symbol på at',
                        'vanlige folk kan',
                        'kreve rettferdighet,',
                        'og på motstand mot',
                        'styret fra Danmark',
                    ]}
                    kant="#0d9488"
                    str={30}
                />
                <Kort
                    x={1320}
                    y={400}
                    linjer={['Mange på Sørlandet:', 'en helt']}
                    kant="#0d9488"
                    str={34}
                />
            </Vis>

            {beat <= 1 && <Figur x={800} y={beat === 1 ? 760 : 780} farge="#5b3a1e" skala={2.4} />}

            {/* Minnesmerket */}
            <Vis nar={beat >= 2}>
                <rect x={0} y={760} width={1600} height={140} fill="#7fa0b8" />
                <rect x={0} y={740} width={1600} height={30} fill="#8fae6a" />
                <path
                    d="M 630 760 L 610 470 L 660 360 L 760 300 L 870 330 L 960 410 L 985 560 L 965 760 Z"
                    fill="#a8a29e"
                    stroke="#78716c"
                    strokeWidth={6}
                    strokeLinejoin="round"
                />
                <rect x={700} y={380} width={200} height={210} rx={8} fill="#5f7f6f" />
                <Figur x={800} y={575} farge="#3f5f4f" skala={1.3} hatt={null} />
                <rect x={680} y={620} width={240} height={70} rx={6} fill="#78716c" />
                <text
                    x={800}
                    y={665}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={800}
                    fill="#ffffff"
                >
                    Christian Lofthus
                </text>
                <Kort
                    x={1260}
                    y={430}
                    linjer={['Minnesmerke', 'i Lillesand']}
                    kant="#78716c"
                    str={38}
                />
            </Vis>
        </g>
    );
}
