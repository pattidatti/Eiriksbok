import { useState } from 'react';
import { ArrowLeft, Menu, Redo2, Repeat, SkipBack, Undo2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { KEYS } from '../latverksted/theory';
import { seek } from './actions';
import { Dialog } from './Dialogs';
import { changeKey, percent, QUANTUMS, type Project } from './model';
import { Dial, IconButton, Picker, SmallButton } from './parts';
import type { Layout } from './screen';
import { SizeSteps } from './SizeButton';
import { edit, redo, set, undo, useStudio } from './store';
import { CatchButton, LiveButton, Place, PlayButton, RecordButton, Tempo } from './Transport';

interface MobileBarProps {
    project: Project;
    layout: Layout;
    onClose: () => void;
    onExport: () => void;
    onHelp: () => void;
}

/** Topplinja på mobil og Fold. Det eleven bruker sjelden, ligger bak menyknappen. */
export function MobileBar({ project, layout, onClose, onExport, onHelp }: MobileBarProps) {
    const [open, setOpen] = useState(false);
    const saved = useStudio((s) => s.saved);
    const canUndo = useStudio((s) => s.past.length > 0);
    const canRedo = useStudio((s) => s.future.length > 0);
    const wide = layout !== 'mobil';
    return (
        <div className="flex h-13 shrink-0 items-center justify-between gap-1 border-b border-linje px-1.5">
            <div className="flex min-w-0 items-center gap-1">
                <IconButton
                    label="Tilbake til prosjektene. Låta lagres av seg selv."
                    onClick={onClose}
                    className="text-blekk"
                >
                    <ArrowLeft className="size-5" />
                </IconButton>
                {wide && (
                    <span className="max-w-32 truncate px-1 text-kort text-blekk">
                        {project.title || 'Uten navn'}
                    </span>
                )}
                <IconButton label="Angre" disabled={!canUndo} onClick={undo} className="text-blekk">
                    <Undo2 className="size-5" />
                </IconButton>
                <span className={wide ? '' : 'hidden min-[430px]:block'}>
                    <IconButton
                        label="Gjør om igjen"
                        disabled={!canRedo}
                        onClick={redo}
                        className="text-blekk"
                    >
                        <Redo2 className="size-5" />
                    </IconButton>
                </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
                {wide && (
                    <IconButton label="Til starten" onClick={() => seek(0)} className="text-blekk">
                        <SkipBack className="size-4 fill-current" />
                    </IconButton>
                )}
                <PlayButton />
                <RecordButton />
                {wide && <CatchButton />}
                <Place className="w-12" />
                {wide && <LiveButton small />}
                <IconButton label="Tempo, toneart og mer" onClick={() => setOpen(true)}>
                    <Menu className="size-5" />
                </IconButton>
            </div>
            {!wide && (
                <span className="fixed top-28 right-3 z-40 shadow-lg empty:hidden">
                    <LiveButton />
                </span>
            )}
            {!saved && (
                <span className="fixed top-14 right-2 z-50 rounded-full bg-rose-100 px-3 py-1 text-under font-bold text-rose-700">
                    Ikke lagret
                </span>
            )}
            {open && (
                <SongSheet
                    project={project}
                    layout={layout}
                    onClose={() => setOpen(false)}
                    onExport={onExport}
                    onHelp={onHelp}
                />
            )}
        </div>
    );
}

/** Alt som gjelder hele låta: navn, tempo, toneart, swing og nedlasting. */
function SongSheet({ project, layout, onClose, onExport, onHelp }: MobileBarProps) {
    const metronome = useStudio((s) => s.metronome);
    const showCurves = useStudio((s) => s.showCurves);
    const mixer = useStudio((s) => s.mixer);
    const canRedo = useStudio((s) => s.future.length > 0);
    const field = 'flex flex-col items-start gap-1 text-under font-bold';
    const go = (action: () => void) => () => {
        onClose();
        action();
    };
    const screen = document.documentElement;
    return (
        <Dialog title="Låta" onClose={onClose}>
            <label className={field}>
                Navn
                <input
                    aria-label="Navn på låta"
                    placeholder="Uten navn"
                    maxLength={60}
                    value={project.title}
                    onChange={(e) => {
                        const title = e.target.value;
                        edit((p) => ({ ...p, title }), 'tittel');
                    }}
                    className="focus-ring h-12 w-full rounded-full border-2 border-linje px-5"
                />
            </label>
            <div className="flex flex-wrap gap-x-5 gap-y-3">
                <div className={field}>
                    Tempo
                    <Tempo key={project.bpm} project={project} />
                </div>
                <div className={field}>
                    Toneart
                    <Picker
                        label="Toneart. Alle toner flyttes med."
                        value={project.key}
                        onChange={(id) => edit((p) => changeKey(p, id))}
                        options={KEYS.map(({ id, name }) => ({ id, label: name }))}
                    />
                </div>
                <div className={field}>
                    Klippene starter på
                    <Picker
                        label="Når klippene starter"
                        value={String(project.quantum)}
                        onChange={(v) => edit((p) => ({ ...p, quantum: Number(v) }))}
                        options={QUANTUMS}
                    />
                </div>
            </div>
            <Dial
                label="Swing"
                value={project.swing}
                min={0}
                max={1}
                rest={0}
                show={percent}
                onChange={(v) => edit((p) => ({ ...p, swing: v }), 'swing')}
            />
            <div className="flex flex-wrap gap-2">
                <SmallButton on={metronome} onClick={() => set({ metronome: !metronome })}>
                    Metronom
                </SmallButton>
                <SmallButton
                    on={project.loop.on}
                    onClick={() => edit((p) => ({ ...p, loop: { ...p.loop, on: !p.loop.on } }))}
                >
                    <Repeat className="size-4" /> Gå i ring
                </SmallButton>
                {layout !== 'liggende' && (
                    <SmallButton on={mixer} onClick={() => set({ mixer: !mixer })}>
                        Volum i rutenettet
                    </SmallButton>
                )}
                <SmallButton
                    on={showCurves}
                    onClick={go(() =>
                        set({
                            showCurves: !showCurves,
                            ...(!showCurves && { view: 'tid', browser: false, panel: null }),
                        })
                    )}
                >
                    Kurver
                </SmallButton>
                <SmallButton disabled={!canRedo} onClick={redo}>
                    <Redo2 className="size-4" /> Gjør om igjen
                </SmallButton>
                {document.fullscreenEnabled && (
                    <SmallButton
                        onClick={go(() => {
                            const change = document.fullscreenElement
                                ? document.exitFullscreen()
                                : screen.requestFullscreen({ navigationUI: 'hide' });
                            change.catch(() => undefined);
                        })}
                    >
                        {document.fullscreenElement ? 'Vanlig skjerm' : 'Fullskjerm'}
                    </SmallButton>
                )}
            </div>
            <div className={field}>
                Størrelse på knapper og tekst
                <SizeSteps />
            </div>
            <div className="flex flex-wrap gap-2 border-t border-linje pt-4">
                <Button onClick={go(onExport)}>Last ned</Button>
                <Button variant="rolig" onClick={go(onHelp)}>
                    Slik virker det
                </Button>
            </div>
        </Dialog>
    );
}
