import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';

/**
 * Kart over Europa: Holberg fra Bergen.
 * Beat 0: Bergen. 1: skolen brenner, reisen til København. 2: Danmark-Norge som ett rike.
 * 3: Oxford og London. 4: Nederland, Tyskland, Paris og Roma.
 * Reisene vises som steder uten piler, fordi artikkelen ikke sier i hvilken rekkefølge.
 */

type LngLat = [number, number];

const B = 1600;
const H = 900;

const BERGEN: LngLat = [5.32, 60.39];
const KOBENHAVN: LngLat = [12.57, 55.68];
const OXFORD: LngLat = [-1.26, 51.75];
const LONDON: LngLat = [-0.13, 51.51];
const PARIS: LngLat = [2.35, 48.86];
const ROMA: LngLat = [12.5, 41.9];

/** Sjøveien Bergen - København, langs kysten og gjennom Skagerrak og Kattegat. */
const SJOVEI: LngLat[] = [
    BERGEN,
    [4.5, 59.3],
    [5.6, 58.0],
    [8.0, 57.6],
    [10.6, 57.9],
    [11.5, 57.1],
    [12.1, 56.2],
    KOBENHAVN,
];

const RAMME: [LngLat, LngLat] = [
    [-6, 41],
    [28, 61.5],
];

const RIKET = ['578', '208'];
const BESOKT = ['528', '276'];

const LAPPER = [
    'Bergen, 1684',
    'Skolen brenner: til København',
    'Norge og Danmark: ett rike',
    'Reiser: bodde i Oxford og London',
    'Reiser: besøkte flere land',
];

function Nal({ x, y, farge = '#b91c1c' }: { x: number; y: number; farge?: string }) {
    return (
        <g>
            <circle cx={x} cy={y} r={26} fill={farge} opacity={0.25} />
            <circle cx={x} cy={y} r={13} fill={farge} stroke="#ffffff" strokeWidth={4} />
        </g>
    );
}

