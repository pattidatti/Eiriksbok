import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Kort, Person, Rein, Tittel, Turbin, Vis } from './felles2d';
import { GRAA, GRONN, GUL, MORK, ROD } from './farger';

/**
 * Retten i Fosen-filmen, tegnet i 2D på 1600x900.
 *
 * «veien»: beitet med turbiner, penger som erstatning, og saken som går opp til Høyesterett.
 * «dommere»: storkammeret med elleve dommere som alle er enige, og konsesjonen som er ugyldig.
 * «vekt»: «klima mot reindrift» som en vekt. Den tipper aldri: artikkelen sier at retten ikke
 * veide, så vekta står i balanse og blir et spørsmål.
 * «gjerde»: vekta byttes med et gjerde (artikkelens eget bilde), og så den andre grunnen: andre
 * måter å bygge ut på.
 */

type Modus = 'veien' | 'dommere' | 'vekt' | 'gjerde';

const TITLER: Record<Modus, string[]> = {
    veien: [
        'Reineierne: turbinene tar beitet',
        'Først: strid om erstatning',
        'Reineierne: penger er ikke nok',
        'Helt til Høyesterett',
    ],
    dommere: [
        'Høyesterett, 11. oktober 2021',
        'Storkammer: elleve dommere',
        'Alle elleve var enige',
        'Konsesjonen var ugyldig',
    ],
    vekt: [
        'Mange sa: klima mot reindrift',
        'Den ene siden: grønn strøm',
        'Den andre siden: vinterbeitet',
        'Høyesterett: grønn energi er viktig',
        'Likevel vant ikke det argumentet',
    ],
    gjerde: [
        'Grunn 1: artikkel 27 er ingen vekt',
        'Tenk på det som et gjerde',
        'Grunn 2: andre måter å bygge ut på',
        'Ifølge Høyesterett: ingen ekte kollisjon',
    ],
};

export function FosenRetten({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'veien';
    const titler = TITLER[modus];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#eef2f7' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'veien' && <Veien beat={beat} />}
                {modus === 'dommere' && <Dommere beat={beat} />}
                {modus === 'vekt' && <Vekt beat={beat} />}
                {modus === 'gjerde' && <Gjerde beat={beat} />}
                <Tittel tekst={titler[Math.min(beat, titler.length - 1)]} />
            </svg>
        </div>
    );
}

/* ---------------------------------- Felles --------------------------------- */

/** Et snødekt fjell med reinflokk, og turbiner når `turbiner` er sant. */
function Beitet({
    x,
    y,
    turbiner,
    skala = 1,
}: {
    x: number;
    y: number;
    turbiner: boolean;
    skala?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -300 0 L -170 -150 L -60 -90 L 40 -190 L 300 0 Z" fill="#e2e8f0" />
            <path d="M -300 0 L 300 0 L 300 30 L -300 30 Z" fill="#f8fafc" />
            {[-200, -130, -60].map((rx, i) => (
                <Rein key={rx} x={rx} y={20} skala={0.55} speil={i === 1} />
            ))}
            {turbiner &&
                [-10, 90, 190, 260].map((tx, i) => (
                    <motion.g
                        key={tx}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.2 }}
                    >
                        <Turbin x={tx} y={i === 0 ? -150 : i === 1 ? -110 : -55} h={150} />
                    </motion.g>
                ))}
        </g>
    );
}

/** Høyesterett som en bygning med søyler. */
function Hus({ x, y, skala = 1 }: { x: number; y: number; skala?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path
                d="M -170 -230 L 0 -310 L 170 -230 Z"
                fill="#cbd5e1"
                stroke={GRAA}
                strokeWidth={3}
            />
            <rect
                x={-170}
                y={-230}
                width={340}
                height={22}
                fill="#e2e8f0"
                stroke={GRAA}
                strokeWidth={3}
            />
            {[-130, -65, 0, 65, 130].map((sx) => (
                <rect
                    key={sx}
                    x={sx - 14}
                    y={-208}
                    width={28}
                    height={180}
                    fill="#f8fafc"
                    stroke={GRAA}
                    strokeWidth={3}
                />
            ))}
            <rect
                x={-190}
                y={-28}
                width={380}
                height={28}
                fill="#e2e8f0"
                stroke={GRAA}
                strokeWidth={3}
            />
        </g>
    );
}

