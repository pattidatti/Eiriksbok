import { memo, useMemo } from 'react';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Merke, Overskrift, Vis } from './felles';
import { FONT } from './stil';

/**
 * Loven og fellesgodene.
 * «bastiat»: Frankrike i 1850 og boka Loven, så loven som skjold over et hus, og loven som
 * flytter penger fra ett hus til et annet (lovlig plyndring), testen og TV-eksempelet.
 * «veier»: kritikernes spørsmål (vei, politi, sykehus, de fattige), hvem som betaler for
 * fellesgodene, og Nozicks nattvekterstat der bare politiet er igjen.
 */

type Modus = 'bastiat' | 'veier';

const FRANKRIKE: Utsnitt = [
    [-6, 41.5],
    [10, 51.5],
];

const Land = memo(function Land({ geographies, sti }: { geographies: GeoFeature[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={String(g.id) === '250' ? '#f3c98b' : '#e4dfd2'}
                    stroke="#a8a08a"
                    strokeWidth={1.5}
                />
            ))}
        </>
    );
});

function Kart() {
    const { geographies } = useFilmVerden(FRANKRIKE);
    const sti = useMemo(() => {
        const proj = geoMercator().fitExtent(
            [
                [40, 150],
                [900, 880],
            ],
            {
                type: 'MultiPoint',
                coordinates: [
                    [-5, 42.3],
                    [8.3, 51.1],
                ],
            } as never
        );
        return geoPath(proj);
    }, []);
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#cfe3f1" />
            <Land geographies={geographies} sti={sti} />
            <Kort x={470} y={520} tekst="Frankrike" str={44} />
        </g>
    );
}

function Bok() {
    return (
        <g>
            <rect x={1040} y={240} width={400} height={520} rx={14} fill="#7f1d1d" />
            <rect x={1060} y={250} width={370} height={500} rx={10} fill="#991b1b" stroke="#fca5a5" strokeWidth={3} />
            <text x={1245} y={420} textAnchor="middle" fontSize={84} fontWeight={800} fill="#fef3c7" style={FONT}>
                Loven
            </text>
            <text x={1245} y={560} textAnchor="middle" fontSize={34} fontWeight={700} fill="#fde68a" style={FONT}>
                Frédéric Bastiat
            </text>
            <text x={1245} y={620} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fde68a" style={FONT}>
                1850
            </text>
        </g>
    );
}

function Hus({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-90} y={-120} width={180} height={120} fill={farge} stroke="#57534e" strokeWidth={5} />
            <path d="M -112 -118 L 0 -205 L 112 -118 Z" fill="#78716c" />
            <rect x={-24} y={-66} width={48} height={66} fill="#7c4a1e" />
        </g>
    );
}

function Mynter({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {[0, 1, 2].map((i) => (
                <ellipse key={i} cx={x} cy={y - i * 20} rx={40} ry={14} fill="#facc15" stroke="#a16207" strokeWidth={4} />
            ))}
        </g>
    );
}

function Skjold({ x, y }: { x: number; y: number }) {
    return (
        <path
            d={`M ${x} ${y - 90} L ${x + 80} ${y - 60} Q ${x + 76} ${y + 40} ${x} ${y + 90} Q ${x - 76} ${y + 40} ${x - 80} ${y - 60} Z`}
            fill="#2563eb"
            opacity={0.85}
            stroke="#1e3a8a"
            strokeWidth={6}
        />
    );
}

function TV({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 80} y={y - 60} width={160} height={100} rx={8} fill="#1e293b" />
            <rect x={x - 68} y={y - 50} width={136} height={80} rx={4} fill="#60a5fa" />
            <rect x={x - 30} y={y + 40} width={60} height={14} fill="#334155" />
        </g>
    );
}

