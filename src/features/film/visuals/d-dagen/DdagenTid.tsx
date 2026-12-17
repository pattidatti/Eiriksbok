import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { Flate, Teller } from '../shared';

/**
 * Tiden i D-dagen-filmen: værkartet på bordet til James Stagg natt til 4. juni, kalenderen
 * der invasjonen blir utsatt ett døgn, og tidslinja fra 6. juni til Paris 25. august.
 * Filmen handler om timing, så denne visualen viser alltid en dag eller en klokke.
 */

type Modus = 'natt' | 'kalender' | 'sommer';
type LngLat = [number, number];

const LAVTRYKK: LngLat = [-14, 56.5];

export function DdagenTid({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'natt';
    if (modus === 'sommer') return <Sommer beat={beat} />;
    return <Vaer beat={beat} kalender={modus === 'kalender'} />;
}

/* ------------------------------------------------------------------ værkartet */

function Vaer({ beat, kalender }: { beat: number; kalender: boolean }) {
    const { geographies } = useFilmVerden();
    // Kartet ligger som et papirark på bordet. Kalenderen tar nedre del av bildet.
    const ark = kalender ? { x: 330, y: 40, b: 940, h: 500 } : { x: 260, y: 70, b: 1080, h: 640 };
    const proj = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [ark.x + 20, ark.y + 20],
                    [ark.x + ark.b - 20, ark.y + ark.h - 20],
                ],
                rammePunkter([-30, 44], [12, 62]) as never
            ),
        [ark.x, ark.y, ark.b, ark.h]
    );
    const sti = useMemo(() => geoPath(proj), [proj]);

    // Uværet: tette ringer. Oppholdet 6. juni: ringene trekker nordover og glisner.
    const opphold = kalender && (beat === 3 || beat === 4);
    const storm19 = kalender && beat === 5;
    const sterk = (!kalender && beat >= 2) || (kalender && !opphold);
    const senter = opphold ? ([-12, 61] as LngLat) : storm19 ? ([-4, 49.9] as LngLat) : LAVTRYKK;

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#1b2433' }}>
            {/* Lampelyset på bordet */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 55% 60% at 50% 42%, rgba(255,214,150,0.35), rgba(0,0,0,0) 70%)',
                }}
            />
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <clipPath id="ddagen-ark">
                        <rect x={ark.x} y={ark.y} width={ark.b} height={ark.h} rx={6} />
                    </clipPath>
                </defs>
                <rect
                    x={ark.x + 10}
                    y={ark.y + 14}
                    width={ark.b}
                    height={ark.h}
                    rx={6}
                    fill="#000000"
                    opacity={0.35}
                />
                <rect x={ark.x} y={ark.y} width={ark.b} height={ark.h} rx={6} fill="#f3ead2" />
                <g clipPath="url(#ddagen-ark)">
                    <PapirLand geographies={geographies} sti={sti} />
                    <Isobarer proj={proj} senter={senter} sterk={sterk} svak={opphold} />
                    <Vindpiler proj={proj} sterk={sterk} />
                    {kalender && beat >= 1 && <Vaerskip proj={proj} />}
                    {opphold && <Sol proj={proj} />}
                    <Sted proj={proj} ll={[-1.9, 53.4]} tekst="England" />
                    <Sted proj={proj} ll={[0.6, 48.4]} tekst="Frankrike" />
                </g>
            </svg>

            {!kalender && <NattKort beat={beat} />}
            {kalender && <Kalender beat={beat} />}
        </div>
    );
}

const PapirLand = memo(function PapirLand({
    geographies,
    sti,
}: {
    geographies: unknown[];
    sti: ReturnType<typeof geoPath>;
}) {
    return (
        <>
            {geographies.map((g, i) => (
                <path
                    key={i}
                    d={sti(g as never) ?? ''}
                    fill="#e2d6b3"
                    stroke="#8a7a58"
                    strokeWidth={1.6}
                />
            ))}
        </>
    );
});

