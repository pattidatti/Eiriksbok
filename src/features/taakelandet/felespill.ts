// Fela i berget: slåtten huldrefolket danser til. Den lages i nettleseren én gang og går så i ring, så hvert
// slag ligger nøyaktig der reglene sier at det ligger. `Felespill` eier også klokka som teller slagene.

import { lydanlegg, effektanlegg } from './lyd';
import { klem } from './regler/tall';

/** Tempoet slåtten er laget i. Spilles den fortere, blir den også lysere, og det høres ut som om det haster. */
const LAGET = 104,
    SLAG = 16,
    RATE = 32000;
/** Slåtten, i halve slag: hvor den begynner, hvor lenge, og hvor mange halvtoner over D. */
const HOVED: [number, number, number][] = [
    [0, 1, 12], [1, 1, 14], [2, 1, 16], [3, 1, 18], [4, 2, 19], [6, 1, 18], [7, 1, 16],
    [8, 1, 14], [9, 1, 16], [10, 1, 18], [11, 1, 14], [12, 2, 12], [14, 2, 7],
    [16, 1, 12], [17, 1, 14], [18, 1, 16], [19, 1, 18], [20, 1, 21], [21, 1, 19], [22, 1, 18], [23, 1, 16],
    [24, 1, 18], [25, 1, 16], [26, 1, 14], [27, 1, 11], [28, 3, 12], [31, 1, 7],
]; // prettier-ignore
const hz = (n: number) => 293.66 * 2 ** ((n - 12) / 12);

/** Ett strøk med buen. */
const strok = (
    a: BaseAudioContext,
    ut: AudioNode,
    f: number,
    t: number,
    len: number,
    v: number
) => {
    const o = a.createOscillator(),
        o2 = a.createOscillator(),
        g = a.createGain(),
        kasse = a.createBiquadFilter(),
        lys = a.createBiquadFilter(),
        vib = a.createOscillator(),
        dybde = a.createGain();
    o.type = o2.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.985, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.035);
    o2.frequency.value = f * 1.003;
    vib.frequency.value = 5.6;
    dybde.gain.setValueAtTime(0, t);
    dybde.gain.linearRampToValueAtTime(len > 0.3 ? f * 0.008 : 0, t + 0.22);
    vib.connect(dybde).connect(o.frequency);
    kasse.type = 'peaking';
    kasse.frequency.value = 480;
    kasse.gain.value = 7;
    kasse.Q.value = 1.1;
    lys.type = 'lowpass';
    lys.frequency.setValueAtTime(5200, t);
    lys.frequency.exponentialRampToValueAtTime(2600, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.022);
    g.gain.linearRampToValueAtTime(v * 0.62, t + len * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(kasse);
    o2.connect(kasse);
    kasse.connect(lys).connect(g).connect(ut);
    for (const q of [o, o2, vib]) {
        q.start(t);
        q.stop(t + len + 0.02);
    }
};
/** Foten i golvet. Den er det du slår etter. */
const tramp = (a: BaseAudioContext, ut: AudioNode, t: number, v: number) => {
    const o = a.createOscillator(),
        g = a.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(52, t + 0.11);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    o.connect(g).connect(ut);
    o.start(t);
    o.stop(t + 0.2);
    // Et lite klikk, så telefonen også får fram takta.
    const k = a.createOscillator(),
        q = a.createGain();
    k.type = 'square';
    k.frequency.value = 1250;
    q.gain.setValueAtTime(v * 0.22, t);
    q.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    k.connect(q).connect(ut);
    k.start(t);
    k.stop(t + 0.04);
};
let laget: Promise<AudioBuffer | null> | null = null,
    slaatten: AudioBuffer | null = null;
