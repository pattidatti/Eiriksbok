import type { MouseEvent } from 'react';
import {
    addTrack,
    clipToInstrument,
    copy,
    cut,
    deactivate,
    deleteTrack,
    duplicate,
    duplicateTrack,
    emptyClip,
    freezeClip,
    join,
    launchScene,
    loopSelection,
    moveTrack,
    paste,
    recordSlot,
    remove,
    selectClip,
    split,
} from './actions';
import type { Param } from './devices';
import { mapClip, mapTrack, newId, type Clip, type Track } from './model';
import { showPanel, edit, get, set, type MenuItem } from './store';

/* Høyreklikk-menyene. Hver linje viser snarveien, så eleven lærer den underveis. */

export function renameClip(clip: Clip): void {
    set({
        renaming: {
            title: 'Navn på klippet',
            name: clip.name,
            save: (name) => edit((p) => mapClip(p, clip.id, (c) => ({ ...c, name }))),
        },
    });
}

export function renameTrack(track: Track): void {
    set({
        renaming: {
            title: 'Navn på sporet',
            name: track.name,
            save: (name) =>
                name.trim() && edit((p) => mapTrack(p, track.id, (t) => ({ ...t, name }))),
        },
    });
}

export function renameScene(scene: number): void {
    set({
        renaming: {
            title: 'Navn på scenen',
            name: get().project?.scenes[scene] ?? '',
            save: (name) =>
                edit((p) => ({
                    ...p,
                    scenes: p.scenes.map((old, i) => (i === scene ? name : old)),
                })),
        },
    });
}

const show = (event: MouseEvent, items: (MenuItem | null)[], colors?: (color: number) => void) => {
    event.preventDefault();
    event.stopPropagation();
    set({ menu: { x: event.clientX, y: event.clientY, items, colors } });
};

/** Høyreklikk på en knott: la en kurve styre den. */
export function paramMenu(
    event: MouseEvent,
    track: Track,
    deviceId: string,
    param: Param,
    reset: () => void,
    { canCurve = true, extra = [] }: { canCurve?: boolean; extra?: MenuItem[] } = {}
): void {
    const id = `${deviceId}.${param.id}`;
    show(event, [
        {
            label: 'Styr med en kurve',
            disabled: !canCurve,
            run: () =>
                set((s) => ({
                    view: 'tid',
                    showCurves: true,
                    curveOf: { ...s.curveOf, [track.id]: id },
                })),
        },
        {
            label: 'Slett kurven',
            disabled: !track.curves[id],
            run: () =>
                edit((p) =>
                    mapTrack(p, track.id, (t) => {
                        const curves = { ...t.curves };
                        delete curves[id];
                        return { ...t, curves };
                    })
                ),
        },
        { label: 'Nullstill', keys: 'dobbeltklikk', run: reset },
        ...(extra.length > 0 ? [null, ...extra] : []),
    ]);
}

export function clipMenu(event: MouseEvent, track: Track, clip: Clip, scene: number | null): void {
    const { range, clipId } = get();
    // Høyreklikk inne i et merket område gjelder hele området.
    const inside = range?.tracks.includes(track.id) && clipId === null;
    if (!inside) selectClip(track, clip, scene);
    const onTime = scene === null;
    show(event, [
        { label: 'Åpne', keys: 'dobbeltklikk', run: () => set({ panel: 'klipp' }) },
        ...(clip.audio
            ? []
            : [{ label: 'Bytt kloss', keys: 'K', run: () => showPanel('klosser') }]),
        { label: 'Gi navn', keys: 'Ctrl R', run: () => renameClip(clip) },
        null,
        { label: 'Klipp ut', keys: 'Ctrl X', run: cut },
        { label: 'Kopier', keys: 'Ctrl C', run: copy },
        { label: 'Lag kopi', keys: 'Ctrl D', run: duplicate },
        { label: clip.off ? 'Skru på' : 'Skru av', keys: '0', run: deactivate },
        ...(onTime
            ? [
                  null,
                  { label: 'Del ved streken', keys: 'Ctrl E', run: split },
                  ...(track.kind === 'audio'
                      ? []
                      : [{ label: 'Slå sammen', keys: 'Ctrl J', run: join }]),
                  { label: 'Spill dette i ring', keys: 'Ctrl L', run: loopSelection },
              ]
            : [
                  {
                      label: 'Hva skjer etterpå?',
                      run: () => set({ sheet: { id: 'etter', scene, clipId: clip.id } }),
                  },
              ]),
        ...(clip.audio
            ? [null, { label: 'Lag instrument av lyden', run: () => clipToInstrument(clip) }]
            : [
                  null,
                  {
                      label: 'Frys til lyd',
                      keys: 'Ctrl Shift F',
                      run: () => void freezeClip(track, clip, scene),
                  },
              ]),
        null,
        { label: 'Slett', keys: 'Delete', run: remove },
    ]);
}

