import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import {
    copyClip,
    deleteClip,
    duplicateClip,
    pasteClip,
    record,
    seek,
    splitClip,
    stop,
    toggle,
} from './actions';
import { ExportDialog, HelpDialog } from './Dialogs';
import { EditPanel } from './EditPanel';
import { stopPlayback } from './engine';
import { LoopPanel } from './LoopPanel';
import { MixerPanel } from './MixerPanel';
import type { Project } from './model';
import { IconButton } from './parts';
import { PlayPanel } from './PlayPanel';
import { SoundPanel } from './SoundPanel';
import { get, redo, saveNow, set, undo, useStudio, type PanelId } from './store';
import { Timeline } from './Timeline';
import { TopBar } from './TopBar';

const PANELS: { id: PanelId; label: string }[] = [
    { id: 'lokker', label: 'Løkker' },
    { id: 'rediger', label: 'Rediger' },
    { id: 'spill', label: 'Spill' },
    { id: 'lyd', label: 'Lyd og effekter' },
    { id: 'mikser', label: 'Mikser' },
];

function onShortcut(e: KeyboardEvent) {
    const { target } = e;
    const typing =
        (target instanceof HTMLInputElement && target.type !== 'range') ||
        target instanceof HTMLSelectElement;
    if (typing || document.querySelector('dialog[open]')) return;
    const run = (action: () => void) => {
        e.preventDefault();
        action();
    };
    if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === 'z') run(e.shiftKey ? redo : undo);
        else if (key === 'y') run(redo);
        else if (key === 'd') run(duplicateClip);
        else if (key === 'c') run(copyClip);
        else if (key === 'v') run(pasteClip);
        else if (key === 's') run(() => void saveNow());
        return;
    }
    if (e.key === ' ') {
        // En knapp eleven har gått til med Tab, skal virke som vanlig.
        if (target instanceof HTMLButtonElement) return;
        if (!e.repeat) run(toggle);
        else e.preventDefault();
    } else if (e.key === 'Delete' || e.key === 'Backspace') run(deleteClip);
    else if (e.key === 'Home') run(() => seek(0));
    else if (get().panel !== 'spill' && !e.repeat) {
        if (e.code === 'KeyR') run(() => void record());
        else if (e.code === 'KeyS') run(splitClip);
    }
}

export function Studio({ project, onClose }: { project: Project; onClose: () => void }) {
    const panel = useStudio((s) => s.panel);
    const message = useStudio((s) => s.message);
    const [big, setBig] = useState(false);
    const [dialog, setDialog] = useState<'ned' | 'hjelp' | null>(null);

    useEffect(() => {
        window.addEventListener('keydown', onShortcut);
        const hide = () => document.hidden && void saveNow();
        document.addEventListener('visibilitychange', hide);
        return () => {
            window.removeEventListener('keydown', onShortcut);
            document.removeEventListener('visibilitychange', hide);
            stop();
            stopPlayback(get().project);
            void saveNow();
        };
    }, []);

    return (
        <div
            // Etter et museklikk skal mellomrom styre låta, ikke knappen som ble trykket.
            onClick={(e) => {
                if (e.detail > 0) (e.target as HTMLElement).closest('button')?.blur();
            }}
            onPointerUp={(e) => {
                if (e.target instanceof HTMLInputElement && e.target.type === 'range') {
                    e.target.blur();
                }
            }}
            className="fixed inset-0 z-40 flex flex-col bg-side text-blekk"
        >
            <h1 className="sr-only">Studio: {project.title || 'uten navn'}</h1>
            <TopBar
                project={project}
                onClose={() => {
                    // Et opptak som går, skal legges i låta før eleven kan gå ut.
                    if (get().mode === 'opptak') stop();
                    else onClose();
                }}
                onExport={() => setDialog('ned')}
                onHelp={() => setDialog('hjelp')}
            />
            <Timeline project={project} />
            <section
                aria-label="Verktøy"
                className={`flex shrink-0 flex-col border-t-2 border-blekk bg-side ${big ? 'h-[72%]' : 'h-[19.5rem]'}`}
            >
                <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-linje bg-band px-2 py-1">
                    {PANELS.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={panel === id}
                            onClick={() => set({ panel: id })}
                            className={`focus-ring h-9 shrink-0 rounded-full px-4 text-under font-bold whitespace-nowrap ${panel === id ? 'bg-blekk text-white' : 'text-blekk hover:bg-valgt'}`}
                        >
                            {label}
                        </button>
                    ))}
                    <span className="ml-auto" />
                    <IconButton
                        label={big ? 'Mindre verktøy' : 'Større verktøy'}
                        onClick={() => setBig(!big)}
                        className="size-9! text-blekk hover:bg-valgt"
                    >
                        {big ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
                    </IconButton>
                </div>
                {panel === 'lokker' && <LoopPanel project={project} />}
                {panel === 'rediger' && <EditPanel project={project} />}
                {panel === 'spill' && <PlayPanel project={project} />}
                {panel === 'lyd' && <SoundPanel project={project} />}
                {panel === 'mikser' && <MixerPanel project={project} />}
            </section>
            {message && (
                <p
                    role="alert"
                    className="absolute bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-blekk px-6 py-3 text-center text-white shadow-lg"
                >
                    {message}
                </p>
            )}
            {dialog === 'ned' && <ExportDialog project={project} onClose={() => setDialog(null)} />}
            {dialog === 'hjelp' && <HelpDialog onClose={() => setDialog(null)} />}
        </div>
    );
}
