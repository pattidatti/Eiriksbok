import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Boble, Figur, Flate, Kort, Merke, Overskrift, Vis } from './felles';
import { FONT } from './stil';

/**
 * Tankene bak NAP som tegninger med piler.
 * «kjede»: selveierskapet. Kroppen gir tid og krefter, jobben gjør dem til penger og ting,
 * og Rothbard sier du eier hele kjeden.
 * «regel»: NAP-regelen. Vold mot kropp eller eiendom er ikke lov, selvforsvar er unntaket,
 * og til slutt står staten der den som startet tvangen sto.
 * «samtale»: Hoppes argumentasjonsetikk. To som diskuterer, og ordene som sier noe annet
 * enn handlingen.
 */

type Modus = 'kjede' | 'regel' | 'samtale';

const PIL = 'nap-pil';

function Pil({
    x1,
    y1,
    x2,
    y2,
    farge = '#475569',
    bredde = 8,
}: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    farge?: string;
    bredde?: number;
}) {
    const id = `${PIL}-${farge.replace('#', '')}`;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <defs>
                <marker id={id} viewBox="0 0 10 10" refX={6} refY={5} markerWidth={4} markerHeight={4} orient="auto">
                    <path d="M 0 0 L 10 5 L 0 10 Z" fill={farge} />
                </marker>
            </defs>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={farge} strokeWidth={bredde} markerEnd={`url(#${id})`} strokeLinecap="round" />
        </motion.g>
    );
}

/* ----------------------------- Ikoner ----------------------------- */

function Klokke({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={78} fill="#ffffff" stroke="#0f172a" strokeWidth={8} />
            <line x1={x} y1={y} x2={x} y2={y - 52} stroke="#0f172a" strokeWidth={8} strokeLinecap="round" />
            <line x1={x} y1={y} x2={x + 38} y2={y + 14} stroke="#0f172a" strokeWidth={8} strokeLinecap="round" />
            <circle cx={x} cy={y} r={8} fill="#0f172a" />
        </g>
    );
}

function Lyn({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={78} fill="#fef3c7" stroke="#d97706" strokeWidth={6} />
            <path
                d={`M ${x + 12} ${y - 62} L ${x - 34} ${y + 8} L ${x - 2} ${y + 8} L ${x - 14} ${y + 62} L ${x + 36} ${y - 12} L ${x + 4} ${y - 12} Z`}
                fill="#f59e0b"
                stroke="#b45309"
                strokeWidth={4}
                strokeLinejoin="round"
            />
        </g>
    );
}

function Verdier({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {[0, 1, 2].map((i) => (
                <ellipse key={i} cx={x - 40} cy={y + 40 - i * 22} rx={46} ry={16} fill="#facc15" stroke="#a16207" strokeWidth={4} />
            ))}
            <rect x={x + 10} y={y - 30} width={86} height={86} rx={8} fill="#d6a76a" stroke="#7c4a1e" strokeWidth={5} />
            <line x1={x + 10} y1={y + 2} x2={x + 96} y2={y + 2} stroke="#7c4a1e" strokeWidth={5} />
        </g>
    );
}

function Hammer({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`rotate(-30 ${x} ${y})`}>
            <rect x={x - 8} y={y - 40} width={16} height={110} rx={6} fill="#92400e" />
            <rect x={x - 46} y={y - 62} width={92} height={36} rx={6} fill="#475569" />
        </g>
    );
}

function Hus({ x, y, skala = 1 }: { x: number; y: number; skala?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <rect x={-80} y={-110} width={160} height={110} fill="#fde68a" stroke="#92400e" strokeWidth={5} />
            <path d="M -100 -108 L 0 -190 L 100 -108 Z" fill="#c2410c" />
            <rect x={-22} y={-62} width={44} height={62} fill="#7c4a1e" />
        </g>
    );
}

function Statsbygg({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-120} y={-20} width={240} height={20} fill="#a8a29e" />
            {[-90, -45, 0, 45, 90].map((sx) => (
                <rect key={sx} x={sx - 11} y={-150} width={22} height={130} fill="#e7e5e4" stroke="#78716c" strokeWidth={3} />
            ))}
            <rect x={-125} y={-172} width={250} height={22} fill="#a8a29e" />
            <path d="M -130 -172 L 0 -232 L 130 -172 Z" fill="#78716c" />
        </g>
    );
}

