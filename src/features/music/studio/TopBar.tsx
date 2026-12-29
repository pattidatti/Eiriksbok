import { useSyncExternalStore } from 'react';
import {
    ArrowLeft,
    CircleHelp,
    Download,
    Library,
    Piano,
    Redo2,
    Repeat,
    SkipBack,
    Spline,
    Timer,
    Undo2,
} from 'lucide-react';
import { KEYS } from '../latverksted/theory';
import { seek } from './actions';
import { changeKey, QUANTUMS, type Project } from './model';
import { IconButton, Picker } from './parts';
import { switchView, toggleKeys } from './shortcuts';
import { edit, redo, set, undo, useStudio } from './store';
import { useScale } from './size';
import { SizeButton } from './SizeButton';
import { CatchButton, LiveButton, Place, PlayButton, RecordButton, Tempo } from './Transport';

function onResize(changed: () => void) {
    window.addEventListener('resize', changed);
    return () => window.removeEventListener('resize', changed);
}

interface TopBarProps {
    project: Project;
    onClose: () => void;
    onExport: () => void;
    onHelp: () => void;
}

export function TopBar({ project, onClose, onExport, onHelp }: TopBarProps) {
    const view = useStudio((s) => s.view);
    const metronome = useStudio((s) => s.metronome);
    const showCurves = useStudio((s) => s.showCurves);
    const keys = useStudio((s) => s.keys);
    const browser = useStudio((s) => s.browser);
    const saved = useStudio((s) => s.saved);
    const canUndo = useStudio((s) => s.past.length > 0);
    const canRedo = useStudio((s) => s.future.length > 0);
    const icon = 'size-5';
    // Blir det trangt, forsvinner det som også har en hurtigtast eller står et annet sted.
    const width = useSyncExternalStore(onResize, () => window.innerWidth) / useScale();
    const [roomy, tight] = [width >= 1330, width < 1190];

    return (
        <div className="flex h-12 shrink-0 items-center gap-1 overflow-x-auto border-b border-linje px-2">
            <IconButton label="Tilbake til prosjektene. Låta lagres av seg selv." onClick={onClose}>
                <ArrowLeft className={icon} />
            </IconButton>
            <IconButton
                label="Bibliotek (Ctrl + Alt + B)"
                on={browser}
                onClick={() => set({ browser: !browser })}
            >
                <Library className={icon} />
            </IconButton>
            <input
                aria-label="Navn på låta"
                placeholder="Uten navn"
                maxLength={60}
                value={project.title}
                onChange={(e) => {
                    const title = e.target.value;
                    edit((p) => ({ ...p, title }), 'tittel');
                }}
                className="focus-ring h-9 w-28 min-w-20 shrink rounded-lg px-2 text-kort text-blekk hover:bg-band"
            />
            <IconButton label="Angre (Ctrl + Z)" disabled={!canUndo} onClick={undo}>
                <Undo2 className={icon} />
            </IconButton>
            {!tight && (
                <IconButton label="Gjør om igjen (Ctrl + Y)" disabled={!canRedo} onClick={redo}>
                    <Redo2 className={icon} />
                </IconButton>
            )}
            <div
                title="Bytt visning (Tab)"
                className="ml-1 flex shrink-0 rounded-full bg-pille p-0.5"
            >
                {(
                    [
                        ['rute', 'Rutenett'],
                        ['tid', 'Tidslinje'],
                    ] as const
                ).map(([id, name]) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={view === id}
                        onClick={() => view !== id && switchView()}
                        className={`focus-ring h-8 rounded-full px-3 text-under font-bold ${view === id ? 'bg-blekk text-white' : 'text-blekk'}`}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <span className="mx-auto" />
            {width >= 1440 && (
                <IconButton label="Til starten (Home)" onClick={() => seek(0)}>
                    <SkipBack className="size-4 fill-current" />
                </IconButton>
            )}
            <PlayButton />
            <RecordButton />
            <CatchButton />
            <LiveButton />
            <Place className="w-14" />
            {view === 'tid' ? (
                <IconButton
                    label="Gå i ring (Ctrl + L)"
                    on={project.loop.on}
                    onClick={() => edit((p) => ({ ...p, loop: { ...p.loop, on: !p.loop.on } }))}
                >
                    <Repeat className={icon} />
                </IconButton>
            ) : (
                <Picker
                    label="Når klippene starter"
                    value={String(project.quantum)}
                    onChange={(v) => edit((p) => ({ ...p, quantum: Number(v) }))}
                    options={QUANTUMS}
                    className="w-26"
                />
            )}
            <IconButton
                label="Metronom (O)"
                on={metronome}
                onClick={() => set({ metronome: !metronome })}
            >
                <Timer className={icon} />
            </IconButton>
            <Tempo key={project.bpm} project={project} tap={roomy} />
            <Picker
                label="Toneart. Alle toner flyttes med."
                value={project.key}
                onChange={(id) => edit((p) => changeKey(p, id))}
                options={KEYS.map(({ id, name }) => ({ id, label: name }))}
            />
            <span className="mx-auto" />

            {!tight && (
                <IconButton label="Spill med tastaturet (M)" on={keys} onClick={toggleKeys}>
                    <Piano className={icon} />
                </IconButton>
            )}
            {view === 'tid' && (
                <IconButton
                    label="Kurver: tegn hvordan lyden endrer seg (A)"
                    on={showCurves}
                    onClick={() => set({ showCurves: !showCurves })}
                >
                    <Spline className={icon} />
                </IconButton>
            )}
            <SizeButton />
            <IconButton label="Hjelp og snarveier (?)" onClick={onHelp}>
                <CircleHelp className={icon} />
            </IconButton>
            <button
                type="button"
                aria-label="Last ned"
                onClick={onExport}
                className="pressable focus-ring flex h-9 shrink-0 items-center gap-2 rounded-full bg-blekk px-4 text-under font-bold text-white"
            >
                <Download className="size-4" /> {roomy && 'Last ned'}
            </button>
            {!saved && <span className="text-under font-bold text-rose-700">Ikke lagret</span>}
        </div>
    );
}
