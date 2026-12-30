// Dirigenten setter sammen musikken mens eleven spiller. Alle stykkene er bygd rundt samme tema.
// Hvert stykke er delt i biter på åtte takter, og hver bit i fire lag som kan skrus opp og ned hver for seg.
// Bitene lages av scripts/spill-lyd/. Brukes av Kjøpmannen, Feltherren og Tåkelandet.

/**
 * Stykkene i et spill: hvor lang en takt er i sekunder, og hvilke biter som finnes.
 * `lag` er lagene stykket har (de fire vanlige hvis det mangler), og `slag` er slagene i takten.
 * `mangler` er lag som bare noen av bitene har latt være å ta med.
 */
export type Musikkplan<S extends string> = Record<
    S,
    {
        takt: number;
        deler: string[];
        lag?: string[];
        slag?: number;
        mangler?: Record<string, string[]>;
    }
>;
/** `puls` er når eleven er i fart, og `kamp` når noen er etter eleven. De er bare med i stykker som har dem. */
export type Lag = 'bunn' | 'tema' | 'svar' | 'fyll' | 'puls' | 'kamp';
export const LAG: Lag[] = ['bunn', 'tema', 'svar', 'fyll'];
const ALLE: Lag[] = [...LAG, 'puls', 'kamp'];
/** Hvem som har melodien i en bit. */
export type Melodi = 'tema' | 'svar' | 'begge' | 'ingen';

const TAKTER = 8;
const PLASS: Record<Lag, number> = { bunn: 0, tema: -0.18, svar: 0.2, fyll: 0, puls: 0.1, kamp: 0 };

/**
 * Neste bit. Et stykke begynner alltid med den første i planen, og aldri kommer den samme biten to ganger på rad.
 * Tre biter har en fast plass: «bygg» vokser alltid opp til «topp», og etter toppen kommer gjerne «stille».
 * Skjer det mye, kommer oppbyggingen oftere.
 */
export function velgBit(alle: string[], spilt: string[], tall: number, styrke = 0.5): string {
    if (!spilt.length) return alle[0];
    const siste = spilt[spilt.length - 1];
    if (siste === 'bygg' && alle.includes('topp')) return 'topp';
    if (siste === 'topp' && alle.includes('stille') && tall > styrke - 0.3) return 'stille';
    const kanBygge = alle.includes('bygg') && !spilt.slice(-4).includes('topp');
    if (kanBygge && tall < styrke * 0.6) return 'bygg';
    const vanlige = alle.filter((d) => d !== 'topp' && d !== 'bygg');
    // De to siste er brukt opp. Har stykket bare to biter, bytter de på
    const brukt = spilt.slice(-Math.min(2, vanlige.length - 1));
    const fri = vanlige.filter((d) => !brukt.includes(d));
    return fri[Math.floor(tall * fri.length)];
}

/** Rolig spill gir én stemme og litt tomrom. Når det koker, spiller flere sammen. */
export function velgMelodi(nr: number, forrige: Melodi, styrke: number, tall: number): Melodi {
    if (nr === 0) return 'tema';
    if (nr > 1 && forrige !== 'ingen' && styrke < 0.45 && tall < 0.25) return 'ingen';
    if (styrke > 0.6 && forrige !== 'begge' && tall > 0.6) return 'begge';
    return forrige === 'tema' ? 'svar' : 'tema';
}

/** Starten på neste takt, minst litt fram i tid. */
export function nesteTakt(start: number, takt: number, naa: number): number {
    return start + Math.ceil((naa + 0.12 - start) / takt) * takt;
}

interface Bit<S> {
    stykke: S;
    del: string;
    start: number;
    slutt: number;
    melodi: Melodi;
    g: GainNode;
    lag: Partial<Record<Lag, GainNode>>;
    kilder: AudioBufferSourceNode[];
}
type Lyder = Partial<Record<Lag, AudioBuffer>>;
/** Det som skjer akkurat nå, for stykker som følger med på det. */
export interface Driv {
    /** Hvor mye fart det er, fra 0 til 1. */
    puls: number;
    /** Hvor hard kampen er, fra 0 til 1. */
    kamp: number;
    /** Bare disse bitene passer her. Den første spilles først når eleven kommer. Ellers alle. */
    deler?: string[];
}
/** Når bitene som passer, byttes ut: skal den nye rekka begynne forfra? */
export const forfra = (gamle: string[], nye: string[]) => !gamle.includes(nye[0]);

