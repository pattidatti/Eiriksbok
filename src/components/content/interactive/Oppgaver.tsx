import { motion } from 'framer-motion';
import { renderInlineMarkdown } from '../../markdownUtils';
import { CopyTasksButton } from '../CopyTasksButton';

interface OppgaverProps {
    /** Overskrift over oppgavesettet. Standard: "Oppgaver". */
    title?: string;
    /** Forstå: hent fakta rett ut av teksten (gjenkalle). */
    forstaa?: string[];
    /** Reflekter: analyser, forklar mekanismer, vurder. */
    reflekter?: string[];
    /** Gå videre: diskusjon, skriveoppgave eller koble til nåtid (det ekstra). */
    gaaVidere?: string[];
}

type Level = {
    key: keyof Pick<OppgaverProps, 'forstaa' | 'reflekter' | 'gaaVidere'>;
    label: string;
    chip: string;
};

const LEVELS: Level[] = [
    {
        key: 'forstaa',
        label: 'Forstå',
        chip: 'bg-himmel',
    },
    {
        key: 'reflekter',
        label: 'Reflekter',
        chip: 'bg-gul',
    },
    {
        key: 'gaaVidere',
        label: 'Gå videre',
        chip: 'bg-korall',
    },
];

export const Oppgaver = ({ title = 'Oppgaver', forstaa, reflekter, gaaVidere }: OppgaverProps) => {
    const props: OppgaverProps = { forstaa, reflekter, gaaVidere };

    const groups = LEVELS.map((level) => ({
        level,
        tasks: (props[level.key] || []).filter((t) => t && t.trim().length > 0),
    })).filter((g) => g.tasks.length > 0);

    if (groups.length === 0) return null;

    // Alle oppgaver i visningsrekkefølge — for "kopier"-knappen (flat 1..N-nummerering).
    const allTasks = groups.flatMap((g) => g.tasks);

    // Fortløpende nummerering 1..N på tvers av kategoriene. Startnummeret per gruppe
    // regnes ut på forhånd, slik at ingen teller muteres inne i render-callbackene.
    const groupStart: number[] = [];
    let running = 0;
    for (const g of groups) {
        groupStart.push(running);
        running += g.tasks.length;
    }

    return (
        <motion.section
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            variants={{
                hidden: { opacity: 0, y: 12 },
                show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
            }}
            className="my-6 rounded-flate border-2 border-linje p-5 sm:p-7"
        >
            <header className="mb-4 flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold text-blekk">{title}</h3>
                <CopyTasksButton tasks={allTasks} />
            </header>

            <div className="space-y-7">
                {groups.map((group, gi) => {
                    const { level } = group;
                    return (
                        <div key={level.key}>
                            <span
                                className={`mb-3 inline-block rounded-full px-3 py-1 text-sm font-bold text-blekk ${level.chip}`}
                            >
                                {level.label}
                            </span>

                            <ol className="space-y-3">
                                {group.tasks.map((task, ti) => {
                                    const n = groupStart[gi] + ti + 1;
                                    return (
                                        <motion.li
                                            key={ti}
                                            variants={{
                                                hidden: { opacity: 0, x: -6 },
                                                show: {
                                                    opacity: 1,
                                                    x: 0,
                                                    transition: {
                                                        duration: 0.3,
                                                        delay: Math.min(0.03 * n, 0.4),
                                                    },
                                                },
                                            }}
                                            className="flex gap-3"
                                        >
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pille text-sm font-bold text-blekk">
                                                {n}
                                            </span>
                                            <span className="pt-0.5 leading-relaxed text-slate-700">
                                                {renderInlineMarkdown(task)}
                                            </span>
                                        </motion.li>
                                    );
                                })}
                            </ol>
                        </div>
                    );
                })}
            </div>
        </motion.section>
    );
};
