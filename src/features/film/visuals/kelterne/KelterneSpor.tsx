import type { ReactNode } from 'react';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Oppsummeringen: sporene kelterne selv la igjen, og det andre skrev om dem. */

const SPOR: { navn: string; bilde: ReactNode }[] = [
    {
        navn: 'Gravfelt',
        bilde: (
            <>
                <path d="M-115,65 Q0,-125 115,65 Z" fill="#7f9150" />
                <path d="M-24,65 L-24,12 L24,12 L24,65 Z" fill="#3b2716" />
            </>
        ),
    },
    {
        navn: 'Sølvkjeler',
        bilde: (
            <>
                <path
                    d="M-88,-45 L88,-45 Q92,70 0,72 Q-92,70 -88,-45 Z"
                    fill="#9aa1ab"
                    stroke="#4b5563"
                    strokeWidth={6}
                />
                <path
                    d="M-96,-45 L96,-45"
                    stroke="#e5e7eb"
                    strokeWidth={16}
                    strokeLinecap="round"
                />
                {[-52, 0, 52].map((x) => (
                    <circle key={x} cx={x} cy={-2} r={15} fill="#e5e7eb" />
                ))}
            </>
        ),
    },
    {
        navn: 'Halsringer',
        bilde: (
            <>
                <path
                    d="M-26,66 A72,72 0 1 1 26,66"
                    fill="none"
                    stroke="#8a5a14"
                    strokeWidth={26}
                />
                <path
                    d="M-26,66 A72,72 0 1 1 26,66"
                    fill="none"
                    stroke="#e8b54a"
                    strokeWidth={16}
                    strokeDasharray="12 5"
                />
                <circle cx={-28} cy={66} r={20} fill="#e8b54a" stroke="#8a5a14" strokeWidth={5} />
                <circle cx={28} cy={66} r={20} fill="#e8b54a" stroke="#8a5a14" strokeWidth={5} />
            </>
        ),
    },
    {
        navn: 'Murrester',
        bilde: (
            <>
                {[0, 1, 2].map((r) =>
                    [0, 1, 2, 3].map((k) =>
                        r === 2 && k > 1 ? null : (
                            <rect
                                key={`${r}${k}`}
                                x={-108 + k * 54 + (r % 2) * 6}
                                y={24 - r * 44}
                                width={r === 1 ? 30 : 49}
                                height={39}
                                rx={5}
                                fill={r === 1 ? '#8a5a2b' : '#a8a090'}
                            />
                        )
                    )
                )}
            </>
        ),
    },
    {
        navn: 'Ord',
        bilde: (
            <text y={28} textAnchor="middle" fontSize={78} fontWeight={900} fill="#b45309">
                jern
            </text>
        ),
    },
];

export function KelterneSpor({ beat }: VisualProps) {
    return (
        <Tegning bakgrunn="linear-gradient(#f6ecd6, #e4cfa3)">
            <Tittel tekst={beat === 0 ? 'Sporene kelterne la igjen' : 'Resten skrev andre'} />
            <g opacity={beat === 0 ? 1 : 0.8}>
                {SPOR.map((s, i) => {
                    const x = 180 + i * 310;
                    const y = beat === 0 ? 440 : 300;
                    return (
                        <Vis key={s.navn} vis forsinkelse={0.2 + i * 0.6}>
                            <g
                                style={{
                                    transform: `translate(${x}px, ${y}px)`,
                                    transition: 'transform 1s',
                                }}
                            >
                                <rect
                                    x={-140}
                                    y={-130}
                                    width={280}
                                    height={330}
                                    rx={20}
                                    fill="#fffdf7"
                                    stroke="#8a5a2b"
                                    strokeWidth={5}
                                />
                                <g transform="translate(0 -5)">{s.bilde}</g>
                                <text
                                    y={160}
                                    textAnchor="middle"
                                    fontSize={42}
                                    fontWeight={800}
                                    fill="#3b2716"
                                >
                                    {s.navn}
                                </text>
                            </g>
                        </Vis>
                    );
                })}
            </g>
            <Vis vis={beat === 1} forsinkelse={0.6}>
                <SvgKort
                    x={460}
                    y={700}
                    b={680}
                    linjer={['Fienden', 'skrev om dem de kriget mot']}
                    farge="#b91c1c"
                    str={46}
                />
            </Vis>
            <Vis vis={beat === 1} forsinkelse={1.4}>
                <SvgKort
                    x={1170}
                    y={700}
                    b={640}
                    linjer={['Munkene', 'mange hundre år for sent']}
                    farge="#6b4423"
                    str={46}
                />
            </Vis>
        </Tegning>
    );
}