function Mynter({ x, y, n }: { x: number; y: number; n: number }) {
    return (
        <g>
            {Array.from({ length: n }, (_, i) => (
                <motion.ellipse
                    key={i}
                    cx={x}
                    cy={y - i * 16}
                    rx={58}
                    ry={16}
                    fill={GUL}
                    stroke="#854d0e"
                    strokeWidth={3}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.12 }}
                />
            ))}
        </g>
    );
}

/* ---------------------------------- Veien ---------------------------------- */

function Veien({ beat }: { beat: number }) {
    return (
        <>
            <Beitet x={420} y={700} turbiner skala={1.1} />
            <Vis nar={beat === 0} forsinkelse={1}>
                <Kort
                    x={170}
                    y={760}
                    linjer={['Vinterbeitet: nå med turbiner']}
                    farge={ROD}
                    fs={34}
                />
            </Vis>
            <Vis nar={beat >= 1 && beat <= 2}>
                <Mynter x={1050} y={640} n={9} />
                <Kort
                    x={900}
                    y={700}
                    linjer={['Erstatning:', 'penger for det de tapte']}
                    farge={GUL}
                    fs={34}
                />
            </Vis>
            <Vis nar={beat === 2} forsinkelse={0.4}>
                <text
                    x={800}
                    y={500}
                    textAnchor="middle"
                    fontSize={150}
                    fontWeight={900}
                    fill={ROD}
                >
                    ≠
                </text>
                <Kort
                    x={260}
                    y={140}
                    linjer={['Uten vinterbeite:', 'ingen reindrift']}
                    farge={ROD}
                    fs={38}
                />
            </Vis>
            <Vis nar={beat >= 3}>
                <Hus x={1250} y={700} skala={0.9} />
                <text
                    x={1250}
                    y={760}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={MORK}
                >
                    Høyesterett
                </text>
                <motion.path
                    d="M 720 560 C 880 520 960 420 1050 420"
                    fill="none"
                    stroke={GRONN}
                    strokeWidth={12}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                />
                <path d="M 1050 395 L 1090 420 L 1050 445 Z" fill={GRONN} />
            </Vis>
        </>
    );
}

/* --------------------------------- Dommere --------------------------------- */

const DOMMERE = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.04 + (0.92 * i) / 10);
    return { x: 800 - Math.cos(a) * 660, y: 640 - Math.sin(a) * 320 };
});

function Dommere({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <Hus x={800} y={760} skala={1.3} />
                <Vis nar>
                    <Kort x={800} y={790} linjer={['11. oktober 2021']} farge={MORK} fs={44} midt />
                </Vis>
            </>
        );
    }
    return (
        <>
            {DOMMERE.map((d, i) => (
                <motion.g
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: beat === 1 ? 0.2 + i * 0.12 : 0 }}
                >
                    <rect x={d.x - 44} y={d.y - 40} width={88} height={50} rx={10} fill="#78350f" />
                    <Person x={d.x} y={d.y} farge="#1e293b" skala={0.7} />
                    {beat >= 2 && (
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: beat === 2 ? 0.3 + i * 0.15 : 0 }}
                        >
                            <circle cx={d.x + 40} cy={d.y - 120} r={24} fill={GRONN} />
                            <path
                                d={`M ${d.x + 28} ${d.y - 120} l 9 10 l 16 -20`}
                                stroke="#ffffff"
                                strokeWidth={6}
                                fill="none"
                                strokeLinecap="round"
                            />
                        </motion.g>
                    )}
                </motion.g>
            ))}
            <Vis nar={beat === 1} forsinkelse={1.6}>
                <Kort
                    x={800}
                    y={690}
                    linjer={['Når saken er ekstra viktig']}
                    farge={GRAA}
                    fs={36}
                    midt
                />
            </Vis>
            <Vis nar={beat === 2} forsinkelse={2}>
                <Kort x={800} y={690} linjer={['11 av 11']} farge={GRONN} fs={48} midt />
            </Vis>
            <Vis nar={beat >= 3}>
                <rect
                    x={590}
                    y={560}
                    width={420}
                    height={300}
                    rx={12}
                    fill="#ffffff"
                    stroke={GRAA}
                    strokeWidth={4}
                />
                <text
                    x={800}
                    y={625}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={900}
                    fill={MORK}
                >
                    KONSESJON
                </text>
                <text
                    x={800}
                    y={675}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={700}
                    fill={GRAA}
                >
                    Roan og Storheia
                </text>
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7, duration: 0.4 }}
                >
                    <rect
                        x={640}
                        y={725}
                        width={320}
                        height={90}
                        rx={10}
                        fill="none"
                        stroke={ROD}
                        strokeWidth={8}
                        transform="rotate(-6 800 770)"
                    />
                    <text
                        x={800}
                        y={790}
                        textAnchor="middle"
                        fontSize={58}
                        fontWeight={900}
                        fill={ROD}
                        transform="rotate(-6 800 770)"
                    >
                        UGYLDIG
                    </text>
                </motion.g>
            </Vis>
        </>
    );
}

