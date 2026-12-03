import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Kort, Tittel } from './felles2d';
import { BAKGRUNN, BLA, BRUN, GRAA, GRONN, ROD } from './farger';

/**
 * Hva Sametinget bestemmer, og hva det bare får si sin mening om.
 *
 * «budsjett»: pengene, fra staten til Sametinget, og språk som største post.
 * «ansvar»: reindrift, fiske og jordbruk havner hos staten.
 * «konsultasjon»: sakene sorteres: må staten spørre, eller gjelder saken alle likt?
 * «syn»: en vekt med de to synene på hvor mye makt Sametinget bør ha. Den står i balanse.
 */

type Modus = 'budsjett' | 'ansvar' | 'konsultasjon' | 'syn';

export function SametingetSaker({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'budsjett';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'budsjett' && <Budsjett beat={beat} />}
                {modus === 'ansvar' && <Ansvar beat={beat} />}
                {modus === 'konsultasjon' && <Konsultasjon beat={beat} />}
                {modus === 'syn' && <Syn beat={beat} />}
            </svg>
        </div>
    );
}

const inn = (delay = 0) => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.5, delay },
});

/* -------------------------------- Budsjett ------------------------------- */

function Mynter({ x, y, n }: { x: number; y: number; n: number }) {
    return (
        <g>
            {Array.from({ length: n }, (_, i) => (
                <g key={i}>
                    <rect x={x - 70} y={y - i * 22 - 22} width={140} height={22} fill="#ca8a04" />
                    <ellipse
                        cx={x}
                        cy={y - i * 22 - 22}
                        rx={70}
                        ry={18}
                        fill="#eab308"
                        stroke="#a16207"
                        strokeWidth={3}
                    />
                </g>
            ))}
        </g>
    );
}

const BX = 200;
const BB = 1200;
const SPRAK = (145 / 756) * BB;

function Budsjett({ beat }: { beat: number }) {
    const titler = [
        'Den viktigste makten: penger',
        'Sametinget deler ut pengene selv',
        'Sametingets penger i 2025',
        'Største post: språk',
        'Resten, blant annet',
    ];
    return (
        <>
            {beat === 0 && (
                <motion.g {...inn()}>
                    <Mynter x={620} y={720} n={9} />
                    <Mynter x={800} y={720} n={14} />
                    <Mynter x={980} y={720} n={11} />
                </motion.g>
            )}
            {beat === 1 && (
                <motion.g {...inn()}>
                    <Kort
                        x={110}
                        y={250}
                        linjer={['Staten', '(statsbudsjettet)']}
                        farge={BLA}
                        fs={40}
                    />
                    <motion.path
                        d="M 560 330 L 860 330"
                        stroke={GRAA}
                        strokeWidth={14}
                        fill="none"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                    />
                    <path d="M 860 300 L 910 330 L 860 360 Z" fill={GRAA} />
                    <Kort
                        x={930}
                        y={250}
                        linjer={['Sametinget', 'deler ut selv']}
                        farge={ROD}
                        fs={40}
                    />
                    {['samisk språk', 'duodji (samisk håndverk)', 'samisk næringsliv'].map(
                        (t, i) => (
                            <motion.g key={t} {...inn(1 + i * 0.4)}>
                                <Kort
                                    x={930}
                                    y={470 + i * 110}
                                    linjer={[t]}
                                    farge={GRONN}
                                    fs={34}
                                />
                            </motion.g>
                        )
                    )}
                    <motion.g {...inn(1)}>
                        <text
                            x={900}
                            y={450}
                            textAnchor="end"
                            fontSize={32}
                            fontWeight={700}
                            fill={GRAA}
                        >
                            blant annet til:
                        </text>
                    </motion.g>
                </motion.g>
            )}
            {beat >= 2 && (
                <g>
                    <motion.rect
                        x={BX}
                        y={360}
                        height={150}
                        rx={12}
                        fill={beat >= 3 ? '#94a3b8' : GRAA}
                        initial={{ width: 0 }}
                        animate={{ width: BB }}
                        transition={{ duration: beat === 2 ? 1.2 : 0 }}
                    />
                    <text x={BX} y={330} fontSize={44} fontWeight={900} fill="#0f172a">
                        ca. 756 millioner kroner
                    </text>
                    {beat === 2 && (
                        <motion.g {...inn(1)}>
                            <Kort
                                x={BX}
                                y={570}
                                linjer={['Nesten alt fra Kommunal- og', 'distriktsdepartementet']}
                                farge={BLA}
                                fs={36}
                            />
                        </motion.g>
                    )}
                    {beat >= 3 && (
                        <>
                            <motion.rect
                                x={BX}
                                y={360}
                                height={150}
                                rx={12}
                                fill={ROD}
                                initial={{ width: 0 }}
                                animate={{ width: SPRAK }}
                                transition={{ duration: beat === 3 ? 1 : 0 }}
                            />
                            <Kort
                                x={BX}
                                y={560}
                                linjer={['Språk: ca. 145 millioner']}
                                farge={ROD}
                                fs={38}
                            />
                        </>
                    )}
                    {beat >= 4 && (
                        <motion.g {...inn(0.3)}>
                            <text
                                x={BX + SPRAK + (BB - SPRAK) / 2}
                                y={450}
                                textAnchor="middle"
                                fontSize={40}
                                fontWeight={800}
                                fill="#0f172a"
                            >
                                resten
                            </text>
                            {[
                                'barnehager og skole',
                                'kultur',
                                'næringer',
                                'samiske kulturminner',
                            ].map((t, i) => (
                                <motion.g key={t} {...inn(0.5 + i * 0.35)}>
                                    <Kort
                                        x={[860, 860, 1070, 860][i]}
                                        y={[560, 670, 670, 780][i]}
                                        linjer={[t]}
                                        farge={GRAA}
                                        fs={34}
                                    />
                                </motion.g>
                            ))}
                        </motion.g>
                    )}
                </g>
            )}
            <Tittel tekst={titler[Math.min(beat, 4)]} />
        </>
    );
}

