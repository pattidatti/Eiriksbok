import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * 2D-tavlene i filmen om dygdsetikk.
 * «skalaer»: tre dygder, hver midt mellom for lite og for mye.
 * «vane»: du blir det du gjør (byggmester, lyre, piano, sannheten).
 * «relativ»: middelveien er ulik fra person til person (turneren og sumobryteren).
 * «kritikk»: sporvognsproblemet, kalkulatoren, regelboka og forbildene.
 */

type Modus = 'skalaer' | 'vane' | 'relativ' | 'kritikk';

const GULL = '#d97706';
const ROD = '#b45353';
const GRA = '#64748b';

/* ---------------------------------------------------------------- skalaer */

interface Rad {
    lite: string;
    liteForkl: string;
    dygd: string;
    mye: string;
    myeForkl: string;
}

const RADER: Rad[] = [
    {
        lite: 'Feighet',
        liteForkl: 'redd for alt',
        dygd: 'Mot',
        mye: 'Dumdristighet',
        myeForkl: 'aldri redd',
    },
    {
        lite: 'Gjerrighet',
        liteForkl: 'gir bort for lite',
        dygd: 'Gavmildhet',
        mye: 'Sløseri',
        myeForkl: 'gir bort for mye',
    },
    {
        lite: 'Selvutslettelse',
        liteForkl: 'sier for lite om seg selv',
        dygd: 'Sannferdighet',
        mye: 'Skryt',
        myeForkl: 'sier for mye om seg selv',
    },
];

function Skala({
    rad,
    y,
    fokus,
    grofter,
}: {
    rad: Rad;
    y: number;
    fokus: boolean;
    grofter: boolean;
}) {
    const x0 = 500;
    const x1 = 1100;
    return (
        <g opacity={fokus ? 1 : 0.55}>
            <rect x={x0} y={y - 9} width={x1 - x0} height={18} rx={9} fill="#e7dcc6" />
            <rect
                x={x0}
                y={y - 9}
                width={110}
                height={18}
                rx={9}
                fill={grofter ? ROD : '#cbb89a'}
            />
            <rect
                x={x1 - 110}
                y={y - 9}
                width={110}
                height={18}
                rx={9}
                fill={grofter ? ROD : '#cbb89a'}
            />
            <Tekst x={x0 - 30} y={y + 14} str={44} anker="end" farge={GRA}>
                {rad.lite}
            </Tekst>
            <Tekst x={x0 - 30} y={y + 56} str={28} anker="end" farge={GRA} vekt={600}>
                {rad.liteForkl}
            </Tekst>
            <Tekst x={x1 + 30} y={y + 14} str={44} anker="start" farge={ROD}>
                {rad.mye}
            </Tekst>
            <Tekst x={x1 + 30} y={y + 56} str={28} anker="start" farge={ROD} vekt={600}>
                {rad.myeForkl}
            </Tekst>
            <motion.g
                initial={{ x: x0 + 20 }}
                animate={{ x: fokus ? [x0 + 20, x1 - 20, 800] : 800 }}
                transition={{ duration: fokus ? 2.4 : 0, ease: 'easeInOut' }}
            >
                <circle cx={0} cy={y} r={24} fill={GULL} stroke="#fff" strokeWidth={5} />
            </motion.g>
            <Tekst x={800} y={y - 42} str={50} farge="#92400e">
                {rad.dygd}
            </Tekst>
        </g>
    );
}

function Skalaer({ beat }: { beat: number }) {
    const ys = [300, 500, 700];
    const overskrift = [
        'For lite, dygd, for mye',
        'Gavmildhet: midt imellom',
        'Sannferdighet: midt imellom',
        'Styr mellom grøftene',
    ][Math.min(beat, 3)];
    return (
        <g>
            <Tekst x={470} y={185} str={30} anker="end" farge={GRA} vekt={700}>
                For lite
            </Tekst>
            <Tekst x={800} y={185} str={30} farge="#92400e" vekt={700}>
                Dygden
            </Tekst>
            <Tekst x={1130} y={185} str={30} anker="start" farge={ROD} vekt={700}>
                For mye
            </Tekst>
            {RADER.map((r, i) => (
                <Vis key={r.dygd} vis={beat >= i}>
                    <Skala rad={r} y={ys[i]} fokus={beat === i || beat >= 3} grofter={beat >= 3} />
                </Vis>
            ))}
            <Kort
                x={800}
                y={835}
                vis={beat >= 3}
                str={34}
                tekst="Ingen formel, men en kunst som læres gjennom erfaring"
                farge="#fef3c7"
                kant={GULL}
            />
            <Overskrift tekst={overskrift} />
        </g>
    );
}

