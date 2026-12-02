import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    BookOpen,
    Check,
    FileText,
    Hammer,
    Home,
    Landmark,
    Lock,
    Minus,
    PartyPopper,
    Scale,
    Ship,
    Unlock,
    Users,
} from 'lucide-react';
import { Flate } from '../shared';
import type { VisualProps } from '../../types';

/**
 * Kravene og lovene i urfolk-filmen, tegnet på en flate på 1000x562.
 *
 * «ilo»: ILO-konvensjon 169 som et dokument, og de to kravene som to låser som åpnes.
 * «minoritet»: nasjonale minoriteter og urfolk side om side, med kjennetegnene som rader.
 * «lover»: tidslinja 1989, 2007 og 2023, med FN-erklæringen, Grunnloven og Sametinget.
 */

type Modus = 'ilo' | 'minoritet' | 'lover';

const ORANSJE = '#c2410c';
const BLA = '#1d4ed8';
const GRONN = '#0f766e';
const LILLA = '#7c3aed';

const TITLER: Record<Modus, string[]> = {
    ilo: [
        'Hva er et urfolk?',
        'Den mest brukte definisjonen',
        'To krav må være på plass',
        'Krav 1: der før',
        'Å kolonisere',
        'Krav 2: egen kultur',
    ],
    minoritet: [
        'Fem nasjonale minoriteter i Norge',
        'Hva avgjør?',
        'Status fra 1998',
        'Forskjellen',
        'Sametinget ønsket ikke minoritetsstatus',
        'Rettighetene',
    ],
    lover: [
        'FN, 2007',
        'Erklæring eller konvensjon?',
        'Grunnloven, paragraf 108',
        '2023: ny ordlyd',
        'Sametinget, 1989',
    ],
};

export function UrfolkKriterier({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'ilo';
    const titler = TITLER[modus];
    const tittel = titler[Math.min(beat, titler.length - 1)];
    return (
        <Flate bakgrunn="#f4efe6">
            <div className="absolute top-[22px] inset-x-0 flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tittel}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2 rounded-2xl bg-slate-900 text-white font-display font-bold shadow-xl"
                        style={{ fontSize: 28 }}
                    >
                        {tittel}
                    </motion.div>
                </AnimatePresence>
            </div>
            {modus === 'ilo' && <Ilo beat={beat} />}
            {modus === 'minoritet' && <Minoritet beat={beat} />}
            {modus === 'lover' && <Lover beat={beat} />}
        </Flate>
    );
}

/** Et element som glir inn. */
function Inn({
    children,
    forsinkelse = 0,
    fra = 16,
}: {
    children: ReactNode;
    forsinkelse?: number;
    fra?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: fra }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, type: 'spring', stiffness: 180, damping: 20 }}
        >
            {children}
        </motion.div>
    );
}

/* ---------------------------------- ILO ---------------------------------- */

