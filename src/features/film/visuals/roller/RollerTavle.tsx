import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Vis } from './felles';
import { ORANSJE, ORANSJE_MORK, SKRIFT } from './farger';

/**
 * Tavla: rollene som et nett rundt deg (SVG 1600x900). Fire moduser:
 * - rolle: hva en rolle er. Normer og forventninger, læreren og eleven, ingen manual.
 * - ring: fem roller rundt deg, med forventningen som hører til hver.
 * - konflikt: to krav drar i hver sin retning. Sjefen i midten, så forelderen.
 * - bygd: lærer, nabo og trener i én person. Bygda mot byen.
 */

type Modus = 'rolle' | 'ring' | 'konflikt' | 'bygd';

const HUD_DEG = '#f1c27d';
const HAR_DEG = '#7c2d12';

function Tekst({
    x,
    y,
    t,
    s = 34,
    vekt = 800,
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    t: string;
    s?: number;
    vekt?: number;
    farge?: string;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={s}
            fontWeight={vekt}
            fill={farge}
            fontFamily={SKRIFT}
        >
            {t}
        </text>
    );
}

function Deg({ x, y, h = 260, navn = true }: { x: number; y: number; h?: number; navn?: boolean }) {
    return (
        <g>
            <Figur x={x} y={y} h={h} farge={ORANSJE} hud={HUD_DEG} har={HAR_DEG} />
            {navn && <Tekst x={x} y={y + 42} t="Deg" s={36} farge={ORANSJE_MORK} />}
        </g>
    );
}

/** En pil fra (x1, y1) til (x2, y2), tegnet med en trekant i enden. */
function Pil({
    x1,
    y1,
    x2,
    y2,
    farge = '#475569',
    bredde = 10,
}: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    farge?: string;
    bredde?: number;
}) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const s = bredde * 2.6;
    const p1 = `${x2 - s * Math.cos(a - 0.5)},${y2 - s * Math.sin(a - 0.5)}`;
    const p2 = `${x2 - s * Math.cos(a + 0.5)},${y2 - s * Math.sin(a + 0.5)}`;
    return (
        <g>
            <line
                x1={x1}
                y1={y1}
                x2={x2 - s * 0.6 * Math.cos(a)}
                y2={y2 - s * 0.6 * Math.sin(a)}
                stroke={farge}
                strokeWidth={bredde}
                strokeLinecap="round"
            />
            <polygon points={`${x2},${y2} ${p1} ${p2}`} fill={farge} />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Hva er en rolle?                                                     */
/* ------------------------------------------------------------------ */

function Sjekkliste({
    x,
    y,
    tittel,
    punkter,
    farge,
}: {
    x: number;
    y: number;
    tittel: string;
    punkter: string[];
    farge: string;
}) {
    return (
        <g>
            <rect
                x={x}
                y={y}
                width={560}
                height={90 + punkter.length * 70}
                rx={24}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <text
                x={x + 30}
                y={y + 58}
                fontSize={38}
                fontWeight={800}
                fill={farge}
                fontFamily={SKRIFT}
            >
                {tittel}
            </text>
            {punkter.map((p, i) => (
                <motion.g
                    key={p}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 + i * 0.6 }}
                >
                    <rect
                        x={x + 30}
                        y={y + 92 + i * 70}
                        width={34}
                        height={34}
                        rx={6}
                        fill="none"
                        stroke={farge}
                        strokeWidth={4}
                    />
                    <path
                        d={`M ${x + 37} ${y + 110 + i * 70} L ${x + 46} ${y + 119 + i * 70} L ${x + 60} ${y + 99 + i * 70}`}
                        fill="none"
                        stroke={farge}
                        strokeWidth={5}
                        strokeLinecap="round"
                    />
                    <text
                        x={x + 82}
                        y={y + 121 + i * 70}
                        fontSize={32}
                        fontWeight={600}
                        fill="#0f172a"
                        fontFamily={SKRIFT}
                    >
                        {p}
                    </text>
                </motion.g>
            ))}
        </g>
    );
}

