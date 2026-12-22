import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Kort, Overskrift, Pil, Tekst, Vis } from './felles';

/**
 * Kartene i filmen om rettferdig krig.
 * «tradisjon»: fra Augustin i Hippo til Walzer i USA, med en tidsstripe nederst.
 * «kuwait»: Irak hadde invadert Kuwait, 1991. Bakkekrigen: ventet 32 dager, varte 100 timer.
 * «irak»: 2003. USA, Storbritannia og flere land invaderer Irak uten støtte fra FN.
 */

type Modus = 'tradisjon' | 'kuwait' | 'irak';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const HAV = '#bcd7e6';
const LAND = '#ece6d6';

const UTSNITT: Record<Modus, Utsnitt | undefined> = {
    tradisjon: undefined,
    kuwait: [
        [36, 25],
        [54, 38],
    ],
    irak: undefined,
};

const RAMME: Record<Modus, [LngLat, LngLat]> = {
    tradisjon: [
        [-108, 14],
        [38, 62],
    ],
    kuwait: [
        [36, 25],
        [54, 38],
    ],
    irak: [
        [-14, 22],
        [62, 59],
    ],
};

const SPANIA = '724';
const NEDERLAND = '528';
const USA = '840';
const IRAK = '368';
const KUWAIT = '414';
const STORBRITANNIA = '826';

const HIPPO: LngLat = [7.77, 36.9];
const SPANIA_P: LngLat = [-3.7, 40.3];
const NL_P: LngLat = [5.3, 52.2];
const USA_P: LngLat = [-98, 39];
const IRAK_P: LngLat = [43.7, 33.2];
const KUWAIT_P: LngLat = [47.6, 29.3];
const LONDON: LngLat = [-1.5, 52.3];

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
                    strokeWidth={1.3}
                />
            ))}
        </>
    );
});

function Punkt({ x, y, farge }: { x: number; y: number; farge: string }) {
    return <circle cx={x} cy={y} r={14} fill={farge} stroke="#ffffff" strokeWidth={5} />;
}

const EPOKER = ['Fra 395', 'Middelalderen', 'Renessansen', 'Religionskrigene', 'I vår tid'];

function Tidsstripe({ beat }: { beat: number }) {
    const aktiv = (i: number) =>
        beat <= 1 ? i === 0 : beat === 2 ? i === 1 || i === 2 : beat === 3 ? i === 3 : i === 4;
    const b = 280;
    return (
        <g>
            {EPOKER.map((e, i) => {
                const x = 100 + i * (b + 10);
                const p = aktiv(i);
                return (
                    <g key={e}>
                        <rect
                            x={x}
                            y={812}
                            width={b}
                            height={62}
                            rx={14}
                            fill={p ? '#b45309' : '#ffffff'}
                            opacity={p ? 1 : 0.85}
                        />
                        <text
                            x={x + b / 2}
                            y={854}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={800}
                            fill={p ? '#ffffff' : '#64748b'}
                            style={{ fontFamily: 'Outfit, Inter, sans-serif' }}
                        >
                            {e}
                        </text>
                    </g>
                );
            })}
        </g>
    );
}

