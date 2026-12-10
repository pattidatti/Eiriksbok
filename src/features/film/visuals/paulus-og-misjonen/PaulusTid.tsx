import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Det som ble igjen etter Paulus, på en tidslinje med brutt akse: år 35 til rundt år 100 i
 * målestokk, så et brudd og 1500-tallet. Beat 1-2 legger to kort over: kritikken og svaret på
 * den. Beat 3-4: kirken i Vest-Europa deler seg, og begge sider viser tilbake til brevene.
 */

const B = 1600;
const H = 900;
const AKSE_Y = 470;
const MORK = '#1f2937';
const GULL = '#ca8a04';

/** År 35-100 i målestokk fra x 150 til x 1050. */
const xAr = (ar: number) => 150 + ((ar - 35) / 65) * 900;

function Vis({ nar, children, delay = 0 }: { nar: boolean; children: ReactNode; delay?: number }) {
    if (!nar) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay }}
        >
            {children}
        </motion.g>
    );
}

function Merke({
    x,
    ar,
    tekst,
    over,
    aktiv,
}: {
    x: number;
    ar: string;
    tekst: string;
    over: boolean;
    aktiv: boolean;
}) {
    const farge = aktiv ? MORK : '#475569';
    return (
        <g>
            <circle
                cx={x}
                cy={AKSE_Y}
                r={aktiv ? 20 : 14}
                fill={aktiv ? GULL : '#cbd5e1'}
                stroke="#fff"
                strokeWidth={4}
            />
            <text
                x={x}
                y={over ? AKSE_Y - 80 : AKSE_Y + 72}
                textAnchor="middle"
                fontSize={38}
                fontWeight={900}
                fill={farge}
            >
                {ar}
            </text>
            <text
                x={x}
                y={over ? AKSE_Y - 36 : AKSE_Y + 116}
                textAnchor="middle"
                fontSize={30}
                fontWeight={700}
                fill={farge}
            >
                {tekst}
            </text>
        </g>
    );
}

