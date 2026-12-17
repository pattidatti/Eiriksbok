import { useMemo, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Lyden under bildet, som snitt og lydspor i 2D (1600x900).
 *
 * «stumfilm»: kinosalen i snitt. Lerretet, publikum, pianisten, framviseren som skramler,
 * og lista filmselskapene sendte med.
 * «lydfilm»: en filmstrimmel som får lydspor, og musikken på eget spor som blandes inn.
 * «hollywood»: lydbildet som en stolpe (ca. 40 prosent musikk), musikk som følger bildene,
 * King Kong med musikk nesten uten pause, og den elektroniske bølgen fra 1956.
 * «tvers»: to filmbilder med lydspor under: ett der musikken passer, ett der den går på tvers.
 */

type Modus = 'stumfilm' | 'lydfilm' | 'hollywood' | 'tvers';

function Vis({ nar, children, forsinkelse = 0 }: { nar: boolean; children: ReactNode; forsinkelse?: number }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

/** Et SVG-kort med tekst. Bredden regnes ut fra teksten (§3c punkt 29). */
function Kort({
    x,
    y,
    tekst,
    str = 40,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
    kant,
    midt = false,
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    bakgrunn?: string;
    farge?: string;
    kant?: string;
    midt?: boolean;
}) {
    const b = tekst.length * str * 0.6 + 48;
    const h = str * 1.7;
    const x0 = midt ? x - b / 2 : x;
    return (
        <g>
            <rect x={x0} y={y} width={b} height={h} rx={16} fill={bakgrunn} stroke={kant} strokeWidth={kant ? 5 : 0} />
            <text x={x0 + b / 2} y={y + h / 2 + str * 0.36} textAnchor="middle" fontSize={str} fontWeight={700} fill={farge}>
                {tekst}
            </text>
        </g>
    );
}

function Note({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <ellipse cx={0} cy={0} rx={17} ry={12} transform="rotate(-25)" fill={farge} />
            <rect x={13} y={-62} width={6} height={62} fill={farge} />
            <path d="M 19 -62 Q 40 -50 34 -28" stroke={farge} strokeWidth={6} fill="none" />
        </g>
    );
}

/* ---------------------------------- STUMFILM ---------------------------------- */

function Publikum() {
    const hoder = useMemo(() => {
        const ut: { x: number; y: number }[] = [];
        for (let rad = 0; rad < 4; rad++) {
            for (let i = 0; i < 9; i++) ut.push({ x: 560 + i * 92 + (rad % 2) * 40, y: 600 + rad * 62 });
        }
        return ut;
    }, []);
    return (
        <g>
            {hoder.map((h, i) => (
                <g key={i}>
                    <circle cx={h.x} cy={h.y} r={20} fill="#334155" />
                    <rect x={h.x - 28} y={h.y + 18} width={56} height={34} rx={14} fill="#334155" />
                </g>
            ))}
        </g>
    );
}

function Stumfilm({ beat }: { beat: number }) {
    return (
        <g>
            {/* Salen */}
            <rect x={0} y={0} width={1600} height={900} fill="#2b2233" />
            <rect x={0} y={840} width={1600} height={60} fill="#3f3346" />
            {/* Lerretet */}
            <rect x={90} y={170} width={420} height={300} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={8} />
            <g opacity={0.8}>
                <rect x={130} y={330} width={340} height={100} fill="#94a3b8" />
                <rect x={180} y={260} width={120} height={70} fill="#64748b" />
                <circle cx={400} cy={250} r={30} fill="#cbd5e1" />
            </g>
            {/* Lysstrålen fra framviseren */}
            <polygon points="1470,300 510,175 510,465" fill="#fef9c3" opacity={0.16} />
            {/* Framviseren */}
            <g>
                <rect x={1440} y={270} width={110} height={70} rx={10} fill="#64748b" />
                <circle cx={1470} cy={262} r={28} fill="#475569" />
                <circle cx={1528} cy={262} r={28} fill="#475569" />
                <rect x={1470} y={340} width={14} height={150} fill="#475569" />
            </g>
            <Publikum />
            {/* Pianisten */}
            <Vis nar={beat >= 1}>
                <g>
                    <rect x={120} y={600} width={250} height={130} rx={8} fill="#1f1611" />
                    <rect x={120} y={600} width={250} height={26} fill="#f8fafc" />
                    <circle cx={410} cy={610} r={26} fill="#f1c9a5" />
                    <rect x={384} y={636} width={52} height={86} rx={16} fill={FARGE.person} />
                </g>
            </Vis>
            <Vis nar={beat === 1 || beat === 3}>
                <Note x={250} y={540} farge={FARGE.lys} />
                <Note x={330} y={480} farge={FARGE.lys} s={1.2} />
                <Note x={430} y={530} farge={FARGE.lys} />
            </Vis>
            {/* Orkesteret i en stor kino */}
            <Vis nar={beat === 2}>
                <g>
                    {Array.from({ length: 10 }, (_, i) => (
                        <g key={i}>
                            <circle cx={110 + (i % 5) * 70} cy={770 + Math.floor(i / 5) * 60} r={18} fill="#f1c9a5" />
                            <rect x={95 + (i % 5) * 70} y={786 + Math.floor(i / 5) * 60} width={30} height={30} rx={10} fill={FARGE.musikk} />
                        </g>
                    ))}
                </g>
                <Kort x={560} y={180} tekst="Liten kino: én pianist" str={38} />
                <Kort x={560} y={270} tekst="Stor, rik kino: et orkester" str={38} kant={FARGE.musikk} />
            </Vis>
            {/* Skramlet fra framviseren */}
            <Vis nar={beat === 3}>
                {[0, 1, 2].map((i) => (
                    <path
                        key={i}
                        d={`M ${1420 - i * 70} 230 l -20 -20 l -20 20 l -20 -20 l -20 20 l -20 -20`}
                        stroke="#cbd5e1"
                        strokeWidth={6}
                        fill="none"
                        transform={`translate(0 ${i * 24})`}
                    />
                ))}
                <Kort x={960} y={180} tekst="Framviseren: surr og skrammel" str={34} bakgrunn="#e2e8f0" />
                <Kort x={560} y={480} tekst="Musikken drukner lyden" str={40} bakgrunn={FARGE.lys} />
            </Vis>
            {/* Lista fra filmselskapet */}
            <Vis nar={beat === 4}>
                <g transform="rotate(-2 1180 520)">
                    <rect x={900} y={200} width={600} height={500} rx={12} fill="#fef3c7" stroke="#92400e" strokeWidth={5} />
                    <text x={1200} y={270} textAnchor="middle" fontSize={38} fontWeight={800} fill="#78350f">
                        Liste fra filmselskapet
                    </text>
                    <text x={1200} y={312} textAnchor="middle" fontSize={28} fill="#92400e">
                        rundt 1910 (tenkt eksempel)
                    </text>
                    {[
                        ['Scene 1:', 'noe rolig', '#0f766e'],
                        ['Scene 2:', 'noe spennende', '#b91c1c'],
                        ['Scene 3:', 'noe rolig', '#0f766e'],
                    ].map(([a, b, f], i) => (
                        <g key={a}>
                            <text x={950} y={400 + i * 90} fontSize={40} fontWeight={700} fill="#451a03">
                                {a}
                            </text>
                            <text x={1150} y={400 + i * 90} fontSize={40} fontWeight={700} fill={f}>
                                {b}
                            </text>
                        </g>
                    ))}
                </g>
            </Vis>
        </g>
    );
}

/* ---------------------------------- LYDFILM ---------------------------------- */

function Strimmel({ y }: { y: number }) {
    return (
        <g>
            <rect x={60} y={y} width={1480} height={240} fill="#1f2937" />
            {Array.from({ length: 20 }, (_, i) => (
                <g key={i}>
                    <rect x={78 + i * 74} y={y + 10} width={34} height={20} rx={4} fill="#e5e7eb" />
                    <rect x={78 + i * 74} y={y + 210} width={34} height={20} rx={4} fill="#e5e7eb" />
                </g>
            ))}
            {Array.from({ length: 5 }, (_, i) => (
                <rect key={i} x={170 + i * 270} y={y + 44} width={240} height={152} fill="#cbd5e1" />
            ))}
        </g>
    );
}

function Bolge({ x, y, b, farge, form = 'sinus', h = 30 }: { x: number; y: number; b: number; farge: string; form?: 'sinus' | 'firkant' | 'flat' | 'takket'; h?: number }) {
    const n = Math.round(b / 16);
    const pkt = Array.from({ length: n + 1 }, (_, i) => {
        const px = x + i * 16;
        let py = y;
        if (form === 'sinus') py = y + Math.sin(i * 0.7) * h;
        if (form === 'takket') py = y + (i % 2 ? -1 : 1) * h * (0.5 + ((i * 7) % 5) / 8);
        if (form === 'firkant') py = y + (Math.floor(i / 3) % 2 ? -h : h);
        return `${i ? 'L' : 'M'} ${px} ${py}`;
    }).join(' ');
    return <motion.path d={pkt} stroke={farge} strokeWidth={7} fill="none" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />;
}

function Lydfilm({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#f1f5f9" />
            <Strimmel y={330} />
            {/* Lydsporet langs kanten av strimmelen */}
            <Vis nar={beat >= 1}>
                <rect x={60} y={570} width={1480} height={70} fill="#0f172a" />
                <Bolge x={70} y={605} b={1460} farge="#fbbf24" form="takket" h={22} />
                <Kort x={800} y={680} tekst={beat === 2 ? 'Lydsporet: tale og musikk' : 'Lydsporet: skuespillerne snakker og synger'} str={38} midt kant="#fbbf24" />
            </Vis>
            <Vis nar={beat === 0}>
                <Kort x={800} y={170} tekst="1927: The Jazz Singer" str={56} midt kant={FARGE.musikk} />
                <Kort x={800} y={680} tekst="Warner Brothers" str={40} midt bakgrunn="#e2e8f0" />
            </Vis>
            <Vis nar={beat === 1}>
                <Kort x={800} y={170} tekst="Den første ekte lydfilmen" str={52} midt kant={FARGE.musikk} />
            </Vis>
            {/* Musikken på eget spor, blandet inn */}
            <Vis nar={beat === 2}>
                <rect x={60} y={170} width={700} height={110} rx={14} fill="#ffffff" stroke={FARGE.musikk} strokeWidth={5} />
                <text x={90} y={215} fontSize={36} fontWeight={800} fill={FARGE.musikk}>
                    Musikken: eget lydspor
                </text>
                <Bolge x={90} y={250} b={640} farge={FARGE.musikk} h={14} />
                <path d="M 760 230 C 900 230 980 300 1060 560" stroke={FARGE.musikk} strokeWidth={8} fill="none" markerEnd="url(#pil-musikk)" />
                <Kort x={1000} y={200} tekst="Blandes inn etterpå" str={40} bakgrunn={FARGE.musikk} farge="#ffffff" />
            </Vis>
        </g>
    );
}

/* ---------------------------------- HOLLYWOOD ---------------------------------- */

function Hollywood({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#fff7ed" />
            {/* Stolpen over lydbildet */}
            <Vis nar={beat <= 1}>
                <Kort x={800} y={170} tekst="Hollywood, ca. 1930 til 1950: faste regler" str={46} midt kant="#b45309" />
                <text x={150} y={420} fontSize={40} fontWeight={800} fill="#0f172a">
                    Lydbildet: alt du hører i en film
                </text>
                <rect x={150} y={450} width={1300} height={130} rx={18} fill="#e2e8f0" />
                {beat >= 1 && (
                    <>
                        <motion.rect x={150} y={450} height={130} rx={18} fill={FARGE.musikk} initial={{ width: 0 }} animate={{ width: 520 }} transition={{ duration: 1.4 }} />
                        <text x={410} y={530} textAnchor="middle" fontSize={44} fontWeight={800} fill="#ffffff">
                            Musikk: ca. 40 %
                        </text>
                        <text x={1020} y={530} textAnchor="middle" fontSize={38} fontWeight={700} fill="#334155">
                            resten av lyden
                        </text>
                    </>
                )}
            </Vis>
            {/* Musikk som følger bildene */}
            <Vis nar={beat === 2}>
                <Kort x={800} y={140} tekst="Musikken følger bildene tett" str={46} midt kant="#b45309" />
                {[0, 1, 2, 3, 4, 5].map((i) => {
                    const hy = [0, -60, -120, -60, 40, 0][i];
                    return (
                        <g key={i}>
                            <rect x={130 + i * 230} y={300} width={200} height={260} rx={10} fill="#1f2937" />
                            <circle cx={230 + i * 230} cy={440 + hy} r={24} fill="#fbbf24" />
                            <Note x={222 + i * 230} y={720 + hy} farge={FARGE.musikk} />
                        </g>
                    );
                })}
                <path d="M 230 720 L 460 660 L 690 600 L 920 660 L 1150 760 L 1380 720" stroke={FARGE.musikk} strokeWidth={5} fill="none" strokeDasharray="12 10" />
            </Vis>
            {/* Max Steiner og King Kong */}
            <Vis nar={beat === 3 || beat === 4}>
                <Kort x={800} y={140} tekst="Max Steiner: King Kong (1933)" str={50} midt kant="#b45309" />
                <text x={150} y={400} fontSize={38} fontWeight={800} fill="#0f172a">
                    Filmen fra start til slutt
                </text>
                <rect x={150} y={420} width={1300} height={90} rx={12} fill="#1f2937" />
                <text x={150} y={620} fontSize={38} fontWeight={800} fill="#0f172a">
                    Musikken
                </text>
                {beat === 3 && (
                    <rect x={150} y={640} width={1300} height={90} rx={10} fill={FARGE.musikk} />
                )}
                {beat === 3 && (
                    <text x={150} y={800} fontSize={44} fontWeight={800} fill="#b45309">
                        Steiner regnes som grunnleggeren av stilen
                    </text>
                )}
                {beat === 4 &&
                    [
                        [150, 300, 'om'],
                        [460, 250, 'vill'],
                        [720, 260, 'om'],
                        [990, 200, 'vill'],
                        [1200, 250, 'om'],
                    ].map(([x, b, k], i) => (
                        <motion.rect
                            key={i}
                            x={x as number}
                            y={640}
                            height={90}
                            rx={10}
                            fill={k === 'om' ? '#f472b6' : '#b91c1c'}
                            initial={{ width: 0 }}
                            animate={{ width: b as number }}
                            transition={{ duration: 0.5, delay: i * 0.35 }}
                        />
                    ))}
                {beat === 4 && (
                    <g>
                        <rect x={260} y={760} width={30} height={30} fill="#f472b6" />
                        <text x={305} y={788} fontSize={34} fontWeight={700} fill="#0f172a">
                            ømhet
                        </text>
                        <rect x={520} y={760} width={30} height={30} fill="#b91c1c" />
                        <text x={565} y={788} fontSize={34} fontWeight={700} fill="#0f172a">
                            villskap
                        </text>
                        <text x={900} y={788} fontSize={34} fontWeight={700} fill="#0f172a">
                            Nesten uten pause
                        </text>
                    </g>
                )}
            </Vis>
            {/* Elektronisk musikk */}
            <Vis nar={beat === 5}>
                <Kort x={800} y={140} tekst="Forbidden Planet (1956)" str={52} midt kant={FARGE.mork} />
                <text x={150} y={380} fontSize={38} fontWeight={800} fill="#0f172a">
                    Orkester
                </text>
                <Bolge x={150} y={460} b={1300} farge={FARGE.musikk} h={34} />
                <text x={150} y={620} fontSize={38} fontWeight={800} fill={FARGE.mork}>
                    All musikken elektronisk
                </text>
                <Bolge x={150} y={710} b={1300} farge={FARGE.mork} form="firkant" h={34} />
            </Vis>
        </g>
    );
}

/* ---------------------------------- TVERS ---------------------------------- */

function Ramme({ x, children, tittel, farge }: { x: number; children?: ReactNode; tittel: string; farge: string }) {
    return (
        <g>
            <rect x={x} y={250} width={620} height={350} rx={14} fill="#1f2937" stroke={farge} strokeWidth={6} />
            {children}
            <text x={x + 310} y={230} textAnchor="middle" fontSize={40} fontWeight={800} fill="#0f172a">
                {tittel}
            </text>
        </g>
    );
}

function Tvers({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#f8fafc" />
            <Ramme x={120} tittel="Bildet: noe dramatisk" farge={beat >= 1 ? '#0d9488' : '#94a3b8'}>
                {beat >= 1 ? (
                    <g>
                        <ellipse cx={330} cy={340} rx={140} ry={50} fill="#475569" />
                        <ellipse cx={500} cy={330} rx={120} ry={46} fill="#64748b" />
                        <polygon points="430,370 390,470 430,470 400,560 500,440 455,440 490,370" fill="#fde047" />
                    </g>
                ) : (
                    <text x={430} y={450} textAnchor="middle" fontSize={90} fontWeight={800} fill="#94a3b8">
                        ?
                    </text>
                )}
            </Ramme>
            <Ramme x={860} tittel="Bildet: en slåsskamp" farge={beat >= 3 ? FARGE.fare : beat >= 2 ? '#2563eb' : '#94a3b8'}>
                {beat >= 2 ? (
                    <g>
                        {/* To figurer mot hverandre og et smell mellom dem, ingen skader. */}
                        <circle cx={1060} cy={360} r={30} fill="#f1c9a5" />
                        <rect x={1035} y={392} width={50} height={120} rx={16} fill="#2563eb" />
                        <circle cx={1290} cy={360} r={30} fill="#f1c9a5" />
                        <rect x={1265} y={392} width={50} height={120} rx={16} fill="#ea580c" />
                        <polygon points="1175,380 1190,420 1230,410 1200,440 1225,475 1180,460 1165,500 1155,460 1115,470 1145,440 1120,410 1160,420" fill="#fde047" />
                    </g>
                ) : (
                    <text x={1170} y={450} textAnchor="middle" fontSize={90} fontWeight={800} fill="#94a3b8">
                        ?
                    </text>
                )}
            </Ramme>
            {/* Lydsporene under bildene */}
            <Vis nar={beat >= 1}>
                <text x={120} y={665} fontSize={34} fontWeight={700} fill="#b91c1c">
                    Musikken: dramatisk
                </text>
                <Bolge x={120} y={740} b={620} farge="#b91c1c" form="takket" h={36} />
                <Kort x={430} y={790} tekst="Passer til bildet" str={40} midt bakgrunn="#0d9488" farge="#ffffff" />
            </Vis>
            <Vis nar={beat >= 2}>
                <text x={860} y={665} fontSize={34} fontWeight={700} fill="#2563eb">
                    Musikken: rolig og vakker
                </text>
                <Bolge x={860} y={740} b={620} farge="#2563eb" h={20} />
            </Vis>
            <Vis nar={beat === 2}>
                <Kort x={1170} y={790} tekst="Går på tvers av bildet" str={40} midt bakgrunn="#2563eb" farge="#ffffff" />
            </Vis>
            <Vis nar={beat >= 3}>
                <path d="M 1470 610 l 30 20 l -30 20 l 30 20 l -30 20" stroke={FARGE.fare} strokeWidth={8} fill="none" />
                <Kort x={1170} y={790} tekst="Det skurrer: du tenker" str={40} midt bakgrunn={FARGE.fare} farge="#ffffff" />
            </Vis>
        </g>
    );
}

const TITTEL: Record<Modus, (string | null)[]> = {
    stumfilm: [null, 'En pianist spiller til bildene', 'Alt fra én pianist til et orkester', 'Musikken hadde en praktisk jobb', 'Lister over musikk til hver scene'],
    lydfilm: [null, null, 'Rundt 1930'],
    hollywood: [null],
    tvers: ['Musikken bare du hører: to valg', 'Valg 1: passe til bildet', 'Valg 2: gå på tvers', 'Da skurrer det'],
};

export function FilmmusikkLydspor({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'stumfilm';
    const liste = TITTEL[modus];
    const tittel = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                <defs>
                    <marker id="pil-musikk" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill={FARGE.musikk} />
                    </marker>
                </defs>
                {modus === 'stumfilm' && <Stumfilm beat={beat} />}
                {modus === 'lydfilm' && <Lydfilm beat={beat} />}
                {modus === 'hollywood' && <Hollywood beat={beat} />}
                {modus === 'tvers' && <Tvers beat={beat} />}
            </svg>
            {modus === 'stumfilm' && beat === 0 && (
                <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
                    <div className="px-6 py-2 rounded-2xl shadow-xl font-display font-bold text-3xl text-center bg-white/95 text-slate-900">
                        Paris, 1895: ingen lyd på filmen
                    </div>
                </div>
            )}
            <Brikke tekst={tittel} nokkel={`${modus}-${beat}`} tone={modus === 'stumfilm' ? 'lys' : 'mork'} />
            {modus === 'stumfilm' && (
                <Oversiktskart
                    utsnitt={[
                        [2.1, 48.7],
                        [2.6, 49.0],
                    ]}
                    omrade={[
                        [-10, 40],
                        [16, 56],
                    ]}
                    plassering="oppe-hoyre"
                    synlig={beat === 0}
                    etikett="Paris, Frankrike"
                />
            )}
        </div>
    );
}
