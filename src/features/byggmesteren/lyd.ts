// Lydene på byggeplassen, laget i nettleseren. Stille til eleven har trykket første gang.

let kontekst: AudioContext | null = null;
let stoy: AudioBuffer | null = null;
let paa = true;

export const erLydPaa = () => paa;
export const settLyd = (ny: boolean) => {
    paa = ny;
};

const klar = () => {
    if (!paa) return null;
    try {
        kontekst ??= new AudioContext();
        if (kontekst.state === 'suspended') void kontekst.resume();
        if (!stoy) {
            stoy = kontekst.createBuffer(1, kontekst.sampleRate, kontekst.sampleRate);
            const d = stoy.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        return kontekst;
    } catch {
        return null; // Uten lyd går spillet som før.
    }
};

const svell = (k: AudioContext, t: number, lengde: number, styrke: number) => {
    const g = k.createGain();
    g.gain.setValueAtTime(styrke, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lengde);
    g.connect(k.destination);
    return g;
};

const tone = (fra: number, til: number, lengde: number, styrke: number, etter = 0) => {
    const k = klar();
    if (!k) return;
    const t = k.currentTime + etter;
    const o = k.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(fra, t);
    o.frequency.exponentialRampToValueAtTime(til, t + lengde);
    o.connect(svell(k, t, lengde, styrke));
    o.start(t);
    o.stop(t + lengde);
};

const sus = (frekvens: number, lengde: number, styrke: number, etter = 0) => {
    const k = klar();
    if (!k || !stoy) return;
    const t = k.currentTime + etter;
    const kilde = k.createBufferSource();
    kilde.buffer = stoy;
    kilde.loop = true;
    const f = k.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = frekvens;
    kilde.connect(f).connect(svell(k, t, lengde, styrke));
    kilde.start(t, Math.random() * 0.5);
    kilde.stop(t + lengde);
};

export const lyder = {
    legg: () => {
        tone(170, 90, 0.09, 0.22);
        sus(1800, 0.05, 0.12);
    },
    stillas: () => [0, 0.18, 0.34].forEach((t, i) => tone(320 - i * 40, 190, 0.12, 0.12, t)),
    knekk: () => {
        sus(5200, 0.09, 0.4);
        tone(700, 120, 0.08, 0.15);
    },
    ras: () => {
        sus(420, 1.7, 0.75);
        sus(1300, 0.8, 0.22);
        [0.15, 0.32, 0.55, 0.8].forEach((t) => tone(95, 40, 0.22, 0.35, t));
    },
    staar: () => [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.5, 0.13, i * 0.11)),
};
