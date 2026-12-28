import { useEffect, useState } from 'react';
import { Check, Target, X } from 'lucide-react';
import { useProgressStore } from '../../progress/useProgressStore';
import { Dialog } from './Dialogs';
import { hearSong, stopAudition } from './engine';
import {
    findMission,
    finishMission,
    isSolved,
    MISSIONS,
    useMissions,
    type Mission,
} from './missions';
import { MissionList } from './MissionList';
import type { Project } from './model';
import { useCompact } from './screen';
import { get, say, set, useStudio } from './store';

function startMission(mission: Mission, project: Project): void {
    if (isSolved(mission, project)) {
        say(
            'Denne låta har alt dette fra før. Velg et annet oppdrag, eller start det fra forsiden.'
        );
    } else set({ mission: { id: mission.id, before: project } });
    set({ sheet: null });
}

const button =
    'pressable focus-ring h-8 shrink-0 rounded-full px-3.5 text-under font-bold whitespace-nowrap pointer-coarse:h-11';

/** Oppdraget eleven holder på med. Stegene krysses av med en gang de er gjort. */
export function MissionStrip({ project }: { project: Project }) {
    const active = useStudio((s) => s.mission);
    const mission = findMission(active?.id);
    const compact = useCompact();
    const [before, setBefore] = useState(false);
    const done = mission?.steps.map((s) => s.done(project)) ?? [];
    const ready = mission !== undefined && done.every(Boolean);
    const id = mission?.id;

    useEffect(() => {
        if (!ready || !id) return;
        const fresh = finishMission(id);
        void import('canvas-confetti').then(({ default: confetti }) =>
            confetti({ particleCount: 70, spread: 75, origin: { x: 0.5, y: 0.8 } })
        );
        if (!fresh) return;
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `musikk/studio/oppdrag-${id}`,
            subjectId: 'musikk',
            title: `Studio: ${findMission(id)!.name}`,
        });
    }, [ready, id]);
    // Skrur eleven på noe, skal det høres med en gang.
    useEffect(() => stopAudition, [project, id]);

    if (!mission || !active) return null;
    const next = done.indexOf(false);
    const listen = () => {
        if (before) return stopAudition();
        if (get().mode === 'stopp') return say('Start låta først, så hører du forskjellen.');
        setBefore(true);
        hearSong(active.before, () => setBefore(false));
    };
    const left = MISSIONS.find(
        (m) => m.id !== mission.id && !useMissions.getState().done.includes(m.id)
    );
    return (
        <section
            aria-label={`Oppdrag: ${mission.name}`}
            data-oppdrag={mission.id}
            className={`flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 text-blekk ${ready ? 'bg-emerald-200' : 'bg-gul'}`}
        >
            <Target className="size-5 shrink-0" aria-hidden />
            <div className="min-w-64 flex-1">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5">
                    <strong className="text-under">
                        {ready ? `Klart! ${mission.name}` : mission.name}
                    </strong>
                    {!ready &&
                        mission.steps.map((step, i) =>
                            compact && i !== next ? null : (
                                <span
                                    key={step.text}
                                    className={`flex items-center gap-1.5 text-under font-bold ${done[i] ? 'opacity-60' : ''}`}
                                >
                                    <span
                                        className={`grid size-4.5 place-items-center rounded-full border-2 border-blekk transition-transform ${done[i] ? 'scale-110 bg-blekk text-white' : 'bg-side'}`}
                                    >
                                        {done[i] && <Check className="size-3" strokeWidth={4} />}
                                    </span>
                                    {step.text}
                                </span>
                            )
                        )}
                </div>
                <p role="status" className="text-under leading-snug">
                    {ready ? mission.learned : mission.steps[next].how}
                </p>
            </div>
            <button
                type="button"
                aria-pressed={before}
                onClick={listen}
                title="Hør låta slik den var da du startet oppdraget"
                className={`${button} ${before ? 'bg-blekk text-white' : 'bg-side hover:bg-valgt'}`}
            >
                {before ? 'Hør nå' : 'Hør før'}
            </button>
            {ready && left && (
                <button
                    type="button"
                    onClick={() => set({ sheet: { id: 'oppdrag' } })}
                    className={`${button} bg-blekk text-white`}
                >
                    Nytt oppdrag
                </button>
            )}
            <button
                type="button"
                onClick={() => set({ mission: null })}
                aria-label="Avslutt oppdraget"
                title="Avslutt oppdraget"
                className="pressable focus-ring grid size-8 shrink-0 place-items-center rounded-full hover:bg-blekk/10 pointer-coarse:size-11"
            >
                <X className="size-5" />
            </button>
        </section>
    );
}

export function MissionDialog({ project }: { project: Project }) {
    return (
        <Dialog title="Oppdrag" onClose={() => set({ sheet: null })} wide>
            <p>
                Velg noe du vil bli bedre på. Du løser oppdraget i låta du holder på med, og Studio
                krysser av når du har klart det.
            </p>
            <MissionList onStart={(mission) => startMission(mission, project)} />
        </Dialog>
    );
}

/** Oppgaven som fulgte med en delt låt. */
export function TaskStrip({ project }: { project: Project }) {
    const [hidden, setHidden] = useState(false);
    const busy = useStudio((s) => s.mission !== null);
    if (!project.task || hidden || busy) return null;
    return (
        <section
            aria-label="Oppgave"
            className="flex max-h-28 shrink-0 items-start gap-3 overflow-y-auto bg-himmel px-3 py-2 text-blekk"
        >
            <p className="min-w-0 flex-1 self-center text-under leading-snug whitespace-pre-line">
                <strong>Oppgave: </strong>
                {project.task}
            </p>
            <button
                type="button"
                onClick={() => setHidden(true)}
                aria-label="Skjul oppgaven"
                className="pressable focus-ring grid size-8 shrink-0 place-items-center rounded-full hover:bg-blekk/10 pointer-coarse:size-11"
            >
                <X className="size-5" />
            </button>
        </section>
    );
}
