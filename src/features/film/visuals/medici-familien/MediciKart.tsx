import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Kart over Italia (og Hellas i bakkant).
 *
 * «italia»: renessansen, antikken (Hellas og Roma), Italia tidlig på 1400-tallet og Firenze som
 * republikk.
 * «napoli»: krisen etter 1478. Paven i Roma blir fiende, og Lorenzo reiser alene til kong
 * Ferdinand i Napoli. Ruta er ikke kjent, så den tegnes som en bue, ikke som en vei.
 */

const B = 1600;
const H = 900;
type LngLat = [number, number];
type Modus = 'italia' | 'napoli';

const FIRENZE: LngLat = [11.25, 43.77];
const ROMA: LngLat = [12.5, 41.9];
const NAPOLI: LngLat = [14.27, 40.85];
const ATHEN: LngLat = [23.73, 37.98];

const ITALIA = 380;
const HELLAS = 300;

const UTSNITT: [LngLat, LngLat] = [
    [3.5, 35],
    [26.5, 47.6],
];

const OVERSKRIFTER: Record<Modus, string[]> = {
    italia: [
        'Renessansen betyr «gjenfødelse»',
        'Kunnskap fra oldtidens Hellas og Roma',
        'Renessansen starter i Italia',
        'Firenze: en republikk',
    ],
    napoli: [
        "Lorenzo de' Medici, leder fra 1469",
        'Krise etter angrepet i domkirken',
        'Lorenzo reiser alene til Napoli',
        'Besøket løser krisen',
    ],
};

function Kort({
    x,
    y,
    linjer,
    farge,
    str = 40,
    forsinkelse = 0,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge: string;
    str?: number;
    forsinkelse?: number;
}) {
    const bredde = Math.max(...linjer.map((l, i) => l.length * str * (i === 0 ? 0.6 : 0.52))) + 44;
    const hoyde = 22 + linjer.length * str * 1.18;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            <rect
                x={x - bredde / 2}
                y={y - hoyde / 2}
                width={bredde}
                height={hoyde}
                rx={16}
                fill="#ffffff"
                fillOpacity={0.96}
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x}
                    y={y - hoyde / 2 + 14 + str * (i + 0.92) * 1.12}
                    textAnchor="middle"
                    fontSize={i === 0 ? str : str * 0.85}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? '#0f172a' : '#475569'}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

function Prikk({ x, y, farge, r = 14 }: { x: number; y: number; farge: string; r?: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={r + 6} fill="#ffffff" />
            <circle cx={x} cy={y} r={r} fill={farge} />
        </g>
    );
}

