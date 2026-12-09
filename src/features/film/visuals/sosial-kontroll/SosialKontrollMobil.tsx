import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Briefcase,
    Eye,
    Heart,
    Home,
    Laptop,
    MessageCircle,
    Phone,
    School,
    Smartphone,
    UserMinus,
    Users,
} from 'lucide-react';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';

/**
 * Mobilen i filmen om sosial kontroll (DOM på en flate på 1000x562). Tre moduser:
 * - likes: kontrollen flytter seg (nabolaget, arbeidslivet, mobilen). Så hjerter som belønning,
 *   en stygg kommentar og «fjernet fra gruppa» som straff, og mange like reaksjoner som press.
 * - langtid: negativ sosial kontroll slik ung.no beskriver den. Hvem, hvor, eksempler og
 *   en kalender som fylles: over lang tid.
 * - hjelp: en voksen du stoler på, og Alarmtelefonen 116 111.
 */

type Modus = 'likes' | 'langtid' | 'hjelp';

const ROD = '#b91c1c';
const GRONN = '#0f766e';

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: 22 }}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="rounded-2xl bg-slate-900 px-5 py-1.5 text-3xl font-black text-white"
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: forsinkelse }}
        >
            {children}
        </motion.div>
    );
}

/** Telefonramme med innhold. */
function Telefon({ children, venstre }: { children: ReactNode; venstre: number }) {
    return (
        <div
            className="absolute rounded-[34px] bg-slate-900 p-3 shadow-2xl"
            style={{ left: venstre, top: 88, width: 270, height: 450 }}
        >
            <div className="h-full w-full overflow-hidden rounded-[24px] bg-white">{children}</div>
        </div>
    );
}

/* ---------- likes ---------- */

const STEG = [
    { ikon: Home, tittel: 'Før', tekst: 'familien og nabolaget' },
    { ikon: Briefcase, tittel: 'Moderne samfunn', tekst: 'arbeidslivet' },
    { ikon: Smartphone, tittel: 'I dag', tekst: 'sosiale medier' },
];

