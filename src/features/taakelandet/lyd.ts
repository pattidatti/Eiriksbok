// All lyd lages i nettleseren, så det er ingen lydfiler å vente på.

type Sus = 'bandpass' | 'lowpass' | 'highpass';
let ac: AudioContext | null = null,
    ut: GainNode,
    buf: AudioBuffer,
    av = false,
    neste = 0,
    vind: GainNode,
    ild: GainNode,
    vann: GainNode;
const sist: Record<string, number> = {};
const STYRKE = 0.5;

export const startLyd = () => {
    if (ac) {
        void ac.resume();
        return;
    }
    try {
        ac = new AudioContext();
    } catch {
        return;
    }
    const a = ac;
    ut = a.createGain();
    ut.gain.value = av ? 0 : STYRKE;
    ut.connect(a.createDynamicsCompressor()).connect(a.destination);
    buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const evig = (f: number, q: number, type: Sus = 'bandpass') => {
        const s = a.createBufferSource(),
            b = a.createBiquadFilter(),
            g = a.createGain();
        s.buffer = buf;
        s.loop = true;
        b.type = type;
        b.frequency.value = f;
        b.Q.value = q;
        g.gain.value = 0;
        s.connect(b).connect(g).connect(ut);
        s.start();
        return g;
    };
    vind = evig(240, 0.7);
    ild = evig(1300, 0.7);
    vann = evig(620, 0.4);
};
export const demp = (v: boolean) => {
    av = v;
    if (ac) ut.gain.setTargetAtTime(v ? 0 : STYRKE, ac.currentTime, 0.05);
};
export const stoppLyd = () => {
    void ac?.close();
    ac = null;
};
const sus = (
    f: number,
    len: number,
    v: number,
    q = 1,
    type: Sus = 'bandpass',
    til = 0,
    vent = 0
) => {
    const s = ac!.createBufferSource(),
        b = ac!.createBiquadFilter(),
        g = ac!.createGain(),
        t = ac!.currentTime + vent;
    s.buffer = buf;
    b.type = type;
    b.frequency.setValueAtTime(f, t);
    if (til) b.frequency.exponentialRampToValueAtTime(til, t + len);
    b.Q.value = q;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(b).connect(g).connect(ut);
    s.start(t, Math.random() * 1.4, len + 0.05);
};
const tone = (
    f: number,
    len: number,
    v: number,
    type: OscillatorType = 'sine',
    til = 0,
    vent = 0
) => {
    const o = ac!.createOscillator(),
        g = ac!.createGain(),
        t = ac!.currentTime + vent;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (til) o.frequency.exponentialRampToValueAtTime(til, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0006, t + len);
    o.connect(g).connect(ut);
    o.start(t);
    o.stop(t + len + 0.03);
};
const streng = (f: number, v: number, vent = 0) => {
    tone(f, 1.6, v, 'triangle', 0, vent);
    tone(f * 2.003, 0.7, v * 0.35, 'sine', 0, vent);
};
const LYD = {
    hugg: (v: number) => {
        sus(900, 0.09, 0.6 * v, 1.2);
        tone(170, 0.12, 0.5 * v, 'triangle', 85);
    },
    sving: (v: number) => sus(700, 0.14, 0.13 * v, 1.5, 'bandpass', 2200),
    fall: (v: number) => {
        sus(500, 0.6, 0.4 * v, 0.8, 'lowpass', 120);
        tone(90, 0.35, 0.6 * v, 'sine', 42);
    },
    knak: (v: number) => {
        for (let i = 0; i < 4; i++)
            sus(1600 - i * 250, 0.05, 0.35 * v, 4, 'bandpass', 0, i * 0.07 + Math.random() * 0.03);
    },
    stein: (v: number) => {
        sus(2400, 0.06, 0.4 * v, 3);
        tone(620, 0.09, 0.16 * v, 'square', 380);
    },
    smi: (v: number) => {
        for (const [f, l] of [
            [1180, 0.9],
            [1770, 0.6],
            [2890, 0.35],
        ])
            tone(f, l, 0.11 * v);
        sus(4000, 0.05, 0.5 * v, 2);
        tone(150, 0.1, 0.4 * v, 'triangle', 80);
    },
    plukk: (v: number, n = 0) => {
        const f = 523 * [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5][Math.min(7, n)];
        tone(f, 0.16, 0.16 * v, 'triangle');
        tone(f * 2, 0.09, 0.05 * v);
    },
    treff: (v: number) => {
        sus(380, 0.13, 0.9 * v, 0.7, 'lowpass', 120);
        tone(130, 0.14, 0.7 * v, 'sawtooth', 48);
    },
    hardt: (v: number) => {
        sus(300, 0.22, 1 * v, 0.7, 'lowpass', 80);
        tone(95, 0.24, 0.9 * v, 'sawtooth', 36);
        sus(3200, 0.05, 0.3 * v, 1);
    },
    au: (v: number) => {
        tone(210, 0.2, 0.35 * v, 'square', 90);
        sus(600, 0.12, 0.4 * v);
    },
    rull: (v: number) => sus(300, 0.22, 0.28 * v, 0.8, 'bandpass', 900),
    hopp: (v: number) => {
        sus(420, 0.12, 0.2 * v, 0.8, 'bandpass', 1300);
        tone(240, 0.1, 0.08 * v, 'triangle', 400);
    },
    sprett: (v: number) => {
        tone(130, 0.28, 0.4 * v, 'sine', 420);
        sus(500, 0.1, 0.2 * v, 1, 'lowpass', 200);
    },
    steg: (v: number) => sus(260 + Math.random() * 160, 0.07, 0.32 * v, 0.7, 'lowpass', 140),
    bygg: (v: number) => {
        sus(1100, 0.06, 0.5 * v, 1.4);
        tone(210, 0.1, 0.45 * v, 'triangle', 120);
        sus(900, 0.06, 0.4 * v, 1.4, 'bandpass', 0, 0.12);
        tone(250, 0.1, 0.4 * v, 'triangle', 140, 0.12);
    },
    fro: (v: number) =>
        [784, 988, 1175, 1568].forEach((f, i) => {
            tone(f, 0.9, 0.12 * v, 'sine', 0, i * 0.07);
            tone(f * 2, 0.5, 0.04 * v, 'triangle', 0, i * 0.07);
        }),
    ring: (v: number, n = 1) => {
        const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 24][Math.min(9, n - 1)] / 12);
        tone(f, 0.7, 0.16 * v, 'triangle');
        tone(f * 1.5, 0.6, 0.08 * v, 'sine', 0, 0.06);
        sus(900, 0.3, 0.2 * v, 0.8, 'bandpass', 2600);
    },
    kiste: (v: number) => {
        sus(300, 0.3, 0.4 * v, 2, 'bandpass', 700);
        [392, 523, 659, 784, 1047].forEach((f, i) =>
            tone(f, 1.1, 0.13 * v, 'triangle', 0, 0.22 + i * 0.09)
        );
    },
    varsel: (v: number) => tone(98, 0.6, 0.35 * v, 'sawtooth', 65),
    dunk: (v: number) => {
        tone(70, 0.5, 1 * v, 'sine', 30);
        sus(220, 0.5, 0.9 * v, 0.6, 'lowpass', 60);
    },
    knus: (v: number) => {
        sus(3400, 0.12, 0.5 * v, 1.5);
        for (let i = 0; i < 4; i++)
            tone(1500 + Math.random() * 1600, 0.07, 0.08 * v, 'triangle', 0, i * 0.025);
    },
    brann: (v: number) => sus(420, 0.7, 0.6 * v, 0.5, 'bandpass', 1500),
    frys: (v: number) => {
        for (let i = 0; i < 6; i++) tone(1900 + i * 330, 0.5, 0.045 * v, 'sine', 0, i * 0.035);
        sus(5200, 0.4, 0.2 * v, 2, 'bandpass', 2600);
    },
    damp: (v: number) => sus(4200, 0.9, 0.35 * v, 0.6, 'highpass', 1800),
    puff: (v: number) => sus(260, 0.7, 0.6 * v, 0.5, 'lowpass', 700),
    skvulp: (v: number) => {
        sus(500, 0.35, 0.5 * v, 1, 'lowpass', 180);
        tone(260, 0.2, 0.2 * v, 'sine', 120);
    },
    snubl: (v: number) => {
        tone(320, 0.2, 0.25 * v, 'triangle', 110);
        sus(250, 0.3, 0.6 * v, 0.6, 'lowpass', 90);
    },
    gurgl: (v: number) => {
        for (let i = 0; i < 4; i++) tone(180 - i * 12, 0.09, 0.2 * v, 'sawtooth', 120, i * 0.16);
    },
    brol: (v: number) => {
        tone(120, 1.1, 0.55 * v, 'sawtooth', 52);
        tone(127, 1.1, 0.4 * v, 'square', 47);
        sus(420, 1, 0.5 * v, 0.7, 'bandpass', 160);
    },
    spis: (v: number) => {
        for (let i = 0; i < 3; i++) sus(800, 0.07, 0.25 * v, 2, 'bandpass', 0, i * 0.17);
        tone(392, 0.4, 0.1 * v, 'triangle', 523, 0.5);
    },
    mynt: (v: number) => {
        tone(1568, 0.12, 0.12 * v, 'square');
        tone(2093, 0.3, 0.12 * v, 'square', 0, 0.07);
    },
    klikk: (v: number) => tone(660, 0.05, 0.1 * v, 'triangle'),
    nei: (v: number) => tone(180, 0.16, 0.2 * v, 'square', 140),
    niva: (v: number) => [392, 494, 587, 784].forEach((f, i) => streng(f, 0.2 * v, i * 0.09)),
    seier: (v: number) =>
        [262, 330, 392, 523, 659, 784].forEach((f, i) => {
            tone(f, 1.6, 0.2 * v, 'triangle', 0, i * 0.1);
            tone(f / 2, 1.6, 0.1 * v, 'sine', 0, i * 0.1);
        }),
    tap: (v: number) =>
        [330, 277, 220, 165].forEach((f, i) => tone(f, 0.9, 0.2 * v, 'triangle', 0, i * 0.16)),
    lur: (v: number) => {
        for (const [f, t, l] of [
            [147, 0, 0.7],
            [220, 0.65, 1.3],
        ]) {
            tone(f, l, 0.3 * v, 'sawtooth', f, t);
            tone(f * 1.005, l, 0.2 * v, 'triangle', f, t);
        }
    },
};
export type Lyden = keyof typeof LYD;
export const lyd = (navn: Lyden, v = 1, n?: number) => {
    if (!ac || av || v < 0.03) return;
    const t = ac.currentTime;
    if (t - (sist[navn] ?? -1) < 0.045) return;
    sist[navn] = t;
    LYD[navn](Math.min(1, v), n);
};

