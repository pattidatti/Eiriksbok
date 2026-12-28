// All lyd i Kjøpmannen: innspilt musikk, lyden av stedet og korte effekter.
// Filene lages av scripts/nettverk-lyd/lag.py med det samme orkesteret som filmene bruker.
// Musikken settes sammen av dirigenten. Resten pakkes ut én gang.
import { Dirigent, type Stykke } from './dirigent';
import PLAN from './lydplan.json';

export type Lydnavn = keyof typeof PLAN;
export type Sted = 'hav' | 'by' | 'vind' | 'storm';

/** Samme nøkkel som mikrospillene (arcade/synth.ts), så lydvalget følger eleven mellom spill. */
const MUTE_KEY = 'learning_path_sound_muted';
const MAPPE = '/audio/kjopmannen/';
const MUSIKKNOKKEL = 'nettverk-musikk';
const STEDER: Sted[] = ['hav', 'by', 'vind', 'storm'];
/** Styrken på musikken. Den skal ligge bak spillet, ikke foran. */
const MUSIKK = 0.4;
/** Lyder som kommer ofte, får ikke starte oftere enn dette (sekunder). */
const LUFT: Partial<Record<Lydnavn, number>> = { laget: 0.35, last: 1.2, pil: 0.5, plask: 0.5 };

const les = (n: string) => {
    try {
        return localStorage.getItem(n);
    } catch {
        return null;
    }
};
const skriv = (n: string, v: string) => {
    try {
        localStorage.setItem(n, v);
    } catch {
        // Valget gjelder bare til siden lukkes
    }
};

export class Lydbok {
    musikkPaa = les(MUSIKKNOKKEL) !== 'av';
    private stum = les(MUTE_KEY) === 'true';
    private ac: AudioContext | null = null;
    private ut!: GainNode;
    private musikkUt!: GainNode;
    private dirigent: Dirigent | null = null;
    private effekter: AudioBuffer | null = null;
    private steder = new Map<Sted, GainNode>();
    private sist = new Map<string, number>();
    private sistLyd = 0;
    private aktive = 0;
    /** Fanfaren som spilles nå. To på en gang blir bare bråk. */
    private fanfare: { g: GainNode; lengde: number; t: number } | null = null;
    private borte = false;

    constructor() {
        // Nettleseren slipper først til lyd når eleven har trykket på noe
        for (const n of ['pointerup', 'keydown', 'click'] as const)
            window.addEventListener(n, this.vekk, true);
        window.addEventListener('click', this.klikk);
        document.addEventListener('visibilitychange', this.synlig);
        this.vekk();
    }

    // --- Av og på -----------------------------------------------------------------------

    isMuted() {
        return this.stum;
    }
    setMuted(m: boolean) {
        this.stum = m;
        skriv(MUTE_KEY, String(m));
        this.ut?.gain.setTargetAtTime(m ? 0 : 1, this.ac!.currentTime, 0.05);
    }
    byttMusikk() {
        this.musikkPaa = !this.musikkPaa;
        skriv(MUSIKKNOKKEL, this.musikkPaa ? 'paa' : 'av');
        if (!this.musikkPaa) this.dirigent?.stopp();
    }
    dispose() {
        for (const n of ['pointerup', 'keydown', 'click'] as const)
            window.removeEventListener(n, this.vekk, true);
        window.removeEventListener('click', this.klikk);
        document.removeEventListener('visibilitychange', this.synlig);
        void this.ac?.close().catch(() => {});
        this.ac = null;
    }

    private vekk = () => {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        if (!this.ac) this.lag();
        if (this.ac?.state === 'suspended' && !this.borte) void this.ac.resume().catch(() => {});
    };
    /** Knappene ligger utenfor lerretet. De som ikke har en egen lyd, får et lite trykk. */
    private klikk = (e: MouseEvent) => {
        if (!(e.target as Element | null)?.closest?.('button')) return;
        if (this.ac && this.ac.currentTime - this.sistLyd > 0.09) this.spill('trykk', 0.5);
    };
    private synlig = () => {
        this.borte = document.hidden;
        if (this.borte) void this.ac?.suspend().catch(() => {});
        else this.vekk();
    };

