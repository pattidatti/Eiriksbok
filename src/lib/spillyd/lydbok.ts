// All lyd i et spill: innspilt musikk, lyden av stedet og korte effekter.
// Filene lages av scripts/spill-lyd/ med det samme orkesteret som filmene bruker.
// Musikken settes sammen av dirigenten. Resten pakkes ut én gang.
import { Dirigent, type Musikkvalg } from './dirigent';

export interface Lydoppsett<N extends string, S extends string, M extends string> {
    /** Mappa med effekter.mp3 og miljo-*.mp3, med skråstrek til slutt. */
    mappe: string;
    /** Start og lengde i effekter.mp3. Fanfarene heter fan_... */
    effekter: Record<N, number[]>;
    /** Lyder av stedet, som går i ring. */
    steder: M[];
    musikk: Musikkvalg<S>;
    /** Styrken på musikken. Den skal ligge bak spillet, ikke foran. */
    musikkstyrke: number;
    /** Lyder som kommer ofte, får ikke starte oftere enn dette (sekunder). */
    luft: Partial<Record<N, number>>;
    /** Der valgene til eleven lagres, og ordet som betyr at all lyd er av. */
    musikknokkel: string;
    lydnokkel: { navn: string; av: string; paa: string };
    /** Lyden til knapper som ikke har sin egen. */
    knapp?: N;
}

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

const AAPEN = 16000;

export class Lydbok<N extends string, S extends string, M extends string> {
    musikkPaa: boolean;
    private stum: boolean;
    private readonly o: Lydoppsett<N, S, M>;
    private ac: AudioContext | null = null;
    private ut!: GainNode;
    private musikkUt!: GainNode;
    private stedUt!: GainNode;
    private demper!: BiquadFilterNode;
    private dirigent: Dirigent<S> | null = null;
    private effekter: AudioBuffer | null = null;
    private steder = new Map<M, GainNode>();
    private sist = new Map<string, number>();
    private sistLyd = 0;
    private aktive = 0;
    /** Fanfaren som spilles nå. To på en gang blir bare bråk. */
    private fanfare: { g: GainNode; lengde: number; t: number } | null = null;
    private borte = false;
    private readonly start: ReturnType<typeof setTimeout>;

    constructor(oppsett: Lydoppsett<N, S, M>) {
        this.o = oppsett;
        this.musikkPaa = les(oppsett.musikknokkel) !== 'av';
        this.stum = les(oppsett.lydnokkel.navn) === oppsett.lydnokkel.av;
        // Nettleseren slipper først til lyd når eleven har trykket på noe
        for (const n of ['pointerup', 'keydown', 'click'] as const)
            window.addEventListener(n, this.vekk, true);
        window.addEventListener('click', this.klikk);
        document.addEventListener('visibilitychange', this.synlig);
        // Å starte lyden tar litt tid, så den venter til spillet er kommet på skjermen
        this.start = setTimeout(this.vekk, 500);
    }

    // --- Av og på -----------------------------------------------------------------------

    isMuted() {
        return this.stum;
    }
    setMuted(m: boolean) {
        this.stum = m;
        const { navn, av, paa } = this.o.lydnokkel;
        skriv(navn, m ? av : paa);
        this.ut?.gain.setTargetAtTime(m ? 0 : 1, this.ac!.currentTime, 0.05);
    }
    byttMusikk() {
        this.musikkPaa = !this.musikkPaa;
        skriv(this.o.musikknokkel, this.musikkPaa ? 'paa' : 'av');
        if (!this.musikkPaa) this.dirigent?.stopp();
    }
    dispose() {
        clearTimeout(this.start);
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
        const { knapp } = this.o;
        if (!knapp || !(e.target as Element | null)?.closest?.('button')) return;
        if (this.ac && this.ac.currentTime - this.sistLyd > 0.09) this.spill(knapp, 0.5);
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
        this.musikkUt.gain.value = this.o.musikkstyrke;
        this.musikkUt.connect(this.ut);
        this.dirigent = new Dirigent(ac, this.musikkUt, this.o.musikk);
        // Lyden av stedet går gjennom et filter, så den kan bli dump når tida står nesten stille
        this.demper = ac.createBiquadFilter();
        this.demper.type = 'lowpass';
        this.demper.frequency.value = AAPEN;
        this.stedUt = ac.createGain();
        this.stedUt.connect(this.demper).connect(this.ut);
        void this.hent('effekter').then((b) => (this.effekter = b));
        for (const s of this.o.steder)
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
                k.connect(g).connect(this.stedUt);
                k.start(0, Math.random() * 13);
                this.steder.set(s, g);
            });
    }
    private async hent(navn: string): Promise<AudioBuffer | null> {
        try {
            const r = await fetch(`${this.o.mappe}${navn}.mp3`);
            if (!r.ok || !this.ac) return null;
            return await this.ac.decodeAudioData(await r.arrayBuffer());
        } catch {
            // Uten nett går spillet videre uten lyd
            return null;
        }
    }

    // --- Effektene ----------------------------------------------------------------------

    /** `side` er -1 helt til venstre og 1 helt til høyre. */
    spill(navn: N, styrke = 1, side = 0) {
        const { ac, effekter } = this;
        if (!ac || !effekter || this.stum || ac.state !== 'running') return;
        const t = ac.currentTime;
        if (t - (this.sist.get(navn) ?? -9) < (this.o.luft[navn] ?? 0.05) || this.aktive > 14)
            return;
        this.sist.set(navn, t);
        this.sistLyd = t;
        const [fra, lengde] = this.o.effekter[navn];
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
        m.setTargetAtTime(this.o.musikkstyrke * 0.3, t, 0.08);
        m.setTargetAtTime(this.o.musikkstyrke, t + lengde * 0.75, 0.7);
    }
    /** En av flere like lyder, så øret ikke hører den samme hver gang. */
    enAv(navn: readonly N[], styrke = 1, side = 0) {
        this.spill(navn[Math.floor(Math.random() * navn.length)], styrke, side);
    }

    // --- Stedet og musikken --------------------------------------------------------------

    sted(styrker: Partial<Record<M, number>>) {
        if (!this.ac) return;
        for (const [s, g] of this.steder)
            g.gain.setTargetAtTime(styrker[s] ?? 0, this.ac.currentTime, 0.5);
    }

    /** Gjør lyden av stedet dump, som om eleven hører den gjennom en vegg. */
    dump(paa: boolean) {
        if (!this.ac) return;
        this.demper.frequency.setTargetAtTime(paa ? 480 : AAPEN, this.ac.currentTime, 0.12);
    }

    /** Stykkene som passer der eleven er, og hvor mye som skjer (0 til 1). */
    musikk(liste: S[], styrke: number, dempet: boolean) {
        const d = this.dirigent;
        if (!d || !this.musikkPaa || this.stum || this.ac?.state !== 'running') return;
        d.onske(liste, styrke, dempet);
        d.steg();
    }
}