function Bastiat({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <Kart />
                <Bok />
                <Overskrift tekst="Frankrike, 1850" />
            </>
        );
    }
    const overskrift = [
        '',
        'Bastiat: loven skal beskytte eiendom',
        'Bastiat: lovlig plyndring',
        'Bastiats test',
        'Bruk Bastiats test',
    ][Math.min(beat, 4)];
    if (beat === 4) {
        return (
            <>
                <Overskrift tekst={overskrift} />
                <rect x={80} y={170} width={680} height={660} rx={24} fill="#ffffff" stroke="#cbd5e1" strokeWidth={4} />
                <rect x={840} y={170} width={680} height={660} rx={24} fill="#ffffff" stroke="#cbd5e1" strokeWidth={4} />
                <Kort x={420} y={240} tekst="Du stjeler en TV" str={40} />
                <TV x={420} y={440} />
                <Merke x={420} y={620} ok={false} r={50} />
                <Kort x={420} y={740} tekst="Ikke lov" str={36} farge="#fee2e2" kant="#dc2626" />
                <Kort x={1180} y={240} tekst="Staten tar pengene dine" str={36} />
                <Mynter x={1010} y={470} />
                <path d="M 1070 440 L 1160 440" stroke="#ea580c" strokeWidth={10} strokeLinecap="round" />
                <path d="M 1150 420 L 1180 440 L 1150 460 Z" fill="#ea580c" />
                <TV x={1290} y={440} />
                <Kort x={1180} y={600} tekst="og kjøper en TV til naboen" str={34} />
                <Kort x={1180} y={740} tekst="Hvorfor er det lov?" str={40} farge="#fef3c7" kant="#d97706" />
            </>
        );
    }
    return (
        <>
            <Overskrift tekst={overskrift} />
            <Hus x={380} y={720} farge="#dbeafe" />
            <Figur x={560} y={720} farge="#2563eb" skala={1.2} />
            <Hus x={1220} y={720} farge="#ffedd5" />
            <Figur x={1040} y={720} farge="#ea580c" skala={1.2} />
            <Kort x={380} y={780} tekst="Noen" str={32} />
            <Kort x={1220} y={780} tekst="Andre" str={32} />
            {beat === 1 && (
                <>
                    <Skjold x={380} y={380} />
                    <Kort x={380} y={230} tekst="Loven skal beskytte" str={34} farge="#dbeafe" kant="#2563eb" />
                </>
            )}
            {beat >= 1 && (
                <>
                    <path
                        d="M 520 420 Q 800 220 1080 420"
                        fill="none"
                        stroke="#ea580c"
                        strokeWidth={12}
                        strokeLinecap="round"
                    />
                    <path d="M 1058 392 L 1092 432 L 1044 440 Z" fill="#ea580c" />
                    <Mynter x={800} y={320} />
                    <Kort
                        x={800}
                        y={470}
                        tekst={beat === 1 ? 'Ofte: tar fra noen, gir til andre' : beat === 2 ? 'Å plyndre = å rane' : 'Loven tar og gir'}
                        str={34}
                    />
                </>
            )}
            <Vis vis={beat === 2}>
                <g transform="rotate(-3 800 205)">
                    <rect x={530} y={150} width={540} height={110} rx={16} fill="#fff1f2" stroke="#dc2626" strokeWidth={8} />
                    <text x={800} y={223} textAnchor="middle" fontSize={56} fontWeight={800} fill="#dc2626" style={FONT}>
                        Lovlig plyndring
                    </text>
                </g>
            </Vis>
            <Vis vis={beat === 3}>
                <rect x={330} y={150} width={940} height={110} rx={20} fill="#fef3c7" stroke="#d97706" strokeWidth={4} />
                <text x={800} y={220} textAnchor="middle" fontSize={40} fontWeight={800} fill="#0f172a" style={FONT}>
                    Tar loven fra noen og gir til andre?
                </text>
                <rect x={760} y={560} width={80} height={80} rx={10} fill="#ffffff" stroke="#0f172a" strokeWidth={6} />
                <text x={800} y={625} textAnchor="middle" fontSize={64} fontWeight={800} fill="#d97706" style={FONT}>
                    ?
                </text>
            </Vis>
        </>
    );
}

/* ----------------------------- Veiene ----------------------------- */