function Ilo({ beat }: { beat: number }) {
    if (beat === 0) {
        const forslag = [
            { x: 50, y: 105, r: -6 },
            { x: 690, y: 100, r: 5 },
            { x: 40, y: 390, r: 4 },
            { x: 700, y: 400, r: -5 },
        ];
        return (
            <>
                {forslag.map((f, i) => (
                    <motion.div
                        key={i}
                        className="absolute flex items-center justify-center rounded-2xl border-4 border-dashed border-slate-400 bg-white/70 text-slate-400 font-black"
                        style={{ left: f.x, top: f.y, width: 250, height: 120, fontSize: 64 }}
                        initial={{ opacity: 0, rotate: 0 }}
                        animate={{ opacity: 1, rotate: f.r }}
                        transition={{ delay: i * 0.35 }}
                    >
                        ?
                    </motion.div>
                ))}
                <div className="absolute inset-x-0 flex justify-center" style={{ top: 250 }}>
                    <Inn forsinkelse={1.2}>
                        <div
                            className="px-6 py-4 rounded-2xl bg-white shadow-xl font-bold text-slate-900 text-center"
                            style={{ fontSize: 26, width: 360 }}
                        >
                            Ingen definisjon som alle land er enige om
                        </div>
                    </Inn>
                </div>
            </>
        );
    }

    return (
        <>
            {/* Venstre: dokumentet, eller koloniseringen på beat 4 */}
            <div className="absolute" style={{ left: 50, top: 100, width: 360, height: 430 }}>
                <AnimatePresence mode="wait">
                    {beat === 4 ? (
                        <motion.div
                            key="koloni"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0"
                        >
                            <Kolonisering />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="dok"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0"
                        >
                            <Dokument visIlo={beat >= 2} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Høyre: de to kravene */}
            {beat >= 2 && (
                <div
                    className="absolute flex flex-col gap-5"
                    style={{ left: 430, top: 105, width: 545 }}
                >
                    <Krav
                        nr={1}
                        apen={beat >= 3}
                        aktiv={beat === 3 || beat === 4}
                        farge={ORANSJE}
                        tittel="Var der før"
                        tekst="Stammer fra dem som bodde der da området ble erobret eller kolonisert, eller da dagens grenser ble trukket"
                    />
                    <Krav
                        nr={2}
                        apen={beat >= 5}
                        aktiv={beat === 5}
                        farge={GRONN}
                        tittel="Har noe av sin egen kultur"
                        tekst={beat >= 5 ? undefined : 'Har beholdt noe av sine egne ordninger'}
                        chips={
                            beat >= 5
                                ? [
                                      { ikon: <Home size={22} />, tekst: 'lever' },
                                      { ikon: <Hammer size={22} />, tekst: 'jobber' },
                                      { ikon: <Scale size={22} />, tekst: 'bestemmer' },
                                      { ikon: <PartyPopper size={22} />, tekst: 'feirer' },
                                  ]
                                : undefined
                        }
                    />
                </div>
            )}
            {beat === 1 && (
                <div className="absolute" style={{ left: 470, top: 190, width: 460 }}>
                    <Inn forsinkelse={0.6}>
                        <div
                            className="px-6 py-5 rounded-2xl bg-white shadow-xl border-l-[10px] text-slate-900"
                            style={{ borderColor: BLA }}
                        >
                            <div className="font-black" style={{ fontSize: 30 }}>
                                Konvensjon
                            </div>
                            <div className="font-semibold mt-1" style={{ fontSize: 24 }}>
                                En avtale mellom land som de lover å følge
                            </div>
                        </div>
                    </Inn>
                </div>
            )}
        </>
    );
}

function Dokument({ visIlo }: { visIlo: boolean }) {
    return (
        <div className="absolute inset-0 rounded-xl bg-white shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-3" style={{ color: BLA }}>
                <FileText size={40} />
                <div className="font-black leading-tight" style={{ fontSize: 28 }}>
                    ILO-konvensjon 169
                </div>
            </div>
            <div className="mt-5 flex flex-col gap-3">
                {[92, 80, 88, 70, 84, 60].map((b, i) => (
                    <div
                        key={i}
                        className="rounded-full bg-slate-200"
                        style={{ height: 10, width: `${b}%` }}
                    />
                ))}
            </div>
            <div className="absolute inset-x-6 flex gap-2" style={{ bottom: 22 }}>
                {[0, 1, 2].map((i) => (
                    <div key={i} className="flex-1 border-t-2 border-slate-400 pt-1">
                        <div className="rounded-full bg-slate-100" style={{ height: 8 }} />
                    </div>
                ))}
            </div>
            {visIlo && (
                <div className="absolute inset-x-5" style={{ top: 230 }}>
                    <Inn>
                        <div
                            className="px-4 py-3 rounded-xl text-white font-bold leading-snug"
                            style={{ background: BLA, fontSize: 22 }}
                        >
                            ILO: FNs organisasjon for arbeidsliv
                        </div>
                    </Inn>
                </div>
            )}
        </div>
    );
}

function Kolonisering() {
    return (
        <div className="absolute inset-0 rounded-xl bg-[#dbeafe] shadow-2xl overflow-hidden">
            <svg viewBox="0 0 360 430" className="absolute inset-0 w-full h-full">
                <rect x={10} y={20} width={120} height={70} rx={14} fill="#94a3b8" />
                <text x={70} y={64} textAnchor="middle" fontSize={22} fontWeight={800} fill="#fff">
                    Et land
                </text>
                <motion.path
                    d="M 90 95 C 140 190, 230 200, 250 255"
                    fill="none"
                    stroke={ORANSJE}
                    strokeWidth={7}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6 }}
                />
                <ellipse
                    cx={250}
                    cy={310}
                    rx={95}
                    ry={48}
                    fill="#bbf7d0"
                    stroke="#15803d"
                    strokeWidth={4}
                />
                {[205, 235, 265, 295].map((x) => (
                    <g key={x}>
                        <circle cx={x} cy={300} r={8} fill="#334155" />
                        <rect x={x - 7} y={308} width={14} height={18} rx={5} fill="#334155" />
                    </g>
                ))}
            </svg>
            <div className="absolute" style={{ left: 190, top: 120, color: ORANSJE }}>
                <Ship size={44} />
            </div>
            <div
                className="absolute inset-x-3 px-3 py-2 rounded-xl bg-white text-slate-900 font-bold leading-snug"
                style={{ bottom: 12, fontSize: 19 }}
            >
                Tar over et område langt unna og styrer det, ofte mot viljen til dem som bor der
            </div>
        </div>
    );
}

