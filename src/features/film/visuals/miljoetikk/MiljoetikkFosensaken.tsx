import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';

/**
 * Fosen-saken som tidslinje (2D): tillatelsen i 2010, turbinene som stolper (Roan 71 i 2019,
 * Storheia 80 i 2020), dommen i oktober 2021, turbinene som ble stående, og avtalene mot
 * slutten av 2023 og i mars 2024. Aksen er brutt mellom 2010 og 2019, så de siste årene får
 * plass. Bare datoene artikkelen gir, står på aksen. Protestene har ingen dato der, så de
 * står bare på kortet.
 */

const AKSE_Y = 700;
const SKALA = 3.6; // px per turbin
const AAR_X: Record<number, number> = {
    2010: 220,
    2019: 540,
    2020: 705,
    2021: 870,
    2022: 1035,
    2023: 1200,
    2024: 1365,
};
const xFor = (aar: number) => {
    const hel = Math.floor(aar);
    return AAR_X[hel] + (aar - hel) * 165;
};
const DOM_X = xFor(2021.8);
const AVTALE_X = [xFor(2023.9), xFor(2024.2)];

const STOLPER = [
    { navn: 'Roan', aar: 2019, antall: 71 },
    { navn: 'Storheia', aar: 2020, antall: 80 },
];

const OVERSKRIFT = [
    'Høyesterett, oktober 2021',
    'Høyesterett: brudd på retten til egen kultur',
    'Turbinene ble stående',
    'Avtaler: slutten av 2023 og mars 2024',
    'Godt mot godt',
];

type Linje = { t: string; s: number; vekt?: number; farge?: string };

const KORT: { kant: string; linjer: Linje[] }[] = [
    {
        kant: '#b91c1c',
        linjer: [
            { t: 'Tillatelsene er ugyldige', s: 40, vekt: 800, farge: '#b91c1c' },
            { t: 'Høyesterett var enstemmig', s: 34 },
        ],
    },
    {
        kant: '#b91c1c',
        linjer: [
            { t: 'Artikkel 27 i en FN-avtale', s: 40, vekt: 800, farge: '#b91c1c' },
            { t: 'reindriftssamenes rett til', s: 34 },
            { t: 'å leve ut sin egen kultur', s: 34 },
        ],
    },
    {
        kant: '#334155',
        linjer: [
            { t: 'Protester', s: 40, vekt: 800, farge: '#1e293b' },
            { t: 'demonstranter sperret inngangene', s: 34 },
            { t: 'til flere departementer', s: 34 },
        ],
    },
    {
        kant: '#15803d',
        linjer: [
            { t: 'Avtaler', s: 40, vekt: 800, farge: '#15803d' },
            { t: 'erstatning og nye beiteområder', s: 34 },
            { t: 'slutten av 2023 og mars 2024', s: 34 },
        ],
    },
];

/** SVG-kort der bredden regnes ut fra den lengste linja. */
function Kort({
    x,
    y,
    linjer,
    kant,
    senter = false,
}: {
    x: number;
    y: number;
    linjer: Linje[];
    kant: string;
    senter?: boolean;
}) {
    const bredde =
        Math.max(...linjer.map((l) => l.t.length * l.s * ((l.vekt ?? 600) >= 700 ? 0.62 : 0.6))) +
        56;
    const hoyde = linjer.reduce((sum, l) => sum + l.s * 1.3, 0) + 36;
    const venstre = senter ? x - bredde / 2 : x;
    const bunner = linjer.map((_, i) =>
        linjer.slice(0, i + 1).reduce((sum, l) => sum + l.s * 1.3, y + 22)
    );
    return (
        <g>
            <rect
                x={venstre}
                y={y}
                width={bredde}
                height={hoyde}
                rx={18}
                fill="#ffffff"
                stroke={kant}
                strokeWidth={4}
            />
            {linjer.map((l, i) => {
                return (
                    <text
                        key={i}
                        x={venstre + bredde / 2}
                        y={bunner[i] - l.s * 0.28}
                        textAnchor="middle"
                        fontSize={l.s}
                        fontWeight={l.vekt ?? 600}
                        fill={l.farge ?? '#334155'}
                    >
                        {l.t}
                    </text>
                );
            })}
        </g>
    );
}

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {children}
        </motion.g>
    );
}

