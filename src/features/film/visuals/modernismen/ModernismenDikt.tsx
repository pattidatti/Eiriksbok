import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Lapp } from './Lapp';

/**
 * Diktet som brekker reglene, tegnet som en side i en bok (SVG 1600x900).
 * «digte»: 1893, du venter rim og fjord, får korte, ujevne linjer, Aftenposten, Obstfelder.
 * «friVers»: linjer som ordklosser, først styrt av takt og rim, så av pausene til poeten.
 * «assosiasjon»: Claes Gill, bilder som henger sammen slik tanker gjør, mot et regnestykke.
 */

type Modus = 'digte' | 'friVers' | 'assosiasjon';

const B = 1600;
const H = 900;

export function ModernismenDikt({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'digte';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e9e2d3' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
                {modus === 'digte' && <Digte beat={beat} />}
                {modus === 'friVers' && <FriVers beat={beat} />}
                {modus === 'assosiasjon' && <Assosiasjon beat={beat} />}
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

/* ---------------- 1893 ---------------- */

/** Regn utenfor vinduet: streker som faller (ren stemning). */
function Vindu() {
    return (
        <g>
            <rect x={60} y={60} width={300} height={380} rx={8} fill="#64748b" />
            <rect x={76} y={76} width={268} height={348} fill="#94a3b8" />
            <line x1={210} y1={76} x2={210} y2={424} stroke="#64748b" strokeWidth={10} />
            <line x1={76} y1={250} x2={344} y2={250} stroke="#64748b" strokeWidth={10} />
            {Array.from({ length: 14 }).map((_, i) => (
                <motion.g
                    key={i}
                    initial={{ y: 0, opacity: 0 }}
                    animate={{ y: [0, 300], opacity: [0, 1, 0] }}
                    transition={{
                        duration: 1.1,
                        repeat: Infinity,
                        delay: (i * 0.17) % 1.1,
                        ease: 'linear',
                    }}
                >
                    <line
                        x1={90 + ((i * 37) % 250)}
                        x2={84 + ((i * 37) % 250)}
                        y1={90}
                        y2={114}
                        stroke="#e2e8f0"
                        strokeWidth={3}
                        strokeLinecap="round"
                    />
                </motion.g>
            ))}
        </g>
    );
}

/** Fire like lange linjer med rim (A B A B) og et lite fjell-og-fjord-bilde. */
function GammelSide({ x, dempet }: { x: number; dempet: boolean }) {
    return (
        <motion.g animate={{ opacity: dempet ? 0.25 : 1 }} transition={{ duration: 0.8 }}>
            <path
                d={`M ${x + 60} ${330} L ${x + 150} ${230} L ${x + 210} ${290} L ${x + 270} ${210} L ${x + 380} ${330} Z`}
                fill="#94a3b8"
            />
            <path
                d={`M ${x + 250} ${232} L ${x + 270} ${210} L ${x + 292} ${234} Z`}
                fill="#ffffff"
            />
            <rect x={x + 40} y={330} width={360} height={36} fill="#7dd3fc" />
            {[0, 1, 2, 3].map((i) => (
                <g key={i}>
                    <rect
                        x={x + 40}
                        y={410 + i * 70}
                        width={300}
                        height={16}
                        rx={8}
                        fill="#475569"
                    />
                    <text
                        x={x + 372}
                        y={426 + i * 70}
                        fontSize={34}
                        fontWeight={800}
                        fill="#b45309"
                    >
                        {i % 2 ? 'B' : 'A'}
                    </text>
                </g>
            ))}
        </motion.g>
    );
}

/** Korte, ujevne linjer under tre dikttitler fra samlingen. */
function NySide({ x }: { x: number }) {
    const titler = ['«Jeg ser»', '«Regn»', '«Byen»'];
    const linjer = [
        [220, 90, 160],
        [70, 250],
        [180, 60, 120],
    ];
    return (
        <g>
            {titler.map((t, i) => (
                <motion.g
                    key={t}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.6, duration: 0.6 }}
                >
                    <text
                        x={x + 40}
                        y={240 + i * 190}
                        fontSize={34}
                        fontWeight={800}
                        fill="#0f172a"
                    >
                        {t}
                    </text>
                    {linjer[i].map((w, j) => (
                        <rect
                            key={j}
                            x={x + 40 + (j % 2) * 40}
                            y={268 + i * 190 + j * 34}
                            width={w}
                            height={14}
                            rx={7}
                            fill="#475569"
                        />
                    ))}
                </motion.g>
            ))}
        </g>
    );
}

