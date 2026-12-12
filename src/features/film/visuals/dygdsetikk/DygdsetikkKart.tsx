import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Kartene i filmen om dygdsetikk.
 * «gresk»: Aristoteles og det greske ordet arete.
 * «comeback»: 1800-tallet med reglene, og comebacket i engelskspråklig filosofi (1958 og 1981).
 */

type Modus = 'gresk' | 'comeback';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const GULL = '#d97706';

const HELLAS: Utsnitt = [
    [12, 33.5],
    [36, 42.5],
];

/** Land der engelsk er hovedspråket (et utvalg), fargelagt i comeback-scenen. */
const ENGELSK = new Set(['826', '372', '840', '124', '036', '554', '36']);

const Land = memo(function Land({
    geographies,
    sti,
    farge,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    farge: (id: string) => string;
}) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={farge(String(g.id))}
                    stroke="#a8a08a"
                    strokeWidth={1.2}
                />
            ))}
        </>
    );
});

function Kniv({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <path
                d={`M ${x - 150} ${y} L ${x + 60} ${y - 26} L ${x + 60} ${y + 14} Z`}
                fill="#cbd5e1"
                stroke="#64748b"
                strokeWidth={3}
            />
            <rect x={x + 60} y={y - 22} width={110} height={34} rx={10} fill="#78350f" />
        </g>
    );
}

function Gresk({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    // Kortene står på havet sør for Hellas.
    const [hx, hy] = p([23.5, 35.4]);
    const overskrift = [
        'Aristoteles',
        'Målet med livet',
        'Dygd heter arete på gresk',
        'Arete: opprinnelig å fungere godt',
    ][Math.min(beat, 3)];
    return (
        <>
            <Vis vis={beat <= 1}>
                <Figur x={hx - 300} y={hy - 20} farge="#7c3aed" skala={1.3} har="#e5e7eb" />
                <Kort x={hx - 300} y={hy + 40} str={30} tekst="Filosofen Aristoteles" />
            </Vis>
            {beat === 0 && (
                <Kort
                    x={hx + 230}
                    y={hy - 60}
                    str={30}
                    tekst="Ikke bare følge regler"
                    farge="#fee2e2"
                    kant="#b45353"
                />
            )}
            {beat === 1 && (
                <Kort
                    x={hx + 250}
                    y={hy - 60}
                    str={30}
                    tekst="Bli et best mulig menneske"
                    farge="#fef3c7"
                    kant={GULL}
                />
            )}
            {beat >= 2 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Kort
                        x={hx}
                        y={hy}
                        str={44}
                        tekst="arete"
                        farge={GULL}
                        kant={GULL}
                        tekstFarge="#fff"
                    />
                    <Tekst x={hx} y={hy + 80} str={30} farge="#1e3a8a" vekt={700}>
                        gresk ord, oversatt med dygd
                    </Tekst>
                </motion.g>
            )}
            {beat >= 3 && (
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Kort
                        x={hx}
                        y={hy + 170}
                        str={32}
                        tekst="Det som får noe til å fungere godt"
                        farge="#fff"
                        kant={GULL}
                    />
                    <Kniv x={hx - 500} y={hy + 170} />
                </motion.g>
            )}
            <Overskrift tekst={overskrift} />
        </>
    );
}

/* -------------------------------------------------------------- comeback */

/** Tidslinja nederst, med brutt akse etter 1800-tallet. */
function xFor(ar: number) {
    if (ar < 1900) return 200 + ((ar - 1800) / 100) * 400;
    return 760 + ((ar - 1950) / 40) * 680;
}

function Tidslinje({ beat }: { beat: number }) {
    const y = 790;
    return (
        <g>
            <rect
                x={60}
                y={y - 90}
                width={B - 120}
                height={180}
                rx={24}
                fill="#ffffff"
                opacity={0.95}
            />
            <line x1={160} y1={y} x2={640} y2={y} stroke="#57534e" strokeWidth={6} />
            <path
                d={`M 640 ${y} l 20 -18 l 20 36 l 20 -18`}
                fill="none"
                stroke="#57534e"
                strokeWidth={6}
            />
            <line x1={700} y1={y} x2={1480} y2={y} stroke="#57534e" strokeWidth={6} />
            <rect
                x={xFor(1800)}
                y={y - 16}
                width={xFor(1899) - xFor(1800)}
                height={32}
                rx={8}
                fill={beat <= 2 ? '#64748b' : '#cbd5e1'}
            />
            <Tekst x={(xFor(1800) + xFor(1899)) / 2} y={y - 34} str={34} farge="#334155">
                1800-tallet
            </Tekst>
            <Vis vis={beat >= 3}>
                <circle cx={xFor(1958)} cy={y} r={18} fill={GULL} stroke="#fff" strokeWidth={4} />
                <Tekst x={xFor(1958)} y={y - 34} str={34} farge="#92400e">
                    1958
                </Tekst>
                <Tekst x={xFor(1958)} y={y + 60} str={26} farge="#44403c" vekt={700}>
                    Anscombe: en artikkel
                </Tekst>
            </Vis>
            <Vis vis={beat >= 4}>
                <circle cx={xFor(1981)} cy={y} r={18} fill={GULL} stroke="#fff" strokeWidth={4} />
                <Tekst x={xFor(1981)} y={y - 34} str={34} farge="#92400e">
                    1981
                </Tekst>
                <Tekst x={xFor(1981)} y={y + 60} str={26} farge="#44403c" vekt={700}>
                    MacIntyre: After Virtue
                </Tekst>
            </Vis>
        </g>
    );
}

