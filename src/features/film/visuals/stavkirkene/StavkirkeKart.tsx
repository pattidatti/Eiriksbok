import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, animate, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';

/**
 * Kart over Sør-Norge: Borgund i Lærdal, Urnes ved Lustrafjorden (årringene og
 * verdensarvlista), og til slutt Heddal i Telemark.
 */

const B = 1600;
const H = 900;
type LngLat = [number, number];

const BORGUND: LngLat = [7.812, 61.047];
const URNES: LngLat = [7.323, 61.298];
const HEDDAL: LngLat = [9.176, 59.58];

interface Utsnitt {
    sv: LngLat;
    no: LngLat;
}
const SOGN: Utsnitt = { sv: [5.2, 60.55], no: [9.6, 61.75] };
const SOR: Utsnitt = { sv: [4.2, 58.4], no: [12.6, 62.4] };

const GRUNN: [LngLat, LngLat] = [
    [3.5, 57.5],
    [13.5, 63.5],
];

interface Vindu {
    x: number;
    y: number;
    w: number;
}

export function StavkirkeKart({ beat, playing }: VisualProps) {
    const { geographies } = useFilmVerden(GRUNN);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [0, 0],
                    [B, H],
                ],
                { type: 'MultiPoint', coordinates: GRUNN } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const vinduFor = (u: Utsnitt): Vindu => {
        const a = p(u.sv);
        const b = p(u.no);
        const w = Math.max(Math.abs(b[0] - a[0]), (Math.abs(b[1] - a[1]) * B) / H);
        return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, w };
    };
    const utsnitt = beat >= 4 ? SOR : SOGN;
    const mål = vinduFor(utsnitt);
    const [vindu, setVindu] = useState<Vindu>(mål);
    const naa = useRef(vindu);
    useEffect(() => {
        const fra = naa.current;
        if (fra.x === mål.x && fra.y === mål.y && fra.w === mål.w) return;
        const c = animate(0, 1, {
            duration: playing ? 2.4 : 0.01,
            ease: 'easeInOut',
            onUpdate: (k) => {
                const w = Math.exp(Math.log(fra.w) + (Math.log(mål.w) - Math.log(fra.w)) * k);
                const ny = { x: fra.x + (mål.x - fra.x) * k, y: fra.y + (mål.y - fra.y) * k, w };
                naa.current = ny;
                setVindu(ny);
            },
        });
        return () => c.stop();
    }, [mål.x, mål.y, mål.w, playing]);

    const kk = B / vindu.w;
    const kartTransform = `translate(${B / 2} ${H / 2}) scale(${kk}) translate(${-vindu.x} ${-vindu.y})`;
    const skjerm = (ll: LngLat): [number, number] => {
        const [x, y] = p(ll);
        return [B / 2 + (x - vindu.x) * kk, H / 2 + (y - vindu.y) * kk];
    };
    const [bx, by] = skjerm(BORGUND);
    const [ux, uy] = skjerm(URNES);
    const [hx, hy] = skjerm(HEDDAL);
    const vid = beat >= 4;
    const overskrift = OVERSKRIFTER[Math.min(beat, OVERSKRIFTER.length - 1)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bcd4e4' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <g transform={kartTransform} style={{ willChange: 'transform' }}>
                    <Land geographies={geographies} sti={sti} />
                </g>
                {/* Borgund */}
                <g transform={`translate(${bx} ${by})`}>
                    <Kirkemerke farge="#7c2d12" stor={beat === 0} />
                    <Etikett
                        tekst={vid ? 'Borgund' : 'Borgund, Lærdal'}
                        x={30}
                        y={vid ? 50 : 60}
                        anker="start"
                    />
                </g>
                {/* Urnes */}
                {beat >= 1 && (
                    <motion.g
                        transform={`translate(${ux} ${uy})`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {beat === 3 && (
                            <circle
                                r={70}
                                fill="#eab308"
                                fillOpacity={0.2}
                                stroke="#a16207"
                                strokeWidth={7}
                                strokeDasharray="16 9"
                            />
                        )}
                        <Kirkemerke farge="#b45309" stor={beat >= 1 && beat <= 3} />
                        <Etikett
                            tekst={vid ? 'Urnes' : 'Urnes, ved Lustrafjorden'}
                            x={vid ? -30 : -34}
                            y={vid ? -26 : -46}
                            anker="end"
                        />
                    </motion.g>
                )}
                {beat === 2 && (
                    <Kort
                        x={900}
                        y={700}
                        tittel="Årringene i tømmeret"
                        linje="Trærne felt 1129-1132"
                    >
                        <g transform="translate(70 62)">
                            {[44, 34, 24, 14].map((r) => (
                                <circle
                                    key={r}
                                    r={r}
                                    fill={r === 44 ? '#c98b3c' : 'none'}
                                    stroke="#7a4a20"
                                    strokeWidth={4}
                                />
                            ))}
                        </g>
                    </Kort>
                )}
                {beat === 3 && (
                    <Kort
                        x={900}
                        y={700}
                        tittel="UNESCOs verdensarvliste"
                        linje="hele menneskeheten har ansvar"
                    >
                        <g transform="translate(70 62)">
                            <circle
                                r={44}
                                fill="#eab308"
                                fillOpacity={0.25}
                                stroke="#a16207"
                                strokeWidth={5}
                            />
                            <path
                                d="M -22 4 L -6 20 L 24 -16"
                                fill="none"
                                stroke="#a16207"
                                strokeWidth={8}
                                strokeLinecap="round"
                            />
                        </g>
                    </Kort>
                )}
                {/* Heddal */}
                {vid && (
                    <motion.g
                        transform={`translate(${hx} ${hy})`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: playing ? 2 : 0 }}
                    >
                        <Kirkemerke farge="#1e3a8a" stor />
                        <Etikett
                            tekst="Heddal, Telemark: den største"
                            x={34}
                            y={14}
                            anker="start"
                        />
                    </motion.g>
                )}
                {vid && (
                    <>
                        <Etikett
                            tekst="NORGE"
                            x={skjerm([10.6, 61.4])[0]}
                            y={skjerm([10.6, 61.4])[1]}
                            farge="#a8a29e"
                        />
                        <Etikett
                            tekst="Nordsjøen"
                            x={skjerm([4.6, 59.0])[0]}
                            y={skjerm([4.6, 59.0])[1]}
                            farge="#1e40af"
                        />
                    </>
                )}
                {!vid && (
                    <Etikett
                        tekst="Sognefjorden"
                        x={skjerm([6.7, 61.1])[0]}
                        y={skjerm([6.7, 61.1])[1] + 70}
                        farge="#1e40af"
                    />
                )}
            </svg>
            <AnimatePresence mode="wait">
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: '5%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-3xl shadow-xl"
                        style={{ background: '#ffffff' }}
                    >
                        {overskrift}
                    </div>
                </motion.div>
            </AnimatePresence>
            <Oversiktskart
                utsnitt={[utsnitt.sv, utsnitt.no]}
                omrade={[
                    [3, 57.5],
                    [26, 71.5],
                ]}
                synlig={!vid}
                plassering="nede-venstre"
                etikett="Norge"
            />
        </div>
    );
}

