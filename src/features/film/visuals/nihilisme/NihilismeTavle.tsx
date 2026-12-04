import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate, Kort, Overskrift, Vis } from './felles';
import { FONT } from './maal';

/**
 * Tankene i filmen som bilder. «sporsmal»: de to formene for nihilisme. «setninger»: to pluss
 * to er fire mot «det er galt å stjele». «paradoks»: skiltet som stempler seg selv. «kilde»:
 * verdien flytter fra himmelen og naturen til mennesket, og de andre teoriene som speilbilde.
 */

type Modus = 'sporsmal' | 'setninger' | 'paradoks' | 'kilde';

function Panel({
    x,
    y,
    b,
    h,
    farge,
    kant,
    dempet = false,
    children,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    farge: string;
    kant: string;
    dempet?: boolean;
    children: ReactNode;
}) {
    return (
        <motion.g
            initial={false}
            animate={{ opacity: dempet ? 0.3 : 1 }}
            transition={{ duration: 0.8 }}
        >
            <rect
                x={x}
                y={y}
                width={b}
                height={h}
                rx={34}
                fill={farge}
                stroke={kant}
                strokeWidth={5}
            />
            {children}
        </motion.g>
    );
}

function T({
    x,
    y,
    str,
    farge = '#0f172a',
    vekt = 800,
    children,
}: {
    x: number;
    y: number;
    str: number;
    farge?: string;
    vekt?: number;
    children: ReactNode;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={str}
            fontWeight={vekt}
            fill={farge}
            style={FONT}
        >
            {children}
        </text>
    );
}

function Sporsmal({ beat }: { beat: number }) {
    return (
        <>
            <Panel
                x={110}
                y={170}
                b={660}
                h={640}
                farge="#ede9fe"
                kant="#7c3aed"
                dempet={beat >= 3}
            >
                <T x={440} y={250} str={42}>
                    Eksistensiell nihilisme
                </T>
                <circle cx={440} cy={420} r={110} fill="#ffffff" stroke="#7c3aed" strokeWidth={6} />
                <T x={440} y={460} str={120} farge="#7c3aed" vekt={900}>
                    ?
                </T>
                <T x={440} y={610} str={44} farge="#4c1d95">
                    Hvorfor lever vi?
                </T>
                <Vis vis={beat >= 1}>
                    <T x={440} y={690} str={34} vekt={700} farge="#4c1d95">
                        Svar: livet har ingen
                    </T>
                    <T x={440} y={738} str={34} vekt={700} farge="#4c1d95">
                        innebygd mening
                    </T>
                </Vis>
            </Panel>
            <Panel
                x={830}
                y={170}
                b={660}
                h={640}
                farge="#fee2e2"
                kant="#dc2626"
                dempet={beat === 1}
            >
                <T x={1160} y={250} str={42}>
                    Moralsk nihilisme
                </T>
                <g transform="translate(1160 420)">
                    <line
                        x1={-120}
                        y1={-40}
                        x2={120}
                        y2={-40}
                        stroke="#7f1d1d"
                        strokeWidth={10}
                        strokeLinecap="round"
                    />
                    <line x1={0} y1={-90} x2={0} y2={80} stroke="#7f1d1d" strokeWidth={10} />
                    <circle cx={-110} cy={10} r={44} fill="#16a34a" />
                    <T x={-110} y={24} str={40} farge="#ffffff">
                        ja
                    </T>
                    <circle cx={110} cy={10} r={44} fill="#dc2626" />
                    <T x={110} y={24} str={40} farge="#ffffff">
                        nei
                    </T>
                </g>
                <Vis vis={beat >= 2}>
                    <T x={1160} y={610} str={44} farge="#7f1d1d">
                        Finnes rett og galt?
                    </T>
                </Vis>
                <Vis vis={beat >= 3}>
                    <T x={1160} y={700} str={40} vekt={700} farge="#7f1d1d">
                        Svar: nei
                    </T>
                </Vis>
            </Panel>
            <Vis vis={beat >= 3}>
                <Kort
                    x={1160}
                    y={860}
                    tekst="Denne filmen"
                    str={32}
                    farge="#0f172a"
                    kant="#0f172a"
                    tekstFarge="#ffffff"
                />
            </Vis>
        </>
    );
}