/* ------------------------------------------------------------------- vane */

function Hus({ x, y, deler }: { x: number; y: number; deler: number }) {
    return (
        <g>
            <motion.path
                d={`M ${x - 140} ${y - 150} L ${x} ${y - 250} L ${x + 140} ${y - 150} Z`}
                fill="#78350f"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: deler * 0.25 }}
            />
            {Array.from({ length: deler }).map((_, i) => (
                <motion.rect
                    key={i}
                    x={x - 120 + (i % 4) * 60}
                    y={y - 50 - Math.floor(i / 4) * 50}
                    width={58}
                    height={48}
                    fill="#c2410c"
                    stroke="#7c2d12"
                    strokeWidth={3}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.25 }}
                />
            ))}
        </g>
    );
}

function Lyre({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <path
                d={`M ${x - 90} ${y - 260} Q ${x - 130} ${y - 60} ${x - 30} ${y} L ${x + 30} ${y} Q ${x + 130} ${y - 60} ${x + 90} ${y - 260}`}
                fill="none"
                stroke="#92400e"
                strokeWidth={18}
                strokeLinecap="round"
            />
            <rect x={x - 100} y={y - 270} width={200} height={18} rx={9} fill="#92400e" />
            {[-45, -15, 15, 45].map((dx) => (
                <line
                    key={dx}
                    x1={x + dx}
                    y1={y - 252}
                    x2={x + dx * 0.5}
                    y2={y - 8}
                    stroke="#57534e"
                    strokeWidth={4}
                />
            ))}
        </g>
    );
}

function Kurve({
    beat,
    tittel,
    start,
    slutt,
}: {
    beat: number;
    tittel: string;
    start: string;
    slutt: string;
}) {
    const d = 'M 260 700 C 520 690, 700 560, 860 420 S 1180 230, 1340 220';
    return (
        <g key={beat}>
            <line x1={240} y1={720} x2={1380} y2={720} stroke="#57534e" strokeWidth={4} />
            <line x1={240} y1={720} x2={240} y2={180} stroke="#57534e" strokeWidth={4} />
            <Tekst x={810} y={775} str={32} farge="#44403c" vekt={700}>
                Øving, dag etter dag
            </Tekst>
            <g transform="translate(200 450) rotate(-90)">
                <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={700}
                    fill="#44403c"
                    style={{ fontFamily: 'Outfit, Inter, sans-serif' }}
                >
                    Hvor lett det går
                </text>
            </g>
            <motion.path
                d={d}
                fill="none"
                stroke={GULL}
                strokeWidth={12}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.4, ease: 'easeInOut' }}
            />
            <Kort x={430} y={620} str={30} tekst={start} farge="#fee2e2" kant={ROD} />
            <Kort x={1130} y={320} str={30} tekst={slutt} farge="#dcfce7" kant="#15803d" />
            <Tekst x={1360} y={860} str={24} farge={GRA} anker="end" vekt={600}>
                {tittel}
            </Tekst>
        </g>
    );
}

function Pianotangenter({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {Array.from({ length: 10 }).map((_, i) => (
                <rect
                    key={i}
                    x={x + i * 34}
                    y={y}
                    width={32}
                    height={120}
                    fill="#fff"
                    stroke="#1f2937"
                    strokeWidth={2}
                />
            ))}
            {[0, 1, 3, 4, 5, 7, 8].map((i) => (
                <rect key={i} x={x + i * 34 + 22} y={y} width={22} height={72} fill="#111827" />
            ))}
        </g>
    );
}

