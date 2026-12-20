import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, H, PAPIR, BLEKK, ROD, BLAA, GRONN, GULL, GRA } from './felles2d';
import { Etikett, Figur, Overskrift, Vis } from './SokratesDeler';

/**
 * Sokrates' metode i 2D. «klegg»: borgere som sover med åpne øyne, og en klegg som stikker
 * dem våkne. «elenchos»: generalens svar får sprekker under spørsmålene og faller fra
 * hverandre, så første steg mot visdom. «jordmor»: moren som jordmor, Sokrates som hjelper
 * en ung mann å føde en tanke, og sannheten inne i oss.
 */

type Modus = 'klegg' | 'elenchos' | 'jordmor';

const TITLER: Record<Modus, string[]> = {
    klegg: [
        'Atens klegg',
        'Sokrates: mange borgere er altfor sikre',
        'Spørsmålene stikker',
        'Hvordan bør vi leve?',
    ],
    elenchos: [
        'Spørsmål etter spørsmål',
        'Svaret får sprekker',
        'Elenchos: tøff utspørring',
        'Sokrates: første steg mot visdom',
    ],
    jordmor: [
        'Moren var jordmor',
        'Sokrates hjelper en tanke ut',
        'Maieutikk betyr jordmorkunst',
        'Sokrates: sannheten er inne i oss',
    ],
};

export function SokratesSamtale({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'klegg';
    const tittel = TITLER[modus][Math.min(beat, 3)];
    return (
        <div className="absolute inset-0" style={{ background: PAPIR }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <rect x={0} y={800} width={B} height={100} fill="#e5d8bd" />
                {modus === 'klegg' && <Klegg beat={beat} />}
                {modus === 'elenchos' && <Elenchos beat={beat} />}
                {modus === 'jordmor' && <Jordmor beat={beat} />}
            </svg>
            <Flate>
                <Overskrift tekst={tittel} />
            </Flate>
        </div>
    );
}

/* -------------------------------- Klegg -------------------------------- */

const BORGERE = [
    { x: 330, farge: '#2f5d8a' },
    { x: 560, farge: '#9a3b2e' },
    { x: 790, farge: '#5b7f4a' },
    { x: 1020, farge: '#7a5c8e' },
    { x: 1250, farge: '#a86a3d' },
];

/** Hvor kleggen er i hver beat. */
const FLUE = [
    { x: 800, y: 300 },
    { x: 1400, y: 230 },
    { x: 560, y: 420 },
    { x: 1420, y: 250 },
];

function Klegg({ beat }: { beat: number }) {
    const sover = beat === 1;
    const vaaken = beat === 2;
    const dempet = beat >= 3;
    const flue = FLUE[Math.min(beat, 3)];
    return (
        <g>
            {BORGERE.map((b) => (
                <Figur key={b.x} x={b.x} y={800} farge={b.farge} sover={sover} dempet={dempet} />
            ))}
            <Vis vis={sover}>
                {BORGERE.map((b) => (
                    <text key={b.x} x={b.x + 30} y={570} fontSize={40} fontWeight={900} fill={GRA}>
                        Zzz
                    </text>
                ))}
            </Vis>
            <Vis vis={vaaken}>
                {BORGERE.map((b, i) => (
                    <motion.text
                        key={b.x}
                        x={b.x}
                        y={565}
                        textAnchor="middle"
                        fontSize={64}
                        fontWeight={900}
                        fill={ROD}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 + i * 0.35 }}
                    >
                        !
                    </motion.text>
                ))}
            </Vis>

            <motion.g
                initial={false}
                animate={{ x: flue.x, y: flue.y, opacity: dempet ? 0.25 : 1 }}
                transition={{ duration: 1.4, ease: 'easeInOut' }}
            >
                <Flue />
            </motion.g>

            <Vis vis={beat === 0}>
                <Etikett x={800} y={455} tekst="Klegg: en flue som stikker" farge={GULL} />
            </Vis>
            <Vis vis={vaaken}>
                <Etikett x={1180} y={300} tekst="Sokrates' spørsmål" farge={BLAA} />
            </Vis>
            <Vis vis={dempet}>
                <Etikett
                    x={800}
                    y={330}
                    tekst="Hvordan bør vi mennesker leve?"
                    str={48}
                    farge={BLAA}
                />
                <Etikett
                    x={800}
                    y={470}
                    tekst="Naturvitenskap: ikke det han var mest opptatt av"
                    str={34}
                    farge={GRA}
                    tekstFarge={BLEKK}
                />
            </Vis>
        </g>
    );
}