/** Ring rundt en figur. */
function Ring({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <motion.ellipse
            cx={x}
            cy={y - 70}
            rx={92}
            ry={120}
            fill="none"
            stroke={farge}
            strokeWidth={8}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        />
    );
}

/* ----------------------------- Kjeden ----------------------------- */

function Kjede({ beat }: { beat: number }) {
    const y = 520;
    const overskrift = [
        'Rothbard: Du eier din egen kropp',
        'Selveierskap',
        'Kroppen gir tid og krefter',
        'Jobben gjør dem til penger og ting',
        'Rothbard: Du eier det du lager',
    ][Math.min(beat, 4)];
    return (
        <>
            <Overskrift tekst={overskrift} />
            {beat === 1 && <Ring x={220} y={y + 40} farge="#d97706" />}
            <Figur x={220} y={y + 90} farge="#2563eb" skala={1.5} />
            <Kort x={220} y={y + 160} tekst="Kroppen" str={34} />
            <Vis vis={beat === 1}>
                <Kort x={560} y={y - 60} tekst="Du eier deg selv" str={42} farge="#fef3c7" kant="#d97706" />
            </Vis>
            <Vis vis={beat >= 2}>
                <Pil x1={320} y1={y - 10} x2={440} y2={y - 80} />
                <Pil x1={320} y1={y + 30} x2={440} y2={y + 80} />
                <Klokke x={540} y={y - 130} />
                <Kort x={540} y={y - 10} tekst="Tiden" str={32} />
                <Lyn x={540} y={y + 120} />
                <Kort x={540} y={y + 235} tekst="Kreftene" str={32} />
            </Vis>
            <Vis vis={beat >= 3}>
                <Pil x1={640} y1={y - 110} x2={790} y2={y - 10} />
                <Pil x1={640} y1={y + 110} x2={790} y2={y + 40} />
                <circle cx={880} cy={y + 20} r={80} fill="#e2e8f0" stroke="#475569" strokeWidth={5} />
                <Hammer x={880} y={y + 20} />
                <Kort x={880} y={y + 150} tekst="Jobb" str={32} />
                <Pil x1={980} y1={y + 20} x2={1130} y2={y + 20} />
                <Verdier x={1250} y={y + 10} />
                <Kort x={1260} y={y + 150} tekst="Penger eller ting" str={32} />
            </Vis>
            <Vis vis={beat >= 4}>
                <path
                    d={`M 120 ${y + 260} Q 120 ${y + 310} 170 ${y + 310} L 1380 ${y + 310} Q 1430 ${y + 310} 1430 ${y + 260}`}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth={8}
                />
                <Kort x={1250} y={y - 150} tekst="Ditt, mener Rothbard" str={40} farge="#dbeafe" kant="#2563eb" />
            </Vis>
        </>
    );
}

/* ----------------------------- Regelen ----------------------------- */

function Regel({ beat }: { beat: number }) {
    const y = 700;
    const staten = beat >= 3;
    const overskrift = [
        'NAP: Ingen har rett til å bruke vold',
        'Unntaket: selvforsvar',
        'NAP: Å starte tvang er urettferdig',
        'Tilhengerne: staten har ikke lov heller',
    ][Math.min(beat, 3)];
    return (
        <>
            <Overskrift tekst={overskrift} />
            <Hus x={1380} y={y} skala={1.1} />
            <Kort x={1380} y={y + 60} tekst="Eiendom" str={30} />
            <Figur x={1120} y={y} farge="#16a34a" skala={1.5} />
            <Kort x={1120} y={y + 60} tekst="Kropp" str={30} />
            {!staten && <Figur x={380} y={y} farge="#ea580c" skala={1.5} />}
            {beat === 2 && <Ring x={380} y={y - 30} farge="#dc2626" />}
            {!staten && <Kort x={380} y={y + 60} tekst={beat === 2 ? 'Starter tvang' : 'En annen'} str={30} />}
            {staten && (
                <>
                    <Statsbygg x={380} y={y} />
                    <Kort x={380} y={y + 60} tekst="Staten" str={30} />
                </>
            )}
            {beat !== 1 && (
                <>
                    <Pil x1={520} y1={y - 150} x2={980} y2={y - 150} farge="#dc2626" bredde={12} />
                    <Kort
                        x={750}
                        y={y - 250}
                        tekst={staten ? 'Tvinge folk til å tjene andre' : 'Vold mot kropp eller eiendom'}
                        str={36}
                    />
                    <Merke x={750} y={y - 50} ok={false} r={50} />
                    {beat === 3 && (
                        <Kort x={750} y={y + 60} tekst="Tilhengerne: ikke lov" str={34} farge="#fee2e2" kant="#dc2626" />
                    )}
                </>
            )}
            {beat === 1 && (
                <>
                    <Pil x1={520} y1={y - 190} x2={930} y2={y - 190} farge="#dc2626" bredde={10} />
                    <Kort x={740} y={y - 270} tekst="Noen angriper" str={32} />
                    <g>
                        <path d={`M 1010 ${y - 260} L 1060 ${y - 240} Q 1058 ${y - 170} 1010 ${y - 140} Q 962 ${y - 170} 960 ${y - 240} Z`} fill="#16a34a" stroke="#14532d" strokeWidth={5} />
                    </g>
                    <Pil x1={980} y1={y - 80} x2={560} y2={y - 80} farge="#16a34a" bredde={10} />
                    <Kort x={750} y={y - 10} tekst="Forsvare seg: lov" str={36} farge="#dcfce7" kant="#16a34a" />
                    <Merke x={750} y={y + 80} ok r={40} />
                </>
            )}
        </>
    );
}