function Regelbok({ x, y, tekst, farge }: { x: number; y: number; tekst: string; farge: string }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <rect x={x - 150} y={y - 170} width={300} height={220} rx={14} fill={farge} />
            <rect
                x={x - 134}
                y={y - 154}
                width={268}
                height={188}
                rx={8}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.6}
                strokeWidth={4}
            />
            <Tekst x={x} y={y - 40} str={34} farge="#ffffff">
                {tekst}
            </Tekst>
        </motion.g>
    );
}

function Comeback({ beat }: { beat: number }) {
    const overskrift = [
        '1800-tallet: dygdsetikken i skyggen',
        'Etikk som regler',
        'Kald etikk?',
        'Comebacket, 1958',
        'After Virtue, 1981',
    ][Math.min(beat, 4)];
    return (
        <>
            {beat <= 2 && <rect x={0} y={0} width={B} height={H} fill="#f6f1e7" opacity={0.82} />}
            {beat <= 1 && (
                <g>
                    <Regelbok
                        x={500}
                        y={480}
                        tekst="Guds regler"
                        farge={beat >= 1 ? '#1e3a8a' : '#475569'}
                    />
                    <Regelbok
                        x={820}
                        y={480}
                        tekst="Kants regler"
                        farge={beat >= 1 ? '#7c2d12' : '#475569'}
                    />
                    <Regelbok
                        x={1140}
                        y={480}
                        tekst="Nyttens regler"
                        farge={beat >= 1 ? '#166534' : '#475569'}
                    />
                    <Figur x={1360} y={540} farge={GULL} skala={0.7} />
                    <Tekst x={1360} y={590} str={26} farge="#92400e" vekt={700}>
                        dygdsetikken
                    </Tekst>
                </g>
            )}
            {beat === 2 && (
                <Vis vis>
                    <Kort
                        x={800}
                        y={330}
                        str={36}
                        tekst="Krise: Hva skal jeg gjøre?"
                        farge="#e0f2fe"
                        kant="#0369a1"
                    />
                    <Kort
                        x={800}
                        y={500}
                        str={36}
                        tekst="Hverdag: Hvem bør jeg være?"
                        farge="#fee2e2"
                        kant="#b45353"
                    />
                    <Tekst x={800} y={600} str={30} farge="#44403c" vekt={700}>
                        Mange filosofer: Etikken sa ingenting om hverdagen
                    </Tekst>
                </Vis>
            )}
            {beat >= 3 && (
                <Kort
                    x={800}
                    y={640}
                    str={32}
                    tekst="Filosofi skrevet på engelsk"
                    farge={GULL}
                    kant={GULL}
                    tekstFarge="#fff"
                />
            )}
            <Tidslinje beat={beat} />
            <Overskrift tekst={overskrift} />
        </>
    );
}

export function DygdsetikkKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'gresk';
    const utsnitt = modus === 'gresk' ? HELLAS : undefined;
    const { geographies } = useFilmVerden(utsnitt);
    const proj = useMemo<GeoProjection>(() => {
        if (modus === 'gresk')
            return geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: HELLAS } as never
            );
        return geoNaturalEarth1().fitExtent(
            [
                [40, 130],
                [B - 40, 690],
            ],
            { type: 'Sphere' } as never
        );
    }, [modus]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const uthev = modus === 'gresk' ? beat >= 2 : beat >= 3;
    const farge = (id: string) => {
        if (modus === 'gresk') return id === '300' && uthev ? '#f3d9a4' : '#e4dfd2';
        return uthev && ENGELSK.has(id) ? '#f0b45a' : '#e4dfd2';
    };

    return (
        <div className="absolute inset-0 bg-[#bcd4e4] overflow-hidden">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <g style={{ willChange: 'transform' }}>
                    <Land
                        key={`${modus}-${uthev}`}
                        geographies={geographies}
                        sti={sti}
                        farge={farge}
                    />
                </g>
                {modus === 'gresk' ? <Gresk beat={beat} p={p} /> : <Comeback beat={beat} />}
            </svg>
            {modus === 'gresk' && (
                <Oversiktskart
                    utsnitt={HELLAS}
                    omrade={[
                        [-12, 28],
                        [45, 62],
                    ]}
                    plassering="oppe-venstre"
                    etikett="Europa"
                />
            )}
        </div>
    );
}