function Merke({
    x,
    y,
    tekst,
    fs = 40,
    fyll = '#ffffff',
    farge = '#0f172a',
    forsinkelse = 0,
}: {
    x: number;
    y: number;
    tekst: string;
    fs?: number;
    fyll?: string;
    farge?: string;
    forsinkelse?: number;
}) {
    const b = tekst.length * fs * 0.6 + fs * 1.2;
    const h = fs * 1.6;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            <rect x={x - b / 2} y={y - h / 2} width={b} height={h} rx={h / 3} fill={fyll} />
            <text
                x={x}
                y={y + fs * 0.36}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={800}
                fill={farge}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

export function OpplysningKart({ beat }: VisualProps) {
    const { geographies } = useFilmVerden([
        [-20, 36],
        [42, 68],
    ]);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [60, 190],
                    [B - 60, H - 40],
                ],
                { type: 'MultiPoint', coordinates: RAMME } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const land = useMemo(
        () =>
            geographies.map((g, i) => ({
                key: i,
                d: sti(g as never) ?? '',
                id: String(g.id),
            })),
        [geographies, sti]
    );
    const sjovei = useMemo(() => {
        const pts = SJOVEI.map((ll) => proj(ll) as [number, number]);
        return 'M ' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ');
    }, [proj]);

    const fyll = (id: string) => {
        if (beat >= 2 && RIKET.includes(id)) return '#f59e0b';
        if (beat >= 4 && BESOKT.includes(id)) return '#c4b5fd';
        return '#e7e0cc';
    };

    const [bx, by] = p(BERGEN);
    const [kx, ky] = p(KOBENHAVN);
    const [ox, oy] = p(OXFORD);
    const [lx, ly] = p(LONDON);
    const [px, py] = p(PARIS);
    const [rx, ry] = p(ROMA);
    const lapp = LAPPER[Math.min(beat, LAPPER.length - 1)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#b9d3e6' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
                {land.map((l) => (
                    <path
                        key={l.key}
                        d={l.d}
                        fill={fyll(l.id)}
                        stroke="#9c937c"
                        strokeWidth={1.5}
                        style={{ transition: 'fill 0.8s' }}
                    />
                ))}

                {/* Sjøveien til København */}
                {beat >= 1 && (
                    <motion.path
                        d={sjovei}
                        fill="none"
                        stroke="#7f1d1d"
                        strokeWidth={7}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 2.2, delay: 0.8 }}
                    />
                )}

                <Nal x={bx} y={by} />
                <Merke
                    x={bx - 230}
                    y={by + 6}
                    tekst={beat === 0 ? 'Bergen, 1684' : 'Bergen'}
                    fyll="#7f1d1d"
                    farge="#ffffff"
                />

                {beat === 1 && (
                    <motion.g
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <path
                            d={`M ${bx + 40} ${by - 10} q -26 -40 0 -80 q 6 30 22 36 q 4 -22 16 -34 q 22 44 -4 78 z`}
                            fill="#f97316"
                            stroke="#c2410c"
                            strokeWidth={3}
                        />
                    </motion.g>
                )}
                {beat === 1 && (
                    <Merke
                        x={bx - 230}
                        y={by + 86}
                        tekst="Latinskolen brant, 1702"
                        fs={32}
                        fyll="#fff7ed"
                        farge="#9a3412"
                        forsinkelse={0.4}
                    />
                )}

                {beat >= 1 && <Nal x={kx} y={ky} />}
                {beat >= 1 && (
                    <Merke
                        x={kx + 190}
                        y={ky + 70}
                        tekst="København"
                        forsinkelse={beat === 1 ? 2.4 : 0}
                    />
                )}

                {beat >= 2 && (
                    <Merke
                        x={kx + 230}
                        y={ky - 160}
                        tekst="Danmark-Norge"
                        fs={36}
                        fyll="#92400e"
                        farge="#ffffff"
                        forsinkelse={beat === 2 ? 0.8 : 0}
                    />
                )}
                {beat === 2 && (
                    <Merke
                        x={kx + 230}
                        y={ky + 160}
                        tekst="Hovedstad: København"
                        fs={32}
                        fyll="#fef3c7"
                        farge="#78350f"
                        forsinkelse={1.4}
                    />
                )}

                {beat >= 3 && (
                    <>
                        <Nal x={ox} y={oy} farge="#1d4ed8" />
                        <Nal x={lx} y={ly} farge="#1d4ed8" />
                        <Merke
                            x={ox - 210}
                            y={oy - 70}
                            tekst="Oxford og London"
                            fs={34}
                            fyll="#1e3a8a"
                            farge="#ffffff"
                        />
                    </>
                )}
                {beat >= 4 && (
                    <>
                        <Nal x={px} y={py} farge="#6d28d9" />
                        <Merke
                            x={px - 140}
                            y={py + 50}
                            tekst="Paris"
                            fs={34}
                            fyll="#4c1d95"
                            farge="#ffffff"
                            forsinkelse={0.4}
                        />
                        <Nal x={rx} y={ry} farge="#6d28d9" />
                        <Merke
                            x={rx - 150}
                            y={ry + 10}
                            tekst="Roma"
                            fs={34}
                            fyll="#4c1d95"
                            farge="#ffffff"
                            forsinkelse={1.0}
                        />
                        <Merke
                            x={p([5.4, 52.6])[0] - 30}
                            y={p([5.4, 52.6])[1] - 60}
                            tekst="Nederland"
                            fs={30}
                            fyll="#ede9fe"
                            farge="#4c1d95"
                            forsinkelse={1.6}
                        />
                        <Merke
                            x={p([10.4, 50.6])[0] + 20}
                            y={p([10.4, 50.6])[1]}
                            tekst="Tyskland"
                            fs={30}
                            fyll="#ede9fe"
                            farge="#4c1d95"
                            forsinkelse={2.0}
                        />
                        <text
                            x={B - 60}
                            y={H - 30}
                            textAnchor="end"
                            fontSize={26}
                            fontWeight={600}
                            fill="#334155"
                        >
                            Kartet viser dagens grenser
                        </text>
                    </>
                )}
            </svg>
            <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={lapp}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-4xl shadow-xl"
                        style={{ background: 'rgba(255,255,255,0.92)' }}
                    >
                        {lapp}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