/** Lager hele slåtten. Tar et øyeblikk, og skjer utenfor spillet. */
export const lagSlaatten = () => {
    laget ??= (async () => {
        try {
            const s = 60 / LAGET,
                a = new OfflineAudioContext(1, Math.round(SLAG * s * RATE), RATE),
                ut = a.createGain();
            ut.gain.value = 0.5;
            ut.connect(a.destination);
            for (const [fra, len, n] of HOVED) {
                strok(a, ut, hz(n), (fra * s) / 2, (len * s) / 2, fra % 2 ? 0.2 : 0.29);
                // Annethvert strøk drar med seg nabostrengen, slik hardingfela gjør.
                if (fra % 4 === 0) strok(a, ut, hz(n > 14 ? 7 : 0), (fra * s) / 2, s * 0.8, 0.13);
            }
            for (let i = 0; i < SLAG; i++) tramp(a, ut, i * s, i % 2 ? 0.55 : 0.85);
            return (slaatten = await a.startRendering());
        } catch {
            return null;
        }
    })();
    return laget;
};

export class Felespill {
    /** Slag siden slåtten begynte. Går også når lyden er av. */
    slag = 0;
    bpm: number = LAGET;
    private gaar = false;
    private styrke = 0;
    private k: {
        n: AudioBufferSourceNode;
        g: GainNode;
        ac: AudioContext;
        fra: number;
        fra0: number;
        bpm: number;
    } | null = null;
    begynn(bpm: number) {
        this.gaar = true;
        this.bpm = bpm;
        this.slag = 0;
        this.kutt();
        void lagSlaatten();
    }
    /** Nytt tempo, uten at takta hopper. */
    fortere(bpm: number) {
        this.bpm = bpm;
    }
    stopp() {
        this.gaar = false;
        this.kutt();
    }
    get spiller() {
        return this.gaar;
    }
    private kutt() {
        if (!this.k) return;
        const { n, g, ac } = this.k;
        g.gain.setTargetAtTime(0, ac.currentTime, 0.06);
        n.stop(ac.currentTime + 0.4);
        this.k = null;
    }
    /** `styrke` er hvor høyt det høres der du er, 0-1. */
    steg(dt: number, styrke: number) {
        if (!this.gaar) return;
        this.slag += (dt * this.bpm) / 60;
        const a = lydanlegg();
        if (!a || !slaatten || a.ac.state !== 'running') return this.kutt();
        const { k } = this,
            na = a.ac.currentTime;
        if (k && k.ac === a.ac && k.bpm === this.bpm) {
            const feil = k.fra + ((na - k.fra0) * this.bpm) / 60 - this.slag;
            // Det er lyden som har rett. Hakker bildet, tar takta den igjen med en gang, og ellers glir den
            // etter. Slåtten selv hopper aldri, og takta går aldri merkbart bakover.
            if (feil > -0.3) {
                this.slag += feil > 0.12 ? feil : feil * Math.min(1, dt * 5);
                if (Math.abs(styrke - this.styrke) > 0.02)
                    k.g.gain.setTargetAtTime((this.styrke = styrke) * 0.9, na, 0.15);
                return;
            }
        }
        this.kutt();
        const n = a.ac.createBufferSource(),
            g = a.ac.createGain();
        n.buffer = slaatten;
        n.loop = true;
        n.playbackRate.value = this.bpm / LAGET;
        g.gain.setValueAtTime(0, na);
        g.gain.linearRampToValueAtTime(styrke * 0.9, na + 0.05);
        n.connect(g).connect(a.ut);
        // En telefon bruker litt tid på å få lyden ut. Vi begynner så mye lenger framme, så du hører slaget
        // akkurat når ringen treffer.
        const sent = klem(a.ac.outputLatency || a.ac.baseLatency || 0, 0, 0.25);
        n.start(na, (((this.slag + (sent * this.bpm) / 60) % SLAG) * 60) / LAGET);
        this.styrke = styrke;
        this.k = { n, g, ac: a.ac, fra: this.slag, fra0: na, bpm: this.bpm };
    }
    /** Ett strøk for seg selv: en streng i fossen, eller et slag i takt. */
    strok(trinn: number, v = 0.5) {
        const a = effektanlegg();
        if (!a) return;
        strok(a.ac, a.ut, hz([12, 14, 16, 19, 21][trinn % 5]), a.ac.currentTime, 0.34, v);
    }
}
