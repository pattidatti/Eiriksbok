// Lyden i Tåkelandet: effektene, løkkene rundt deg og bryteren som slår alt av.
// Opptakene lages av scripts/spill-lyd/taakelandet_lyder.py og hentes i bakgrunnen etter første trykk.
// Til de er her, og hvis nettet svikter, lages effektene i nettleseren i stedet.
// Hva som høres hvor, bestemmes i lydbilde.ts. Musikken ligger i musikk.ts.

import PLAN from './lydplan.json';
import { klem } from './regler/tall';
import { rist } from './telefon';

type Fil = keyof typeof PLAN;
type Sus = 'bandpass' | 'lowpass' | 'highpass';
/** Løkkene som går i ring rundt deg. */
export type Lokke =
    'vind' | 'fart' | 'bekk' | 'foss' | 'hav' | 'natt' | 'by' | 'ild' | 'hule' | 'regn' | 'tak';
export type Underlag = 'gress' | 'jord' | 'stein' | 'tre';

const MAPPE = '/audio/taakelandet/';
/** Samlet styrke på effektene. Musikken og løkkene har sine egne tall. */
const STYRKE = 0.8;
let ac: AudioContext | null = null,
    /** Alt går gjennom denne, så den tier alt på en gang. */
    alt: GainNode,
    /** Effektene. */
    ut: GainNode,
    musikk: GainNode,
    bryter: GainNode,
    ekko: GainNode,
    buf: AudioBuffer,
    av = false,
    utenMusikk = false,
    aktive = 0,
    underlag: Underlag = 'gress',
    ihule = false,
    foran = false,
    startet = 0;
let filer: Partial<Record<Fil, AudioBuffer | 'henter' | 'feil'>> = {};
interface Ring {
    g: GainNode;
    buf?: AudioBuffer;
    k?: AudioBufferSourceNode;
    maal: number;
    /** Sist den hørtes. */
    stille: number;
}
let lokker = new Map<Lokke, Ring>();
let sist: Record<string, number> = {};

/* ---------- opptakene ---------- */
type Opptak = { fil: Fil; fra: number; lengde: number };
/** Alle utgavene av hver lyd: hugg1, hugg2 ... samles under hugg. */
const OPPTAK: Record<string, Opptak[]> = {};
for (const fil of Object.keys(PLAN) as Fil[])
    for (const [navn, [fra, lengde]] of Object.entries(PLAN[fil]))
        (OPPTAK[navn.replace(/\d+$/, '')] ??= []).push({ fil, fra, lengde });
