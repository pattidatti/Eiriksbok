import { create } from 'zustand';
import { saveProject } from './audioBank';
import { backToArrangement, sync } from './engine';
import { whenStretched } from './stretch';
import type { Project } from './model';
import type { Range } from './range';
import { layoutNow } from './screen';

export type PanelId = 'klosser' | 'klipp' | 'enheter' | 'tangenter';
export type Mode = 'stopp' | 'spiller' | 'teller' | 'opptak';

export type ShelfId =
    'beats' | 'bass' | 'akkorder' | 'melodi' | 'lyder' | 'sett' | 'effekter' | 'mine';

export interface MenuItem {
    label: string;
    keys?: string;
    run: () => void;
    disabled?: boolean;
}
export interface MenuState {
    x: number;
    y: number;
    /** null er en skillelinje. */
    items: (MenuItem | null)[];
    colors?: (color: number) => void;
}
/** Effektvelgeren: hvor den vises, og hvor effekten skal ligge. */
export interface PickerState {
    x: number;
    y: number;
    /** Sporet, eller hele låta. */
    owner: string;
    index?: number;
    /** Effekten som skal byttes ut. */
    replace?: string;
}
/** Vinduet som ligger over låta. */
export type Sheet =
    | { id: 'form' }
    | { id: 'oppdrag' }
    | { id: 'finn' }
    | { id: 'etter'; scene: number; clipId?: string };

export interface Renaming {
    title: string;
    name: string;
    save: (name: string) => void;
}

interface StudioState {
    project: Project | null;
    past: Project[];
    future: Project[];
    trackId: string | null;
    clipId: string | null;
    /** Rutenettet med klipp, eller tidslinja. */
    view: 'rute' | 'tid';
    panel: PanelId | null;
    panelHeight: number;
    browser: boolean;
    /** Ruta eleven står på i rutenettet. */
    scene: number;
    /** Ruta eleven vil fylle fra biblioteket på mobil. */
    aim: { trackId: string; scene: number } | null;
    /** Området eleven har merket på tidslinja. */
    range: Range | null;
    /** Bokstavtastene er tangenter. */
    keys: boolean;
    /** Båndet som er valgt i EQ-en. */
    eqBand: number;
    /** Trommen som er valgt i trommesettet. */
    pad: number;
    octave: number;
    velocity: number;
    draw: boolean;
    /** Opptak rett inn i en rute. */
    slotRecording: { trackId: string; scene: number } | null;
    /** Hvilken kurve som vises på hvert spor. */
    curveOf: Record<string, string>;
    /** Teller opp når klipp startes i rutenettet, så knappene tegnes på nytt. */
    launches: number;
    /** Punkter per slag på tidslinja. */
    zoom: number;
    /** Tidslinja blar med når låta spiller. Skrus av når eleven blar selv. */
    follow: boolean;
    /** Der avspillingen starter, i slag. */
    cursor: number;
    mode: Mode;
    metronome: boolean;
    showCurves: boolean;
    saved: boolean;
    /** Eleven har spilt eller skrudd på noe som kan fanges. */
    canCatch: boolean;
    mixer: boolean;
    /** Hvor tastene virker: i klippet nederst, eller i rutenettet og tidslinja. */
    focus: 'hoved' | 'panel';
    /** Akkordrekka løkkene følger. */
    progression: string;
    /** Kategorien som er åpen i biblioteket. */
    shelf: ShelfId;
    /** Hør smakebiter med en gang i biblioteket. */
    listen: boolean;
    /** Tastene gir bare toner som passer i tonearten. */
    onlyKey: boolean;
    menu: MenuState | null;
    picker: PickerState | null;
    sheet: Sheet | null;
    /** Oppdraget eleven holder på med, og låta slik den var da det startet. */
    mission: { id: string; before: Project } | null;
    renaming: Renaming | null;
    /** Beskjed til eleven nederst på skjermen. */
    message: string | null;
}