function Hjerte({ x, y }: { x: number; y: number }) {
    return (
        <path
            d={`M ${x} ${y} C ${x - 50} ${y - 44} ${x - 90} ${y} ${x} ${y + 64} C ${x + 90} ${y} ${x + 50} ${y - 44} ${x} ${y} Z`}
            fill="#ef4444"
        />
    );
}

function Setninger({ beat }: { beat: number }) {
    return (
        <>
            {beat === 0 && (
                <Kort x={800} y={420} tekst="Bør vi være slemme? Ikke nødvendigvis" str={44} />
            )}
            {beat >= 1 && (
                <Panel
                    x={160}
                    y={170}
                    b={1280}
                    h={200}
                    farge="#ecfdf5"
                    kant="#059669"
                    dempet={beat >= 3}
                >
                    <T x={560} y={300} str={96} farge="#064e3b" vekt={900}>
                        2 + 2 = 4
                    </T>
                    <Vis vis={beat >= 1}>
                        <circle cx={1020} cy={270} r={56} fill="#059669" />
                        <path
                            d="M 990 270 L 1012 294 L 1052 246"
                            stroke="#ffffff"
                            strokeWidth={14}
                            fill="none"
                            strokeLinecap="round"
                        />
                        <T x={1240} y={286} str={40} farge="#065f46">
                            Sant for alle
                        </T>
                    </Vis>
                </Panel>
            )}
            <Vis vis={beat >= 2}>
                <Panel x={160} y={410} b={1280} h={200} farge="#fef2f2" kant="#dc2626">
                    <T x={560} y={530} str={66} farge="#7f1d1d" vekt={900}>
                        Det er galt å stjele
                    </T>
                    <circle cx={1020} cy={510} r={56} fill="#f59e0b" />
                    <T x={1020} y={538} str={78} farge="#ffffff" vekt={900}>
                        ?
                    </T>
                    <T x={1240} y={500} str={32} vekt={700} farge="#7f1d1d">
                        Nihilisten: ikke sant
                    </T>
                    <T x={1240} y={540} str={32} vekt={700} farge="#7f1d1d">
                        på samme måte
                    </T>
                </Panel>
            </Vis>
            <Vis vis={beat === 3}>
                <path
                    d="M 560 620 L 400 690"
                    stroke="#475569"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <path
                    d="M 560 620 L 900 690"
                    stroke="#475569"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <Hjerte x={300} y={720} />
                <T x={300} y={840} str={38}>
                    En følelse du har
                </T>
                <rect
                    x={950}
                    y={700}
                    width={90}
                    height={110}
                    rx={8}
                    fill="#ffffff"
                    stroke="#475569"
                    strokeWidth={5}
                />
                {[0, 1, 2, 3].map((i) => (
                    <line
                        key={i}
                        x1={968}
                        y1={726 + i * 22}
                        x2={1022}
                        y2={726 + i * 22}
                        stroke="#94a3b8"
                        strokeWidth={5}
                    />
                ))}
                <T x={1000} y={860} str={38}>
                    En regel samfunnet har laget
                </T>
            </Vis>
            <Vis vis={beat >= 4}>
                <rect x={300} y={630} width={1000} height={220} rx={34} fill="#0f172a" />
                <T x={800} y={700} str={44} farge="#f8fafc">
                    Nihilisten: ingen objektive verdier
                </T>
                <T x={800} y={770} str={36} vekt={700} farge="#cbd5e1">
                    Objektiv = sann for alle,
                </T>
                <T x={800} y={815} str={36} vekt={700} farge="#cbd5e1">
                    uansett hva vi mener
                </T>
            </Vis>
        </>
    );
}

