import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';

/**
 * Et skrivebord sett ovenfra, der spørsmålet om samenes rettigheter lander: avisene, brevene fra
 * utlandet, spørsmålet, utvalget og svaret i 1984. Arkene legger seg oppå hverandre.
 */

const SKRIFT = 'Georgia, "Times New Roman", serif';

const OVERSKRIFT = [
    'Bildene går verden rundt',
    'Spørsmål fra utlandet',
    'Spørsmålet staten hadde unngått',
    'Et utvalg skal finne svaret',
    '1984: svaret',
];

function Ark({
    x,
    y,
    drei,
    fra,
    forsinkelse = 0,
    demp = false,
    children,
}: {
    x: number;
    y: number;
    drei: number;
    fra: [number, number];
    forsinkelse?: number;
    demp?: boolean;
    children: React.ReactNode;
}) {
    return (
        <motion.g
            initial={{ x: x + fra[0], y: y + fra[1], opacity: 0 }}
            animate={{ x, y, opacity: demp ? 0.4 : 1 }}
            transition={{ duration: 0.9, delay: forsinkelse, ease: [0.2, 0.8, 0.2, 1] }}
        >
            <g transform={`rotate(${drei})`}>{children}</g>
        </motion.g>
    );
}

/** En avisside med et bilde av teltet foran Stortinget. Teksten er bare streker. */
function Avis({ utsnitt }: { utsnitt: string }) {
    return (
        <>
            <rect x={-168} y={-222} width={350} height={458} fill="#000000" opacity={0.22} />
            <rect x={-175} y={-230} width={350} height={460} fill="#f3eddd" />
            <rect x={-150} y={-208} width={300} height={34} fill="#2b2b2b" />
            <svg
                x={-150}
                y={-158}
                width={300}
                height={190}
                viewBox={utsnitt}
                preserveAspectRatio="xMidYMid slice"
            >
                <image
                    href="/images/norge-i-moderne-tid/samiske-rettigheter-01.webp"
                    width={1376}
                    height={768}
                    style={{ filter: 'grayscale(1) contrast(1.15)' }}
                />
            </svg>
            {[0, 1, 2].map((k) => (
                <g key={k}>
                    {Array.from({ length: 9 }, (_, i) => (
                        <rect
                            key={i}
                            x={-150 + k * 103}
                            y={52 + i * 18}
                            width={i === 8 ? 55 : 92}
                            height={7}
                            fill="#9b9484"
                        />
                    ))}
                </g>
            ))}
        </>
    );
}

/** Et brev i en utenlandsk konvolutt med et spørsmålstegn. */
function Brev() {
    return (
        <>
            <rect x={-148} y={-88} width={310} height={192} fill="#000000" opacity={0.22} />
            <rect x={-155} y={-96} width={310} height={192} fill="#ffffff" />
            <g>
                {Array.from({ length: 10 }, (_, i) => (
                    <g key={i}>
                        <rect
                            x={-155 + i * 31}
                            y={-96}
                            width={16}
                            height={10}
                            fill={i % 2 ? '#2450a4' : '#c62828'}
                        />
                        <rect
                            x={-155 + i * 31}
                            y={86}
                            width={16}
                            height={10}
                            fill={i % 2 ? '#c62828' : '#2450a4'}
                        />
                    </g>
                ))}
            </g>
            <rect
                x={90}
                y={-72}
                width={46}
                height={56}
                fill="#d8a531"
                stroke="#a87b16"
                strokeWidth={3}
            />
            <text
                x={-20}
                y={52}
                fontSize={140}
                fontWeight={900}
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
                textAnchor="middle"
                fill="#1e293b"
                fontFamily={SKRIFT}
            >
                ?
            </text>
        </>
    );
}