/* ----------------------------------- Vekt ---------------------------------- */

function Vekt({ beat }: { beat: number }) {
    // Vekta står i balanse: artikkelen sier at retten ikke veide de to sidene.
    const bom = 1100 / 2;
    return (
        <>
            <path d="M 760 800 L 840 800 L 815 330 L 785 330 Z" fill="#94a3b8" />
            <rect x={680} y={800} width={240} height={30} rx={8} fill="#64748b" />
            <g>
                <rect x={800 - bom} y={318} width={bom * 2} height={24} rx={12} fill="#475569" />
                <Skal x={800 - bom + 60} />
                <Skal x={800 + bom - 60} />
                {beat >= 1 && (
                    <g>
                        <Turbin x={360} y={560} h={170} />
                        <Turbin x={450} y={560} h={130} />
                    </g>
                )}
                {beat >= 2 && (
                    <g>
                        <Rein x={1200} y={560} skala={0.9} />
                        <Rein x={1330} y={560} skala={0.75} speil />
                    </g>
                )}
            </g>
            <Vis nar={beat >= 1}>
                <Kort
                    x={70}
                    y={680}
                    linjer={['Strøm uten klimagasser:', 'ca. 170 000 husstander']}
                    farge={GRONN}
                    fs={34}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <Kort
                    x={1040}
                    y={680}
                    linjer={['Fjellene var', 'vinterbeite for reinen']}
                    farge={GUL}
                    fs={34}
                />
            </Vis>
            <Vis nar={beat === 3}>
                <circle cx={560} cy={240} r={34} fill={GRONN} />
                <path
                    d="M 543 240 l 12 13 l 22 -27"
                    stroke="#ffffff"
                    strokeWidth={8}
                    fill="none"
                    strokeLinecap="round"
                />
                <Kort x={610} y={196} linjer={['Høyesterett: viktig']} farge={GRONN} fs={34} />
            </Vis>
            <Vis nar={beat >= 4}>
                <text
                    x={800}
                    y={260}
                    textAnchor="middle"
                    fontSize={130}
                    fontWeight={900}
                    fill={ROD}
                >
                    ?
                </text>
                <Kort x={900} y={190} linjer={['To grunner']} farge={ROD} fs={40} />
            </Vis>
        </>
    );
}

function Skal({ x }: { x: number }) {
    return (
        <g>
            <path
                d={`M ${x} 342 L ${x - 120} 560 M ${x} 342 L ${x + 120} 560`}
                stroke="#475569"
                strokeWidth={4}
            />
            <path
                d={`M ${x - 160} 560 L ${x + 160} 560 Q ${x + 120} 610 ${x} 612 Q ${x - 120} 610 ${x - 160} 560 Z`}
                fill="#94a3b8"
            />
        </g>
    );
}

/* ---------------------------------- Gjerde --------------------------------- */

function Gjerde({ beat }: { beat: number }) {
    if (beat <= 1) return <GjerdeBilde beat={beat} />;
    return <AndreVeier beat={beat} />;
}

