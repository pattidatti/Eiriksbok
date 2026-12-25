import { FilmKnapp } from '../../../features/film/StiFilm';
import { filmerI } from '../../../features/film/stiFilmer';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Check, ChevronDown, GraduationCap, Library } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DeepDiveV3, LearningPathTask } from '../../../types';
import { TaskList } from './TaskList';
import { CopyTasksButton } from '../CopyTasksButton';

function Node({ done, children }: { done: boolean; children: React.ReactNode }) {
    return (
        <div className="absolute left-0 top-3 z-10">
            <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 sm:h-12 sm:w-12 ${
                    done
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-himmel bg-himmel text-blekk'
                }`}
            >
                {done ? <Check className="w-5 h-5 sm:w-6 sm:h-6" /> : children}
            </div>
        </div>
    );
}

interface DeepDiveCardProps {
    phaseNumber: number;
    deepDive: DeepDiveV3;
    ready: boolean; // stasjonene i delen er klarert
    done: boolean;
    readUrls: string[];
    onRead: (url: string) => void;
    onToggleDone: () => void;
}

// Dypdykket er stedet artiklene hører hjemme: eleven leser fordi oppgavene krever det.
export function DeepDiveCard({
    phaseNumber,
    deepDive,
    ready,
    done,
    readUrls,
    onRead,
    onToggleDone,
}: DeepDiveCardProps) {
    const [open, setOpen] = useState(false);
    const readCount = deepDive.articles.filter((a) => readUrls.includes(a.url)).length;

    return (
        <div className="relative pl-11 sm:pl-16">
            <Node done={done}>
                <Library className="w-5 h-5" />
            </Node>
            <div className="rounded-flate bg-band">
                <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    aria-expanded={open}
                    className="focus-ring flex w-full items-center gap-3 rounded-flate p-4 text-left sm:px-6 sm:py-5"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-under text-dempet">Dypdykk etter del {phaseNumber}</p>
                        <h3 className="text-xl leading-tight font-bold text-blekk">Les og skriv</h3>
                        <p className="text-under text-dempet">
                            {deepDive.articles.length} artikler · {deepDive.tasks.length} oppgaver
                            til skriveboka
                            {!ready && !done && ' · best når stegene over er klarert'}
                        </p>
                    </div>
                    {done ? (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                            Ferdig
                        </span>
                    ) : (
                        <ChevronDown
                            className={`w-6 h-6 text-dempet transition-transform ${open ? 'rotate-180' : ''}`}
                        />
                    )}
                </button>

                <AnimatePresence initial={false}>
                    {open && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="px-4 pt-1 pb-6 sm:px-6 space-y-6">
                                <p className="text-slate-700 leading-relaxed">{deepDive.intro}</p>

                                <section>
                                    <p className="mb-2 text-kort text-blekk">
                                        1. Les{' '}
                                        <span className="text-under font-normal text-dempet">
                                            ({readCount} av {deepDive.articles.length} åpnet)
                                        </span>
                                    </p>
                                    <div className="grid sm:grid-cols-2 gap-2">
                                        {deepDive.articles.map((a) => {
                                            const read = readUrls.includes(a.url);
                                            const film = filmerI([], [a.url])[0];
                                            return (
                                                <div key={a.url} className="relative">
                                                    <Link
                                                        to={a.url}
                                                        onClick={() => onRead(a.url)}
                                                        className={`flex h-full items-center gap-3 ${film ? 'pr-28' : ''} min-h-13 rounded-rad px-4 py-3 font-bold no-underline transition-colors ${
                                                            read
                                                                ? 'bg-emerald-100 text-emerald-900'
                                                                : 'bg-side text-blekk hover:bg-valgt'
                                                        }`}
                                                    >
                                                        {read ? (
                                                            <Check className="w-5 h-5 flex-shrink-0" />
                                                        ) : (
                                                            <BookOpen className="w-5 h-5 flex-shrink-0" />
                                                        )}
                                                        <span className="leading-snug">
                                                            {a.title}
                                                        </span>
                                                    </Link>
                                                    {film && (
                                                        <span className="absolute right-3 top-1/2 -translate-y-1/2">
                                                            <FilmKnapp sti={film} />
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>

                                <section>
                                    <p className="mb-2 text-kort text-blekk">
                                        2. Skriv i skriveboka
                                    </p>
                                    <TaskList
                                        tasks={deepDive.tasks}
                                        copyHeading={`Dypdykk etter del ${phaseNumber}`}
                                    />
                                </section>

                                <button
                                    type="button"
                                    onClick={onToggleDone}
                                    className={`pressable focus-ring inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold ${
                                        done
                                            ? 'bg-side text-dempet hover:text-blekk'
                                            : 'bg-blekk text-white hover:bg-slate-800'
                                    }`}
                                >
                                    <Check className="w-4 h-4" />
                                    {done ? 'Marker som ikke ferdig' : 'Jeg har skrevet svarene'}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

interface ProjectCardProps {
    intro: string;
    choices: LearningPathTask[];
    chosen: string | null;
    onChoose: (id: string) => void;
}

// Fordypningen til slutt: eleven velger én oppgave å jobbe videre med.
export function ProjectCard({ intro, choices, chosen, onChoose }: ProjectCardProps) {
    const selected = choices.find((c) => c.id === chosen);
    return (
        <div className="relative pl-11 sm:pl-16">
            <Node done={!!selected}>
                <GraduationCap className="w-5 h-5" />
            </Node>
            <div className="rounded-flate bg-band p-4 sm:p-6">
                <p className="text-under text-dempet">Fordypning</p>
                <h3 className="text-xl leading-tight font-bold text-blekk">Velg én oppgave</h3>
                <p className="mt-1 mb-4 text-dempet">{intro}</p>
                <div className="grid gap-2">
                    {choices.map((c) => {
                        const on = c.id === chosen;
                        return (
                            <motion.button
                                key={c.id}
                                type="button"
                                onClick={() => onChoose(c.id)}
                                whileTap={{ scale: 0.99 }}
                                className={`text-left focus-ring rounded-rad border-2 px-4 py-3 transition-colors ${
                                    on
                                        ? 'border-blekk bg-side'
                                        : 'border-side bg-side hover:border-blekk'
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    <span
                                        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                                            on
                                                ? 'border-blekk bg-blekk text-white'
                                                : 'border-slate-400'
                                        }`}
                                    >
                                        {on && <Check className="w-3 h-3" />}
                                    </span>
                                    <span className="leading-relaxed text-blekk">{c.text}</span>
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
                {selected && (
                    <div className="mt-4">
                        <CopyTasksButton tasks={[selected]} />
                    </div>
                )}
            </div>
        </div>
    );
}
