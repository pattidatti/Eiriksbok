import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Lapp } from './Lapp';

/**
 * Mennesket sett utenfra og innenfra (SVG 1600x900).
 * «innsiden»: romantikken, realismen og modernismen, og tankene som hopper inni hodet.
 * «kjennetegn»: handlingen hopper i tid, personer i glimt, hverdagsprat, fremmed i mengden.
 * «munch»: Obstfelders dikt ved siden av et urolig maleri, ekspresjonisme.
 */

type Modus = 'innsiden' | 'kjennetegn' | 'munch';

const B = 1600;
const H = 900;

export function ModernismenHode({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'innsiden';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#eef2f7' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
                <defs>
                    <marker
                        id="pilH"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill="#0f766e" />
                    </marker>
                </defs>
                {modus === 'innsiden' && <Innsiden beat={beat} />}
                {modus === 'kjennetegn' && <Kjennetegn beat={beat} />}
                {modus === 'munch' && <Munch beat={beat} />}
            </svg>
        </div>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: React.ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** Et hode i profil, vendt mot høyre. (x, y) er midten av hodet. */
function hodeSti(x: number, y: number, s: number) {
    const p = (dx: number, dy: number) => `${x + dx * s} ${y + dy * s}`;
    return `M ${p(-60, 150)} L ${p(-60, 90)} C ${p(-130, 60)} ${p(-140, -80)} ${p(-60, -130)} C ${p(10, -170)} ${p(110, -140)} ${p(125, -40)} L ${p(150, 10)} L ${p(125, 25)} C ${p(130, 60)} ${p(120, 85)} ${p(80, 90)} L ${p(60, 150)} Z`;
}

/* ---------------- Innsiden ---------------- */

function Innsiden({ beat }: { beat: number }) {
    const stor = beat >= 3;
    const kolonner = [
        { x: 300, navn: 'Romantikken', farge: '#be185d' },
        { x: 800, navn: 'Realismen', farge: '#475569' },
        { x: 1300, navn: 'Modernismen', farge: '#0f766e' },
    ];
    return (
        <AnimatePresence mode="wait">
            {!stor ? (
                <Inn key="tre">
                    <text
                        x={800}
                        y={90}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        Modernistene reagerte mot to retninger før dem
                    </text>
                    {kolonner.map((k, i) => (
                        <g key={k.navn}>
                            <rect
                                x={k.x - 220}
                                y={150}
                                width={440}
                                height={620}
                                rx={24}
                                fill="#ffffff"
                                stroke={k.farge}
                                strokeWidth={i === 2 ? 8 : 4}
                            />
                            <text
                                x={k.x}
                                y={215}
                                textAnchor="middle"
                                fontSize={40}
                                fontWeight={900}
                                fill={k.farge}
                            >
                                {k.navn}
                            </text>
                            {i < 2 && (
                                <line
                                    x1={k.x + 230}
                                    y1={460}
                                    x2={k.x + 270}
                                    y2={460}
                                    stroke="#94a3b8"
                                    strokeWidth={6}
                                />
                            )}
                        </g>
                    ))}
                    {beat >= 1 && (
                        <Inn key="rom" forsinkelse={0.3}>
                            {/* Et søtt hjerte med glitter */}
                            <path
                                d="M 300 520 C 180 430 200 330 300 380 C 400 330 420 430 300 520 Z"
                                fill="#f9a8d4"
                                stroke="#be185d"
                                strokeWidth={6}
                            />
                            {[
                                [200, 330],
                                [400, 320],
                                [250, 560],
                                [370, 570],
                            ].map(([x, y], j) => (
                                <path
                                    key={j}
                                    d={`M ${x} ${y - 16} L ${x + 5} ${y - 5} L ${x + 16} ${y} L ${x + 5} ${y + 5} L ${x} ${y + 16} L ${x - 5} ${y + 5} L ${x - 16} ${y} L ${x - 5} ${y - 5} Z`}
                                    fill="#f472b6"
                                />
                            ))}
                            <text
                                x={300}
                                y={650}
                                textAnchor="middle"
                                fontSize={26}
                                fontWeight={700}
                                fill="#475569"
                            >
                                Modernistene mente:
                            </text>
                            <text
                                x={300}
                                y={695}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={900}
                                fill="#9d174d"
                            >
                                Den var for søtladen
                            </text>
                            <text
                                x={300}
                                y={735}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={900}
                                fill="#9d174d"
                            >
                                og innadvendt
                            </text>
                        </Inn>
                    )}
                    {beat >= 2 && (
                        <Inn key="real" forsinkelse={0.3}>
                            <path
                                d={hodeSti(790, 430, 0.85)}
                                fill="#cbd5e1"
                                stroke="#475569"
                                strokeWidth={5}
                            />
                            {/* Forstørrelsesglass på overflaten */}
                            <circle
                                cx={900}
                                cy={360}
                                r={52}
                                fill="rgba(255,255,255,0.4)"
                                stroke="#334155"
                                strokeWidth={10}
                            />
                            <line
                                x1={937}
                                y1={397}
                                x2={990}
                                y2={450}
                                stroke="#334155"
                                strokeWidth={16}
                                strokeLinecap="round"
                            />
                            <text
                                x={800}
                                y={650}
                                textAnchor="middle"
                                fontSize={26}
                                fontWeight={700}
                                fill="#475569"
                            >
                                Modernistene mente:
                            </text>
                            <text
                                x={800}
                                y={695}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={900}
                                fill="#334155"
                            >
                                Realismen så bare på
                            </text>
                            <text
                                x={800}
                                y={735}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={900}
                                fill="#334155"
                            >
                                overflaten
                            </text>
                        </Inn>
                    )}
                    <text
                        x={1300}
                        y={470}
                        textAnchor="middle"
                        fontSize={120}
                        fontWeight={900}
                        fill="#99f6e4"
                    >
                        ?
                    </text>
                </Inn>
            ) : (
                <Inn key="stor">
                    <path
                        d={hodeSti(760, 470, 2.3)}
                        fill="#ffffff"
                        stroke="#0f766e"
                        strokeWidth={8}
                    />
                    <Tanker />
                    <Lapp
                        x={800}
                        y={80}
                        tekst="Modernismen: inni hodet"
                        fs={46}
                        fyll="#0f766e"
                        farge="#ffffff"
                    />
                    <Lapp x={1300} y={780} tekst="tanker som hopper" fs={38} forsinkelse={0.8} />
                </Inn>
            )}
        </AnimatePresence>
    );
}

/** Tankebobler som dukker opp i hopp inni hodet. */
function Tanker() {
    const bobler: [number, number, string][] = [
        [640, 330, 'by'],
        [880, 260, 'regn'],
        [760, 470, 'mor'],
        [930, 420, 'tog'],
        [620, 560, 'redd'],
        [860, 600, 'jeg'],
    ];
    return (
        <g>
            {bobler.map(([x, y, ord], i) => (
                <motion.g
                    key={ord}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + i * 0.45, duration: 0.4 }}
                >
                    {i > 0 && (
                        <path
                            d={`M ${bobler[i - 1][0]} ${bobler[i - 1][1] - 30} Q ${(bobler[i - 1][0] + x) / 2} ${Math.min(y, bobler[i - 1][1]) - 110} ${x} ${y - 46}`}
                            fill="none"
                            stroke="#0f766e"
                            strokeWidth={5}
                            strokeDasharray="10 10"
                            opacity={0.6}
                        />
                    )}
                    <ellipse
                        cx={x}
                        cy={y}
                        rx={78}
                        ry={46}
                        fill="#ccfbf1"
                        stroke="#0f766e"
                        strokeWidth={4}
                    />
                    <text
                        x={x}
                        y={y + 12}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={800}
                        fill="#134e4a"
                    >
                        {ord}
                    </text>
                </motion.g>
            ))}
        </g>
    );
}

