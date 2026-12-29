import { findKey, type Key } from '../latverksted/theory';
import { RATES, type Device } from './devices';
import { withRepeats } from './groove';
import { clamp, HIGH_PITCH, LOW_PITCH, scaleOf, type Clip, type Note, type Track } from './model';

/* Enhetene som endrer tonene før de spilles: Akkord og Arpeggio. */

const SHAPES = [
    [0, 2, 4],
    [0, 2, 4, 6],
    [0, 4, 7],
    [0, 7],
    [0, 4, 9],
];

/** Tonen så mange trinn over i skalaen. */
function stepUp(key: Key, pitch: number, add: number): number {
    const scale = scaleOf(key);
    const inside = (((pitch - key.tonic) % 12) + 12) % 12;
    let step = scale.indexOf(inside);
    const off = step === -1 ? 1 : 0;
    if (off) step = scale.indexOf(inside - 1);
    if (step === -1) step = 0;
    return pitch - scale[step] + scale[(step + add) % 7] + 12 * Math.floor((step + add) / 7);
}

const active = (track: Track, type: string) => track.devices.find((d) => d.type === type && d.on);

/** Tonene én tangent gir. */
export function chordFor(track: Track, keyId: string, pitch: number): number[] {
    const device = active(track, 'akkord');
    if (!device || track.kind !== 'synth') return [pitch];
    const key = findKey(keyId);
    return SHAPES[Math.round(device.values.type)].map((add) =>
        clamp(stepUp(key, pitch, add), LOW_PITCH, HIGH_PITCH + 12)
    );
}

export const arpOf = (track: Track): Device | undefined =>
    track.kind === 'synth' ? active(track, 'arp') : undefined;

/** Hvilken tone arpeggioet er på, når så mange steg er spilt siden akkorden begynte. */
export function arpPitch(device: Device, held: number[], index: number): number {
    const low = [...new Set(held)].sort((a, b) => a - b);
    const octaves = Math.round(device.values.oktaver) + 1;
    const tones = Array.from({ length: octaves }, (_, o) => low.map((p) => p + 12 * o)).flat();
    const n = tones.length;
    switch (Math.round(device.values.vei)) {
        case 1:
            return tones[n - 1 - (index % n)];
        case 2: {
            const round = Math.max(1, 2 * n - 2);
            const at = index % round;
            return tones[at < n ? at : round - at];
        }
        case 3:
            // Virker tilfeldig, men er likt hver gang, så lydfila blir som i nettleseren.
            return tones[Math.floor((Math.abs(Math.sin(index * 127.1 + 3)) * 9973) % n)];
        default:
            return tones[index % n];
    }
}

/** `of` er stedet tonen sto før den ble delt opp i gjentakelser. */
export type Ready = Note & { of?: number };
const cache = new WeakMap<Clip, { mark: string; notes: Ready[] }>();

/** Tonene i ett mønster av klippet, slik de skal spilles på dette sporet. */
export function readyNotes(clip: Clip, track: Track, keyId: string): Ready[] {
    const inside = () => {
        const notes = clip.notes
            .filter((note) => note.at < clip.src - 1e-6)
            .flatMap((note) => withRepeats(note, track.kind === 'drums' ? 0.25 : note.len));
        // En lyd som glir fra tone til tone, og en hi-hat som lukkes, trenger riktig rekkefølge.
        return notes.sort((a, b) => a.at - b.at);
    };
    const chord = active(track, 'akkord');
    const arp = arpOf(track);
    if (track.kind !== 'synth' || (!chord && !arp)) {
        const old = cache.get(clip);
        if (old?.mark === '') return old.notes;
        const notes = inside();
        cache.set(clip, { mark: '', notes });
        return notes;
    }
    const mark = JSON.stringify([chord?.values, arp?.values, keyId]);
    const old = cache.get(clip);
    if (old?.mark === mark) return old.notes;

    let notes: Ready[] = inside().flatMap((note) =>
        chordFor(track, keyId, note.pitch).map((pitch) => ({ ...note, pitch }))
    );
    if (arp) {
        const size = RATES[Math.round(arp.values.fart)];
        const out: Ready[] = [];
        let began = -1;
        let before = '';
        for (let i = 0; i * size < clip.src - 1e-6; i++) {
            const at = i * size;
            const held = notes.filter((n) => n.at <= at + 1e-6 && n.at + n.len > at + 1e-6);
            const now = held.map((n) => n.pitch).join();
            if (now !== before) began = i;
            before = now;
            if (held.length === 0) continue;
            out.push({
                ...held[0],
                at,
                len: size * Math.max(0.08, arp.values.lengde),
                pitch: arpPitch(
                    arp,
                    held.map((n) => n.pitch),
                    i - began
                ),
            });
        }
        notes = out;
    }
    cache.set(clip, { mark, notes });
    return notes;
}
