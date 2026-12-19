import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Merke, Tekst, Vis } from './felles';
import { FONT } from './stil';

/**
 * Rawls sine regler i 2D. «regler»: de to prinsippene som to tavler i rekkefølge, med
 * frihetene og låsen. «stige»: differanseprinsippet som tre stolper (en skisse uten tall):
 * forskjeller er lov når også de nederst løftes, og urettferdige når de nederst synker.
 * «nozick»: Nozick sin lille stat mot Rawls sin omfordeling, side om side.
 */

type Modus = 'regler' | 'stige' | 'nozick';

function Tavle({
    x,
    nr,
    tittel,
    undertittel,
    aktiv,
}: {
    x: number;
    nr: string;
    tittel?: string;
    undertittel?: string;
    aktiv: boolean;
}) {
    return (
        <g>
            <rect
                x={x}
                y={170}
                width={660}
                height={640}
                rx={36}
                fill={aktiv ? '#ffffff' : '#ebe5d8'}
                stroke={aktiv ? '#4338ca' : '#c8bfae'}
                strokeWidth={6}
            />
            <circle cx={x + 90} cy={260} r={50} fill={aktiv ? '#4338ca' : '#a8a08a'} />
            <text
                x={x + 90}
                y={278}
                textAnchor="middle"
                fontSize={52}
                fontWeight={900}
                fill="#fff"
                style={FONT}
            >
                {nr}
            </text>
            {tittel && (
                <Tekst x={x + 165} y={262} str={44} anker="start" farge="#1e1b4b">
                    {tittel}
                </Tekst>
            )}
            {undertittel && (
                <Tekst x={x + 165} y={308} str={32} vekt={600} anker="start" farge="#475569">
                    {undertittel}
                </Tekst>
            )}
        </g>
    );
}

function Taleboble({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-34} y={-28} width={68} height={46} rx={14} fill="#6366f1" />
            <path d="M -14 16 L -22 34 L 2 18 Z" fill="#6366f1" />
        </g>
    );
}
function Urne({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-32} y={-14} width={64} height={44} rx={6} fill="#6366f1" />
            <rect
                x={-18}
                y={-40}
                width={36}
                height={30}
                fill="#e0e7ff"
                stroke="#6366f1"
                strokeWidth={4}
            />
            <rect x={-20} y={-18} width={40} height={6} fill="#312e81" />
        </g>
    );
}
function Vekt({ x, y }: { x: number; y: number }) {
    return (
        <g
            transform={`translate(${x} ${y})`}
            stroke="#6366f1"
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
        >
            <line x1={0} y1={-34} x2={0} y2={30} />
            <line x1={-34} y1={-24} x2={34} y2={-24} />
            <path d="M -46 6 L -34 -24 L -22 6 Z" fill="#c7d2fe" />
            <path d="M 22 6 L 34 -24 L 46 6 Z" fill="#c7d2fe" />
            <line x1={-20} y1={30} x2={20} y2={30} />
        </g>
    );
}

function Laas({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -22 -6 L -22 -30 A 22 22 0 0 1 22 -30 L 22 -6"
                stroke="#92400e"
                strokeWidth={9}
                fill="none"
            />
            <rect x={-34} y={-8} width={68} height={52} rx={8} fill="#d97706" />
            <circle cx={0} cy={14} r={7} fill="#78350f" />
        </g>
    );
}

function Mynt({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={r} fill="#facc15" stroke="#a16207" strokeWidth={4} />
        </g>
    );
}