function Tradisjon({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [hx, hy] = p(HIPPO);
    const [sx, sy] = p(SPANIA_P);
    const [nx, ny] = p(NL_P);
    const [ux, uy] = p(USA_P);
    return (
        <>
            <Punkt x={hx} y={hy} farge="#7c2d12" />
            <Vis vis={beat <= 1}>
                <Kort
                    x={hx - 300}
                    y={hy + 100}
                    tekst="Augustin: biskop i Hippo fra 395"
                    str={32}
                    kant="#7c2d12"
                    tekstFarge="#7c2d12"
                />
            </Vis>
            <Vis vis={beat === 1}>
                {Array.from({ length: 10 }, (_, i) => {
                    const a = (i / 10) * Math.PI * 2;
                    return (
                        <path
                            key={i}
                            d={`M ${hx + Math.cos(a) * 52} ${hy + Math.sin(a) * 52} l -9 15 l 18 0 Z`}
                            fill="#1f2937"
                        />
                    );
                })}
                <Kort
                    x={hx - 250}
                    y={hy - 90}
                    tekst="Vandalene beleirer byen"
                    str={32}
                    farge="#1f2937"
                    kant="#1f2937"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Vis vis={beat >= 2}>
                <Punkt x={sx} y={sy} farge="#b91c1c" />
            </Vis>
            <Vis vis={beat === 2}>
                <Kort
                    x={560}
                    y={250}
                    tekst="Middelalderen: Thomas Aquinas bygger videre"
                    str={30}
                    kant="#475569"
                />
                <Kort
                    x={sx - 470}
                    y={sy + 70}
                    tekst="Vitoria, Spania: mot volden mot urfolk i Amerika"
                    str={28}
                    kant="#b91c1c"
                    tekstFarge="#7f1d1d"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <Punkt x={nx} y={ny} farge="#ea580c" />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort
                    x={nx - 420}
                    y={ny - 80}
                    tekst="Grotius, Nederland: regler for alle stater"
                    str={30}
                    kant="#ea580c"
                    tekstFarge="#7c2d12"
                />
            </Vis>
            <Vis vis={beat >= 4}>
                <Punkt x={ux} y={uy} farge="#1d4ed8" />
                <Kort
                    x={ux + 160}
                    y={uy + 110}
                    tekst="Michael Walzer, USA"
                    str={32}
                    kant="#1d4ed8"
                    tekstFarge="#1e3a8a"
                />
            </Vis>
            <Tidsstripe beat={beat} />
        </>
    );
}

function Stolpe({
    y,
    bredde,
    farge,
    etikett,
    verdi,
}: {
    y: number;
    bredde: number;
    farge: string;
    etikett: string;
    verdi: string;
}) {
    return (
        <g>
            <Tekst x={110} y={y + 10} str={30} anker="start" farge="#334155">
                {etikett}
            </Tekst>
            <motion.rect
                x={110}
                y={y + 26}
                height={52}
                rx={10}
                fill={farge}
                initial={{ width: 0 }}
                animate={{ width: bredde }}
                transition={{ duration: 1.2, delay: 0.3 }}
            />
            <Tekst x={110 + bredde + 20} y={y + 64} str={36} anker="start">
                {verdi}
            </Tekst>
        </g>
    );
}

function Kuwait({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [ix, iy] = p(IRAK_P);
    const [kx, ky] = p(KUWAIT_P);
    // 32 dager = 768 timer. Stolpene har samme forhold som 768 mot 100.
    const full = 480;
    return (
        <>
            <Tekst x={ix} y={beat >= 2 ? iy + 150 : iy} str={52} farge="#7c2d12">
                Irak
            </Tekst>
            <Vis vis={beat >= 1}>
                <Tekst x={kx + 150} y={ky + 20} str={44} farge="#9a3412">
                    Kuwait
                </Tekst>
            </Vis>
            <Vis vis={beat === 1}>
                <Pil
                    x1={kx - 20}
                    y1={ky - 30}
                    x2={kx - 120}
                    y2={ky - 250}
                    farge="#1d4ed8"
                    tykk={12}
                />
                <Kort
                    x={ix - 180}
                    y={iy + 210}
                    tekst="Irak hadde invadert Kuwait"
                    str={32}
                    kant="#9a3412"
                    tekstFarge="#7c2d12"
                />
                <Kort
                    x={ix - 120}
                    y={iy + 310}
                    tekst="1991: land ledet av USA driver Irak ut"
                    str={32}
                    farge="#1d4ed8"
                    kant="#1d4ed8"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Vis vis={beat >= 2}>
                <rect
                    x={60}
                    y={140}
                    width={860}
                    height={300}
                    rx={26}
                    fill="#ffffff"
                    opacity={0.95}
                />
                <Tekst x={110} y={200} str={36} anker="start">
                    Bakkekrigen i 1991
                </Tekst>
                <Stolpe y={230} bredde={full} farge="#94a3b8" etikett="Ventet" verdi="32 dager" />
                <Stolpe
                    y={325}
                    bredde={Math.round((full * 100) / 768)}
                    farge="#1d4ed8"
                    etikett="Varte"
                    verdi="100 timer"
                />
            </Vis>
        </>
    );
}

function Irak({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [ix, iy] = p(IRAK_P);
    const [lx, ly] = p(LONDON);
    const sporsmal = [
        'Var grunnen god nok?',
        'Var det den egentlige grunnen?',
        'Var krigen siste utvei?',
    ];
    return (
        <>
            <Punkt x={ix} y={iy} farge="#7c2d12" />
            <Tekst x={ix + 10} y={iy + 70} str={44} farge="#7c2d12">
                Irak
            </Tekst>
            <Vis vis={beat === 0}>
                <Pil
                    x1={lx + 30}
                    y1={ly + 20}
                    x2={ix - 40}
                    y2={iy - 20}
                    farge="#1d4ed8"
                    tykk={10}
                />
                <Pil x1={40} y1={430} x2={ix - 50} y2={iy + 10} farge="#1d4ed8" tykk={10} />
                <Kort
                    x={170}
                    y={380}
                    tekst="USA"
                    str={34}
                    farge="#1d4ed8"
                    kant="#1d4ed8"
                    tekstFarge="#ffffff"
                />
                <Kort
                    x={lx - 40}
                    y={ly - 70}
                    tekst="Storbritannia"
                    str={30}
                    kant="#1d4ed8"
                    tekstFarge="#1e3a8a"
                />
                <Kort
                    x={800}
                    y={800}
                    tekst="2003: USA, Storbritannia og flere land invaderer Irak"
                    str={32}
                />
            </Vis>
            <Vis vis={beat === 1}>
                <Kort
                    x={ix - 430}
                    y={iy - 330}
                    tekst="De sa: fjerne masseødeleggelsesvåpen"
                    str={32}
                    kant="#475569"
                />
                <Kort
                    x={ix - 430}
                    y={iy - 230}
                    tekst="De sa: styrte Saddam Hussein"
                    str={32}
                    kant="#475569"
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Kort
                    x={ix - 430}
                    y={iy - 330}
                    tekst="Ingen støtte fra FN"
                    str={36}
                    farge="#b91c1c"
                    kant="#b91c1c"
                    tekstFarge="#ffffff"
                />
                <Kort
                    x={ix - 430}
                    y={iy - 230}
                    tekst="Store norske leksikon: ulovlig etter lovene mellom land"
                    str={32}
                    kant="#b91c1c"
                    tekstFarge="#7f1d1d"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort
                    x={ix - 430}
                    y={iy - 280}
                    tekst="Masseødeleggelsesvåpen funnet: ingen"
                    str={36}
                    farge="#1f2937"
                    kant="#1f2937"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Vis vis={beat >= 4}>
                {sporsmal.map((s, i) => (
                    <Kort
                        key={s}
                        x={520}
                        y={520 + i * 100}
                        tekst={s}
                        str={36}
                        kant="#b45309"
                        tekstFarge="#78350f"
                    />
                ))}
            </Vis>
        </>
    );
}

export function RettferdigKrigKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'tradisjon';
    const { geographies } = useFilmVerden(UTSNITT[modus]);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: RAMME[modus] } as never
            ),
        [modus]
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const farge = (id: string) => {
        if (modus === 'tradisjon') {
            if (id === SPANIA && beat === 2) return '#f2b8a8';
            if (id === NEDERLAND && beat === 3) return '#f5a35c';
            if (id === USA && beat >= 4) return '#93b4e8';
            return LAND;
        }
        if (modus === 'kuwait') {
            if (id === IRAK) return '#e9c48f';
            if (id === KUWAIT) return beat >= 1 ? '#f59e5b' : '#e2ddd0';
            return '#e2ddd0';
        }
        if (id === IRAK) return '#e9c48f';
        if (id === STORBRITANNIA && beat === 0) return '#93b4e8';
        return LAND;
    };

    const overskrift = {
        tradisjon: [
            'Tradisjonen: 1600 år',
            'Augustin skriver Guds stat',
            'Aquinas og Vitoria bygger videre',
            'Hugo Grotius',
            'I vår tid',
        ],
        kuwait: ['To kriger i Irak', 'Kuwait, 1991', 'Ventet mot faktisk'],
        irak: [
            'Irak, 2003',
            'Grunnene de oppga',
            'Uten FN',
            'Det som aldri ble funnet',
            'Bruk kravene selv',
        ],
    }[modus];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Land geographies={geographies} sti={sti} farge={farge} />
                {modus === 'tradisjon' && <Tradisjon beat={beat} p={p} />}
                {modus === 'kuwait' && <Kuwait beat={beat} p={p} />}
                {modus === 'irak' && <Irak beat={beat} p={p} />}
                <Overskrift tekst={overskrift[Math.min(beat, overskrift.length - 1)]} />
            </svg>
            {modus === 'kuwait' && (
                <Oversiktskart
                    utsnitt={UTSNITT.kuwait as Utsnitt}
                    omrade={[
                        [10, 10],
                        [70, 50],
                    ]}
                    plassering="nede-hoyre"
                    etikett="Midtøsten"
                />
            )}
        </div>
    );
}