// Tonene for hvert sted. Femtoneskalaer, så ingenting skurrer mot noe annet.
const DUR = [196, 220, 246.9, 293.7, 329.6, 392],
    NATT = [146.8, 174.6, 196, 220, 261.6],
    HULE = [110, 130.8, 146.8, 164.8, 196],
    FARE = [98, 103.8, 116.5, 146.8];
/** Kalles hele tida: susen rundt deg, og en rolig harpe som følger stemningen. */
export const omgivelse = (
    t: number,
    o: {
        vind: number;
        ild: number;
        vann: number;
        natt: boolean;
        hule: boolean;
        fare: number;
        fart?: number;
    }
) => {
    if (!ac || av) return;
    const na = ac.currentTime;
    vind.gain.setTargetAtTime(
        (0.02 + 0.05 * o.vind) * (0.7 + 0.3 * Math.sin(t * 0.6)) + 0.16 * (o.fart ?? 0),
        na,
        o.fart ? 0.15 : 0.4
    );
    ild.gain.setTargetAtTime(0.08 * o.ild, na, 0.2);
    vann.gain.setTargetAtTime(0.05 * o.vann, na, 0.4);
    if (na < neste) return;
    if (o.fare > 0) {
        // Kampen har en puls i bunnen.
        neste = na + 0.36;
        const i = Math.round(t / 0.36) % 8;
        if (i % 4 === 0) {
            tone(65, 0.3, 0.3 * o.fare, 'sine', 40);
            sus(160, 0.12, 0.2 * o.fare, 0.7, 'lowpass');
        }
        if (i % 2 === 0 || Math.random() < 0.3)
            streng(FARE[(Math.random() * 4) | 0] * (i % 3 ? 2 : 1), 0.05);
        return;
    }
    const sk = o.hule ? HULE : o.natt ? NATT : DUR;
    neste = na + (o.hule ? 0.7 : o.natt ? 0.42 : 0.62) * (1 + ((Math.random() * 3) | 0));
    streng(sk[(Math.random() * sk.length) | 0] * (Math.random() < 0.25 ? 2 : 1), 0.05);
    if (Math.random() < 0.3) streng(sk[0] / 2, 0.065);
};
