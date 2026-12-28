import { getContext } from './engine';

/* Mikrofonen tas opp prøve for prøve med tidspunkt på lydklokka, så opptaket kan legges
   nøyaktig der eleven sang eller spilte. Lyden blir på maskinen. */

const CODE = `
registerProcessor('studio-opptak', class extends AudioWorkletProcessor {
    constructor() { super(); this.box = new Float32Array(2048); this.n = 0; this.t = 0; }
    process([input]) {
        const data = input[0];
        if (!data) return true;
        if (this.n === 0) this.t = currentTime;
        this.box.set(data, this.n);
        this.n += data.length;
        if (this.n >= this.box.length) {
            this.port.postMessage({ time: this.t, data: this.box });
            this.box = new Float32Array(2048);
            this.n = 0;
        }
        return true;
    }
});`;

interface Chunk {
    time: number;
    data: Float32Array;
}

export interface Recording {
    level: () => number;
    /** Stopper og gir lyden, med tidspunktet den første prøven ble tatt opp. */
    stop: () => { buffer: AudioBuffer; time: number; inputDelay: number } | null;
}

let ready: Promise<void> | null = null;

/** Ber om mikrofonen og starter opptaket. Kaster en feil hvis eleven sier nei. */
export async function openMicrophone(): Promise<Recording> {
    const context = getContext();
    const stream = await navigator.mediaDevices.getUserMedia({
        // Nettleserens telefonfiltre ødelegger sang og instrumenter.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    ready ??= (async () => {
        const url = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' }));
        try {
            await context.audioWorklet.addModule(url);
        } finally {
            URL.revokeObjectURL(url);
        }
    })();
    const free = () => stream.getTracks().forEach((track) => track.stop());
    try {
        await ready;
    } catch (error) {
        ready = null;
        free();
        throw error;
    }

    const chunks: Chunk[] = [];
    let top = 0;
    const source = context.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(context, 'studio-opptak', { numberOfOutputs: 1 });
    const silent = context.createGain();
    silent.gain.value = 0;
    node.port.onmessage = ({ data }: MessageEvent<Chunk>) => {
        chunks.push(data);
        top = 0;
        for (const v of data.data) top = Math.max(top, Math.abs(v));
    };
    source.connect(node).connect(silent).connect(context.destination);
    const settings = stream.getAudioTracks()[0]?.getSettings() as
        (MediaTrackSettings & { latency?: number }) | undefined;

    return {
        level: () => top,
        stop: () => {
            free();
            source.disconnect();
            node.disconnect();
            silent.disconnect();
            if (chunks.length === 0) return null;
            const size = chunks[0].data.length;
            const buffer = new AudioBuffer({
                length: chunks.length * size,
                sampleRate: context.sampleRate,
            });
            chunks.forEach(({ data }, i) =>
                buffer.copyToChannel(data as Float32Array<ArrayBuffer>, 0, i * size)
            );
            return { buffer, time: chunks[0].time, inputDelay: settings?.latency ?? 0.01 };
        },
    };
}
