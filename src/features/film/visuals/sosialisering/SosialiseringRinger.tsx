import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, ORANSJE, Overskrift, Vis } from './felles';

/**
 * Deg i midten, og alt som former deg rundt. Fire moduser:
 * - inni: normer utenfra flytter inn i deg (internalisere).
 * - agenter: familien innerst, så skolen, vennene, idretten og mediene rundt.
 * - krasj: familien og vennene drar hver sin vei, og du må velge.
 * - begge-veier: vennegjengen skaper nye normer som sprer seg utover.
 */

type Modus = 'inni' | 'agenter' | 'krasj' | 'begge-veier';

const MIDT = { x: 800, y: 560 };

function Deg({ x = MIDT.x, y = MIDT.y + 130, h = 260 }: { x?: number; y?: number; h?: number }) {
    return (
        <g>
            <Figur x={x} y={y} h={h} farge={ORANSJE} hud="#f1c27d" />
            <text
                x={x}
                y={y + 44}
                textAnchor="middle"
                fontSize={38}
                fontWeight={800}
                fill="#9a3412"
                fontFamily="Outfit, Inter, sans-serif"
            >
                Deg
            </text>
        </g>
    );
}

/* ------------------------------------------------------------------ */

const NORMER = [
    { tekst: 'Still deg bakerst i køen', ute: { x: 330, y: 330 } },
    { tekst: 'Velg et ledig sete', ute: { x: 1270, y: 330 } },
    { tekst: 'Vent på tur', ute: { x: 330, y: 700 } },
];

