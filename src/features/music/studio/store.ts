import { create } from 'zustand';
import { saveProject } from './audioBank';
import { sync } from './engine';
import type { Project } from './model';

export type PanelId = 'rediger' | 'spill' | 'lyd' | 'lokker' | 'mikser';
export type Mode = 'stopp' | 'spiller' | 'teller' | 'opptak';

interface StudioState {
    project: Project | null;
    past: Project[];
    future: Project[];
    trackId: string | null;
    clipId: string | null;
    panel: PanelId;
    /** Punkter per slag på tidslinja. */
    zoom: number;
    /** Der avspillingen starter, i slag. */
    cursor: number;
    mode: Mode;
    metronome: boolean;
    showCurves: boolean;
    saved: boolean;
    /** Beskjed til eleven nederst på skjermen. */
    message: string | null;
}

export const useStudio = create<StudioState>(() => ({
    project: null,
    past: [],
    future: [],
    trackId: null,
    clipId: null,
    panel: 'lokker',
    zoom: 20,
    cursor: 0,
    mode: 'stopp',
    metronome: false,
    showCurves: false,
    saved: true,
    message: null,
}));

export const set = useStudio.setState;
export const get = useStudio.getState;

const HISTORY = 80;
const SAME_MOVE_MS = 900;
let lastKey = '';
let lastTime = 0;

/**
 * Den eneste veien til å endre prosjektet. Endringer med samme `key` tett etter hverandre
 * (en glider som dras) blir ett steg når eleven angrer.
 */
export function edit(change: (project: Project) => Project, key = ''): void {
    const { project, past } = get();
    if (!project) return;
    const next = change(project);
    if (next === project) return;
    const now = Date.now();
    const same = key !== '' && key === lastKey && now - lastTime < SAME_MOVE_MS;
    lastKey = key;
    lastTime = now;
    set({
        project: { ...next, changed: now },
        past: same ? past : [...past.slice(-HISTORY + 1), project],
        future: [],
    });
}

export function undo(): void {
    const { project, past, future } = get();
    const last = past[past.length - 1];
    if (!project || !last) return;
    lastKey = '';
    set({ project: last, past: past.slice(0, -1), future: [project, ...future] });
}

export function redo(): void {
    const { project, past, future } = get();
    if (!project || !future[0]) return;
    lastKey = '';
    set({ project: future[0], past: [...past, project], future: future.slice(1) });
}

let messageTimer = 0;
export function say(message: string): void {
    window.clearTimeout(messageTimer);
    set({ message });
    messageTimer = window.setTimeout(() => set({ message: null }), 6000);
}

/* --- Lagring og lyd følger prosjektet ------------------------------------------- */

const SAVE_DELAY = 700;
let saveTimer = 0;

export async function saveNow(): Promise<void> {
    window.clearTimeout(saveTimer);
    const { project } = get();
    if (!project) return;
    try {
        await saveProject(project);
        set({ saved: true });
    } catch {
        set({ saved: false });
        say('Maskinen klarte ikke å lagre. Last ned prosjektfila, så mister du ikke arbeidet.');
    }
}

useStudio.subscribe((state, before) => {
    if (!state.project || state.project === before.project) return;
    sync(state.project);
    if (state.project.id !== before.project?.id) return;
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => void saveNow(), SAVE_DELAY);
});

export function openProject(project: Project): void {
    lastKey = '';
    set({
        project,
        past: [],
        future: [],
        trackId: project.tracks[0]?.id ?? null,
        clipId: null,
        panel: 'lokker',
        cursor: 0,
        mode: 'stopp',
        showCurves: false,
        saved: true,
        message: null,
    });
}