function Likes({ beat }: { beat: number }) {
    const titler = [
        'Kontrollen flytter seg',
        'Ny uformell kontroll',
        'Belønning: likes og hjerter',
        'Straff: stygge ord, kastet ut',
        'Når mange reagerer likt',
    ];
    const hjerter = beat === 2 ? 14 : 0;
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            {beat === 0 ? (
                <div
                    className="absolute inset-x-0 flex items-center justify-center gap-6"
                    style={{ top: 170 }}
                >
                    {STEG.map((s, i) => (
                        <div key={s.tittel} className="flex items-center gap-6">
                            <Inn forsinkelse={i * 0.5}>
                                <div
                                    className="flex flex-col items-center rounded-3xl bg-white text-center shadow-xl"
                                    style={{
                                        width: 230,
                                        padding: '22px 12px',
                                        border: `4px solid ${i === 2 ? GRONN : '#94a3b8'}`,
                                    }}
                                >
                                    <s.ikon size={70} color={i === 2 ? GRONN : '#475569'} />
                                    <div className="mt-3 text-2xl font-black text-slate-900">
                                        {s.tittel}
                                    </div>
                                    <div className="text-xl font-semibold text-slate-600">
                                        {s.tekst}
                                    </div>
                                </div>
                            </Inn>
                            {i < 2 && <div className="text-5xl font-black text-slate-400">→</div>}
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    <Telefon venstre={365}>
                        <div className="flex items-center gap-2 border-b px-3 py-2">
                            <div className="h-8 w-8 rounded-full bg-teal-600" />
                            <div className="text-lg font-bold text-slate-800">Bildet ditt</div>
                        </div>
                        <div
                            className="mx-3 mt-3 rounded-xl"
                            style={{
                                height: 160,
                                background: 'linear-gradient(135deg,#99f6e4,#bfdbfe)',
                            }}
                        />
                        <div className="flex items-center gap-2 px-3 pt-3">
                            <Heart size={30} color={ROD} fill={beat >= 2 ? ROD : 'none'} />
                            <MessageCircle size={30} color="#334155" />
                        </div>
                        {beat === 3 && (
                            <div className="px-3 pt-2">
                                <Inn>
                                    <div
                                        className="rounded-xl bg-red-50 px-3 py-2 text-lg font-bold"
                                        style={{ color: ROD }}
                                    >
                                        Stygg kommentar
                                    </div>
                                </Inn>
                                <Inn forsinkelse={0.6}>
                                    <div className="mt-2 flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-lg font-bold text-slate-700">
                                        <UserMinus size={24} /> Du ble fjernet fra gruppa
                                    </div>
                                </Inn>
                            </div>
                        )}
                    </Telefon>
                    {beat === 1 && (
                        <div className="absolute" style={{ left: 660, top: 240, width: 300 }}>
                            <Inn>
                                <div
                                    className="rounded-2xl bg-white px-4 py-3 text-2xl font-bold text-slate-800 shadow-lg"
                                    style={{ border: `3px solid ${GRONN}` }}
                                >
                                    Uformell: fra folk, ikke fra en lov
                                </div>
                            </Inn>
                        </div>
                    )}
                    {Array.from({ length: hjerter }, (_, i) => (
                        <motion.div
                            key={i}
                            className="absolute"
                            style={{ left: 640 + (i % 4) * 70, top: 130 + Math.floor(i / 4) * 95 }}
                            initial={{ opacity: 0, scale: 0.3 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                                delay: i * 0.12,
                                type: 'spring',
                                stiffness: 300,
                                damping: 15,
                            }}
                        >
                            <Heart size={54} color={ROD} fill={ROD} />
                        </motion.div>
                    ))}
                    {beat === 2 && (
                        <div className="absolute" style={{ left: 60, top: 250, width: 280 }}>
                            <Inn>
                                <div
                                    className="rounded-2xl px-4 py-3 text-2xl font-black text-white"
                                    style={{ background: GRONN }}
                                >
                                    Belønning
                                </div>
                            </Inn>
                        </div>
                    )}
                    {beat === 3 && (
                        <div className="absolute" style={{ left: 60, top: 250, width: 280 }}>
                            <Inn>
                                <div
                                    className="rounded-2xl px-4 py-3 text-2xl font-black text-white"
                                    style={{ background: ROD }}
                                >
                                    Straff
                                </div>
                            </Inn>
                        </div>
                    )}
                    {beat >= 4 && <Flom />}
                </>
            )}
        </>
    );
}

/** Mange like reaksjoner på begge sider av telefonen: en utellbar mengde. */
function Flom() {
    const bobler = Array.from({ length: 36 }, (_, i) => {
        const side = i % 2 === 0 ? 0 : 1;
        const n = Math.floor(i / 2);
        return {
            x: side === 0 ? 30 + (n % 6) * 52 : 660 + (n % 6) * 52,
            y: 130 + Math.floor(n / 6) * 70 + (n % 2) * 20,
        };
    });
    return (
        <>
            {bobler.map((b, i) => (
                <motion.div
                    key={i}
                    className="absolute flex items-center justify-center rounded-full bg-red-600"
                    style={{ left: b.x, top: b.y, width: 44, height: 44 }}
                    initial={{ opacity: 0, scale: 0.2 }}
                    animate={{ opacity: 0.9, scale: 1 }}
                    transition={{ delay: i * 0.06 }}
                >
                    <MessageCircle size={24} color="#fff" />
                </motion.div>
            ))}
            <div className="absolute" style={{ left: 30, top: 400, width: 300 }}>
                <div
                    className="rounded-2xl bg-white px-4 py-2 text-center text-2xl font-black shadow-xl"
                    style={{ color: ROD }}
                >
                    Presset kan bli stort
                </div>
            </div>
        </>
    );
}

/* ---------- over lang tid ---------- */

const ARENAER = [
    { ikon: School, tekst: 'skolen' },
    { ikon: Users, tekst: 'fritiden' },
    { ikon: Heart, tekst: 'venner og kjæreste' },
    { ikon: Laptop, tekst: 'mobil og PC' },
];

function Langtid({ beat }: { beat: number }) {
    const titler = [
        'Ung.no: foreldre eller nær familie',
        'Ung.no: skole, fritid, venner, mobil',
        'Ung.no: to eksempler',
        'Det viktige ordet: over lang tid',
    ];
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            {beat === 0 && (
                <div className="absolute inset-x-0 flex justify-center gap-4" style={{ top: 200 }}>
                    {['presser', 'overvåker', 'truer', 'tvinger'].map((o, i) => (
                        <Inn key={o} forsinkelse={i * 0.35}>
                            <div
                                className="rounded-2xl bg-white px-6 py-5 text-3xl font-black shadow-xl"
                                style={{ color: ROD, border: `4px solid ${ROD}` }}
                            >
                                {o}
                            </div>
                        </Inn>
                    ))}
                </div>
            )}
            {beat === 0 && (
                <div
                    className="absolute inset-x-0 text-center text-4xl font-black text-slate-800"
                    style={{ top: 330 }}
                >
                    → barn og unge
                </div>
            )}
            {beat === 1 && (
                <div
                    className="absolute inset-x-0 grid grid-cols-4 gap-4 px-10"
                    style={{ top: 170 }}
                >
                    {ARENAER.map((a, i) => (
                        <Inn key={a.tekst} forsinkelse={i * 0.35}>
                            <div
                                className="flex flex-col items-center rounded-3xl bg-white py-8 shadow-xl"
                                style={{ border: '4px solid #94a3b8' }}
                            >
                                <a.ikon size={80} color="#334155" />
                                <div className="mt-4 text-center text-2xl font-black text-slate-800">
                                    {a.tekst}
                                </div>
                            </div>
                        </Inn>
                    ))}
                </div>
            )}
            {beat === 2 && (
                <>
                    <div className="absolute" style={{ left: 90, top: 150, width: 380 }}>
                        <Inn>
                            <div
                                className="flex flex-col items-center rounded-3xl bg-white px-4 py-8 shadow-xl"
                                style={{ border: `4px solid ${ROD}` }}
                            >
                                <div className="flex items-center gap-3">
                                    <Users size={80} color="#334155" />
                                    <div className="text-6xl font-black" style={{ color: ROD }}>
                                        ✕
                                    </div>
                                </div>
                                <div className="mt-4 text-center text-2xl font-black text-slate-800">
                                    Ikke lov å være med venner
                                </div>
                            </div>
                        </Inn>
                    </div>
                    <div className="absolute" style={{ left: 530, top: 150, width: 380 }}>
                        <Inn forsinkelse={0.5}>
                            <div
                                className="flex flex-col items-center rounded-3xl bg-white px-4 py-8 shadow-xl"
                                style={{ border: `4px solid ${ROD}` }}
                            >
                                <div className="flex items-center gap-3">
                                    <Smartphone size={80} color="#334155" />
                                    <Eye size={64} color={ROD} />
                                </div>
                                <div className="mt-4 text-center text-2xl font-black text-slate-800">
                                    Mobilen sjekket hele tiden
                                </div>
                            </div>
                        </Inn>
                    </div>
                </>
            )}
            {beat >= 3 && <Kalender />}
        </>
    );
}

/** En kalender som fylles dag for dag. Ingen tall: poenget er at det ikke stopper. */
function Kalender() {
    const dager = Array.from({ length: 35 }, (_, i) => i);
    return (
        <div className="absolute" style={{ left: 250, top: 100, width: 500 }}>
            <div className="grid grid-cols-7 gap-2 rounded-3xl bg-white p-4 shadow-xl">
                {dager.map((d) => (
                    <motion.div
                        key={d}
                        className="flex items-center justify-center rounded-lg"
                        style={{ height: 56 }}
                        initial={{ background: '#e2e8f0' }}
                        animate={{ background: '#fecaca' }}
                        transition={{ delay: 0.2 + d * 0.07, duration: 0.3 }}
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 + d * 0.07 }}
                        >
                            <Eye size={26} color={ROD} />
                        </motion.div>
                    </motion.div>
                ))}
            </div>
            <div className="mt-3 text-center text-3xl font-black" style={{ color: ROD }}>
                over lang tid
            </div>
        </div>
    );
}

