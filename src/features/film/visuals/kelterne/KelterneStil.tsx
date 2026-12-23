import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Kunsten fra La Tène: funnene i jorda, linjene som tegnes, dyret med emalje, og spredningen. */

const GULL = '#d9a441';
const BRONSE = '#8f5a24';

/** Bølgende linjer og krøller på en rund bronseplate, tegnet rundt (0, 0). */
function Plate({ tegn = false }: { tegn?: boolean }) {
    const armer = [0, 120, 240];
    const linje = (d: string, b: number, key: string, forsinkelse: number) =>
        tegn ? (
            <motion.path
                key={key}
                d={d}
                fill="none"
                stroke={GULL}
                strokeWidth={b}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, delay: forsinkelse }}
            />
        ) : (
            <path key={key} d={d} fill="none" stroke={GULL} strokeWidth={b} strokeLinecap="round" />
        );
    return (
        <g>
            <circle r={250} fill={BRONSE} stroke="#5e3a14" strokeWidth={12} />
            <circle r={222} fill="none" stroke={GULL} strokeWidth={7} />
            {armer.map((a, i) => (
                <g key={a} transform={`rotate(${a})`}>
                    {linje(
                        'M0,0 C40,-90 150,-90 150,-10 C150,50 75,55 72,5 C70,-25 108,-30 110,-4',
                        17,
                        `a${a}`,
                        i * 0.25
                    )}
                    {linje('M20,-190 C70,-150 120,-200 165,-120', 11, `b${a}`, 0.6 + i * 0.25)}
                    {linje('M-60,-180 C-30,-120 30,-150 12,-105', 9, `c${a}`, 0.9 + i * 0.25)}
                </g>
            ))}
            <circle r={26} fill={GULL} />
        </g>
    );
}

function Funn() {
    return (
        <>
            <rect x={0} y={250} width={1600} height={650} fill="#7a5a3a" />
            <rect x={0} y={250} width={1600} height={40} fill="#7f9150" />
            <path d="M170,290 L270,760 L1330,760 L1430,290 Z" fill="#a98458" />
            <path d="M270,760 L1330,760 L1345,700 L255,700 Z" fill="#8f6b43" />
            {/* Sverd */}
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <g transform="translate(420 520) rotate(-16)">
                    <path
                        d="M0,-16 L420,-10 L450,0 L420,10 L0,16 Z"
                        fill="#cfd6de"
                        stroke="#4b5563"
                        strokeWidth={5}
                    />
                    <rect
                        x={-20}
                        y={-46}
                        width={24}
                        height={92}
                        rx={10}
                        fill={GULL}
                        stroke="#5e3a14"
                        strokeWidth={5}
                    />
                    <rect x={-110} y={-14} width={92} height={28} rx={10} fill="#5e3a14" />
                    <circle cx={-122} r={22} fill={GULL} stroke="#5e3a14" strokeWidth={5} />
                </g>
            </motion.g>
            {/* Spydspiss */}
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
                <g transform="translate(1000 440) rotate(24)">
                    <path
                        d="M0,-120 Q50,-20 14,60 L14,120 L-14,120 L-14,60 Q-50,-20 0,-120 Z"
                        fill="#aeb6c0"
                        stroke="#4b5563"
                        strokeWidth={5}
                    />
                </g>
            </motion.g>
            {/* Øks */}
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
                <g transform="translate(1160 560) rotate(-12)">
                    <rect x={-12} y={-40} width={24} height={200} rx={8} fill="#6b4423" />
                    <path
                        d="M-20,-50 L60,-80 Q96,-20 60,40 L-20,12 Z"
                        fill="#8c95a0"
                        stroke="#4b5563"
                        strokeWidth={5}
                    />
                </g>
            </motion.g>
            {/* Arkeologen på kanten, med hatt og graveskje. */}
            <g transform="translate(1385 262)">
                <rect x={-26} y={-52} width={22} height={80} fill="#475569" />
                <rect x={6} y={-52} width={22} height={80} fill="#475569" />
                <path d="M-36,-50 Q-38,-138 0,-140 Q40,-138 38,-50 Z" fill="#d97706" />
                <path
                    d="M-26,-118 L-78,-62"
                    stroke="#d97706"
                    strokeWidth={20}
                    strokeLinecap="round"
                />
                <path
                    d="M-78,-62 L-112,-28"
                    stroke="#6b4423"
                    strokeWidth={9}
                    strokeLinecap="round"
                />
                <path
                    d="M-106,-44 L-94,-24 L-142,4 Z"
                    fill="#e5e7eb"
                    stroke="#4b5563"
                    strokeWidth={4}
                />
                <circle cy={-164} r={27} fill="#e0b08a" />
                <circle cx={-12} cy={-164} r={4} fill="#1f2937" />
                <path
                    d="M-46,-176 L46,-176 M-25,-178 Q-22,-206 0,-206 Q24,-206 26,-178 Z"
                    fill="#c9a35c"
                    stroke="#8a6a30"
                    strokeWidth={7}
                    strokeLinecap="round"
                />
            </g>
        </>
    );
}

