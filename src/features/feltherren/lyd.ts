// Lydene i Feltherren, laget i nettleseren. Ingen filer, og stille til eleven har trykket.

const NOKKEL = 'feltherren-lyd';

const lesPaa = () => {
    try {
        return localStorage.getItem(NOKKEL) !== 'av';
    } catch {
        return true;
    }
};

let paa = lesPaa();
let kontekst: AudioContext | null = null;
let ut: GainNode | null = null;
let stoykilde: AudioBuffer | null = null;

export const lydErPaa = () => paa;
export const settLyd = (ny: boolean) => {
    paa = ny;
    try {
        localStorage.setItem(NOKKEL, ny ? 'paa' : 'av');
    } catch {
        // Valget gjelder da bare til siden lukkes.
    }
};

/** Må kalles fra et trykk første gang. Ellers nekter nettleseren å spille av. */
const start = (): AudioContext | null => {
    if (!paa) return null;
    try {
        if (!kontekst) {
            kontekst = new AudioContext();
            ut = kontekst.createGain();
            ut.gain.value = 0.5;
            ut.connect(kontekst.destination);
            stoykilde = kontekst.createBuffer(1, kontekst.sampleRate, kontekst.sampleRate);
            const data = stoykilde.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        if (kontekst.state === 'suspended') void kontekst.resume();
        return kontekst;
    } catch {
        return null;
    }
};

const kurve = (k: AudioContext, om: number, styrke: number, lengde: number, inn = 0.004) => {
    const g = k.createGain();
    const t = k.currentTime + om;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(styrke, t + inn);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lengde);
    g.connect(ut!);
    return g;
};

const tone = (
    fra: number,
    til: number,
    lengde: number,
    styrke: number,
    form: OscillatorType = 'sine',
    om = 0,
    inn?: number
) => {
    const k = start();
    if (!k) return;
    const o = k.createOscillator();
    o.type = form;
    o.frequency.setValueAtTime(fra, k.currentTime + om);
    o.frequency.exponentialRampToValueAtTime(til, k.currentTime + om + lengde);
    o.connect(kurve(k, om, styrke, lengde, inn));
    o.start(k.currentTime + om);
    o.stop(k.currentTime + om + lengde + 0.02);
};

const sus = (hz: number, smalt: number, lengde: number, styrke: number, om = 0) => {
    const k = start();
    if (!k) return;
    const kilde = k.createBufferSource();
    kilde.buffer = stoykilde;
    const filter = k.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = smalt;
    kilde.connect(filter).connect(kurve(k, om, styrke, lengde));
    kilde.start(k.currentTime + om, Math.random() * 0.5);
    kilde.stop(k.currentTime + om + lengde + 0.02);
};

/** Et horn: to litt ustemte toner som svulmer opp. */
const horn = (hz: number, lengde: number, om = 0, styrke = 0.1) => {
    tone(hz, hz * 1.005, lengde, styrke, 'sawtooth', om, 0.06);
    tone(hz * 1.5, hz * 1.5, lengde, styrke * 0.4, 'triangle', om, 0.08);
};

export const LYD = {
    trykk: () => tone(420, 260, 0.07, 0.16, 'triangle'),
    velg: () => tone(520, 640, 0.08, 0.13, 'triangle'),
    ordre: () => {
        tone(130, 55, 0.2, 0.55);
        sus(300, 1, 0.07, 0.16);
    },
    angrip: () => {
        horn(220, 0.22);
        horn(294, 0.4, 0.16);
    },
    klirr: () => {
        const hz = 1900 + Math.random() * 1900;
        tone(hz, hz * 0.97, 0.13, 0.035, 'square');
        tone(hz * 1.51, hz * 1.47, 0.09, 0.03, 'triangle');
        sus(3200, 2, 0.05, 0.1);
    },
    stot: () => {
        tone(105, 38, 0.32, 0.7);
        sus(500, 0.7, 0.2, 0.4);
    },
    piler: () => {
        for (let i = 0; i < 4; i++) sus(1500 + i * 340, 3, 0.17, 0.11, i * 0.045);
    },
    bra: () => {
        tone(660, 660, 0.12, 0.13, 'triangle');
        tone(990, 990, 0.24, 0.13, 'triangle', 0.09);
    },
    /** Ett trommeslag. `hardt` går fra 0 (marsj) til 1 (midt i kampen). */
    tromme: (hardt: number, lett: boolean) => {
        tone(lett ? 118 : 86, lett ? 80 : 48, 0.24, (lett ? 0.16 : 0.3) + hardt * 0.16);
        sus(lett ? 420 : 210, 0.9, 0.09, 0.05 + hardt * 0.05);
    },
    aau: () => tone(240, 120, 0.3, 0.16, 'sawtooth'),
    seier: () => [262, 330, 392, 523].forEach((hz, i) => horn(hz, i === 3 ? 0.9 : 0.2, i * 0.15)),
    tap: () => [220, 196, 147].forEach((hz, i) => horn(hz, i === 2 ? 0.9 : 0.3, i * 0.27, 0.07)),
    stjerne: (nr: number) =>
        tone(700 * 1.26 ** nr, 700 * 1.26 ** nr, 0.4, 0.17, 'triangle', 0, 0.008),
};