/* ---------- hjelp ---------- */

function Hjelp({ beat }: { beat: number }) {
    const titler = ['Snakk med en voksen du stoler på', 'Alarmtelefonen for barn og unge'];
    return (
        <>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
            <div className="absolute" style={{ left: 70, top: 170, width: 360 }}>
                <div
                    className="flex flex-col items-center rounded-3xl bg-white px-4 py-8 shadow-xl"
                    style={{ border: `4px solid ${GRONN}`, opacity: beat === 0 ? 1 : 0.5 }}
                >
                    <div className="flex items-end gap-2">
                        <Users size={90} color={GRONN} />
                        <School size={64} color="#334155" />
                    </div>
                    <div className="mt-4 text-center text-2xl font-black text-slate-800">
                        for eksempel noen på skolen
                    </div>
                </div>
            </div>
            {beat >= 1 && (
                <Telefon venstre={600}>
                    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                        <Inn>
                            <div className="text-xl font-bold text-slate-600">
                                Alarmtelefonen for barn og unge
                            </div>
                            <div
                                className="mt-3 text-5xl font-black tabular-nums"
                                style={{ color: GRONN }}
                            >
                                116 111
                            </div>
                        </Inn>
                        <div className="mt-8 flex gap-3">
                            <div
                                className="flex items-center gap-2 rounded-full px-4 py-2 text-xl font-bold text-white"
                                style={{ background: GRONN }}
                            >
                                <Phone size={22} /> Ring
                            </div>
                            <div
                                className="flex items-center gap-2 rounded-full px-4 py-2 text-xl font-bold text-white"
                                style={{ background: '#1d4ed8' }}
                            >
                                <MessageCircle size={22} /> Chat
                            </div>
                        </div>
                    </div>
                </Telefon>
            )}
        </>
    );
}

export function SosialKontrollMobil({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'likes';
    return (
        <Flate bakgrunn="#f1f5f9">
            {modus === 'likes' && <Likes beat={beat} />}
            {modus === 'langtid' && <Langtid beat={beat} />}
            {modus === 'hjelp' && <Hjelp beat={beat} />}
        </Flate>
    );
}
