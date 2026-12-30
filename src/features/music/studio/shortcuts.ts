import {
    addScene,
    addTrack,
    capture,
    copy,
    cut,
    deactivate,
    duplicate,
    emptyClip,
    freezeSelected,
    flipTrack,
    followTimeline,
    join,
    launchClip,
    launchScene,
    loopSelection,
    nudge,
    paste,
    record,
    remove,
    seek,
    selectAll,
    selectTrack,
    split,
    stopTrack,
    toggle,
    trackOf,
} from './actions';
import { rollBlock, rollScene, stepBlock } from './blocks/place';
import { keyDown, shiftOctave, shiftVelocity } from './keyboard';
import { renameClip, renameTrack } from './menus';
import { clamp, findClip, projectEnd } from './model';
import { sampleSounds, stopAudition } from './engine';
import { changeScale, setScale } from './size';
import { flipTheme } from './theme';
import { edit, get, redo, saveNow, say, set, undo } from './store';

/** Lista i hjelpen. De samme tastene som i Ableton Live, der nettleseren lar oss bruke dem. */
export const SHORTCUTS: { title: string; keys: [string, string][] }[] = [
    {
        title: 'Spill og opptak',
        keys: [
            ['Mellomrom', 'Spill og stopp'],
            ['Shift + mellomrom', 'Fortsett der du stoppet'],
            ['Home', 'Til starten'],
            ['F9 eller R', 'Ta opp'],
            ['N', 'Fang det du nettopp spilte eller skrudde på'],
            ['O', 'Metronom'],
            ['Ctrl + L', 'Spill det du har merket, i ring'],
            ['F10 eller Shift + F', 'Tilbake til tidslinja'],
            ['Ctrl + 6, 7, 8, 9, 0', 'Klipp starter på 1/16, 1/8, 1/4, hel takt, med en gang'],
        ],
    },
    {
        title: 'Vinduer',
        keys: [
            ['Tab', 'Bytt mellom rutenett og tidslinje'],
            ['Shift + Tab', 'Bytt mellom klipp og enheter'],
            ['Ctrl + Alt + B', 'Biblioteket'],
            ['Ctrl + K', 'Finn alt: skriv hva du vil gjøre'],
            ['Ctrl + F', 'Søk i biblioteket'],
            ['Q', 'Finn en annen lyd til sporet'],
            ['K', 'Bygg med klosser'],
            ['Pil til siden', 'Bla i klossene når feltet er åpent'],
            ['T', 'Prøv en tilfeldig kloss'],
            ['Shift + K', 'Nye klosser i hele raden'],
            ['Ctrl + Alt + M', 'Mikseren'],
            ['Ctrl + Alt + + og -', 'Gjør alt i Studio større eller mindre'],
            ['Ctrl + Alt + 0', 'Vanlig størrelse'],
            ['Shift + D', 'Bytt mellom lyst og mørkt'],
            ['Ctrl + Alt + 3 og 4', 'Klipp og enheter'],
            ['?', 'Denne lista'],
        ],
    },
    {
        title: 'Redigere',
        keys: [
            ['Ctrl + Z og Y', 'Angre og gjør om igjen'],
            ['Ctrl + X, C og V', 'Klipp ut, kopier og lim inn'],
            ['Ctrl + D', 'Lag kopi rett etter'],
            ['Delete', 'Slett'],
            ['Ctrl + E', 'Del ved streken'],
            ['Ctrl + J', 'Slå sammen'],
            ['Ctrl + A', 'Merk alt'],
            ['Ctrl + R', 'Gi navn'],
            ['Ctrl + Shift + M', 'Nytt tomt klipp'],
            ['Ctrl + Shift + F', 'Frys klippet til lyd, så du kan snu og vrenge det'],
            ['0', 'Skru klippet av og på'],
            ['Piltaster', 'Flytt det du har merket, eller velg et annet spor'],
        ],
    },
    {
        title: 'Spor og scener',
        keys: [
            ['Enter', 'Start klippet du står på'],
            ['Shift + Enter', 'Start hele scenen'],
            ['Ctrl + Enter', 'Stopp klippet på sporet'],
            ['Ctrl + I', 'Ny scene'],
            ['Ctrl + Shift + I', 'Lag scene av det som spiller nå'],
            ['1 til 8, eller F1 til F8', 'Skru spor av og på'],
            ['S', 'Hør bare dette sporet'],
            ['Alt + T', 'Nytt lydspor'],
            ['Alt + Shift + T', 'Nytt instrumentspor'],
        ],
    },
    {
        title: 'Tidslinja',
        keys: [
            ['Shift + klikk', 'Utvid det du har merket'],
            ['Ctrl + dra', 'Dra ut en kopi'],
            ['Alt + dra', 'Flytt uten rutenett'],
            ['Z og X', 'Zoom inn på det du har merket, og tilbake'],
            ['W', 'Se hele låta'],
            ['+ og -', 'Zoom'],
            ['Dra i taktlinja', 'Ned og opp zoomer, til siden blar'],
            ['Hjulet', 'Bla. Ctrl zoomer, Shift blar til siden, Alt gir høyere spor'],
            ['Midterste museknapp', 'Dra hele tidslinja'],
            ['A', 'Vis kurver'],
        ],
    },
    {
        title: 'Toner',
        keys: [
            ['B', 'Tegn toner'],
            ['Shift + dra', 'Merk flere toner'],
            ['Piler opp og ned', 'Flytt toner. Med Shift: en oktav'],
            ['Piler til siden', 'Flytt i tid. Med Shift: lengre og kortere'],
            ['Ctrl + pil opp og ned', 'Sterkere og svakere'],
            ['Ctrl + U', 'Rett opp rytmen'],
            ['Ctrl + 1 og 2', 'Smalere og bredere ruter'],
            ['Ctrl + 3', 'Trioler'],
            ['K', 'Bare toner i tonearten'],
        ],
    },
    {
        title: 'Tangenter på tastaturet',
        keys: [
            ['M', 'Skru tangentene av og på'],
            ['A til Æ', 'Spill. Raden over er de svarte tangentene'],
            ['Z og X', 'Oktav ned og opp'],
            ['C og V', 'Svakere og sterkere anslag'],
            ['Shift + bokstav', 'Den vanlige snarveien mens tangentene er på'],
        ],
    },
];