/* ---------------- Kjennetegn ---------------- */

function Kjennetegn({ beat }: { beat: number }) {
    const titler = [
        'Store norske leksikon: trekk som går igjen',
        'Handlingen er brutt opp',
        'Personene vises bit for bit',
        'Hverdagsprat, vanskelige bilder',
        'Ensom og fremmed i mengden',
    ];
    return (
        <g>
            <AnimatePresence mode="wait">
                <Inn key={`t${beat}`}>
                    <text
                        x={800}
                        y={95}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={900}
                        fill="#0f172a"
                    >
                        {titler[Math.min(beat, 4)]}
                    </text>
                </Inn>
            </AnimatePresence>
            <AnimatePresence mode="wait">
                {beat <= 1 && (
                    <Inn key="tid">
                        <Handling hopper={beat === 1} />
                    </Inn>
                )}
                {beat === 2 && (
                    <Inn key="bit">
                        <Glimt />
                    </Inn>
                )}
                {beat === 3 && (
                    <Inn key="prat">
                        <Prat />
                    </Inn>
                )}
                {beat >= 4 && (
                    <Inn key="mengde">
                        <Mengde />
                    </Inn>
                )}
            </AnimatePresence>
        </g>
    );
}

/** Fire scener i en historie. Først i rekkefølge, så hopper fortellingen 3, 1, 4, 2. */
function Handling({ hopper }: { hopper: boolean }) {
    const rekke = hopper ? [3, 1, 4, 2] : [1, 2, 3, 4];
    const xFor = (plass: number) => 260 + plass * 360;
    return (
        <g>
            {!hopper && (
                <line
                    x1={180}
                    y1={470}
                    x2={1430}
                    y2={470}
                    stroke="#94a3b8"
                    strokeWidth={8}
                    markerEnd="url(#pilH)"
                />
            )}
            {[1, 2, 3, 4].map((n) => {
                const plass = rekke.indexOf(n);
                return (
                    <motion.g
                        key={n}
                        initial={false}
                        animate={{ x: xFor(plass), y: hopper && plass % 2 ? 90 : 0 }}
                        transition={{ duration: 1, delay: 0.4 }}
                    >
                        <rect
                            x={-120}
                            y={350}
                            width={240}
                            height={200}
                            rx={20}
                            fill="#ffffff"
                            stroke="#334155"
                            strokeWidth={5}
                        />
                        <text
                            x={0}
                            y={475}
                            textAnchor="middle"
                            fontSize={88}
                            fontWeight={900}
                            fill="#0f172a"
                        >
                            {n}
                        </text>
                    </motion.g>
                );
            })}
            {hopper ? (
                <Inn key="hopp" forsinkelse={1.3}>
                    {[0, 1, 2].map((i) => {
                        const x1 = xFor(i);
                        const x2 = xFor(i + 1);
                        const y1 = i % 2 ? 640 : 330;
                        const y2 = (i + 1) % 2 ? 420 : 330;
                        return (
                            <path
                                key={i}
                                d={`M ${x1 + 40} ${y1 + (i % 2 ? 0 : 10)} Q ${(x1 + x2) / 2} ${i % 2 ? 790 : 230} ${x2 - 40} ${y2 + (i % 2 ? 300 : 10)}`}
                                fill="none"
                                stroke="#0f766e"
                                strokeWidth={6}
                                markerEnd="url(#pilH)"
                            />
                        );
                    })}
                    <Lapp
                        x={800}
                        y={800}
                        tekst="Historien hopper i tid"
                        fs={40}
                        fyll="#0f766e"
                        farge="#ffffff"
                    />
                </Inn>
            ) : (
                <Lapp x={800} y={700} tekst="Vanlig rekkefølge: fra start til slutt" fs={36} />
            )}
        </g>
    );
}

