import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, FARGE, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Dødeboken og balsameringen i 2D.
 *
 * Moduser:
 * - `bok`: rullen og navnet, de 192 kapitlene, utvalget familien gjorde, Anis rull med
 *   meterskala, og hvor lenge bøkene var i bruk.
 * - `mumie`: kroppen på bordet (skjematisk, i profil), innvoller og hjerne ut, tørking og
 *   tiden det tok, hjertet som blir igjen, og Duat.
 */

type Modus = 'bok' | 'mumie';

const PAPYRUS = '#ecd9a6';
const PAPYRUS_MORK = '#b8955b';

const OVERSKRIFT: Record<Modus, string[]> = {
    bok: [
        'Dødeboken: boken for å gå ut i dagen',
        'Ikke én bok, men 192 kapitler',
        'Ingen fikk alle kapitlene',
        'Rullen til skriveren Ani',
        'I bruk i over halvannet tusen år',
    ],
    mumie: [
        'Kroppen måtte finnes',
        'Innvollene og hjernen ble tatt ut',
        'Tørket og behandlet',
        'Hjertet fikk ligge igjen',
        'Duat: egypterne tenkte seg at livet fortsatte omtrent som før',
    ],
};

/** Kapitlene familien valgte i eksemplet (tenkt utvalg, bare for å vise at ingen fikk alle). */
const VALGT = new Set([
    3, 17, 22, 40, 51, 66, 70, 85, 93, 101, 118, 124, 130, 147, 152, 166, 171, 188,
]);

function Bok({ beat }: { beat: number }) {
    return (
        <>
            <Vis synlig={beat === 0}>
                <circle cx={800} cy={300} r={140} fill="#fcd34d" opacity={0.7} />
                <rect x={330} y={330} width={940} height={360} fill={PAPYRUS} />
                <rect x={300} y={310} width={50} height={400} rx={25} fill={PAPYRUS_MORK} />
                <rect x={1250} y={310} width={50} height={400} rx={25} fill={PAPYRUS_MORK} />
                {[0, 1, 2, 3, 4].map((i) => (
                    <rect
                        key={i}
                        x={420}
                        y={400 + i * 50}
                        width={i % 2 ? 560 : 760}
                        height={14}
                        rx={7}
                        fill={PAPYRUS_MORK}
                        opacity={0.6}
                    />
                ))}
                <Tekst x={800} y={790} storrelse={46}>
                    Målet: ut i lyset igjen
                </Tekst>
            </Vis>
            {(beat === 1 || beat === 2) &&
                Array.from({ length: 192 }, (_, i) => {
                    const k = i % 16;
                    const r = Math.floor(i / 16);
                    const valgt = VALGT.has(i);
                    return (
                        <motion.rect
                            key={i}
                            x={224 + k * 72}
                            y={190 + r * 52}
                            width={60}
                            height={40}
                            rx={6}
                            initial={{ opacity: 0 }}
                            animate={{
                                opacity: beat === 2 && !valgt ? 0.18 : 1,
                                fill: beat === 2 && valgt ? '#d97706' : PAPYRUS,
                            }}
                            transition={{ duration: 0.5, delay: beat === 1 ? r * 0.08 : 0 }}
                            stroke={PAPYRUS_MORK}
                            strokeWidth={2}
                        />
                    );
                })}
            <Vis synlig={beat === 1}>
                <Tekst x={800} y={860} storrelse={44}>
                    Ett kort per kapittel: 192 i alt
                </Tekst>
            </Vis>
            <Vis synlig={beat === 2}>
                <Tekst x={800} y={860} storrelse={44} farge="#b45309">
                    Familien valgte: det de hadde råd til og mente den døde trengte
                </Tekst>
            </Vis>
            <Vis synlig={beat === 3}>
                <motion.rect
                    x={100}
                    y={330}
                    height={200}
                    fill={PAPYRUS}
                    stroke={PAPYRUS_MORK}
                    strokeWidth={4}
                    initial={{ width: 0 }}
                    animate={{ width: 1370 }}
                    transition={{ duration: 2 }}
                />
                {Array.from({ length: 12 }, (_, i) => (
                    <g key={i}>
                        <rect
                            x={140 + i * 112}
                            y={370}
                            width={70}
                            height={120}
                            rx={8}
                            fill={PAPYRUS_MORK}
                            opacity={0.35}
                        />
                    </g>
                ))}
                <line x1={100} y1={600} x2={1500} y2={600} stroke={FARGE.blekk} strokeWidth={5} />
                {Array.from({ length: 13 }, (_, i) => (
                    <g key={i}>
                        <line
                            x1={100 + (i * 1400) / 12}
                            y1={585}
                            x2={100 + (i * 1400) / 12}
                            y2={615}
                            stroke={FARGE.blekk}
                            strokeWidth={4}
                        />
                        {i % 3 === 0 && (
                            <text
                                x={100 + (i * 1400) / 12}
                                y={665}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={FARGE.blekk}
                            >
                                {i * 2} m
                            </text>
                        )}
                    </g>
                ))}
                <Tekst x={800} y={790} storrelse={46}>
                    Anis rull: nesten 24 meter lang
                </Tekst>
            </Vis>
            <Vis synlig={beat >= 4}>
                <rect x={160} y={420} width={1280} height={60} rx={30} fill="#e7d3a3" />
                <motion.rect
                    x={160}
                    y={420}
                    height={60}
                    rx={30}
                    fill="#d97706"
                    initial={{ width: 0 }}
                    animate={{ width: 1280 }}
                    transition={{ duration: 1.8 }}
                />
                <Tekst x={160} y={380} storrelse={38} anker="start">
                    Det nye riket, fra ca. 1550 fvt.
                </Tekst>
                <Tekst x={1440} y={560} storrelse={38} anker="end">
                    gresk-romersk tid
                </Tekst>
                <Tekst x={800} y={700} storrelse={50} farge="#b45309">
                    De samme tekstene i over halvannet tusen år
                </Tekst>
            </Vis>
        </>
    );
}

