import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Figur, Kort } from './felles';
import { FONT } from './stil';

/**
 * Kartene i filmen om Rawls. «usa»: Baltimore der han vokste opp, krigen som tok troen fra
 * ham, spørsmålet han brukte livet på og Harvard der han underviste. «norge»: Rawls sitt
 * spørsmål i norske hverdagsdebatter, og velferdsstaten som et nett som fanger opp.
 */

type Modus = 'usa' | 'norge';
type LngLat = [number, number];

const B = 1600;
const H = 900;

const UTSNITT: Record<Modus, Utsnitt> = {
    usa: [
        [-86, 36],
        [-63, 45.5],
    ],
    norge: [
        [-18, 57.6],
        [42, 71.4],
    ],
};
const HJEMLAND: Record<Modus, string> = { usa: '840', norge: '578' };

const BALTIMORE: LngLat = [-76.61, 39.29];
const HARVARD: LngLat = [-71.12, 42.37];

const Land = memo(function Land({
    geographies,
    sti,
    hjem,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    hjem: string;
}) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={String(g.id) === hjem ? '#f3e3bf' : '#e4dfd2'}
                    stroke="#a8a08a"
                    strokeWidth={1.5}
                />
            ))}
        </>
    );
});

function Nal({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <circle cx={x} cy={y} r={30} fill={farge} opacity={0.25} />
            <circle cx={x} cy={y} r={15} fill={farge} stroke="#ffffff" strokeWidth={5} />
        </motion.g>
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    const b = Math.round(tekst.length * 48 * 0.6 + 90);
    return (
        <g>
            <rect
                x={B / 2 - b / 2}
                y={26}
                width={b}
                height={92}
                rx={24}
                fill="#ffffff"
                opacity={0.94}
            />
            <motion.text
                key={tekst}
                x={B / 2}
                y={88}
                textAnchor="middle"
                fontSize={48}
                fontWeight={800}
                fill="#0f172a"
                style={FONT}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                {tekst}
            </motion.text>
        </g>
    );
}

function Usa({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [bx, by] = p(BALTIMORE);
    const [hx, hy] = p(HARVARD);
    const overskrift = [
        'John Rawls, 1921-2002',
        'Krigen tok troen',
        'Spørsmålet i livet hans',
        'Underviste ved Harvard',
    ][Math.min(beat, 3)];
    return (
        <>
            {(beat === 1 || beat === 2) && (
                <rect x={0} y={0} width={B} height={H} fill="#ffffff" opacity={0.55} />
            )}
            <Nal x={bx} y={by} farge="#b45309" />
            <Kort
                x={bx - 60}
                y={by + 80}
                tekst="Baltimore: oppvekst i en religiøs familie"
                str={30}
                farge="#fff7ed"
                kant="#f59e0b"
                tekstFarge="#7c2d12"
            />
            {beat === 1 && (
                <g>
                    <Kort
                        x={560}
                        y={260}
                        tekst="Soldat under andre verdenskrig"
                        str={34}
                        farge="#ffffff"
                        kant="#64748b"
                    />
                    <Kort
                        x={560}
                        y={360}
                        tekst="Mistet troen"
                        str={34}
                        farge="#1e293b"
                        kant="#1e293b"
                        tekstFarge="#ffffff"
                    />
                </g>
            )}
            {beat === 2 && (
                <Kort
                    x={B / 2 + 120}
                    y={300}
                    tekst="Hva er et rettferdig samfunn?"
                    str={46}
                    farge="#312e81"
                    kant="#312e81"
                    tekstFarge="#ffffff"
                />
            )}
            {beat >= 3 && (
                <>
                    <Nal x={hx} y={hy} farge="#9f1239" />
                    <Kort
                        x={hx - 40}
                        y={hy - 80}
                        tekst="Harvard: underviste her"
                        str={30}
                        farge="#fff1f2"
                        kant="#e11d48"
                        tekstFarge="#881337"
                    />
                    <Kort
                        x={hx + 40}
                        y={hy + 210}
                        tekst="Stille og beskjeden"
                        str={32}
                        farge="#ffffff"
                        kant="#94a3b8"
                    />
                </>
            )}
            <Overskrift tekst={overskrift} />
        </>
    );
}

function Skole({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect
                x={x - 60}
                y={y - 30}
                width={120}
                height={70}
                fill="#fde68a"
                stroke="#92400e"
                strokeWidth={4}
            />
            <path
                d={`M ${x - 72} ${y - 28} L ${x} ${y - 78} L ${x + 72} ${y - 28} Z`}
                fill="#b45309"
            />
            <rect x={x - 14} y={y + 6} width={28} height={34} fill="#92400e" />
            <line x1={x} y1={y - 78} x2={x} y2={y - 120} stroke="#334155" strokeWidth={4} />
            <path
                d={`M ${x} ${y - 120} L ${x + 36} ${y - 110} L ${x} ${y - 100} Z`}
                fill="#dc2626"
            />
        </g>
    );
}

function Sykehus({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect
                x={x - 55}
                y={y - 45}
                width={110}
                height={90}
                rx={8}
                fill="#ffffff"
                stroke="#0f766e"
                strokeWidth={4}
            />
            <rect x={x - 10} y={y - 30} width={20} height={60} fill="#dc2626" />
            <rect x={x - 30} y={y - 10} width={60} height={20} fill="#dc2626" />
        </g>
    );
}

function Mynter({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {[0, 1, 2, 3].map((i) => (
                <ellipse
                    key={i}
                    cx={x}
                    cy={y + 30 - i * 18}
                    rx={42}
                    ry={14}
                    fill="#facc15"
                    stroke="#a16207"
                    strokeWidth={3}
                />
            ))}
        </g>
    );
}

function Bok({ x, y }: { x: number; y: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <rect x={x - 150} y={y - 200} width={300} height={400} rx={10} fill="#1e3a8a" />
            <text
                x={x}
                y={y - 90}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#ffffff"
                style={FONT}
            >
                Rettferdig-
            </text>
            <text
                x={x}
                y={y - 40}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#ffffff"
                style={FONT}
            >
                hetens teori
            </text>
            <text
                x={x}
                y={y + 60}
                textAnchor="middle"
                fontSize={38}
                fontWeight={700}
                fill="#bfdbfe"
                style={FONT}
            >
                1971
            </text>
            <text
                x={x}
                y={y + 150}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#ffffff"
                style={FONT}
            >
                John Rawls
            </text>
        </motion.g>
    );
}

function Norge({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    // Nettet spennes ut under Norge. Spørsmålene står i havet vest for kysten.
    const [sx, sy] = p([10, 63.2]);
    const overskrift = [
        'Rawls sitt spørsmål i hverdagen',
        'Skolen',
        'Syke og skatt',
        'Velferdsstaten',
    ][Math.min(beat, 3)];
    return (
        <>
            {beat === 0 && <Bok x={420} y={480} />}
            {beat >= 1 && beat <= 2 && (
                <g opacity={beat === 2 ? 0.45 : 1}>
                    <Skole x={90} y={330} />
                    <Kort
                        x={490}
                        y={320}
                        tekst="Skal skolen være gratis?"
                        str={32}
                        farge="#ffffff"
                        kant="#4338ca"
                        tekstFarge="#312e81"
                    />
                </g>
            )}
            {beat === 2 && (
                <>
                    <Sykehus x={85} y={520} />
                    <Kort
                        x={490}
                        y={520}
                        tekst="Hjelp til syke uansett lommebok?"
                        str={30}
                        farge="#ffffff"
                        kant="#0f766e"
                        tekstFarge="#134e4a"
                    />
                    <Mynter x={85} y={700} />
                    <Kort
                        x={490}
                        y={700}
                        tekst="Hvor mye skatt for de rikeste?"
                        str={30}
                        farge="#ffffff"
                        kant="#ca8a04"
                        tekstFarge="#713f12"
                    />
                </>
            )}
            {beat >= 3 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                >
                    {/* Et nett under Norge som fanger den som faller */}
                    <path
                        d={`M ${sx - 260} ${sy + 60} Q ${sx} ${sy + 230} ${sx + 260} ${sy + 60}`}
                        stroke="#0f766e"
                        strokeWidth={8}
                        fill="#99f6e4"
                        fillOpacity={0.45}
                    />
                    {[-190, -95, 0, 95, 190].map((d) => (
                        <line
                            key={d}
                            x1={sx + d}
                            y1={sy + 60}
                            x2={sx + d * 0.8}
                            y2={sy + 60 + (165 - Math.abs(d) * 0.5)}
                            stroke="#0f766e"
                            strokeWidth={4}
                        />
                    ))}
                    <line
                        x1={sx - 260}
                        y1={sy + 60}
                        x2={sx - 260}
                        y2={sy - 40}
                        stroke="#0f766e"
                        strokeWidth={8}
                    />
                    <line
                        x1={sx + 260}
                        y1={sy + 60}
                        x2={sx + 260}
                        y2={sy - 40}
                        stroke="#0f766e"
                        strokeWidth={8}
                    />
                    <motion.g
                        initial={{ y: -160 }}
                        animate={{ y: 0 }}
                        transition={{ type: 'spring', stiffness: 60, damping: 9 }}
                    >
                        <Figur x={sx} y={sy + 170} farge="#be123c" skala={0.7} />
                    </motion.g>
                    <Kort
                        x={430}
                        y={sy - 140}
                        tekst="Fanger opp dem som faller"
                        str={34}
                        farge="#0f766e"
                        kant="#0f766e"
                        tekstFarge="#ffffff"
                    />
                </motion.g>
            )}
            <Overskrift tekst={overskrift} />
        </>
    );
}

export function RettferdighetKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'usa';
    const utsnitt = UTSNITT[modus];
    const { geographies } = useFilmVerden(utsnitt);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: utsnitt } as never
            ),
        [utsnitt]
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    return (
        <div className="absolute inset-0 bg-[#bcd4e4] overflow-hidden">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <g style={{ willChange: 'transform' }}>
                    <Land geographies={geographies} sti={sti} hjem={HJEMLAND[modus]} />
                </g>
                {modus === 'usa' ? <Usa beat={beat} p={p} /> : <Norge beat={beat} p={p} />}
            </svg>
            {modus === 'usa' && (
                <Oversiktskart
                    utsnitt={utsnitt}
                    omrade={[
                        [-128, 18],
                        [-52, 56],
                    ]}
                    plassering="nede-hoyre"
                    etikett="USA"
                />
            )}
        </div>
    );
}