function Regler({ beat }: { beat: number }) {
    const fri = [
        { tekst: 'Ytringsfrihet', ikon: <Taleboble x={210} y={420} /> },
        { tekst: 'Stemmerett', ikon: <Urne x={210} y={520} /> },
        { tekst: 'Rettssikkerhet', ikon: <Vekt x={210} y={620} /> },
    ];
    return (
        <Flate>
            <Tekst x={800} y={110} str={46} farge="#1e1b4b">
                Rawls: to grunnregler, i fast rekkefølge
            </Tekst>
            <Tavle
                x={110}
                nr="1"
                aktiv={beat >= 1}
                tittel={beat >= 1 ? 'Frihetsprinsippet' : undefined}
                undertittel={beat >= 1 ? 'Like friheter for alle' : undefined}
            />
            <Tavle
                x={830}
                nr="2"
                aktiv={beat >= 4}
                tittel={beat >= 4 ? 'Differanseprinsippet' : undefined}
                undertittel={beat >= 4 ? 'Om forskjeller i rikdom og makt' : undefined}
            />
            {/* Pila viser rekkefølgen: regel 1 går foran regel 2. */}
            <path d="M 778 490 L 812 490" stroke="#4338ca" strokeWidth={8} strokeLinecap="round" />
            <path d="M 822 490 L 806 476 L 806 504 Z" fill="#4338ca" />
            {fri.map((f, i) => (
                <Vis key={f.tekst} vis={beat >= 2}>
                    {f.ikon}
                    <text
                        x={280}
                        y={432 + i * 100}
                        fontSize={40}
                        fontWeight={800}
                        fill="#1e293b"
                        style={FONT}
                    >
                        {f.tekst}
                    </text>
                </Vis>
            ))}
            <Vis vis={beat >= 3}>
                <rect
                    x={150}
                    y={690}
                    width={580}
                    height={90}
                    rx={22}
                    fill="#fef3c7"
                    stroke="#d97706"
                    strokeWidth={4}
                />
                <Laas x={210} y={728} />
                <text x={268} y={724} fontSize={30} fontWeight={800} fill="#78350f" style={FONT}>
                    Kan aldri selges bort for penger
                </text>
                <text x={268} y={762} fontSize={28} fontWeight={600} fill="#78350f" style={FONT}>
                    Gjelder likt for alle
                </text>
            </Vis>
            <Vis vis={beat >= 4}>
                <g opacity={0.9}>
                    <rect x={1010} y={440} width={66} height={300} rx={8} fill="#a5b4fc" />
                    <rect x={1110} y={540} width={66} height={200} rx={8} fill="#a5b4fc" />
                    <rect x={1210} y={620} width={66} height={120} rx={8} fill="#a5b4fc" />
                    <line x1={980} y1={740} x2={1310} y2={740} stroke="#475569" strokeWidth={5} />
                </g>
                <text
                    x={1150}
                    y={420}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={900}
                    fill="#4338ca"
                    style={FONT}
                >
                    ?
                </text>
            </Vis>
        </Flate>
    );
}

/** Høyden på stolpene (topp, midten, nederst) per beat. Skisse: ingen ekte tall. */
const STOLPER: number[][] = [
    [250, 250, 250],
    [470, 250, 250],
    [470, 320, 310],
    [510, 250, 160],
    [470, 320, 310],
];
const BUNN = 760;
const LIKT = BUNN - 250;

