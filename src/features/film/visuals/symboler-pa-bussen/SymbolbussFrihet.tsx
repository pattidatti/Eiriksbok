import { useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';

/**
 * Debatten om religionsfrihet. «sporsmal»: Norgeskartet og to spørsmål (politibetjent med
 * hijab, lærer med stort kors). «rett»: «Noen mener», FN 1948 over verdenskartet, og
 * Grunnloven § 16 over Norge. «grenser»: «Andre mener», troen inni (kan ingen forby), det du
 * viser utad (kan begrenses), tre vilkår, politiuniformen, og til slutt at folk er uenige.
 */

type Modus = 'sporsmal' | 'rett' | 'grenser';

const B = 1600;
const H = 900;
const NORGE = 578;
const NORGE_UTSNITT: Utsnitt = [
    [4, 57.5],
    [31.5, 71.5],
];

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    return (
        <AnimatePresence>
            {nar && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {children}
                </motion.g>
            )}
        </AnimatePresence>
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <AnimatePresence mode="wait">
            <motion.text
                key={tekst}
                x={B / 2}
                y={88}
                textAnchor="middle"
                fontSize={50}
                fontWeight={800}
                fill="#0f172a"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
            >
                {tekst}
            </motion.text>
        </AnimatePresence>
    );
}

