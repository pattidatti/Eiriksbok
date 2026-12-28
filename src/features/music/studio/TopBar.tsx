import { useRef, useState } from 'react';
import {
    ArrowLeft,
    CircleHelp,
    Download,
    Play,
    Redo2,
    Repeat,
    SkipBack,
    Spline,
    Square,
    Timer,
    Undo2,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { KEYS } from '../latverksted/theory';
import { record, seek, toggle } from './actions';
import { usePlayhead } from './hooks';
import { changeKey, clamp, MAX_BPM, MIN_BPM, setTempo, type Project } from './model';
import { IconButton, Picker } from './parts';
import { edit, redo, set, undo, useStudio } from './store';

interface TopBarProps {
    project: Project;
    onClose: () => void;
    onExport: () => void;
    onHelp: () => void;
}

export function TopBar({ project, onClose, onExport, onHelp }: TopBarProps) {
    const { mode, metronome, zoom, past, future, showCurves, saved } = useStudio();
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
        <div className="flex h-14 shrink-0 items-center gap-1.5 overflow-x-auto border-b border-linje px-2">
            <IconButton label="Tilbake til prosjektene" onClick={onClose}>
                <ArrowLeft className={icon} />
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
                className="focus-ring h-10 w-40 min-w-24 shrink rounded-lg px-2 text-kort text-blekk hover:bg-band"
            />
            <IconButton label="Angre (Ctrl + Z)" disabled={past.length === 0} onClick={undo}>
                <Undo2 className={icon} />
            </IconButton>
            <IconButton
                label="Gjør om igjen (Ctrl + Y)"
                disabled={future.length === 0}
                onClick={redo}
            >
                <Redo2 className={icon} />
            </IconButton>

            <span className="mx-auto" />
            <IconButton label="Til starten" onClick={() => seek(0)}>
                <SkipBack className="size-5 fill-current" />
            </IconButton>
            <IconButton
                label={mode === 'stopp' ? 'Spill' : 'Stopp'}
                onClick={toggle}
                className="size-12! bg-blekk text-white"
            >
                {mode === 'stopp' ? (
                    <Play className="size-6 fill-current" />
                ) : (
                    <Square className="size-5 fill-current" />
                )}
            </IconButton>
            <IconButton
                label={mode === 'opptak' ? 'Stopp opptaket' : 'Ta opp på sporet du har valgt'}
                onClick={() => void record()}
                className={
                    mode === 'opptak' || mode === 'teller'
                        ? 'animate-pulse bg-rose-600 text-white'
                        : 'bg-rose-100 text-rose-600 hover:bg-rose-200'
                }
            >
                <span className="size-4 rounded-full bg-current" />
            </IconButton>
            <span
                ref={place}
                role="status"
                aria-label="Takt og slag"
                className={`w-16 text-center text-xl font-extrabold tabular-nums ${mode === 'teller' ? 'text-rose-600' : 'text-blekk'}`}
            />
            <IconButton
                label="Gå i ring"
                on={project.loop.on}
                onClick={() => edit((p) => ({ ...p, loop: { ...p.loop, on: !p.loop.on } }))}
            >
                <Repeat className={icon} />
            </IconButton>
            <IconButton
                label="Metronom"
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

            <IconButton
                label="Volumkurver: tegn hvordan lyden stiger og synker"
                on={showCurves}
                onClick={() => set({ showCurves: !showCurves })}
            >
                <Spline className={icon} />
            </IconButton>
            <IconButton
                label="Vis mer av låta"
                disabled={zoom <= 6}
                onClick={() => set({ zoom: Math.max(6, zoom / 1.5) })}
            >
                <ZoomOut className={icon} />
            </IconButton>
            <IconButton
                label="Se nærmere"
                disabled={zoom >= 90}
                onClick={() => set({ zoom: Math.min(90, zoom * 1.5) })}
            >
                <ZoomIn className={icon} />
            </IconButton>
            <IconButton label="Hjelp" onClick={onHelp}>
                <CircleHelp className={icon} />
            </IconButton>
            <button
                type="button"
                onClick={onExport}
                className="pressable focus-ring flex h-10 shrink-0 items-center gap-2 rounded-full bg-blekk px-4 text-under font-bold text-white"
            >
                <Download className="size-4" /> Last ned
            </button>
            {!saved && <span className="text-under font-bold text-rose-700">Ikke lagret</span>}
        </div>
    );
}

function Tempo({ project }: { project: Project }) {
    const [text, setText] = useState(String(Math.round(project.bpm)));
    const save = () => {
        const bpm = clamp(Math.round(Number(text)) || project.bpm, MIN_BPM, MAX_BPM);
        setText(String(bpm));
        if (bpm !== project.bpm) edit((p) => setTempo(p, bpm));
    };
    return (
        <label
            title={`Tempo, slag i minuttet (${MIN_BPM}-${MAX_BPM})`}
            className="flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-linje pr-3 pl-1 text-under font-bold text-blekk"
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
                className="w-14 rounded-full bg-transparent text-center outline-none focus:bg-band"
            />
            bpm
        </label>
    );
}