export function SamerettSvar({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#6b472c' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <radialGradient id="samerett-lampe" cx="50%" cy="48%" r="70%">
                        <stop offset="0" stopColor="#ffe0a3" stopOpacity={0.5} />
                        <stop offset="0.6" stopColor="#c98a4b" stopOpacity={0.12} />
                        <stop offset="1" stopColor="#1c0f07" stopOpacity={0.6} />
                    </radialGradient>
                </defs>
                {Array.from({ length: 7 }, (_, i) => (
                    <g key={i}>
                        <rect
                            x={0}
                            y={i * 130}
                            width={1600}
                            height={128}
                            fill={i % 2 ? '#7a5233' : '#83593a'}
                        />
                        <path
                            d={`M 0 ${i * 130 + 50} C 400 ${i * 130 + 20} 900 ${i * 130 + 90} 1600 ${i * 130 + 55}`}
                            stroke="#694427"
                            strokeWidth={3}
                            fill="none"
                            opacity={0.6}
                        />
                    </g>
                ))}
                <rect width={1600} height={900} fill="url(#samerett-lampe)" />

                <Ark x={330} y={490} drei={-9} fra={[-500, 200]} demp={beat >= 2}>
                    <Avis utsnitt="0 0 1376 768" />
                </Ark>
                <Ark x={800} y={510} drei={3} fra={[0, 600]} forsinkelse={0.4} demp={beat >= 2}>
                    <Avis utsnitt="180 20 640 405" />
                </Ark>
                <Ark x={1270} y={480} drei={11} fra={[500, 200]} forsinkelse={0.8} demp={beat >= 2}>
                    <Avis utsnitt="720 230 640 405" />
                </Ark>

                {beat === 1 && (
                    <>
                        <Ark x={250} y={620} drei={-14} fra={[-600, 0]}>
                            <Brev />
                        </Ark>
                        <Ark x={640} y={690} drei={6} fra={[0, 500]} forsinkelse={0.35}>
                            <Brev />
                        </Ark>
                        <Ark x={1040} y={650} drei={-5} fra={[0, 500]} forsinkelse={0.7}>
                            <Brev />
                        </Ark>
                        <Ark x={1370} y={690} drei={12} fra={[600, 0]} forsinkelse={1.05}>
                            <Brev />
                        </Ark>
                    </>
                )}

                {beat === 2 && (
                    <Ark x={800} y={500} drei={-1.5} fra={[0, -700]}>
                        <rect
                            x={-470}
                            y={-230}
                            width={960}
                            height={490}
                            fill="#000000"
                            opacity={0.25}
                        />
                        <rect x={-480} y={-240} width={960} height={490} fill="#fffdf6" />
                        {['Har samene egne', 'rettigheter i Norge?'].map((l, i) => (
                            <text
                                key={l}
                                x={0}
                                y={-20 + i * 104}
                                fontSize={88}
                                fontWeight={700}
                                textAnchor="middle"
                                fill="#7f1d1d"
                                fontFamily={SKRIFT}
                            >
                                {l}
                            </text>
                        ))}
                    </Ark>
                )}

                {beat === 3 && (
                    <Ark x={800} y={500} drei={1} fra={[0, 700]}>
                        <rect
                            x={-430}
                            y={-275}
                            width={880}
                            height={590}
                            rx={10}
                            fill="#000000"
                            opacity={0.25}
                        />
                        <path
                            d="M -440 -240 L -440 300 L 440 300 L 440 -240 L 60 -240 L 20 -290 L -400 -290 Z"
                            fill="#d9b56d"
                            stroke="#a9843d"
                            strokeWidth={4}
                        />
                        <rect
                            x={-350}
                            y={-150}
                            width={700}
                            height={300}
                            fill="#fffdf6"
                            stroke="#a9843d"
                            strokeWidth={3}
                        />
                        <text
                            x={0}
                            y={-40}
                            fontSize={66}
                            fontWeight={700}
                            textAnchor="middle"
                            fill="#1e293b"
                            fontFamily={SKRIFT}
                        >
                            Samerettsutvalget
                        </text>
                        <text
                            x={0}
                            y={34}
                            fontSize={44}
                            textAnchor="middle"
                            fill="#334155"
                            fontFamily={SKRIFT}
                        >
                            satt ned 10. oktober 1980
                        </text>
                        <text
                            x={0}
                            y={108}
                            fontSize={44}
                            textAnchor="middle"
                            fill="#334155"
                            fontFamily={SKRIFT}
                        >
                            midt i konflikten
                        </text>
                    </Ark>
                )}

                {beat >= 4 && (
                    <Ark x={800} y={510} drei={0} fra={[0, 500]}>
                        <rect
                            x={-650}
                            y={-290}
                            width={1310}
                            height={630}
                            fill="#000000"
                            opacity={0.25}
                        />
                        <rect x={-660} y={-300} width={660} height={630} fill="#fffdf6" />
                        <rect x={0} y={-300} width={660} height={630} fill="#fbf6e9" />
                        <rect
                            x={-14}
                            y={-300}
                            width={28}
                            height={630}
                            fill="#d9cfb8"
                            opacity={0.7}
                        />
                        <text
                            x={-330}
                            y={-190}
                            fontSize={46}
                            fontWeight={700}
                            textAnchor="middle"
                            fill="#334155"
                            fontFamily={SKRIFT}
                        >
                            Svaret fra utvalget
                        </text>
                        <motion.text
                            x={-330}
                            y={130}
                            fontSize={290}
                            fontWeight={900}
                            textAnchor="middle"
                            fill="#0f766e"
                            fontFamily={SKRIFT}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                        >
                            Ja
                        </motion.text>
                        {[
                            ['Samene er et eget', 'folk med egne', 'rettigheter'],
                            ['Staten har plikter', 'overfor dem'],
                        ].map((l, i) => (
                            <motion.g
                                key={i}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.4 + i * 0.9 }}
                            >
                                <rect
                                    x={62}
                                    y={-222 + i * 290}
                                    width={12}
                                    height={i ? 140 : 206}
                                    fill="#0f766e"
                                />
                                {l.map((t, j) => (
                                    <text
                                        key={t}
                                        x={100}
                                        y={-170 + i * 290 + j * 66}
                                        fontSize={52}
                                        fontWeight={700}
                                        fill="#1e293b"
                                        fontFamily={SKRIFT}
                                    >
                                        {t}
                                    </text>
                                ))}
                            </motion.g>
                        ))}
                    </Ark>
                )}
                {beat === 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.6, duration: 0.6 }}
                    >
                        <rect
                            x={250}
                            y={176}
                            width={1100}
                            height={108}
                            rx={18}
                            fill="#fffdf6"
                            stroke="#c62828"
                            strokeWidth={5}
                        />
                        <text
                            x={800}
                            y={247}
                            fontSize={50}
                            fontWeight={700}
                            textAnchor="middle"
                            fill="#7f1d1d"
                            fontFamily={SKRIFT}
                        >
                            Hvordan behandler dere urfolket deres?
                        </text>
                    </motion.g>
                )}
                {beat <= 1 && (
                    <text
                        x={800}
                        y={868}
                        fontSize={34}
                        fontWeight={600}
                        textAnchor="middle"
                        fill="#fdf6e3"
                        fontFamily="Inter, sans-serif"
                    >
                        Avisene er en illustrasjon
                    </text>
                )}
            </svg>
            <Overskrift tekst={OVERSKRIFT[Math.min(beat, 4)]} />
        </div>
    );
}
