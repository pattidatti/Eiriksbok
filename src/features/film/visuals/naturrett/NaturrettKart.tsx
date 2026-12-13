import { memo, useMemo } from 'react';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Kartene i filmen om naturretten.
 * «revolusjon»: Locke i England, uavhengighetserklæringen og grunnloven i USA, Frankrike 1789.
 * «birmingham»: King i Birmingham i Alabama i 1963.
 * «grotius»: religionskrigene i Europa og Grotius i Nederland, havet som er fritt.
 */

type Modus = 'revolusjon' | 'birmingham' | 'grotius';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const HAV = '#bcd7e6';

const UTSNITT: Record<Modus, Utsnitt | undefined> = {
    revolusjon: undefined,
    birmingham: [
        [-99, 25],
        [-71, 40],
    ],
    grotius: [
        [-16, 40],
        [26, 60],
    ],
};

const RAMME: Record<Modus, [LngLat, LngLat]> = {
    revolusjon: [
        [-112, 16],
        [34, 64],
    ],
    birmingham: [
        [-99, 25],
        [-71, 40],
    ],
    grotius: [
        [-16, 40],
        [26, 60],
    ],
};

const ENGLAND = '826';
const USA = '840';
const FRANKRIKE = '250';
const NEDERLAND = '528';

const BIRMINGHAM: LngLat = [-86.8, 33.5];
const LONDON: LngLat = [-1.5, 52.5];
const PARIS: LngLat = [2.4, 46.8];
const NL: LngLat = [5.5, 52.2];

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