function Krav({
    nr,
    apen,
    aktiv,
    farge,
    tittel,
    tekst,
    chips,
}: {
    nr: number;
    apen: boolean;
    aktiv: boolean;
    farge: string;
    tittel: string;
    tekst?: string;
    chips?: { ikon: ReactNode; tekst: string }[];
}) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0, scale: aktiv ? 1.02 : 1 }}
            transition={{ delay: nr * 0.3 }}
            className="rounded-2xl shadow-xl border-l-[12px] px-5 py-4"
            style={{
                borderColor: apen ? farge : '#94a3b8',
                background: apen ? '#ffffff' : '#e2e8f0',
                minHeight: 180,
            }}
        >
            <div className="flex items-center gap-3">
                <div
                    className="flex items-center justify-center rounded-full text-white"
                    style={{ width: 48, height: 48, background: apen ? farge : '#94a3b8' }}
                >
                    {apen ? <Unlock size={26} /> : <Lock size={26} />}
                </div>
                <div className="font-black text-slate-900" style={{ fontSize: 28 }}>
                    {nr}. {apen ? tittel : '...'}
                </div>
            </div>
            {apen && tekst && (
                <div
                    className="mt-2 font-semibold text-slate-700 leading-snug"
                    style={{ fontSize: 21 }}
                >
                    {tekst}
                </div>
            )}
            {apen && chips && (
                <>
                    <div className="mt-2 font-semibold text-slate-700" style={{ fontSize: 21 }}>
                        Har beholdt noe av sine egne ordninger:
                    </div>
                    <div className="mt-2 flex gap-2">
                        {chips.map((c, i) => (
                            <motion.div
                                key={c.tekst}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 + i * 0.35 }}
                                className="flex items-center gap-1 px-2 py-1 rounded-full text-white font-bold"
                                style={{ background: farge, fontSize: 19 }}
                            >
                                {c.ikon}
                                <span>{c.tekst}</span>
                            </motion.div>
                        ))}
                    </div>
                </>
            )}
        </motion.div>
    );
}

/* ------------------------------- Minoritet ------------------------------- */

const MINORITETER = ['Jøder', 'Kvener', 'Skogfinner', 'Rom', 'Romanifolket (tatere)'];