function Flue() {
    return (
        <g>
            <ellipse
                cx={-34}
                cy={-26}
                rx={46}
                ry={20}
                fill="#bfdbfe"
                opacity={0.85}
                transform="rotate(-25 -34 -26)"
            />
            <ellipse
                cx={34}
                cy={-26}
                rx={46}
                ry={20}
                fill="#bfdbfe"
                opacity={0.85}
                transform="rotate(25 34 -26)"
            />
            <ellipse cx={0} cy={0} rx={22} ry={40} fill="#44403c" />
            <circle cx={0} cy={-44} r={18} fill="#292524" />
            <circle cx={-8} cy={-48} r={6} fill="#16a34a" />
            <circle cx={8} cy={-48} r={6} fill="#16a34a" />
            <line x1={0} y1={-60} x2={0} y2={-82} stroke="#292524" strokeWidth={4} />
        </g>
    );
}

/* ------------------------------- Elenchos ------------------------------- */

function Elenchos({ beat }: { beat: number }) {
    const knust = beat >= 2;
    return (
        <g>
            <Figur x={240} y={800} sokrates dempet={beat >= 3} />
            <Figur x={1360} y={800} farge="#9a3b2e" hjelm dempet={beat >= 3} />
            <text x={240} y={860} textAnchor="middle" fontSize={34} fontWeight={800} fill={BLAA}>
                Sokrates
            </text>
            <text x={1360} y={860} textAnchor="middle" fontSize={34} fontWeight={800} fill={ROD}>
                Generalen
            </text>

            {beat <= 2 && (
                <>
                    <motion.g
                        initial={false}
                        animate={{
                            rotate: knust ? -14 : 0,
                            y: knust ? 260 : 0,
                            opacity: knust ? 0.35 : 1,
                        }}
                        transition={{ duration: 1.2 }}
                        style={{ transformOrigin: '730px 380px' }}
                    >
                        <path
                            d="M 480 270 L 990 270 L 960 330 L 990 400 L 970 490 L 480 490 Z"
                            fill="#fff"
                            stroke={ROD}
                            strokeWidth={6}
                        />
                    </motion.g>
                    <motion.g
                        initial={false}
                        animate={{
                            rotate: knust ? 12 : 0,
                            y: knust ? 270 : 0,
                            opacity: knust ? 0.35 : 1,
                        }}
                        transition={{ duration: 1.2 }}
                        style={{ transformOrigin: '1050px 380px' }}
                    >
                        <path
                            d="M 990 270 L 1120 270 L 1120 490 L 970 490 L 990 400 L 960 330 Z"
                            fill="#fff"
                            stroke={ROD}
                            strokeWidth={6}
                        />
                    </motion.g>
                    {!knust && (
                        <>
                            <text
                                x={720}
                                y={340}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill={GRA}
                            >
                                Generalens svar:
                            </text>
                            <text
                                x={720}
                                y={420}
                                textAnchor="middle"
                                fontSize={60}
                                fontWeight={900}
                                fill={BLEKK}
                            >
                                Mot er ...
                            </text>
                        </>
                    )}
                </>
            )}

            <Vis vis={beat === 0}>
                {[0, 1, 2].map((i) => (
                    <motion.text
                        key={i}
                        x={340}
                        y={430 + i * 50}
                        fontSize={60}
                        fontWeight={900}
                        fill={BLAA}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 1, 0] }}
                        transition={{ delay: 0.3 + i * 0.7, duration: 2.2 }}
                    >
                        ?
                    </motion.text>
                ))}
                <Etikett x={800} y={600} tekst="Sokrates spør videre" farge={BLAA} />
            </Vis>

            <Vis vis={beat === 1}>
                <path
                    d="M 990 270 L 960 330 L 990 400 L 970 490"
                    fill="none"
                    stroke={ROD}
                    strokeWidth={8}
                    strokeLinejoin="round"
                />
                <path
                    d="M 1080 490 L 1050 450 L 1070 420"
                    fill="none"
                    stroke={ROD}
                    strokeWidth={6}
                />
                <Etikett x={560} y={600} tekst="Hull i svaret" farge={ROD} />
                <Etikett
                    x={1040}
                    y={600}
                    tekst="Sier imot seg selv"
                    farge={ROD}
                    forsinkelse={0.6}
                />
            </Vis>

            <Vis vis={beat === 2}>
                <Etikett x={800} y={300} tekst="Elenchos" str={56} farge={GULL} />
                <Etikett
                    x={800}
                    y={420}
                    tekst="renser tankene for gale forestillinger"
                    str={32}
                    farge={GULL}
                    tekstFarge={BLEKK}
                />
            </Vis>

            <Vis vis={beat >= 3}>
                <Trapp />
            </Vis>
        </g>
    );
}