export const toggleKeys = () =>
    set({ keys: !get().keys, ...(!get().keys && { panel: 'tangenter' as const }) });

export const switchView = () =>
    set({ view: get().view === 'rute' ? 'tid' : 'rute', clipId: null, range: null });

export function findSounds(): void {
    set({ browser: true });
    window.setTimeout(() => {
        const field = document.querySelector<HTMLInputElement>('[data-sok]');
        field?.focus();
        field?.select();
    });
}

/** Åpner biblioteket på det som kan byttes ut på sporet. */
export function hotSwap(): void {
    const track = trackOf(get().trackId);
    set({ browser: true, shelf: track?.kind === 'drums' ? 'sett' : 'lyder' });
    window.setTimeout(() => document.querySelector<HTMLElement>('[data-hylle]')?.focus());
}

let zoomBefore: number | null = null;
function zoomTo(from: number, to: number) {
    const box = document.querySelector<HTMLElement>('[data-tidslinje]');
    if (!box) return;
    zoomBefore = get().zoom;
    const zoom = clamp((box.clientWidth - 260) / Math.max(1, to - from), 2, 160);
    set({ zoom });
    window.setTimeout(() => (box.scrollLeft = from * zoom - 10));
}

const GRID_QUANTUM: Record<string, number> = {
    Digit6: 0.25,
    Digit7: 0.5,
    Digit8: 1,
    Digit9: 4,
    Digit0: 0,
};

function rename() {
    const { project, clipId, trackId } = get();
    const found = findClip(project, clipId);
    const track = trackOf(trackId);
    if (found) renameClip(found.clip);
    else if (track) renameTrack(track);
}

function withCtrl(e: KeyboardEvent): (() => void) | undefined {
    const { shiftKey, altKey, code } = e;
    if (altKey) {
        if (e.key === '+' || e.key === '=' || code === 'NumpadAdd') return () => changeScale(1);
        if (e.key === '-' || code === 'NumpadSubtract') return () => changeScale(-1);
        return {
            Digit0: () => setScale(1),
            KeyB: () => set({ browser: !get().browser }),
            KeyM: () => set({ mixer: !get().mixer }),
            Digit3: () => set({ panel: get().panel === 'klipp' ? null : 'klipp' }),
            Digit4: () => set({ panel: get().panel === 'enheter' ? null : 'enheter' }),
        }[code];
    }
    if (shiftKey) {
        return {
            KeyZ: redo,
            KeyM: () => {
                const { trackId } = get();
                if (trackId) emptyClip(trackId);
            },
            KeyI: () => addScene(true),
            KeyF: freezeSelected,
            F9: () => {
                set({ view: 'rute' });
                void record();
            },
        }[code];
    }
    if (code in GRID_QUANTUM) {
        return () => edit((p) => ({ ...p, quantum: GRID_QUANTUM[code] }));
    }
    return {
        KeyZ: undo,
        KeyY: redo,
        KeyX: cut,
        KeyC: copy,
        KeyV: paste,
        KeyD: duplicate,
        KeyA: selectAll,
        KeyE: split,
        KeyJ: join,
        KeyL: loopSelection,
        KeyR: rename,
        KeyF: findSounds,
        KeyK: () => set({ sheet: { id: 'finn' } }),
        KeyI: () => addScene(),
        KeyS: () => {
            void saveNow();
            say('Lagret på denne maskinen.');
        },
        Enter: () => {
            const { trackId } = get();
            if (trackId) stopTrack(trackId);
        },
    }[code];
}

