import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';

/**
 * Tiden i Stillehavsfilmen: dagene i desember 1941 da krigene ble én verdenskrig, månedene
 * på Iwo Jima og Okinawa i 1945, og ukene fra Nagasaki til overgivelsen 2. september.
 */

type Modus = '1941' | '1945' | 'august';

const B = 1600;
const H = 900;

export function StillehavetTid({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? '1941';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f4efe4' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === '1941' && <Desember beat={beat} />}
                {modus === '1945' && <Dorstokk beat={beat} />}
                {modus === 'august' && <August beat={beat} />}
            </svg>
        </div>
    );
}

/* ------------------------------------------------------------------ hjelpere */

function Vis({
    vis,
    children,
    forsinkelse = 0,
}: {
    vis: boolean;
    children: React.ReactNode;
    forsinkelse?: number;
}) {
    return (
        <AnimatePresence>
            {vis && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, delay: forsinkelse }}
                >
                    {children}
                </motion.g>
            )}
        </AnimatePresence>
    );
}

function Tekst({
    x,
    y,
    tekst,
    s = 38,
    farge = '#0f172a',
    vekt = 800,
    anker = 'middle',
}: {
    x: number;
    y: number;
    tekst: string;
    s?: number;
    farge?: string;
    vekt?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text x={x} y={y} fontSize={s} fontWeight={vekt} fill={farge} textAnchor={anker}>
            {tekst}
        </text>
    );
}

/** Et kort med linjer tekst. Bredden regnes ut fra den lengste linja. */
function Kort({
    x,
    y,
    linjer,
    s = 34,
    farge = '#0f172a',
    kant = '#cbd5e1',
    bakgrunn = '#ffffff',
}: {
    x: number;
    y: number;
    linjer: string[];
    s?: number;
    farge?: string;
    kant?: string;
    bakgrunn?: string;
}) {
    const bredde = Math.max(...linjer.map((l) => l.length)) * s * 0.6 + 48;
    const hoyde = linjer.length * s * 1.25 + 30;
    return (
        <g>
            <rect
                x={x - bredde / 2}
                y={y}
                width={bredde}
                height={hoyde}
                rx={18}
                fill={bakgrunn}
                stroke={kant}
                strokeWidth={4}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y + 15 + s * 1.05 + i * s * 1.25}
                    fontSize={s}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? farge : '#334155'}
                    textAnchor="middle"
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <AnimatePresence mode="wait">
            <motion.g
                key={tekst}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
            >
                <Tekst x={B / 2} y={92} tekst={tekst} s={54} vekt={900} />
            </motion.g>
        </AnimatePresence>
    );
}

/* ------------------------------------------------------------------ desember 1941 */