function Kort({
    x,
    tittel,
    linjer,
    farge,
}: {
    x: number;
    tittel: string;
    linjer: string[];
    farge: string;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            <rect
                x={x}
                y={610}
                width={620}
                height={230}
                rx={26}
                fill="#fff"
                stroke={farge}
                strokeWidth={6}
            />
            <text x={x + 36} y={672} fontSize={40} fontWeight={900} fill={farge}>
                {tittel}
            </text>
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + 36}
                    y={728 + i * 48}
                    fontSize={34}
                    fontWeight={700}
                    fill="#334155"
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

export function PaulusTid({ beat }: VisualProps) {
    const reformasjon = beat >= 3;
    const tittel =
        beat === 0
            ? 'Rundt år 100: en egen religion'
            : beat <= 2
              ? 'Helt eller skurk?'
              : beat === 3
                ? '1500-tallet: kirken i Vest-Europa deler seg'
                : 'Begge sider: brevene om frelse';
    return (
        <div className="absolute inset-0" style={{ background: '#f5efe1' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <motion.text
                    key={tittel}
                    x={B / 2}
                    y={110}
                    textAnchor="middle"
                    fontSize={58}
                    fontWeight={900}
                    fill={MORK}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {tittel}
                </motion.text>

                {/* Aksen, med brudd mellom år 100 og 1500-tallet */}
                <line x1={110} x2={1150} y1={AKSE_Y} y2={AKSE_Y} stroke="#78716c" strokeWidth={8} />
                <path
                    d={`M 1150 ${AKSE_Y} L 1172 ${AKSE_Y - 26} L 1196 ${AKSE_Y + 26} L 1220 ${AKSE_Y - 26} L 1242 ${AKSE_Y}`}
                    fill="none"
                    stroke="#78716c"
                    strokeWidth={8}
                />
                <line
                    x1={1242}
                    x2={1340}
                    y1={AKSE_Y}
                    y2={AKSE_Y}
                    stroke="#78716c"
                    strokeWidth={8}
                />

                <Merke x={xAr(35)} ar="ca. 35" tekst="Damaskus" over aktiv={false} />
                <Merke x={xAr(48)} ar="48" tekst="møtet" over={false} aktiv={false} />
                <Merke x={xAr(62)} ar="60-64" tekst="Paulus dør" over aktiv={beat === 4} />
                <Merke
                    x={xAr(100)}
                    ar="ca. 100"
                    tekst="egen religion"
                    over={false}
                    aktiv={beat === 0}
                />

                <Vis nar={beat === 0}>
                    <rect
                        x={xAr(100) - 270}
                        y={680}
                        width={540}
                        height={110}
                        rx={24}
                        fill="#fff"
                        stroke={GULL}
                        strokeWidth={6}
                    />
                    <text
                        x={xAr(100)}
                        y={748}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={800}
                        fill={MORK}
                    >
                        atskilt fra jødedommen
                    </text>
                </Vis>

                {/* Etter bruddet: én kirke som deler seg i to greiner */}
                <Vis nar={reformasjon}>
                    <circle
                        cx={1340}
                        cy={AKSE_Y}
                        r={20}
                        fill={GULL}
                        stroke="#fff"
                        strokeWidth={4}
                    />
                    <text
                        x={1306}
                        y={AKSE_Y - 40}
                        textAnchor="end"
                        fontSize={38}
                        fontWeight={900}
                        fill={MORK}
                    >
                        1500-tallet
                    </text>
                    <motion.path
                        d={`M 1340 ${AKSE_Y} C 1400 ${AKSE_Y} 1420 ${AKSE_Y - 150} 1530 ${AKSE_Y - 170}`}
                        fill="none"
                        stroke="#7c3aed"
                        strokeWidth={10}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.2 }}
                    />
                    <motion.path
                        d={`M 1340 ${AKSE_Y} C 1400 ${AKSE_Y} 1420 ${AKSE_Y + 150} 1530 ${AKSE_Y + 170}`}
                        fill="none"
                        stroke="#0d9488"
                        strokeWidth={10}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.2 }}
                    />
                </Vis>

                <Vis nar={beat === 1 || beat === 2}>
                    <Kort
                        x={130}
                        tittel="Kritikk"
                        farge="#dc2626"
                        linjer={['synet hans på kvinner']}
                    />
                </Vis>
                <Vis nar={beat === 2}>
                    <Kort
                        x={850}
                        tittel="Andre peker på"
                        farge="#0d9488"
                        linjer={['kvinner var apostler og', 'diakoner i menighetene hans']}
                    />
                </Vis>

                {/* Begge greinene peker tilbake til brevene */}
                <Vis nar={beat >= 4}>
                    <g transform={`translate(${xAr(56)} 700)`}>
                        <rect
                            x={-70}
                            y={-50}
                            width={140}
                            height={100}
                            fill="#f3e4bf"
                            stroke="#a16207"
                            strokeWidth={3}
                        />
                        <rect x={-82} y={-60} width={164} height={18} rx={9} fill="#b45309" />
                        <rect x={-82} y={42} width={164} height={18} rx={9} fill="#b45309" />
                    </g>
                    <text x={xAr(56) - 90} y={818} fontSize={36} fontWeight={900} fill={MORK}>
                        Paulus sine brev om frelse
                    </text>
                    <text x={xAr(56) - 90} y={862} fontSize={30} fontWeight={700} fill="#475569">
                        frelse: hvordan et menneske blir reddet
                    </text>
                    <motion.path
                        d={`M 1530 ${AKSE_Y - 170} C 1620 420 1560 700 ${xAr(56) + 90} 680`}
                        fill="none"
                        stroke="#7c3aed"
                        strokeWidth={6}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.6, delay: 0.3 }}
                    />
                    <motion.path
                        d={`M 1530 ${AKSE_Y + 170} C 1480 760 900 750 ${xAr(56) + 90} 725`}
                        fill="none"
                        stroke="#0d9488"
                        strokeWidth={6}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.6, delay: 0.3 }}
                    />
                </Vis>
            </svg>
        </div>
    );
}
