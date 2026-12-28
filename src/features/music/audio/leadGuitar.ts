import * as Tone from 'tone';
import { pluckBuffer } from './pluck';
import { ensureAudioReady } from './rhythmTransport';

let amp: Tone.Gain | null = null;
let last: Tone.ToneBufferSource | null = null;

/** En liten gitarforsterker: litt vreng, mykere topp og et svakt ekko. */
function getAmp(): Tone.Gain {
    if (amp) return amp;
    amp = new Tone.Gain(0.5);
    amp.chain(
        new Tone.Distortion({ distortion: 0.3, wet: 0.45 }),
        new Tone.Filter(3400, 'lowpass'),
        new Tone.FeedbackDelay({ delayTime: 0.26, feedback: 0.22, wet: 0.14 }),
        Tone.getDestination()
    );
    return amp;
}

/** Spiller én tone med en gang. Forrige tone stopper, som når en gitarist flytter fingeren. */
export async function playLead(midi: number, sound: 'solo' | 'ren' = 'solo'): Promise<void> {
    await ensureAudioReady();
    last?.stop(Tone.immediate() + 0.03);
    const source = new Tone.ToneBufferSource({ url: pluckBuffer(midi), fadeOut: 0.06 });
    if (sound === 'solo') source.connect(getAmp());
    else source.toDestination();
    source.start(Tone.immediate() + 0.005, 0, 2.4, 0.7);
    last = source;
}

/** Lager strengelydene på forhånd, så første tone ikke hakker. */
export function prepareLead(notes: number[]): () => void {
    const queue = [...notes];
    const timer = window.setInterval(() => {
        const midi = queue.shift();
        if (midi === undefined) window.clearInterval(timer);
        else pluckBuffer(midi);
    }, 30);
    return () => window.clearInterval(timer);
}
