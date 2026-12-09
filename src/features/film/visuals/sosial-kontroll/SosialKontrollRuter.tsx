import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Sorteringsbrettet i filmen om sosial kontroll (SVG, 1600x900). Fire moduser:
 * - sanksjon: «du gjør noe» deler seg i belønning (grønn) og straff (rød), med eksempler.
 * - uformell: ringer rundt deg. Folk som betyr noe for deg står nærmest og trykker hardest.
 * - formell: kjeden fra lover til politi og domstoler, vekteren og vaktmesteren, og foreldre
 *   som bruker begge typene.
 * - ruter: de fire rutene (positiv/negativ x uformell/formell) med ett eksempel i hver.
 */

type Modus = 'sanksjon' | 'uformell' | 'formell' | 'ruter';

const GRONN = '#0f766e';
const ROD = '#b91c1c';
const BLA = '#1d4ed8';
const LILLA = '#7c3aed';
const MORK = '#0f172a';
const GRA = '#64748b';

/** Bredde på et kort ut fra teksten (ca. 0,62 x skriftstørrelse per tegn i fet skrift). */
const bredde = (tekst: string, fs: number) => Math.round(tekst.length * fs * 0.62 + fs * 1.6);

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {children}
        </motion.g>
    );
}

/** Et kort med tekst, midtstilt på (x, y). */
function Kort({
    x,
    y,
    tekst,
    farge,
    fs = 38,
    fylt = false,
    min = 0,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    fs?: number;
    fylt?: boolean;
    min?: number;
}) {
    const b = Math.max(min, bredde(tekst, fs));
    const h = fs * 1.9;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={18}
                fill={fylt ? farge : '#ffffff'}
                stroke={farge}
                strokeWidth={4}
            />
            <text
                x={x}
                y={y + fs * 0.36}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={800}
                fill={fylt ? '#ffffff' : farge}
            >
                {tekst}
            </text>
        </g>
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            x={800}
            y={96}
            textAnchor="middle"
            fontSize={54}
            fontWeight={900}
            fill={MORK}
        >
            {tekst}
        </motion.text>
    );
}

/** En liten person: hode og kropp. */
function Person({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <circle cx={0} cy={-34} r={20} fill="#fcd9b6" stroke={farge} strokeWidth={4} />
            <path d="M -30 30 Q -30 -8 0 -8 Q 30 -8 30 30 Z" fill={farge} />
        </g>
    );
}

/* ---------- sanksjon ---------- */

function Sanksjon({ beat }: { beat: number }) {
    const titler = [
        'Sanksjon: en reaksjon på det du gjør',
        'Positiv sanksjon: belønning',
        'Negativ sanksjon: straff',
        'Belønning: lettere å gjøre det igjen',
        'Straff: du tenker deg om',
    ];
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            <Person x={800} y={260} farge={MORK} s={1.3} />
            <Kort x={800} y={340} tekst="Du gjør noe" farge={MORK} fs={34} />
            <path d="M 700 360 Q 520 380 420 450" stroke={GRONN} strokeWidth={8} fill="none" />
            <path d="M 900 360 Q 1080 380 1180 450" stroke={ROD} strokeWidth={8} fill="none" />
            <Kort x={400} y={490} tekst="Belønning" farge={GRONN} fs={44} fylt min={360} />
            <Kort x={1200} y={490} tekst="Straff" farge={ROD} fs={44} fylt min={360} />
            <Vis nar={beat >= 1}>
                <Kort x={300} y={600} tekst="ros" farge={GRONN} fs={36} />
                <Kort x={500} y={600} tekst="premie" farge={GRONN} fs={36} />
            </Vis>
            <Vis nar={beat >= 2}>
                <Kort x={980} y={600} tekst="kjeft" farge={ROD} fs={36} />
                <Kort x={1220} y={600} tekst="latter" farge={ROD} fs={36} />
                <Kort x={1420} y={600} tekst="bot" farge={ROD} fs={36} />
            </Vis>
            <Vis nar={beat >= 3}>
                <Kort
                    x={400}
                    y={720}
                    tekst="Treneren roser deg for heiingen"
                    farge={GRONN}
                    fs={30}
                />
                <Kort
                    x={400}
                    y={800}
                    tekst="Du heier igjen neste gang"
                    farge={GRONN}
                    fs={30}
                    fylt
                />
            </Vis>
            <Vis nar={beat >= 4}>
                <Kort x={1200} y={720} tekst="Vennene ler av klærne dine" farge={ROD} fs={30} />
                <Kort x={1200} y={800} tekst="Du tenker deg kanskje om" farge={ROD} fs={30} fylt />
            </Vis>
        </>
    );
}

