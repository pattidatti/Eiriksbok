import { findKey } from '../../latverksted/theory';
import { loadSound, trackOf } from '../actions';
import { prismeOf, sound as playNote } from '../engine';
import type { Track } from '../model';
import { findInstrument } from '../sounds';
import { get } from '../store';
import { PRISME_SOUNDS } from './presets';
import type { PrismePatch } from './spec';
import { load, setPrismeView, surprisePrisme } from './state';

export const openPrisme = (trackId: string) => setPrismeView({ open: trackId, armed: null });

/** Lyden slik den er laget, uten det eleven har skrudd på. */
export function madePatch(track: Track): PrismePatch {
    const { recipe } = findInstrument(track.sound);
    return recipe.kind === 'prisme' ? recipe.patch : prismeOf(track)!;
}

/** Spiller en tone på sporet, så eleven hører lyden med en gang. Går låta, høres den alt. */
export function listen(trackId: string): void {
    const track = trackOf(trackId);
    const { project, mode } = get();
    if (!track || !project || mode !== 'stopp') return;
    const { octave, group } = findInstrument(track.sound);
    const root = 12 * (octave + 1) + (findKey(project.key).tonic % 12);
    const minor = findKey(project.key).minor;
    const chord = group === 'Prisme: teppe' || group === 'Prisme: akkorder';
    const tones = chord ? [0, minor ? 3 : 4, 7, 12] : [0];
    const stops = tones.map((up) => playNote(track, root + up, 0.85));
    window.setTimeout(() => stops.forEach((stop) => stop()), chord ? 1500 : 900);
}

export function surpriseMe(track: Track): void {
    load(track.id, surprisePrisme(PRISME_SOUNDS, findInstrument(track.sound).group));
    listen(track.id);
}

/** Bytter til en annen lyd i samme synth og spiller den. */
export function chooseSound(trackId: string, id: string): void {
    loadSound('synth', id, { trackId });
    listen(trackId);
}
