import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Lapp } from './Lapp';

/**
 * Kart over Europa og Norge.
 * «europa»: de kjente modernistiske bøkene i Europa i 1920-årene (høymodernismen).
 * «norge»: de første norske sporene på 1890-tallet, og nyromantikken.
 * «brekke»: etter krigen, Paal Brekke og «Det golde landet» (1949).
 */

type Modus = 'europa' | 'norge' | 'brekke';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const NORGE = '578';

const RAMMER: Record<Modus, [LngLat, LngLat]> = {
    europa: [
        [-12, 36],
        [34, 70],
    ],
    norge: [
        [-14, 54],
        [32, 71.3],
    ],
    brekke: [
        [-14, 54],
        [32, 71.3],
    ],
};

/** Hvor kartet tegnes: Europa får venstre del, så bokpanelet står til høyre. */
const FLATE: Record<Modus, [[number, number], [number, number]]> = {
    europa: [
        [20, 20],
        [1020, 880],
    ],
    norge: [
        [40, 40],
        [1560, 860],
    ],
    brekke: [
        [40, 40],
        [1560, 860],
    ],
};

export function ModernismenKart({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'europa';
    const ramme = RAMMER[modus];
    const { geographies } = useFilmVerden([
        [ramme[0][0] - 4, ramme[0][1] - 4],
        [ramme[1][0] + 4, ramme[1][1] + 2],
    ]);
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(FLATE[modus], {
                type: 'MultiPoint',
                coordinates: ramme,
            } as never),
        [modus, ramme]
    );
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const land = useMemo(
        () =>
            geographies.map((g, i) => ({
                key: i,
                d: sti(g as never) ?? '',
                norge: String(g.id) === NORGE,
            })),
        [geographies, sti]
    );
    const fyll = (norge: boolean) => {
        if (modus === 'europa') return norge ? '#cbd5e1' : '#f3c98b';
        return norge ? '#e8833a' : '#e4ddcb';
    };

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#b9d3e6' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
                <defs>
                    <marker
                        id="pilK"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="4"
                        markerHeight="4"
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill="#7c2d12" />
                    </marker>
                </defs>
                {land.map((l) => (
                    <path
                        key={l.key}
                        d={l.d}
                        fill={fyll(l.norge)}
                        stroke="#9c937c"
                        strokeWidth={1.5}
                        style={{ transition: 'fill 0.8s' }}
                    />
                ))}
                {modus === 'europa' && <Europa beat={beat} p={p} />}
                {modus === 'norge' && <Norge beat={beat} p={p} />}
                {modus === 'brekke' && <Brekke beat={beat} p={p} />}
            </svg>
        </div>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: React.ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** En bok som et kort: tittel, hvem, år. */
function Bok({
    x,
    y,
    tittel,
    hvem,
    ar,
    farge,
    forsinkelse = 0,
    sporsmal = false,
}: {
    x: number;
    y: number;
    tittel: string;
    hvem: string;
    ar: string;
    farge: string;
    forsinkelse?: number;
    sporsmal?: boolean;
}) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            <rect
                x={x}
                y={y}
                width={500}
                height={124}
                rx={16}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <rect x={x} y={y} width={22} height={124} rx={6} fill={farge} />
            <text x={x + 46} y={y + 52} fontSize={36} fontWeight={900} fill="#0f172a">
                {tittel}
            </text>
            <text x={x + 46} y={y + 100} fontSize={28} fontWeight={700} fill="#475569">
                {hvem}, {ar}
            </text>
            {sporsmal && (
                <motion.text
                    x={x + 455}
                    y={y + 88}
                    textAnchor="middle"
                    fontSize={70}
                    fontWeight={900}
                    fill="#b45309"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    ?
                </motion.text>
            )}
        </motion.g>
    );
}