function Kropp({ svøpt }: { svøpt: boolean }) {
    return (
        <g>
            <path
                d="M 420 520 Q 430 470 520 470 L 1080 470 Q 1180 480 1200 520 Q 1180 560 1080 570 L 520 570 Q 430 570 420 520 Z"
                fill={svøpt ? '#f5f0e1' : '#c79a6b'}
                stroke="#7c5a35"
                strokeWidth={4}
            />
            <circle
                cx={360}
                cy={505}
                r={62}
                fill={svøpt ? '#f5f0e1' : '#c79a6b'}
                stroke="#7c5a35"
                strokeWidth={4}
            />
            <path d="M 300 505 l -18 8 l 18 6 Z" fill="#7c5a35" />
            {svøpt &&
                Array.from({ length: 14 }, (_, i) => (
                    <line
                        key={i}
                        x1={450 + i * 55}
                        y1={474}
                        x2={420 + i * 55}
                        y2={566}
                        stroke="#d6cbb0"
                        strokeWidth={6}
                    />
                ))}
        </g>
    );
}

function Mumie({ beat }: { beat: number }) {
    return (
        <>
            <Vis synlig={beat <= 3}>
                <rect x={260} y={580} width={1060} height={40} rx={10} fill="#7c4a1e" />
                <rect x={300} y={620} width={40} height={180} fill="#7c4a1e" />
                <rect x={1240} y={620} width={40} height={180} fill="#7c4a1e" />
                <Kropp svøpt={beat === 3} />
            </Vis>
            <Vis synlig={beat === 1}>
                <path
                    d="M 760 470 L 760 300"
                    stroke={FARGE.rod}
                    strokeWidth={8}
                    markerEnd="url(#egypt-pil)"
                />
                <path
                    d="M 290 505 L 200 340"
                    stroke={FARGE.rod}
                    strokeWidth={8}
                    markerEnd="url(#egypt-pil)"
                />
                <line
                    x1={700}
                    y1={520}
                    x2={820}
                    y2={520}
                    stroke={FARGE.rod}
                    strokeWidth={6}
                    strokeDasharray="12 8"
                />
            </Vis>
            <Vis synlig={beat === 2}>
                {Array.from({ length: 60 }, (_, i) => (
                    <circle
                        key={i}
                        cx={440 + ((i * 97) % 760)}
                        cy={462 + ((i * 37) % 22)}
                        r={9}
                        fill="#ffffff"
                        stroke="#cbd5e1"
                        strokeWidth={2}
                    />
                ))}
                {/* Tiden: fra to til ti måneder */}
                {Array.from({ length: 10 }, (_, i) => (
                    <g key={i}>
                        <rect
                            x={365 + i * 86}
                            y={680}
                            width={76}
                            height={50}
                            rx={8}
                            fill={i >= 1 ? '#fbbf24' : '#e5e7eb'}
                        />
                        <text
                            x={403 + i * 86}
                            y={716}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={800}
                            fill={FARGE.blekk}
                        >
                            {i + 1}
                        </text>
                    </g>
                ))}
                <Tekst x={800} y={790} storrelse={38}>
                    Hele balsameringen: fra to til ti måneder
                </Tekst>
            </Vis>
            <Vis synlig={beat === 3}>
                <circle cx={600} cy={505} r={46} fill="#fca5a5" opacity={0.6} />
                <path
                    d="M 600 540 C 540 500 548 460 578 466 Q 596 470 600 486 Q 604 470 622 466 C 652 460 660 500 600 540 Z"
                    fill="#b91c1c"
                />
                <Tekst x={600} y={420} storrelse={42} farge={FARGE.rod}>
                    Hjertet
                </Tekst>
            </Vis>
            <Vis synlig={beat >= 4}>
                <rect x={0} y={560} width={B} height={340} fill="#86a83e" />
                {Array.from({ length: 8 }, (_, i) => (
                    <line
                        key={i}
                        x1={0}
                        y1={600 + i * 38}
                        x2={B}
                        y2={600 + i * 38}
                        stroke="#6b8a2c"
                        strokeWidth={6}
                    />
                ))}
                <rect x={0} y={500} width={B} height={60} fill={FARGE.nil} opacity={0.85} />
                <rect x={1150} y={560} width={220} height={150} fill="#e9d3a6" />
                <rect x={1230} y={630} width={60} height={80} fill="#7c4a1e" />
                <circle cx={300} cy={250} r={80} fill="#fcd34d" />
                {[520, 700].map((x) => (
                    <g key={x}>
                        <circle cx={x} cy={700} r={24} fill="#c08a5c" />
                        <path
                            d={`M ${x - 30} 820 L ${x - 22} 730 Q ${x} 715 ${x + 22} 730 L ${x + 30} 820 Z`}
                            fill="#f8fafc"
                        />
                    </g>
                ))}
            </Vis>
        </>
    );
}