/** Forenklet hest av noen få svungne streker, med emalje i feltene. */
function Hest() {
    const felt = (d: string, farge: string, i: number) => (
        <motion.path
            key={i}
            d={d}
            fill={farge}
            stroke={GULL}
            strokeWidth={9}
            strokeLinejoin="round"
            initial={{ fillOpacity: 0 }}
            animate={{ fillOpacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 + i * 0.5 }}
        />
    );
    return (
        <g>
            {felt(
                'M-270,-30 C-240,-150 -80,-140 -20,-80 C40,-20 150,-60 170,-170 L230,-110 C250,40 60,100 -60,70 C-180,50 -250,60 -270,-30 Z',
                '#b3261e',
                0
            )}
            {felt(
                'M165,-175 C190,-260 290,-250 370,-170 C330,-130 270,-150 232,-108 Z',
                '#1f5fa8',
                1
            )}
            {felt(
                'M-240,40 C-270,130 -200,170 -230,260 L-190,260 C-150,170 -190,120 -150,58 Z',
                '#1f5fa8',
                2
            )}
            {felt(
                'M90,55 C80,140 150,170 110,260 L150,260 C210,160 150,120 170,20 Z',
                '#1f5fa8',
                3
            )}
            <path
                d="M-265,-40 C-360,-90 -390,30 -330,60 C-290,75 -290,20 -325,22"
                fill="none"
                stroke={GULL}
                strokeWidth={13}
                strokeLinecap="round"
            />
            <path
                d="M150,-190 C120,-260 60,-230 80,-180 C90,-160 115,-170 108,-190"
                fill="none"
                stroke={GULL}
                strokeWidth={11}
                strokeLinecap="round"
            />
            <circle cx={270} cy={-192} r={13} fill="#fffdf7" stroke={GULL} strokeWidth={6} />
        </g>
    );
}

/** Forenklet ansikt av få streker. */
function Ansikt() {
    return (
        <g fill="none" stroke={GULL} strokeWidth={12} strokeLinecap="round">
            <path
                d="M-110,-110 C-130,60 -60,170 0,180 C60,170 130,60 110,-110 C60,-170 -60,-170 -110,-110 Z"
                fill="#8f5a24"
            />
            <path d="M-78,-50 C-60,-85 -25,-80 -12,-45 L-12,45 C-10,62 10,62 12,45 L12,-45 C25,-80 60,-85 78,-50" />
            <path d="M-45,95 C-20,80 20,80 45,95" />
            <ellipse cx={-46} cy={-30} rx={18} ry={12} fill="#1f5fa8" stroke="none" />
            <ellipse cx={46} cy={-30} rx={18} ry={12} fill="#1f5fa8" stroke="none" />
            <path d="M-110,-110 C-170,-150 -190,-60 -150,-50 M110,-110 C170,-150 190,-60 150,-50" />
        </g>
    );
}

export function KelterneStil({ beat }: VisualProps) {
    const lys = beat === 0;
    return (
        <Tegning
            bakgrunn={
                lys
                    ? 'linear-gradient(#cfe3ec, #e9efe0)'
                    : 'radial-gradient(circle at 50% 45%, #46372c, #211812)'
            }
        >
            <Tittel
                tekst={
                    [
                        'Funnet ved La Tène i Sveits',
                        'Linjer som bølger',
                        'Dyr og mennesker i enkle former',
                        'Stilen sprer seg',
                    ][beat]
                }
                farge={lys ? '#3b2716' : '#fdf6e3'}
            />
            <Vis vis={beat === 0}>
                <Funn />
                <SvgKort x={800} y={200} b={620} linjer={['Våpen og redskaper']} farge="#3b2716" />
            </Vis>
            <Vis vis={beat === 1}>
                <g transform="translate(800 500) scale(1.35)">
                    <Plate tegn />
                </g>
            </Vis>
            <Vis vis={beat === 2}>
                <g transform="translate(560 450) scale(1.05)">
                    <Hest />
                </g>
                <Vis vis forsinkelse={0.8}>
                    <g transform="translate(1240 420) scale(1.25)">
                        <Ansikt />
                    </g>
                </Vis>
                <Vis vis forsinkelse={1.4}>
                    <SvgKort
                        x={800}
                        y={820}
                        b={980}
                        linjer={['Emalje: farget glass smeltet på metallet']}
                        farge="#1f5fa8"
                        str={42}
                    />
                </Vis>
            </Vis>
            <Vis vis={beat === 3}>
                <motion.path
                    d="M930,380 Q720,220 480,280"
                    fill="none"
                    stroke={GULL}
                    strokeWidth={10}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4 }}
                />
                <motion.path
                    d="M930,540 Q720,680 480,640"
                    fill="none"
                    stroke={GULL}
                    strokeWidth={10}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4, delay: 0.5 }}
                />
                <path d="M460,287 L506,246 L516,298 Z" fill={GULL} />
                <path d="M460,634 L514,618 L508,672 Z" fill={GULL} />
                <g transform="translate(1130 440) scale(0.86)">
                    <Plate />
                </g>
                <SvgKort
                    x={1130}
                    y={740}
                    b={560}
                    linjer={['Vestlige Mellom-Europa']}
                    farge="#3b2716"
                    str={42}
                />
                <Vis vis forsinkelse={1}>
                    <g transform="translate(330 290) scale(0.46)">
                        <Plate />
                    </g>
                    <SvgKort x={330} y={460} b={260} linjer={['Irland']} farge="#3b2716" str={42} />
                </Vis>
                <Vis vis forsinkelse={1.5}>
                    <g transform="translate(330 640) scale(0.46)">
                        <Plate />
                    </g>
                    <SvgKort
                        x={330}
                        y={810}
                        b={320}
                        linjer={['Pyreneene']}
                        farge="#3b2716"
                        str={42}
                    />
                </Vis>
            </Vis>
        </Tegning>
    );
}