/* --------------------------------- Ansvar -------------------------------- */

const NAERINGER = ['Reindrift', 'Fiske', 'Jordbruk'];

function Kolonne({ x, tittel, farge }: { x: number; tittel: string; farge: string }) {
    return (
        <g>
            <rect
                x={x}
                y={170}
                width={520}
                height={640}
                rx={26}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <rect x={x} y={170} width={520} height={90} rx={26} fill={farge} />
            <rect x={x} y={230} width={520} height={30} fill={farge} />
            <text
                x={x + 260}
                y={230}
                textAnchor="middle"
                fontSize={38}
                fontWeight={900}
                fill="#ffffff"
            >
                {tittel}
            </text>
        </g>
    );
}

function Ansvar({ beat }: { beat: number }) {
    const hosStaten = beat >= 2;
    const titler = [
        'Mye bestemmer ikke Sametinget over',
        'Viktige næringer for mange samer',
        'De sakene bestemmer staten',
        'Det andre verktøyet',
    ];
    return (
        <>
            <motion.g animate={{ opacity: beat >= 3 ? 0.2 : 1 }} transition={{ duration: 0.6 }}>
                <Kolonne x={100} tittel="Sametinget deler ut" farge={ROD} />
                <Kolonne x={980} tittel="Staten bestemmer" farge={BLA} />
                {['penger til språk', 'duodji', 'samisk næringsliv'].map((t, i) => (
                    <text
                        key={t}
                        x={360}
                        y={350 + i * 70}
                        textAnchor="middle"
                        fontSize={38}
                        fontWeight={700}
                        fill="#0f172a"
                    >
                        {t}
                    </text>
                ))}
                {beat >= 1 &&
                    NAERINGER.map((t, i) => (
                        <motion.g
                            key={t}
                            initial={{ opacity: 0, x: 0 }}
                            animate={{ opacity: 1, x: hosStaten ? 440 : 0 }}
                            transition={{ duration: 0.9, delay: hosStaten ? i * 0.25 : i * 0.3 }}
                        >
                            <Kort
                                x={800}
                                y={330 + i * 120}
                                linjer={[t]}
                                farge={BRUN}
                                fs={38}
                                midt
                            />
                        </motion.g>
                    ))}
            </motion.g>
            {beat >= 3 && (
                <motion.g {...inn(0.3)}>
                    <path
                        d="M 470 360 L 1130 360 Q 1170 360 1170 400 L 1170 560 Q 1170 600 1130 600 L 720 600 L 640 680 L 660 600 L 470 600 Q 430 600 430 560 L 430 400 Q 430 360 470 360 Z"
                        fill={GRONN}
                    />
                    <text
                        x={800}
                        y={500}
                        textAnchor="middle"
                        fontSize={60}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Retten til å bli spurt
                    </text>
                </motion.g>
            )}
            <Tittel tekst={titler[Math.min(beat, 3)]} />
        </>
    );
}

/* ------------------------------ Konsultasjon ----------------------------- */