export function trackMenu(event: MouseEvent, track: Track): void {
    set({ trackId: track.id });
    show(
        event,
        [
            { label: 'Gi navn', keys: 'Ctrl R', run: () => renameTrack(track) },
            { label: 'Lag kopi av sporet', run: () => duplicateTrack(track.id) },
            { label: 'Flytt til venstre eller opp', run: () => moveTrack(track.id, -1) },
            { label: 'Flytt til høyre eller ned', run: () => moveTrack(track.id, 1) },
            null,
            { label: 'Slett sporet', run: () => deleteTrack(track.id) },
        ],
        (color) => edit((p) => mapTrack(p, track.id, (t) => ({ ...t, color })))
    );
}

export function newTrackMenu(event: MouseEvent): void {
    show(event, [
        { label: 'Trommer', run: () => addTrack('drums', 'band') },
        { label: 'Instrument', run: () => addTrack('synth', 'piano') },
        { label: 'Mikrofon', run: () => addTrack('audio', '') },
    ]);
}

export function emptyMenu(event: MouseEvent, track: Track, at?: number, scene?: number): void {
    set({ trackId: track.id, ...(scene !== undefined && { scene, clipId: null }) });
    if (at !== undefined) set({ cursor: at });
    show(event, [
        {
            label: 'Nytt tomt klipp',
            keys: 'Ctrl Shift M',
            disabled: track.kind === 'audio',
            run: () => emptyClip(track.id, at),
        },
        { label: 'Lim inn', keys: 'Ctrl V', run: paste },
        ...(scene !== undefined
            ? [{ label: 'Spill inn her', run: () => void recordSlot(track.id, scene) }]
            : []),
    ]);
}

/** Høyreklikk på en del over tidslinja. */
export function markMenu(event: MouseEvent, index: number, from: number, to: number): void {
    const { marks = [] } = get().project!;
    const change = (next: typeof marks) => edit((p) => ({ ...p, marks: next }));
    show(event, [
        {
            label: 'Spill delen i ring',
            run: () => edit((p) => ({ ...p, loop: { on: true, from, to } })),
        },
        {
            label: 'Gi navn',
            run: () =>
                set({
                    renaming: {
                        title: 'Navn på delen',
                        name: marks[index].name,
                        save: (name) =>
                            change(marks.map((m, i) => (i === index ? { ...m, name } : m))),
                    },
                }),
        },
        null,
        { label: 'Slett navnet', run: () => change(marks.filter((_, i) => i !== index)) },
    ]);
}

/** Høyreklikk på taktene: gi en del av låta et navn. */
export function rulerMenu(event: MouseEvent, at: number): void {
    show(event, [
        {
            label: 'Ny del herfra',
            run: () =>
                set({
                    renaming: {
                        title: 'Navn på delen',
                        name: '',
                        save: (name) =>
                            name.trim() &&
                            edit((p) => ({
                                ...p,
                                marks: [
                                    ...(p.marks ?? []).filter((m) => m.at !== at),
                                    { at, name },
                                ].sort((a, b) => a.at - b.at),
                            })),
                    },
                }),
        },
    ]);
}

export function sceneMenu(event: MouseEvent, scene: number): void {
    set({ scene });
    show(event, [
        { label: 'Start scenen', keys: 'Shift Enter', run: () => launchScene(scene) },
        { label: 'Gi navn', run: () => renameScene(scene) },
        { label: 'Hva skjer etterpå?', run: () => set({ sheet: { id: 'etter', scene } }) },
        {
            label: 'Lag kopi av scenen',
            run: () =>
                edit((p) => ({
                    ...p,
                    scenes: [
                        ...p.scenes.slice(0, scene + 1),
                        p.scenes[scene],
                        ...p.scenes.slice(scene + 1),
                    ],
                    ...(p.follows && {
                        follows: [
                            ...p.follows.slice(0, scene + 1),
                            p.follows[scene],
                            ...p.follows.slice(scene + 1),
                        ],
                    }),
                    tracks: p.tracks.map((t) => {
                        const slots = [...t.slots];
                        while (slots.length <= scene) slots.push(null);
                        const old = slots[scene];
                        slots.splice(scene + 1, 0, old && { ...old, id: newId() });
                        return { ...t, slots };
                    }),
                })),
        },
        null,
        {
            label: 'Slett scenen',
            disabled: (get().project?.scenes.length ?? 0) <= 1,
            run: () =>
                edit((p) => ({
                    ...p,
                    scenes: p.scenes.filter((_, i) => i !== scene),
                    ...(p.follows && { follows: p.follows.filter((_, i) => i !== scene) }),
                    tracks: p.tracks.map((t) => ({
                        ...t,
                        slots: t.slots.filter((_, i) => i !== scene),
                    })),
                })),
        },
    ]);
}