/** Et kort med overskrift og linjer. */
function Kort({
    x,
    y,
    b,
    h,
    tittel,
    linjer,
    kant = '#cbd5e1',
    dempet = false,
    venstreMarg = 26,
    children,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    tittel: string;
    linjer: string[];
    kant?: string;
    dempet?: boolean;
    venstreMarg?: number;
    children?: ReactNode;
}) {
    return (
        <motion.g animate={{ opacity: dempet ? 0.55 : 1 }} transition={{ duration: 0.5 }}>
            <rect
                x={x}
                y={y}
                width={b}
                height={h}
                rx={24}
                fill="#ffffff"
                stroke={kant}
                strokeWidth={5}
            />
            {children}
            <text x={x + venstreMarg} y={y + 50} fontSize={32} fontWeight={800} fill="#0f172a">
                {tittel}
            </text>
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x + venstreMarg}
                    y={y + 96 + i * 40}
                    fontSize={30}
                    fontWeight={600}
                    fill="#334155"
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

/* ---------- Figurer ---------- */

function Hijab({ x, y, r }: { x: number; y: number; r: number }) {
    return (
        <g>
            <path
                d={`M ${x - r * 1.25} ${y + r * 1.5} C ${x - r * 1.35} ${y - r * 1.5} ${x + r * 1.35} ${y - r * 1.5} ${x + r * 1.25} ${y + r * 1.5} Z`}
                fill="#0f766e"
            />
            <circle cx={x} cy={y + r * 0.05} r={r * 0.72} fill="#c68e6a" />
        </g>
    );
}

function Person({
    x,
    hode,
    kropp,
    hud,
    skala = 1,
    children,
}: {
    x: number;
    hode: number;
    kropp: string;
    hud: string;
    skala?: number;
    children?: ReactNode;
}) {
    const r = 58 * skala;
    const top = hode + r + 12 * skala;
    const b = 125 * skala;
    const bunn = top + 300 * skala;
    return (
        <g>
            <path
                d={`M ${x - b} ${bunn} C ${x - b} ${top + 50 * skala} ${x - 90 * skala} ${top} ${x} ${top} C ${x + 90 * skala} ${top} ${x + b} ${top + 50 * skala} ${x + b} ${bunn} Z`}
                fill={kropp}
            />
            <circle cx={x} cy={hode} r={r} fill={hud} />
            {children}
        </g>
    );
}

function Politi({
    x,
    hode,
    hijab = false,
    skala = 1,
}: {
    x: number;
    hode: number;
    hijab?: boolean;
    skala?: number;
}) {
    const r = 58 * skala;
    return (
        <g>
            <Person
                x={x}
                hode={hode}
                kropp="#1e3a8a"
                hud={hijab ? 'none' : '#c68e6a'}
                skala={skala}
            >
                {!hijab && (
                    <g>
                        <path
                            d={`M ${x - r * 1.05} ${hode - r * 0.45} L ${x - r * 0.9} ${hode - r * 1.25} L ${x + r * 0.9} ${hode - r * 1.25} L ${x + r * 1.05} ${hode - r * 0.45} Z`}
                            fill="#0f172a"
                        />
                        <rect
                            x={x - r * 1.25}
                            y={hode - r * 0.5}
                            width={r * 2.5}
                            height={r * 0.22}
                            rx={r * 0.1}
                            fill="#111827"
                        />
                        <circle cx={x} cy={hode - r * 0.85} r={r * 0.16} fill="#fbbf24" />
                    </g>
                )}
                <rect
                    x={x - 52 * skala}
                    y={hode + 120 * skala}
                    width={104 * skala}
                    height={36 * skala}
                    rx={6 * skala}
                    fill="#ffffff"
                />
                <text
                    x={x}
                    y={hode + 147 * skala}
                    textAnchor="middle"
                    fontSize={26 * skala}
                    fontWeight={900}
                    fill="#1e3a8a"
                >
                    POLITI
                </text>
            </Person>
            {hijab && <Hijab x={x} y={hode} r={r} />}
        </g>
    );
}

function Laerer({ x, hode }: { x: number; hode: number }) {
    return (
        <g>
            <Person x={x} hode={hode} kropp="#16a34a" hud="#f1c9a5">
                <path
                    d={`M ${x - 56} ${hode - 20} C ${x - 60} ${hode - 80} ${x + 60} ${hode - 80} ${x + 56} ${hode - 20} C ${x + 30} ${hode - 50} ${x - 30} ${hode - 50} ${x - 56} ${hode - 20} Z`}
                    fill="#57534e"
                />
                <path
                    d={`M ${x - 40} ${hode + 70} L ${x} ${hode + 150} L ${x + 40} ${hode + 70}`}
                    stroke="#fbbf24"
                    strokeWidth={5}
                    fill="none"
                />
                <g fill="#fbbf24">
                    <rect x={x - 9} y={hode + 150} width={18} height={96} rx={3} />
                    <rect x={x - 34} y={hode + 172} width={68} height={18} rx={3} />
                </g>
            </Person>
            {/* Bok under armen, så hen ser ut som en lærer */}
            <rect
                x={x + 70}
                y={hode + 200}
                width={70}
                height={90}
                rx={6}
                fill="#b91c1c"
                transform={`rotate(-12 ${x + 105} ${hode + 245})`}
            />
        </g>
    );
}

function Sporsmalstegn({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={40} fill="#f59e0b" />
            <text
                x={x}
                y={y + 18}
                textAnchor="middle"
                fontSize={52}
                fontWeight={900}
                fill="#ffffff"
            >
                ?
            </text>
        </g>
    );
}

/* ---------- Kart ---------- */

function useKart(extent: [[number, number], [number, number]]) {
    const grov = useFilmVerden();
    const fin = useFilmVerden(NORGE_UTSNITT);
    return useMemo(() => {
        const verden = geoNaturalEarth1().fitExtent(extent, { type: 'Sphere' } as never);
        const norge = geoMercator().fitExtent(extent, {
            type: 'MultiPoint',
            coordinates: [NORGE_UTSNITT[0], NORGE_UTSNITT[1]],
        } as never);
        return {
            verden: { sti: geoPath(verden), land: grov.geographies ?? [] },
            norge: { sti: geoPath(norge), land: fin.geographies ?? [] },
            /** Hvor «Norge» skrives: inne i Sør-Norge. */
            norgeEtikett: norge([9.5, 61.6]) ?? [0, 0],
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [grov.geographies, fin.geographies]);
}

function Landene({
    sti,
    land,
    farge,
}: {
    sti: ReturnType<typeof geoPath>;
    land: { id?: string | number }[];
    farge: (id: number) => string;
}) {
    return (
        <g>
            {land.map((g, i) => (
                <path
                    key={`${g.id ?? 'x'}-${i}`}
                    d={sti(g as never) ?? ''}
                    fill={farge(Number(g.id))}
                    stroke="#ffffff"
                    strokeWidth={0.8}
                />
            ))}
        </g>
    );
}

/* ---------- Moduser ---------- */

function Sporsmal({ beat }: { beat: number }) {
    const { norge, norgeEtikett } = useKart([
        [60, 150],
        [620, 870],
    ]);
    return (
        <>
            <Overskrift tekst="Hvor mye tro skal vises i det offentlige?" />
            <defs>
                <clipPath id="symbolbuss-norgeramme">
                    <rect x={40} y={140} width={600} height={740} rx={28} />
                </clipPath>
            </defs>
            <rect x={40} y={140} width={600} height={740} rx={28} fill="#dbeafe" />
            <g clipPath="url(#symbolbuss-norgeramme)">
                <Landene
                    sti={norge.sti}
                    land={norge.land}
                    farge={(id) => (id === NORGE ? '#0d9488' : '#e2e8f0')}
                />
            </g>
            <text
                x={norgeEtikett[0]}
                y={norgeEtikett[1]}
                textAnchor="middle"
                fontSize={44}
                fontWeight={800}
                fill="#0f172a"
                stroke="#ffffff"
                strokeWidth={8}
                paintOrder="stroke"
            >
                Norge
            </text>
            <Vis nar={beat === 0}>
                {[
                    { x: 930, y: 330, t: 'Debatt' },
                    { x: 1290, y: 460, t: '?' },
                    { x: 990, y: 620, t: '?' },
                ].map((b) => (
                    <g key={`${b.x}`}>
                        <rect
                            x={b.x - 140}
                            y={b.y - 70}
                            width={280}
                            height={130}
                            rx={36}
                            fill="#ffffff"
                            stroke="#94a3b8"
                            strokeWidth={4}
                        />
                        <path
                            d={`M ${b.x - 70} ${b.y + 58} L ${b.x - 100} ${b.y + 110} L ${b.x - 30} ${b.y + 58} Z`}
                            fill="#ffffff"
                            stroke="#94a3b8"
                            strokeWidth={4}
                            strokeLinejoin="round"
                        />
                        <rect x={b.x - 72} y={b.y + 52} width={44} height={10} fill="#ffffff" />
                        <text
                            x={b.x}
                            y={b.y + 18}
                            textAnchor="middle"
                            fontSize={b.t === '?' ? 70 : 48}
                            fontWeight={800}
                            fill="#475569"
                        >
                            {b.t}
                        </text>
                    </g>
                ))}
            </Vis>
            <Vis nar={beat >= 1}>
                <motion.g animate={{ opacity: beat === 2 ? 0.45 : 1 }}>
                    <Politi x={920} hode={300} hijab />
                    <Sporsmalstegn x={1030} y={210} />
                    <rect
                        x={720}
                        y={710}
                        width={400}
                        height={130}
                        rx={24}
                        fill="#ffffff"
                        stroke="#f59e0b"
                        strokeWidth={5}
                    />
                    <text
                        x={920}
                        y={762}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        Politibetjent:
                    </text>
                    <text
                        x={920}
                        y={806}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={600}
                        fill="#334155"
                    >
                        hijab til uniformen?
                    </text>
                </motion.g>
            </Vis>
            <Vis nar={beat >= 2}>
                <Laerer x={1350} hode={300} />
                <Sporsmalstegn x={1460} y={210} />
                <rect
                    x={1150}
                    y={710}
                    width={400}
                    height={130}
                    rx={24}
                    fill="#ffffff"
                    stroke="#f59e0b"
                    strokeWidth={5}
                />
                <text
                    x={1350}
                    y={762}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    Lærer:
                </text>
                <text
                    x={1350}
                    y={806}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={600}
                    fill="#334155"
                >
                    stort kors på skolen?
                </text>
            </Vis>
        </>
    );
}

function Rett({ beat }: { beat: number }) {
    const { verden, norge, norgeEtikett } = useKart([
        [500, 140],
        [1570, 880],
    ]);
    return (
        <>
            <Overskrift
                tekst={
                    beat === 2
                        ? 'Grunnloven: fri religionsutøvelse'
                        : 'Religionsfrihet: en menneskerett'
                }
            />
            <defs>
                <clipPath id="symbolbuss-kartramme">
                    <rect x={480} y={130} width={1100} height={760} rx={28} />
                </clipPath>
            </defs>
            <rect x={480} y={130} width={1100} height={760} rx={28} fill="#dbeafe" />
            <g clipPath="url(#symbolbuss-kartramme)">
                <motion.g animate={{ opacity: beat <= 1 ? 1 : 0 }} transition={{ duration: 0.8 }}>
                    <Landene sti={verden.sti} land={verden.land} farge={() => '#e7e5e4'} />
                </motion.g>
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: beat === 2 ? 1 : 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <Landene
                        sti={norge.sti}
                        land={norge.land}
                        farge={(id) => (id === NORGE ? '#dc2626' : '#e7e5e4')}
                    />
                    <text
                        x={norgeEtikett[0]}
                        y={norgeEtikett[1]}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={800}
                        fill="#0f172a"
                        stroke="#ffffff"
                        strokeWidth={8}
                        paintOrder="stroke"
                    >
                        Norge
                    </text>
                </motion.g>
            </g>
            <Vis nar={beat === 1}>
                {/* Erklæringen som et ark over kartet */}
                <g>
                    <rect
                        x={880}
                        y={260}
                        width={360}
                        height={460}
                        rx={16}
                        fill="#fffbeb"
                        stroke="#b45309"
                        strokeWidth={5}
                    />
                    <text
                        x={1060}
                        y={340}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#78350f"
                    >
                        FN, 1948
                    </text>
                    <text
                        x={1060}
                        y={430}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        Artikkel 18
                    </text>
                    {[490, 530, 570, 610, 650].map((y, i) => (
                        <rect
                            key={y}
                            x={930}
                            y={y}
                            width={i === 4 ? 160 : 260}
                            height={12}
                            rx={6}
                            fill="#d6d3d1"
                        />
                    ))}
                </g>
            </Vis>
            <Kort
                x={30}
                y={140}
                b={430}
                h={250}
                tittel="Noen mener:"
                linjer={[
                    'alle bør få vise',
                    'troen sin fritt.',
                    'Religionsfrihet er',
                    'en menneskerett.',
                ]}
                kant={beat === 0 ? '#f59e0b' : '#cbd5e1'}
            />
            <Vis nar={beat >= 1}>
                <Kort
                    x={30}
                    y={410}
                    b={430}
                    h={200}
                    tittel="FN, 1948:"
                    linjer={['menneskerettighets-', 'erklæringen,', 'artikkel 18']}
                    kant={beat === 1 ? '#f59e0b' : '#cbd5e1'}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <Kort
                    x={30}
                    y={630}
                    b={430}
                    h={250}
                    tittel="Grunnloven § 16:"
                    linjer={['alle innbyggere i', 'riket har fri', 'religionsutøvelse']}
                    kant="#f59e0b"
                />
            </Vis>
        </>
    );
}

function Glod({ x, y, r, synlig }: { x: number; y: number; r: number; synlig: boolean }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: synlig ? 1 : 0 }}
            transition={{ duration: 0.6 }}
        >
            <circle cx={x} cy={y} r={r} fill="#fde047" opacity={0.35} />
            <circle cx={x} cy={y} r={r * 0.55} fill="#fde047" opacity={0.6} />
            <circle cx={x} cy={y} r={r * 0.25} fill="#fef9c3" />
        </motion.g>
    );
}

