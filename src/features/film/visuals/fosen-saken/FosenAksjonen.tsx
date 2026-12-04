import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';
import { Kort, Person, Tittel, Turbin, Vis } from './felles2d';
import { GRAA, GRONN, KOFTE, MORK, ROD } from './farger';

/**
 * Aksjonen og ventetiden i Fosen-filmen, tegnet i 2D på 1600x900.
 *
 * «resepsjon»: unge samer setter seg i resepsjonen til departementet, og turbinene snurrer
 * i vinduet bak dem.
 * «dager»: en tidslinje fra dommen som fylles opp mot 500 dager. Bare 500 står som tall,
 * for artikkelen gir ingen tall underveis.
 * «blokade»: departementer på rad som stenges, først fem og så ti.
 * «tid»: de to synene på avtalene, og så ventetiden fra dommen i 2021 til 2028.
 */

type Modus = 'resepsjon' | 'dager' | 'blokade' | 'tid';

const TITLER: Record<Modus, string[]> = {
    resepsjon: [
        'Olje- og energidepartementet, Oslo',
        'De har ikke tenkt å gå',
        'Siden dommen i Høyesterett',
        'Turbinene snurrer som før',
    ],
    dager: [
        'Dommen: konsesjonen er ugyldig',
        'Hva skjer med turbinene?',
        'Departementet vil undersøke mer',
        '2022: bruddet fortsatte',
        'Turbinene gikk hele tiden',
    ],
    blokade: [
        '23. februar 2023: Fosen-aksjonen',
        'Fem dager senere: fem departementer',
        'Til slutt: ti departementer',
        'Sivil ulydighet',
    ],
    tid: [
        'Var avtalene nok?',
        'Var avtalene nok?',
        'Regjeringen går videre med: Håmmålsfjellet-Sålekinna',
        'Over sju år',
    ],
};

export function FosenAksjonen({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'resepsjon';
    const titler = TITLER[modus];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f1f5f9' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'resepsjon' && <Resepsjon beat={beat} />}
                {modus === 'dager' && <Dager beat={beat} />}
                {modus === 'blokade' && <Blokade beat={beat} />}
                {modus === 'tid' && <Tid beat={beat} />}
                <Tittel tekst={titler[Math.min(beat, titler.length - 1)]} />
            </svg>
        </div>
    );
}

/* -------------------------------- Resepsjonen ------------------------------ */

const AKTIVISTER = [430, 530, 630, 730, 830];

function Resepsjon({ beat }: { beat: number }) {
    const sitter = beat >= 1;
    return (
        <>
            {/* Rommet: vegg, gulv, vindu og skranke. */}
            <rect x={0} y={0} width={1600} height={720} fill="#e7e2d8" />
            <rect x={0} y={720} width={1600} height={180} fill="#cbbfa9" />
            <rect
                x={960}
                y={170}
                width={560}
                height={360}
                rx={8}
                fill="#bfdbfe"
                stroke="#94a3b8"
                strokeWidth={10}
            />
            {/* Fjellet i vinduet, med turbiner fra beat 3. */}
            <path
                d="M 965 525 L 1100 380 L 1220 450 L 1360 340 L 1515 470 L 1515 525 Z"
                fill="#f1f5f9"
            />
            <Vis nar={beat >= 3}>
                {[1060, 1150, 1240, 1330, 1420].map((x, i) => (
                    <Turbin key={x} x={x} y={i % 2 ? 460 : 430} h={140} />
                ))}
            </Vis>
            <rect x={80} y={520} width={300} height={200} rx={6} fill="#78716c" />
            <rect x={60} y={500} width={340} height={30} rx={6} fill="#57534e" />
            <text x={230} y={630} textAnchor="middle" fontSize={30} fontWeight={800} fill="#f5f5f4">
                Resepsjon
            </text>

            {/* De unge samene går inn og setter seg. */}
            {AKTIVISTER.map((x, i) => (
                <motion.g
                    key={x}
                    initial={{ opacity: 0, x: 200 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: beat === 0 ? 0.3 + i * 0.25 : 0, duration: 0.8 }}
                >
                    <Person
                        x={x}
                        y={sitter ? 800 : 790}
                        farge={KOFTE}
                        sitter={sitter}
                        skala={1.05}
                    />
                </motion.g>
            ))}
            <Vis nar={beat === 0} forsinkelse={1.8}>
                <Kort
                    x={430}
                    y={300}
                    linjer={['Februar 2023:', 'unge samer kommer inn']}
                    farge={KOFTE}
                    fs={36}
                />
            </Vis>
            <Vis nar={beat === 1} forsinkelse={0.6}>
                <Kort
                    x={430}
                    y={300}
                    linjer={['De setter seg ned', 'og blir sittende']}
                    farge={KOFTE}
                    fs={36}
                />
            </Vis>
            <Vis nar={beat === 2}>
                <rect
                    x={420}
                    y={240}
                    width={480}
                    height={220}
                    rx={18}
                    fill="#ffffff"
                    stroke={ROD}
                    strokeWidth={6}
                />
                <text
                    x={660}
                    y={370}
                    textAnchor="middle"
                    fontSize={110}
                    fontWeight={900}
                    fill={ROD}
                >
                    <TelleTall verdi={500} varighet={2} />
                </text>
                <text
                    x={660}
                    y={430}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill={MORK}
                >
                    dager siden dommen
                </text>
            </Vis>
            <Vis nar={beat >= 3} forsinkelse={1}>
                <Kort
                    x={1240}
                    y={560}
                    linjer={['151 turbiner', 'snurrer som før']}
                    farge={ROD}
                    fs={36}
                    midt
                />
            </Vis>
        </>
    );
}