const OVERSKRIFTER = [
    'Borgund: kirken i regnet',
    'Urnes: den eldste',
    'Reist tidlig på 1130-tallet',
    'Urnes: verdensarv',
    'Tre stavkirker',
];

const Land = memo(function Land({ geographies, sti }: { geographies: GeoFeature[]; sti: GeoPath }) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill={String(g.id) === '578' ? '#efe3c8' : '#e4ddcc'}
                    stroke="#a8a08a"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                />
            ))}
        </>
    );
});

function Kirkemerke({ farge, stor }: { farge: string; stor: boolean }) {
    const s = stor ? 1.25 : 1;
    return (
        <g transform={`scale(${s})`}>
            <path
                d="M -14 14 L -14 -2 L 0 -22 L 14 -2 L 14 14 Z"
                fill={farge}
                stroke="#ffffff"
                strokeWidth={4}
            />
        </g>
    );
}

function Kort({
    x,
    y,
    tittel,
    linje,
    children,
}: {
    x: number;
    y: number;
    tittel: string;
    linje: string;
    children: ReactNode;
}) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <rect x={x} y={y} width={680} height={124} rx={22} fill="#ffffff" fillOpacity={0.96} />
            <g transform={`translate(${x} ${y})`}>{children}</g>
            <text x={x + 140} y={y + 54} fontSize={38} fontWeight={900} fill="#0f172a">
                {tittel}
            </text>
            <text x={x + 140} y={y + 100} fontSize={32} fontWeight={700} fill="#475569">
                {linje}
            </text>
        </motion.g>
    );
}

function Etikett({
    tekst,
    x,
    y,
    farge = '#0f172a',
    anker = 'middle',
}: {
    tekst: string;
    x: number;
    y: number;
    farge?: string;
    anker?: 'middle' | 'end' | 'start';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={38}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}