/** Et ansikt som kommer fram i biter. Noen biter mangler. */
function Glimt() {
    const biter = [
        { d: 'M 650 250 L 800 220 L 830 380 L 660 400 Z', ord: 'en tanke' },
        { d: 'M 830 380 L 960 360 L 990 500 L 850 520 Z', ord: 'et minne' },
        { d: 'M 660 400 L 830 380 L 850 520 L 690 560 Z', ord: 'en følelse' },
        { d: 'M 690 560 L 850 520 L 880 680 L 720 700 Z', ord: 'et blikk' },
    ];
    return (
        <g>
            <path
                d={hodeSti(800, 470, 1.6)}
                fill="none"
                stroke="#94a3b8"
                strokeWidth={5}
                strokeDasharray="14 12"
            />
            {biter.map((b, i) => (
                <motion.g
                    key={b.ord}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 + i * 0.8, duration: 0.5 }}
                >
                    <path
                        d={b.d}
                        fill={['#99f6e4', '#fde68a', '#fbcfe8', '#bfdbfe'][i]}
                        stroke="#334155"
                        strokeWidth={4}
                    />
                </motion.g>
            ))}
            {biter.map((b, i) => (
                <Lapp
                    key={b.ord}
                    x={i % 2 ? 1280 : 330}
                    y={300 + Math.floor(i / 2) * 180 + (i % 2) * 90}
                    tekst={b.ord}
                    fs={34}
                    forsinkelse={0.4 + i * 0.8}
                />
            ))}
            <Lapp
                x={800}
                y={820}
                tekst="Glimt, ikke en hel beskrivelse"
                fs={36}
                fyll="#0f766e"
                farge="#ffffff"
                forsinkelse={3.4}
            />
        </g>
    );
}

