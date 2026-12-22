import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Hake, Kryss, Overskrift, Tekst, Vis } from './felles';

/**
 * Tavla med de seks kravene før en krig kan starte (jus ad bellum).
 * «krav»: kravene kommer to og to, og til slutt lyser alle seks samtidig.
 * «test»: tre oppdiktede land fra artikkelens oppgave (Varnia, Brakia, Tora) prøves mot kravene.
 * «misbruk»: pasifistenes kritikk. Hele lista blir krysset av, og så atomvåpnene.
 */

type Modus = 'krav' | 'test' | 'misbruk';

const BAKGRUNN = '#1e293b';
const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };

const KRAV = [
    { tittel: 'Rettferdig grunn', tekst: 'Som å beskytte uskyldige sivile' },
    { tittel: 'Rett hensikt', tekst: 'Ingen skjult plan, som å ta land' },
    { tittel: 'Rett myndighet', tekst: 'Lovlige ledere, åpent og riktig' },
    { tittel: 'Siste utvei', tekst: 'Fredelige løsninger prøvd først' },
    { tittel: 'Håp om å lykkes', tekst: 'Rimelig sjanse for å nå målet' },
    { tittel: 'Forholdsmessighet', tekst: 'Skaden ikke større enn det gode' },
];

const KORT_B = 470;
const KORT_H = 200;

function kortPos(i: number) {
    const kol = i % 3;
    const rad = Math.floor(i / 3);
    return { x: 300 + kol * 500, y: 330 + rad * 250 };
}

function KravKort({
    i,
    lampe,
    dempet = false,
    kryss = false,
}: {
    i: number;
    lampe: 'av' | 'gul' | 'gronn';
    dempet?: boolean;
    kryss?: boolean;
}) {
    const { x, y } = kortPos(i);
    const k = KRAV[i];
    const lampeFarge = { av: '#475569', gul: '#facc15', gronn: '#22c55e' }[lampe];
    return (
        <g opacity={dempet ? 0.18 : 1}>
            <rect
                x={x - KORT_B / 2}
                y={y - KORT_H / 2}
                width={KORT_B}
                height={KORT_H}
                rx={22}
                fill="#f8fafc"
            />
            <circle cx={x - KORT_B / 2 + 50} cy={y - 40} r={22} fill={lampeFarge} />
            <text
                x={x - KORT_B / 2 + 90}
                y={y - 28}
                fontSize={34}
                fontWeight={800}
                fill="#0f172a"
                style={FONT}
            >
                {k.tittel}
            </text>
            {!kryss && (
                <text
                    x={x - KORT_B / 2 + 30}
                    y={y + 40}
                    fontSize={26}
                    fontWeight={600}
                    fill="#334155"
                    style={FONT}
                >
                    {k.tekst}
                </text>
            )}
            {kryss && (
                <motion.path
                    d={`M ${x + KORT_B / 2 - 70} ${y + 50} l 18 22 l 38 -50`}
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.3 + i * 0.45, duration: 0.35 }}
                />
            )}
        </g>
    );
}

function Krav({ beat }: { beat: number }) {
    const synlig = (i: number) => beat >= 1 + Math.floor(i / 2);
    const overskrift = [
        'Jus ad bellum: retten til å gå til krig',
        'Grunnen og hensikten',
        'Hvem som bestemmer, og siste utvei',
        'Håp om å lykkes, og forholdsmessighet',
        'Alle seks samtidig',
    ][Math.min(beat, 4)];
    return (
        <>
            <Vis vis={beat === 0}>
                {[0, 1, 2].map((i) => (
                    <Figur
                        key={i}
                        x={620 + i * 180}
                        y={610}
                        skala={1.3}
                        farge={['#334155', '#1e3a8a', '#7c2d12'][i]}
                        hud={['#e0b98a', '#f0c9a0', '#c68e5f'][i]}
                    />
                ))}
                <rect x={430} y={600} width={740} height={40} rx={10} fill="#92400e" />
                <rect x={500} y={680} width={600} height={70} rx={20} fill="#f8fafc" />
                <Tekst x={800} y={727} str={34}>
                    Politikerne som bestemmer
                </Tekst>
                <Tekst x={800} y={300} str={44} farge="#f8fafc">
                    Seks krav før en krig kan starte
                </Tekst>
            </Vis>
            {KRAV.map((_, i) =>
                synlig(i) ? (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: (i % 2) * 0.8 }}
                    >
                        <KravKort
                            i={i}
                            lampe={beat >= 4 ? 'gronn' : 'gul'}
                            dempet={beat >= 1 && beat <= 3 && Math.floor(i / 2) !== beat - 1}
                        />
                    </motion.g>
                ) : null
            )}
            <Vis vis={beat >= 4}>
                <rect x={300} y={772} width={1000} height={84} rx={42} fill="#16a34a" />
                <Tekst x={800} y={827} str={38} farge="#ffffff">
                    Alle seks må være oppfylt samtidig
                </Tekst>
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

const LAND = ['Varnia', 'Brakia', 'Tora'];
const KORT_NAVN = [
    'Grunn',
    'Hensikt',
    'Myndighet',
    'Siste utvei',
    'Håp om å lykkes',
    'Forholdsmessig',
];
// true = oppfylt, false = svikter. Fra oppgaven RettferdigKrigTest i artikkelen.
const SVAR: boolean[][] = [
    [true, true, true, true, true, true],
    [false, false, false, false, true, false],
    [true, true, true, true, false, false],
];
const DOM = [
    { tekst: 'Rettferdig', farge: '#16a34a' },
    { tekst: 'Urettferdig', farge: '#dc2626' },
    { tekst: 'Ikke rettferdig', farge: '#dc2626' },
];
const KOL_X = [760, 1070, 1380];
const RAD_Y = (r: number) => 268 + r * 78;