export interface Musikkvalg<S extends string> {
    plan: Musikkplan<S>;
    /** Mappa med bitene, med skråstrek til slutt. */
    mappe: string;
    /** Disse går uten pause så lenge det er alvor, eller fest. */
    utenHvile: S[];
    /** Så lenge må eleven være et nytt sted før musikken skifter. Ellers hakker den når eleven går inn og ut. */
    treg: number;
    /** Trommene følger også med på hvor mye som skjer, ikke bare orkesteret. */
    dynamisk?: boolean;
    /** Så mange sekunder er det stille mellom stykkene, fra og til. Ellers 6 til 12. */
    hvile?: [number, number];
    /** Disse venter ikke på neste takt, bare på neste slag. */
    straks?: S[];
    /** Filene begynner så mange sekunder før taktstreken, så trege instrumenter rekker å sette an. */
    forslag?: number;
    /** Neste bit hentes så mange sekunder før den trengs. Ellers med en gang. */
    hentFor?: number;
    /** Lydfilene pakkes ut i denne takten (Hz). Lavere tall sparer minne. */
    rate?: number;
}

export class Dirigent<S extends string> {
    private readonly valg: Musikkvalg<S>;
    private readonly ac: AudioContext;
    private readonly ut: AudioNode;
    private bit: Bit<S> | null = null;
    private neste: { stykke: S; del: string; lyder: Lyder | null; feil: boolean } | null = null;
    private spilt: string[] = [];
    private nr = 0;
    private lengde = 6;
    private liste: S[] = [];
    private listeNr = 0;
    private onsket = '';
    private byttTid = 0;
    private stilleTil = 0;
    private styrke = 0.3;
    private dempet = false;
    private driv: Driv = { puls: 0, kamp: 0 };
    private deler = '';
    private laster = new Map<string, Promise<Lyder | null>>();

    constructor(ac: AudioContext, ut: AudioNode, valg: Musikkvalg<S>) {
        this.valg = valg;
        this.ac = ac;
        this.ut = ut;
    }

    get spiller(): { stykke: S; del: string; melodi: Melodi } | null {
        return this.bit;
    }

    /** `styrke` er hvor mye som skjer, fra 0 til 1. `dempet` er når eleven leser eller har satt på pause. */
    onske(liste: S[], styrke: number, dempet: boolean, driv: Driv = { puls: 0, kamp: 0 }) {
        const n = liste.join();
        const t = this.ac.currentTime;
        if (n !== this.onsket) {
            this.onsket = n;
            this.byttTid = t + (this.liste.length ? this.valg.treg : 0);
        }
        if (this.byttTid && t >= this.byttTid) {
            this.byttTid = 0;
            this.liste = liste;
            // Passer det som spilles også her, går det videre
            const i = this.bit ? liste.indexOf(this.bit.stykke) : -1;
            this.listeNr = Math.max(0, i);
            if (i < 0) {
                this.nyttStykke();
                this.stilleTil = 0;
            }
        }
        this.nyeDeler(driv.deler);
        const { puls, kamp } = this.driv;
        if (
            Math.abs(styrke - this.styrke) < 0.03 &&
            dempet === this.dempet &&
            Math.abs(puls - driv.puls) < 0.03 &&
            Math.abs(kamp - driv.kamp) < 0.03 &&
            // Helt av skal være helt av
            !puls === !driv.puls &&
            !kamp === !driv.kamp
        )
            return;
        this.styrke = styrke;
        this.dempet = dempet;
        this.driv = driv;
        if (this.bit) this.bland(this.bit, 0.8);
    }