function Desember({ beat }: { beat: number }) {
    const y = 330;
    const noder = [
        {
            x: 300,
            over: '7. desember',
            under: ['Japan angriper', 'Pearl Harbor'],
            fra: 0,
            farge: '#b91c1c',
        },
        {
            x: 800,
            over: 'Dagen etter',
            under: ['USA erklærer', 'krig mot Japan'],
            fra: 0,
            farge: '#1d4ed8',
        },
        {
            x: 1300,
            over: '11. desember',
            under: ['Tyskland erklærer', 'krig mot USA'],
            fra: 1,
            farge: '#334155',
        },
    ];
    const samlet = beat >= 2;
    return (
        <>
            <Overskrift tekst={samlet ? 'Én verdenskrig' : 'Desember 1941'} />
            <line
                x1={160}
                y1={y}
                x2={1440}
                y2={y}
                stroke="#94a3b8"
                strokeWidth={8}
                strokeLinecap="round"
            />
            {noder.map((n, i) => (
                <Vis key={i} vis={beat >= n.fra}>
                    <circle
                        cx={n.x}
                        cy={y}
                        r={22}
                        fill={n.farge}
                        stroke="#ffffff"
                        strokeWidth={6}
                    />
                    <Tekst x={n.x} y={y - 50} tekst={n.over} s={40} vekt={900} farge={n.farge} />
                    <Kort x={n.x} y={y + 44} linjer={n.under} s={32} farge={n.farge} />
                </Vis>
            ))}
            {/* Nederst: krigen i Europa og krigen i Asia glir sammen til én */}
            <motion.g
                initial={false}
                animate={{ opacity: samlet ? [0, 1, 1, 0] : 0, x: samlet ? [0, 0, 170, 170] : 0 }}
                transition={{ duration: 2.6, times: [0, 0.15, 0.7, 1], ease: 'easeInOut' }}
            >
                <rect x={260} y={640} width={420} height={130} rx={24} fill="#475569" />
                <Tekst x={470} y={722} tekst="Krigen i Europa" s={42} farge="#ffffff" vekt={900} />
            </motion.g>
            <motion.g
                initial={false}
                animate={{ opacity: samlet ? [0, 1, 1, 0] : 0, x: samlet ? [0, 0, -170, -170] : 0 }}
                transition={{ duration: 2.6, times: [0, 0.15, 0.7, 1], ease: 'easeInOut' }}
            >
                <rect x={920} y={640} width={420} height={130} rx={24} fill="#b91c1c" />
                <Tekst x={1130} y={722} tekst="Krigen i Asia" s={42} farge="#ffffff" vekt={900} />
            </motion.g>
            <Vis vis={samlet} forsinkelse={2.0}>
                <rect x={430} y={630} width={740} height={150} rx={28} fill="#0f172a" />
                <Tekst
                    x={800}
                    y={725}
                    tekst="Andre verdenskrig"
                    s={60}
                    farge="#ffffff"
                    vekt={900}
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ februar til juni 1945 */

const MND = ['feb.', 'mars', 'april', 'mai', 'juni'];
/** x for en dag regnet fra 1. februar 1945. */
const dagX = (dag: number) => 220 + (dag / 150) * 1160;

function Dorstokk({ beat }: { beat: number }) {
    const y0 = 400;
    const iwoStart = dagX(18);
    const iwoSlutt = dagX(18 + 38);
    const okiStart = dagX(59);
    const okiSlutt = dagX(130);
    return (
        <>
            <Overskrift
                tekst={
                    beat === 0
                        ? 'Nærmere Japan, hardere kamper'
                        : beat <= 2
                          ? 'Iwo Jima'
                          : 'Okinawa'
                }
            />
            {/* Veien mot Japan øverst: stegene, ikke målestokk */}
            <g>
                {[
                    { x: 300, navn: 'Marianene', aktiv: beat === 0 },
                    { x: 650, navn: 'Iwo Jima', aktiv: beat >= 0 && beat <= 2 },
                    { x: 1000, navn: 'Okinawa', aktiv: beat === 0 || beat >= 3 },
                    { x: 1330, navn: 'Japan', aktiv: true },
                ].map((s, i, a) => (
                    <g key={s.navn}>
                        {i < a.length - 1 && (
                            <line
                                x1={s.x + 30}
                                y1={150}
                                x2={a[i + 1].x - 30}
                                y2={150}
                                stroke="#94a3b8"
                                strokeWidth={6}
                                strokeDasharray="4 14"
                                strokeLinecap="round"
                            />
                        )}
                        <circle
                            cx={s.x}
                            cy={150}
                            r={18}
                            fill={s.navn === 'Japan' ? '#b91c1c' : s.aktiv ? '#1d4ed8' : '#cbd5e1'}
                        />
                        <Tekst
                            x={s.x}
                            y={208}
                            tekst={s.navn}
                            s={34}
                            farge={s.aktiv ? '#0f172a' : '#94a3b8'}
                        />
                    </g>
                ))}
            </g>
            {/* Tidsaksen */}
            <line
                x1={dagX(0)}
                y1={y0 + 60}
                x2={dagX(150)}
                y2={y0 + 60}
                stroke="#94a3b8"
                strokeWidth={4}
            />
            {MND.map((m, i) => (
                <g key={m}>
                    <line
                        x1={dagX(i * 30)}
                        y1={y0 + 50}
                        x2={dagX(i * 30)}
                        y2={y0 + 70}
                        stroke="#94a3b8"
                        strokeWidth={4}
                    />
                    <Tekst
                        x={dagX(i * 30 + 15)}
                        y={y0 + 108}
                        tekst={m}
                        s={30}
                        farge="#64748b"
                        vekt={700}
                    />
                </g>
            ))}
            <Tekst x={dagX(0) - 20} y={y0 + 70} tekst="1945" s={30} farge="#475569" anker="end" />

            {/* Iwo Jima */}
            <Vis vis={beat >= 1}>
                <motion.rect
                    x={iwoStart}
                    y={y0}
                    height={44}
                    rx={10}
                    fill="#1d4ed8"
                    initial={{ width: 0 }}
                    animate={{ width: beat >= 2 ? iwoSlutt - iwoStart : 24 }}
                    transition={{ duration: 1.4 }}
                />
                <Tekst
                    x={iwoStart}
                    y={y0 - 16}
                    tekst="19. februar"
                    s={30}
                    farge="#1d4ed8"
                    anker="start"
                />
            </Vis>
            <Vis vis={beat >= 2}>
                <Tekst
                    x={iwoSlutt + 14}
                    y={y0 + 34}
                    tekst="mer enn fem uker"
                    s={32}
                    farge="#1d4ed8"
                    anker="start"
                    vekt={700}
                />
            </Vis>
            {/* Okinawa */}
            <Vis vis={beat >= 3}>
                <motion.rect
                    x={okiStart}
                    y={y0 - 70}
                    height={44}
                    rx={10}
                    fill="#b45309"
                    initial={{ width: 0 }}
                    animate={{ width: okiSlutt - okiStart }}
                    transition={{ duration: 1.8 }}
                />
                <Tekst
                    x={okiStart}
                    y={y0 - 86}
                    tekst="1. april"
                    s={30}
                    farge="#b45309"
                    anker="start"
                />
                <Tekst
                    x={okiSlutt + 14}
                    y={y0 - 36}
                    tekst="til juni"
                    s={32}
                    farge="#b45309"
                    anker="start"
                    vekt={700}
                />
            </Vis>

            {/* Tallene */}
            <AnimatePresence mode="wait">
                {beat === 2 && (
                    <motion.g
                        key="iwo"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <Tall x={520} y={600} verdi={20000} tekst="japanske soldater på øya" ca />
                        <Tall x={1080} y={600} verdi={6821} tekst="amerikanere drept" />
                    </motion.g>
                )}
                {beat >= 4 && (
                    <motion.g
                        key="oki"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <Tall
                            x={beat >= 5 ? 290 : 520}
                            y={600}
                            verdi={12000}
                            tekst="amerikanere drept"
                            ca
                        />
                        <Tall
                            x={beat >= 5 ? 800 : 1080}
                            y={600}
                            verdi={90000}
                            tekst="japanske soldater drept"
                            ca
                        />
                        {beat >= 5 && (
                            <Tall
                                x={1310}
                                y={600}
                                verdi={150000}
                                tekst="sivile fra Okinawa døde"
                                prefiks="kanskje"
                                rod
                            />
                        )}
                    </motion.g>
                )}
            </AnimatePresence>
            <Vis vis={beat === 1}>
                <Kort
                    x={800}
                    y={620}
                    linjer={['Iwo Jima', 'liten vulkanøy med en viktig flyplass']}
                    s={36}
                    farge="#1d4ed8"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort
                    x={800}
                    y={620}
                    linjer={['Okinawa', 'stor øy sør for Japans hovedøyer']}
                    s={36}
                    farge="#b45309"
                />
            </Vis>
        </>
    );
}

function Tall({
    x,
    y,
    verdi,
    tekst,
    ca = false,
    prefiks,
    rod = false,
}: {
    x: number;
    y: number;
    verdi: number;
    tekst: string;
    ca?: boolean;
    prefiks?: string;
    rod?: boolean;
}) {
    const b = Math.max(420, tekst.length * 30 * 0.6 + 60);
    return (
        <motion.g
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            <rect
                x={x - b / 2}
                y={y}
                width={b}
                height={190}
                rx={22}
                fill={rod ? '#7f1d1d' : '#ffffff'}
                stroke={rod ? '#7f1d1d' : '#cbd5e1'}
                strokeWidth={4}
            />
            {(ca || prefiks) && (
                <text
                    x={x}
                    y={y + 46}
                    fontSize={30}
                    fontWeight={800}
                    fill={rod ? '#fecaca' : '#64748b'}
                    textAnchor="middle"
                >
                    {prefiks ?? 'ca.'}
                </text>
            )}
            <text
                x={x}
                y={y + 116}
                fontSize={70}
                fontWeight={900}
                fill={rod ? '#ffffff' : '#0f172a'}
                textAnchor="middle"
            >
                <TelleTall verdi={verdi} />
            </text>
            <text
                x={x}
                y={y + 166}
                fontSize={30}
                fontWeight={700}
                fill={rod ? '#fee2e2' : '#334155'}
                textAnchor="middle"
            >
                {tekst}
            </text>
        </motion.g>
    );
}

/* ------------------------------------------------------------------ august 1945 */

function August({ beat }: { beat: number }) {
    const y = 430;
    // Dagene står ikke i målestokk: 6.-15. august er spredt ut, og et brudd viser hoppet
    // fram til 2. september. Kortene veksler mellom over og under linja.
    const noder = [
        { x: 200, over: '6. aug.', under: ['Hiroshima'], fra: 0, farge: '#64748b', opp: false },
        {
            x: 480,
            over: '9. aug.',
            under: ['Nagasaki', 'Sovjetunionen går', 'til krig mot Japan'],
            fra: 0,
            farge: '#b91c1c',
            opp: true,
        },
        {
            x: 770,
            over: '14. aug.',
            under: ['Japan bestemmer', 'seg for å gi opp'],
            fra: 1,
            farge: '#0f172a',
            opp: false,
        },
        {
            x: 1040,
            over: '15. aug.',
            under: ['Det blir kunngjort'],
            fra: 1,
            farge: '#0f172a',
            opp: true,
        },
        {
            x: 1390,
            over: '2. sept.',
            under: ['Overgivelsen', 'undertegnes på', 'USS Missouri'],
            fra: 2,
            farge: '#1d4ed8',
            opp: false,
        },
    ];
    return (
        <>
            <Overskrift
                tekst={
                    beat >= 3
                        ? 'Andre verdenskrig er over'
                        : beat === 2
                          ? 'August og september 1945'
                          : 'August 1945'
                }
            />
            <line
                x1={140}
                y1={y}
                x2={1180}
                y2={y}
                stroke="#94a3b8"
                strokeWidth={8}
                strokeLinecap="round"
            />
            <line
                x1={1250}
                y1={y}
                x2={1460}
                y2={y}
                stroke="#94a3b8"
                strokeWidth={8}
                strokeLinecap="round"
            />
            <path
                d={`M 1188 ${y + 14} L 1204 ${y - 14} L 1220 ${y + 14} L 1236 ${y - 14}`}
                fill="none"
                stroke="#94a3b8"
                strokeWidth={5}
            />
            {noder.map((n, i) => {
                const hoyde = n.under.length * 40 + 30;
                const kortY = n.opp ? y - 70 - hoyde : y + 70;
                const datoY = n.opp ? y + 52 : y - 30;
                return (
                    <Vis key={i} vis={beat >= n.fra}>
                        <circle
                            cx={n.x}
                            cy={y}
                            r={20}
                            fill={n.farge}
                            stroke="#ffffff"
                            strokeWidth={6}
                        />
                        <Tekst x={n.x} y={datoY} tekst={n.over} s={34} vekt={900} farge={n.farge} />
                        <Kort x={n.x} y={kortY} linjer={n.under} s={32} farge={n.farge} />
                    </Vis>
                );
            })}
            <Vis vis={beat >= 3}>
                <rect x={380} y={730} width={840} height={120} rx={28} fill="#0f172a" />
                <Tekst
                    x={800}
                    y={807}
                    tekst="Desember 1941 til september 1945"
                    s={44}
                    farge="#ffffff"
                    vekt={900}
                />
            </Vis>
        </>
    );
}