function Isobarer({
    proj,
    senter,
    sterk,
    svak,
}: {
    proj: GeoProjection;
    senter: LngLat;
    sterk: boolean;
    svak: boolean;
}) {
    const [x, y] = proj(senter) as [number, number];
    const ringer = sterk ? 6 : 4;
    const avstand = sterk ? 34 : 52;
    return (
        <motion.g
            initial={false}
            animate={{ x, y, opacity: svak ? 0.45 : 1 }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
        >
            {Array.from({ length: ringer }, (_, i) => (
                <ellipse
                    key={i}
                    cx={0}
                    cy={0}
                    rx={40 + i * avstand * 1.3}
                    ry={28 + i * avstand}
                    fill="none"
                    stroke="#1d4ed8"
                    strokeWidth={3}
                    opacity={0.75}
                />
            ))}
            <text x={0} y={18} textAnchor="middle" fontSize={54} fontWeight={900} fill="#b91c1c">
                L
            </text>
        </motion.g>
    );
}

/** Vindpiler over Kanalen. De blir lengre og flere når det blåser kraftig. */
function Vindpiler({ proj, sterk }: { proj: GeoProjection; sterk: boolean }) {
    const punkter: LngLat[] = [
        [-6, 49.5],
        [-3, 50.2],
        [0, 50.4],
        [-8, 52],
        [-4, 47.8],
    ];
    const lengde = sterk ? 70 : 34;
    return (
        <g>
            {punkter.map((ll, i) => {
                const [x, y] = proj(ll) as [number, number];
                return (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${-25 + i * 6})`}>
                        <motion.line
                            initial={false}
                            animate={{ x2: lengde }}
                            transition={{ duration: 1 }}
                            x1={-lengde / 2}
                            y1={0}
                            y2={0}
                            stroke="#0f172a"
                            strokeWidth={5}
                            strokeLinecap="round"
                        />
                        <motion.path
                            initial={false}
                            animate={{ x: lengde }}
                            transition={{ duration: 1 }}
                            d="M -14 -10 L 2 0 L -14 10"
                            fill="none"
                            stroke="#0f172a"
                            strokeWidth={5}
                            strokeLinecap="round"
                        />
                    </g>
                );
            })}
        </g>
    );
}

/** Åtte værskip ute i Atlanterhavet, på rad så de kan telles. */
function Vaerskip({ proj }: { proj: GeoProjection }) {
    const skip: LngLat[] = [
        [-27, 47],
        [-27, 51],
        [-27, 55],
        [-27, 59],
        [-21, 46],
        [-21, 50],
        [-21, 54],
        [-21, 58],
    ];
    return (
        <g>
            {skip.map((ll, i) => {
                const [x, y] = proj(ll) as [number, number];
                return (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0, scale: 0.3 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                            delay: 0.3 + i * 0.25,
                            type: 'spring',
                            stiffness: 220,
                            damping: 14,
                        }}
                        style={{ transformOrigin: `${x}px ${y}px` }}
                    >
                        <path
                            d={`M ${x - 22} ${y - 4} L ${x + 22} ${y - 4} L ${x + 15} ${y + 10} L ${x - 15} ${y + 10} Z`}
                            fill="#0f766e"
                            stroke="#ffffff"
                            strokeWidth={3}
                        />
                        <rect x={x - 6} y={y - 16} width={12} height={12} fill="#0f766e" />
                        <text
                            x={x}
                            y={y + 38}
                            textAnchor="middle"
                            fontSize={24}
                            fontWeight={800}
                            fill="#0f766e"
                        >
                            {i + 1}
                        </text>
                    </motion.g>
                );
            })}
        </g>
    );
}

function Sol({ proj }: { proj: GeoProjection }) {
    const [x, y] = proj([-1, 49.6]) as [number, number];
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            {Array.from({ length: 8 }, (_, i) => (
                <line
                    key={i}
                    x1={x + Math.cos((i * Math.PI) / 4) * 40}
                    y1={y + Math.sin((i * Math.PI) / 4) * 40}
                    x2={x + Math.cos((i * Math.PI) / 4) * 58}
                    y2={y + Math.sin((i * Math.PI) / 4) * 58}
                    stroke="#d97706"
                    strokeWidth={7}
                    strokeLinecap="round"
                />
            ))}
            <circle cx={x} cy={y} r={30} fill="#fbbf24" stroke="#d97706" strokeWidth={4} />
        </motion.g>
    );
}

function Sted({ proj, ll, tekst }: { proj: GeoProjection; ll: LngLat; tekst: string }) {
    const [x, y] = proj(ll) as [number, number];
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={30}
            fontWeight={800}
            fill="#5b4a2c"
            stroke="#f3ead2"
            strokeWidth={6}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

const NATT_LAPP = [
    '4. juni 1944, England',
    'James Stagg: meteorolog',
    'Kraftig vind',
    'Båtene, eller vente?',
    'Et feil svar kan koste tusenvis av liv',
];

function NattKort({ beat }: { beat: number }) {
    return (
        <Flate>
            <AnimatePresence mode="wait">
                <motion.div
                    key={beat}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: 14 }}
                >
                    <div className="px-6 py-2 rounded-2xl bg-white text-slate-900 font-black text-3xl shadow-xl">
                        {NATT_LAPP[Math.min(beat, NATT_LAPP.length - 1)]}
                    </div>
                </motion.div>
            </AnimatePresence>
            {beat === 1 && (
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="absolute rounded-2xl bg-slate-900 px-5 py-3 text-white shadow-xl"
                    style={{ left: 24, bottom: 40, width: 250 }}
                >
                    <div className="text-2xl font-black">James Stagg</div>
                    <div className="text-lg font-semibold" style={{ color: '#cbd5e1' }}>
                        forutsier været for invasjonen
                    </div>
                </motion.div>
            )}
            {beat === 2 && (
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="absolute rounded-2xl bg-white px-5 py-3 text-slate-900 shadow-xl border-l-[10px]"
                    style={{ right: 24, bottom: 40, width: 240, borderColor: '#1d4ed8' }}
                >
                    <div className="text-2xl font-black">Eisenhower</div>
                    <div className="text-lg font-semibold" style={{ color: '#475569' }}>
                        venter på svaret
                    </div>
                </motion.div>
            )}
            {beat === 3 && (
                <div className="absolute" style={{ right: 24, bottom: 40 }}>
                    <Teller verdi={150000} etikett="soldater venter" prefiks="over " />
                </div>
            )}
            {beat >= 4 && (
                <div
                    className="absolute left-0 right-0 flex justify-center gap-10"
                    style={{ bottom: 40 }}
                >
                    {['GÅ?', 'VENTE?'].map((t, i) => (
                        <motion.div
                            key={t}
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: [1, 1.06, 1] }}
                            transition={{
                                delay: i * 0.4,
                                scale: { repeat: Infinity, duration: 1.6 },
                            }}
                            className="rounded-2xl px-8 py-3 text-4xl font-black text-white shadow-xl"
                            style={{ background: i === 0 ? '#15803d' : '#b91c1c' }}
                        >
                            {t}
                        </motion.div>
                    ))}
                </div>
            )}
        </Flate>
    );
}

/* ------------------------------------------------------------------ kalenderen */

interface Dag {
    dato: string;
    beatFra: number;
}
const DAGER: Dag[] = [
    { dato: '4. juni', beatFra: 0 },
    { dato: '5. juni', beatFra: 0 },
    { dato: '6. juni', beatFra: 0 },
    { dato: '7. juni', beatFra: 0 },
    { dato: '19. juni', beatFra: 5 },
];

function dagStatus(beat: number, dato: string): { tekst: string; farge: string } | null {
    if (dato === '5. juni') {
        if (beat <= 1) return { tekst: 'Planlagt', farge: '#1d4ed8' };
        return { tekst: '✕ Utsatt', farge: '#b91c1c' };
    }
    if (dato === '4. juni' && beat === 2) return { tekst: 'Eisenhower utsetter', farge: '#334155' };
    if (dato === '6. juni' && beat >= 3) return { tekst: 'Opphold: GÅ', farge: '#15803d' };
    if (dato === '19. juni') return { tekst: 'Kraftig storm', farge: '#b91c1c' };
    return null;
}

function Kalender({ beat }: { beat: number }) {
    return (
        <Flate>
            <div
                className="absolute left-0 right-0 flex justify-center gap-3"
                style={{ bottom: 24 }}
            >
                {DAGER.filter((d) => beat >= d.beatFra).map((d) => {
                    const status = dagStatus(beat, d.dato);
                    return (
                        <motion.div
                            key={d.dato}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="relative rounded-xl bg-white shadow-xl overflow-hidden"
                            style={{ width: d.dato === '19. juni' ? 190 : 150 }}
                        >
                            <div
                                className="text-center text-lg font-black text-white py-1"
                                style={{
                                    background: d.dato === '19. juni' ? '#7f1d1d' : '#334155',
                                }}
                            >
                                1944
                            </div>
                            <div className="text-center text-3xl font-black text-slate-900 pt-1">
                                {d.dato}
                            </div>
                            <div className="h-12 flex items-center justify-center px-1">
                                {status && (
                                    <motion.span
                                        key={status.tekst}
                                        initial={{ opacity: 0, scale: 0.7 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="rounded-lg px-2 py-1 text-base font-black text-white text-center leading-tight"
                                        style={{ background: status.farge }}
                                    >
                                        {status.tekst}
                                    </motion.span>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
            {/* Månen og tidevannet passet bare 5. til 7. juni */}
            {beat === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="absolute rounded-xl bg-white px-4 py-2 text-xl font-black text-slate-900 shadow-xl"
                    style={{ left: 10, top: 20, width: 190 }}
                >
                    Været blir verre og verre
                </motion.div>
            )}
            {beat === 1 && (
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="absolute rounded-2xl bg-white px-4 py-3 shadow-xl border-l-[10px]"
                    style={{ left: 10, top: 20, width: 190, borderColor: '#0f766e' }}
                >
                    <div className="text-2xl font-black text-slate-900">8 værskip</div>
                    <div className="text-lg font-semibold" style={{ color: '#475569' }}>
                        følger med på været i Atlanterhavet
                    </div>
                </motion.div>
            )}
            {beat === 4 && (
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="absolute rounded-2xl bg-white px-4 py-3 shadow-xl border-l-[10px]"
                    style={{ left: 10, top: 20, width: 190, borderColor: '#b91c1c' }}
                >
                    <div className="text-2xl font-black text-slate-900">Sverre Petterssen</div>
                    <div className="text-lg font-semibold" style={{ color: '#475569' }}>
                        Nordmann. Bruker Bergensskolen, en norsk måte å forutsi været på
                    </div>
                </motion.div>
            )}
            {beat === 5 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute rounded-xl bg-white px-4 py-2 text-2xl font-black shadow-xl"
                    style={{ left: 10, top: 20, width: 190, color: '#15803d' }}
                >
                    Valget var riktig
                </motion.div>
            )}
        </Flate>
    );
}

/* ------------------------------------------------------------------ sommeren */

interface Punkt {
    dag: number;
    dato: string;
    tekst: string;
    beat: number;
    rad: number;
}
// Dager etter 6. juni. 19. juni = 13, 27. juni = 21, 9. juli = 33, 19. august = 74, 25. august = 80.
// «August» (Falaise) har ingen dato i artikkelen og står bare et stykke ut i måneden.
const PUNKTER: Punkt[] = [
    { dag: 0, dato: '6. juni', tekst: 'D-dagen', beat: 0, rad: 0 },
    { dag: 6, dato: 'Seks dager senere', tekst: 'Brohode', beat: 1, rad: 0 },
    { dag: 13, dato: '19. juni', tekst: 'Storm', beat: 2, rad: 0 },
    { dag: 21, dato: '27. juni', tekst: 'Cherbourg', beat: 3, rad: 2 },
    { dag: 33, dato: '9. juli', tekst: 'Caen', beat: 3, rad: 0 },
    { dag: 60, dato: 'August', tekst: 'Falaise', beat: 4, rad: 0 },
    { dag: 74, dato: '19. august', tekst: 'Slutt', beat: 4, rad: 0 },
    { dag: 80, dato: '25. august', tekst: 'Paris fri', beat: 5, rad: 2 },
];
const X0 = 90;
const X1 = 1510;
const AKSE_Y = 680;
const xFor = (dag: number) => X0 + ((X1 - X0) * dag) / 80;

function Sommer({ beat }: { beat: number }) {
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f1f5f9' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Slaget om Normandie som et spenn over tidslinja */}
                {beat >= 4 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <rect
                            x={xFor(0)}
                            y={AKSE_Y - 16}
                            width={xFor(74) - xFor(0)}
                            height={32}
                            rx={16}
                            fill="#fde68a"
                        />
                    </motion.g>
                )}
                <line
                    x1={X0}
                    y1={AKSE_Y}
                    x2={X1}
                    y2={AKSE_Y}
                    stroke="#334155"
                    strokeWidth={6}
                    strokeLinecap="round"
                />
                {PUNKTER.filter((p) => p.beat <= beat).map((p, i) => {
                    const x = xFor(p.dag);
                    const naa = p.beat === beat;
                    const hoyre = p.dag >= 60;
                    if (!naa) {
                        // Eldre punkter: en prikk og et kort navn under aksen, i to rader.
                        const yUnder = AKSE_Y + 50 + (i % 2) * 38;
                        return (
                            <g key={p.dato} opacity={0.6}>
                                <circle
                                    cx={x}
                                    cy={AKSE_Y}
                                    r={10}
                                    fill="#64748b"
                                    stroke="#ffffff"
                                    strokeWidth={3}
                                />
                                <text
                                    x={x}
                                    y={yUnder}
                                    textAnchor={hoyre ? 'end' : 'middle'}
                                    fontSize={26}
                                    fontWeight={800}
                                    fill="#334155"
                                >
                                    {p.tekst}
                                </text>
                            </g>
                        );
                    }
                    const yTekst = AKSE_Y - 70 - p.rad * 40;
                    return (
                        <motion.g
                            key={p.dato}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6 }}
                        >
                            <line
                                x1={x}
                                y1={AKSE_Y}
                                x2={x}
                                y2={yTekst + 12}
                                stroke="#1d4ed8"
                                strokeWidth={4}
                            />
                            <circle
                                cx={x}
                                cy={AKSE_Y}
                                r={15}
                                fill="#1d4ed8"
                                stroke="#ffffff"
                                strokeWidth={4}
                            />
                            <text
                                x={x}
                                y={yTekst - 34}
                                textAnchor={hoyre ? 'end' : 'start'}
                                dx={hoyre ? -10 : 10}
                                fontSize={28}
                                fontWeight={700}
                                fill="#475569"
                            >
                                {p.dato}
                            </text>
                            <text
                                x={x}
                                y={yTekst + 4}
                                textAnchor={hoyre ? 'end' : 'start'}
                                dx={hoyre ? -10 : 10}
                                fontSize={40}
                                fontWeight={900}
                                fill="#0f172a"
                            >
                                {p.tekst}
                            </text>
                        </motion.g>
                    );
                })}
                {beat >= 4 && (
                    <text
                        x={xFor(37)}
                        y={AKSE_Y + 150}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill="#92400e"
                    >
                        Slaget om Normandie
                    </text>
                )}
            </svg>

            <Flate>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={beat}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute left-0 right-0 flex justify-center gap-4"
                        style={{ top: 26 }}
                    >
                        <SommerTopp beat={beat} />
                    </motion.div>
                </AnimatePresence>
            </Flate>
        </div>
    );
}

function SommerTopp({ beat }: { beat: number }) {
    if (beat === 0)
        return (
            <>
                <Teller verdi={132500} etikett="soldater i land ved solnedgang" prefiks="" />
                <Teller verdi={2000} etikett="stridsvogner" forsinkelse={0.6} />
            </>
        );
    if (beat === 1)
        return (
            <div className="flex items-center gap-5">
                <Teller verdi={300000} etikett="soldater seks dager senere" />
                <Brohode />
            </div>
        );
    if (beat === 2)
        return (
            <div className="flex items-center gap-5">
                <Havn skadet={false} />
                <Havn skadet />
                <div className="rounded-2xl bg-white px-5 py-3 shadow-xl" style={{ width: 300 }}>
                    <div className="text-2xl font-black text-slate-900">To kunstige havner</div>
                    <div className="text-lg font-semibold" style={{ color: '#b91c1c' }}>
                        Stormen 19. juni skader dem hardt
                    </div>
                </div>
            </div>
        );
    if (beat === 3)
        return (
            <>
                <Byskilt by="Cherbourg" dato="tatt 27. juni" />
                <Byskilt by="Caen" dato="tatt 9. juli" />
            </>
        );
    if (beat === 4)
        return (
            <div
                className="rounded-2xl bg-white px-6 py-3 shadow-xl text-center"
                style={{ width: 520 }}
            >
                <div className="text-3xl font-black text-slate-900">Falaise, august</div>
                <div className="text-xl font-semibold" style={{ color: '#475569' }}>
                    Store tyske styrker fanget i en lomme
                </div>
            </div>
        );
    return (
        <div className="flex items-center gap-4">
            <img
                src="/images/andre-verdenskrig/d-dagen-03.webp"
                alt=""
                className="rounded-2xl shadow-xl object-cover"
                style={{ width: 400, height: 225 }}
            />
            <div className="rounded-2xl bg-white px-5 py-3 shadow-xl" style={{ width: 260 }}>
                <div className="text-3xl font-black text-slate-900">Paris frigjort</div>
                <div className="text-xl font-semibold" style={{ color: '#475569' }}>
                    25. august 1944
                </div>
            </div>
        </div>
    );
}

/** Brohodet: et lite område på fiendens side av kysten. */
function Brohode() {
    return (
        <div className="rounded-2xl bg-white p-2 shadow-xl">
            <svg viewBox="0 0 300 170" style={{ width: 300, height: 170 }}>
                <rect x={0} y={110} width={300} height={60} fill="#93c5fd" />
                <rect x={0} y={0} width={300} height={110} fill="#e7dfc6" />
                <motion.path
                    d="M 40 110 Q 150 10 260 110 Z"
                    fill="#2563eb"
                    opacity={0.75}
                    initial={{ scale: 0.3 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.4 }}
                    style={{ transformOrigin: '150px 110px' }}
                />
                <text
                    x={150}
                    y={90}
                    textAnchor="middle"
                    fontSize={26}
                    fontWeight={900}
                    fill="#ffffff"
                >
                    Brohode
                </text>
                <text
                    x={150}
                    y={150}
                    textAnchor="middle"
                    fontSize={20}
                    fontWeight={800}
                    fill="#1e3a8a"
                >
                    Kanalen
                </text>
                <text
                    x={150}
                    y={28}
                    textAnchor="middle"
                    fontSize={20}
                    fontWeight={800}
                    fill="#57534e"
                >
                    Fiendens side
                </text>
            </svg>
        </div>
    );
}

function Havn({ skadet }: { skadet: boolean }) {
    return (
        <div className="rounded-2xl bg-white p-2 shadow-xl">
            <svg viewBox="0 0 160 120" style={{ width: 160, height: 120 }}>
                <rect x={0} y={0} width={160} height={120} fill="#93c5fd" />
                <rect x={10} y={20} width={140} height={14} fill="#64748b" />
                <rect x={70} y={34} width={18} height={70} fill="#64748b" />
                {skadet && (
                    <motion.path
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        d="M 40 14 L 52 40 L 44 46 L 58 60 M 110 14 L 100 38 L 112 44"
                        stroke="#b91c1c"
                        strokeWidth={6}
                        fill="none"
                        strokeLinecap="round"
                    />
                )}
            </svg>
        </div>
    );
}

function Byskilt({ by, dato }: { by: string; dato: string }) {
    return (
        <div
            className="rounded-2xl bg-white px-6 py-3 shadow-xl text-center border-t-[10px]"
            style={{ borderColor: '#1d4ed8', width: 280 }}
        >
            <div className="text-3xl font-black text-slate-900">{by}</div>
            <div className="text-xl font-semibold" style={{ color: '#475569' }}>
                {dato}
            </div>
        </div>
    );
}