    private nyeDeler(deler?: string[]) {
        const n = deler?.join() ?? '';
        if (n === this.deler) return;
        const gamle = this.deler.split(',');
        this.deler = n;
        if (!deler) return;
        if (this.neste && !deler.includes(this.neste.del)) this.neste = null;
        if (!forfra(gamle, deler)) return;
        // Eleven er kommet et nytt sted. Da begynner melodien der, også om det var stille
        this.neste = null;
        this.spilt = [];
        if (!this.bit) this.stilleTil = 0;
    }
    /** En kamp kan ikke vente på en bit som mangler trommene, eller på at pausen er over. */
    private get haster() {
        return (
            this.driv.kamp > 0 &&
            !!this.liste.length &&
            !!this.valg.plan[this.stykke].lag?.includes('kamp') &&
            !(this.bit?.stykke === this.stykke && this.bit.lag.kamp)
        );
    }

    /** Henter begynnelsen på et stykke, så det kan starte med en gang når det trengs. */
    forbered(stykke: S) {
        void this.last(`${stykke}-${this.valg.plan[stykke].deler[0]}`);
    }

    private get forslag() {
        return this.valg.forslag ?? 0;
    }
    private get stykke(): S {
        return this.liste[this.listeNr % this.liste.length];
    }
    private nyttStykke() {
        this.neste = null;
        this.spilt = [];
        this.nr = 0;
        this.lengde = 5 + Math.floor(Math.random() * 3);
    }

    steg() {
        if (!this.liste.length) return;
        const t = this.ac.currentTime;
        const b = this.bit;
        if (b && t > b.slutt) this.bit = null;
        const { haster } = this;
        if (t < this.stilleTil && !haster) return;
        const { hentFor } = this.valg;
        if (
            !this.neste &&
            b &&
            hentFor &&
            !haster &&
            b.stykke === this.stykke &&
            t < b.slutt - hentFor
        )
            return;
        if (!this.neste) this.hent();
        const n = this.neste;
        if (!n?.lyder) {
            // Kom ikke fila fram, prøver vi igjen om litt. Spillet går uansett
            if (n?.feil) {
                this.neste = null;
                this.stilleTil = t + 15;
            }
            return;
        }
        if (!b) return this.start(n.stykke, n.del, n.lyder, t + 0.1 + this.forslag);
        if (b.stykke !== n.stykke || haster) {
            // Nytt sted: det nye stykket kommer inn på neste taktslag, og det gamle toner ut
            const { takt, slag } = this.valg.plan[b.stykke],
                hopp =
                    slag && (haster || this.valg.straks?.includes(n.stykke)) ? takt / slag : takt;
            const naar = Math.min(b.slutt, nesteTakt(b.start, hopp, t + this.forslag));
            this.slipp(b, naar);
            return this.start(n.stykke, n.del, n.lyder, naar);
        }
        if (t > b.slutt - 0.5 - this.forslag) this.start(n.stykke, n.del, n.lyder, b.slutt);
    }

    /** Toner ut og begynner på nytt neste gang. */
    stopp() {
        if (this.bit) this.slipp(this.bit, this.ac.currentTime);
        this.bit = null;
        this.stilleTil = 0;
        if (this.nr) this.nyttStykke();
    }

    private hent() {
        const stykke = this.stykke;
        const { deler } = this.valg.plan[stykke];
        const passer = this.deler ? deler.filter((d) => this.deler.split(',').includes(d)) : [];
        // Rekkefølgen er den stedet ba om, for den første biten er den som hører til her
        const her = passer.length ? this.deler.split(',').filter((d) => passer.includes(d)) : deler;
        const del = velgBit(her, this.spilt, Math.random(), this.styrke);
        const n = { stykke, del, lyder: null as Lyder | null, feil: false };
        this.neste = n;
        void this.last(`${stykke}-${del}`).then((l) => {
            n.lyder = l;
            n.feil = !l;
        });
    }
    private last(navn: string) {
        const har = this.laster.get(navn);
        if (har) return har;
        const p = this.lastNed(
            navn,
            this.lagI(navn.split('-')[0] as S, navn.slice(navn.indexOf('-') + 1))
        );
        this.laster.set(navn, p);
        void p.then((l) => l || this.laster.delete(navn));
        // Bare de siste bitene ligger utpakket, ellers fylles minnet på en Chromebook
        for (const k of this.laster.keys()) if (this.laster.size > 3) this.laster.delete(k);
        return p;
    }
    private lagI(stykke: S, del: string) {
        const { lag, mangler } = this.valg.plan[stykke];
        return lag ? ALLE.filter((l) => lag.includes(l) && !mangler?.[del]?.includes(l)) : LAG;
    }
    private async lastNed(navn: string, lag: Lag[]): Promise<Lyder | null> {
        try {
            const b = await Promise.all(
                lag.map(async (l) => {
                    const r = await fetch(`${this.valg.mappe}${navn}-${l}.mp3`);
                    if (!r.ok) throw new Error(navn);
                    // Pakkes ut i 32 kHz, som i fila. Det sparer en tredel av minnet
                    const c = new OfflineAudioContext(1, 1, this.valg.rate ?? 32000);
                    return [l, await c.decodeAudioData(await r.arrayBuffer())] as const;
                })
            );
            return Object.fromEntries(b);
        } catch {
            return null;
        }
    }

