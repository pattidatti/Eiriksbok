import { useRef, useState } from 'react';
import {
    ArrowLeft,
    CircleHelp,
    CornerUpLeft,
    Download,
    Library,
    Piano,
    Play,
    Redo2,
    Repeat,
    SkipBack,
    Spline,
    Square,
    Timer,
    Undo2,
} from 'lucide-react';
import { KEYS } from '../latverksted/theory';
import { followTimeline, record, seek, toggle } from './actions';
import { liveTracks } from './engine';
import { usePlayhead } from './hooks';
import { changeKey, clamp, MAX_BPM, MIN_BPM, setTempo, type Project } from './model';
import { IconButton, Picker } from './parts';
import { switchView, toggleKeys } from './shortcuts';
import { edit, redo, set, undo, useStudio } from './store';

interface TopBarProps {
    project: Project;
    onClose: () => void;
    onExport: () => void;
    onHelp: () => void;
}

const QUANTUMS = [
    { id: '4', label: 'Hel takt' },
    { id: '8', label: '2 takter' },
    { id: '1', label: '1 slag' },
    { id: '0.5', label: '1/8' },
    { id: '0.25', label: '1/16' },
    { id: '0', label: 'Med en gang' },
];

export function TopBar({ project, onClose, onExport, onHelp }: TopBarProps) {
    const mode = useStudio((s) => s.mode);
    const view = useStudio((s) => s.view);
    const metronome = useStudio((s) => s.metronome);
    const showCurves = useStudio((s) => s.showCurves);
    const keys = useStudio((s) => s.keys);
    const browser = useStudio((s) => s.browser);
    const saved = useStudio((s) => s.saved);
    const canUndo = useStudio((s) => s.past.length > 0);
    const canRedo = useStudio((s) => s.future.length > 0);
    // Tegnes på nytt når noe startes i rutenettet.
    useStudio((s) => s.launches);
    const live = liveTracks().size > 0;
    const place = useRef<HTMLSpanElement>(null);
    const icon = 'size-5';

    usePlayhead((beat) => {
        if (!place.current) return;
        const counting = beat < useStudio.getState().cursor && mode === 'teller';
        const at = Math.floor(beat + 1e-6);
        place.current.textContent = counting
            ? String(clamp(5 - Math.ceil(useStudio.getState().cursor - beat), 1, 4))
            : `${Math.floor(at / 4) + 1}.${(at % 4) + 1}`;
    });

    return (
        <div className="flex h-12 shrink-0 items-center gap-1 overflow-x-auto border-b border-linje px-2">
            <IconButton label="Tilbake til prosjektene" onClick={onClose}>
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
            <IconButton label="Gjør om igjen (Ctrl + Y)" disabled={!canRedo} onClick={redo}>
                <Redo2 className={icon} />
            </IconButton>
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
            <IconButton label="Til starten (Home)" onClick={() => seek(0)}>
                <SkipBack className="size-4 fill-current" />
            </IconButton>
            <IconButton
                label={mode === 'stopp' ? 'Spill (mellomrom)' : 'Stopp (mellomrom)'}
                onClick={() => toggle()}
                className="size-10! bg-blekk text-white"
            >
                {mode === 'stopp' ? (
                    <Play className="size-5 fill-current" />
                ) : (
                    <Square className="size-4 fill-current" />
                )}
            </IconButton>
            <IconButton
                label={
                    mode === 'opptak'
                        ? 'Stopp opptaket (R)'
                        : view === 'rute'
                          ? 'Ta opp det du starter i rutenettet, til tidslinja (R)'
                          : 'Ta opp på sporet du har valgt (R)'
                }
                onClick={() => void record()}
                className={
                    mode === 'opptak' || mode === 'teller'
                        ? 'animate-pulse bg-rose-600 text-white'
                        : 'bg-rose-100 text-rose-600 hover:bg-rose-200'
                }
            >
                <span className="size-4 rounded-full bg-current" />
            </IconButton>
            {live && (
                <button
                    type="button"
                    onClick={followTimeline}
                    title="Rutenettet styrer noen spor nå. Trykk for å høre tidslinja igjen (F10)."
                    className="pressable focus-ring flex h-9 shrink-0 items-center gap-1 rounded-full bg-korall px-3 text-under font-bold whitespace-nowrap text-blekk"
                >
                    <CornerUpLeft className="size-4" /> Tilbake
                </button>
            )}
            <span
                ref={place}
                role="status"
                aria-label="Takt og slag"
                className={`w-14 shrink-0 text-center text-xl font-extrabold tabular-nums ${mode === 'teller' ? 'text-rose-600' : 'text-blekk'}`}
            />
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
            <Tempo key={project.bpm} project={project} />
            <Picker
                label="Toneart. Alle toner flyttes med."
                value={project.key}
                onChange={(id) => edit((p) => changeKey(p, id))}
                options={KEYS.map(({ id, name }) => ({ id, label: name }))}
            />
            <span className="mx-auto" />

            <IconButton label="Spill med tastaturet (M)" on={keys} onClick={toggleKeys}>
                <Piano className={icon} />
            </IconButton>
            {view === 'tid' && (
                <IconButton
                    label="Kurver: tegn hvordan lyden endrer seg (A)"
                    on={showCurves}
                    onClick={() => set({ showCurves: !showCurves })}
                >
                    <Spline className={icon} />
                </IconButton>
            )}
            <IconButton label="Hjelp og snarveier (?)" onClick={onHelp}>
                <CircleHelp className={icon} />
            </IconButton>
            <button
                type="button"
                onClick={onExport}
                className="pressable focus-ring flex h-9 shrink-0 items-center gap-2 rounded-full bg-blekk px-4 text-under font-bold text-white"
            >
                <Download className="size-4" /> Last ned
            </button>
            {!saved && <span className="text-under font-bold text-rose-700">Ikke lagret</span>}
        </div>
    );
}

/** Snitt av de siste trykkene. En pause på to sekunder starter forfra. */
let taps: number[] = [];
function tapTempo(): number | null {
    const now = performance.now();
    if (now - (taps[taps.length - 1] ?? 0) > 2000) taps = [];
    taps = [...taps.slice(-7), now];
    return taps.length < 3 ? null : (60_000 * (taps.length - 1)) / (now - taps[0]);
}

function Tempo({ project }: { project: Project }) {
    const [text, setText] = useState(String(Math.round(project.bpm)));
    const save = () => {
        const bpm = clamp(Math.round(Number(text)) || project.bpm, MIN_BPM, MAX_BPM);
        setText(String(bpm));
        if (bpm !== project.bpm) edit((p) => setTempo(p, bpm));
    };
    return (
        <div
            title={`Tempo, slag i minuttet (${MIN_BPM}-${MAX_BPM})`}
            className="flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-linje pl-1 text-under font-bold text-blekk"
        >
            <input
                type="number"
                aria-label="Tempo"
                min={MIN_BPM}
                max={MAX_BPM}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={save}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                }}
                className="w-12 rounded-full bg-transparent text-center outline-none focus:bg-band"
            />
            <button
                type="button"
                title="Trykk i takt flere ganger for å sette tempoet"
                onClick={() => {
                    const bpm = tapTempo();
                    if (bpm === null) return;
                    edit((p) => setTempo(p, clamp(Math.round(bpm), MIN_BPM, MAX_BPM)), 'tapp');
                }}
                className="focus-ring h-full rounded-r-full bg-pille px-2.5 hover:bg-valgt"
            >
                Tapp
            </button>
        </div>
    );
}