export function EgyptRull({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'bok';
    const tekster = OVERSKRIFT[modus];
    const himmel = modus === 'mumie' && beat >= 4;
    return (
        <Flate bakgrunn={himmel ? '#bfe0f5' : FARGE.bakgrunn}>
            <svg width={1000} height={562} viewBox={`0 0 ${B} 900`} className="absolute inset-0">
                <defs>
                    <marker
                        id="egypt-pil"
                        viewBox="0 0 10 10"
                        refX="6"
                        refY="5"
                        markerWidth="4"
                        markerHeight="4"
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={FARGE.rod} />
                    </marker>
                </defs>
                {modus === 'bok' ? <Bok beat={beat} /> : <Mumie beat={beat} />}
            </svg>
            {modus === 'mumie' && (
                <>
                    <Kort
                        synlig={beat === 1}
                        venstre={480}
                        topp={110}
                        bredde={300}
                        farge={FARGE.rod}
                    >
                        Innvollene: ut gjennom et snitt i magen
                    </Kort>
                    <Kort
                        synlig={beat === 1}
                        venstre={20}
                        topp={110}
                        bredde={240}
                        farge={FARGE.rod}
                    >
                        Hjernen: ut gjennom nesa
                    </Kort>
                    <Kort
                        synlig={beat === 2}
                        venstre={250}
                        topp={110}
                        bredde={500}
                        farge={FARGE.sandMork}
                    >
                        Natron, salt, palmevin og myrra
                    </Kort>
                    <Kort
                        synlig={beat === 0}
                        venstre={300}
                        topp={110}
                        bredde={400}
                        farge={FARGE.sandMork}
                    >
                        Balsamert: behandlet så kroppen ikke råtnet
                    </Kort>
                </>
            )}
            <Overskrift tekst={tekster[Math.min(beat, tekster.length - 1)]} />
        </Flate>
    );
}