/* ---------- uformell ---------- */

function Uformell({ beat }: { beat: number }) {
    const titler = [
        'Uformell kontroll: fra folk rundt deg',
        'Vennegjengen reagerer',
        'Virker best fra dem som betyr noe',
    ];
    const indre = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        return { x: 800 + Math.cos(a) * 190, y: 540 + Math.sin(a) * 150 };
    });
    const ytre = Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + 0.3;
        return { x: 800 + Math.cos(a) * 520, y: 540 + Math.sin(a) * 300 };
    }).filter((p) => p.y > 300);
    const sterk = beat >= 2;
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            <ellipse
                cx={800}
                cy={540}
                rx={520}
                ry={300}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={4}
                strokeDasharray="14 12"
            />
            <ellipse
                cx={800}
                cy={540}
                rx={190}
                ry={150}
                fill={sterk ? '#ccfbf1' : 'none'}
                stroke={GRONN}
                strokeWidth={sterk ? 8 : 4}
            />
            {ytre.map((p, i) => (
                <g key={i} opacity={sterk ? 0.35 : 0.8}>
                    <Person x={p.x} y={p.y + 30} farge={GRA} s={0.8} />
                </g>
            ))}
            {indre.map((p, i) => (
                <Person key={i} x={p.x} y={p.y + 30} farge={GRONN} s={0.8} />
            ))}
            <Person x={800} y={560} farge={MORK} s={1.1} />
            <text x={800} y={630} textAnchor="middle" fontSize={34} fontWeight={800} fill={MORK}>
                Du
            </text>
            <Vis nar={beat === 0}>
                <Kort x={800} y={200} tekst="Står ikke skrevet noe sted" farge={GRA} fs={34} />
            </Vis>
            <Vis nar={beat === 1}>
                <Kort
                    x={380}
                    y={200}
                    tekst="Omtenksom? Vennene setter pris på det"
                    farge={GRONN}
                    fs={28}
                />
                <Kort
                    x={1240}
                    y={200}
                    tekst="Gjerrig? Vennene reagerer negativt"
                    farge={ROD}
                    fs={28}
                />
            </Vis>
            <Vis nar={sterk}>
                <Kort
                    x={800}
                    y={200}
                    tekst="Folk som betyr noe for deg"
                    farge={GRONN}
                    fs={34}
                    fylt
                />
                <Kort x={260} y={860} tekst="fremmede" farge={GRA} fs={30} />
            </Vis>
        </>
    );
}

/* ---------- formell ---------- */

function Formell({ beat }: { beat: number }) {
    const titler = [
        'Formell kontroll: en offisiell oppgave',
        'Lover, politi og domstoler',
        'Vekteren og vaktmesteren',
        'Foreldre: faste regler er formelle',
        'Foreldre: ros og sure miner er uformelle',
    ];
    const foreldre = beat >= 3;
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            <rect
                x={60}
                y={170}
                width={620}
                height={680}
                rx={28}
                fill="#f0fdfa"
                stroke={GRONN}
                strokeWidth={4}
            />
            <text x={370} y={232} textAnchor="middle" fontSize={44} fontWeight={900} fill={GRONN}>
                Uformell
            </text>
            <text x={370} y={282} textAnchor="middle" fontSize={28} fontWeight={700} fill={GRA}>
                folk rundt deg
            </text>
            <rect
                x={920}
                y={170}
                width={620}
                height={680}
                rx={28}
                fill="#eff6ff"
                stroke={BLA}
                strokeWidth={4}
            />
            <text x={1230} y={232} textAnchor="middle" fontSize={44} fontWeight={900} fill={BLA}>
                Formell
            </text>
            <text x={1230} y={282} textAnchor="middle" fontSize={28} fontWeight={700} fill={GRA}>
                en offisiell oppgave
            </text>
            <Kort x={370} y={370} tekst="venner" farge={GRONN} fs={34} />
            <Kort x={370} y={460} tekst="familie" farge={GRONN} fs={34} />
            <Vis nar={beat >= 1}>
                <Kort x={1230} y={360} tekst="Staten: lover" farge={BLA} fs={34} />
                <Kort x={1100} y={460} tekst="politiet" farge={BLA} fs={34} fylt />
                <Kort x={1370} y={460} tekst="domstolene" farge={BLA} fs={34} fylt />
            </Vis>
            <Vis nar={beat >= 2}>
                <Kort x={1230} y={570} tekst="Vekteren: gjengen som bråker" farge={BLA} fs={30} />
                <Kort x={1230} y={655} tekst="Vaktmesteren: søppelsortering" farge={BLA} fs={30} />
            </Vis>
            <Vis nar={foreldre}>
                <g>
                    <circle
                        cx={800}
                        cy={500}
                        r={95}
                        fill="#ffffff"
                        stroke={LILLA}
                        strokeWidth={5}
                    />
                    <Person x={775} y={520} farge={LILLA} s={0.9} />
                    <Person x={825} y={520} farge={LILLA} s={0.9} />
                    <text
                        x={800}
                        y={630}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill={LILLA}
                    >
                        Foreldre
                    </text>
                </g>
                <path d="M 895 520 L 1000 750" stroke={LILLA} strokeWidth={6} fill="none" />
                <Kort x={1230} y={760} tekst="Hjemmetid og tid på nett" farge={LILLA} fs={32} />
            </Vis>
            <Vis nar={beat >= 4}>
                <path d="M 705 520 L 600 600" stroke={LILLA} strokeWidth={6} fill="none" />
                <Kort x={370} y={640} tekst="Ros når du hjelper til" farge={GRONN} fs={32} />
                <Kort x={370} y={740} tekst="Sure når du er egoistisk" farge={ROD} fs={32} />
            </Vis>
        </>
    );
}

