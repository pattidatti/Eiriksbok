import type { DragEvent } from 'react';
import {
    addAudioFile,
    addLoop,
    loadChain,
    loadDevice,
    loadSound,
    putClip,
    putSlot,
    trackOf,
    type Target,
} from './actions';
import { loadOwnKit, OWN } from './kits';
import { findAny } from './blocks/blocks';
import { findClip, newId } from './model';
import { get, say, set } from './store';

/* Dra og slipp fra biblioteket. Det samme kan slippes i rutenettet, på tidslinja og på enhetene. */

export type ItemKind = 'loop' | 'synth' | 'drums' | 'device' | 'chain' | 'clip';
export interface Item {
    kind: ItemKind;
    id: string;
}

export function dragItem(event: DragEvent, { kind, id }: Item): void {
    event.dataTransfer.setData('text/plain', `studio:${kind}:${id}`);
    event.dataTransfer.effectAllowed = 'copy';
}

/** Legger inn det eleven har valgt i biblioteket. Uten `target` finner Studio et godt sted selv. */
export function loadItem({ kind, id }: Item, target?: Target): void {
    if (kind === 'loop') addLoop(findAny(id), get().progression, target);
    else if (kind === 'device') loadDevice(id, target);
    else if (kind === 'chain') loadChain(id, target);
    else if (kind === 'clip') placeCopy(id, target);
    else if (kind === 'drums' && id.startsWith(OWN)) void loadOwnKit(id, target);
    else loadSound(kind, id, target);
}

/** Et opptak som alt er i prosjektet, brukt en gang til. */
function placeCopy(id: string, target?: Target) {
    const { project, view, cursor, scene } = get();
    const found = findClip(project, id);
    if (!found) return;
    const track = trackOf(target?.trackId ?? found.track.id);
    if (track?.kind !== 'audio') return say('Opptak må ligge på et lydspor.');
    const clip = { ...found.clip, id: newId() };
    if (view === 'rute') putSlot(track.id, target?.scene ?? scene, clip);
    else putClip(track.id, { ...clip, at: target?.at ?? cursor });
}

export function dropItem(event: DragEvent, target: Target): void {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files[0];
    if (file) return void addAudioFile(file, target);
    const [mark, kind, id] = event.dataTransfer.getData('text/plain').split(':');
    if (mark !== 'studio') return;
    loadItem({ kind: kind as ItemKind, id }, target);
    set({ focus: 'hoved' });
}
