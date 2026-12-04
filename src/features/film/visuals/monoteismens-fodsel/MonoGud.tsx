import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, H, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Gudsbildet i de eldste tekstene, slik Stavrakopoulou leser dem.
 * - `kropp`: en skikkelse med kropp. Den går i hagen, spiser og snakker, snur ryggen til og
 *   sitter til slutt på en høy trone der kappekanten fyller tempelet.
 * - `usynlig`: skikkelsen blekner til et lys uten form, og de to bildene settes side om side.
 */

type Modus = 'kropp' | 'usynlig';

const OVERSKRIFT: Record<Modus, string[]> = {
    kropp: [
        'En forsker leser de eldste tekstene bokstavelig',
        'I de eldste tekstene: Gud har en kropp',
        'Han spiser og snakker',
        'Moses får se ryggen hans',
        'Jesaja: Gud på en høy trone',
    ],
    usynlig: [
        'Stavrakopoulou: Gud med kropp var den første',
        'Senere, mener hun: Gud som usynlig kraft',
        'Hvis hun har rett: gudsbildet har en historie',
    ],
};

const KAPPE = '#7c3aed';
const HUD = '#c08a5c';

/** Skikkelsen: hode, kappe og armer. `rygg` viser den bakfra (uten ansikt). */
function Skikkelse({
    x,
    y,
    s = 1,
    rygg = false,
    sitter = false,
}: {
    x: number;
    y: number;
    s?: number;
    rygg?: boolean;
    sitter?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            {/* kappe */}
            <path
                d={
                    sitter
                        ? 'M -90 0 L -70 -170 Q 0 -230 70 -170 L 90 0 Z'
                        : 'M -80 0 L -55 -200 Q 0 -240 55 -200 L 80 0 Z'
                }
                fill={KAPPE}
            />
            {/* armer */}
            <path
                d={sitter ? 'M -62 -170 L -110 -90' : 'M -52 -190 L -95 -90'}
                stroke={KAPPE}
                strokeWidth={30}
                strokeLinecap="round"
            />
            <path
                d={sitter ? 'M 62 -170 L 110 -90' : 'M 52 -190 L 95 -90'}
                stroke={KAPPE}
                strokeWidth={30}
                strokeLinecap="round"
            />
            <circle cx={sitter ? -110 : -95} cy={-86} r={16} fill={HUD} />
            <circle cx={sitter ? 110 : 95} cy={-86} r={16} fill={HUD} />
            {/* hode */}
            <circle cx={0} cy={sitter ? -255 : -268} r={44} fill={rygg ? '#4c1d95' : HUD} />
            {!rygg && (
                <>
                    <circle cx={-15} cy={sitter ? -262 : -275} r={5} fill={FARGE.blekk} />
                    <circle cx={15} cy={sitter ? -262 : -275} r={5} fill={FARGE.blekk} />
                </>
            )}
            {rygg && (
                <path
                    d="M -38 -250 Q 0 -230 38 -250"
                    stroke="#2e1065"
                    strokeWidth={8}
                    fill="none"
                    opacity={0.6}
                />
            )}
        </g>
    );
}

/** Et lite bilde i en ramme med tekst under. */
function Rute({
    x,
    y,
    tittel,
    children,
}: {
    x: number;
    y: number;
    tittel: string;
    children: ReactNode;
}) {
    return (
        <g>
            <rect x={x} y={y} width={360} height={250} rx={24} fill="#ffffff" opacity={0.96} />
            {children}
            <Tekst x={x + 180} y={y + 232} storrelse={30}>
                {tittel}
            </Tekst>
        </g>
    );
}