/** Lyder med toner skal ikke skifte tonehøyde. De må passe til musikken. */
const REINE = new Set([
    'ring',
    'plukk',
    'fro',
    'niva',
    'seier',
    'skatt',
    'tap',
    'lur',
    'kiste',
    'klikk',
]);
/** Disse er så viktige at musikken gir plass. */
const STORE = new Set(['fro', 'niva', 'seier', 'skatt', 'tap', 'lur']);
/** Hvor sterkt opptaket spilles når koden ber om full styrke. */
const VOLUM: Record<string, number> = {
    steg_gress: 0.8,
    steg_jord: 0.8,
    steg_stein: 0.8,
    steg_tre: 0.8,
    lande: 1.3,
    hopp: 0.45,
    vinge: 0.7,
    inn: 0.5,
    rull: 0.5,
    sving: 0.35,
    skvulp: 0.75,
    hugg: 0.8,
    knak: 0.5,
    tre: 0.75,
    stein: 0.7,
    bygg: 0.65,
    treff: 0.85,
    hardt: 0.95,
    dunk: 0.95,
    knus: 0.42,
    smi: 0.38,
    sprett: 0.45,
    snubl: 0.5,
    brann: 0.55,
    frys: 0.3,
    damp: 0.35,
    varsel: 0.8,
    gurgl: 0.6,
    klikk: 0.35,
    nei: 0.5,
    plukk: 0.5,
    mynt: 0.4,
    spis: 0.5,
    ring: 0.55,
    kiste: 0.65,
    fro: 0.5,
    niva: 0.6,
    seier: 0.85,
    skatt: 0.65,
    tap: 0.5,
    lur: 0.9,
    fugl: 0.35,
    ugle: 0.45,
    drypp: 0.5,
    hammer: 0.3,
    torden: 0.5,
};
const forrige: Record<string, number> = {};
/** Hvilken fot som står for tur. */
let venstre = false;
/** Ett av opptakene, aldri det samme to ganger på rad. */
const velg = (navn: string) => {
    const l = OPPTAK[navn];
    if (!l) return null;
    let i = Math.floor(Math.random() * l.length);
    if (l.length > 1 && i === forrige[navn]) i = (i + 1) % l.length;
    forrige[navn] = i;
    return l[i];
};
const FEM = [7, 9, 11, 14, 16, 19, 21, 23, 26, 28, 31];
/** Tonene er spilt inn på annethvert trinn. De andre låner den nærmeste og spilles litt fortere. */
const tone5 = (navn: string, trinn: number) => {
    const t = klem(Math.round(trinn), 0, FEM.length - 1),
        i = Math.min(4, Math.floor(t / 2));
    return { o: OPPTAK[navn][i], fart: 2 ** ((FEM[t] - FEM[i * 2]) / 12) };
};
/** Spiller et opptak. Svarer nei hvis det ikke er hentet ennå. `side` er -1 til venstre og 1 til høyre. */
const spill = (o: Opptak | null, v: number, fart = 1, side = 0, langt = 0) => {
    if (!o) return false;
    const b = filer[o.fil];
    if (!(b instanceof AudioBuffer)) {
        // «resten» hentes av lydbildet når det er ro. Ellers kunne et dyr langt borte sette det i gang midt i det første hoppet.
        if (o.fil !== 'resten') hent(o.fil);
        return false;
    }
    if (aktive > 26) return true;
    const a = ac!,
        k = a.createBufferSource(),
        g = a.createGain();
    k.buffer = b;
    k.playbackRate.value = fart;
    g.gain.value = v;
    let siste: AudioNode = k.connect(g);
    if (langt) {
        // Langt borte er det bare de dype tonene som når fram.
        const f = a.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 9000 - 7000 * langt;
        siste = siste.connect(f);
    }
    if (side) {
        const p = a.createStereoPanner();
        p.pan.value = side;
        siste = siste.connect(p);
    }
    siste.connect(ut);
    if (ihule) siste.connect(ekko);
    k.start(a.currentTime, o.fra, o.lengde);
    aktive++;
    k.onended = () => {
        aktive--;
        siste.disconnect();
    };
    return true;
};
/** Fugler, dråper, torden og hammerslag: lyder som hører til stedet. De har ingen erstatning. Svarer nei til fila er hentet. */
export const stedlyd = (
    navn: 'fugl' | 'ugle' | 'drypp' | 'hammer' | 'torden',
    v: number,
    side = 0
) => {
    if (!ac || av || v < 0.02) return false;
    const langt = klem(1 - v * 1.6, 0, 1);
    return spill(velg(navn), v * VOLUM[navn], 0.94 + Math.random() * 0.12, side, langt);
};

/* ---------- henting ---------- */
/** Henter og pakker ut en lydfil. Gir null hvis nettet svikter. */
const fil = async (navn: string, rate: number) => {
    try {
        const r = await fetch(`${MAPPE}${navn}.mp3`);
        if (!r.ok) return null;
        return await new OfflineAudioContext(1, 1, rate).decodeAudioData(await r.arrayBuffer());
    } catch {
        return null;
    }
};
const hent = (n: Fil) => {
    if (filer[n]) return;
    const mine = filer;
    mine[n] = 'henter';
    void fil(n, 32000).then((b) => {
        mine[n] = b ?? 'feil';
        // Prøver igjen om en stund. Spillet går uansett.
        if (!b) setTimeout(() => delete mine[n], 30000);
    });
};
/** Lydene som ikke trengs med en gang: kamp, by og kveld. */
export const hentResten = () => {
    if (ac) hent('resten');
};