function Krone({ x, y, falt }: { x: number; y: number; falt: boolean }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${falt ? 70 : 0})`} opacity={falt ? 0.6 : 1}>
            <path
                d="M -40 20 L -46 -24 L -20 0 L 0 -34 L 20 0 L 46 -24 L 40 20 Z"
                fill="#eab308"
                stroke="#854d0e"
                strokeWidth={4}
            />
        </g>
    );
}

function Sverd({ x, y }: { x: number; y: number }) {
    return (
        <g
            transform={`translate(${x} ${y})`}
            stroke="#475569"
            strokeWidth={7}
            strokeLinecap="round"
        >
            <line x1={-26} y1={-26} x2={26} y2={26} />
            <line x1={26} y1={-26} x2={-26} y2={26} />
            <line x1={-30} y1={14} x2={-14} y2={30} stroke="#78350f" />
            <line x1={30} y1={14} x2={14} y2={30} stroke="#78350f" />
        </g>
    );
}

function Bok({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-60} y={-44} width={120} height={88} rx={8} fill="#7c2d12" />
            <rect x={-52} y={-36} width={104} height={72} rx={4} fill="#fef3c7" />
            <line x1={0} y1={-36} x2={0} y2={36} stroke="#7c2d12" strokeWidth={4} />
        </g>
    );
}

function Brev({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect
                x={-56}
                y={-40}
                width={112}
                height={80}
                rx={6}
                fill="#ffffff"
                stroke="#334155"
                strokeWidth={4}
            />
            <path d="M -56 -40 L 0 6 L 56 -40" fill="none" stroke="#334155" strokeWidth={4} />
        </g>
    );
}

function Revolusjon({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [lx, ly] = p(LONDON);
    const [fx, fy] = p(PARIS);
    return (
        <>
            <Vis vis={beat <= 1}>
                <Krone x={lx - 10} y={ly - 70} falt={beat >= 1} />
                <Kort
                    x={lx - 330}
                    y={ly + 40}
                    tekst={
                        beat >= 1
                            ? 'Locke: folket kan bytte ham ut'
                            : 'Locke: en konge som bryter naturretten?'
                    }
                    str={30}
                    farge="#ffffff"
                    kant="#b45309"
                    tekstFarge="#78350f"
                />
            </Vis>
            <Vis vis={beat >= 2 && beat <= 3}>
                <Kort
                    x={660}
                    y={700}
                    tekst="USA, 1776: uavhengighetserklæringen"
                    str={30}
                    farge="#ffffff"
                    kant="#1d4ed8"
                    tekstFarge="#1e3a8a"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort
                    x={660}
                    y={780}
                    tekst="USA, 1787: grunnloven"
                    str={30}
                    farge="#ffffff"
                    kant="#1d4ed8"
                    tekstFarge="#1e3a8a"
                />
                <Kort
                    x={Math.min(fx + 20, 1190)}
                    y={fy + 150}
                    tekst="Frankrike, 1789: menneskerettighetserklæringen"
                    str={26}
                    farge="#ffffff"
                    kant="#be123c"
                    tekstFarge="#881337"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <circle cx={fx} cy={fy} r={12} fill="#be123c" stroke="#fff" strokeWidth={4} />
            </Vis>
            <Vis vis={beat >= 4}>
                <Kort
                    x={800}
                    y={820}
                    tekst="Menneskerettigheter over statens makt"
                    str={36}
                    farge="#b45309"
                    kant="#b45309"
                    tekstFarge="#ffffff"
                />
            </Vis>
        </>
    );
}

function Birmingham({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [bx, by] = p(BIRMINGHAM);
    return (
        <>
            <circle cx={bx} cy={by} r={16} fill="#b91c1c" stroke="#fff" strokeWidth={5} />
            <Kort
                x={bx + 40}
                y={by - 70}
                tekst="Birmingham, Alabama, 1963"
                str={34}
                farge="#ffffff"
                kant="#b91c1c"
                tekstFarge="#7f1d1d"
            />
            <Vis vis={beat === 0}>
                <Kort
                    x={bx + 40}
                    y={by + 90}
                    tekst="Martin Luther King: kampanje mot rasediskriminering"
                    str={28}
                    farge="#ffffff"
                    kant="#475569"
                />
            </Vis>
            <Vis vis={beat === 1}>
                <g transform={`translate(${bx + 260} ${by + 150})`}>
                    <rect
                        x={-90}
                        y={-90}
                        width={180}
                        height={180}
                        rx={12}
                        fill="#e2e8f0"
                        stroke="#475569"
                        strokeWidth={5}
                    />
                    {[-60, -20, 20, 60].map((x) => (
                        <rect key={x} x={x - 6} y={-90} width={12} height={180} fill="#475569" />
                    ))}
                </g>
                <Kort
                    x={bx + 260}
                    y={by + 300}
                    tekst="King blir arrestert"
                    str={30}
                    farge="#ffffff"
                    kant="#475569"
                />
            </Vis>
            <Vis vis={beat === 2}>
                {Array.from({ length: 8 }, (_, i) => (
                    <Figur
                        key={i}
                        x={bx - 330 + i * 95}
                        y={by + 300}
                        skala={0.62}
                        farge="#1e293b"
                        hud="#f0c9a0"
                    />
                ))}
                <Kort
                    x={bx + 2}
                    y={by + 360}
                    tekst="Åtte hvite prester kritiserer King"
                    str={30}
                    farge="#ffffff"
                    kant="#475569"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <Brev x={bx + 260} y={by + 160} />
                <Kort
                    x={bx + 260}
                    y={by + 280}
                    tekst="Brev fra fengselet, 16. april 1963"
                    str={30}
                    farge="#ffffff"
                    kant="#475569"
                />
            </Vis>
        </>
    );
}

function Grotius({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [nx, ny] = p(NL);
    const sverd: LngLat[] = [
        [10, 50.5],
        [2.5, 47],
        [15, 48],
        [12, 54],
    ];
    return (
        <>
            <Vis vis={beat === 0}>
                {sverd.map((s, i) => {
                    const [x, y] = p(s);
                    return <Sverd key={i} x={x} y={y} />;
                })}
                <Kort
                    x={800}
                    y={820}
                    tekst="Protestanter mot katolikker"
                    str={34}
                    farge="#ffffff"
                    kant="#475569"
                />
            </Vis>
            <circle cx={nx} cy={ny} r={13} fill="#ea580c" stroke="#fff" strokeWidth={4} />
            <Vis vis={beat >= 1}>
                <Kort
                    x={nx + 300}
                    y={ny - 30}
                    tekst="Hugo Grotius, Nederland"
                    str={32}
                    farge="#ffffff"
                    kant="#ea580c"
                    tekstFarge="#7c2d12"
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Bok x={nx + 230} y={ny + 160} />
                <Kort
                    x={nx + 230}
                    y={ny + 280}
                    tekst="1625: hold volden i krig nede"
                    str={30}
                    farge="#ffffff"
                    kant="#ea580c"
                    tekstFarge="#7c2d12"
                />
                <Kort
                    x={nx + 230}
                    y={ny + 360}
                    tekst="Naturretten binder også stater"
                    str={30}
                    farge="#ffffff"
                    kant="#ea580c"
                    tekstFarge="#7c2d12"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                {[
                    [-11, 47],
                    [-8, 55],
                    [3, 56.5],
                    [-13, 51],
                ].map(([lng, lat], i) => {
                    const [x, y] = p([lng, lat]);
                    return (
                        <g key={i} transform={`translate(${x} ${y})`}>
                            <path d="M -40 0 L 40 0 L 28 22 L -28 22 Z" fill="#475569" />
                            <line x1={0} y1={0} x2={0} y2={-50} stroke="#475569" strokeWidth={5} />
                            <path
                                d="M 4 -48 L 34 -12 L 4 -12 Z"
                                fill="#ffffff"
                                stroke="#475569"
                                strokeWidth={3}
                            />
                        </g>
                    );
                })}
                <Kort
                    x={330}
                    y={720}
                    tekst="1609: havet er fritt for alle"
                    str={32}
                    farge="#0369a1"
                    kant="#0369a1"
                    tekstFarge="#ffffff"
                />
                <Kort
                    x={400}
                    y={810}
                    tekst="Folkerettens far: regler mellom land"
                    str={30}
                    farge="#ffffff"
                    kant="#ea580c"
                    tekstFarge="#7c2d12"
                />
            </Vis>
        </>
    );
}

export function NaturrettKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'revolusjon';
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
        if (modus === 'revolusjon') {
            if (id === ENGLAND) return beat <= 1 ? '#f2c48d' : '#efe3c8';
            if (id === USA) return beat >= 2 ? '#93b4e8' : '#ece6d6';
            if (id === FRANKRIKE) return beat >= 3 ? '#efa4b4' : '#ece6d6';
            return '#ece6d6';
        }
        if (modus === 'birmingham') return id === USA ? '#efe3c8' : '#e2ddd0';
        if (id === NEDERLAND) return beat >= 1 ? '#f5a35c' : '#ece6d6';
        return '#ece6d6';
    };

    const overskrift = {
        revolusjon: [
            'Locke: når kongen bryter tilliten',
            'Locke: folket kan bytte ut den som styrer',
            'Ideene preger USA',
            'USA og Frankrike',
            'Fra naturrett til menneskerettigheter',
        ],
        birmingham: ['USA, 1963', 'Under protestene', 'Kritikk fra prestene', 'Kings svar'],
        grotius: [
            '1600-tallet: religionskrigene',
            'Regler også i krig?',
            'Grotius: ja',
            'Havet er fritt',
        ],
    }[modus];

    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'grotius' && beat >= 3 ? '#9cc8e4' : HAV }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Land geographies={geographies} sti={sti} farge={farge} />
                {modus === 'revolusjon' && <Revolusjon beat={beat} p={p} />}
                {modus === 'birmingham' && <Birmingham beat={beat} p={p} />}
                {modus === 'grotius' && <Grotius beat={beat} p={p} />}
                {modus === 'birmingham' && (
                    <Tekst x={240} y={380} str={40} farge="#475569">
                        USA
                    </Tekst>
                )}
                <Overskrift tekst={overskrift[Math.min(beat, overskrift.length - 1)]} />
            </svg>
            {modus === 'birmingham' && (
                <Oversiktskart
                    utsnitt={UTSNITT.birmingham as Utsnitt}
                    omrade={[
                        [-128, 18],
                        [-62, 54],
                    ]}
                    plassering="nede-hoyre"
                    etikett="USA"
                />
            )}
        </div>
    );
}
