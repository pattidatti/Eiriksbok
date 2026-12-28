import * as Tone from 'tone';

interface Kit {
    accent: Tone.MembraneSynth;
    click: Tone.MembraneSynth;
    drum: Tone.MembraneSynth;
    tap: Tone.MembraneSynth;
}

let kit: Kit | null = null;

function membrane(decay: number, octaves: number, volume: number): Tone.MembraneSynth {
    const synth = new Tone.MembraneSynth({
        pitchDecay: 0.012,
        octaves,
        envelope: { attack: 0.001, decay, sustain: 0, release: 0.04 },
    }).toDestination();
    synth.volume.value = volume;
    return synth;
}

function getKit(): Kit {
    kit ??= {
        accent: membrane(0.05, 2, -8),
        click: membrane(0.04, 1.5, -13),
        drum: membrane(0.22, 3, -3),
        tap: membrane(0.18, 3, -4),
    };
    return kit;
}

export function playMetronomeAccent(time: number): void {
    getKit().accent.triggerAttackRelease('C6', '32n', time);
}

export function playMetronomeClick(time: number): void {
    getKit().click.triggerAttackRelease('G5', '32n', time);
}

/** Tromma som spiller rytmen eleven skal høre. */
export function playDrum(time: number): void {
    getKit().drum.triggerAttackRelease('A2', '16n', time);
}

let lastTap = 0;

/** Elevens eget slag. Spilles med en gang, uten Tones vanlige forsprang på 0,1 sekund. */
export function playTap(): void {
    // To trykk i samme øyeblikk (mus og tastatur) stopper lyden hvis de får samme tidspunkt.
    lastTap = Math.max(Tone.immediate(), lastTap + 0.005);
    getKit().tap.triggerAttackRelease('D3', '16n', lastTap);
}