/* ---------- av og på ---------- */
const synlig = () => {
    if (!ac) return;
    if (document.hidden) void ac.suspend().catch(() => {});
    else if (!av) void ac.resume().catch(() => {});
};
/** Nettleseren slipper først til lyd når fingeren har sluppet skjermen. Musa teller med en gang. */
const SLIPP = ['pointerup', 'click', 'keyup'] as const;
const vaakn = () => startLyd();
export const startLyd = () => {
    if (!ac && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
        for (const n of SLIPP) window.addEventListener(n, vaakn, true);
        return;
    }
    if (ac) {
        if (!av && !document.hidden && ac.state !== 'running') void ac.resume().catch(() => {});
        return;
    }
    try {
        ac = new AudioContext();
    } catch {
        return;
    }
    const a = ac;
    for (const n of SLIPP) window.addEventListener(n, vaakn, true);
    startet = a.currentTime;
    alt = a.createGain();
    alt.gain.value = av ? 0 : 1;
    // Mange lyder på en gang skal bli tettere, ikke skurre.
    const tak = a.createDynamicsCompressor();
    tak.threshold.value = -10;
    tak.ratio.value = 5;
    // En telefon klarer ikke de dypeste tonene. Der ville de bare fått høyttaleren til å skurre.
    if (matchMedia('(pointer: coarse)').matches) {
        const f = a.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 110;
        alt.connect(f).connect(tak);
    } else alt.connect(tak);
    tak.connect(a.destination);
    ut = a.createGain();
    ut.gain.value = STYRKE;
    ut.connect(alt);
    musikk = a.createGain();
    bryter = a.createGain();
    bryter.gain.value = utenMusikk ? 0 : 1;
    musikk.connect(bryter).connect(alt);
    buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ekko = a.createGain();
    ekko.gain.value = 0.5;
    document.addEventListener('visibilitychange', synlig);
    // Første trykk skal ikke hakke, så hentingen venter et øyeblikk.
    setTimeout(() => ac === a && (hent('naer'), hent('steg')), 250);
};
/** Bare musikken av eller på. Fugler, vann og skritt høres fortsatt. */
export const dempMusikk = (v: boolean) => {
    utenMusikk = v;
    if (ac) bryter.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, 0.2);
};
export const demp = (v: boolean) => {
    av = v;
    if (!ac) return;
    const a = ac;
    alt.gain.setTargetAtTime(v ? 0 : 1, a.currentTime, 0.05);
    if (!v) void a.resume().catch(() => {});
    // Når lyden er borte, trenger maskinen ikke å regne på den.
    else setTimeout(() => av && ac === a && void a.suspend().catch(() => {}), 350);
};
export const stoppLyd = () => {
    document.removeEventListener('visibilitychange', synlig);
    for (const n of SLIPP) window.removeEventListener(n, vaakn, true);
    void ac?.close().catch(() => {});
    ac = null;
    filer = {};
    lokker = new Map();
    sist = {};
    aktive = 0;
    ihule = foran = false;
    klang = null;
};
/** Det musikken trenger. Null når lyden ikke er i gang, eller når eleven har slått av musikken. */
export const lydanlegg = () =>
    ac && !av && !utenMusikk && ac.state === 'running' ? { ac, ut: musikk } : null;
/** Det lydene i villmarka trenger. De lages i nettleseren, i villyd.ts. */
export const effektanlegg = () =>
    ac && !av && ac.state === 'running' ? { ac, ut, sus: buf, ekko: ihule ? ekko : null } : null;
/** Når musikken er selve øyeblikket, legger fanfarene seg bak den i stedet for omvendt. */
export const musikkForan = (v: boolean) => {
    foran = v;
};
/** Sekunder siden lyden kom i gang. */
export const lydtid = () => (ac ? ac.currentTime - startet : 0);