function Test({ beat }: { beat: number }) {
    const fokus = beat === 0 ? -1 : beat === 1 ? 0 : beat === 2 ? 1 : 2;
    const vist = (kol: number, rad: number) => {
        if (kol === 0) return beat >= 1;
        if (kol === 1) return beat >= 2;
        if (rad >= 4) return beat >= 4;
        return beat >= 3;
    };
    const overskrift = [
        'Tre oppdiktede land',
        'Varnia blir angrepet',
        'Brakia vil ha oljen til nabolandet',
        'Lille Tora vil verne sivile',
        'Tora: uten håp, og skaden blir større',
    ][Math.min(beat, 4)];
    return (
        <>
            {fokus >= 0 && (
                <rect
                    x={KOL_X[fokus] - 140}
                    y={150}
                    width={280}
                    height={712}
                    rx={26}
                    fill="#334155"
                />
            )}
            {KORT_NAVN.map((n, r) => (
                <text
                    key={n}
                    x={560}
                    y={RAD_Y(r) + 12}
                    textAnchor="end"
                    fontSize={32}
                    fontWeight={700}
                    fill="#e2e8f0"
                    style={FONT}
                >
                    {n}
                </text>
            ))}
            {LAND.map((land, k) => {
                const dempet = fokus >= 0 && k !== fokus;
                return (
                    <g key={land} opacity={dempet ? 0.4 : 1}>
                        <text
                            x={KOL_X[k]}
                            y={200}
                            textAnchor="middle"
                            fontSize={42}
                            fontWeight={800}
                            fill="#f8fafc"
                            style={FONT}
                        >
                            {land}
                        </text>
                        {KORT_NAVN.map((_, r) => {
                            const x = KOL_X[k];
                            const y = RAD_Y(r);
                            if (!vist(k, r)) {
                                return (
                                    <circle
                                        key={r}
                                        cx={x}
                                        cy={y}
                                        r={28}
                                        fill="none"
                                        stroke="#64748b"
                                        strokeWidth={4}
                                    />
                                );
                            }
                            return (
                                <motion.g
                                    key={r}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 + r * 0.25 }}
                                >
                                    <circle cx={x} cy={y} r={30} fill="#f8fafc" />
                                    {SVAR[k][r] ? (
                                        <Hake x={x} y={y} r={18} />
                                    ) : (
                                        <Kryss x={x} y={y} r={14} />
                                    )}
                                </motion.g>
                            );
                        })}
                        {((k === 0 && beat >= 1) ||
                            (k === 1 && beat >= 2) ||
                            (k === 2 && beat >= 4)) && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.8 }}
                            >
                                <rect
                                    x={KOL_X[k] - 125}
                                    y={760}
                                    width={250}
                                    height={70}
                                    rx={20}
                                    fill={DOM[k].farge}
                                />
                                <text
                                    x={KOL_X[k]}
                                    y={806}
                                    textAnchor="middle"
                                    fontSize={k === 2 ? 30 : 34}
                                    fontWeight={800}
                                    fill="#ffffff"
                                    style={FONT}
                                >
                                    {DOM[k].tekst}
                                </text>
                            </motion.g>
                        )}
                    </g>
                );
            })}
            <Vis vis={beat === 2}>
                <text
                    x={KOL_X[1]}
                    y={RAD_Y(4) + 6}
                    textAnchor="start"
                    dx={46}
                    fontSize={30}
                    fontWeight={700}
                    fill="#e2e8f0"
                    style={FONT}
                >
                    vinner trolig
                </text>
            </Vis>
            <Vis vis={beat === 3}>
                <text
                    x={KOL_X[2]}
                    y={RAD_Y(4) + 6}
                    textAnchor="end"
                    dx={-46}
                    fontSize={30}
                    fontWeight={700}
                    fill="#e2e8f0"
                    style={FONT}
                >
                    få soldater
                </text>
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

function Atom() {
    return (
        <g transform="translate(800 520)">
            {[0, 60, 120].map((r) => (
                <ellipse
                    key={r}
                    cx={0}
                    cy={0}
                    rx={190}
                    ry={64}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth={10}
                    transform={`rotate(${r})`}
                />
            ))}
            <circle cx={0} cy={0} r={34} fill="#fbbf24" />
        </g>
    );
}

function Misbruk({ beat }: { beat: number }) {
    const overskrift = [
        'Pasifistene: tanken er farlig',
        'Pasifistene: listen blir alltid «oppfylt»',
        'Pasifistene: atomkrig kan gi katastrofale følger',
    ][Math.min(beat, 2)];
    return (
        <>
            {KRAV.map((_, i) =>
                beat >= 2 ? null : (
                    <KravKort
                        key={i}
                        i={i}
                        lampe={beat === 1 ? 'gronn' : 'av'}
                        kryss={beat === 1}
                    />
                )
            )}
            <Vis vis={beat >= 2}>
                <Atom />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

export function RettferdigKrigTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'krav';
    return (
        <div className="absolute inset-0" style={{ background: BAKGRUNN }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'krav' && <Krav beat={beat} />}
                {modus === 'test' && <Test beat={beat} />}
                {modus === 'misbruk' && <Misbruk beat={beat} />}
            </svg>
        </div>
    );
}