function arrows(e: KeyboardEvent): (() => void) | undefined {
    const { view, project, scene, trackId, range } = get();
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    const down = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!project || (!side && !down)) return undefined;
    // I feltet med klosser blar pilene til siden. Opp og ned bytter fortsatt rad.
    const { panel, focus } = get();
    if (side && panel === 'klosser' && focus === 'panel') return () => stepBlock(side);
    if (view === 'rute') {
        if (side) return () => selectTrack(side);
        const next = clamp(scene + down!, 0, project.scenes.length - 1);
        return () => set({ scene: next, clipId: trackOf(trackId)?.slots[next]?.id ?? null });
    }
    if (down) return () => selectTrack(down);
    const step = side! * (e.shiftKey ? 4 : 1);
    if (range && range.to > range.from) return () => nudge(step);
    return () => seek(Math.max(0, get().cursor + step));
}

function plain(e: KeyboardEvent): (() => void) | undefined {
    const { trackId, scene, view, range, project, zoom } = get();
    const { code, shiftKey } = e;
    const number = /^(?:F|Digit)([1-8])$/.exec(code);
    if (number && !shiftKey) {
        return () => flipTrack(project?.tracks[Number(number[1]) - 1]?.id ?? null, 'mute');
    }
    if (e.key === '?') return () => window.dispatchEvent(new Event('studio-hjelp'));
    if (e.key === '+') return () => set({ zoom: Math.min(160, zoom * 1.4) });
    if (e.key === '-') return () => set({ zoom: Math.max(2, zoom / 1.4) });
    if (shiftKey && code === 'KeyF') return followTimeline;
    if (code === 'Enter') {
        if (view !== 'rute') return undefined;
        return () => (shiftKey || !trackId ? launchScene(scene) : launchClip(trackId, scene));
    }
    return {
        KeyR: () => void record(),
        F9: () => void record(),
        F10: followTimeline,
        KeyN: capture,
        KeyD: () => shiftKey && flipTheme(),
        KeyO: () => set({ metronome: !get().metronome }),
        KeyS: () => flipTrack(trackId, 'solo'),
        KeyA: () => set({ showCurves: !get().showCurves, view: 'tid' }),
        KeyB: () => set({ draw: !get().draw }),
        KeyQ: hotSwap,
        KeyK: () => {
            if (shiftKey) return get().view === 'rute' ? rollScene() : undefined;
            const open = get().panel === 'klosser';
            set({ panel: open ? null : 'klosser', focus: open ? 'hoved' : 'panel' });
        },
        KeyT: () => get().panel === 'klosser' && rollBlock(),
        KeyW: () => zoomTo(0, Math.max(16, projectEnd(project!))),
        KeyZ: () => range && range.to > range.from && zoomTo(range.from, range.to),
        KeyX: () => zoomBefore && set({ zoom: zoomBefore }),
        Digit0: deactivate,
        Home: () => seek(0),
        Delete: remove,
        Backspace: remove,
    }[code];
}

export function onShortcut(e: KeyboardEvent): void {
    const { target } = e;
    const typing =
        (target instanceof HTMLInputElement && target.type !== 'range') ||
        target instanceof HTMLSelectElement;
    if (typing || document.querySelector('dialog[open], :popover-open')) return;
    const run = (action?: () => unknown) => {
        if (!action) return;
        e.preventDefault();
        action();
    };
    const control = target instanceof HTMLButtonElement;
    if (get().menu) {
        if (e.key === 'Escape') run(() => set({ menu: null }));
        return;
    }
    if (e.altKey && !e.ctrlKey && e.code === 'KeyT') {
        return run(() => (e.shiftKey ? addTrack('synth', 'piano') : addTrack('audio', '')));
    }
    if (e.ctrlKey || e.metaKey) return run(withCtrl(e));
    if (e.altKey) return;
    if (e.key === 'Tab') {
        // Den som går med Tab fra knapp til knapp, skal fortsatt kunne det.
        if (control) return;
        if (!e.shiftKey) return run(switchView);
        return run(() => set({ panel: get().panel === 'klipp' ? 'enheter' : 'klipp' }));
    }
    if (e.key === ' ') {
        if (control) return;
        if (e.repeat) return run(() => undefined);
        // Lytter eleven til en smakebit, er det den som skal stoppe. Opptak stoppes alltid.
        const { mode } = get();
        if (sampleSounds() && (mode === 'stopp' || mode === 'spiller')) return run(stopAudition);
        return run(() => toggle(e.shiftKey));
    }
    if (e.key === 'Escape') return run(() => set({ range: null, clipId: null }));
    if (control && e.key === 'Enter') return;
    const { keys } = get();
    if (e.code === 'KeyM' && !e.repeat) return run(toggleKeys);
    if (keys && !e.shiftKey && /^(Key|Semicolon|Quote)/.test(e.code)) {
        if (e.repeat) return e.preventDefault();
        const change = {
            KeyZ: () => shiftOctave(-1),
            KeyX: () => shiftOctave(1),
            KeyC: () => shiftVelocity(-0.1),
            KeyV: () => shiftVelocity(0.1),
        }[e.code];
        if (change) return run(change);
        if (keyDown(e.code)) return e.preventDefault();
        // Bokstaver som ikke er tangenter, virker som vanlig.
        if (!['KeyB', 'KeyN', 'KeyQ', 'KeyR'].includes(e.code)) return;
    }
    const arrow = arrows(e);
    if (arrow) return run(arrow);
    if (!e.repeat || e.key === '+' || e.key === '-') run(plain(e));
}
