import * as Tone from 'tone';

export type DrumId = 'kick' | 'snare' | 'rim' | 'hat' | 'open';

type Hit = (time: number, velocity: number) => void;

let kit: Record<DrumId, Hit> | null = null;

function noise(decay: number, volume: number, filter: Tone.Filter): Tone.NoiseSynth {
    const synth = new Tone.NoiseSynth({
        envelope: { attack: 0.001, decay, sustain: 0, release: 0.03 },
    }).connect(filter);
    synth.volume.value = volume;
    return synth;
}

function membrane(decay: number, octaves: number, volume: number): Tone.MembraneSynth {
    const synth = new Tone.MembraneSynth({
        pitchDecay: 0.03,
        octaves,
        envelope: { attack: 0.001, decay, sustain: 0, release: 0.05 },
    }).toDestination();
    synth.volume.value = volume;
    return synth;
}

function getKit(): Record<DrumId, Hit> {
    if (kit) return kit;
    const kick = membrane(0.28, 5, -6);
    const snareBody = membrane(0.1, 1.5, -16);
    const snareWires = noise(0.14, -17, new Tone.Filter(1400, 'highpass').toDestination());
    const rim = noise(0.025, -4, new Tone.Filter(1900, 'bandpass', -24).toDestination());
    const cymbal = new Tone.Filter(8000, 'highpass').toDestination();
    const closed = noise(0.035, -24, cymbal);
    const open = noise(0.32, -25, cymbal);

    kit = {
        kick: (time, velocity) => kick.triggerAttackRelease('C1', 0.1, time, velocity),
        snare: (time, velocity) => {
            snareBody.triggerAttackRelease('G2', 0.05, time, velocity);
            snareWires.triggerAttackRelease(0.1, time, velocity);
        },
        rim: (time, velocity) => rim.triggerAttackRelease(0.03, time, velocity),
        hat: (time, velocity) => closed.triggerAttackRelease(0.03, time, velocity),
        open: (time, velocity) => open.triggerAttackRelease(0.3, time, velocity),
    };
    return kit;
}

const lastHit: Partial<Record<DrumId, number>> = {};

/** Ett slag. To slag på samme tromme i samme øyeblikk ville ellers stoppet lyden. */
export function playHit(id: DrumId, time: number = Tone.immediate(), velocity = 1): void {
    const at = Math.max(time, (lastHit[id] ?? 0) + 0.005);
    lastHit[id] = at;
    getKit()[id](at, velocity);
}