/* ---------- lyden av stedet ---------- */
let klang: ConvolverNode | null = null;
/** Hvor du er: det bestemmer fottrinnene, og om det er ekko. */
export const settSted = (u: Underlag, hule: boolean) => {
    underlag = u;
    if (hule === ihule || !ac) return;
    ihule = hule;
    if (!hule || klang) return;
    const a = ac,
        n = Math.floor(a.sampleRate * 1.7),
        ir = a.createBuffer(2, n, a.sampleRate);
    for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        let l = 0;
        for (let i = 0; i < n; i++) {
            // Mørkere jo lenger ut i halen, slik stein svarer.
            l += (Math.random() * 2 - 1 - l) * (0.5 - 0.35 * (i / n));
            d[i] = l * (1 - i / n) ** 3.2;
        }
    }
    klang = a.createConvolver();
    klang.buffer = ir;
    ekko.connect(klang).connect(alt);
};
/** Skrur løkkene opp og ned. De hentes først når de trengs. */
export const lokkene = (styrker: Partial<Record<Lokke, number>>) => {
    if (!ac || av) return;
    const a = ac,
        t = a.currentTime;
    for (const navn of Object.keys(styrker) as Lokke[]) {
        const v = styrker[navn]!;
        let l = lokker.get(navn);
        if (!l) {
            if (v < 0.01) continue;
            const g = a.createGain();
            g.gain.value = 0;
            g.connect(alt);
            const ny: Ring = (l = { g, maal: 0, stille: t });
            lokker.set(navn, ny);
            void fil(`miljo-${navn}`, 24000).then((b) => {
                if (b) ny.buf = b;
                else setTimeout(() => lokker.get(navn) === ny && lokker.delete(navn), 30000);
            });
        }
        if (v >= 0.01) {
            l.stille = t;
            if (!l.k && l.buf) {
                l.k = a.createBufferSource();
                l.k.buffer = l.buf;
                l.k.loop = true;
                // Fila er litt lengre enn runden, så skjøten ikke høres.
                l.k.loopStart = 0.2;
                l.k.loopEnd = 14.2;
                l.k.connect(l.g);
                l.k.start(0, Math.random() * 13);
            }
        } else if (l.k && t - l.stille > 6) {
            l.k.stop();
            l.k.disconnect();
            l.k = undefined;
        }
        if (Math.abs(v - l.maal) > 0.004 || (v === 0 && l.maal !== 0)) {
            l.maal = v;
            l.g.gain.setTargetAtTime(v, t, navn === 'fart' ? 0.2 : 0.6);
        }
    }
};