/* ---------- fire ruter ---------- */

const RUTER = [
    { tekst: 'Et takk', farge: GRONN, rad: 0, kol: 0, fra: 1 },
    { tekst: 'En forfremmelse', farge: GRONN, rad: 0, kol: 1, fra: 2 },
    { tekst: 'En sint kommentar', farge: ROD, rad: 1, kol: 0, fra: 3 },
    { tekst: 'En parkeringsbot', farge: ROD, rad: 1, kol: 1, fra: 4 },
];

function Ruter({ beat }: { beat: number }) {
    const titler = [
        'To skiller, fire typer reaksjoner',
        'Positiv og uformell',
        'Positiv og formell',
        'Negativ og uformell',
        'Negativ og formell',
    ];
    const x0 = 480;
    const y0 = 250;
    const b = 500;
    const h = 290;
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            <text
                x={x0 + b / 2}
                y={y0 - 26}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill={GRA}
            >
                Uformell
            </text>
            <text
                x={x0 + b * 1.5 + 20}
                y={y0 - 26}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill={GRA}
            >
                Formell
            </text>
            <text
                x={x0 - 30}
                y={y0 + h / 2 + 14}
                textAnchor="end"
                fontSize={40}
                fontWeight={900}
                fill={GRONN}
            >
                Belønning
            </text>
            <text
                x={x0 - 30}
                y={y0 + h * 1.5 + 34}
                textAnchor="end"
                fontSize={40}
                fontWeight={900}
                fill={ROD}
            >
                Straff
            </text>
            {RUTER.map((r) => {
                const x = x0 + r.kol * (b + 20);
                const y = y0 + r.rad * (h + 20);
                const aktiv = beat === r.fra;
                const vist = beat >= r.fra;
                return (
                    <g key={r.tekst}>
                        <rect
                            x={x}
                            y={y}
                            width={b}
                            height={h}
                            rx={24}
                            fill={vist ? (r.rad === 0 ? '#ccfbf1' : '#fee2e2') : '#f1f5f9'}
                            stroke={aktiv ? r.farge : '#cbd5e1'}
                            strokeWidth={aktiv ? 8 : 4}
                        />
                        <Vis nar={vist}>
                            <text
                                x={x + b / 2}
                                y={y + h / 2 + 16}
                                textAnchor="middle"
                                fontSize={46}
                                fontWeight={900}
                                fill={r.farge}
                            >
                                {r.tekst}
                            </text>
                        </Vis>
                    </g>
                );
            })}
        </>
    );
}

export function SosialKontrollRuter({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'sanksjon';
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full"
            >
                {modus === 'sanksjon' && <Sanksjon beat={beat} />}
                {modus === 'uformell' && <Uformell beat={beat} />}
                {modus === 'formell' && <Formell beat={beat} />}
                {modus === 'ruter' && <Ruter beat={beat} />}
            </svg>
        </div>
    );
}