function Politi({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-120} y={-170} width={240} height={170} fill="#dbeafe" stroke="#1e3a8a" strokeWidth={5} />
            <rect x={-120} y={-200} width={240} height={34} fill="#1e3a8a" />
            <path d="M 0 -150 L 38 -136 Q 36 -86 0 -64 Q -36 -86 -38 -136 Z" fill="#1e3a8a" />
            <rect x={-26} y={-56} width={52} height={56} fill="#334155" />
        </g>
    );
}

function Sykehus({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-130} y={-230} width={260} height={230} fill="#ffffff" stroke="#64748b" strokeWidth={5} />
            {[-80, 0, 80].map((wx) =>
                [-190, -120].map((wy) => (
                    <rect key={`${wx}${wy}`} x={wx - 22} y={wy} width={44} height={40} fill="#bfdbfe" />
                ))
            )}
            <circle cx={0} cy={-268} r={34} fill="#2563eb" />
            <text x={0} y={-254} textAnchor="middle" fontSize={44} fontWeight={800} fill="#ffffff" style={FONT}>
                H
            </text>
            <rect x={-30} y={-60} width={60} height={60} fill="#334155" />
        </g>
    );
}

function Sporsmal({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={32} fill="#d97706" />
            <text x={x} y={y + 15} textAnchor="middle" fontSize={44} fontWeight={800} fill="#ffffff" style={FONT}>
                ?
            </text>
        </g>
    );
}

function Veier({ beat }: { beat: number }) {
    const dempet = beat === 2 ? 0.2 : 1;
    const overskrift = [
        'Kritikerne spør: hvem betaler?',
        'Selveierskap: ingen kan tvinges til å hjelpe',
        'Nozick: en nattvekterstat',
    ][Math.min(beat, 2)];
    return (
        <>
            <rect x={0} y={640} width={1600} height={260} fill="#c7d9a8" />
            {/* Veien */}
            <g opacity={dempet}>
                <path d="M 0 800 L 1600 760 L 1600 830 L 0 870 Z" fill="#78716c" />
                <path d="M 0 835 L 1600 795" stroke="#fef3c7" strokeWidth={6} strokeDasharray="40 30" />
                <Kort x={240} y={710} tekst="Veier" str={32} />
                <Sporsmal x={340} y={660} />
            </g>
            <Politi x={560} y={640} />
            <Kort x={560} y={690} tekst="Politi" str={32} />
            {beat === 0 && <Sporsmal x={700} y={430} />}
            <g opacity={dempet}>
                <Sykehus x={960} y={640} />
                <Kort x={960} y={690} tekst="Sykehus" str={32} />
                <Sporsmal x={1110} y={380} />
            </g>
            <g opacity={dempet}>
                <Figur x={1300} y={640} farge="#94a3b8" skala={0.9} />
                <Figur x={1390} y={640} farge="#a8a29e" skala={0.75} />
                <Figur x={1460} y={640} farge="#94a3b8" skala={0.6} />
                <Kort x={1380} y={690} tekst="De fattige" str={32} />
                <Sporsmal x={1380} y={470} />
            </g>
            <Overskrift tekst={overskrift} />
            {beat === 1 && (
                <>
                    <Kort x={800} y={200} tekst="Fellesgoder: ting vi deler" str={40} farge="#fef3c7" kant="#d97706" />
                    <Kort x={800} y={300} tekst="Hvem betaler da?" str={40} />
                </>
            )}
            {beat === 2 && (
                <>
                    <circle cx={560} cy={540} r={190} fill="none" stroke="#1e3a8a" strokeWidth={8} />
                    <Kort x={1000} y={190} tekst="Beskytter bare rettighetene" str={40} farge="#dbeafe" kant="#1e3a8a" />
                    <Kort x={1000} y={280} tekst="og gjør ikke noe mer" str={36} />
                </>
            )}
        </>
    );
}

export function NapLov({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'bastiat';
    return (
        <Flate bakgrunn={modus === 'veier' ? '#e0f2fe' : '#f4efe6'}>
            <g style={FONT}>
                {modus === 'bastiat' ? <Bastiat beat={beat} /> : <Veier beat={beat} />}
            </g>
        </Flate>
    );
}
