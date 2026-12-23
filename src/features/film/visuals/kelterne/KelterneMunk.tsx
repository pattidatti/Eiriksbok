import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Bakteppe, type Utsnitt } from '../../stil/Bakteppe';
import { Overskrift } from '../../stil/Plakat';
import { SvgKort, Vis } from './felles';

/** Munkene som skrev ned sagnene, over artikkelbildet: hva som kom med, og hva som falt bort. */

const UTSNITT: Utsnitt[] = [
    { x: 60, y: 45, zoom: 1.1, morke: 0.32 },
    { x: 56, y: 42, zoom: 1.35, morke: 0.5 },
    { x: 62, y: 40, zoom: 1.2, morke: 0.62 },
    { x: 55, y: 45, zoom: 1.3, morke: 0.66 },
];
const OVERSKRIFT = [
    'Munkene skriver ned sagnene',
    'Kong Arthur',
    'To ulike verdener',
    'Hva falt bort?',
];

type Motiv = 'helt' | 'konge' | 'and' | 'ukjent' | 'kors' | 'eik';

/** Et blad med et enkelt motiv, tegnet rundt (0, 0). */
function Blad({ motiv, tekst, blek }: { motiv: Motiv; tekst?: string; blek?: boolean }) {
    return (
        <g>
            <rect
                x={-100}
                y={-135}
                width={200}
                height={270}
                rx={8}
                fill={blek ? '#d9cfb8' : '#fbf3dc'}
                stroke="#8a5a2b"
                strokeWidth={6}
            />
            {motiv === 'helt' && (
                <g transform="translate(0 -30)">
                    <path
                        d="M0,-80 L12,-60 L12,30 L-12,30 L-12,-60 Z"
                        fill="#94a3b8"
                        stroke="#334155"
                        strokeWidth={4}
                    />
                    <rect x={-38} y={30} width={76} height={13} rx={5} fill="#b45309" />
                    <rect x={-8} y={43} width={16} height={34} rx={4} fill="#6b4423" />
                </g>
            )}
            {motiv === 'konge' && (
                <path
                    d="M-58,32 L-66,-50 L-30,-14 L0,-70 L30,-14 L66,-50 L58,32 Z"
                    fill="#e8b54a"
                    stroke="#92400e"
                    strokeWidth={5}
                    strokeLinejoin="round"
                />
            )}
            {motiv === 'and' && (
                <g fill="none" stroke="#3b7594" strokeLinecap="round" transform="translate(0 -25)">
                    <circle r={58} fill="#cfe5ef" stroke="none" />
                    <path d="M-44,18 C-20,-10 10,44 44,8" strokeWidth={9} />
                    <path d="M-40,-10 C-14,-38 16,16 42,-20" strokeWidth={9} />
                    <path d="M-20,-38 C-4,-52 12,-24 26,-42" strokeWidth={8} />
                </g>
            )}
            {motiv === 'kors' && (
                <path
                    d="M0,-85 L0,75 M-46,-32 L46,-32"
                    stroke="#6b4423"
                    strokeWidth={20}
                    strokeLinecap="round"
                />
            )}
            {motiv === 'eik' && (
                <>
                    <path d="M-12,75 L-8,0 L8,0 L12,75 Z" fill="#6b4423" />
                    {[
                        [-34, -14],
                        [34, -14],
                        [0, -50],
                        [-20, -36],
                        [22, -38],
                    ].map(([x, y]) => (
                        <circle key={`${x}${y}`} cx={x} cy={y} r={32} fill="#5d8042" />
                    ))}
                </>
            )}
            {motiv === 'ukjent' && (
                <text y={36} textAnchor="middle" fontSize={150} fontWeight={900} fill="#8a5a2b">
                    ?
                </text>
            )}
            {tekst && (
                <text y={108} textAnchor="middle" fontSize={38} fontWeight={800} fill="#3b2716">
                    {tekst}
                </text>
            )}
        </g>
    );
}