function Minoritet({ beat }: { beat: number }) {
    const radTopp = 300;
    const rader: {
        tekst: string;
        fra: number;
        min: 'ja' | 'nei' | null;
        ur: 'ja' | 'nei' | null;
    }[] = [
        {
            tekst: 'Lang historisk tilknytning til Norge',
            fra: 1,
            min: 'ja',
            ur: beat >= 3 ? 'ja' : null,
        },
        { tekst: 'Der før staten og grensene kom', fra: 3, min: 'nei', ur: 'ja' },
        {
            tekst: 'Lik behandling, hjelp med språk, tro og kultur',
            fra: 5,
            min: 'ja',
            ur: null,
        },
    ];
    return (
        <>
            {/* Kolonneoverskrifter */}
            <div
                className="absolute rounded-2xl bg-white shadow-xl px-4 py-3"
                style={{ left: 370, top: 82, width: 340, borderTop: `10px solid ${LILLA}` }}
            >
                <div className="font-black" style={{ fontSize: 24, color: LILLA }}>
                    Nasjonale minoriteter
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                    {MINORITETER.map((m, i) => (
                        <motion.span
                            key={m}
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: beat === 0 ? 0.3 + i * 0.45 : 0 }}
                            className="px-2 py-0.5 rounded-full font-bold text-slate-900 bg-violet-100"
                            style={{ fontSize: 18 }}
                        >
                            {m}
                        </motion.span>
                    ))}
                </div>
                {beat === 2 && (
                    <Inn>
                        <div
                            className="mt-2 px-3 py-1 rounded-lg text-white font-bold"
                            style={{ background: LILLA, fontSize: 18 }}
                        >
                            Status fra 1998, avtale i Europarådet
                        </div>
                    </Inn>
                )}
            </div>
            <div
                className="absolute rounded-2xl bg-white shadow-xl px-4 py-3"
                style={{ left: 730, top: 82, width: 240, borderTop: `10px solid ${ORANSJE}` }}
            >
                <div className="font-black" style={{ fontSize: 24, color: ORANSJE }}>
                    Urfolk
                </div>
                <div className="mt-1">
                    <span
                        className="px-2 py-0.5 rounded-full font-bold text-slate-900 bg-orange-100"
                        style={{ fontSize: 18 }}
                    >
                        Samene
                    </span>
                </div>
            </div>

            {/* Radene */}
            {rader.map((r, i) =>
                beat >= r.fra ? (
                    <motion.div
                        key={r.tekst}
                        className="absolute flex items-center"
                        style={{ left: 30, top: radTopp + i * 82, width: 940, height: 70 }}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div
                            className="rounded-xl bg-white/90 px-3 h-full flex items-center font-bold text-slate-900 leading-tight"
                            style={{ width: 320, fontSize: 20 }}
                        >
                            {r.tekst}
                        </div>
                        <div className="flex justify-center" style={{ marginLeft: 20, width: 340 }}>
                            <Merke svar={r.min} />
                        </div>
                        <div className="flex justify-center" style={{ marginLeft: 20, width: 240 }}>
                            <Merke svar={r.ur} />
                        </div>
                    </motion.div>
                ) : null
            )}

            {beat >= 5 && (
                <div className="absolute" style={{ left: 735, top: 461, width: 235 }}>
                    <Inn forsinkelse={1.2}>
                        <div
                            className="px-3 py-1 rounded-xl bg-white shadow-xl border-l-[8px] font-bold text-slate-900 leading-tight"
                            style={{ borderColor: ORANSJE, fontSize: 17 }}
                        >
                            Det samme, og i tillegg: land og å bli hørt
                        </div>
                    </Inn>
                </div>
            )}
            {beat === 4 && (
                <div className="absolute" style={{ left: 300, top: 472, width: 670 }}>
                    <Inn>
                        <div
                            className="px-5 py-3 rounded-2xl bg-white shadow-xl border-l-[10px] font-bold text-slate-900 flex items-center gap-3"
                            style={{ borderColor: ORANSJE, fontSize: 21 }}
                        >
                            <Landmark size={34} color={ORANSJE} />
                            <span>
                                Sametinget ønsket ikke minoritetsstatus: samene hadde allerede
                                status som urfolk
                            </span>
                        </div>
                    </Inn>
                </div>
            )}
        </>
    );
}

function Merke({ svar }: { svar: 'ja' | 'nei' | null }) {
    if (!svar) return null;
    const ja = svar === 'ja';
    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 260, damping: 16 }}
            className="flex items-center justify-center rounded-full text-white"
            style={{ width: 56, height: 56, background: ja ? GRONN : '#94a3b8' }}
        >
            {ja ? <Check size={34} strokeWidth={3} /> : <Minus size={34} strokeWidth={3} />}
        </motion.div>
    );
}

/* --------------------------------- Lover --------------------------------- */

const AAR = [
    { aar: '1989', x: 140, fra: 4 },
    { aar: '2007', x: 540, fra: 0 },
    { aar: '2023', x: 860, fra: 3 },
];