function Stige({ beat }: { beat: number }) {
    const h = STOLPER[Math.min(beat, 4)];
    const ok = beat === 2 || beat === 4;
    const navn = ['Toppen', 'Midten', 'Nederst'];
    const farger = [
        '#4338ca',
        '#6366f1',
        beat === 3 ? '#dc2626' : beat === 4 ? '#0d9488' : '#818cf8',
    ];
    return (
        <Flate>
            <Tekst x={800} y={100} str={46} farge="#1e1b4b">
                Rawls: differanseprinsippet
            </Tekst>
            <line x1={170} y1={BUNN} x2={1010} y2={BUNN} stroke="#475569" strokeWidth={5} />
            {h.map((hoyde, i) => (
                <g key={i}>
                    <motion.rect
                        x={250 + i * 260}
                        width={180}
                        initial={false}
                        animate={{ y: BUNN - hoyde, height: hoyde }}
                        transition={{ type: 'spring', stiffness: 70, damping: 16 }}
                        rx={12}
                        fill={farger[i]}
                    />
                    <text
                        x={340 + i * 260}
                        y={BUNN + 50}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={800}
                        fill="#334155"
                        style={FONT}
                    >
                        {navn[i]}
                    </text>
                </g>
            ))}
            {/* Nivået der alle har like mye */}
            <line
                x1={190}
                y1={LIKT}
                x2={990}
                y2={LIKT}
                stroke="#0f172a"
                strokeWidth={4}
                strokeDasharray="16 12"
            />
            <Tekst
                x={180}
                y={LIKT - 16}
                str={26}
                anker="start"
                vekt={700}
                farge="#0f172a"
                vis={beat === 0}
            >
                Hvis alle har like mye
            </Tekst>
            <Kort x={340} y={BUNN - 560} tekst="Lege eller ingeniør" str={30} vis={beat >= 1} />
            <Vis vis={beat === 4}>
                <Figur x={600 + 260} y={BUNN - 310 - 6} farge="#0f766e" skala={0.6} />
            </Vis>

            {/* Panelet til høyre: hva Rawls sier om bildet */}
            <rect
                x={1060}
                y={200}
                width={470}
                height={520}
                rx={30}
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth={4}
            />
            <Vis vis={beat === 0}>
                <text
                    x={1295}
                    y={420}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#334155"
                    style={FONT}
                >
                    Må alle ha
                </text>
                <text
                    x={1295}
                    y={466}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#334155"
                    style={FONT}
                >
                    nøyaktig like mye?
                </text>
                <text
                    x={1295}
                    y={540}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={900}
                    fill="#b91c1c"
                    style={FONT}
                >
                    Nei, sa Rawls
                </text>
            </Vis>
            <Vis vis={beat === 1}>
                <text
                    x={1295}
                    y={440}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#334155"
                    style={FONT}
                >
                    Noen kan
                </text>
                <text
                    x={1295}
                    y={486}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#334155"
                    style={FONT}
                >
                    tjene mer ...
                </text>
            </Vis>
            <Vis vis={ok}>
                <Merke x={1295} y={330} ok />
                <text
                    x={1295}
                    y={440}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={900}
                    fill="#15803d"
                    style={FONT}
                >
                    Bare lov
                </text>
                <text
                    x={1295}
                    y={500}
                    textAnchor="middle"
                    fontSize={31}
                    fontWeight={700}
                    fill="#334155"
                    style={FONT}
                >
                    når forskjellen også
                </text>
                <text
                    x={1295}
                    y={540}
                    textAnchor="middle"
                    fontSize={31}
                    fontWeight={700}
                    fill="#334155"
                    style={FONT}
                >
                    løfter dem nederst
                </text>
            </Vis>
            <Vis vis={beat === 3}>
                <Merke x={1295} y={330} ok={false} />
                <text
                    x={1295}
                    y={440}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={900}
                    fill="#b91c1c"
                    style={FONT}
                >
                    Urettferdig
                </text>
                <text
                    x={1295}
                    y={500}
                    textAnchor="middle"
                    fontSize={31}
                    fontWeight={700}
                    fill="#334155"
                    style={FONT}
                >
                    når de nederst
                </text>
                <text
                    x={1295}
                    y={540}
                    textAnchor="middle"
                    fontSize={31}
                    fontWeight={700}
                    fill="#334155"
                    style={FONT}
                >
                    får det verre
                </text>
            </Vis>
            <Vis vis={beat === 4}>
                <text
                    x={1295}
                    y={640}
                    textAnchor="middle"
                    fontSize={26}
                    fontWeight={700}
                    fill="#0f766e"
                    style={FONT}
                >
                    Spør den nederst ved bordet
                </text>
            </Vis>
            <text
                x={800}
                y={880}
                textAnchor="middle"
                fontSize={30}
                fontWeight={600}
                fill="#475569"
                style={FONT}
            >
                Skisse: stolpene viser ingen ekte tall
            </text>
        </Flate>
    );
}