function Prat() {
    return (
        <g>
            {/* Snakkeboble: hverdagsprat */}
            <path
                d="M 220 220 H 720 A 30 30 0 0 1 750 250 V 470 A 30 30 0 0 1 720 500 H 420 L 340 580 L 360 500 H 220 A 30 30 0 0 1 190 470 V 250 A 30 30 0 0 1 220 220 Z"
                fill="#ffffff"
                stroke="#334155"
                strokeWidth={5}
            />
            <text x={470} y={330} textAnchor="middle" fontSize={40} fontWeight={900} fill="#0f172a">
                Språket:
            </text>
            <text x={470} y={400} textAnchor="middle" fontSize={40} fontWeight={800} fill="#0f766e">
                som vanlig prat
            </text>
            {/* Et bilde som er vanskelig å forstå: biter som ikke passer sammen */}
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.6 }}
            >
                <rect
                    x={900}
                    y={200}
                    width={480}
                    height={400}
                    rx={24}
                    fill="#ffffff"
                    stroke="#334155"
                    strokeWidth={5}
                />
                <circle cx={1040} cy={330} r={60} fill="#fde68a" />
                <path
                    d="M 1120 470 Q 1180 300 1300 380"
                    fill="none"
                    stroke="#0369a1"
                    strokeWidth={14}
                    strokeLinecap="round"
                />
                <rect
                    x={980}
                    y={440}
                    width={90}
                    height={90}
                    fill="#f9a8d4"
                    transform="rotate(20 1025 485)"
                />
                <text
                    x={1240}
                    y={290}
                    textAnchor="middle"
                    fontSize={90}
                    fontWeight={900}
                    fill="#b45309"
                >
                    ?
                </text>
                <text
                    x={1140}
                    y={660}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    Bildene: vanskelige
                </text>
                <text
                    x={1140}
                    y={705}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    å forstå med en gang
                </text>
            </motion.g>
        </g>
    );
}

/** En tett mengde grå folk, og én person med tomrom rundt seg. */
function Mengde() {
    const folk: [number, number][] = [];
    for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 18; c++) {
            const x = 140 + c * 76 + (r % 2) * 38;
            const y = 380 + r * 72;
            if (Math.hypot(x - 800, y - 560) < 150) continue;
            folk.push([x, y]);
        }
    }
    return (
        <g>
            {/* Byen bak: hus og en fabrikkpipe */}
            {[160, 330, 520, 1050, 1250, 1420].map((x, i) => (
                <rect
                    key={x}
                    x={x}
                    y={190 + (i % 3) * 30}
                    width={140}
                    height={180 - (i % 3) * 30}
                    fill="#cbd5e1"
                />
            ))}
            <rect x={760} y={150} width={40} height={220} fill="#94a3b8" />
            <rect x={680} y={270} width={220} height={100} fill="#94a3b8" />
            {folk.map(([x, y], i) => (
                <g key={i}>
                    <circle cx={x} cy={y - 26} r={13} fill="#94a3b8" />
                    <path
                        d={`M ${x - 20} ${y + 26} L ${x} ${y - 12} L ${x + 20} ${y + 26} Z`}
                        fill="#94a3b8"
                    />
                </g>
            ))}
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
            >
                <circle cx={800} cy={522} r={20} fill="#0f766e" />
                <path d="M 770 600 L 800 545 L 830 600 Z" fill="#0f766e" />
            </motion.g>
            <Lapp
                x={800}
                y={830}
                tekst="Temaer: byen, maskinene, å føle seg fremmed"
                fs={34}
                fyll="#0f766e"
                farge="#ffffff"
                forsinkelse={1}
            />
        </g>
    );
}

/* ---------------- Munch ---------------- */