/* ---------- lyder laget i nettleseren, til opptakene er her ---------- */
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
    /** Et tre som går over ende. */
    tre: (v: number) => {
        sus(1400, 0.5, 0.2 * v, 0.8, 'bandpass', 500);
        sus(500, 0.6, 0.4 * v, 0.8, 'lowpass', 120, 0.5);
        tone(90, 0.35, 0.6 * v, 'sine', 42, 0.5);
    },
    /** Reven roper på deg: to korte, lyse bjeff. */
    bjeff: (v: number) => {
        for (const t of [0, 0.17]) {
            tone(980, 0.1, 0.16 * v, 'triangle', 520, t);
            sus(1900, 0.09, 0.22 * v, 2.5, 'bandpass', 900, t);
        }
    },
    knak: (v: number) => {
        for (let i = 0; i < 4; i++)
            sus(1600 - i * 250, 0.05, 0.35 * v, 4, 'bandpass', 0, i * 0.07 + Math.random() * 0.03);
    },
    /** Stein som glir gjennom lufta: et dypt skrap og en tone av trolldom. */
    glid: (v: number) => {
        sus(240, 0.9, 0.24 * v, 1.4, 'bandpass', 460);
        tone(196, 1, 0.05 * v, 'sine', 262);
        tone(392, 0.8, 0.025 * v, 'sine', 523, 0.1);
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
    lande: (v: number) => {
        tone(110, 0.16, 0.5 * v, 'sine', 55);
        sus(400, 0.12, 0.5 * v, 0.6, 'lowpass', 120);
    },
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
    // To toner opp, som når du plystrer på en hund.
    plystre: (v: number) => {
        tone(1320, 0.16, 0.2 * v, 'sine', 1760);
        tone(1320, 0.34, 0.24 * v, 'sine', 2350, 0.2);
        sus(3800, 0.4, 0.05 * v, 5, 'bandpass', 5200, 0.05);
    },
    skvulp: (v: number) => {
        sus(500, 0.35, 0.5 * v, 1, 'lowpass', 180);
        tone(260, 0.2, 0.2 * v, 'sine', 120);
    },
    // Et troll som snorker: først drar det inn lufta så det raller, så blåser det ut.
    snork: (v: number) => {
        for (let i = 0; i < 9; i++)
            tone(64 + i * 2.4, 0.13, (0.1 + i * 0.035) * v, 'sawtooth', 52 + i * 2, i * 0.115);
        sus(230, 1.05, 0.5 * v, 1.4, 'bandpass', 620);
        setTimeout(() => sus(520, 1.25, 0.42 * v, 0.8, 'lowpass', 160), 1450);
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
    skatt: (v: number) =>
        [392, 440, 587, 440, 784].forEach((f, i) =>
            streng(f, 0.18 * v, [0, 0.14, 0.28, 0.6, 0.75][i])
        ),
    tap: (v: number) =>
        [330, 277, 220, 165].forEach((f, i) => tone(f, 0.9, 0.2 * v, 'triangle', 0, i * 0.16)),
    // Vakten i en tusseleir blåser i horn: et rustent bukkehorn som stiger og holder.
    horn: (v: number) => {
        for (const [f, t, l] of [
            [165, 0, 0.28],
            [247, 0.24, 1.2],
        ]) {
            tone(f, l, 0.34 * v, 'sawtooth', f * 1.02, t);
            tone(f * 1.012, l, 0.2 * v, 'square', f, t);
            sus(f * 3, l, 0.12 * v, 1.2, 'bandpass', f * 3.4, t);
        }
    },
    // Glosoa grynter og hviner idet hun tar sats.
    hvin: (v: number) => {
        for (let i = 0; i < 3; i++) sus(210 + i * 30, 0.11, 0.55 * v, 3, 'bandpass', 120, i * 0.13);
        tone(520, 0.42, 0.16 * v, 'sawtooth', 1180, 0.4);
        tone(533, 0.42, 0.1 * v, 'square', 1230, 0.4);
    },
    // Bein som faller sammen, eller reiser seg igjen.
    skrangle: (v: number, n = 0) => {
        for (let i = 0; i < 8; i++) {
            const u = n ? i / 8 : 1 - i / 8;
            tone(
                520 + u * 620 + (i % 3) * 90,
                0.05,
                0.16 * v,
                'triangle',
                380 + u * 300,
                i * (0.035 + i * 0.006)
            );
        }
        sus(900, 0.3, 0.2 * v, 1.5, 'bandpass', 400);
    },
    // Våpenet ditt preller av på skjoldet.
    blokk: (v: number) => {
        tone(620, 0.16, 0.22 * v, 'square', 480);
        tone(1480, 0.24, 0.1 * v, 'triangle', 1300);
        sus(700, 0.09, 0.5 * v, 1.2);
    },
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
/** Hvilket opptak som hører til et navn. Noen navn dekker flere lyder. */
const opptak = (navn: Lyden, v: number, n?: number): boolean => {
    if (navn === 'ring' || navn === 'plukk') {
        const { o, fart } = tone5(navn, navn === 'ring' ? (n ?? 1) - 1 : (n ?? 0) + 3);
        return spill(o, v * VOLUM[navn], fart);
    }
    const ekte =
            navn === 'steg'
                ? `steg_${underlag}`
                : navn === 'puff'
                  ? v > 0.55
                      ? 'vinge'
                      : 'inn'
                  : navn,
        spenn = REINE.has(ekte) ? 0 : ekte === 'bygg' ? 0.012 : 0.13;
    let fart = 1 + (Math.random() - 0.5) * spenn;
    // Den ene foten tråkker litt lettere og mørkere, så gangen ikke høres ut som en maskin.
    if (navn === 'steg' && (venstre = !venstre)) {
        v *= 0.75;
        fart *= 0.95;
    }
    return spill(velg(ekte), v * (VOLUM[ekte] ?? 0.8), fart);
};
export const lyd = (navn: Lyden, v = 1, n?: number) => {
    rist(navn, v);
    if (!ac || av || v < 0.03 || ac.state !== 'running') return;
    const t = ac.currentTime;
    if (t - (sist[navn] ?? -1) < 0.045) return;
    sist[navn] = t;
    v = Math.min(1, v);
    const stor = STORE.has(navn);
    if (foran && stor) v *= 0.55;
    if (!opptak(navn, v, n)) LYD[navn](v * 0.6, n);
    if (!stor || foran || v < 0.3) return;
    // Musikken trekker seg litt unna, og kommer tilbake.
    const g = musikk.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0.35, t, 0.08);
    g.setTargetAtTime(1, t + 1.6, 0.8);
};