function Digte({ beat }: { beat: number }) {
    const apen = beat >= 1 && beat <= 3;
    return (
        <g>
            <Vindu />
            <Lapp x={210} y={500} tekst="1893" fs={52} fyll="#0f172a" farge="#ffffff" />
            {/* Bordplata */}
            <rect x={0} y={780} width={B} height={120} fill="#a16207" />
            <AnimatePresence mode="wait">
                {apen ? (
                    <Inn key="apen">
                        {/* Åpen bok: to sider */}
                        <rect x={430} y={120} width={1080} height={680} rx={14} fill="#78350f" />
                        <rect x={450} y={136} width={520} height={648} fill="#fffbeb" />
                        <rect x={970} y={136} width={520} height={648} fill="#fffbeb" />
                        <line
                            x1={970}
                            y1={136}
                            x2={970}
                            y2={784}
                            stroke="#d6c7a1"
                            strokeWidth={6}
                        />
                        <text
                            x={710}
                            y={190}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={800}
                            fill="#b45309"
                        >
                            Det du venter
                        </text>
                        {beat < 3 && <GammelSide x={490} dempet={beat >= 2} />}
                        {beat === 2 && (
                            <>
                                <text
                                    x={1230}
                                    y={190}
                                    textAnchor="middle"
                                    fontSize={30}
                                    fontWeight={800}
                                    fill="#0f766e"
                                >
                                    Det du får
                                </text>
                                <NySide x={1000} />
                            </>
                        )}
                        {beat === 1 && (
                            <Lapp
                                x={1230}
                                y={460}
                                tekst="rim, takt, fjell og fjord"
                                fs={36}
                                fyll="#fef3c7"
                                farge="#78350f"
                                forsinkelse={0.6}
                            />
                        )}
                    </Inn>
                ) : (
                    <Inn key={beat === 0 ? 'lukket0' : 'lukket'}>
                        <rect x={760} y={150} width={470} height={630} rx={14} fill="#1e3a5f" />
                        <rect x={780} y={150} width={14} height={630} fill="#172b46" />
                        <rect x={830} y={230} width={360} height={4} fill="#cbd5e1" />
                        <text
                            x={1010}
                            y={360}
                            textAnchor="middle"
                            fontSize={92}
                            fontWeight={900}
                            fill="#f8fafc"
                        >
                            Digte
                        </text>
                        <rect x={830} y={410} width={360} height={4} fill="#cbd5e1" />
                        {beat >= 4 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5, duration: 0.8 }}
                            >
                                <text
                                    x={1010}
                                    y={530}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={700}
                                    fill="#e2e8f0"
                                >
                                    Sigbjørn
                                </text>
                                <text
                                    x={1010}
                                    y={585}
                                    textAnchor="middle"
                                    fontSize={40}
                                    fontWeight={700}
                                    fill="#e2e8f0"
                                >
                                    Obstfelder
                                </text>
                            </motion.g>
                        )}
                        {beat === 0 && (
                            <Lapp
                                x={1010}
                                y={560}
                                tekst="Ny diktsamling"
                                fs={36}
                                forsinkelse={0.4}
                            />
                        )}
                    </Inn>
                )}
            </AnimatePresence>
            {beat === 3 && (
                <motion.g
                    initial={{ opacity: 0, scale: 1.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        delay: 0.5,
                        duration: 0.5,
                        type: 'spring',
                        stiffness: 200,
                        damping: 16,
                    }}
                    style={{ transformOrigin: '970px 470px' }}
                >
                    <g transform="rotate(-6 970 470)">
                        <rect
                            x={500}
                            y={300}
                            width={940}
                            height={350}
                            rx={20}
                            fill="#fff1f2"
                            stroke="#b91c1c"
                            strokeWidth={10}
                        />
                        <text
                            x={970}
                            y={370}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={900}
                            fill="#991b1b"
                        >
                            AFTENPOSTEN OM BOKA:
                        </text>
                        <text
                            x={970}
                            y={445}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#7f1d1d"
                        >
                            «større nonsens, end denne bog indeholder,
                        </text>
                        <text
                            x={970}
                            y={515}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#7f1d1d"
                        >
                            er aldrig blevet udgivet på prent
                        </text>
                        <text
                            x={970}
                            y={585}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#7f1d1d"
                        >
                            i vort land»
                        </text>
                    </g>
                </motion.g>
            )}
        </g>
    );
}