function Inni({ beat }: { beat: number }) {
    const inne = beat >= 1;
    return (
        <>
            <Deg y={790} h={480} />
            {NORMER.map((n, i) => {
                const mal = inne ? { x: 800, y: 530 + i * 78 } : n.ute;
                return (
                    <motion.g
                        key={n.tekst}
                        initial={false}
                        animate={{ x: mal.x, y: mal.y, scale: inne ? 0.72 : 1 }}
                        transition={{
                            duration: 1.4,
                            delay: inne ? 0.3 + i * 0.35 : 0,
                            ease: 'easeInOut',
                        }}
                    >
                        <Kort
                            x={0}
                            y={0}
                            linjer={[n.tekst]}
                            storrelse={38}
                            farge={beat >= 2 ? '#fde68a' : '#ffffff'}
                            kant={beat >= 2 ? '#f59e0b' : '#94a3b8'}
                        />
                    </motion.g>
                );
            })}
            <Vis nar={beat === 0}>
                <Kort
                    x={1270}
                    y={700}
                    linjer={['Normer:', 'regler utenfra']}
                    farge="#e2e8f0"
                    storrelse={36}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <circle
                    cx={800}
                    cy={620}
                    r={190}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={6}
                    opacity={0.7}
                >
                    <animate attributeName="r" values="170;200;190" dur="1.6s" fill="freeze" />
                </circle>
                <Kort
                    x={1270}
                    y={560}
                    linjer={['Føles ikke som', 'en regel lenger']}
                    farge="#fef3c7"
                    kant="#f59e0b"
                    storrelse={36}
                />
            </Vis>
            <Vis nar={beat >= 3} forsinkelse={0.4}>
                <Kort
                    x={330}
                    y={330}
                    linjer={['Nå må jeg følge', 'bussregelen']}
                    farge="#f1f5f9"
                    storrelse={36}
                />
                <g transform="translate(590 255)">
                    <line
                        x1={-28}
                        y1={-28}
                        x2={28}
                        y2={28}
                        stroke="#dc2626"
                        strokeWidth={12}
                        strokeLinecap="round"
                    />
                    <line
                        x1={28}
                        y1={-28}
                        x2={-28}
                        y2={28}
                        stroke="#dc2626"
                        strokeWidth={12}
                        strokeLinecap="round"
                    />
                </g>
                <Kort
                    x={330}
                    y={560}
                    linjer={['Du gjør det bare']}
                    farge="#dcfce7"
                    kant="#16a34a"
                    storrelse={38}
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

const AGENTER = [
    {
        navn: 'Skolen',
        linjer: ['rekke opp hånda, møte presis,', 'jobbe med folk du ikke valgte'],
        x: 320,
        y: 300,
        fra: 3,
        farge: '#2563eb',
    },
    {
        navn: 'Venner',
        linjer: ['hva som er kult og flaut,', 'hvordan man snakker i gruppa'],
        x: 1280,
        y: 300,
        fra: 4,
        farge: '#7c3aed',
    },
    {
        navn: 'Idrett og fritid',
        linjer: ['tåle et tap, hilse', 'på motstanderen'],
        x: 320,
        y: 720,
        fra: 5,
        farge: '#16a34a',
    },
    {
        navn: 'Mediene',
        linjer: ['hvordan andre ser ut,', 'kler seg og lever'],
        x: 1280,
        y: 720,
        fra: 5,
        farge: '#db2777',
    },
];

const LIVET = ['Barnehage', 'Skole', 'Ny jobb'];

function Agenter({ beat }: { beat: number }) {
    return (
        <>
            {/* Familien er den innerste ringen */}
            <Vis nar={beat >= 2}>
                <circle
                    cx={MIDT.x}
                    cy={MIDT.y}
                    r={225}
                    fill="#fef3c7"
                    stroke="#f59e0b"
                    strokeWidth={5}
                />
                <text
                    x={MIDT.x}
                    y={MIDT.y - 175}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#92400e"
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    Familien
                </text>
            </Vis>
            {AGENTER.map((a) => (
                <Vis key={a.navn} nar={beat >= a.fra}>
                    <line
                        x1={MIDT.x + (a.x < 800 ? -150 : 150)}
                        y1={MIDT.y + (a.y < 500 ? -120 : 120)}
                        x2={a.x + (a.x < 800 ? 160 : -160)}
                        y2={a.y + (a.y < 500 ? 50 : -50)}
                        stroke={a.farge}
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                    <rect
                        x={a.x - 290}
                        y={a.y - 85}
                        width={580}
                        height={170}
                        rx={20}
                        fill="#ffffff"
                        stroke={a.farge}
                        strokeWidth={5}
                    />
                    <text
                        x={a.x}
                        y={a.y - 30}
                        textAnchor="middle"
                        fontSize={42}
                        fontWeight={800}
                        fill={a.farge}
                        fontFamily="Outfit, Inter, sans-serif"
                    >
                        {a.navn}
                    </text>
                    {a.linjer.map((l, i) => (
                        <text
                            key={l}
                            x={a.x}
                            y={a.y + 20 + i * 40}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={600}
                            fill="#1e293b"
                            fontFamily="Outfit, Inter, sans-serif"
                        >
                            {l}
                        </text>
                    ))}
                </Vis>
            ))}
            <Deg y={MIDT.y + 110} h={250} />
            {/* Livet: sosialiseringen slutter aldri */}
            <Vis nar={beat === 1}>
                <line x1={180} y1={810} x2={1400} y2={810} stroke="#334155" strokeWidth={8} />
                <path d="M 1400 785 L 1450 810 L 1400 835 Z" fill="#334155" />
                {LIVET.map((l, i) => (
                    <motion.g
                        key={l}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.5 }}
                    >
                        <circle cx={300 + i * 420} cy={810} r={16} fill="#0f766e" />
                        <text
                            x={300 + i * 420}
                            y={770}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={700}
                            fill="#0f172a"
                            fontFamily="Outfit, Inter, sans-serif"
                        >
                            {l}
                        </text>
                    </motion.g>
                ))}
                <text
                    x={1330}
                    y={870}
                    textAnchor="end"
                    fontSize={32}
                    fontWeight={700}
                    fill="#0f766e"
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    slutter egentlig aldri
                </text>
            </Vis>
            <Vis nar={beat === 0}>
                <Kort x={330} y={300} linjer={['Skolen']} storrelse={40} kant="#2563eb" />
                <Kort x={1270} y={300} linjer={['Jevnaldrende']} storrelse={40} kant="#7c3aed" />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

const PAVIRKNING = [
    { v: -150, farge: '#2563eb' },
    { v: -110, farge: '#7c3aed' },
    { v: -60, farge: '#db2777' },
    { v: -20, farge: '#16a34a' },
    { v: 200, farge: '#0891b2' },
    { v: 160, farge: '#ca8a04' },
];

function Krasj({ beat }: { beat: number }) {
    const dra = beat === 2 ? -30 : beat === 3 ? 30 : 0;
    return (
        <>
            <Vis nar={beat === 0}>
                <text
                    x={880}
                    y={400}
                    fontSize={150}
                    fontWeight={900}
                    fill="#7c3aed"
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    ?
                </text>
                <Kort x={330} y={400} linjer={['Lært av andre']} storrelse={36} />
                <Kort
                    x={1270}
                    y={400}
                    linjer={['Eller ditt eget valg?']}
                    storrelse={36}
                    kant={ORANSJE}
                />
            </Vis>
            {/* Mange påvirkninger fra ulike kanter */}
            <Vis nar={beat === 1}>
                {PAVIRKNING.map((p, i) => {
                    const a = (p.v * Math.PI) / 180;
                    const x1 = MIDT.x + Math.cos(a) * 520;
                    const y1 = MIDT.y + Math.sin(a) * 330;
                    const x2 = MIDT.x + Math.cos(a) * 230;
                    const y2 = MIDT.y + Math.sin(a) * 170;
                    return (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 + i * 0.2 }}
                        >
                            <line
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                stroke={p.farge}
                                strokeWidth={10}
                                strokeLinecap="round"
                            />
                            <circle cx={x2} cy={y2} r={14} fill={p.farge} />
                        </motion.g>
                    );
                })}
                <Kort
                    x={330}
                    y={780}
                    linjer={['Ingen robot:', 'mange påvirkninger']}
                    storrelse={34}
                />
            </Vis>
            {/* Familien til venstre, vennene til høyre */}
            <Vis nar={beat >= 2}>
                <line
                    x1={760}
                    y1={520}
                    x2={560}
                    y2={520}
                    stroke="#f59e0b"
                    strokeWidth={14}
                    strokeLinecap="round"
                    opacity={beat >= 4 ? 0.35 : 1}
                />
                <path
                    d="M 560 495 L 510 520 L 560 545 Z"
                    fill="#f59e0b"
                    opacity={beat >= 4 ? 0.35 : 1}
                />
                <Kort
                    x={300}
                    y={430}
                    linjer={['Familien:', 'legg fra deg mobilen', 'ved middagen']}
                    storrelse={34}
                    farge="#fef3c7"
                    kant="#f59e0b"
                />
            </Vis>
            <Vis nar={beat >= 3}>
                <line
                    x1={840}
                    y1={520}
                    x2={1040}
                    y2={520}
                    stroke="#7c3aed"
                    strokeWidth={14}
                    strokeLinecap="round"
                    opacity={beat >= 4 ? 0.35 : 1}
                />
                <path
                    d="M 1040 495 L 1090 520 L 1040 545 Z"
                    fill="#7c3aed"
                    opacity={beat >= 4 ? 0.35 : 1}
                />
                <Kort
                    x={1300}
                    y={430}
                    linjer={['Vennene:', 'svar i chatten', 'med en gang']}
                    storrelse={34}
                    farge="#ede9fe"
                    kant="#7c3aed"
                />
            </Vis>
            <motion.g
                initial={false}
                animate={{ x: dra }}
                transition={{ type: 'spring', stiffness: 80, damping: 12 }}
            >
                <Deg y={MIDT.y + 150} h={300} />
            </motion.g>
            <Vis nar={beat >= 4}>
                <circle
                    cx={MIDT.x}
                    cy={MIDT.y + 20}
                    r={200}
                    fill="none"
                    stroke={ORANSJE}
                    strokeWidth={8}
                />
                <Kort
                    x={MIDT.x}
                    y={840}
                    linjer={['Du må velge selv']}
                    storrelse={40}
                    farge="#ffedd5"
                    kant={ORANSJE}
                />
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

const GJENG = [
    { x: 640, farge: '#7c3aed' },
    { x: 720, farge: '#0f766e' },
    { x: 880, farge: '#2563eb' },
    { x: 960, farge: '#be123c' },
];

const NYTT = [
    { tekst: 'Nye ord', x: 300, y: 330 },
    { tekst: 'Ny musikk', x: 1300, y: 330 },
    { tekst: 'Nye klær', x: 300, y: 650 },
];

function BeggeVeier({ beat }: { beat: number }) {
    return (
        <>
            {/* Ringene sprer seg utover fra gjengen */}
            {beat >= 3 &&
                [0, 1, 2].map((i) => (
                    <circle
                        key={i}
                        cx={800}
                        cy={540}
                        r={160}
                        fill="none"
                        stroke="#7c3aed"
                        strokeWidth={5}
                    >
                        <animate
                            attributeName="r"
                            from="160"
                            to={String(300 + i * 140)}
                            dur="1.8s"
                            begin={`${i * 0.5}s`}
                            fill="freeze"
                        />
                        <animate
                            attributeName="opacity"
                            from="0.9"
                            to={String(0.55 - i * 0.15)}
                            dur="1.8s"
                            begin={`${i * 0.5}s`}
                            fill="freeze"
                        />
                    </circle>
                ))}
            <circle cx={800} cy={540} r={185} fill="#f5f3ff" stroke="#c4b5fd" strokeWidth={4} />
            {GJENG.map((g) => (
                <Figur key={g.x} x={g.x} y={620} h={170} farge={g.farge} />
            ))}
            <Figur x={800} y={640} h={200} farge={ORANSJE} hud="#f1c27d" />
            <text
                x={800}
                y={460 - 120}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#5b21b6"
                fontFamily="Outfit, Inter, sans-serif"
            >
                Vennegjengen
            </text>
            {NYTT.map((n, i) => (
                <Vis key={n.tekst} nar={beat >= (i === 0 ? 0 : 1)} forsinkelse={0.3 + i * 0.3}>
                    <line
                        x1={n.x < 800 ? 620 : 980}
                        y1={n.y < 500 ? 450 : 600}
                        x2={n.x < 800 ? n.x + 120 : n.x - 120}
                        y2={n.y}
                        stroke="#7c3aed"
                        strokeWidth={7}
                        markerEnd="url(#sos-pil)"
                    />
                    <Kort x={n.x} y={n.y} linjer={[n.tekst]} storrelse={40} kant="#7c3aed" />
                </Vis>
            ))}
            {/* Ungdata 2025: ni av ti */}
            <Vis nar={beat >= 2}>
                <rect
                    x={1010}
                    y={560}
                    width={560}
                    height={300}
                    rx={22}
                    fill="#ffffff"
                    stroke="#0f766e"
                    strokeWidth={4}
                />
                <text
                    x={1290}
                    y={612}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={800}
                    fill="#0f172a"
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    Ungdata 2025: ni av ti
                </text>
                <text
                    x={1290}
                    y={652}
                    textAnchor="middle"
                    fontSize={28}
                    fontWeight={600}
                    fill="#334155"
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    har nære venner de stoler på
                </text>
                {Array.from({ length: 10 }, (_, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 + i * 0.12 }}
                    >
                        <Figur
                            x={1075 + i * 47}
                            y={830}
                            h={120}
                            farge={i < 9 ? '#0f766e' : '#cbd5e1'}
                            hud={i < 9 ? '#e0ac69' : '#e2e8f0'}
                        />
                    </motion.g>
                ))}
            </Vis>
        </>
    );
}