const Sted = ({
    x,
    y,
    rot = 0,
    s = 1,
    children,
}: {
    x: number;
    y: number;
    rot?: number;
    s?: number;
    children: React.ReactNode;
}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{children}</g>;

export function KelterneMunk({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Bakteppe
                bilde="/images/jordbruk-og-sivilisasjoner/kelterne-03.webp"
                utsnitt={UTSNITT[beat]}
            />
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <Vis vis={beat === 0}>
                    {(
                        [
                            ['helt', 'Helter', 160],
                            ['konge', 'Konger', 390],
                            ['and', 'Ånder', 620],
                        ] as [Motiv, string, number][]
                    ).map(([m, t, x], i) => (
                        <Vis key={m} vis forsinkelse={0.5 + i * 0.6}>
                            <Sted x={x} y={690}>
                                <Blad motiv={m} tekst={t} />
                            </Sted>
                        </Vis>
                    ))}
                </Vis>
                <Vis vis={beat === 1}>
                    <Sted x={360} y={510} s={1.9}>
                        <Blad motiv="konge" tekst="Arthur" />
                    </Sted>
                    <Vis vis forsinkelse={0.7}>
                        <SvgKort
                            x={1080}
                            y={760}
                            b={760}
                            linjer={['Skrevet ned av munker']}
                            farge="#92400e"
                            str={44}
                        />
                    </Vis>
                </Vis>
                <Vis vis={beat === 2}>
                    <Sted x={430} y={600} s={1.3}>
                        <Blad motiv="kors" />
                    </Sted>
                    <SvgKort
                        x={430}
                        y={270}
                        b={600}
                        linjer={['Munkene', 'var kristne']}
                        farge="#6b4423"
                        str={56}
                    />
                    <Vis vis forsinkelse={0.9}>
                        <SvgKort
                            x={1170}
                            y={270}
                            b={600}
                            linjer={['Fortellingene', 'fra en annen tro']}
                            farge="#2f6f5e"
                            str={52}
                        />
                        <motion.path
                            d="M560,590 L1040,590"
                            stroke="#facc15"
                            strokeWidth={14}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.8, delay: 1 }}
                        />
                        <SvgKort
                            x={800}
                            y={590}
                            b={330}
                            linjer={['Flere hundre', 'år imellom']}
                            farge="#475569"
                            str={42}
                        />
                        <Sted x={1170} y={600} s={1.3}>
                            <Blad motiv="eik" />
                        </Sted>
                    </Vis>
                </Vis>
                <Vis vis={beat === 3}>
                    <SvgKort
                        x={400}
                        y={215}
                        b={360}
                        linjer={['Kom med']}
                        farge="#2f6f5e"
                        str={48}
                    />
                    <SvgKort
                        x={1180}
                        y={215}
                        b={360}
                        linjer={['Falt bort']}
                        farge="#b91c1c"
                        str={48}
                    />
                    <Sted x={280} y={470} rot={-4}>
                        <Blad motiv="helt" />
                    </Sted>
                    <Sted x={520} y={480} rot={3}>
                        <Blad motiv="konge" />
                    </Sted>
                    <Sted x={400} y={690} rot={-1}>
                        <Blad motiv="and" />
                    </Sted>
                    {(
                        [
                            [990, 470, -9],
                            [1220, 440, 5],
                            [1430, 530, 14],
                            [1110, 710, 8],
                            [1330, 730, -6],
                        ] as [number, number, number][]
                    ).map(([x, y, r], i) => (
                        <Vis key={i} vis forsinkelse={0.4 + i * 0.25}>
                            <Sted x={x} y={y} rot={r} s={0.88}>
                                <Blad motiv="ukjent" blek />
                            </Sted>
                        </Vis>
                    ))}
                </Vis>
            </svg>
            <Overskrift tekst={OVERSKRIFT[beat]} />
        </div>
    );
}