function Trapp() {
    const trinn = [
        { x: 540, y: 640, tekst: '1. Innse at du ikke vet', farge: GRONN, aktiv: true },
        { x: 800, y: 470, tekst: 'Tenke videre', farge: GRA, aktiv: false },
        { x: 1060, y: 300, tekst: 'Visdom', farge: GULL, aktiv: false },
    ];
    return (
        <g>
            {trinn.map((t) => (
                <rect
                    key={t.tekst}
                    x={t.x - 130}
                    y={t.y + 40}
                    width={260}
                    height={800 - t.y - 40}
                    fill={t.aktiv ? '#99f6e4' : '#e7e5e4'}
                    stroke={t.farge}
                    strokeWidth={5}
                />
            ))}
            {trinn.map((t, i) => (
                <Etikett
                    key={t.tekst}
                    x={t.x}
                    y={t.y}
                    tekst={t.tekst}
                    str={t.aktiv ? 34 : 30}
                    farge={t.farge}
                    forsinkelse={0.3 + i * 0.5}
                />
            ))}
        </g>
    );
}

/* ------------------------------- Jordmor ------------------------------- */

function Jordmor({ beat }: { beat: number }) {
    return (
        <g>
            {beat <= 2 && (
                <g>
                    <Figur x={330} y={800} farge="#9f1239" dempet={beat === 1} />
                    <ellipse
                        cx={330}
                        cy={700}
                        rx={44}
                        ry={26}
                        fill="#fef3c7"
                        stroke="#b45309"
                        strokeWidth={4}
                        opacity={beat === 1 ? 0.3 : 1}
                    />
                    <circle
                        cx={360}
                        cy={694}
                        r={15}
                        fill="#e0b48c"
                        opacity={beat === 1 ? 0.3 : 1}
                    />
                    <Vis vis={beat === 0}>
                        <Etikett x={330} y={330} tekst="Moren: jordmor" farge="#9f1239" />
                        <Etikett
                            x={330}
                            y={430}
                            tekst="hjelper når barn blir født"
                            str={34}
                            farge="#9f1239"
                            tekstFarge={BLEKK}
                        />
                    </Vis>
                </g>
            )}

            <Vis vis={beat >= 1 && beat <= 2} forsinkelse={0.1}>
                <Figur x={1000} y={800} sokrates />
                <Figur x={1260} y={800} farge="#3f6f6a" />
                <motion.g
                    initial={{ y: 0, opacity: 0 }}
                    animate={{ y: -130, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 1.6 }}
                >
                    <Tanke x={1260} y={520} />
                </motion.g>
                {beat === 1 && (
                    <>
                        <Etikett
                            x={1260}
                            y={250}
                            tekst="Hans egen tanke"
                            farge={GULL}
                            forsinkelse={1.4}
                        />
                        <Etikett x={900} y={410} tekst="Sokrates spør" farge={BLAA} />
                    </>
                )}
            </Vis>

            <Vis vis={beat === 2}>
                <text
                    x={665}
                    y={560}
                    textAnchor="middle"
                    fontSize={120}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    ≈
                </text>
                <Etikett x={800} y={300} tekst="Maieutikk = jordmorkunst" str={52} farge={GULL} />
                <Etikett x={330} y={470} tekst="Hjelper barn ut" farge="#9f1239" />
                <Etikett x={1130} y={470} tekst="Hjelper tanker ut" farge={BLAA} />
            </Vis>

            <Vis vis={beat >= 3}>
                <Hode />
            </Vis>
        </g>
    );
}

function Tanke({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x}, ${y})`}>
            <circle r={58} fill="#fde68a" opacity={0.55} />
            <circle r={36} fill="#facc15" stroke="#b45309" strokeWidth={4} />
            {Array.from({ length: 8 }, (_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                    <line
                        key={i}
                        x1={Math.cos(a) * 48}
                        y1={Math.sin(a) * 48}
                        x2={Math.cos(a) * 72}
                        y2={Math.sin(a) * 72}
                        stroke="#b45309"
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                );
            })}
        </g>
    );
}

/** Et stort hode i profil med en tanke som lyser inni, og en pil ut. */
function Hode() {
    return (
        <g>
            <path
                d="M 420 800 L 420 690 Q 330 650 340 520 Q 350 330 560 300 Q 760 290 800 470 Q 830 520 860 560 Q 870 580 830 590 L 820 650 Q 810 700 740 690 L 720 800 Z"
                fill="#e7d3b8"
                stroke="#7c2d12"
                strokeWidth={6}
            />
            <Tanke x={580} y={480} />
            <motion.path
                d="M 660 480 Q 900 420 1080 470"
                fill="none"
                stroke={GRONN}
                strokeWidth={10}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.8, duration: 1.2 }}
            />
            <polygon points="1080,445 1120,475 1076,500" fill={GRONN} />
            <Etikett
                x={1230}
                y={560}
                tekst="Hentes fram ved å"
                str={30}
                farge={GRONN}
                tekstFarge={BLEKK}
                forsinkelse={1.2}
            />
            <Etikett
                x={1230}
                y={640}
                tekst="tenke kritisk"
                str={40}
                farge={GRONN}
                forsinkelse={1.4}
            />
        </g>
    );
}