/* ------------------------------------------------------------------ */

const OVERSKRIFT: Record<Modus, string[]> = {
    inni: [
        'Normer som kommer utenfra',
        'Internalisere: gjøre noe utenfra til en del av deg selv',
        'Internalisert: føles bare naturlig',
        'Ingen tanke på regelen',
    ],
    agenter: [
        'Sekundærsosialisering: blant annet skolen og jevnaldrende',
        'Begynner i barnehagen eller på skolen',
        'Sosialiseringsagenter: de som lærer oss normer',
        'Skolen',
        'Venner og jevnaldrende',
        'Idrett, fritid og mediene',
    ],
    krasj: [
        'Hvor mye er ditt eget valg?',
        'Påvirkningene sier ofte ulike ting',
        'Familien drar én vei',
        'Vennene drar en annen vei',
        'I valgene blir mye av den du er, til',
    ],
    'begge-veier': [
        'Ungdom skaper ofte nye normer',
        'Nye ord, ny musikk, nye klær',
        'De fleste unge har det bra med vennene sine',
        'Nye normer blir til og sprer seg',
    ],
};

export function SosialiseringRinger({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'agenter';
    const liste = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <marker
                        id="sos-pil"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#7c3aed" />
                    </marker>
                </defs>
                {modus === 'inni' && <Inni beat={beat} />}
                {modus === 'agenter' && <Agenter beat={beat} />}
                {modus === 'krasj' && <Krasj beat={beat} />}
                {modus === 'begge-veier' && <BeggeVeier beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