/* ---------------------------------- Dagene --------------------------------- */

/** Hvor langt tidslinja er fylt på hver beat. Bare 500 er et tall; resten er bare framdrift. */
const FYLT = [0.04, 0.25, 0.45, 0.7, 1];

function Dager({ beat }: { beat: number }) {
    const fra = 160;
    const til = 1440;
    const fylt = FYLT[Math.min(beat, FYLT.length - 1)];
    return (
        <>
            {/* Turbinene på fjellet, som snurrer i hele scenen. */}
            <path
                d="M 0 470 L 260 300 L 520 380 L 820 250 L 1120 360 L 1400 270 L 1600 380 L 1600 470 Z"
                fill="#e2e8f0"
            />
            {[220, 420, 620, 820, 1020, 1220, 1420].map((x, i) => (
                <Turbin key={x} x={x} y={i % 2 ? 420 : 400} h={160} />
            ))}

            <rect x={fra} y={560} width={til - fra} height={40} rx={20} fill="#e2e8f0" />
            <motion.rect
                x={fra}
                y={560}
                height={40}
                rx={20}
                fill={ROD}
                initial={{ width: 0 }}
                animate={{ width: (til - fra) * fylt }}
                transition={{ duration: 1.2 }}
            />
            <text x={fra} y={540} fontSize={32} fontWeight={800} fill={MORK}>
                Dommen, oktober 2021
            </text>
            <Vis nar={beat >= 4}>
                <text x={til} y={540} textAnchor="end" fontSize={32} fontWeight={800} fill={ROD}>
                    500 dager
                </text>
            </Vis>

            <Vis nar={beat === 0}>
                <Kort
                    x={160}
                    y={650}
                    linjer={['Om turbinene:', 'ingenting']}
                    farge={GRAA}
                    fs={36}
                />
            </Vis>
            <Vis nar={beat === 1}>
                <Kort x={300} y={650} linjer={['Rives?']} farge={GRAA} fs={52} />
                <Kort x={700} y={650} linjer={['Stå?']} farge={GRAA} fs={52} />
                <Kort x={1020} y={650} linjer={['Opp til staten']} farge={MORK} fs={40} />
            </Vis>
            <Vis nar={beat === 2}>
                <Kort
                    x={160}
                    y={650}
                    linjer={['Departementet: vil undersøke', 'saken mer før det bestemmer']}
                    farge={GRAA}
                    fs={36}
                />
            </Vis>
            <Vis nar={beat === 3}>
                <Kort
                    x={160}
                    y={650}
                    linjer={[
                        'Norges institusjon for menneskerettigheter, 2022:',
                        'bruddet fortsatte, staten måtte rette det opp',
                    ]}
                    farge={ROD}
                    fs={34}
                />
            </Vis>
            <Vis nar={beat >= 4}>
                <Kort
                    x={800}
                    y={660}
                    linjer={['Turbinene: i drift hele tiden']}
                    farge={ROD}
                    fs={40}
                    midt
                />
            </Vis>
        </>
    );
}

/* ---------------------------------- Blokade -------------------------------- */

const DEPARTEMENTER = Array.from({ length: 10 }, (_, i) => ({
    x: 120 + (i % 5) * 290,
    y: i < 5 ? 390 : 700,
}));

/** Hvor mange dører som er stengt på hver beat (0 = bare resepsjonen i den første). */
const STENGT = [0, 5, 10, 10];

