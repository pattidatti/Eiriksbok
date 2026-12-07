import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Tegningene i pinsefilmen, SVG på 1600x900.
 * «babel»: Babels tårn der språkene spres, mot pinsedagen der folk forstår hverandre.
 * «treenighet»: Faderen, Sønnen og Ånden, med due, ild og rødt. Så: Ånden til utvalgte,
 * så til alle som blir døpt (det mange kirkesamfunn lærer).
 * «lag»: pinsen ligger oppå shavuot, som igjen ligger oppå en takkefest for kornet.
 * «bevegelse»: Pinsebevegelsen i Norge: tallene, tungetale som må tydes, og de to dåpene.
 */

type Modus = 'babel' | 'treenighet' | 'lag' | 'bevegelse';

const B = 1600;
const H = 900;
const SPRAK = [
    '#dc2626',
    '#2563eb',
    '#16a34a',
    '#d97706',
    '#9333ea',
    '#0891b2',
    '#db2777',
    '#65a30d',
];

function Tekst({
    x,
    y,
    t,
    str = 34,
    farge = FARGE.tekst,
    anker = 'middle',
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

/** En snakkeboble i én farge. */
function Boble({ x, y, farge, r = 30 }: { x: number; y: number; farge: string; r?: number }) {
    return (
        <g>
            <ellipse cx={x} cy={y} rx={r * 1.3} ry={r} fill={farge} />
            <polygon
                points={`${x - r * 0.4},${y + r * 0.7} ${x - r * 0.8},${y + r * 1.4} ${x + r * 0.1},${y + r * 0.85}`}
                fill={farge}
            />
            <circle cx={x - r * 0.5} cy={y} r={r * 0.14} fill="#ffffff" />
            <circle cx={x} cy={y} r={r * 0.14} fill="#ffffff" />
            <circle cx={x + r * 0.5} cy={y} r={r * 0.14} fill="#ffffff" />
        </g>
    );
}

/** Et enkelt menneske: hode og kropp. */
function Person({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g>
            <circle cx={x} cy={y - 62 * s} r={20 * s} fill="#c99a6e" />
            <path
                d={`M ${x - 30 * s} ${y} Q ${x - 28 * s} ${y - 40 * s} ${x} ${y - 40 * s} Q ${x + 28 * s} ${y - 40 * s} ${x + 30 * s} ${y} Z`}
                fill={farge}
            />
        </g>
    );
}

/* ---------- Babel ---------- */

function Babel({ beat }: { beat: number }) {
    const tx = beat >= 2 ? 400 : 800;
    const etasjer = 6;
    return (
        <g>
            <motion.g animate={{ x: tx - 800 }} initial={false} transition={{ duration: 1 }}>
                {Array.from({ length: etasjer }, (_, i) => {
                    const w = 440 - i * 56;
                    const y = 780 - (i + 1) * 80;
                    return (
                        <g key={i}>
                            <rect
                                x={800 - w / 2}
                                y={y}
                                width={w}
                                height={80}
                                fill={i % 2 ? '#d6b98c' : '#c9a878'}
                                stroke="#8a6a3e"
                                strokeWidth={4}
                            />
                            {Array.from({ length: Math.max(1, Math.floor(w / 80)) }, (_, j) => (
                                <rect
                                    key={j}
                                    x={800 - w / 2 + 26 + j * 80}
                                    y={y + 24}
                                    width={22}
                                    height={38}
                                    rx={11}
                                    fill="#7a5a30"
                                />
                            ))}
                        </g>
                    );
                })}
                <rect x={500} y={780} width={600} height={24} fill="#a8a29e" />
                <Tekst x={800} y={860} t="Babels tårn" str={40} />
                {beat >= 1 &&
                    SPRAK.map((f, i) => {
                        const a = (i / SPRAK.length) * Math.PI * 2;
                        return (
                            <motion.g
                                key={f}
                                initial={{ x: 0, y: 0, opacity: 0 }}
                                animate={{ x: Math.cos(a) * 300, y: Math.sin(a) * 180, opacity: 1 }}
                                transition={{ duration: 1.6, delay: i * 0.08 }}
                            >
                                <Boble x={800} y={420} farge={f} />
                            </motion.g>
                        );
                    })}
            </motion.g>
            <rect
                x={520}
                y={90}
                width={560}
                height={beat === 1 ? 140 : 90}
                rx={24}
                fill="#ffffff"
                opacity={beat >= 2 ? 0 : 0.96}
            />
            {beat <= 1 && <Tekst x={800} y={152} t="Det gamle testamentet" str={40} />}
            {beat === 1 && (
                <Tekst
                    x={800}
                    y={206}
                    t="Gud forvirrer språkene"
                    str={34}
                    farge={FARGE.rod}
                    vekt={800}
                />
            )}
            {beat >= 2 && (
                <Inn forsinkelse={0.8}>
                    <rect x={880} y={130} width={640} height={650} rx={30} fill="#ffffff" />
                    <Tekst
                        x={1200}
                        y={200}
                        t="Tidlige kristne: det motsatte"
                        str={36}
                        farge={FARGE.rod}
                    />
                    {SPRAK.map((f, i) => {
                        const a = (i / SPRAK.length) * Math.PI * 2;
                        const px = 1200 + Math.cos(a) * 220;
                        const py = 470 + Math.sin(a) * 170;
                        return (
                            <g key={f}>
                                <Person x={px} y={py + 50} farge={f} s={0.8} />
                                <Boble
                                    x={px + (1200 - px) * 0.45}
                                    y={py + (470 - py) * 0.45 - 20}
                                    farge={f}
                                    r={18}
                                />
                            </g>
                        );
                    })}
                    <circle cx={1200} cy={460} r={44} fill="#16a34a" />
                    <path
                        d="M 1180 460 l 14 16 l 26 -32"
                        stroke="#ffffff"
                        strokeWidth={10}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <Tekst x={1200} y={740} t="Folk forstår hverandre igjen" str={32} />
                </Inn>
            )}
        </g>
    );
}

/* ---------- Treenigheten ---------- */

function Due({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path
                d="M -70 0 Q -20 -20 10 -10 Q 40 -30 70 -10 Q 40 0 20 10 Q -20 30 -70 0 Z"
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <path
                d="M -10 -8 Q -40 -90 -80 -110 Q -30 -40 10 -6 Z"
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <path
                d="M 0 -8 Q 30 -90 70 -110 Q 30 -40 14 -6 Z"
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <circle cx={52} cy={-14} r={4} fill="#0f172a" />
        </g>
    );
}

function Flamme({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path
                d="M 0 -90 C 40 -40 50 -10 30 20 C 20 40 -20 40 -30 20 C -50 -10 -30 -40 0 -90 Z"
                fill="#f97316"
            />
            <path
                d="M 0 -40 C 18 -15 22 0 12 16 C 6 26 -6 26 -12 16 C -20 0 -14 -18 0 -40 Z"
                fill="#fde047"
            />
        </g>
    );
}

function Treenighet({ beat }: { beat: number }) {
    const sirkler = [
        { navn: 'Faderen', x: 640, y: 330 },
        { navn: 'Sønnen', x: 960, y: 330 },
        { navn: 'Ånden', x: 800, y: 590 },
    ];
    if (beat <= 1) {
        return (
            <g>
                <Tekst x={B / 2} y={120} t="Treenigheten: én Gud, tre personer" str={46} />
                {sirkler.map((s, i) => {
                    const anden = i === 2;
                    const lys = beat >= 1 && anden;
                    return (
                        <Inn key={s.navn} forsinkelse={i * 0.3}>
                            <circle
                                cx={s.x}
                                cy={s.y}
                                r={200}
                                fill={lys ? '#fee2e2' : '#ffffff'}
                                fillOpacity={0.85}
                                stroke={lys ? FARGE.rod : '#94a3b8'}
                                strokeWidth={lys ? 10 : 6}
                            />
                        </Inn>
                    );
                })}
                {sirkler.map((s, i) => (
                    <Tekst
                        key={s.navn}
                        x={s.x + (i === 0 ? -60 : i === 1 ? 60 : 0)}
                        y={s.y + (i === 2 ? 80 : -40)}
                        t={s.navn}
                        str={42}
                        farge={beat >= 1 && i === 2 ? FARGE.rod : FARGE.tekst}
                    />
                ))}
                <Tekst x={800} y={430} t="Én Gud" str={36} farge="#1e293b" />
                {beat >= 1 && (
                    <Inn forsinkelse={0.5}>
                        <rect
                            x={1120}
                            y={600}
                            width={420}
                            height={150}
                            rx={24}
                            fill="#ffffff"
                            stroke={FARGE.rod}
                            strokeWidth={4}
                        />
                        <Tekst x={1330} y={660} t="Kirkemøtet i" str={32} vekt={800} />
                        <Tekst
                            x={1330}
                            y={712}
                            t="Konstantinopel, 381"
                            str={34}
                            farge={FARGE.rod}
                        />
                    </Inn>
                )}
            </g>
        );
    }
    if (beat === 2) {
        return (
            <g>
                <rect x={0} y={0} width={B} height={H} fill="#b91c1c" opacity={0.12} />
                <Tekst x={B / 2} y={130} t="De vanligste pinsesymbolene" str={46} />
                <Inn>
                    <rect x={260} y={210} width={480} height={520} rx={30} fill="#ffffff" />
                    <Due x={500} y={470} s={1.6} />
                    <Tekst x={500} y={680} t="Due" str={44} />
                </Inn>
                <Inn forsinkelse={0.6}>
                    <rect x={860} y={210} width={480} height={520} rx={30} fill="#ffffff" />
                    <Flamme x={1100} y={500} s={2} />
                    <Tekst x={1100} y={680} t="Ild" str={44} />
                </Inn>
                <Inn forsinkelse={1.2}>
                    <rect x={560} y={770} width={480} height={80} rx={40} fill={FARGE.rod} />
                    <Tekst
                        x={800}
                        y={822}
                        t="Rødt: kirkens farge i pinsen"
                        str={32}
                        farge="#ffffff"
                    />
                </Inn>
            </g>
        );
    }
    if (beat === 3) {
        const alle = Array.from({ length: 24 }, (_, i) => ({
            x: 960 + (i % 6) * 90,
            y: 450 + Math.floor(i / 6) * 110,
        }));
        return (
            <g>
                <Tekst x={B / 2} y={120} t="Mange kirkesamfunn lærer:" str={44} />
                <Inn>
                    <rect x={120} y={190} width={620} height={640} rx={30} fill="#ffffff" />
                    <Tekst x={430} y={270} t="Før pinsedagen" str={40} />
                    <Tekst
                        x={430}
                        y={320}
                        t="Ånden til utvalgte personer"
                        str={30}
                        farge={FARGE.dempet}
                        vekt={800}
                    />
                    {[0, 1, 2, 3, 4].map((i) => {
                        const x = 230 + i * 100;
                        const valgt = i === 1 || i === 3;
                        return (
                            <g key={i}>
                                <Person x={x} y={620} farge={valgt ? '#7c2d12' : '#cbd5e1'} />
                                {valgt && <Flamme x={x} y={500} s={0.42} />}
                            </g>
                        );
                    })}
                </Inn>
                <Inn forsinkelse={0.8}>
                    <rect x={860} y={190} width={620} height={640} rx={30} fill="#ffffff" />
                    <Tekst x={1170} y={270} t="Etter pinsedagen" str={40} />
                    <Tekst
                        x={1170}
                        y={320}
                        t="til alle som blir døpt"
                        str={30}
                        farge={FARGE.dempet}
                        vekt={800}
                    />
                    {alle.map((p, i) => (
                        <g key={i}>
                            <Person x={p.x} y={p.y + 40} farge="#7c2d12" s={0.6} />
                            <Flamme x={p.x} y={p.y - 30} s={0.22} />
                        </g>
                    ))}
                </Inn>
            </g>
        );
    }
    return (
        <g>
            <Inn>
                <rect x={430} y={150} width={740} height={600} rx={36} fill="#ffffff" />
                {/* Kake med ett lys */}
                <rect x={620} y={470} width={360} height={150} rx={20} fill="#fecaca" />
                <rect
                    x={620}
                    y={470}
                    width={360}
                    height={40}
                    rx={20}
                    fill="#ffffff"
                    stroke="#fca5a5"
                    strokeWidth={4}
                />
                <rect x={790} y={370} width={20} height={100} rx={6} fill={FARGE.rod} />
                <Flamme x={800} y={360} s={0.5} />
                <Tekst x={800} y={260} t="Kirkens fødselsdag" str={52} farge={FARGE.rod} />
                <Tekst
                    x={800}
                    y={690}
                    t="Mange kirkesamfunn, særlig protestantiske"
                    str={30}
                    vekt={800}
                    farge={FARGE.dempet}
                />
            </Inn>
        </g>
    );
}

/* ---------- Lagene ---------- */

function Lag({
    y,
    farge,
    tittel,
    under,
    fra,
    beat,
}: {
    y: number;
    farge: string;
    tittel: string;
    under: string;
    fra: number;
    beat: number;
}) {
    if (beat < fra) return null;
    return (
        <motion.g
            initial={{ opacity: 0, y: -120 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: beat === fra ? 0.5 : 0 }}
        >
            <rect x={300} y={y} width={1000} height={160} rx={24} fill={farge} />
            <text
                x={800}
                y={y + 72}
                textAnchor="middle"
                fontSize={46}
                fontWeight={900}
                fill="#ffffff"
            >
                {tittel}
            </text>
            <text
                x={800}
                y={y + 122}
                textAnchor="middle"
                fontSize={30}
                fontWeight={800}
                fill="#ffffff"
                opacity={0.92}
            >
                {under}
            </text>
        </motion.g>
    );
}

function Lagene({ beat }: { beat: number }) {
    return (
        <g>
            <Tekst x={B / 2} y={110} t="Lag på lag" str={46} />
            <Lag
                y={640}
                farge={FARGE.korn}
                tittel="Shavuot: takk for kornhøsten"
                under="først en innhøstingsfest"
                fra={0}
                beat={beat}
            />
            <Lag
                y={460}
                farge={FARGE.jodisk}
                tittel="Senere: minnes at Gud ga Toraen"
                under="på Sinai. Toraen er de fem Mosebøkene"
                fra={0}
                beat={beat}
            />
            {beat >= 1 && (
                <Inn forsinkelse={0.3}>
                    <rect x={1320} y={470} width={250} height={140} rx={20} fill="#ffffff" />
                    <Tekst
                        x={1445}
                        y={518}
                        t="Jødiske lærde:"
                        str={26}
                        vekt={900}
                        farge="#1e293b"
                    />
                    <Tekst x={1445} y={556} t="tiden da vi" str={26} farge={FARGE.jodisk} />
                    <Tekst x={1445} y={590} t="mottok Toraen" str={26} farge={FARGE.jodisk} />
                </Inn>
            )}
            <Lag
                y={280}
                farge={FARGE.kristen}
                tittel="Kristen pinse"
                under="datoen henter den fra shavuot"
                fra={2}
                beat={beat}
            />
        </g>
    );
}

/* ---------- Pinsebevegelsen ---------- */

function Draape({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <path
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M 0 -60 C 30 -20 40 0 40 20 C 40 45 20 60 0 60 C -20 60 -40 45 -40 20 C -40 0 -30 -20 0 -60 Z"
            fill="#0284c7"
        />
    );
}

function Bevegelsen({ beat }: { beat: number }) {
    return (
        <g>
            <Tekst x={B / 2} y={110} t="Pinsebevegelsen i Norge" str={48} />
            {beat === 0 && (
                <>
                    {[
                        { x: 470, tall: 'ca. 350', a: 'selvstendige', b: 'menigheter' },
                        { x: 1130, tall: 'ca. 50 000', a: 'medlemmer,', b: 'barn medregnet' },
                    ].map((k, i) => (
                        <Inn key={k.tall} forsinkelse={i * 0.6}>
                            <rect
                                x={k.x - 270}
                                y={240}
                                width={540}
                                height={420}
                                rx={30}
                                fill="#ffffff"
                            />
                            <Tekst x={k.x} y={420} t={k.tall} str={96} farge={FARGE.rod} />
                            <Tekst x={k.x} y={520} t={k.a} str={40} vekt={800} />
                            <Tekst x={k.x} y={575} t={k.b} str={40} vekt={800} />
                        </Inn>
                    ))}
                    <Tekst x={B / 2} y={760} t="Tall fra 2026" str={38} farge="#1e293b" />
                </>
            )}
            {beat === 1 && (
                <Inn>
                    <rect x={400} y={200} width={800} height={560} rx={36} fill="#ffffff" />
                    <Flamme x={800} y={430} s={1.6} />
                    <Tekst x={800} y={590} t="Tungetale = en nådegave" str={50} farge={FARGE.rod} />
                    <Tekst
                        x={800}
                        y={660}
                        t="en evne kristne mener kommer fra Den hellige ånd"
                        str={32}
                        vekt={800}
                    />
                </Inn>
            )}
            {beat === 2 && (
                <g>
                    <Inn>
                        <Person x={300} y={620} farge="#7c2d12" s={1.6} />
                        <Boble x={300} y={330} farge="#94a3b8" r={60} />
                        <Tekst x={300} y={720} t="tungetale" str={36} />
                    </Inn>
                    <Inn forsinkelse={0.7}>
                        <path
                            d="M 440 420 L 640 420"
                            stroke="#64748b"
                            strokeWidth={10}
                            markerEnd="url(#pinse-pil)"
                        />
                        <Person x={800} y={620} farge="#1d4ed8" s={1.6} />
                        <Tekst x={800} y={720} t="noen tyder" str={36} farge="#1d4ed8" />
                    </Inn>
                    <Inn forsinkelse={1.4}>
                        <path
                            d="M 960 420 L 1120 420"
                            stroke="#64748b"
                            strokeWidth={10}
                            markerEnd="url(#pinse-pil)"
                        />
                        {[0, 1, 2].map((i) => (
                            <Person
                                key={i}
                                x={1220 + i * 110}
                                y={620}
                                farge={SPRAK[i + 2]}
                                s={1.1}
                            />
                        ))}
                        <circle cx={1330} cy={400} r={50} fill="#16a34a" />
                        <path
                            d="M 1305 400 l 17 19 l 32 -38"
                            stroke="#ffffff"
                            strokeWidth={12}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <Tekst x={1330} y={720} t="de andre skjønner" str={36} />
                    </Inn>
                    <Tekst
                        x={B / 2}
                        y={840}
                        t="I Pinsebevegelsen: ikke fremmede språk, men tale som må tydes"
                        str={34}
                        farge={FARGE.rod}
                    />
                </g>
            )}
            {beat >= 3 && (
                <g>
                    <Inn>
                        <rect x={180} y={200} width={560} height={460} rx={30} fill="#ffffff" />
                        <Draape x={460} y={380} s={1.4} />
                        <Tekst x={460} y={560} t="Dåp med vann" str={44} farge="#0284c7" />
                    </Inn>
                    <Inn forsinkelse={0.5}>
                        <rect x={860} y={200} width={560} height={460} rx={30} fill="#ffffff" />
                        <Flamme x={1140} y={430} s={1.3} />
                        <Tekst x={1140} y={560} t="En egen åndsdåp" str={44} farge={FARGE.ild} />
                    </Inn>
                    <Inn forsinkelse={1.1}>
                        <rect
                            x={560}
                            y={710}
                            width={480}
                            height={110}
                            rx={55}
                            fill="#ffffff"
                            stroke={FARGE.rod}
                            strokeWidth={5}
                        />
                        <Tekst x={760} y={782} t="Barnedåp" str={42} />
                        <path
                            d="M 920 735 l 60 60 M 980 735 l -60 60"
                            stroke={FARGE.rod}
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                    </Inn>
                </g>
            )}
        </g>
    );
}

export function PinseSymboler({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'babel';
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'babel' ? '#e0f2fe' : '#fff7ed' }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <marker
                        id="pinse-pil"
                        markerWidth="5"
                        markerHeight="5"
                        refX="2.5"
                        refY="2.5"
                        orient="auto"
                    >
                        <path d="M 0 0 L 5 2.5 L 0 5 Z" fill="#64748b" />
                    </marker>
                </defs>
                {modus === 'babel' && <Babel beat={beat} />}
                {modus === 'treenighet' && <Treenighet beat={beat} />}
                {modus === 'lag' && <Lagene beat={beat} />}
                {modus === 'bevegelse' && <Bevegelsen beat={beat} />}
            </svg>
        </div>
    );
}
