import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { Brikke } from './felles';

/**
 * Tall og sammenligninger i bistandsfilmen, på en flate på 1000x562.
 * «maal»: FN-målet. En hundrelapp der 70 øre går til bistand, USA sier nei, og Norges stolpe
 *   over streken.
 * «kutt»: bistanden i verden faller fra 2024 til 2025, nødhjelpen enda mer, og USAs del av kuttene.
 * «laerdom»: forsøket i Kenya og fabrikken i Turkana side om side: samme lærdom.
 */

type Modus = 'maal' | 'kutt' | 'laerdom';

function Inn({ children, forsinkelse = 0.3 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            {children}
        </motion.div>
    );
}

// ---------------------------------------------------------------- FN-målet

/** Hundrelappen: en seddel, og en mynt på 70 øre som glir over i bistandskrukka. */
function Hundrelapp({ beat }: { beat: number }) {
    return (
        <div className="absolute" style={{ left: 70, top: 150, width: 860, height: 340 }}>
            <motion.div
                className="absolute rounded-2xl shadow-xl flex items-center justify-center"
                style={{
                    left: 0,
                    top: 40,
                    width: 440,
                    height: 220,
                    background: '#e9b8a0',
                    border: '6px solid #b45f45',
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
            >
                <div className="font-display font-black text-7xl text-[#7c2d12]">100 kr</div>
            </motion.div>
            {beat >= 1 && (
                <>
                    <motion.div
                        className="absolute rounded-full flex items-center justify-center shadow-lg font-display font-black text-3xl text-amber-900"
                        style={{
                            width: 130,
                            height: 130,
                            top: 85,
                            background: '#facc15',
                            border: '6px solid #a16207',
                        }}
                        initial={{ left: 300, opacity: 0 }}
                        animate={{ left: 610, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 1.4, ease: 'easeInOut' }}
                    >
                        70 øre
                    </motion.div>
                    <motion.div
                        className="absolute font-display font-bold text-3xl text-slate-700 text-center"
                        style={{ left: 560, top: 240, width: 230 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.6 }}
                    >
                        til bistand
                    </motion.div>
                </>
            )}
        </div>
    );
}

/** Stolper: FN-målet som en stiplet strek, og Norge over den. */
function Stolper({ beat }: { beat: number }) {
    // Skala: 1,03 prosent = 300 px høy stolpe.
    const px = (prosent: number) => (prosent / 1.03) * 300;
    const bunn = 470;
    const norge = 1.03;
    return (
        <div className="absolute inset-0">
            <div
                className="absolute"
                style={{ left: 120, top: bunn, width: 760, height: 4, background: '#334155' }}
            />
            <div
                className="absolute"
                style={{
                    left: 120,
                    top: bunn - px(0.7),
                    width: 760,
                    borderTop: '5px dashed #dc2626',
                }}
            />
            <div
                className="absolute font-display font-black text-3xl text-red-700"
                style={{ left: 560, top: bunn - px(0.7) - 46 }}
            >
                FN-målet: 0,7 %
            </div>
            <motion.div
                className="absolute rounded-t-xl"
                style={{ left: 230, width: 170, background: '#b91c1c' }}
                initial={{ top: bunn, height: 0 }}
                animate={{ top: bunn - px(norge), height: px(norge) }}
                transition={{ duration: 1.2, delay: 0.3 }}
            />
            <div
                className="absolute font-display font-black text-3xl text-slate-900 text-center"
                style={{ left: 200, top: bunn + 14, width: 230 }}
            >
                Norge
            </div>
            <div
                className="absolute font-display font-bold text-2xl text-slate-700"
                style={{ left: 410, top: bunn - px(norge) - 4, width: 220, whiteSpace: 'nowrap' }}
            >
                {beat >= 4 ? '2025: 1,03 %' : ''}
            </div>
            {beat === 3 && (
                <div
                    className="absolute font-display font-bold text-2xl text-slate-500"
                    style={{ left: 120, top: bunn + 56 }}
                >
                    Skisse: Norge over streken hvert år siden 1970-tallet
                </div>
            )}
            {beat >= 4 && (
                <Inn forsinkelse={1.2}>
                    <div
                        className="absolute rounded-2xl bg-white shadow-xl px-5 py-3 font-display font-black text-3xl text-slate-900"
                        style={{ left: 540, top: bunn - 130, maxWidth: 400 }}
                    >
                        2025: bare 4 land nådde målet
                    </div>
                </Inn>
            )}
        </div>
    );
}

function Maal({ beat }: { beat: number }) {
    return (
        <>
            {beat <= 2 && (
                <div
                    className="absolute font-display font-black text-4xl text-slate-900 text-center inset-x-0"
                    style={{ top: 110 }}
                >
                    FN-målet fra 1970: minst 0,7 % av inntekten
                </div>
            )}
            {beat <= 1 && <Hundrelapp beat={beat} />}
            {beat === 2 && (
                <div className="absolute inset-x-0 flex justify-center gap-8" style={{ top: 210 }}>
                    <Inn>
                        <div
                            className="rounded-2xl bg-white shadow-xl px-8 py-6 font-display"
                            style={{ width: 380 }}
                        >
                            <div className="flex items-center gap-4">
                                <div className="text-6xl font-black text-red-600">✕</div>
                                <div className="text-4xl font-black text-slate-900">USA</div>
                            </div>
                            <div className="text-2xl font-bold text-slate-600 mt-2">
                                sa nei til å binde seg til tallet
                            </div>
                        </div>
                    </Inn>
                    <Inn forsinkelse={1.2}>
                        <div
                            className="rounded-2xl bg-white shadow-xl px-8 py-6 font-display"
                            style={{ width: 380 }}
                        >
                            <div className="text-4xl font-black text-slate-900">Svært få land</div>
                            <div className="text-2xl font-bold text-slate-600 mt-2">
                                har klart målet
                            </div>
                        </div>
                    </Inn>
                </div>
            )}
            {beat >= 3 && <Stolper beat={beat} />}
        </>
    );
}

// ---------------------------------------------------------------- kuttene

function Par({
    tittel,
    etter,
    tekst,
    left,
    farge,
}: {
    tittel: string;
    etter: number;
    tekst: string;
    left: number;
    farge: string;
}) {
    const bunn = 470;
    const full = 240;
    return (
        <div className="absolute" style={{ left, top: 0, width: 360, height: 562 }}>
            <div
                className="absolute font-display font-black text-3xl text-slate-900 text-center"
                style={{ left: 0, width: 360, top: 120 }}
            >
                {tittel}
            </div>
            {[
                ['2024', 1, 0.2],
                ['2025', etter, 0.9],
            ].map(([ar, andel, f], i) => (
                <div key={ar as string}>
                    <motion.div
                        className="absolute rounded-t-xl"
                        style={{
                            left: 40 + i * 160,
                            width: 120,
                            background: i === 0 ? '#94a3b8' : farge,
                        }}
                        initial={{ top: bunn, height: 0 }}
                        animate={{
                            top: bunn - full * (andel as number),
                            height: full * (andel as number),
                        }}
                        transition={{ duration: 1.1, delay: f as number }}
                    />
                    <div
                        className="absolute font-display font-bold text-2xl text-slate-700 text-center"
                        style={{ left: 40 + i * 160, width: 120, top: bunn + 10 }}
                    >
                        {ar}
                    </div>
                </div>
            ))}
            <div
                className="absolute"
                style={{ left: 20, top: bunn, width: 320, height: 4, background: '#334155' }}
            />
            <Inn forsinkelse={1.6}>
                <div
                    className="absolute font-display font-black text-3xl text-center"
                    style={{ left: 0, width: 360, top: bunn - full - 52, color: farge }}
                >
                    {tekst}
                </div>
            </Inn>
        </div>
    );
}

function Kutt({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <div className="absolute inset-0 flex items-center justify-center">
                <Inn>
                    <div
                        className="rounded-3xl bg-white shadow-xl px-10 py-8 text-center font-display"
                        style={{ width: 640 }}
                    >
                        <div className="text-5xl font-black text-slate-900">Bistanden i verden</div>
                        <motion.div
                            className="text-8xl font-black text-red-600 mt-2"
                            initial={{ y: -30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.8 }}
                        >
                            ↓
                        </motion.div>
                        <div className="text-3xl font-bold text-slate-600">gikk kraftig ned</div>
                    </div>
                </Inn>
            </div>
        );
    }
    if (beat <= 2) {
        return (
            <>
                <Par
                    tittel="All bistand fra rike land"
                    etter={0.77}
                    tekst="ned 23 %"
                    left={90}
                    farge="#dc2626"
                />
                {beat >= 2 && (
                    <Par
                        tittel="Nødhjelpen"
                        etter={0.64}
                        tekst="ned nesten 36 %"
                        left={550}
                        farge="#b91c1c"
                    />
                )}
                <div
                    className="absolute font-display font-bold text-xl text-slate-500"
                    style={{ left: 90, top: 530 }}
                >
                    2024 er satt lik, så stolpene viser bare hvor mye det falt
                </div>
            </>
        );
    }
    // USAs del av kuttene
    return (
        <div className="absolute" style={{ left: 90, top: 150, width: 820 }}>
            <div className="font-display font-black text-4xl text-slate-900">
                Kuttene fra 2024 til 2025
            </div>
            <div
                className="relative mt-8 rounded-xl overflow-hidden bg-slate-200"
                style={{ height: 120 }}
            >
                <motion.div
                    className="absolute left-0 top-0 bottom-0 flex items-center justify-center bg-red-600"
                    initial={{ width: '0%' }}
                    animate={{ width: '75%' }}
                    transition={{ duration: 1.3, delay: 0.4 }}
                >
                    <span className="font-display font-black text-4xl text-white">USA</span>
                </motion.div>
                <div
                    className="absolute top-0 bottom-0 flex items-center justify-center"
                    style={{ left: '75%', width: '25%' }}
                >
                    <span className="font-display font-bold text-2xl text-slate-700">
                        Andre land
                    </span>
                </div>
            </div>
            <Inn forsinkelse={1.6}>
                <div className="font-display font-black text-4xl text-red-700 mt-6">
                    USA alene: tre firedeler av kuttene
                </div>
            </Inn>
        </div>
    );
}

// ---------------------------------------------------------------- lærdommen

function Panel({
    tittel,
    farge,
    children,
    left,
    forsinkelse = 0.3,
}: {
    tittel: string;
    farge: string;
    children: ReactNode;
    left: number;
    forsinkelse?: number;
}) {
    return (
        <motion.div
            className="absolute rounded-3xl bg-white shadow-xl font-display overflow-hidden"
            style={{ left, top: 120, width: 420, height: 380 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse }}
        >
            <div className="px-6 py-3 text-3xl font-black text-white" style={{ background: farge }}>
                {tittel}
            </div>
            <div className="px-6 py-4">{children}</div>
        </motion.div>
    );
}

function Laerdom({ beat }: { beat: number }) {
    return (
        <>
            <Panel tittel="Forsøket i Kenya" farge="#0f766e" left={beat === 2 ? 60 : 290}>
                <div className="text-2xl font-bold text-slate-700">Penger rett til mobilen</div>
                <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-3 text-2xl font-bold text-slate-900">
                        <span className="text-slate-400 text-3xl">=</span>
                        <span>Helse: ingen forskjell</span>
                    </div>
                    <div className="flex items-center gap-3 text-2xl font-bold text-slate-900">
                        <span className="text-slate-400 text-3xl">=</span>
                        <span>Skolegang: ingen forskjell</span>
                    </div>
                </div>
                {beat === 0 && (
                    <div className="text-2xl font-black text-red-700 mt-4">
                        Penger løser ikke alt
                    </div>
                )}
                {beat >= 1 && (
                    <motion.div
                        className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-2xl font-black text-teal-800"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        Familiene bestemte selv
                    </motion.div>
                )}
            </Panel>
            {beat === 2 && (
                <Panel tittel="Fabrikken i Turkana" farge="#9a3412" left={520} forsinkelse={0.6}>
                    <div className="text-2xl font-bold text-slate-700">Planlagt utenfra</div>
                    <div className="mt-3 text-2xl font-semibold italic text-slate-900 leading-snug">
                        «Utenforstående bestemte at innsjøen var en ressurs, men de spurte aldri
                        turkanaene»
                    </div>
                    <div className="mt-2 text-xl font-bold text-slate-500">
                        En fiskerioffiser i området
                    </div>
                </Panel>
            )}
        </>
    );
}

const BRIKKER: Record<Modus, { tekst: string; farge?: 'rod' | 'mork' | 'bla' }[]> = {
    maal: [
        { tekst: 'FN, 1970: et felles mål', farge: 'bla' },
        { tekst: '70 øre av hver hundrelapp', farge: 'bla' },
        { tekst: 'USA: nei til et fast tall', farge: 'mork' },
        { tekst: 'Norge: over målet hvert år siden 1970-tallet', farge: 'bla' },
        { tekst: '2025: Norge ga 1,03 prosent', farge: 'bla' },
    ],
    kutt: [
        { tekst: 'Samtidig i verden', farge: 'mork' },
        { tekst: 'Fra 2024 til 2025', farge: 'rod' },
        { tekst: 'Nødhjelpen falt enda mer', farge: 'rod' },
        { tekst: 'Hvem kuttet?', farge: 'mork' },
    ],
    laerdom: [
        { tekst: 'Forsøket: ingen forskjell for helse og skole', farge: 'mork' },
        { tekst: 'Folk vet ofte best selv hva de trenger', farge: 'bla' },
        { tekst: 'Samme lærdom, fra hver sin side', farge: 'mork' },
    ],
};

export function BistandTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'maal';
    const liste = BRIKKER[modus];
    const b = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0" style={{ background: '#f1f5f9' }}>
            <Flate>
                {modus === 'maal' && <Maal beat={beat} />}
                {modus === 'kutt' && <Kutt beat={beat} />}
                {modus === 'laerdom' && <Laerdom beat={beat} />}
            </Flate>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...b} />
            </AnimatePresence>
        </div>
    );
}