function Vane({ beat }: { beat: number }) {
    const overskrift = [
        'Du blir det du gjør',
        'Bygge, spille, bli',
        'Gjøre rettferdig, bli rettferdig',
        'Som å øve på piano',
        'Som å si sannheten',
    ][Math.min(beat, 4)];
    return (
        <g>
            {beat === 0 && (
                <Vis vis>
                    <Figur x={500} y={640} farge="#2563eb" skala={1.6} />
                    <Kort x={500} y={720} str={34} tekst="Gjør modige ting" />
                    <motion.path
                        d="M 680 470 L 900 470"
                        stroke={GULL}
                        strokeWidth={16}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1, delay: 0.6 }}
                    />
                    <path d="M 900 430 L 960 470 L 900 510 Z" fill={GULL} />
                    <Figur x={1120} y={640} farge="#2563eb" skala={1.6} />
                    <circle
                        cx={1120}
                        cy={420}
                        r={150}
                        fill="none"
                        stroke={GULL}
                        strokeWidth={8}
                        opacity={0.7}
                    />
                    <Kort
                        x={1120}
                        y={720}
                        str={34}
                        tekst="Blir modig"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            {beat === 1 && (
                <Vis vis>
                    <Hus x={480} y={620} deler={12} />
                    <Kort x={480} y={720} str={32} tekst="Byggmester: ved å bygge" />
                    <Lyre x={1120} y={620} />
                    <Kort x={1120} y={720} str={32} tekst="Lyrespiller: ved å spille" />
                </Vis>
            )}
            {beat === 2 && (
                <Vis vis>
                    <Kort x={560} y={360} str={38} tekst="Rettferdige handlinger" />
                    <path
                        d="M 900 360 L 1000 360"
                        stroke={GULL}
                        strokeWidth={14}
                        strokeLinecap="round"
                    />
                    <Kort
                        x={1220}
                        y={360}
                        str={38}
                        tekst="Rettferdig"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                    <Kort x={580} y={580} str={38} tekst="Modige handlinger" />
                    <path
                        d="M 900 580 L 1000 580"
                        stroke={GULL}
                        strokeWidth={14}
                        strokeLinecap="round"
                    />
                    <Kort x={1220} y={580} str={38} tekst="Modig" farge="#fef3c7" kant={GULL} />
                    <Kort
                        x={800}
                        y={780}
                        str={30}
                        tekst="Dygder er ikke noe vi fødes med"
                        farge="#e0f2fe"
                        kant="#0369a1"
                    />
                </Vis>
            )}
            {beat === 3 && (
                <>
                    <Pianotangenter x={1000} y={560} />
                    <Kurve
                        beat={3}
                        tittel="Skisse"
                        start="I starten: tvinge fingrene"
                        slutt="Til slutt: av seg selv"
                    />
                </>
            )}
            {beat >= 4 && (
                <>
                    <Kurve
                        beat={4}
                        tittel="Skisse"
                        start="Første gang: koster mye"
                        slutt="Til slutt: en del av deg"
                    />
                    <Kort
                        x={1110}
                        y={520}
                        str={30}
                        tekst="Si sannheten"
                        farge="#e0f2fe"
                        kant="#0369a1"
                    />
                </>
            )}
            <Overskrift tekst={overskrift} />
        </g>
    );
}

/* ---------------------------------------------------------------- relativ */

function Tallerken({ x, y, mengde }: { x: number; y: number; mengde: number }) {
    return (
        <g>
            <ellipse
                cx={x}
                cy={y}
                rx={70}
                ry={22}
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={3}
            />
            <ellipse
                cx={x}
                cy={y - 10 - mengde * 8}
                rx={20 + mengde * 8}
                ry={8 + mengde * 5}
                fill="#ea8a3c"
            />
        </g>
    );
}