export function MediciKart({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'italia';
    const { geographies } = useFilmVerden([
        [3.5, 35],
        [26.5, 47.6],
    ]);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: UTSNITT } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const [fx, fy] = p(FIRENZE);
    const [rx, ry] = p(ROMA);
    const [nx, ny] = p(NAPOLI);
    const [ax, ay] = p(ATHEN);

    const italiaFarge = (() => {
        if (modus === 'italia') return beat >= 2 ? '#e7b77a' : '#e7dcc6';
        return '#e7b77a';
    })();

    // Lorenzos reise: en bue, siden ruta ikke er kjent.
    const bue = `M ${fx} ${fy} Q ${(fx + nx) / 2 + 170} ${(fy + ny) / 2 - 90} ${nx} ${ny}`;

    const overskrift = OVERSKRIFTER[modus][Math.min(beat, 3)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#a9cbe3' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <rect x={0} y={0} width={B} height={H} fill="#a9cbe3" />
                {geographies.map((g, i) => {
                    const id = Number(g.id);
                    const fyll =
                        id === ITALIA
                            ? italiaFarge
                            : id === HELLAS && modus === 'italia' && beat === 1
                              ? '#d9c8a5'
                              : '#e7dcc6';
                    return (
                        <path
                            key={`${g.id ?? 'x'}-${i}`}
                            d={sti(g as never) ?? ''}
                            fill={fyll}
                            stroke="#8b7d6b"
                            strokeWidth={1.2}
                            style={{ transition: 'fill 0.8s' }}
                        />
                    );
                })}

                {/* ITALIA */}
                {modus === 'italia' && beat === 1 && (
                    <>
                        <Prikk x={ax} y={ay} farge="#7c5a1e" />
                        <Prikk x={rx} y={ry} farge="#7c5a1e" />
                        <Kort
                            x={ax - 40}
                            y={ay - 330}
                            linjer={['Oldtidens Hellas']}
                            farge="#7c5a1e"
                        />
                        <line
                            x1={ax}
                            y1={ay - 20}
                            x2={ax - 40}
                            y2={ay - 300}
                            stroke="#7c5a1e"
                            strokeWidth={4}
                        />
                        <Kort
                            x={rx - 330}
                            y={ry + 60}
                            linjer={['Oldtidens Roma']}
                            farge="#7c5a1e"
                            forsinkelse={0.4}
                        />
                        <line
                            x1={rx - 18}
                            y1={ry + 6}
                            x2={rx - 200}
                            y2={ry + 50}
                            stroke="#7c5a1e"
                            strokeWidth={4}
                        />
                    </>
                )}
                {modus === 'italia' && beat >= 2 && (
                    <>
                        <Prikk x={fx} y={fy} farge={FARGE.cosimo} r={18} />
                        <Kort
                            x={fx - 330}
                            y={fy - 40}
                            linjer={['Firenze']}
                            farge={FARGE.cosimo}
                            str={46}
                        />
                        <line
                            x1={fx - 24}
                            y1={fy - 6}
                            x2={fx - 215}
                            y2={fy - 34}
                            stroke={FARGE.cosimo}
                            strokeWidth={4}
                        />
                    </>
                )}
                {modus === 'italia' && beat === 2 && (
                    <Kort
                        x={rx + 360}
                        y={ry + 260}
                        linjer={['Italia', 'tidlig på 1400-tallet']}
                        farge="#b45309"
                        forsinkelse={0.3}
                    />
                )}
                {modus === 'italia' && beat === 3 && (
                    <Kort
                        x={fx - 300}
                        y={fy + 200}
                        linjer={['Republikk', 'innbyggerne velger', 'hvem som skal styre']}
                        farge={FARGE.cosimo}
                        forsinkelse={0.3}
                    />
                )}

                {/* NAPOLI */}
                {modus === 'napoli' && (
                    <>
                        <Prikk x={fx} y={fy} farge={FARGE.lorenzo} r={18} />
                        {beat === 0 && (
                            <Kort
                                x={fx - 320}
                                y={fy - 40}
                                linjer={['Firenze', 'Lorenzo leder familien']}
                                farge={FARGE.lorenzo}
                            />
                        )}
                        {beat >= 1 && (
                            <>
                                <Prikk x={rx} y={ry} farge="#7c2d12" r={16} />
                                <Kort
                                    x={rx - 330}
                                    y={ry + 70}
                                    linjer={['Paven i Roma', 'nå en fiende av Firenze']}
                                    farge="#7c2d12"
                                />
                            </>
                        )}
                        {beat === 1 && (
                            <Kort
                                x={fx - 300}
                                y={fy - 60}
                                linjer={['Firenze: farlig krise']}
                                farge="#b91c1c"
                                forsinkelse={0.4}
                            />
                        )}
                        {beat >= 2 && (
                            <>
                                <motion.path
                                    d={bue}
                                    fill="none"
                                    stroke={FARGE.lorenzo}
                                    strokeWidth={7}
                                    strokeLinecap="round"
                                    initial={{ pathLength: beat === 2 && playing ? 0 : 1 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 2.4, ease: 'easeInOut' }}
                                />
                                <Prikk x={nx} y={ny} farge="#0f766e" r={16} />
                                <Kort
                                    x={nx + 320}
                                    y={ny + 110}
                                    linjer={['Napoli', 'kong Ferdinand']}
                                    farge="#0f766e"
                                />
                            </>
                        )}
                        {beat === 2 && (
                            <Kort
                                x={fx + 420}
                                y={fy + 20}
                                linjer={['Lorenzo reiser', 'helt alene']}
                                farge={FARGE.lorenzo}
                                forsinkelse={0.6}
                            />
                        )}
                        {beat === 3 && (
                            <>
                                <Kort
                                    x={nx + 320}
                                    y={ny - 70}
                                    linjer={['Krisen er løst']}
                                    farge="#0f766e"
                                    forsinkelse={0.2}
                                />
                                <Kort
                                    x={fx - 300}
                                    y={fy - 60}
                                    linjer={['Firenze', 'ingen kan utfordre', 'Medici']}
                                    farge={FARGE.lorenzo}
                                    forsinkelse={0.6}
                                />
                            </>
                        )}
                    </>
                )}
            </svg>
            <AnimatePresence mode="wait">
                <div
                    key={overskrift}
                    className="absolute inset-x-0 flex justify-center"
                    style={{ top: '4%' }}
                >
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl px-6 py-2 shadow-xl text-3xl font-black"
                        style={{ background: 'rgba(255,255,255,0.95)', color: '#0f172a' }}
                    >
                        {overskrift}
                    </motion.div>
                </div>
            </AnimatePresence>
        </div>
    );
}
