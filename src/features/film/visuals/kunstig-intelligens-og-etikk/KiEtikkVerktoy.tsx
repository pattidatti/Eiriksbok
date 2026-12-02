import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Maskin, Overskrift, Vis } from './felles';
import { FONT } from './verktoy';

/**
 * Tre etiske verktøy brukt på KI. Beat 0: verktøyene på rad. Beat 1: nytteetikkens vekt
 * (godt mot vondt, uten at den tipper: det er spørsmålet). Beat 2: pliktetikkens skjold foran
 * rettighetene. Beat 3: dygdsetikken ser på utvikleren bak KI-en.
 */

const NAVN = ['Nytteetikken', 'Pliktetikken', 'Dygdsetikken'];
const FARGE = ['#0f766e', '#1d4ed8', '#b45309'];

function VektIkon({ s = 1 }: { s?: number }) {
    return (
        <g transform={`scale(${s})`}>
            <rect x={-6} y={-50} width={12} height={90} fill="#334155" />
            <rect x={-60} y={-54} width={120} height={10} rx={5} fill="#334155" />
            <path d="M -60 -44 L -76 -10 L -44 -10 Z" fill="#94a3b8" />
            <path d="M 60 -44 L 44 -10 L 76 -10 Z" fill="#94a3b8" />
            <rect x={-30} y={36} width={60} height={12} rx={6} fill="#334155" />
        </g>
    );
}

function SkjoldIkon({ s = 1 }: { s?: number }) {
    return (
        <g transform={`scale(${s})`}>
            <path d="M 0 -56 L 46 -38 L 46 0 Q 46 38 0 56 Q -46 38 -46 0 L -46 -38 Z" fill="#1d4ed8" />
        </g>
    );
}

/** Lite ikon av en person med lyspære over: klokskap. */
function KlokIkon({ s = 1 }: { s?: number }) {
    return (
        <g transform={`scale(${s})`}>
            <Figur x={0} y={60} farge="#b45309" skala={0.5} />
            <circle cx={0} cy={-38} r={16} fill="#fde047" stroke="#a16207" strokeWidth={3} />
        </g>
    );
}

const IKONER = [VektIkon, SkjoldIkon, KlokIkon];

function Rad({ beat }: { beat: number }) {
    const liten = beat >= 1;
    return (
        <>
            {NAVN.map((n, i) => {
                const I = IKONER[i];
                const x = liten ? 560 + i * 240 : 360 + i * 440;
                const y = liten ? 815 : 470;
                const aktiv = !liten || beat === i + 1;
                return (
                    <motion.g key={n} initial={false} animate={{ x, y, opacity: aktiv ? 1 : 0.3 }} transition={{ duration: 0.7 }}>
                        <circle r={liten ? 55 : 150} fill="#ffffff" stroke={FARGE[i]} strokeWidth={liten ? 5 : 8} />
                        <I s={liten ? 0.6 : 1.6} />
                        {!liten && (
                            <text y={220} textAnchor="middle" fontSize={44} fontWeight={800} fill={FARGE[i]} style={FONT}>
                                {n}
                            </text>
                        )}
                    </motion.g>
                );
            })}
        </>
    );
}

function Panne({ x, y, children }: { x: number; y: number; children: ReactNode }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <line x1={-120} y1={0} x2={0} y2={-150} stroke="#475569" strokeWidth={4} />
            <line x1={120} y1={0} x2={0} y2={-150} stroke="#475569" strokeWidth={4} />
            <path d="M -150 0 L 150 0 L 120 40 L -120 40 Z" fill="#94a3b8" />
            {children}
        </g>
    );
}

function Nytte() {
    return (
        <g>
            {/* Vekta står i balanse: spørsmålet er hvilken side som veier mest */}
            <rect x={790} y={260} width={20} height={420} fill="#334155" />
            <rect x={700} y={670} width={200} height={26} rx={10} fill="#334155" />
            <rect x={380} y={250} width={840} height={20} rx={10} fill="#334155" />
            <circle cx={800} cy={260} r={22} fill="#0f766e" />
            <Panne x={400} y={410}>
                <Kort x={0} y={-60} tekst="Godt" str={34} farge="#ccfbf1" kant="#0f766e" tekstFarge="#115e59" />
            </Panne>
            <Panne x={1200} y={410}>
                <Kort x={0} y={-60} tekst="Vondt" str={34} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
            </Panne>
            <Kort x={400} y={530} tekst="Oppdager kreft tidlig" str={30} farge="#ffffff" kant="#0f766e" tekstFarge="#115e59" />
            <Kort x={400} y={610} tekst="Kan redde mange liv" str={30} farge="#ffffff" kant="#0f766e" tekstFarge="#115e59" />
            <text x={1200} y={570} textAnchor="middle" fontSize={110} fontWeight={900} fill="#dc2626" style={FONT}>
                ?
            </text>
        </g>
    );
}

function Plikt() {
    return (
        <g>
            <Maskin x={1230} y={430} skala={0.9} />
            <Kort x={1230} y={600} tekst="Uansett hvor nyttig" str={30} />
            <g transform="translate(800 430)">
                <path d="M 0 -170 L 140 -120 L 140 10 Q 140 120 0 170 Q -140 120 -140 10 L -140 -120 Z" fill="#1d4ed8" />
                <text x={0} y={50} textAnchor="middle" fontSize={170} fontWeight={900} fill="#ffffff" style={FONT}>
                    ?
                </text>
            </g>
            {[0, 1, 2].map((i) => (
                <Figur key={i} x={300 + i * 110} y={560} farge={['#0d9488', '#ea580c', '#7c3aed'][i]} skala={1.1} />
            ))}
            <Kort x={410} y={640} tekst="Retten til å ikke bli diskriminert" str={28} farge="#dbeafe" kant="#1d4ed8" tekstFarge="#1e3a8a" />
        </g>
    );
}

function Dygd() {
    return (
        <g>
            <Figur x={520} y={620} farge="#b45309" skala={1.8} />
            <circle cx={520} cy={300} r={40} fill="#fde047" stroke="#a16207" strokeWidth={5} />
            <Kort x={520} y={680} tekst="Utvikleren" str={34} farge="#fef3c7" kant="#b45309" tekstFarge="#78350f" />
            <Maskin x={1120} y={430} skala={0.9} />
            <Kort x={1120} y={590} tekst="Testet skikkelig?" str={34} farge="#ffffff" kant="#b45309" tekstFarge="#78350f" />
            <line x1={640} y1={430} x2={980} y2={430} stroke="#b45309" strokeWidth={8} strokeDasharray="18 14" />
        </g>
    );
}

export function KiEtikkVerktoy({ beat }: VisualProps) {
    return (
        <Flate bakgrunn="#f8fafc">
            <Vis vis={beat === 1}>
                <Nytte />
            </Vis>
            <Vis vis={beat === 2}>
                <Plikt />
            </Vis>
            <Vis vis={beat >= 3}>
                <Dygd />
            </Vis>
            <Rad beat={beat} />
            <Overskrift
                tekst={[
                    'Verktøy du allerede kjenner',
                    'Nytteetikken: mer godt enn vondt?',
                    'Pliktetikken: grunnleggende rettigheter',
                    'Dygdsetikken: menneskene bak',
                ][Math.min(beat, 3)]}
            />
        </Flate>
    );
}
