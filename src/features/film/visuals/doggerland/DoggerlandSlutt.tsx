import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Tegning } from './felles';
import { tilfeldig } from './felles3d';

/**
 * Avslutningen: vannet som kryper inn over sletta, den brå bølgen ved siden av den langsomme
 * endringen, og til slutt lupa over lagene i borekjernen.
 */

const LAG = ['#7d98a3', '#5f6b34', '#d9b36c', '#4a3524'];

function Stor({
    y,
    tekst,
    farge,
    forsinkelse = 0,
    x = 800,
    str = 76,
}: {
    y: number;
    tekst: string;
    farge: string;
    forsinkelse?: number;
    x?: number;
    str?: number;
}) {
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={str}
            fontWeight={800}
            fill={farge}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: forsinkelse }}
        >
            {tekst}
        </motion.text>
    );
}

function Tre({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-6} y={-60} width={12} height={62} fill="#5d4026" />
            <path d="M -36 -42 L 0 -140 L 36 -42 Z" fill="#3f6b45" />
        </g>
    );
}

/** Slak bakke fra (0, 820) til (1600, 560). */
const bakke = (x: number) => 820 - x * 0.1625;

function Sletta() {
    return (
        <Tegning bakgrunn="linear-gradient(#f3c98b, #fbeacb 65%)">
            <path d="M 0 820 L 1600 560 V 900 H 0 Z" fill="#7fa650" />
            <path d="M 0 846 L 1600 586 V 900 H 0 Z" fill="#a5814f" />
            {[420, 640, 860, 1080, 1290, 1460].map((x) => (
                <Tre key={x} x={x} y={bakke(x)} />
            ))}
            {/* Ett trinn om gangen: havet stiger rolig, og kanten kryper innover */}
            <motion.rect
                x={0}
                width={1600}
                fill="#2f7f9b"
                opacity={0.78}
                clipPath="url(#dogger-over-bakken)"
                initial={{ y: 800, height: 100 }}
                animate={{ y: 640, height: 260 }}
                transition={{ duration: 6, ease: 'linear' }}
            />
            <defs>
                <clipPath id="dogger-over-bakken">
                    <path d="M 0 0 H 1600 V 560 L 0 820 Z" />
                </clipPath>
            </defs>
            <Stor y={190} tekst="Ikke på én dag." farge="#3b2716" />
            <Stor
                y={300}
                tekst="Millimeter for millimeter."
                farge="#12526b"
                forsinkelse={1.2}
                str={92}
            />
        </Tegning>
    );
}

function ToHistorier() {
    return (
        <Tegning bakgrunn="#f3ead7">
            <defs>
                <clipPath id="dogger-venstre">
                    <rect x={40} y={250} width={740} height={610} rx={24} />
                </clipPath>
                <clipPath id="dogger-hoyre">
                    <rect x={820} y={250} width={740} height={610} rx={24} />
                </clipPath>
            </defs>
            <g clipPath="url(#dogger-venstre)">
                <rect x={40} y={250} width={740} height={610} fill="#d8c7a6" />
                <path d="M 300 760 Q 560 710 780 730 V 860 H 300 Z" fill="#7fa650" />
                <Tre x={620} y={728} />
                <Tre x={710} y={728} />
                <motion.path
                    d="M -100 860 V 480 C 120 470 220 400 330 350 C 440 310 530 360 520 450 C 490 400 430 410 425 480 C 420 600 450 760 500 860 Z"
                    fill="#2f7f9b"
                    stroke="#fffdf7"
                    strokeWidth={10}
                    strokeLinejoin="round"
                    initial={{ x: -260 }}
                    animate={{ x: 0 }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                />
            </g>
            <g clipPath="url(#dogger-hoyre)">
                <rect x={820} y={250} width={740} height={610} fill="#cfe3e6" />
                <path d="M 820 790 L 1560 660 V 860 H 820 Z" fill="#7fa650" />
                <Tre x={1250} y={716} />
                <Tre x={1350} y={698} />
                <Tre x={1460} y={679} />
                <motion.path
                    fill="#2f7f9b"
                    opacity={0.85}
                    initial={{ d: 'M 820 775 L 905 775 L 820 790 Z' }}
                    animate={{ d: 'M 820 720 L 1218 720 L 820 790 Z' }}
                    transition={{ duration: 6, ease: 'linear' }}
                />
            </g>
            <Stor x={410} y={130} str={56} tekst="Brå katastrofe" farge="#7c2d12" />
            <Stor x={410} y={200} str={46} tekst="lett å fortelle om" farge="#3b2716" />
            <Stor
                x={1190}
                y={130}
                str={56}
                tekst="Langsom endring"
                farge="#12526b"
                forsinkelse={0.8}
            />
            <Stor
                x={1190}
                y={200}
                str={46}
                tekst="vanskeligere å fortelle om"
                farge="#3b2716"
                forsinkelse={0.8}
            />
        </Tegning>
    );
}

function Lupa() {
    return (
        <Tegning bakgrunn="linear-gradient(#24303f, #151c26)">
            {/* Borekjernen ligger på siden, eldst til venstre */}
            {[...LAG].reverse().map((f, i) => (
                <rect key={f} x={140 + i * 330} y={520} width={330} height={210} fill={f} />
            ))}
            <rect
                x={140}
                y={520}
                width={1320}
                height={210}
                rx={26}
                fill="none"
                stroke="#dbe5ee"
                strokeWidth={12}
            />
            {/* Sandkorn i laget lupa stopper ved */}
            {Array.from({ length: 60 }, (_, i) => (
                <circle
                    key={i}
                    cx={488 + tilfeldig(i) * 296}
                    cy={538 + tilfeldig(i + 60) * 174}
                    r={5 + (i % 4) * 2}
                    fill={i % 3 ? '#a8803c' : '#fff3cf'}
                />
            ))}
            <Stor
                x={660}
                y={850}
                str={38}
                tekst="Sand fra bølgen"
                farge="#ffd98a"
                forsinkelse={2.4}
            />
            <Stor
                x={1130}
                y={790}
                str={38}
                tekst="Landskapet kom seg igjen"
                farge="#dbe5ee"
                forsinkelse={2.8}
            />
            <motion.g
                initial={{ x: 700 }}
                animate={{ x: 0 }}
                transition={{ duration: 3, ease: 'easeInOut' }}
            >
                <circle cx={640} cy={625} r={165} fill="#fff7d6" fillOpacity={0.25} />
                <circle cx={640} cy={625} r={165} fill="none" stroke="#f2b01e" strokeWidth={24} />
                <path
                    d="M 518 747 L 410 852"
                    stroke="#f2b01e"
                    strokeWidth={42}
                    strokeLinecap="round"
                />
            </motion.g>
            <Stor
                y={190}
                str={58}
                tekst="Ikke spør bare hva som er den beste historien."
                farge="#dbe5ee"
            />
            <Stor
                y={330}
                str={96}
                tekst="Spør hva kildene viser."
                farge="#ffd98a"
                forsinkelse={0.8}
            />
        </Tegning>
    );
}

export function DoggerlandSlutt({ beat }: VisualProps) {
    if (beat === 0) return <Sletta />;
    return beat === 1 ? <ToHistorier /> : <Lupa />;
}
