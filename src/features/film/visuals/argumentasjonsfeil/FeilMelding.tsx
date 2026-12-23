import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';

/** En sint kommentar som blir rettet, råd for råd, til den er saklig. Tenkt eksempel. */

interface Linje {
    id: string;
    tekst: string;
    fra: number;
    til: number;
}

const LINJER: Linje[] = [
    { id: 'hets', tekst: 'Din tulling!', fra: 0, til: 0 },
    { id: 'straa', tekst: 'Vil du forby alle biler?', fra: 0, til: 1 },
    {
        id: 'gjenta',
        tekst: 'Hvis jeg forstår deg rett, mener du at vi bør ha færre biler i byen.',
        fra: 2,
        til: 9,
    },
    { id: 'vag', tekst: 'Det blir jo krise!', fra: 0, til: 2 },
    { id: 'tydelig', tekst: 'Jeg er uenig, fordi mange trenger bilen for å komme seg på jobb.', fra: 3, til: 9 },
    { id: 'alt', tekst: 'Samtidig ser jeg at det blir bedre plass til dem som sykler.', fra: 4, til: 9 },
];

const RAD = [
    { tekst: 'Hold deg til saken', fra: 1 },
    { tekst: 'Ingen skjellsord eller hån', fra: 1 },
    { tekst: 'Gjenta den andre rettferdig', fra: 2 },
    { tekst: 'Bruk tydelige ord', fra: 3 },
    { tekst: 'Fortell alt som er viktig', fra: 4 },
];

export function FeilMelding({ beat }: VisualProps<Record<string, never>>) {
    const b = Math.min(beat, 4);
    return (
        <Flate bakgrunn="linear-gradient(135deg, #e7d6f0, #cfdcf5)">
            <div
                className="absolute rounded-3xl shadow-2xl"
                style={{ left: 40, top: 40, width: 540, height: 482, background: '#ffffff' }}
            >
                <div className="flex items-center gap-3" style={{ padding: '18px 24px 10px' }}>
                    <span className="rounded-full" style={{ width: 44, height: 44, background: '#0f766e' }} />
                    <span className="font-bold" style={{ fontSize: 26, color: '#1e293b' }}>
                        Vi bør ha færre biler i byen.
                    </span>
                </div>
                <div
                    className="absolute rounded-2xl"
                    style={{ left: 24, right: 24, top: 84, bottom: 62, background: '#f1f4f9', padding: '16px 20px' }}
                >
                    <div className="font-bold" style={{ fontSize: 20, color: '#475569', marginBottom: 8 }}>
                        Svaret ditt
                    </div>
                    <AnimatePresence initial={false}>
                        {LINJER.filter((l) => b >= l.fra && b <= l.til).map((l) => {
                            const ny = l.fra === b && b > 0;
                            const darlig = l.til < 9;
                            return (
                                <motion.div
                                    key={l.id}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.6 }}
                                    style={{ overflow: 'hidden' }}
                                >
                                    <div
                                        className="font-bold rounded-lg leading-snug"
                                        style={{
                                            fontSize: 26,
                                            padding: '5px 12px',
                                            marginBottom: 8,
                                            color: darlig ? '#a11d28' : '#1e293b',
                                            background: ny ? '#c9efe0' : darlig ? '#fbe0e2' : 'transparent',
                                        }}
                                    >
                                        {l.tekst}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
                <div className="absolute font-bold" style={{ left: 28, bottom: 18, fontSize: 20, color: '#475569' }}>
                    Tenkt eksempel
                </div>
            </div>

            <div className="absolute" style={{ left: 610, top: 40, width: 360 }}>
                <div className="font-bold" style={{ fontSize: 32, color: '#1e293b', marginBottom: 16 }}>
                    Fem råd
                </div>
                {RAD.map((r) => {
                    const gjort = b >= r.fra;
                    const naa = b === r.fra;
                    return (
                        <div
                            key={r.tekst}
                            className="flex items-center gap-3 rounded-2xl font-bold"
                            style={{
                                fontSize: 22,
                                height: 70,
                                padding: '0 14px',
                                marginBottom: 12,
                                background: naa ? '#0f766e' : '#ffffff',
                                color: naa ? '#ffffff' : '#1e293b',
                                transition: 'background 0.5s, color 0.5s',
                            }}
                        >
                            <span
                                className="rounded-full flex items-center justify-center shrink-0"
                                style={{
                                    width: 36,
                                    height: 36,
                                    border: `3px solid ${naa ? '#ffffff' : '#0f766e'}`,
                                }}
                            >
                                {gjort && <Check size={24} strokeWidth={4} />}
                            </span>
                            <span>{r.tekst}</span>
                        </div>
                    );
                })}
            </div>
        </Flate>
    );
}