function Europa({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [nx, ny] = p([2, 64.5]);
    const panelX = 1060;
    return (
        <g>
            <Lapp
                x={520}
                y={70}
                tekst="Europa, 1920-årene"
                fs={48}
                fyll="#7c2d12"
                farge="#ffffff"
            />
            {beat === 0 && (
                <Lapp x={nx - 60} y={ny} tekst="Norge: ikke først" fs={34} forsinkelse={0.8} />
            )}
            <rect
                x={panelX - 20}
                y={40}
                width={560}
                height={820}
                rx={24}
                fill="#f8fafc"
                opacity={0.96}
            />
            <text
                x={panelX + 260}
                y={110}
                textAnchor="middle"
                fontSize={38}
                fontWeight={900}
                fill="#0f172a"
            >
                De mest kjente verkene
            </text>
            {beat >= 1 && (
                <>
                    <Bok
                        x={panelX}
                        y={150}
                        tittel="Ulysses"
                        hvem="James Joyce"
                        ar="1922"
                        farge="#1d4ed8"
                        sporsmal={beat >= 4}
                    />
                    <Bok
                        x={panelX}
                        y={290}
                        tittel="The Waste Land"
                        hvem="T. S. Eliot"
                        ar="1922"
                        farge="#0f766e"
                        forsinkelse={0.9}
                        sporsmal={beat >= 4}
                    />
                </>
            )}
            {beat >= 2 && (
                <>
                    <Bok
                        x={panelX}
                        y={430}
                        tittel="Mrs. Dalloway"
                        hvem="Virginia Woolf"
                        ar="1925"
                        farge="#9d174d"
                        forsinkelse={0.3}
                        sporsmal={beat >= 4}
                    />
                    <Bok
                        x={panelX}
                        y={570}
                        tittel="Prosessen"
                        hvem="Franz Kafka"
                        ar="1920-årene"
                        farge="#7c2d12"
                        forsinkelse={1.6}
                        sporsmal={beat >= 4}
                    />
                </>
            )}
            {beat === 3 && (
                <Inn forsinkelse={0.4}>
                    <rect x={panelX} y={715} width={500} height={120} rx={16} fill="#0f172a" />
                    <text
                        x={panelX + 250}
                        y={765}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Høymodernismen
                    </text>
                    <text
                        x={panelX + 250}
                        y={810}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={700}
                        fill="#fde68a"
                    >
                        ca. 1915-1930
                    </text>
                </Inn>
            )}
            {beat >= 4 && (
                <Inn forsinkelse={0.8}>
                    <rect x={panelX} y={710} width={500} height={64} rx={16} fill="#fee2e2" />
                    <text
                        x={panelX + 250}
                        y={753}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill="#7f1d1d"
                    >
                        Mange: irriterende
                    </text>
                    <rect x={panelX} y={786} width={500} height={64} rx={16} fill="#ccfbf1" />
                    <text
                        x={panelX + 250}
                        y={829}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={800}
                        fill="#134e4a"
                    >
                        Andre: spennende
                    </text>
                </Inn>
            )}
        </g>
    );
}

function Norge({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [nx, ny] = p([12, 64.6]);
    const [hx, hy] = p([-8, 64.5]);
    return (
        <g>
            <Lapp x={nx + 30} y={ny + 30} tekst="Norge" fs={44} fyll="#7c2d12" farge="#ffffff" />
            <AnimatePresence mode="wait">
                {beat === 0 && (
                    <Inn key="n0" forsinkelse={0.3}>
                        <rect
                            x={hx - 290}
                            y={hy - 150}
                            width={580}
                            height={250}
                            rx={22}
                            fill="#ffffff"
                        />
                        <text
                            x={hx}
                            y={hy - 85}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={800}
                            fill="#475569"
                        >
                            Første modernistiske trekk
                        </text>
                        <text
                            x={hx}
                            y={hy - 15}
                            textAnchor="middle"
                            fontSize={56}
                            fontWeight={900}
                            fill="#c2410c"
                        >
                            1890-tallet
                        </text>
                        <text
                            x={hx}
                            y={hy + 55}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={700}
                            fill="#475569"
                        >
                            Europas kjente verk: 1920-årene
                        </text>
                    </Inn>
                )}
                {beat === 1 && (
                    <Inn key="n1">
                        {[
                            ['Knut Hamsun', 'romanen «Sult»'],
                            ['Sigbjørn Obstfelder', 'dikt'],
                            ['Kristofer Uppdal', 'dikt'],
                        ].map(([navn, verk], i) => (
                            <motion.g
                                key={navn}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + i * 0.8 }}
                            >
                                <rect
                                    x={hx - 290}
                                    y={hy - 250 + i * 150}
                                    width={580}
                                    height={124}
                                    rx={20}
                                    fill="#ffffff"
                                    stroke="#c2410c"
                                    strokeWidth={5}
                                />
                                <text
                                    x={hx}
                                    y={hy - 198 + i * 150}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={900}
                                    fill="#0f172a"
                                >
                                    {navn}
                                </text>
                                <text
                                    x={hx}
                                    y={hy - 150 + i * 150}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={700}
                                    fill="#475569"
                                >
                                    {verk}
                                </text>
                            </motion.g>
                        ))}
                    </Inn>
                )}
                {beat >= 2 && (
                    <Inn key="n2" forsinkelse={0.2}>
                        <circle
                            cx={hx - 110}
                            cy={hy - 40}
                            r={190}
                            fill="#fde68a"
                            opacity={0.85}
                            stroke="#b45309"
                            strokeWidth={5}
                        />
                        <circle
                            cx={hx + 110}
                            cy={hy - 40}
                            r={190}
                            fill="#99f6e4"
                            opacity={0.75}
                            stroke="#0f766e"
                            strokeWidth={5}
                        />
                        <text
                            x={hx - 180}
                            y={hy - 30}
                            textAnchor="middle"
                            fontSize={26}
                            fontWeight={900}
                            fill="#78350f"
                        >
                            Nyromantikken
                        </text>
                        <text
                            x={hx + 190}
                            y={hy - 30}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={900}
                            fill="#134e4a"
                        >
                            Modernismen
                        </text>
                        <Lapp
                            x={hx}
                            y={hy + 210}
                            tekst="Henger tett sammen"
                            fs={36}
                            fyll="#0f172a"
                            farge="#ffffff"
                            forsinkelse={0.8}
                        />
                    </Inn>
                )}
            </AnimatePresence>
        </g>
    );
}