function Paradoks({ beat }: { beat: number }) {
    return (
        <>
            {/* Skiltet på en stolpe */}
            <rect x={780} y={620} width={40} height={250} fill="#78350f" />
            <rect
                x={420}
                y={250}
                width={760}
                height={370}
                rx={26}
                fill="#fffbeb"
                stroke="#78350f"
                strokeWidth={10}
            />
            <T x={800} y={390} str={76} vekt={900} farge="#1c1917">
                Ingenting
            </T>
            <T x={800} y={480} str={76} vekt={900} farge="#1c1917">
                har verdi
            </T>
            {beat >= 1 && (
                <motion.g
                    initial={{ opacity: 0, scale: 1.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                    style={{ transformOrigin: '990px 545px', transformBox: 'view-box' }}
                >
                    <g transform="rotate(-10 990 545)">
                        <rect
                            x={840}
                            y={505}
                            width={300}
                            height={80}
                            rx={14}
                            fill="#fef2f2"
                            stroke="#dc2626"
                            strokeWidth={8}
                        />
                        <T x={990} y={560} str={42} farge="#dc2626" vekt={900}>
                            INGEN VERDI
                        </T>
                    </g>
                </motion.g>
            )}
            <Vis vis={beat >= 2}>
                <path
                    d="M 320 420 C 260 220 520 150 600 200"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <polygon points="612,206 574,180 580,222" fill="#7c3aed" />
                <path
                    d="M 1280 420 C 1340 620 1080 700 1000 660"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <polygon points="988,654 1024,680 1020,638" fill="#7c3aed" />
                <Kort
                    x={260}
                    y={700}
                    tekst="Hvorfor ha rett, da?"
                    str={34}
                    farge="#ede9fe"
                    kant="#7c3aed"
                    tekstFarge="#4c1d95"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <Kort
                    x={1250}
                    y={720}
                    tekst="Nihilismens paradoks"
                    str={36}
                    farge="#0f172a"
                    kant="#0f172a"
                    tekstFarge="#ffffff"
                />
                <T x={1180} y={820} str={34} vekt={800} farge="#1c1917">
                    En tanke som slår
                </T>
                <T x={1180} y={862} str={34} vekt={800} farge="#1c1917">
                    beina under seg selv
                </T>
            </Vis>
        </>
    );
}

function Stjerne({ x, y, r }: { x: number; y: number; r: number }) {
    const p = Array.from({ length: 10 }, (_, i) => {
        const rr = i % 2 === 0 ? r : r * 0.45;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
    }).join(' ');
    return <polygon points={p} fill="#f59e0b" stroke="#b45309" strokeWidth={5} />;
}

function Kilde({ beat }: { beat: number }) {
    const gammel = beat === 0;
    const speil = beat >= 2;
    return (
        <>
            {!speil && (
                <>
                    {/* Himmelen og naturen */}
                    <motion.g
                        initial={false}
                        animate={{ opacity: gammel ? 1 : 0.25 }}
                        transition={{ duration: 1 }}
                    >
                        <circle cx={400} cy={250} r={60} fill="#fde68a" />
                        <ellipse
                            cx={450}
                            cy={280}
                            rx={90}
                            ry={44}
                            fill="#ffffff"
                            stroke="#94a3b8"
                            strokeWidth={4}
                        />
                        <T x={420} y={380} str={36}>
                            Himmelen
                        </T>
                        <path
                            d="M 1200 210 C 1120 250 1130 340 1200 350 C 1270 340 1280 250 1200 210 Z"
                            fill="#16a34a"
                        />
                        <line
                            x1={1200}
                            y1={230}
                            x2={1200}
                            y2={380}
                            stroke="#14532d"
                            strokeWidth={6}
                        />
                        <T x={1200} y={430} str={36}>
                            Naturen
                        </T>
                        <path
                            d="M 480 400 L 720 500"
                            stroke="#475569"
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                        <path
                            d="M 1130 440 L 880 510"
                            stroke="#475569"
                            strokeWidth={8}
                            strokeLinecap="round"
                        />
                    </motion.g>
                    {beat >= 1 && (
                        <>
                            <line
                                x1={540}
                                y1={380}
                                x2={640}
                                y2={480}
                                stroke="#dc2626"
                                strokeWidth={10}
                            />
                            <line
                                x1={640}
                                y1={380}
                                x2={540}
                                y2={480}
                                stroke="#dc2626"
                                strokeWidth={10}
                            />
                            <line
                                x1={960}
                                y1={430}
                                x2={1060}
                                y2={530}
                                stroke="#dc2626"
                                strokeWidth={10}
                            />
                            <line
                                x1={1060}
                                y1={430}
                                x2={960}
                                y2={530}
                                stroke="#dc2626"
                                strokeWidth={10}
                            />
                        </>
                    )}
                    <Stjerne x={800} y={560} r={80} />
                    <T x={800} y={690} str={40}>
                        Verdien
                    </T>
                    <Vis vis={beat >= 1}>
                        <path
                            d="M 1110 800 L 880 610"
                            stroke="#c2410c"
                            strokeWidth={12}
                            strokeLinecap="round"
                        />
                        <polygon points="868,600 916,612 892,644" fill="#c2410c" />
                        <g transform="translate(1180 880) scale(0.8)">
                            <path d="M -40 -96 Q 0 -110 40 -96 L 48 0 L -48 0 Z" fill="#c2410c" />
                            <circle cx={0} cy={-132} r={32} fill="#c99a6b" />
                        </g>
                        <Kort
                            x={1350}
                            y={700}
                            tekst="Mennesket selv"
                            str={36}
                            farge="#fff7ed"
                            kant="#c2410c"
                            tekstFarge="#7c2d12"
                        />
                    </Vis>
                </>
            )}
            {speil && (
                <>
                    {/* De andre teoriene: en plate på tre søyler */}
                    <rect x={170} y={330} width={540} height={60} rx={10} fill="#f59e0b" />
                    <T x={440} y={372} str={34} farge="#451a03">
                        Fast grunnlag
                    </T>
                    {['Utilitarisme', 'Pliktetikk', 'Dygdsetikk'].map((n, i) => (
                        <g key={n}>
                            <rect
                                x={210 + i * 180}
                                y={390}
                                width={100}
                                height={360}
                                fill="#e7e5e4"
                                stroke="#78716c"
                                strokeWidth={4}
                            />
                            <text
                                x={260 + i * 180}
                                y={570}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={800}
                                fill="#292524"
                                style={FONT}
                                transform={`rotate(-90 ${260 + i * 180} 570)`}
                            >
                                {n}
                            </text>
                        </g>
                    ))}
                    <rect x={150} y={750} width={580} height={30} fill="#a8a29e" />
                    <T x={440} y={850} str={34}>
                        De andre teoriene
                    </T>
                    {/* Speilet */}
                    <rect x={790} y={190} width={20} height={640} rx={10} fill="#93c5fd" />
                    <Vis vis={beat >= 3}>
                        <rect
                            x={890}
                            y={330}
                            width={540}
                            height={60}
                            rx={10}
                            fill="#f59e0b"
                            opacity={0.55}
                        />
                        <T x={1160} y={372} str={34} farge="#451a03">
                            Fast grunnlag?
                        </T>
                        {[0, 1, 2].map((i) => (
                            <rect
                                key={i}
                                x={930 + i * 180}
                                y={390}
                                width={100}
                                height={360}
                                fill="none"
                                stroke="#94a3b8"
                                strokeWidth={4}
                                strokeDasharray="14 12"
                            />
                        ))}
                        <rect x={870} y={750} width={580} height={30} fill="#a8a29e" />
                        <T x={1160} y={850} str={34}>
                            Nihilismen: hva om det ikke finnes?
                        </T>
                    </Vis>
                </>
            )}
        </>
    );
}

export function NihilismeTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'sporsmal';
    const overskrift = {
        sporsmal: [
            'To slags nihilisme',
            'Livets mening',
            'Rett og galt',
            'Filmen: moralsk nihilisme',
        ],
        setninger: [
            'Moralsk nihilisme',
            'Setning 1',
            'Setning 2',
            'Hva er «galt», da?',
            'Ikke et faktum om verden',
        ],
        paradoks: [
            'Nihilismens svakhet',
            'Gjelder det skiltet også?',
            'Hvorfor er det viktig å ha rett?',
            'Et paradoks',
        ],
        kilde: [
            'Hvor kommer verdien fra?',
            'Kilden flyttes',
            'Andre teorier: et fast grunnlag',
            'Nihilismen: speilbildet',
        ],
    }[modus];
    const bakgrunn = {
        sporsmal: '#f8fafc',
        setninger: '#f4efe6',
        paradoks: '#e7e5e4',
        kilde: '#eff6ff',
    }[modus];
    return (
        <Flate bakgrunn={bakgrunn}>
            {modus === 'sporsmal' && <Sporsmal beat={beat} />}
            {modus === 'setninger' && <Setninger beat={beat} />}
            {modus === 'paradoks' && <Paradoks beat={beat} />}
            {modus === 'kilde' && <Kilde beat={beat} />}
            <Overskrift tekst={overskrift[Math.min(beat, overskrift.length - 1)]} />
        </Flate>
    );
}