/* ---------------- Fri vers ---------------- */

/** Ordklosser: bredder i px. Samme 16 klosser i begge oppsettene. */
const KLOSSER = [110, 80, 130, 90, 120, 70, 100, 140, 90, 120, 80, 110, 130, 70, 100, 90];

/** Gammelt oppsett: fire og fire klosser, alle linjer like lange (takt og rim styrer). */
function gammel(i: number) {
    const rad = Math.floor(i / 4);
    let x = 0;
    for (let j = rad * 4; j < i; j++) x += KLOSSER[j] + 16;
    return { x: 330 + x, y: 300 + rad * 110 };
}

/** Fri vers: linjene brytes der poeten vil ha pause. */
const FRIE_RADER = [[0, 1], [2, 3, 4, 5, 6], [7], [8, 9, 10], [11, 12], [13, 14, 15]];
function fri(i: number) {
    const rad = FRIE_RADER.findIndex((r) => r.includes(i));
    const r = FRIE_RADER[rad];
    let x = 0;
    for (const j of r) {
        if (j === i) break;
        x += KLOSSER[j] + 16;
    }
    return { x: 330 + x, y: 230 + rad * 92 };
}
function radSlutt(rad: number) {
    const r = FRIE_RADER[rad];
    const sisteI = r[r.length - 1];
    const p = fri(sisteI);
    return { x: p.x + KLOSSER[sisteI], y: p.y };
}

