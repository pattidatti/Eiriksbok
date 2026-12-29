// All lyd lages i nettleseren. Ingen lydfiler.
let ac,
    ut,
    stoyBuf,
    av = false,
    neste = 0,
    baal,
    hav;
const sist = {};
export function startLyd() {
    if (ac) return ac.resume();
    try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
        return;
    }
    ut = ac.createGain();
    ut.gain.value = av ? 0 : 0.55;
    const k = ac.createDynamicsCompressor();
    ut.connect(k).connect(ac.destination);
    stoyBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = stoyBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const sus = (f, q, v) => {
        const s = ac.createBufferSource();
        s.buffer = stoyBuf;
        s.loop = true;
        const b = ac.createBiquadFilter();
        b.type = 'bandpass';
        b.frequency.value = f;
        b.Q.value = q;
        const g = ac.createGain();
        g.gain.value = v;
        s.connect(b).connect(g).connect(ut);
        s.start();
        return g;
    };
    hav = sus(420, 0.5, 0.03);
    baal = sus(1300, 0.7, 0);
    sus(210, 0.8, 0.025);
}
export function demp(v) {
    av = v;
    if (ut) ut.gain.setTargetAtTime(v ? 0 : 0.55, ac.currentTime, 0.05);
}
export function omgivelse(t, dHav, dBaal, natt) {
    if (!ac) return;
    hav.gain.setTargetAtTime(
        (0.02 + 0.09 * dHav) * (0.75 + 0.25 * Math.sin(t * 0.7)),
        ac.currentTime,
        0.3
    );
    baal.gain.setTargetAtTime(0.07 * dBaal, ac.currentTime, 0.2);
    if (dBaal > 0.2 && Math.random() < 0.06 * dBaal)
        sus(3000 + Math.random() * 2500, 0.02, 0.12 * dBaal, 3);
    if (ac.currentTime > neste) {
        // rolig harpe i femtoneskala
        const sk = natt ? [146.8, 174.6, 196, 220, 261.6] : [196, 220, 246.9, 293.7, 329.6, 392];
        neste = ac.currentTime + (natt ? 0.42 : 0.62) * (1 + ((Math.random() * 3) | 0));
        streng(sk[(Math.random() * sk.length) | 0] * (Math.random() < 0.25 ? 2 : 1), 0.055);
        if (Math.random() < 0.3) streng(sk[0] / 2, 0.07);
    }
}
function sus(f, len, v, q = 1, type = 'bandpass', til) {
    const s = ac.createBufferSource();
    s.buffer = stoyBuf;
    const b = ac.createBiquadFilter();
    b.type = type;
    b.frequency.setValueAtTime(f, ac.currentTime);
    if (til) b.frequency.exponentialRampToValueAtTime(til, ac.currentTime + len);
    b.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(v, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + len);
    s.connect(b).connect(g).connect(ut);
    s.start(0, Math.random() * 1.4, len + 0.05);
}
function tone(f, len, v, type = 'sine', til, vent = 0) {
    const o = ac.createOscillator(),
        g = ac.createGain(),
        t = ac.currentTime + vent;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (til) o.frequency.exponentialRampToValueAtTime(til, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0006, t + len);
    o.connect(g).connect(ut);
    o.start(t);
    o.stop(t + len + 0.03);
}
function streng(f, v) {
    tone(f, 1.5, v, 'triangle');
    tone(f * 2.003, 0.7, v * 0.35, 'sine');
}
const LYD = {
    hugg: (v) => {
        sus(900, 0.09, 0.6 * v, 1.2);
        tone(170, 0.12, 0.5 * v, 'triangle', 85);
    },
    sving: (v) => sus(700, 0.14, 0.12 * v, 1.5, 'bandpass', 2200),
    fall: (v) => {
        sus(500, 0.6, 0.4 * v, 0.8, 'lowpass', 120);
        tone(90, 0.35, 0.6 * v, 'sine', 42);
    },
    stein: (v) => {
        sus(2400, 0.06, 0.4 * v, 3);
        tone(620, 0.09, 0.16 * v, 'square', 380);
    },
    smi: (v) => {
        for (const [f, l] of [
            [1180, 0.9],
            [1770, 0.6],
            [2890, 0.35],
        ])
            tone(f, l, 0.11 * v);
        sus(4000, 0.05, 0.5 * v, 2);
        tone(150, 0.1, 0.4 * v, 'triangle', 80);
    },
    plukk: (v, n = 0) => {
        const f = 523 * [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5][Math.min(7, n)];
        tone(f, 0.16, 0.16 * v, 'triangle');
        tone(f * 2, 0.09, 0.05 * v);
    },
    treff: (v) => {
        sus(380, 0.13, 0.9 * v, 0.7, 'lowpass', 120);
        tone(130, 0.14, 0.7 * v, 'sawtooth', 48);
    },
    au: (v) => {
        tone(210, 0.2, 0.35 * v, 'square', 90);
        sus(600, 0.12, 0.4 * v);
    },
    rull: (v) => sus(300, 0.22, 0.28 * v, 0.8, 'bandpass', 900),
    varsel: (v) => tone(98, 0.6, 0.35 * v, 'sawtooth', 65),
    dunk: (v) => {
        tone(70, 0.5, 1 * v, 'sine', 30);
        sus(220, 0.5, 0.9 * v, 0.6, 'lowpass', 60);
    },
    spis: (v) => {
        for (let i = 0; i < 3; i++) setTimeout(() => sus(800, 0.07, 0.25 * v, 2), i * 170);
        tone(392, 0.4, 0.1 * v, 'triangle', 523, 0.5);
    },
    lur: (v) => {
        for (const [f, t, l] of [
            [147, 0, 0.7],
            [220, 0.65, 1.3],
        ]) {
            tone(f, l, 0.3 * v, 'sawtooth', f, t);
            tone(f * 1.005, l, 0.2 * v, 'triangle', f, t);
        }
    },
    seier: (v) =>
        [262, 330, 392, 523, 659, 784].forEach((f, i) => {
            tone(f, 1.6, 0.2 * v, 'triangle', f, i * 0.1);
            tone(f / 2, 1.6, 0.1 * v, 'sine', f / 2, i * 0.1);
        }),
    plask: (v) => {
        sus(900, 1.1, 0.7 * v, 0.5, 'lowpass', 200);
        sus(3000, 0.6, 0.25 * v, 0.6);
    },
};
export function spill(navn, v = 1, n) {
    if (!ac || av || v < 0.03) return;
    const t = ac.currentTime;
    if (t - (sist[navn] ?? -1) < 0.045) return;
    sist[navn] = t;
    LYD[navn](Math.min(1, v), n);
}