const SAKER = [
    { linjer: ['Ny lov om reindrift', '(regjeringen)'], venstre: true },
    { linjer: ['Hyttefelt der reinen', 'beiter (kommunen)'], venstre: true },
    { linjer: ['Endret skatt som alle', 'betaler (Stortinget)'], venstre: false },
];

function Konsultasjon({ beat }: { beat: number }) {
    const titler = [
        'Hvilke saker må staten spørre om?',
        'Rammer samer direkte',
        'Gjelder også kommunen',
        'Rammer alle likt',
    ];
    return (
        <>
            <Kolonne x={100} tittel="Må spørre Sametinget" farge={ROD} />
            <Kolonne x={980} tittel="Ingen konsultasjon" farge={GRAA} />
            {SAKER.slice(0, Math.max(0, beat)).map((s, i) => {
                const x = s.venstre ? 360 : 1240;
                const y = s.venstre ? 300 + i * 200 : 300;
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, y: -60 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                    >
                        <Kort
                            x={x}
                            y={y}
                            linjer={s.linjer}
                            farge={s.venstre ? ROD : GRAA}
                            fs={34}
                            midt
                        />
                    </motion.g>
                );
            })}
            {beat >= 3 && (
                <motion.g {...inn(1)}>
                    <text
                        x={1240}
                        y={540}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill={GRAA}
                    >
                        ingen egen samisk side
                    </text>
                </motion.g>
            )}
            <Tittel tekst={titler[Math.min(beat, 3)]} />
        </>
    );
}

/* ----------------------------------- Syn --------------------------------- */

function Syn({ beat }: { beat: number }) {
    const titler = [
        'Hvor mye makt? Folk er uenige',
        'Noen mener: for lite makt',
        'Noen mener: for lite makt',
        'Andre peker på: det kan ta lengre tid',
        'Ikke lett å finne balansen',
    ];
    return (
        <>
            {/* Vekta står i balanse hele tiden: filmen tar ikke side. */}
            <rect x={790} y={230} width={20} height={560} fill="#57534e" />
            <rect x={680} y={780} width={240} height={30} rx={10} fill="#57534e" />
            <rect x={300} y={222} width={1000} height={16} rx={8} fill="#57534e" />
            <circle cx={800} cy={230} r={18} fill="#292524" />
            <line x1={420} y1={238} x2={420} y2={300} stroke="#57534e" strokeWidth={5} />
            <line x1={1180} y1={238} x2={1180} y2={300} stroke="#57534e" strokeWidth={5} />
            <path d="M 300 300 L 540 300 L 510 330 L 330 330 Z" fill="#a8a29e" />
            <path d="M 1060 300 L 1300 300 L 1270 330 L 1090 330 Z" fill="#a8a29e" />
            {beat >= 1 && beat <= 3 && (
                <motion.g {...inn(0.2)}>
                    <Kort
                        x={70}
                        y={360}
                        linjer={[
                            'Noen mener:',
                            'Sametinget har for',
                            'lite makt. Det kan',
                            'ikke stoppe en sak.',
                        ]}
                        farge={ROD}
                        fs={34}
                    />
                </motion.g>
            )}
            {beat >= 2 && beat <= 3 && (
                <motion.g {...inn(0.2)}>
                    <Kort
                        x={70}
                        y={610}
                        linjer={[
                            'De mener: et urfolk som',
                            'ble presset så lenge, bør',
                            'få bestemme mer selv',
                        ]}
                        farge={ROD}
                        fs={30}
                    />
                </motion.g>
            )}
            {beat === 3 && (
                <motion.g {...inn(0.2)}>
                    <Kort
                        x={850}
                        y={360}
                        linjer={[
                            'Andre peker på:',
                            'Konsultasjoner kan gjøre',
                            'at det tar lengre tid.',
                        ]}
                        farge={BLA}
                        fs={34}
                    />
                    <Kort
                        x={850}
                        y={570}
                        linjer={[
                            'De mener: ett organ for én',
                            'gruppe kan ikke få siste',
                            'ord i saker som angår',
                            'mange andre',
                        ]}
                        farge={BLA}
                        fs={30}
                    />
                </motion.g>
            )}
            {beat >= 4 && (
                <motion.g {...inn(0.4)}>
                    <Kort
                        x={800}
                        y={380}
                        linjer={[
                            'En fordel med konsultasjon:',
                            'En avgjørelse samene har vært',
                            'med på, blir lettere å godta',
                        ]}
                        farge={GRONN}
                        fs={40}
                        midt
                    />
                </motion.g>
            )}
            <Tittel tekst={titler[Math.min(beat, 4)]} />
        </>
    );
}