function GjerdeBilde({ beat }: { beat: number }) {
    const stolper = Array.from({ length: 9 }, (_, i) => 250 + i * 70);
    return (
        <>
            {/* Den lille vekta til venstre, med et kryss ved siden av. */}
            <Vis nar={beat === 0}>
                <g transform="translate(330 470) scale(0.55)">
                    <path d="M -30 300 L 30 300 L 15 0 L -15 0 Z" fill="#94a3b8" />
                    <rect x={-300} y={-12} width={600} height={24} rx={12} fill="#475569" />
                    <path
                        d="M -280 12 L -360 160 L -200 160 Z M 280 12 L 200 160 L 360 160 Z"
                        fill="#94a3b8"
                    />
                </g>
                <g transform="translate(560 420)">
                    <circle r={50} fill={ROD} />
                    <path
                        d="M -22 -22 L 22 22 M 22 -22 L -22 22"
                        stroke="#ffffff"
                        strokeWidth={12}
                        strokeLinecap="round"
                    />
                </g>
                <Kort
                    x={120}
                    y={680}
                    linjer={[
                        'Retten: i utgangspunktet ikke rom',
                        'for å veie kulturretten mot',
                        'andre hensyn i samfunnet',
                    ]}
                    farge={ROD}
                    fs={32}
                />
            </Vis>

            {/* Gjerdet står loddrett midt i bildet. */}
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, x: beat === 0 ? 300 : 0 }}
                transition={{ duration: 0.8 }}
            >
                {stolper.map((y) => (
                    <rect key={y} x={790} y={y - 40} width={20} height={70} rx={4} fill="#78350f" />
                ))}
                <rect x={770} y={220} width={60} height={14} fill="#a16207" />
                <rect x={770} y={480} width={60} height={14} fill="#a16207" />
                <rect x={770} y={740} width={60} height={14} fill="#a16207" />
                <text
                    x={800}
                    y={880}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#78350f"
                >
                    grensen
                </text>
            </motion.g>

            {beat === 1 && (
                <>
                    {/* Skaden på kulturen vokser fra venstre og går over gjerdet. */}
                    <motion.rect
                        x={120}
                        y={360}
                        height={90}
                        rx={14}
                        fill={ROD}
                        initial={{ width: 0 }}
                        animate={{ width: 780 }}
                        transition={{ duration: 2, delay: 0.4 }}
                    />
                    <text x={140} y={420} fontSize={36} fontWeight={800} fill="#ffffff">
                        Skade på kulturen
                    </text>
                    <Vis nar forsinkelse={2.4}>
                        <Kort
                            x={120}
                            y={500}
                            linjer={['Stor nok skade: brudd']}
                            farge={ROD}
                            fs={40}
                        />
                    </Vis>
                    {/* Alt det gode på den andre siden: en stor haug som ikke flytter gjerdet. */}
                    <Vis nar forsinkelse={1}>
                        <path
                            d="M 900 760 Q 1200 380 1500 760 Z"
                            fill="#99f6e4"
                            stroke={GRONN}
                            strokeWidth={4}
                        />
                        <Turbin x={1130} y={700} h={150} />
                        <Turbin x={1260} y={680} h={190} />
                        <Turbin x={1380} y={720} h={130} />
                        <Kort
                            x={1200}
                            y={190}
                            linjer={['Uansett hvor mye godt', 'som ligger her']}
                            farge={GRONN}
                            fs={34}
                            midt
                        />
                    </Vis>
                </>
            )}
        </>
    );
}

function AndreVeier({ beat }: { beat: number }) {
    return (
        <>
            {/* Startpunktet: behovet for grønn strøm. */}
            <circle cx={240} cy={520} r={70} fill="#ffffff" stroke={GRONN} strokeWidth={6} />
            <Turbin x={240} y={560} h={90} />
            <text x={240} y={640} textAnchor="middle" fontSize={34} fontWeight={800} fill={GRONN}>
                Grønn strøm
            </text>

            {/* Veien som ble valgt: over vinterbeitet. */}
            <path
                d="M 320 500 C 520 420 620 330 820 320"
                fill="none"
                stroke={ROD}
                strokeWidth={14}
                strokeLinecap="round"
            />
            <g transform="translate(1120 380) scale(0.62)">
                <path d="M -300 0 L -170 -150 L -60 -90 L 40 -190 L 300 0 Z" fill="#e2e8f0" />
                <Rein x={-120} y={0} skala={0.8} />
                <Turbin x={40} y={-190} h={170} />
            </g>
            <Kort
                x={850}
                y={410}
                linjer={['Roan og Storheia:', 'på vinterbeitet']}
                farge={ROD}
                fs={32}
            />

            {/* De andre veiene. */}
            <motion.path
                d="M 320 560 C 520 640 620 700 820 700"
                fill="none"
                stroke={GRONN}
                strokeWidth={14}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, delay: 0.4 }}
            />
            <Vis nar forsinkelse={1.2}>
                <Kort
                    x={850}
                    y={600}
                    linjer={[
                        'Retten: andre måter å bygge ut på',
                        'grønn strøm, mindre skade',
                        'for reindriften',
                    ]}
                    farge={GRONN}
                    fs={32}
                />
            </Vis>
            <Vis nar={beat >= 3} forsinkelse={0.3}>
                <Kort
                    x={800}
                    y={770}
                    linjer={[
                        'Ifølge Høyesterett: miljøhensyn og',
                        'retten til kultur trengte ikke å kollidere',
                    ]}
                    farge={GRONN}
                    fs={32}
                    midt
                />
            </Vis>
        </>
    );
}