function FriVers({ beat }: { beat: number }) {
    const erFri = beat === 0 || beat >= 2;
    return (
        <g>
            <rect x={240} y={150} width={1120} height={700} rx={20} fill="#fffbeb" />
            <text x={800} y={110} textAnchor="middle" fontSize={56} fontWeight={900} fill="#0f172a">
                {beat === 1 ? 'Et gammelt dikt' : 'Fri vers'}
            </text>
            {KLOSSER.map((w, i) => {
                const p = erFri ? fri(i) : gammel(i);
                return (
                    <motion.g
                        key={i}
                        initial={false}
                        animate={{ x: p.x, y: p.y }}
                        transition={{
                            duration: 1.1,
                            delay: (i % 4) * 0.05,
                            ease: [0.4, 0, 0.2, 1],
                        }}
                    >
                        <rect x={0} y={0} width={w} height={30} rx={15} fill="#475569" />
                    </motion.g>
                );
            })}
            {beat === 0 && (
                <Inn key="f0" forsinkelse={0.4}>
                    <Lapp
                        x={1050}
                        y={420}
                        tekst="uten fast rim"
                        fs={38}
                        fyll="#ccfbf1"
                        farge="#134e4a"
                    />
                    <Lapp
                        x={1050}
                        y={520}
                        tekst="uten fast takt"
                        fs={38}
                        fyll="#ccfbf1"
                        farge="#134e4a"
                    />
                </Inn>
            )}
            {beat === 1 && (
                <Inn key="f1" forsinkelse={0.6}>
                    {/* Taktslag over hver linje */}
                    {[0, 1, 2, 3].map((rad) => (
                        <g key={rad}>
                            {[0, 1, 2, 3].map((s) => (
                                <circle
                                    key={s}
                                    cx={370 + s * 115}
                                    cy={284 + rad * 110}
                                    r={8}
                                    fill="#b45309"
                                />
                            ))}
                            <text
                                x={870}
                                y={326 + rad * 110}
                                fontSize={40}
                                fontWeight={900}
                                fill="#b45309"
                            >
                                {rad % 2 ? 'B' : 'A'}
                            </text>
                        </g>
                    ))}
                    <line
                        x1={850}
                        y1={250}
                        x2={850}
                        y2={680}
                        stroke="#b45309"
                        strokeWidth={4}
                        strokeDasharray="10 10"
                    />
                    <Lapp
                        x={1150}
                        y={400}
                        tekst="takt: slag i fast mønster"
                        fs={30}
                        fyll="#fef3c7"
                        farge="#78350f"
                    />
                    <Lapp
                        x={1150}
                        y={480}
                        tekst="rim: linjene slutter"
                        fs={30}
                        fyll="#fef3c7"
                        farge="#78350f"
                    />
                    <Lapp
                        x={1150}
                        y={540}
                        tekst="med ord som låter likt"
                        fs={30}
                        fyll="#fef3c7"
                        farge="#78350f"
                    />
                </Inn>
            )}
            {beat === 2 && (
                <Inn key="f2" forsinkelse={1.0}>
                    <Lapp
                        x={1080}
                        y={760}
                        tekst="Poeten bestemmer hvor linja slutter"
                        fs={34}
                        fyll="#0f766e"
                        farge="#ffffff"
                    />
                </Inn>
            )}
            {beat >= 3 && (
                <Inn key="f3" forsinkelse={0.6}>
                    {FRIE_RADER.map((_, rad) => {
                        const s = radSlutt(rad);
                        return (
                            <g key={rad}>
                                <rect
                                    x={s.x + 22}
                                    y={s.y + 2}
                                    width={8}
                                    height={26}
                                    rx={3}
                                    fill="#0f766e"
                                />
                                <rect
                                    x={s.x + 36}
                                    y={s.y + 2}
                                    width={8}
                                    height={26}
                                    rx={3}
                                    fill="#0f766e"
                                />
                            </g>
                        );
                    })}
                    <Lapp
                        x={1130}
                        y={500}
                        tekst="‖ = pause"
                        fs={40}
                        fyll="#ccfbf1"
                        farge="#134e4a"
                    />
                    <Lapp
                        x={800}
                        y={800}
                        tekst="Linja slutter der poeten vil ha en pause"
                        fs={34}
                        fyll="#0f766e"
                        farge="#ffffff"
                    />
                </Inn>
            )}
        </g>
    );
}

/* ---------------- Assosiasjon ---------------- */

/** Små bilder i en tankekjede (tenkt eksempel). */
function Ikon({ type }: { type: string }) {
    switch (type) {
        case 'hav':
            return (
                <path
                    d="M -50 10 Q -25 -15 0 10 T 50 10"
                    fill="none"
                    stroke="#0369a1"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
            );
        case 'maane':
            return (
                <g>
                    <circle r={44} fill="#eab308" />
                    <circle cx={20} cy={-10} r={38} fill="#ffffff" />
                </g>
            );
        case 'oye':
            return (
                <g>
                    <path
                        d="M -50 0 Q 0 -40 50 0 Q 0 40 -50 0 Z"
                        fill="#ffffff"
                        stroke="#0f172a"
                        strokeWidth={6}
                    />
                    <circle r={16} fill="#0f766e" />
                </g>
            );
        default:
            return <path d="M 0 -40 Q 30 0 0 40 Q -30 0 0 -40 Z" fill="#38bdf8" />;
    }
}