function Brekke({ beat, p }: { beat: number; p: (ll: LngLat) => [number, number] }) {
    const [hx, hy] = p([-6, 64.5]);
    const [bx, by] = p([10.5, 60.3]);
    return (
        <g>
            <Lapp
                x={800}
                y={70}
                tekst="Etter andre verdenskrig"
                fs={46}
                fyll="#0f172a"
                farge="#ffffff"
            />
            {beat === 1 && (
                <Inn forsinkelse={0.2}>
                    <rect
                        x={hx - 300}
                        y={hy - 220}
                        width={600}
                        height={170}
                        rx={20}
                        fill="#ffffff"
                        stroke="#1d4ed8"
                        strokeWidth={5}
                    />
                    <text
                        x={hx}
                        y={hy - 165}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill="#1d4ed8"
                    >
                        Romaner
                    </text>
                    <text
                        x={hx}
                        y={hy - 110}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        Johan Borgen, Tarjei Vesaas
                    </text>
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.6 }}
                    >
                        <rect
                            x={hx - 300}
                            y={hy - 20}
                            width={600}
                            height={220}
                            rx={20}
                            fill="#ffffff"
                            stroke="#0f766e"
                            strokeWidth={5}
                        />
                        <text
                            x={hx}
                            y={hy + 35}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={800}
                            fill="#0f766e"
                        >
                            Dikt
                        </text>
                        <text
                            x={hx}
                            y={hy + 90}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill="#0f172a"
                        >
                            Claes Gill, Paal Brekke,
                        </text>
                        <text
                            x={hx}
                            y={hy + 140}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={900}
                            fill="#0f172a"
                        >
                            Gunvor Hofmo
                        </text>
                    </motion.g>
                </Inn>
            )}
            {beat >= 2 && (
                <Inn forsinkelse={0.3}>
                    <rect x={bx - 20} y={by - 90} width={360} height={110} rx={14} fill="#1e293b" />
                    <text
                        x={bx + 160}
                        y={by - 40}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Skyggefektning
                    </text>
                    <text
                        x={bx + 160}
                        y={by + 2}
                        textAnchor="middle"
                        fontSize={26}
                        fontWeight={700}
                        fill="#cbd5e1"
                    >
                        Paal Brekke, 1949
                    </text>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn forsinkelse={0.2}>
                    <rect
                        x={hx - 270}
                        y={hy - 230}
                        width={540}
                        height={110}
                        rx={14}
                        fill="#ffffff"
                        stroke="#0f766e"
                        strokeWidth={5}
                    />
                    <text
                        x={hx}
                        y={hy - 180}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        The Waste Land
                    </text>
                    <text
                        x={hx}
                        y={hy - 140}
                        textAnchor="middle"
                        fontSize={26}
                        fontWeight={700}
                        fill="#475569"
                    >
                        T. S. Eliot, 1922
                    </text>
                    <motion.path
                        d={`M ${hx + 150} ${hy - 115} Q ${hx + 330} ${hy + 40} ${bx - 30} ${by + 110}`}
                        fill="none"
                        stroke="#7c2d12"
                        strokeWidth={8}
                        markerEnd="url(#pilK)"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.4, delay: 0.6 }}
                    />
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.8 }}
                    >
                        <rect
                            x={bx - 20}
                            y={by + 60}
                            width={360}
                            height={110}
                            rx={14}
                            fill="#7c2d12"
                        />
                        <text
                            x={bx + 160}
                            y={by + 110}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={900}
                            fill="#ffffff"
                        >
                            Det golde landet
                        </text>
                        <text
                            x={bx + 160}
                            y={by + 150}
                            textAnchor="middle"
                            fontSize={24}
                            fontWeight={700}
                            fill="#fed7aa"
                        >
                            oversatt av Brekke, 1949
                        </text>
                    </motion.g>
                </Inn>
            )}
            {beat >= 4 && (
                <Lapp
                    x={hx - 150}
                    y={hy + 60}
                    tekst="1950-tallet: Brekke leder an"
                    fs={36}
                    fyll="#0f172a"
                    farge="#ffffff"
                    forsinkelse={0.4}
                />
            )}
        </g>
    );
}