/* ----------------------------- Samtalen ----------------------------- */

function Samtale({ beat }: { beat: number }) {
    const y = 760;
    const v = 470;
    const h = 1130;
    const overskrift = [
        'Hoppe: argumentasjonsetikk',
        'Å overbevise: ord og argumenter',
        'Slår du, diskuterer du ikke',
        'Hoppe: begge godtar den andres kropp',
        'Hoppe: ordene sier vold, handlingen fred',
        'Hoppe: frihet er grunnlaget for samtale',
    ][Math.min(beat, 5)];
    return (
        <>
            <Overskrift tekst={overskrift} str={46} />
            {(beat === 3 || beat === 5) && (
                <>
                    <Ring x={v} y={y - 50} farge="#16a34a" />
                    <Ring x={h} y={y - 50} farge="#16a34a" />
                </>
            )}
            <Figur x={v} y={y} farge="#2563eb" skala={1.5} />
            <Figur x={h} y={y} farge="#ea580c" skala={1.5} />
            {beat === 0 && (
                <>
                    <Kort x={v} y={y + 60} tekst="Du" str={32} />
                    <Kort x={h} y={y + 60} tekst="Den andre" str={32} />
                </>
            )}
            {beat === 1 && (
                <>
                    <Boble x={v + 40} y={y - 230} tekst="Vold er greit, fordi ..." />
                    <Boble x={h - 40} y={y - 400} tekst="Hvorfor det?" farge="#ffedd5" />
                    <Kort x={800} y={y + 60} tekst="Ord og argumenter" str={36} />
                </>
            )}
            {beat === 2 && (
                <>
                    <Kort x={800} y={220} tekst="Bruke ord: å diskutere" str={40} farge="#dcfce7" kant="#16a34a" />
                    <Merke x={800} y={305} ok r={36} />
                    <Kort x={800} y={400} tekst="Slå: å slåss, ikke diskutere" str={40} farge="#fee2e2" kant="#dc2626" />
                    <Merke x={800} y={485} ok={false} r={36} />
                </>
            )}
            {(beat === 3 || beat === 5) && (
                <>
                    <Kort x={v} y={y + 60} tekst="Styrer egen kropp" str={30} />
                    <Kort x={h} y={y + 60} tekst="Styrer egen kropp" str={30} />
                </>
            )}
            {beat === 4 && (
                <>
                    <Boble x={v + 60} y={y - 230} tekst="Ordene: vold er greit" farge="#fee2e2" />
                    <Kort x={800} y={y + 60} tekst="Handlingen: en fredelig samtale" str={34} farge="#dcfce7" kant="#16a34a" />
                    <Kort x={470} y={330} tekst="Selvmotsigelse" str={44} farge="#dc2626" tekstFarge="#ffffff" kant="#7f1d1d" />
                </>
            )}
            {beat === 5 && (
                <Kort x={800} y={330} tekst="Frihet" str={56} farge="#dcfce7" kant="#16a34a" />
            )}
        </>
    );
}

export function NapPiler({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kjede';
    return (
        <Flate bakgrunn="#f4efe6">
            <g style={FONT}>
                {modus === 'kjede' && <Kjede beat={beat} />}
                {modus === 'regel' && <Regel beat={beat} />}
                {modus === 'samtale' && <Samtale beat={beat} />}
            </g>
        </Flate>
    );
}