export const useStudio = create<StudioState>(() => ({
    project: null,
    past: [],
    future: [],
    trackId: null,
    clipId: null,
    view: 'rute',
    panel: null,
    panelHeight: 300,
    browser: true,
    scene: 0,
    aim: null,
    range: null,
    keys: false,
    eqBand: 1,
    pad: 0,
    octave: 4,
    velocity: 0.8,
    draw: true,
    slotRecording: null,
    curveOf: {},
    launches: 0,
    zoom: 20,
    follow: true,
    cursor: 0,
    mode: 'stopp',
    metronome: false,
    showCurves: false,
    saved: true,
    canCatch: false,
    mixer: true,
    focus: 'hoved',
    progression: 'pop',
    shelf: 'beats',
    listen: true,
    onlyKey: false,
    menu: null,
    picker: null,
    sheet: null,
    mission: null,
    renaming: null,
    message: null,
}));

export const set = useStudio.setState;
export const get = useStudio.getState;

// På en liten skjerm er det plass til ett felt om gangen. Åpnes et panel, viker biblioteket.
// Byttes visningen, kommer låta fram igjen på mobil.
useStudio.subscribe((now, before) => {
    const layout = layoutNow();
    if (layout === 'bred') return;
    if (now.panel && now.panel !== before.panel && now.browser) return set({ browser: false });
    const song = now.view !== before.view || (now.showCurves && !before.showCurves);
    if (song && layout !== 'fold' && (now.panel || now.browser)) {
        set({ panel: null, browser: false, aim: null });
    }
});

/** Viser et av feltene nederst. På en liten skjerm viker biblioteket for det. */
export const showPanel = (panel: PanelId) =>
    set({ panel, ...(layoutNow() !== 'bred' && { browser: false }) });

/** Kalles for hver endring, med prosjektet før og etter. */
let onEdit: (before: Project, after: Project) => void = () => undefined;
export const watchEdits = (look: typeof onEdit) => void (onEdit = look);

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
    // Et verktøy er ett steg så lenge det er åpent, uansett hvor lenge eleven prøver seg fram.
    const patient = key.startsWith('verktøy');
    const same = key !== '' && key === lastKey && (patient || now - lastTime < SAME_MOVE_MS);
    lastKey = key;
    lastTime = now;
    set({
        project: { ...next, changed: now },
        past: same ? past : [...past.slice(-HISTORY + 1), project],
        future: [],
    });
    onEdit(project, next);
}

export function undo(): void {
    const { project, past, future } = get();
    const last = past[past.length - 1];
    if (!project || !last) return;
    lastKey = '';
    set({
        project: last,
        past: past.slice(0, -1),
        future: [project, ...future],
        range: null,
        progression: last.progression ?? get().progression,
    });
}

export function redo(): void {
    const { project, past, future } = get();
    if (!project || !future[0]) return;
    lastKey = '';
    set({
        project: future[0],
        progression: future[0].progression ?? get().progression,
        past: [...past, project],
        future: future.slice(1),
        range: null,
    });
}

let messageTimer = 0;
let saidAt = 0;
export function say(message: string): void {
    saidAt = Date.now();
    window.clearTimeout(messageTimer);
    set({ message });
    messageTimer = window.setTimeout(() => set({ message: null }), 6000);
}

// Gjør eleven noe nytt, er beskjeden gammel. Et lite øyeblikk får den stå uansett.
useStudio.subscribe((now, before) => {
    if (!now.message || now.message !== before.message || Date.now() - saidAt < 800) return;
    if (now.project !== before.project || now.launches !== before.launches) set({ message: null });
});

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

// En strukket lyd er klar. Neste steg i avspillingen tar den i bruk.
whenStretched(() => {
    const { project } = get();
    if (project) sync(project);
});

export function openProject(project: Project): void {
    lastKey = '';
    backToArrangement();
    set({
        project,
        past: [],
        future: [],
        trackId: project.tracks[0]?.id ?? null,
        clipId: null,
        view: 'rute',
        panel: null,
        browser: layoutNow() === 'bred' && get().browser,
        aim: null,
        progression: project.progression ?? 'pop',
        scene: 0,
        range: null,
        keys: false,
        slotRecording: null,
        curveOf: {},
        canCatch: false,
        cursor: 0,
        mode: 'stopp',
        showCurves: false,
        saved: true,
        focus: 'hoved',
        menu: null,
        picker: null,
        sheet: null,
        mission: null,
        renaming: null,
        message: null,
    });
}
