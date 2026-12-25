import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import type { LearningPathTask } from '../../../types';
import { renderInlineMarkdown } from '../../markdownUtils';
import { useGlossary } from '../../../context/GlossaryContext';

// Nivået sier eleven hva slags svar som ventes. «Finn» er med vilje først og enklest:
// svaret står ordrett i teksten, så alle kommer i gang.
const LEVELS: Record<string, { label: string; chip: string; num: string }> = {
    finn: {
        label: 'Finn i teksten',
        chip: 'bg-emerald-100 text-emerald-800',
        num: 'bg-emerald-600 text-white',
    },
    tenk: { label: 'Tenk over', chip: 'bg-himmel text-blekk', num: 'bg-himmel text-blekk' },
    drøft: {
        label: 'Drøft',
        chip: 'bg-korall text-blekk',
        num: 'bg-korall text-blekk',
    },
};
const DEFAULT_NUM = 'bg-blekk text-white';

function kmLabel(id: string): string {
    const n = id.match(/(\d+)$/)?.[1];
    return n ? `KM ${n}` : id;
}

interface TaskListProps {
    tasks: (string | LearningPathTask)[];
    numberPrefix?: string; // «3» gir 3.1, 3.2 ...
    copyHeading?: string; // første linje i det som kopieres, f.eks. «Steg 3: Hannibal over Alpene»
}

export function TaskList({ tasks, numberPrefix, copyHeading }: TaskListProps) {
    const { entries } = useGlossary();
    const [copied, setCopied] = useState(false);
    const numberOf = (i: number) => (numberPrefix ? `${numberPrefix}.${i + 1}` : `${i + 1}`);
    const textOf = (t: string | LearningPathTask) => (typeof t === 'string' ? t : t.text);

    const copy = async () => {
        const lines = tasks.map((t, i) => `${numberOf(i)} ${textOf(t)}`);
        const text = (copyHeading ? [copyHeading, '', ...lines] : lines).join('\n');
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            // Utklippstavla er ikke tilgjengelig (f.eks. uten https) - knappen gjør ingenting.
        }
    };

    return (
        <div>
            <div className="flex items-center justify-between gap-3 mb-3">
                <p className="text-under font-bold text-dempet">
                    {tasks.length} {tasks.length === 1 ? 'oppgave' : 'oppgaver'}
                </p>
                <motion.button
                    type="button"
                    onClick={copy}
                    whileTap={{ scale: 0.96 }}
                    className={`inline-flex items-center gap-2 focus-ring min-h-11 rounded-full px-4 text-under font-bold transition-colors ${
                        copied
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-pille text-blekk hover:bg-valgt'
                    }`}
                >
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                            key={copied ? 'ok' : 'copy'}
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                        >
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </motion.span>
                    </AnimatePresence>
                    {copied ? 'Kopiert!' : 'Kopier oppgavene'}
                </motion.button>
            </div>

            <ol className="space-y-3">
                {tasks.map((t, i) => {
                    const task = typeof t === 'string' ? null : t;
                    const level = task ? LEVELS[task.type] : undefined;
                    return (
                        <li
                            key={i}
                            className="flex items-start gap-4 rounded-rad border-2 border-linje bg-side p-4"
                        >
                            <span
                                className={`min-w-12 h-12 px-2 rounded-xl flex items-center justify-center shrink-0 text-lg font-bold ${level?.num ?? DEFAULT_NUM}`}
                            >
                                {numberOf(i)}
                            </span>
                            <div className="min-w-0 pt-0.5">
                                {(level || task?.km?.length || task?.kjennetegn) && (
                                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                                        {level && (
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${level.chip}`}
                                            >
                                                {level.label}
                                            </span>
                                        )}
                                        {task?.km?.map((k) => (
                                            <span
                                                key={k}
                                                title="Kompetansemål i samfunnsfag etter 10. trinn"
                                                className="rounded-full bg-pille px-2.5 py-0.5 text-sm text-dempet"
                                            >
                                                {kmLabel(k)}
                                            </span>
                                        ))}
                                        {task?.kjennetegn && (
                                            <span className="rounded-full bg-pille px-2.5 py-0.5 text-sm text-dempet">
                                                {task.kjennetegn}
                                            </span>
                                        )}
                                    </div>
                                )}
                                <p className="text-base sm:text-[17px] leading-relaxed text-blekk">
                                    {renderInlineMarkdown(textOf(t), entries)}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