function Rolle({ beat }: { beat: number }) {
    if (beat <= 2)
        return (
            <>
                {/* Rollen i midten, tre ting den kan høre til */}
                <circle cx={800} cy={520} r={150} fill="#ffedd5" stroke={ORANSJE} strokeWidth={8} />
                <Tekst x={800} y={505} t="En rolle" s={50} farge={ORANSJE_MORK} />
                <Tekst x={800} y={560} t="normer og" s={32} vekt={700} farge={ORANSJE_MORK} />
                <Tekst x={800} y={598} t="forventninger" s={32} vekt={700} farge={ORANSJE_MORK} />
                {beat === 0 && (
                    <>
                        <Kort x={300} y={300} linjer={['en oppgave']} storrelse={36} />
                        <Kort x={1300} y={300} linjer={['en plass i en gruppe']} storrelse={36} />
                        <Kort x={800} y={800} linjer={['et forhold til andre']} storrelse={36} />
                        <Pil x1={430} y1={330} x2={660} y2={440} />
                        <Pil x1={1140} y1={340} x2={940} y2={440} />
                        <Pil x1={800} y1={758} x2={800} y2={680} />
                    </>
                )}
                {beat >= 1 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <rect
                            x={80}
                            y={300}
                            width={520}
                            height={330}
                            rx={26}
                            fill="#ffffff"
                            stroke="#334155"
                            strokeWidth={4}
                        />
                        <Tekst x={340} y={370} t="Norm" s={46} />
                        <Tekst x={340} y={430} t="en regel for hvordan" s={32} vekt={600} />
                        <Tekst x={340} y={472} t="vi skal oppføre oss" s={32} vekt={600} />
                        {/* Et tomt ark: regelen står ofte ikke skrevet noe sted */}
                        <rect
                            x={130}
                            y={500}
                            width={100}
                            height={110}
                            rx={8}
                            fill="#f8fafc"
                            stroke="#94a3b8"
                            strokeWidth={3}
                            strokeDasharray="10 8"
                        />
                        <Tekst
                            x={400}
                            y={570}
                            t="ofte uskreven"
                            s={36}
                            vekt={700}
                            farge="#475569"
                        />
                    </motion.g>
                )}
                {beat >= 2 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <rect
                            x={1000}
                            y={300}
                            width={520}
                            height={330}
                            rx={26}
                            fill="#ffffff"
                            stroke="#334155"
                            strokeWidth={4}
                        />
                        <Tekst x={1260} y={370} t="Forventning" s={46} />
                        <Tekst x={1260} y={430} t="det andre tror og" s={32} vekt={600} />
                        <Tekst x={1260} y={472} t="håper at du gjør" s={32} vekt={600} />
                        {/* Tankeboble */}
                        <circle cx={1180} cy={560} r={36} fill="#e0e7ff" />
                        <circle cx={1250} cy={548} r={44} fill="#e0e7ff" />
                        <circle cx={1325} cy={562} r={34} fill="#e0e7ff" />
                        <circle cx={1150} cy={608} r={12} fill="#e0e7ff" />
                    </motion.g>
                )}
            </>
        );
    if (beat <= 4)
        return (
            <>
                <Figur x={330} y={780} h={420} farge="#7c3aed" hud="#c68642" har="#1c1917" />
                <Tekst x={330} y={830} t="Læreren" s={36} />
                <Sjekkliste
                    x={560}
                    y={210}
                    tittel="Av en lærer venter vi:"
                    punkter={['forklarer', 'retter prøver', 'behandler elevene likt']}
                    farge="#7c3aed"
                />
                {beat >= 4 && (
                    <>
                        <Deg x={1430} y={780} h={380} navn={false} />
                        <Tekst x={1430} y={830} t="Eleven" s={36} />
                        <Sjekkliste
                            x={560}
                            y={530}
                            tittel="Av en elev venter vi:"
                            punkter={['møter opp', 'hører etter', 'gjør leksene']}
                            farge={ORANSJE_MORK}
                        />
                    </>
                )}
            </>
        );
    return (
        <>
            {/* Ingen manual: en tom bok */}
            <g transform="translate(560 260)">
                <rect
                    x={0}
                    y={0}
                    width={480}
                    height={360}
                    rx={14}
                    fill="#ffffff"
                    stroke="#334155"
                    strokeWidth={6}
                />
                <line x1={240} y1={0} x2={240} y2={360} stroke="#334155" strokeWidth={6} />
                <Tekst x={240} y={-24} t="Ingen manual for elever" s={38} />
                <Tekst x={120} y={190} t="tomt" s={34} vekt={600} farge="#94a3b8" />
                <Tekst x={360} y={190} t="tomt" s={34} vekt={600} farge="#94a3b8" />
            </g>
            <Deg x={260} y={800} h={340} />
            <Figur x={1300} y={800} h={300} farge="#0f766e" hud="#c68642" har="#1c1917" />
            <Figur x={1440} y={800} h={260} farge="#be123c" hud="#ffdbac" har="#a16207" />
            <Kort
                x={800}
                y={760}
                linjer={['Lært gjennom sosialisering']}
                storrelse={40}
                farge="#ffedd5"
                kant={ORANSJE}
            />
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Fem roller rundt deg                                                 */
/* ------------------------------------------------------------------ */

const RINGEN = [
    {
        rolle: 'Elev',
        hvem: 'Læreren venter',
        forv: ['at du rekker opp hånda', 'og gjør oppgavene'],
        x: 290,
        y: 300,
        farge: '#7c3aed',
    },
    {
        rolle: 'Venn',
        hvem: 'Vennene venter',
        forv: ['at du svarer i chatten og', 'holder på det de forteller deg'],
        x: 1310,
        y: 300,
        farge: '#0f766e',
    },
    {
        rolle: 'Spiller',
        hvem: 'Treneren venter',
        forv: ['at du møter presis', 'og gir alt for laget'],
        x: 1310,
        y: 760,
        farge: '#be123c',
    },
    {
        rolle: 'Barnebarn',
        hvem: 'Bestemor venter',
        forv: ['at du er høflig og', 'forteller hvordan du har det'],
        x: 290,
        y: 760,
        farge: '#9d174d',
    },
    {
        rolle: 'Kunde',
        hvem: 'Butikken venter',
        forv: ['at du betaler', 'før du går ut døra'],
        x: 800,
        y: 240,
        farge: '#0e7490',
    },
];

function Ring({ beat }: { beat: number }) {
    return (
        <>
            <Deg x={800} y={720} h={300} />
            {RINGEN.map((r, i) => {
                const aktiv = i === beat;
                const vist = i <= beat;
                if (!vist)
                    return (
                        <g key={r.rolle} opacity={0.8}>
                            <rect
                                x={r.x - 150}
                                y={r.y - 36}
                                width={300}
                                height={72}
                                rx={36}
                                fill="#ffffff"
                                stroke={r.farge}
                                strokeWidth={4}
                            />
                            <Tekst x={r.x} y={r.y + 13} t={r.rolle} s={36} farge={r.farge} />
                        </g>
                    );
                const w = 500;
                const h = 200;
                const y0 = r.y - 100;
                return (
                    <motion.g
                        key={r.rolle}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: aktiv ? 1 : 0.85 }}
                        transition={{ duration: 0.5, delay: aktiv ? 0.3 : 0 }}
                    >
                        <rect
                            x={r.x - w / 2}
                            y={y0}
                            width={w}
                            height={h}
                            rx={24}
                            fill="#ffffff"
                            stroke={r.farge}
                            strokeWidth={aktiv ? 7 : 4}
                        />
                        <Tekst
                            x={r.x}
                            y={y0 + 46}
                            t={`${r.rolle}: ${r.hvem.toLowerCase()}`}
                            s={31}
                            farge={r.farge}
                        />
                        {r.forv.map((l, j) => (
                            <Tekst key={l} x={r.x} y={y0 + 100 + j * 44} t={l} s={28} vekt={600} />
                        ))}
                    </motion.g>
                );
            })}
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Rollekonflikt                                                        */
/* ------------------------------------------------------------------ */

function Konflikt({ beat }: { beat: number }) {
    if (beat === 0)
        return (
            <>
                <Deg x={800} y={700} h={360} />
                <Pil x1={700} y1={540} x2={330} y2={540} farge="#2563eb" bredde={14} />
                <Pil x1={900} y1={540} x2={1270} y2={540} farge="#dc2626" bredde={14} />
                <Kort
                    x={300}
                    y={420}
                    linjer={['Rolle 1 krever én ting']}
                    storrelse={34}
                    kant="#2563eb"
                />
                <Kort
                    x={1300}
                    y={420}
                    linjer={['Rolle 2 krever noe annet']}
                    storrelse={34}
                    kant="#dc2626"
                />
            </>
        );
    if (beat === 1)
        return (
            <>
                {/* Sjefen i midten: lederen over og de ansatte under */}
                <Figur x={800} y={300} h={140} farge="#1e293b" hud="#e0ac69" har="#44403c" />
                <Kort
                    x={1150}
                    y={250}
                    linjer={['Lederen over vil én ting']}
                    storrelse={32}
                    kant="#2563eb"
                />
                <Figur x={800} y={660} h={220} farge="#0f766e" hud="#c68642" har="#1c1917" />
                <Kort
                    x={1110}
                    y={560}
                    linjer={['Sjefen i midten']}
                    storrelse={34}
                    farge="#ffedd5"
                    kant={ORANSJE}
                />
                <Pil x1={740} y1={430} x2={740} y2={330} farge="#2563eb" bredde={12} />
                <Pil x1={860} y1={690} x2={860} y2={760} farge="#dc2626" bredde={12} />
                {[640, 760, 880, 1000].map((x, i) => (
                    <Figur
                        key={x}
                        x={x - 20}
                        y={880}
                        h={110}
                        farge="#94a3b8"
                        hud={['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i]}
                    />
                ))}
                <Kort
                    x={340}
                    y={810}
                    linjer={['De ansatte under', 'vil noe helt annet']}
                    storrelse={32}
                    kant="#dc2626"
                />
                <Tekst
                    x={330}
                    y={250}
                    t="Store norske leksikon:"
                    s={30}
                    vekt={700}
                    farge="#475569"
                />
            </>
        );
    return (
        <>
            {/* Forelderen mellom jobben og skolen */}
            <Figur x={800} y={720} h={360} farge="#0f766e" hud="#c68642" har="#1c1917" />
            <Tekst x={800} y={770} t="Mor eller far" s={34} />
            <g>
                <rect
                    x={110}
                    y={250}
                    width={420}
                    height={300}
                    rx={26}
                    fill="#eff6ff"
                    stroke="#2563eb"
                    strokeWidth={5}
                />
                <Tekst x={320} y={310} t="Jobben" s={42} farge="#1e3a8a" />
                {/* En klokke: fristen nærmer seg */}
                <circle cx={320} cy={430} r={74} fill="#ffffff" stroke="#1e3a8a" strokeWidth={8} />
                <line
                    x1={320}
                    y1={430}
                    x2={320}
                    y2={378}
                    stroke="#1e3a8a"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <line
                    x1={320}
                    y1={430}
                    x2={362}
                    y2={446}
                    stroke="#1e3a8a"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <Tekst x={320} y={600} t="En viktig frist" s={34} farge="#1e3a8a" />
            </g>
            <Vis nar={beat >= 3}>
                <rect
                    x={1070}
                    y={250}
                    width={420}
                    height={300}
                    rx={26}
                    fill="#fef2f2"
                    stroke="#dc2626"
                    strokeWidth={5}
                />
                <Tekst x={1280} y={310} t="Skolen ringer" s={42} farge="#991b1b" />
                {/* Telefonen som ringer */}
                <rect x={1240} y={350} width={80} height={140} rx={14} fill="#0f172a" />
                <rect x={1250} y={366} width={60} height={100} rx={6} fill="#fca5a5" />
                <path
                    d="M 1340 380 q 18 30 0 60 M 1360 366 q 30 44 0 88"
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth={5}
                />
                <Tekst x={1280} y={600} t="Barnet er sykt og må hentes" s={30} farge="#991b1b" />
            </Vis>
            {beat >= 4 && (
                <>
                    <Pil x1={690} y1={540} x2={545} y2={470} farge="#2563eb" bredde={14} />
                    <Pil x1={910} y1={540} x2={1055} y2={470} farge="#dc2626" bredde={14} />
                    <Kort x={400} y={760} linjer={['Arbeidstaker']} storrelse={40} kant="#2563eb" />
                    <Kort x={1200} y={760} linjer={['Forelder']} storrelse={40} kant="#dc2626" />
                </>
            )}
        </>
    );
}

/* ------------------------------------------------------------------ */
/* Bygda og byen                                                        */
/* ------------------------------------------------------------------ */

function Hus({
    x,
    y,
    s = 1,
    farge = '#fde68a',
}: {
    x: number;
    y: number;
    s?: number;
    farge?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect
                x={-40}
                y={-50}
                width={80}
                height={50}
                fill={farge}
                stroke="#78350f"
                strokeWidth={3}
            />
            <polygon points="-50,-50 0,-90 50,-50" fill="#b91c1c" />
        </g>
    );
}

const HATTER = [
    { tekst: 'Lærer', farge: '#7c3aed', x: 290, y: 330 },
    { tekst: 'Nabo', farge: '#0f766e', x: 290, y: 470 },
    { tekst: 'Fotballtrener', farge: '#be123c', x: 290, y: 610 },
];

function Bygd({ beat }: { beat: number }) {
    if (beat === 0)
        return (
            <>
                {/* En liten bygd: få hus, og alle henger sammen */}
                <path
                    d="M 0 760 Q 400 640 800 720 T 1600 700 L 1600 900 L 0 900 Z"
                    fill="#a3c585"
                />
                {[
                    [380, 700],
                    [620, 660],
                    [860, 700],
                    [1100, 650],
                    [1300, 700],
                ].map(([x, y]) => (
                    <Hus key={x} x={x} y={y} s={1.5} />
                ))}
                <path
                    d="M 380 560 C 600 380, 860 760, 1100 520 S 1300 420, 860 560 S 500 380, 620 540 S 1200 620, 1300 560"
                    fill="none"
                    stroke={ORANSJE}
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <Kort
                    x={800}
                    y={300}
                    linjer={['Rollene floker seg inn i hverandre']}
                    storrelse={38}
                />
            </>
        );
    if (beat <= 2)
        return (
            <>
                <Figur x={560} y={800} h={400} farge="#1e293b" hud="#e0ac69" har="#44403c" />
                {HATTER.map((h, i) => (
                    <motion.g
                        key={h.tekst}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: beat === 1 ? 0.4 + i * 0.6 : 0 }}
                    >
                        <Kort
                            x={h.x}
                            y={h.y}
                            linjer={[h.tekst]}
                            storrelse={36}
                            kant={h.farge}
                            tekstfarge={h.farge}
                        />
                    </motion.g>
                ))}
                <Tekst x={560} y={850} t="Én voksen" s={34} />
                <Deg x={1180} y={800} h={260} />
                {beat === 1 && (
                    <Tekst
                        x={800}
                        y={230}
                        t="Store norske leksikon:"
                        s={30}
                        vekt={700}
                        farge="#475569"
                    />
                )}
                {beat === 2 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        {/* Butikken bak dere */}
                        <rect
                            x={700}
                            y={220}
                            width={300}
                            height={180}
                            rx={14}
                            fill="#e0f2fe"
                            stroke="#0e7490"
                            strokeWidth={5}
                        />
                        <Tekst x={850} y={270} t="Butikken" s={38} farge="#0e7490" />
                        {[740, 820, 900].map((x, i) => (
                            <rect
                                key={x}
                                x={x}
                                y={300}
                                width={60}
                                height={70}
                                fill={['#ef4444', '#22c55e', '#3b82f6'][i]}
                            />
                        ))}
                        <Kort
                            x={1250}
                            y={440}
                            linjer={['Hvilken rolle gjelder nå?']}
                            storrelse={34}
                            farge="#fff7ed"
                            kant={ORANSJE}
                        />
                    </motion.g>
                )}
            </>
        );
    return (
        <>
            {/* Bygda: samme folk i mange sammenhenger */}
            <rect
                x={80}
                y={190}
                width={680}
                height={660}
                rx={30}
                fill="#ecfccb"
                stroke="#65a30d"
                strokeWidth={4}
            />
            <Tekst x={420} y={250} t="Liten bygd" s={44} farge="#3f6212" />
            {[
                [220, 430],
                [420, 380],
                [620, 430],
                [320, 620],
                [520, 620],
            ].map(([x, y], i, alle) =>
                alle
                    .slice(i + 1)
                    .map(([x2, y2]) => (
                        <line
                            key={`${x}${y}${x2}${y2}`}
                            x1={x}
                            y1={y}
                            x2={x2}
                            y2={y2}
                            stroke={ORANSJE}
                            strokeWidth={5}
                        />
                    ))
            )}
            {[
                [220, 430],
                [420, 380],
                [620, 430],
                [320, 620],
                [520, 620],
            ].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r={30} fill="#334155" />
            ))}
            <Tekst x={420} y={760} t="Floker er vanligere" s={34} vekt={700} />
            {/* Byen: folk kjenner hverandre fra én sammenheng */}
            <rect
                x={840}
                y={190}
                width={680}
                height={660}
                rx={30}
                fill="#e0f2fe"
                stroke="#0369a1"
                strokeWidth={4}
            />
            <Tekst x={1180} y={250} t="Stor by" s={44} farge="#075985" />
            {[0, 1, 2, 3].map((i) => {
                const y = 340 + i * 100;
                return (
                    <g key={i}>
                        <circle cx={1000} cy={y} r={26} fill="#334155" />
                        <circle cx={1360} cy={y} r={26} fill="#334155" />
                        <line x1={1026} y1={y} x2={1334} y2={y} stroke="#0369a1" strokeWidth={5} />
                    </g>
                );
            })}
            <Tekst x={1180} y={760} t="Ofte kjent fra én sammenheng" s={32} vekt={700} />
        </>
    );
}

/* ------------------------------------------------------------------ */

const OVERSKRIFTER: Record<Modus, string[]> = {
    rolle: [
        'Hva er en rolle?',
        'Hva er en norm?',
        'Hva er en forventning?',
        'Rollen som lærer',
        'Rollen som elev',
        'Ingen manual',
    ],
    ring: ['Elev', 'Venn', 'Spiller', 'Barnebarn', 'Kunde'],
    konflikt: [
        'Rollekonflikt',
        'Sjefen i midten',
        'Mor eller far med en frist',
        'Skolen ringer',
        'To roller drar i hver sin retning',
    ],
    bygd: [
        'I små samfunn',
        'Én person, tre roller',
        'Dere møtes i butikken',
        'Ifølge leksikonet: bygda og byen',
    ],
};

export function RollerTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'rolle';
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'rolle' && <Rolle beat={beat} />}
                {modus === 'ring' && <Ring beat={beat} />}
                {modus === 'konflikt' && <Konflikt beat={beat} />}
                {modus === 'bygd' && <Bygd beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