const VILKAR = [
    ['Står i en lov'],
    ['Har et rimelig', 'formål'],
    ['Går ikke lenger', 'enn nødvendig'],
];

function Grenser({ beat }: { beat: number }) {
    const tittel =
        beat === 0
            ? 'Nøytrale yrker?'
            : beat <= 3
              ? 'To sider av religionsfriheten'
              : beat === 4
                ? 'Eksempel: politiet'
                : 'Ingen fasit';
    const demp = beat >= 4;
    return (
        <>
            <Overskrift tekst={tittel} />
            {/* Det du viser utad: en ring rundt hele personen */}
            <Vis nar={beat >= 2 && beat <= 4}>
                <ellipse
                    cx={800}
                    cy={440}
                    rx={215}
                    ry={285}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={6}
                    strokeDasharray="18 14"
                />
            </Vis>
            <motion.g animate={{ opacity: beat === 5 ? 0.35 : 1 }}>
                <Politi x={800} hode={250} />
                <Glod x={800} y={560} r={70} synlig={beat >= 1} />
            </motion.g>
            <Kort
                x={40}
                y={170}
                b={450}
                h={260}
                tittel="Andre mener:"
                linjer={['noen yrker bør være', 'helt nøytrale, så alle', 'blir behandlet likt.']}
                kant={beat === 0 ? '#f59e0b' : '#cbd5e1'}
                dempet={beat >= 1 && beat !== 5}
            />
            <Vis nar={beat >= 1 && beat <= 4}>
                <Kort
                    x={1110}
                    y={160}
                    b={450}
                    h={170}
                    tittel="Det du tror inni deg:"
                    linjer={['kan ingen forby']}
                    kant={beat === 1 ? '#f59e0b' : '#cbd5e1'}
                    dempet={demp}
                />
            </Vis>
            <Vis nar={beat >= 2 && beat <= 4}>
                <Kort
                    x={1110}
                    y={350}
                    b={450}
                    h={210}
                    tittel="Det du viser utad:"
                    linjer={['kan begrenses, hvis', 'tre ting er på plass']}
                    kant={beat === 2 ? '#f59e0b' : '#cbd5e1'}
                    dempet={demp}
                />
            </Vis>
            <Vis nar={beat === 3}>
                {VILKAR.map((linjer, i) => (
                    <g key={linjer[0]}>
                        <rect
                            x={40 + i * 520}
                            y={740}
                            width={480}
                            height={130}
                            rx={24}
                            fill="#ffffff"
                            stroke="#f59e0b"
                            strokeWidth={5}
                        />
                        <circle cx={100 + i * 520} cy={805} r={32} fill="#f59e0b" />
                        <text
                            x={100 + i * 520}
                            y={818}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={900}
                            fill="#ffffff"
                        >
                            {i + 1}
                        </text>
                        {linjer.map((l, j) => (
                            <text
                                key={l}
                                x={152 + i * 520}
                                y={linjer.length === 1 ? 816 : 795 + j * 40}
                                fontSize={32}
                                fontWeight={700}
                                fill="#0f172a"
                            >
                                {l}
                            </text>
                        ))}
                    </g>
                ))}
            </Vis>
            <Vis nar={beat === 4}>
                <g>
                    <rect
                        x={40}
                        y={700}
                        width={740}
                        height={170}
                        rx={24}
                        fill="#ffffff"
                        stroke="#dc2626"
                        strokeWidth={5}
                    />
                    <Hijab x={120} y={770} r={38} />
                    <g stroke="#dc2626" strokeWidth={10} strokeLinecap="round">
                        <line x1={180} y1={745} x2={224} y2={789} />
                        <line x1={224} y1={745} x2={180} y2={789} />
                    </g>
                    <text x={260} y={770} fontSize={32} fontWeight={800} fill="#0f172a">
                        Hodeplagg til uniformen:
                    </text>
                    <text x={260} y={812} fontSize={30} fontWeight={600} fill="#334155">
                        kan forbys hos politiet
                    </text>
                    <rect
                        x={820}
                        y={700}
                        width={740}
                        height={170}
                        rx={24}
                        fill="#ffffff"
                        stroke="#16a34a"
                        strokeWidth={5}
                    />
                    <circle cx={900} cy={785} r={42} fill="#fde047" opacity={0.5} />
                    <circle cx={900} cy={785} r={20} fill="#fef08a" />
                    <text x={970} y={770} fontSize={32} fontWeight={800} fill="#0f172a">
                        Troen inni deg:
                    </text>
                    <text x={970} y={812} fontSize={30} fontWeight={600} fill="#334155">
                        kan ingen bestemme
                    </text>
                </g>
            </Vis>
            <Vis nar={beat === 5}>
                <Kort
                    x={1110}
                    y={170}
                    b={450}
                    h={260}
                    tittel="Noen mener:"
                    linjer={['alle bør få vise', 'troen sin fritt.']}
                    kant="#f59e0b"
                />
                <rect x={560} y={740} width={480} height={110} rx={28} fill="#0f172a" />
                <text
                    x={800}
                    y={808}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#ffffff"
                >
                    Uenige av gode grunner
                </text>
            </Vis>
        </>
    );
}

export function SymbolbussFrihet({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'sporsmal';
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 h-full w-full"
            >
                {modus === 'sporsmal' && <Sporsmal beat={beat} />}
                {modus === 'rett' && <Rett beat={beat} />}
                {modus === 'grenser' && <Grenser beat={beat} />}
            </svg>
        </div>
    );
}