function Blokade({ beat }: { beat: number }) {
    const stengt = STENGT[Math.min(beat, STENGT.length - 1)];
    return (
        <>
            {DEPARTEMENTER.map((d, i) => {
                const blokkert = i < stengt || (beat === 0 && i === 0);
                return (
                    <g key={i} opacity={beat === 3 ? 0.35 : 1}>
                        <rect
                            x={d.x}
                            y={d.y - 240}
                            width={210}
                            height={240}
                            fill="#e2e8f0"
                            stroke={GRAA}
                            strokeWidth={3}
                        />
                        <rect
                            x={d.x + 70}
                            y={d.y - 130}
                            width={70}
                            height={130}
                            fill={blokkert ? '#475569' : '#cbd5e1'}
                        />
                        {[0, 1].map((r) =>
                            [0, 1, 2].map((k) => (
                                <rect
                                    key={`${r}${k}`}
                                    x={d.x + 20 + k * 62}
                                    y={d.y - 220 + r * 48}
                                    width={46}
                                    height={32}
                                    fill="#bfdbfe"
                                />
                            ))
                        )}
                        {blokkert && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 + (i % 5) * 0.12 }}
                            >
                                {Array.from({ length: 14 }, (_, k) => (
                                    <circle
                                        key={k}
                                        cx={d.x + 20 + (k % 7) * 28}
                                        cy={d.y + 14 + Math.floor(k / 7) * 22}
                                        r={11}
                                        fill={KOFTE}
                                    />
                                ))}
                            </motion.g>
                        )}
                    </g>
                );
            })}
            <Vis nar={beat === 0}>
                <Kort
                    x={800}
                    y={775}
                    linjer={['Unge aktivister setter seg i resepsjonen']}
                    farge={KOFTE}
                    fs={34}
                    midt
                />
            </Vis>
            <Vis nar={beat === 1} forsinkelse={0.9}>
                <Kort
                    x={800}
                    y={775}
                    linjer={['Over 100 aktivister ved inngangene']}
                    farge={KOFTE}
                    fs={34}
                    midt
                />
            </Vis>
            <Vis nar={beat === 3} forsinkelse={0.2}>
                <Kort
                    x={800}
                    y={330}
                    linjer={[
                        'Å bryte regler med vilje og helt åpent,',
                        'for å protestere mot noe',
                        'man mener er urett',
                    ]}
                    farge={KOFTE}
                    fs={40}
                    midt
                />
            </Vis>
        </>
    );
}

/* ------------------------------------ Tid ---------------------------------- */

const AAR = [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028];
const ax = (aar: number) => 180 + (aar - 2021) * 180;

function Tid({ beat }: { beat: number }) {
    if (beat <= 1) {
        return (
            <>
                <motion.g
                    animate={{ opacity: beat === 0 ? 1 : 0.35 }}
                    transition={{ duration: 0.5 }}
                >
                    <Person x={330} y={720} farge="#7c3aed" skala={1.3} />
                    <Kort
                        x={130}
                        y={250}
                        linjer={[
                            'Sametingspresident',
                            'Silje Karine Muotka:',
                            'bruddet er stoppet',
                        ]}
                        farge="#7c3aed"
                        fs={38}
                    />
                </motion.g>
                <Vis nar={beat >= 1}>
                    {[1080, 1180, 1280].map((x) => (
                        <Person key={x} x={x} y={720} farge={KOFTE} skala={1.1} />
                    ))}
                    <Kort
                        x={790}
                        y={250}
                        linjer={[
                            'Reindriftssamene på Nord-Fosen:',
                            'dommen er fortsatt ikke',
                            'respektert godt nok',
                        ]}
                        farge={KOFTE}
                        fs={34}
                    />
                </Vis>
            </>
        );
    }
    return (
        <>
            {/* Turbinene står langs hele tidslinja. */}
            {AAR.map((a) => (
                <Turbin key={a} x={ax(a)} y={520} h={170} />
            ))}
            <rect
                x={ax(2021)}
                y={540}
                width={ax(2028) - ax(2021)}
                height={14}
                rx={7}
                fill="#94a3b8"
            />
            {AAR.map((a) => (
                <g key={a}>
                    <circle
                        cx={ax(a)}
                        cy={547}
                        r={12}
                        fill={a === 2021 || a === 2028 ? MORK : '#94a3b8'}
                    />
                    <text
                        x={ax(a)}
                        y={610}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill={MORK}
                    >
                        {a}
                    </text>
                </g>
            ))}
            <Kort x={ax(2021) - 60} y={650} linjer={['Dommen']} farge={ROD} fs={34} />

            <Kort
                x={1290}
                y={650}
                linjer={['Des. 2028: nytt beite', 'klart, ifølge regjeringen']}
                farge={GRONN}
                fs={32}
                midt
            />
            <Vis nar={beat >= 3}>
                <motion.rect
                    x={ax(2021)}
                    y={460}
                    height={20}
                    rx={10}
                    fill={ROD}
                    initial={{ width: 0 }}
                    animate={{ width: ax(2028) - ax(2021) }}
                    transition={{ duration: 1.6 }}
                />
                <Kort
                    x={800}
                    y={140}
                    linjer={['Over sju år fra dommen', 'til nytt beite']}
                    farge={ROD}
                    fs={36}
                    midt
                />
            </Vis>
        </>
    );
}