export function MiljoetikkFosensaken({ beat }: VisualProps) {
    const slutt = beat >= 4;
    return (
        <div className="absolute inset-0" style={{ background: '#eef3f8' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <motion.g animate={{ opacity: slutt ? 0 : 1 }} transition={{ duration: 0.6 }}>
                    {/* Aksen, brutt mellom 2010 og 2019 */}
                    <line
                        x1={150}
                        y1={AKSE_Y}
                        x2={360}
                        y2={AKSE_Y}
                        stroke="#475569"
                        strokeWidth={5}
                    />
                    <path
                        d={`M 362 ${AKSE_Y + 18} L 378 ${AKSE_Y - 18} M 392 ${AKSE_Y + 18} L 408 ${AKSE_Y - 18}`}
                        stroke="#475569"
                        strokeWidth={5}
                        fill="none"
                    />
                    <line
                        x1={410}
                        y1={AKSE_Y}
                        x2={1500}
                        y2={AKSE_Y}
                        stroke="#475569"
                        strokeWidth={5}
                    />
                    {Object.entries(AAR_X).map(([aar, x]) => (
                        <g key={aar}>
                            <line
                                x1={x}
                                y1={AKSE_Y}
                                x2={x}
                                y2={AKSE_Y + 14}
                                stroke="#475569"
                                strokeWidth={4}
                            />
                            {!slutt && (
                                <text
                                    x={x}
                                    y={AKSE_Y + 58}
                                    textAnchor="middle"
                                    fontSize={38}
                                    fontWeight={700}
                                    fill="#334155"
                                >
                                    {aar}
                                </text>
                            )}
                        </g>
                    ))}

                    {/* 2010: tillatelsen */}
                    <line x1={220} y1={AKSE_Y} x2={220} y2={560} stroke="#0369a1" strokeWidth={4} />
                    <circle cx={220} cy={AKSE_Y} r={12} fill="#0369a1" />
                    {!slutt && (
                        <Kort
                            x={220}
                            y={440}
                            senter
                            kant="#0369a1"
                            linjer={[
                                { t: 'Tillatelse', s: 40, vekt: 800, farge: '#0369a1' },
                                { t: 'to vindkraftverk', s: 34 },
                            ]}
                        />
                    )}

                    {/* Stolpene: turbiner i drift */}
                    {!slutt && (
                        <text
                            x={622}
                            y={372}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={700}
                            fill="#0f172a"
                        >
                            Nye turbiner i drift
                        </text>
                    )}
                    {STOLPER.map((s) => {
                        const x = AAR_X[s.aar];
                        const h = s.antall * SKALA;
                        return (
                            <g key={s.navn}>
                                <motion.rect
                                    x={x - 55}
                                    width={110}
                                    initial={{ y: AKSE_Y, height: 0 }}
                                    animate={{ y: AKSE_Y - h, height: h }}
                                    transition={{ duration: 1.1, ease: 'easeOut' }}
                                    rx={8}
                                    fill="#0369a1"
                                />
                                {!slutt && (
                                    <>
                                        <text
                                            x={x}
                                            y={AKSE_Y - h + 50}
                                            textAnchor="middle"
                                            fontSize={44}
                                            fontWeight={900}
                                            fill="#ffffff"
                                        >
                                            {s.antall}
                                        </text>
                                        <text
                                            x={x}
                                            y={AKSE_Y + 100}
                                            textAnchor="middle"
                                            fontSize={30}
                                            fontWeight={700}
                                            fill="#0369a1"
                                        >
                                            {s.navn}
                                        </text>
                                    </>
                                )}
                            </g>
                        );
                    })}

                    {/* Etter dommen: turbinene står */}
                    <Vis nar={beat >= 2}>
                        <rect
                            x={DOM_X + 8}
                            y={AKSE_Y - 80 * SKALA - 24}
                            width={1500 - DOM_X - 8}
                            height={80 * SKALA + 24}
                            fill="#94a3b8"
                            opacity={0.45}
                        />
                        {!slutt && (
                            <text
                                x={(DOM_X + 1500) / 2}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={800}
                                fill="#1e293b"
                            >
                                <tspan x={(DOM_X + 1500) / 2} y={AKSE_Y - 180}>
                                    alle turbinene står,
                                </tspan>
                                <tspan x={(DOM_X + 1500) / 2} y={AKSE_Y - 140}>
                                    både Roan og Storheia
                                </tspan>
                            </text>
                        )}
                    </Vis>

                    {/* Dommen */}
                    <line
                        x1={DOM_X}
                        y1={AKSE_Y}
                        x2={DOM_X}
                        y2={406}
                        stroke="#b91c1c"
                        strokeWidth={6}
                    />
                    <circle cx={DOM_X} cy={AKSE_Y} r={14} fill="#b91c1c" />
                    {!slutt && (
                        <text
                            x={DOM_X}
                            y={396}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={800}
                            fill="#b91c1c"
                        >
                            Dom, okt. 2021
                        </text>
                    )}

                    {/* Avtalene */}
                    <Vis nar={beat >= 3}>
                        {AVTALE_X.map((x) => (
                            <circle key={x} cx={x} cy={AKSE_Y} r={14} fill="#15803d" />
                        ))}
                    </Vis>
                </motion.g>

                {/* Kortet oppe til høyre bytter med beaten */}
                {beat < 4 && (
                    <motion.g
                        key={beat}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Kort
                            x={1200}
                            y={156}
                            senter
                            kant={KORT[beat].kant}
                            linjer={KORT[beat].linjer}
                        />
                    </motion.g>
                )}
                <Vis nar={slutt}>
                    <Kort
                        x={440}
                        y={400}
                        senter
                        kant="#0369a1"
                        linjer={[
                            { t: 'Klimaet', s: 46, vekt: 900, farge: '#0369a1' },
                            { t: 'strøm uten klimagasser', s: 32 },
                        ]}
                    />
                    <text
                        x={800}
                        y={485}
                        textAnchor="middle"
                        fontSize={52}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        mot
                    </text>
                    <Kort
                        x={1190}
                        y={400}
                        senter
                        kant="#92400e"
                        linjer={[
                            { t: 'Reindriften', s: 46, vekt: 900, farge: '#92400e' },
                            { t: 'en levemåte i hundrevis av år', s: 32 },
                        ]}
                    />
                </Vis>
            </svg>
            <Overskrift tekst={OVERSKRIFT[Math.min(beat, OVERSKRIFT.length - 1)]} />
        </div>
    );
}