function Kropp({ beat }: { beat: number }) {
    const trone = beat >= 4;
    return (
        <>
            {/* Tempelet bak: fylles av kappekanten på trone-beaten */}
            <Vis synlig={trone}>
                <rect x={300} y={210} width={1000} height={640} rx={10} fill="#e7dcc7" stroke="#a8916a" strokeWidth={8} />
                {[0, 1, 2, 3, 4].map((i) => (
                    <rect key={i} x={340 + i * 230} y={250} width={40} height={560} fill="#d6c6a6" />
                ))}
                {/* Kappekanten bølger utover hele gulvet */}
                <motion.path
                    d="M 800 640 C 600 700 420 760 310 845 L 1290 845 C 1180 760 1000 700 800 640 Z"
                    fill={KAPPE}
                    opacity={0.85}
                    initial={{ scaleX: 0.2, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 0.85 }}
                    style={{ transformOrigin: '800px 845px' }}
                    transition={{ duration: 2.2 }}
                />
                {/* tronen */}
                <rect x={690} y={330} width={220} height={320} rx={16} fill="#b45309" />
                <rect x={660} y={600} width={280} height={60} rx={12} fill="#92400e" />
            </Vis>

            {/* Skikkelsen: står i midten, sitter på tronen til slutt */}
            {beat <= 3 && (
                <motion.g
                    initial={false}
                    animate={{ x: beat === 0 ? 0 : beat >= 2 ? -300 : 0 }}
                    transition={{ duration: 1 }}
                >
                    <Skikkelse x={800} y={820} s={beat === 0 ? 1.15 : 1.25} rygg={beat === 3} />
                </motion.g>
            )}
            {trone && <Skikkelse x={800} y={620} s={1.1} sitter />}

            {/* Beat 1: hagen */}
            <Vis synlig={beat === 1}>
                {[
                    [260, 700],
                    [1300, 660],
                    [1420, 760],
                    [170, 800],
                ].map(([x, y], i) => (
                    <g key={i}>
                        <rect x={x - 12} y={y - 30} width={24} height={110} fill="#7c5a36" />
                        <circle cx={x} cy={y - 60} r={70} fill="#15803d" />
                    </g>
                ))}
                {[0, 1, 2, 3].map((i) => (
                    <ellipse key={i} cx={560 + i * 70} cy={860 - (i % 2) * 18} rx={16} ry={10} fill="#78716c" />
                ))}
            </Vis>

            {/* Beat 2: to ruter, Abraham og Moses */}
            <Vis synlig={beat === 2}>
                <Rute x={900} y={150} tittel="Spiser med Abraham">
                    <rect x={1010} y={240} width={140} height={20} rx={6} fill="#92400e" />
                    <circle cx={1050} cy={225} r={14} fill="#ca8a04" />
                    <circle cx={1100} cy={225} r={14} fill="#65a30d" />
                    <rect x={1076} y={180} width={10} height={60} fill="#7c5a36" />
                    <circle cx={1081} cy={175} r={40} fill="#15803d" opacity={0.85} />
                </Rute>
                <Rute x={900} y={470} tittel="Snakker med Moses">
                    <circle cx={1020} cy={560} r={30} fill={HUD} />
                    <circle cx={1140} cy={560} r={30} fill={HUD} />
                    <path d="M 1060 530 Q 1080 510 1100 530" stroke={FARGE.blekk} strokeWidth={5} fill="none" />
                    <Tekst x={1080} y={660} storrelse={26} farge={FARGE.gra}>
                        ansikt til ansikt
                    </Tekst>
                </Rute>
            </Vis>
        </>
    );
}

function Usynlig({ beat }: { beat: number }) {
    return (
        <>
            <defs>
                <radialGradient id="mono-lys">
                    <stop offset="0" stopColor="#fffbeb" stopOpacity={1} />
                    <stop offset="0.5" stopColor="#fde68a" stopOpacity={0.6} />
                    <stop offset="1" stopColor="#fde68a" stopOpacity={0} />
                </radialGradient>
            </defs>
            {/* Venstre: skikkelsen med kropp */}
            <motion.g
                initial={false}
                animate={{ x: beat >= 2 ? -380 : 0, opacity: beat === 1 ? 0.15 : 1 }}
                transition={{ duration: 1.2 }}
            >
                <Skikkelse x={800} y={800} s={beat >= 2 ? 0.95 : 1.2} />
            </motion.g>
            {/* Lyset uten form */}
            <Vis synlig={beat >= 1}>
                <motion.circle
                    cx={beat >= 2 ? 1180 : 800}
                    cy={beat >= 2 ? 560 : 480}
                    r={beat >= 2 ? 200 : 280}
                    fill="url(#mono-lys)"
                    initial={false}
                />
            </Vis>
            <Vis synlig={beat >= 2}>
                <path
                    d="M 610 560 L 900 560"
                    stroke={FARGE.blekk}
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <path d="M 900 530 L 950 560 L 900 590 Z" fill={FARGE.blekk} />
                <Tekst x={420} y={870} storrelse={34}>
                    De eldste tekstene
                </Tekst>
                <Tekst x={1180} y={870} storrelse={34}>
                    Senere
                </Tekst>
            </Vis>
        </>
    );
}

export function MonoGud({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'kropp';
    const tekster = OVERSKRIFT[modus];
    return (
        <Flate bakgrunn="#f4ead8">
            <svg width={1000} height={562} viewBox={`0 0 ${B} ${H}`} className="absolute inset-0">
                {modus === 'kropp' ? <Kropp beat={beat} /> : <Usynlig beat={beat} />}
            </svg>
            {modus === 'kropp' && (
                <>
                    <Kort synlig={beat === 0} venstre={620} topp={150} bredde={340} farge={FARGE.blaa}>
                        Francesca Stavrakopoulou: boka «God: An Anatomy» (2021)
                    </Kort>
                    <Kort synlig={beat === 1} venstre={620} topp={130} bredde={340} farge={FARGE.gronn}>
                        Går i Edens hage i kveldsbrisen
                    </Kort>
                    <Kort synlig={beat === 3} venstre={600} topp={160} bredde={360} farge={KAPPE}>
                        Ryggen, ikke ansiktet: det ville vært for sterkt
                    </Kort>
                    <Kort synlig={beat >= 4} venstre={620} topp={100} bredde={340} farge={KAPPE}>
                        Kanten av kappa fyller hele tempelet
                    </Kort>
                </>
            )}
            {modus === 'usynlig' && (
                <>
                    <Kort synlig={beat === 0} venstre={600} topp={180} bredde={360} farge={KAPPE}>
                        Gud med kropp: den opprinnelige, mener Stavrakopoulou
                    </Kort>
                    <Kort synlig={beat === 1} venstre={620} topp={120} bredde={340} farge={FARGE.gull}>
                        Stavrakopoulou: usynlig kraft uten kropp kom senere, formet blant annet av gresk filosofi
                    </Kort>
                </>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