    private start(stykke: S, del: string, lyder: Lyder, naar: number) {
        const { ac } = this;
        const g = ac.createGain();
        g.connect(this.ut);
        const lag: Bit<S>['lag'] = {};
        const finnes = this.lagI(stykke, del);
        const melodi: Melodi =
            del === 'topp'
                ? 'begge'
                : del === 'bygg' || del === 'stille'
                  ? 'tema'
                  : velgMelodi(this.nr, this.bit?.melodi ?? 'ingen', this.styrke, Math.random());
        const bit: Bit<S> = {
            stykke,
            del,
            start: naar,
            slutt: naar + this.valg.plan[stykke].takt * TAKTER,
            // Har stykket bare én stemme med melodi, spiller den også når de andre skulle hatt den
            melodi: melodi === 'ingen' || finnes.includes('svar') ? melodi : 'tema',
            g,
            lag,
            kilder: finnes.map((l) => {
                const k = ac.createBufferSource();
                k.buffer = lyder[l]!;
                const p = ac.createStereoPanner();
                p.pan.value = PLASS[l];
                const lg = (lag[l] = ac.createGain());
                k.connect(lg).connect(p).connect(g);
                k.start(Math.max(ac.currentTime, naar - this.forslag));
                return k;
            }),
        };
        bit.kilder[0].onended = () => g.disconnect();
        this.nr++;
        this.bland(bit, 0);
        this.bit = bit;
        this.neste = null;
        this.spilt.push(del);
        // Etter noen biter får øret hvile, og så kommer et annet stykke
        if (this.nr >= this.lengde && !this.driv.kamp && !this.valg.utenHvile.includes(stykke)) {
            this.listeNr++;
            this.nyttStykke();
            const [min, maks] = this.valg.hvile ?? [6, 12];
            this.stilleTil = bit.slutt + min + Math.random() * (maks - min);
        }
    }
    private slipp(b: Bit<S>, naar: number) {
        b.g.gain.setTargetAtTime(0, naar, 0.45);
        for (const k of b.kilder) k.stop(naar + 3);
    }

    /** Skrur lagene opp og ned etter hvor mye som skjer. */
    private bland(b: Bit<S>, tid: number) {
        const { styrke: s, dempet } = this;
        const mel = dempet ? 0.35 : 1;
        const er = (m: Melodi) => (b.melodi === m ? 1 : b.melodi === 'begge' ? 0.72 : 0);
        // En oppbygging må få vokse helt ut, også når det er stille på marka
        const stor = b.del === 'bygg' || b.del === 'topp';
        const kraft = stor ? Math.max(0.8, s) : s;
        const bunn = this.valg.dynamisk ? Math.min(1.05, 0.55 + kraft * 0.6) : 1;
        const maal: Record<Lag, number> = {
            bunn: dempet ? bunn * 0.8 : bunn,
            tema: er('tema') * mel,
            svar: er('svar') * mel,
            fyll: dempet ? 0 : Math.min(1.1, 0.12 + kraft),
            puls: this.driv.puls * mel,
            kamp: this.driv.kamp * mel,
        };
        for (const l of ALLE) {
            const p = b.lag[l]?.gain;
            if (!p) continue;
            // Kampen kommer brått, og slipper taket sakte
            const treg = l !== 'kamp' ? tid : maal.kamp > p.value ? 0.12 : 1.4;
            if (tid) p.setTargetAtTime(maal[l], this.ac.currentTime, treg);
            else p.value = maal[l];
        }
    }
}