    private lag() {
        try {
            this.ac = new AudioContext();
        } catch {
            return;
        }
        const ac = this.ac;
        this.ut = ac.createGain();
        this.ut.gain.value = this.stum ? 0 : 1;
        // Mange lyder på en gang skal bli tettere, ikke skurre
        const tak = ac.createDynamicsCompressor();
        tak.threshold.value = -12;
        tak.ratio.value = 4;
        this.ut.connect(tak).connect(ac.destination);
        this.musikkUt = ac.createGain();
        this.musikkUt.gain.value = MUSIKK;
        this.musikkUt.connect(this.ut);
        this.dirigent = new Dirigent(ac, this.musikkUt);
        void this.hent('effekter').then((b) => (this.effekter = b));
        for (const s of STEDER)
            void this.hent(`miljo-${s}`).then((b) => {
                if (!b || this.ac !== ac) return;
                const k = ac.createBufferSource();
                k.buffer = b;
                k.loop = true;
                // Fila er litt lengre enn runden, så skjøten ikke høres
                k.loopStart = 0.2;
                k.loopEnd = 14.2;
                const g = ac.createGain();
                g.gain.value = 0;
                k.connect(g).connect(this.ut);
                k.start(0, Math.random() * 13);
                this.steder.set(s, g);
            });
    }
    private async hent(navn: string): Promise<AudioBuffer | null> {
        try {
            const r = await fetch(`${MAPPE}${navn}.mp3`);
            if (!r.ok || !this.ac) return null;
            return await this.ac.decodeAudioData(await r.arrayBuffer());
        } catch {
            // Uten nett går spillet videre uten lyd
            return null;
        }
    }

    // --- Effektene ----------------------------------------------------------------------

    /** `side` er -1 helt til venstre og 1 helt til høyre. */
    spill(navn: Lydnavn, styrke = 1, side = 0) {
        const { ac, effekter } = this;
        if (!ac || !effekter || this.stum || ac.state !== 'running') return;
        const t = ac.currentTime;
        if (t - (this.sist.get(navn) ?? -9) < (LUFT[navn] ?? 0.05) || this.aktive > 14) return;
        this.sist.set(navn, t);
        this.sistLyd = t;
        const [fra, lengde] = PLAN[navn];
        const fanfare = navn.startsWith('fan');
        const g = ac.createGain();
        g.gain.value = styrke * (fanfare ? 0.5 : 0.42);
        if (fanfare) {
            const f = this.fanfare;
            // Skjer to ting samtidig, vinner den største. Ellers gir den gamle plass til den nye
            if (f && t - f.t < 0.4 && f.lengde > lengde) return;
            if (f && t < f.t + f.lengde) f.g.gain.setTargetAtTime(0, t, 0.08);
            this.fanfare = { g, lengde, t };
        }
        const k = ac.createBufferSource();
        k.buffer = effekter;
        // To like lyder rett etter hverandre høres ut som en maskin. Fanfarene må holde tonen.
        if (!fanfare) k.playbackRate.value = 0.95 + Math.random() * 0.1;
        const p = ac.createStereoPanner();
        p.pan.value = Math.max(-0.7, Math.min(0.7, side));
        k.connect(g).connect(p).connect(this.ut);
        k.start(t, fra, lengde);
        this.aktive++;
        k.onended = () => {
            this.aktive--;
            p.disconnect();
        };
        if (!fanfare || styrke < 0.5) return;
        // Musikken gir plass til fanfaren
        const m = this.musikkUt.gain;
        m.cancelScheduledValues(t);
        m.setTargetAtTime(MUSIKK * 0.3, t, 0.08);
        m.setTargetAtTime(MUSIKK, t + lengde * 0.75, 0.7);
    }
    mynt(styrke: number, side = 0) {
        const n = (['mynt1', 'mynt2', 'mynt3'] as const)[Math.floor(Math.random() * 3)];
        this.spill(n, styrke, side);
    }

    // --- Stedet og musikken --------------------------------------------------------------

    sted(styrker: Record<Sted, number>) {
        if (!this.ac) return;
        for (const [s, g] of this.steder)
            g.gain.setTargetAtTime(styrker[s], this.ac.currentTime, 0.5);
    }

    /** Stykkene som passer der eleven er, og hvor mye som skjer (0 til 1). */
    musikk(liste: Stykke[], styrke: number, dempet: boolean) {
        const d = this.dirigent;
        if (!d || !this.musikkPaa || this.stum || this.ac?.state !== 'running') return;
        d.onske(liste, styrke, dempet);
        d.steg();
    }
}
