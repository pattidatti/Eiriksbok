import { Lightbulb, X } from 'lucide-react';
import { scenesToTimeline } from './actions';
import { closeTips, useTip } from './hints';
import { projectEnd, type Project } from './model';
import { useCompact } from './screen';
import { set, useStudio } from './store';

/** Det neste eleven kan prøve, rett under rutenettet. Beskjeder får samme plass mens de vises. */
export function Tips({ project }: { project: Project }) {
    const message = useStudio((s) => s.message);
    const compact = useCompact();
    const tip = useTip(project);
    if (!tip) return null;
    const ready = projectEnd(project) > 0;
    const last = tip.id === 'tid';
    return (
        <div
            className={`flex min-h-10 shrink-0 pointer-coarse:min-h-13 items-center gap-2.5 px-3 py-1 transition-colors ${message ? 'bg-blekk text-white' : 'bg-gul text-blekk'}`}
        >
            <Lightbulb className="size-5 shrink-0" aria-hidden />
            <p
                role={message ? 'alert' : 'status'}
                className="min-w-0 flex-1 text-under leading-snug font-bold"
            >
                {message ??
                    (last && ready ? 'Se hele låta på tidslinja.' : compact ? tip.mobil : tip.pc)}
            </p>
            {last && !message && (
                <button
                    type="button"
                    onClick={() => (ready ? set({ view: 'tid' }) : scenesToTimeline())}
                    className="pressable focus-ring h-8 shrink-0 rounded-full bg-blekk px-4 text-under font-bold text-white pointer-coarse:h-11"
                >
                    {ready ? 'Vis tidslinja' : 'Lag låt'}
                </button>
            )}
            <button
                type="button"
                onClick={closeTips}
                aria-label="Skjul hintene"
                title="Skjul hintene"
                className="pressable focus-ring grid size-8 shrink-0 place-items-center rounded-full hover:bg-blekk/10 pointer-coarse:size-11"
            >
                <X className="size-5" />
            </button>
        </div>
    );
}