function Lover({ beat }: { beat: number }) {
    const aktivtAar = beat === 4 ? '1989' : beat === 3 ? '2023' : beat <= 1 ? '2007' : null;
    return (
        <>
            {/* Tidslinja */}
            <div
                className="absolute rounded-full bg-slate-300"
                style={{ left: 60, right: 60, top: 482, height: 8 }}
            />
            {AAR.map((a) => {
                const tent = beat !== 2 && (beat >= a.fra || a.aar === '2007');
                const aktiv = aktivtAar === a.aar;
                return (
                    <div
                        key={a.aar}
                        className="absolute flex flex-col items-center"
                        style={{ left: a.x - 50, top: 466, width: 100 }}
                    >
                        <motion.div
                            animate={{
                                background: tent ? (aktiv ? ORANSJE : '#475569') : '#cbd5e1',
                                scale: aktiv ? 1.25 : 1,
                            }}
                            className="rounded-full border-4 border-white"
                            style={{ width: 40, height: 40 }}
                        />
                        <div
                            className="font-black"
                            style={{ fontSize: 26, color: tent ? '#0f172a' : '#94a3b8' }}
                        >
                            {a.aar}
                        </div>
                    </div>
                );
            })}

            <AnimatePresence mode="wait">
                <motion.div
                    key={beat}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute"
                    style={{ left: 60, right: 60, top: 92, height: 350 }}
                >
                    {beat === 0 && (
                        <div className="absolute" style={{ left: 250, top: 70, width: 460 }}>
                            <Ark
                                ikon={<Users size={40} />}
                                farge={BLA}
                                tittel="FNs generalforsamling"
                                tekst="Erklæring om urfolks rettigheter"
                            />
                        </div>
                    )}
                    {beat === 1 && (
                        <div className="absolute inset-0 flex gap-8 justify-center items-start pt-6">
                            <div style={{ width: 380 }}>
                                <Ark
                                    ikon={<Lock size={40} />}
                                    farge={GRONN}
                                    tittel="Konvensjon"
                                    tekst="Bindende avtale (ILO 169)"
                                />
                            </div>
                            <div style={{ width: 380 }}>
                                <Ark
                                    ikon={<FileText size={40} />}
                                    farge={BLA}
                                    tittel="Erklæring"
                                    tekst="Ikke bindende på samme måte, men viser hvordan land skal forstå rettighetene"
                                    stiplet
                                />
                            </div>
                        </div>
                    )}
                    {beat === 2 && (
                        <div className="absolute inset-0 flex justify-center pt-4">
                            <div style={{ width: 640 }}>
                                <Ark
                                    ikon={<BookOpen size={40} />}
                                    farge={ORANSJE}
                                    tittel="Grunnloven § 108"
                                    tekst="Staten skal legge forholdene til rette for at samene kan sikre og utvikle:"
                                />
                                <div className="mt-4 flex gap-3 justify-center">
                                    {['språket', 'kulturen', 'samfunnslivet'].map((t, i) => (
                                        <motion.div
                                            key={t}
                                            initial={{ opacity: 0, scale: 0.6 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 0.6 + i * 0.4 }}
                                            className="px-5 py-2 rounded-full text-white font-black"
                                            style={{ background: ORANSJE, fontSize: 26 }}
                                        >
                                            {t}
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                    {beat === 3 && (
                        <div className="absolute" style={{ left: 420, top: 40, width: 440 }}>
                            <Ark
                                ikon={<BookOpen size={40} />}
                                farge={ORANSJE}
                                tittel="Grunnloven, ny ordlyd"
                                tekst="Omtaler nå samene som:"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 1.6, rotate: -8 }}
                                animate={{ opacity: 1, scale: 1, rotate: -3 }}
                                transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
                                className="mt-3 mx-auto px-5 py-2 rounded-xl border-[5px] font-black text-center"
                                style={{
                                    borderColor: ORANSJE,
                                    color: ORANSJE,
                                    fontSize: 32,
                                    width: 380,
                                }}
                            >
                                det samiske folk
                            </motion.div>
                        </div>
                    )}
                    {beat === 4 && (
                        <div className="absolute" style={{ left: 10, top: 70, width: 440 }}>
                            <Ark
                                ikon={<Landmark size={40} />}
                                farge={ORANSJE}
                                tittel="Sametinget"
                                tekst="Samenes eget folkevalgte organ"
                            />
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </>
    );
}

function Ark({
    ikon,
    farge,
    tittel,
    tekst,
    stiplet,
}: {
    ikon: ReactNode;
    farge: string;
    tittel: string;
    tekst: string;
    stiplet?: boolean;
}) {
    return (
        <div
            className="rounded-2xl bg-white shadow-xl px-5 py-4"
            style={{
                border: `5px ${stiplet ? 'dashed' : 'solid'} ${farge}`,
            }}
        >
            <div className="flex items-center gap-3" style={{ color: farge }}>
                {ikon}
                <div className="font-black" style={{ fontSize: 28 }}>
                    {tittel}
                </div>
            </div>
            <div
                className="mt-2 font-semibold text-slate-800 leading-snug"
                style={{ fontSize: 22 }}
            >
                {tekst}
            </div>
        </div>
    );
}