function Assosiasjon({ beat }: { beat: number }) {
    const kjede = [
        { type: 'hav', ord: 'havet', x: 330, y: 330 },
        { type: 'maane', ord: 'månen', x: 640, y: 250 },
        { type: 'oye', ord: 'et øye', x: 950, y: 330 },
        { type: 'tare', ord: 'en tåre', x: 1260, y: 250 },
    ];
    return (
        <g>
            <Lapp
                x={800}
                y={80}
                tekst="Claes Gill: assosiativ logikk"
                fs={46}
                fyll="#0f172a"
                farge="#ffffff"
            />
            {kjede.map((k, i) => {
                const synlig = beat === 0 ? i === 0 : true;
                if (!synlig) return null;
                return (
                    <motion.g
                        key={k.ord}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: beat >= 2 ? 0.55 : 1 }}
                        transition={{ duration: 0.6, delay: beat === 1 ? i * 0.7 : 0 }}
                    >
                        <circle
                            cx={k.x}
                            cy={k.y}
                            r={80}
                            fill="#ffffff"
                            stroke="#0f766e"
                            strokeWidth={6}
                        />
                        <g transform={`translate(${k.x} ${k.y})`}>
                            <Ikon type={k.type} />
                        </g>
                        <text
                            x={k.x}
                            y={k.y + 125}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            {k.ord}
                        </text>
                        {i > 0 && (
                            <path
                                d={`M ${kjede[i - 1].x + 85} ${kjede[i - 1].y - 20} Q ${(kjede[i - 1].x + k.x) / 2} ${Math.min(k.y, kjede[i - 1].y) - 110} ${k.x - 88} ${k.y - 20}`}
                                fill="none"
                                stroke="#0f766e"
                                strokeWidth={6}
                                markerEnd="url(#pilM)"
                            />
                        )}
                    </motion.g>
                );
            })}
            <defs>
                <marker
                    id="pilM"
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
            <text x={800} y={515} textAnchor="middle" fontSize={28} fontWeight={700} fill="#475569">
                Tenkt eksempel, ikke fra et ekte dikt
            </text>
            {beat === 0 && (
                <Lapp
                    x={800}
                    y={600}
                    tekst="Bildene i diktet henger sammen på en egen måte"
                    fs={34}
                    forsinkelse={0.6}
                />
            )}
            {beat === 1 && (
                <Inn key="a1" forsinkelse={2.4}>
                    <Lapp
                        x={800}
                        y={600}
                        tekst="Ett bilde fører til det neste, slik tanker gjør"
                        fs={36}
                        fyll="#0f766e"
                        farge="#ffffff"
                    />
                </Inn>
            )}
            {beat >= 2 && (
                <Inn key="a2" forsinkelse={0.3}>
                    <rect
                        x={430}
                        y={560}
                        width={740}
                        height={150}
                        rx={20}
                        fill="#f1f5f9"
                        stroke="#94a3b8"
                        strokeWidth={4}
                    />
                    <text
                        x={800}
                        y={605}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={800}
                        fill="#475569"
                    >
                        Ikke slik et regnestykke gjør
                    </text>
                    <text
                        x={800}
                        y={680}
                        textAnchor="middle"
                        fontSize={56}
                        fontWeight={900}
                        fill="#334155"
                    >
                        a + b = c
                    </text>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn key="a3" forsinkelse={0.3}>
                    <rect x={160} y={735} width={1280} height={140} rx={22} fill="#0f172a" />
                    <text
                        x={800}
                        y={792}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        1955: ingen vant debatten klart
                    </text>
                    <text
                        x={800}
                        y={845}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={700}
                        fill="#fde68a"
                    >
                        Forskere senere: kritiske til hvordan Øverland og Bjerke brukte makten sin
                    </text>
                </Inn>
            )}
        </g>
    );
}