function Nozick({ beat }: { beat: number }) {
    return (
        <Flate>
            {/* Venstre: Nozick */}
            <rect
                x={50}
                y={50}
                width={720}
                height={800}
                rx={36}
                fill="#fff7ed"
                stroke="#fdba74"
                strokeWidth={4}
            />
            <text
                x={410}
                y={125}
                textAnchor="middle"
                fontSize={46}
                fontWeight={900}
                fill="#9a3412"
                style={FONT}
            >
                Nozick mente:
            </text>
            {/* Høyre: Rawls */}
            {beat >= 4 && (
                <rect
                    x={830}
                    y={50}
                    width={720}
                    height={800}
                    rx={36}
                    fill="#eef2ff"
                    stroke="#a5b4fc"
                    strokeWidth={4}
                />
            )}
            <Tekst x={1190} y={125} str={46} vekt={900} farge="#3730a3" vis={beat >= 4}>
                Rawls mente:
            </Tekst>

            <Vis vis={beat === 0}>
                <Figur x={410} y={560} farge="#9a3412" skala={2.2} />
                <Kort x={410} y={650} tekst="Robert Nozick, filosof" str={34} />
            </Vis>
            <Vis vis={beat >= 1}>
                {/* Boka */}
                <rect x={110} y={175} width={110} height={150} rx={8} fill="#9a3412" />
                <rect x={122} y={190} width={86} height={8} fill="#fed7aa" />
                <text x={250} y={232} fontSize={30} fontWeight={800} fill="#7c2d12" style={FONT}>
                    Anarki, stat og utopi
                </text>
                <text x={250} y={274} fontSize={30} fontWeight={700} fill="#7c2d12" style={FONT}>
                    1974
                </text>
                {/* Den lille staten */}
                <g transform="translate(410 470)">
                    <rect
                        x={-60}
                        y={-30}
                        width={120}
                        height={80}
                        fill="#fdba74"
                        stroke="#9a3412"
                        strokeWidth={4}
                    />
                    <path d="M -76 -30 L 0 -86 L 76 -30 Z" fill="#9a3412" />
                    {[-36, -12, 12, 36].map((x) => (
                        <rect key={x} x={x - 6} y={-22} width={12} height={64} fill="#9a3412" />
                    ))}
                </g>
                <text
                    x={410}
                    y={570}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#7c2d12"
                    style={FONT}
                >
                    Staten: så liten som mulig
                </text>
            </Vis>
            <Vis vis={beat === 2}>
                <text
                    x={410}
                    y={640}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={700}
                    fill="#7c2d12"
                    style={FONT}
                >
                    Den skal bare beskytte mot
                </text>
                {['Vold', 'Tyveri', 'Svindel'].map((t, i) => (
                    <Kort
                        key={t}
                        x={175 + i * 235}
                        y={730}
                        tekst={t}
                        str={32}
                        farge="#ffedd5"
                        kant="#fb923c"
                    />
                ))}
            </Vis>
            <Vis vis={beat >= 3}>
                <Figur x={150} y={740} farge="#9a3412" skala={0.9} />
                {[0, 1, 2, 3].map((i) => (
                    <Mynt key={i} x={240} y={720 - i * 22} r={26} />
                ))}
                {[
                    'Tjent ærlig:',
                    'pengene er dine.',
                    'Staten får ikke ta dem',
                    'for å gi til andre.',
                ].map((t, i) => (
                    <text
                        key={t}
                        x={295}
                        y={650 + i * 36}
                        fontSize={30}
                        fontWeight={800}
                        fill="#7c2d12"
                        style={FONT}
                    >
                        {t}
                    </text>
                ))}
            </Vis>

            <Vis vis={beat >= 4}>
                <text
                    x={1190}
                    y={210}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#312e81"
                    style={FONT}
                >
                    Samfunnet skal omfordele
                </text>
                {/* Høy stabel til venstre, lav til høyre, og en pil mellom */}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <Mynt key={`h${i}`} x={1000} y={640 - i * 26} r={30} />
                ))}
                {[0, 1].map((i) => (
                    <Mynt key={`l${i}`} x={1380} y={640 - i * 26} r={30} />
                ))}
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                >
                    <path
                        d="M 1060 420 Q 1190 330 1320 420"
                        stroke="#4338ca"
                        strokeWidth={10}
                        fill="none"
                        strokeLinecap="round"
                    />
                    <path d="M 1334 432 L 1300 428 L 1322 402 Z" fill="#4338ca" />
                </motion.g>
                <text
                    x={1000}
                    y={720}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={800}
                    fill="#312e81"
                    style={FONT}
                >
                    Har mest
                </text>
                <text
                    x={1380}
                    y={720}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={800}
                    fill="#312e81"
                    style={FONT}
                >
                    Har minst
                </text>
            </Vis>
            <Vis vis={beat >= 5}>
                <rect x={430} y={770} width={740} height={76} rx={24} fill="#0f172a" />
                <text
                    x={800}
                    y={820}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#ffffff"
                    style={FONT}
                >
                    Begge: ta det enkelte mennesket på alvor
                </text>
            </Vis>
        </Flate>
    );
}

export function RettferdighetRegler({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'regler';
    if (modus === 'stige') return <Stige beat={beat} />;
    if (modus === 'nozick') return <Nozick beat={beat} />;
    return <Regler beat={beat} />;
}