function Relativ({ beat }: { beat: number }) {
    const overskrift = [
        'Hvor går grensen?',
        'Ingen fasit for alle',
        'Ulik fra person til person',
        'Fronesis: praktisk klokskap',
    ][Math.min(beat, 3)];
    const x0 = 420;
    const x1 = 1360;
    const porsjon = 900;
    return (
        <g>
            {beat <= 1 && (
                <Vis vis>
                    <rect x={330} y={441} width={940} height={18} rx={9} fill="#e7dcc6" />
                    <Tekst x={300} y={462} str={36} anker="end" farge={GRA}>
                        Feighet
                    </Tekst>
                    <Tekst x={1300} y={462} str={36} anker="start" farge={ROD}>
                        Dumdristighet
                    </Tekst>
                    <rect
                        x={640}
                        y={400}
                        width={320}
                        height={100}
                        rx={20}
                        fill={GULL}
                        opacity={0.18}
                        stroke={GULL}
                        strokeDasharray="14 10"
                        strokeWidth={4}
                    />
                    <Tekst x={800} y={370} str={42} farge="#92400e">
                        Mot, men hvor nøyaktig?
                    </Tekst>
                    <Tekst x={800} y={600} str={110} farge={GULL}>
                        ?
                    </Tekst>
                </Vis>
            )}
            {beat === 1 && (
                <Kort
                    x={800}
                    y={760}
                    str={38}
                    tekst="Aristoteles: ingen fasit som gjelder for alle"
                    farge="#fff"
                    kant={GULL}
                />
            )}
            {beat === 2 && (
                <Vis vis>
                    <Tekst x={890} y={210} str={30} farge="#44403c" vekt={700}>
                        Mengde mat: lite til venstre, mye til høyre
                    </Tekst>
                    {[
                        { navn: 'Turner', y: 380, midt: 640, skala: 1, farge: '#0891b2' },
                        { navn: 'Sumobryter', y: 640, midt: 1160, skala: 1.35, farge: '#7c3aed' },
                    ].map((p) => (
                        <g key={p.navn}>
                            <Figur x={200} y={p.y + 60} farge={p.farge} skala={p.skala * 0.9} />
                            <Tekst x={200} y={p.y + 110} str={32} farge={p.farge}>
                                {p.navn}
                            </Tekst>
                            <rect
                                x={x0}
                                y={p.y - 9}
                                width={x1 - x0}
                                height={18}
                                rx={9}
                                fill="#e7dcc6"
                            />
                            <circle
                                cx={p.midt}
                                cy={p.y}
                                r={24}
                                fill={GULL}
                                stroke="#fff"
                                strokeWidth={5}
                            />
                            <Tekst x={p.midt} y={p.y - 40} str={28} farge="#92400e" vekt={700}>
                                middelveien
                            </Tekst>
                        </g>
                    ))}
                    <line
                        x1={porsjon}
                        y1={250}
                        x2={porsjon}
                        y2={720}
                        stroke="#1f2937"
                        strokeWidth={4}
                        strokeDasharray="12 10"
                    />
                    <Tallerken x={porsjon} y={760} mengde={3} />
                    <Tekst x={porsjon} y={830} str={26} farge="#44403c" vekt={700}>
                        samme porsjon
                    </Tekst>
                    <Kort
                        x={porsjon + 210}
                        y={440}
                        str={30}
                        tekst="mye for turneren"
                        farge="#fee2e2"
                        kant={ROD}
                    />
                    <Kort
                        x={porsjon - 190}
                        y={585}
                        str={30}
                        tekst="lite for sumobryteren"
                        farge="#e0f2fe"
                        kant="#0369a1"
                    />
                </Vis>
            )}
            {beat >= 3 && (
                <Vis vis>
                    <circle cx={800} cy={450} r={130} fill="#fff" stroke={GULL} strokeWidth={10} />
                    <path d="M 800 350 L 830 450 L 800 550 L 770 450 Z" fill={ROD} />
                    <path d="M 800 450 L 830 450 L 800 550 L 770 450 Z" fill="#64748b" />
                    <Kort
                        x={800}
                        y={680}
                        str={48}
                        tekst="Fronesis = praktisk klokskap"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            <Overskrift tekst={overskrift} />
        </g>
    );
}

/* ---------------------------------------------------------------- kritikk */

function Kalkulator({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 80} y={y - 230} width={160} height={230} rx={18} fill="#334155" />
            <rect x={x - 60} y={y - 210} width={120} height={50} rx={6} fill="#bbf7d0" />
            {Array.from({ length: 9 }).map((_, i) => (
                <rect
                    key={i}
                    x={x - 60 + (i % 3) * 44}
                    y={y - 140 + Math.floor(i / 3) * 44}
                    width={34}
                    height={34}
                    rx={6}
                    fill="#e2e8f0"
                />
            ))}
        </g>
    );
}

function Regelbok({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 110} y={y - 200} width={220} height={200} rx={10} fill="#1e3a8a" />
            <rect x={x - 96} y={y - 186} width={192} height={172} rx={6} fill="#f8fafc" />
            <line x1={x} y1={y - 186} x2={x} y2={y - 14} stroke="#1e3a8a" strokeWidth={4} />
            {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                    <rect
                        x={x - 82}
                        y={y - 166 + i * 30}
                        width={66}
                        height={8}
                        rx={4}
                        fill="#94a3b8"
                    />
                    <rect
                        x={x + 16}
                        y={y - 166 + i * 30}
                        width={66}
                        height={8}
                        rx={4}
                        fill="#94a3b8"
                    />
                </g>
            ))}
        </g>
    );
}

function Spor({ beat }: { beat: number }) {
    return (
        <g>
            <path d="M 200 560 L 760 560" stroke="#57534e" strokeWidth={14} />
            <path d="M 760 560 L 1400 400" stroke="#57534e" strokeWidth={14} />
            <path d="M 760 560 L 1400 700" stroke="#57534e" strokeWidth={14} />
            {/* Vogna */}
            <rect x={300} y={480} width={200} height={70} rx={12} fill="#dc2626" />
            <circle cx={340} cy={560} r={18} fill="#1f2937" />
            <circle cx={460} cy={560} r={18} fill="#1f2937" />
            {/* Spaken */}
            <line
                x1={760}
                y1={690}
                x2={beat >= 1 ? 800 : 740}
                y2={600}
                stroke="#1f2937"
                strokeWidth={12}
                strokeLinecap="round"
            />
            <rect x={730} y={690} width={60} height={20} rx={6} fill="#1f2937" />
            <Figur x={660} y={760} farge="#2563eb" skala={0.9} />
        </g>
    );
}