function Munch({ beat }: { beat: number }) {
    return (
        <g>
            {/* Siden med dikt */}
            <rect
                x={140}
                y={150}
                width={560}
                height={650}
                rx={16}
                fill="#fffbeb"
                stroke="#d6c7a1"
                strokeWidth={4}
            />
            <text x={420} y={225} textAnchor="middle" fontSize={40} fontWeight={900} fill="#0f172a">
                Sigbjørn Obstfelder
            </text>
            <text x={420} y={275} textAnchor="middle" fontSize={30} fontWeight={700} fill="#475569">
                1866-1900
            </text>
            {['«Jeg ser»', '«Regn»', '«Byen»'].map((t, i) => (
                <g key={t}>
                    <text x={200} y={360 + i * 140} fontSize={36} fontWeight={800} fill="#0f172a">
                        {t}
                    </text>
                    {[0, 1].map((j) => (
                        <motion.rect
                            key={j}
                            x={200 + j * 50}
                            y={385 + i * 140 + j * 32}
                            height={14}
                            rx={7}
                            fill="#475569"
                            initial={false}
                            animate={{ width: beat >= 1 ? [80, 260, 140][(i + j) % 3] : 380 }}
                            transition={{ duration: 0.9 }}
                        />
                    ))}
                </g>
            ))}
            {beat === 1 && (
                <Inn key="jeg" forsinkelse={0.6}>
                    <Lapp
                        x={420}
                        y={850}
                        tekst="Fri vers, ofte i jeg-form"
                        fs={34}
                        fyll="#0f766e"
                        farge="#ffffff"
                    />
                    <path
                        d={hodeSti(1150, 460, 1.3)}
                        fill="#ffffff"
                        stroke="#0f766e"
                        strokeWidth={6}
                    />
                    <motion.path
                        d="M 1060 460 C 1100 380 1200 380 1180 460 C 1160 540 1080 520 1110 450 C 1130 410 1170 430 1150 465"
                        fill="none"
                        stroke="#0f766e"
                        strokeWidth={8}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.6, delay: 0.8 }}
                    />
                    <Lapp
                        x={1150}
                        y={760}
                        tekst="Det som skjer inni et menneske"
                        fs={32}
                        forsinkelse={1.2}
                    />
                </Inn>
            )}
            {beat >= 2 && (
                <Inn key="maleri" forsinkelse={0.3}>
                    {/* Staffeli */}
                    <line x1={1000} y1={800} x2={1080} y2={140} stroke="#78350f" strokeWidth={14} />
                    <line x1={1400} y1={800} x2={1320} y2={140} stroke="#78350f" strokeWidth={14} />
                    <rect
                        x={940}
                        y={170}
                        width={520}
                        height={420}
                        fill="#1e293b"
                        stroke="#78350f"
                        strokeWidth={14}
                    />
                    <Maleri uro={beat >= 3} />
                    <path
                        d="M 720 470 Q 820 420 920 470"
                        fill="none"
                        stroke="#0f766e"
                        strokeWidth={6}
                        markerEnd="url(#pilH)"
                    />
                    <Lapp x={1200} y={655} tekst="Edvard Munch, maleri" fs={34} fyll="#ffffff" />
                    <Lapp x={820} y={385} tekst="svar på" fs={28} fyll="#ccfbf1" farge="#134e4a" />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn key="eks" forsinkelse={0.6}>
                    <rect x={780} y={710} width={800} height={150} rx={22} fill="#0f172a" />
                    <text
                        x={1180}
                        y={770}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Ekspresjonisme:
                    </text>
                    <text
                        x={1180}
                        y={825}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={700}
                        fill="#fde68a"
                    >
                        følelser og indre uro, ikke hvordan ting ser ut
                    </text>
                </Inn>
            )}
        </g>
    );
}

/** Et urolig maleri: bølgende himmel, mørkt vann og en liten, ensom skikkelse. */
function Maleri({ uro }: { uro: boolean }) {
    const bolger = [
        { y: 220, farge: '#f97316' },
        { y: 270, farge: '#dc2626' },
        { y: 320, farge: '#facc15' },
        { y: 370, farge: '#ea580c' },
    ];
    return (
        <g>
            <rect x={947} y={177} width={506} height={406} fill="#7c2d12" />
            {bolger.map((b, i) => (
                <motion.path
                    key={i}
                    initial={false}
                    animate={{
                        d: uro
                            ? `M 947 ${b.y} C 1050 ${b.y - 60} 1120 ${b.y + 60} 1200 ${b.y} S 1360 ${b.y - 60} 1453 ${b.y}`
                            : `M 947 ${b.y} C 1050 ${b.y - 20} 1120 ${b.y + 20} 1200 ${b.y} S 1360 ${b.y - 20} 1453 ${b.y}`,
                    }}
                    transition={{ duration: 1.2 }}
                    fill="none"
                    stroke={b.farge}
                    strokeWidth={22}
                    strokeLinecap="round"
                />
            ))}
            <path
                d="M 947 430 C 1100 410 1250 470 1453 440 L 1453 583 L 947 583 Z"
                fill="#1e3a8a"
            />
            <path
                d="M 947 470 C 1120 450 1260 500 1453 480"
                fill="none"
                stroke="#3b82f6"
                strokeWidth={10}
            />
            {/* Liten, ensom skikkelse */}
            <circle cx={1300} cy={505} r={13} fill="#e7e5e4" />
            <path d="M 1285 560 L 1300 518 L 1315 560 Z" fill="#292524" />
        </g>
    );
}
