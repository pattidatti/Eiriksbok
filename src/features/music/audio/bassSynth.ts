import * as Tone from 'tone';

let synth: Tone.Synth | null = null;

function getBass(): Tone.Synth {
    if (synth) return synth;
    synth = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.08 },
    }).toDestination();
    synth.volume.value = -9;
    return synth;
}

/** Én basstone på lydkortets klokke. */
export function playBass(midi: number, seconds: number, time: number): void {
    getBass().triggerAttackRelease(Tone.Frequency(midi, 'midi').toNote(), seconds, time);
}