function Kritikk({ beat }: { beat: number }) {
    const overskrift = [
        'Kritikk: Hva gjør jeg nå?',
        'Sporvognsproblemet',
        'Tre etikker, tre svar',
        'Kritikerne: Hvem bestemmer?',
        'Forsvarerne: konkrete råd',
    ][Math.min(beat, 4)];
    return (
        <g>
            {beat === 0 && (
                <Vis vis>
                    <path
                        d="M 800 200 L 1010 580 L 590 580 Z"
                        fill="#fde047"
                        stroke="#a16207"
                        strokeWidth={10}
                        strokeLinejoin="round"
                    />
                    <Tekst x={800} y={530} str={200} farge="#7c2d12">
                        !
                    </Tekst>
                    <Kort
                        x={800}
                        y={700}
                        str={38}
                        tekst="Kritikerne: for lite hjelp i en krise"
                        farge="#fee2e2"
                        kant={ROD}
                    />
                </Vis>
            )}
            {beat === 1 && (
                <Vis vis>
                    <Spor beat={beat} />
                    <Kort x={1080} y={250} str={34} tekst="Dra i spaken eller ikke?" />
                    <Kort
                        x={500}
                        y={840}
                        str={30}
                        tekst="Vær modig? Vær rettferdig?"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            {beat === 2 && (
                <Vis vis>
                    <Kalkulator x={330} y={620} />
                    <Kort x={330} y={700} str={30} tekst="Utilitarismen" />
                    <Tekst x={330} y={780} str={28} farge={GRA} vekt={700}>
                        en kalkulator
                    </Tekst>
                    <Regelbok x={800} y={620} />
                    <Kort x={800} y={700} str={30} tekst="Pliktetikken" />
                    <Tekst x={800} y={780} str={28} farge={GRA} vekt={700}>
                        en regelbok
                    </Tekst>
                    <Figur x={1270} y={620} farge={GULL} skala={1.7} />
                    <Kort
                        x={1270}
                        y={700}
                        str={30}
                        tekst="Dygdsetikken"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                    <Tekst x={1270} y={770} str={26} farge={GRA} vekt={700}>
                        Kritikerne: Gjør det en
                    </Tekst>
                    <Tekst x={1270} y={804} str={26} farge={GRA} vekt={700}>
                        dygdig person ville gjort
                    </Tekst>
                </Vis>
            )}
            {beat === 3 && (
                <Vis vis>
                    {['Jesus', 'Gandhi', 'Nelson Mandela'].map((n, i) => (
                        <g key={n}>
                            <rect
                                x={300 + i * 400}
                                y={560}
                                width={200}
                                height={140}
                                fill="#e7e5e4"
                                stroke="#a8a29e"
                                strokeWidth={4}
                            />
                            <Figur
                                x={400 + i * 400}
                                y={560}
                                farge="#a8a29e"
                                skala={1.4}
                                hud="#d6d3d1"
                            />
                            <Tekst x={400 + i * 400} y={760} str={36} farge="#44403c">
                                {n}
                            </Tekst>
                        </g>
                    ))}
                    <Kort
                        x={800}
                        y={210}
                        str={34}
                        tekst="Se på forbildene"
                        farge="#fff"
                        kant={GULL}
                    />
                </Vis>
            )}
            {beat >= 4 && (
                <Vis vis>
                    <Kort
                        x={800}
                        y={360}
                        str={46}
                        tekst="Gjør det som er ærlig"
                        farge="#dcfce7"
                        kant="#15803d"
                    />
                    <Kort
                        x={800}
                        y={540}
                        str={46}
                        tekst="Gjør det som er raust"
                        farge="#dcfce7"
                        kant="#15803d"
                    />
                </Vis>
            )}
            <Overskrift tekst={overskrift} />
        </g>
    );
}

export function DygdsetikkTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'skalaer';
    return (
        <Flate>
            {modus === 'skalaer' && <Skalaer beat={beat} />}
            {modus === 'vane' && <Vane beat={beat} />}
            {modus === 'relativ' && <Relativ beat={beat} />}
            {modus === 'kritikk' && <Kritikk beat={beat} />}
        </Flate>
    );
}
