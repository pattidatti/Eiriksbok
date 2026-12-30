// Musikken i Tåkelandet. Alle stykkene er bygd av det samme temaet: et lite tilløp, og så et sprang.
// Her velges stykket etter det som skjer. Dirigenten (src/lib/spillyd) setter det sammen på takten.
// Hvert land har sitt eget stykke, og hver base sin egen melodi i det. Landene utenfor Dalen har også et lag for
// fart og et for kamp, så musikken vokser med det eleven gjør, uten å bytte sang.
// Filene lages av scripts/spill-lyd/taakelandet.py og taakelandet_land.py.

import { Dirigent } from '../../lib/spillyd/dirigent';
import type { Modus } from './kropp';
import type { Land } from './regler/kart';
import { musikkForan } from './lyd';
import PLAN from './musikkplan.json';
import { klem } from './regler/tall';

export type Stykke = keyof typeof PLAN;
export interface Situasjon {
    /** Sekunder siden spillet startet. */
    naa: number;
    modus: Modus;
    /** Meter ned til bakken under deg. */
    hoyde: number;
    /** Hvor nær en kamp du er, fra 0 til 1. */
    fare: number;
    klokke: number;
    hule: boolean;
    /** Landsdelen du er i. */
    land: Land | 'hav';
    /** Nummeret på basen du er i, eller -1. */
    base: number;
    /** Hvor mye liv sjefen du slåss mot har igjen, fra 0 til 1. Mangler når det ikke er noen. */
    sjef?: number;
    /** Meter til torget i byen. */
    by: number;
    /** Har du en kloss i hånda? */
    bygger: boolean;
    /** Står du oppe på stupet der alt begynner? */
    stupet: boolean;
    /** Har du svevd før? Den aller første turen er noe for seg selv. */
    svevd: boolean;
    /** 0 når du står, 1 når du løper. */
    fart: number;
    /** Rir du? Da går det fortere enn du kan løpe. */
    rir: boolean;
    /** Noe du skal huske: landet åpner seg, en gård reiser seg, eller alle holder pusten. */
    oyeblikk?: 'stort' | 'fest' | 'stille';
    /** Det som passer best her når ingenting annet skjer. */
    helst?: 'hjem' | 'by' | 'dag';
}
export interface Valg {
    stykke: Stykke | null;
    /** Hvor mye av orkesteret som er med, fra 0 til 1. */
    styrke: number;
    /** Hvor sterkt musikken ligger i forhold til resten av lyden. */
    kraft: number;
    /** Hvor mye av trommene som hører til fart og til kamp, fra 0 til 1. */
    puls: number;
    kamp: number;
    /** Bitene som passer her. Mangler når alle gjør det. */
    deler?: string[];
    /** Musikken er selve øyeblikket, og de andre lydene holder seg bak. */
    foran: boolean;
}

/** Musikken i hvert land. */
const LANDSTYKKE: Record<Land, Stykke> = {
    dal: 'dag',
    skog: 'skog',
    kyst: 'kyst',
    fjell: 'fjell',
    ild: 'ild',
    taake: 'taake',
};
/** Melodien til hver base, etter nummeret i `STED`. Byen har et helt stykke for seg selv. */
export const BASEBIT: Record<number, string> = {
    1: 'elva',
    2: 'aasene',
    3: 'skogkanten',
    4: 'taarnskogen',
    5: 'rotdypet',
    6: 'havna',
    7: 'revet',
    8: 'passet',
    9: 'fossen',
    10: 'isen',
    11: 'askeveien',
    12: 'krateret',
    13: 'glohavna',
    14: 'nordtaaka',
    15: 'oesttaaka',
    16: 'soertaaka',
    17: 'vesttaaka',
};
const BASER = new Set(Object.values(BASEBIT)),
    egneBiter = (s: Stykke) => (PLAN[s].deler as string[]).filter((d) => !BASER.has(d)),
    harKamp = (s: Stykke) => (PLAN[s].lag as string[]).includes('kamp'),
    UTE = egneBiter('dag');
/** Hvilke biter av landets stykke som passer akkurat nå. Den første er den eleven hører først. */
const biter = (s: Stykke, base: string | undefined, natt: boolean, kamp: boolean) => {
    const alle = s === 'dag' ? UTE : egneBiter(s);
    if (kamp) return alle.filter((d) => d !== 'stille' && d !== 'natt');
    if (base) return [base, 'stille', 'side-a'];
    if (natt && alle.includes('natt')) return ['natt', 'stille', 'side-a'];
    return alle.filter((d) => d !== 'natt');
};

/** Så lenge må noe nytt vare før musikken skifter. Ellers hopper den fram og tilbake. */
const TREG: Record<Stykke, number> = {
    sveve: 0,
    fare: 0.4,
    hule: 0.6,
    hjem: 1.5,
    by: 2.5,
    natt: 4,
    dag: 3,
    skog: 4,
    kyst: 4,
    fjell: 4,
    ild: 4,
    taake: 4,
    sjef: 0.2,
};
const KRAFT: Record<Stykke, number> = {
    dag: 0.9,
    natt: 0.85,
    by: 0.95,
    fare: 1.05,
    hule: 0.95,
    hjem: 0.85,
    sveve: 1.15,
    skog: 0.9,
    kyst: 0.9,
    fjell: 0.9,
    ild: 0.9,
    taake: 0.9,
    sjef: 1.2,
};
export const erNatt = (klokke: number) => klokke > 20.2 || klokke < 5.3;

/** Husker litt om det som har skjedd, så musikken følger de store linjene. */
export class Musikkvelger {
    private stykke: Stykke | null = null;
    private ny: Stykke | null = null;
    private nySiden = 0;
    private fareTil = -1;
    private slaass = false;
    private motSjef = false;
    private svevFra = 0;
    private flyr = false;
    private forste = false;
    private landet = 0;
    private svevIgjen = 0;
    private stilleTil = 0;
    private byggTil = -1;
    private iBy = false;
    private land: Land = 'dal';
    private base = -1;
    private baseSiden = 0;
    private puls = 0;
    private sist = 0;

    /** `iTopp` sier at det siste, store spranget spilles akkurat nå. Det får spille ferdig. */
    les(s: Situasjon, iTopp = false): Valg {
        const n = s.naa;
        // Kampen varer litt etter det siste slaget, og så blir det stille en stund
        if (s.fare > (this.slaass ? 0.15 : 0.35)) this.fareTil = n + 6;
        const slaass = n < this.fareTil;
        // Der kampen er et lag i landets egen musikk, toner bare trommene ut, og melodien går videre
        if (this.slaass && !slaass && !(this.stykke && harKamp(this.stykke) && !this.motSjef))
            this.stilleTil = n + 9;
        this.slaass = slaass;
        if (s.sjef !== undefined) this.motSjef = true;
        else if (!slaass) this.motSjef = false;
        this.reise(s);

        this.sveving(s, iTopp);
        if (s.bygger) this.byggTil = n + 25;
        this.iBy = s.by < (this.iBy ? 92 : 66);

        const her = LANDSTYKKE[this.land];
        let vil: Stykke | null;
        const { oyeblikk } = s;
        // De store øyeblikkene går foran alt: det store temaet når landet åpner seg, bymusikken når en
        // gård reiser seg, og helt stille når noe stort går forbi i mørket.
        if (oyeblikk)
            vil = { stort: 'sveve' as const, fest: 'by' as const, stille: null }[oyeblikk];
        else if (this.flyr && this.forste) vil = 'sveve';
        else if (s.sjef !== undefined) vil = 'sjef';
        // Utenfor Dalen har landet sin egen kampmusikk
        else if (slaass) vil = s.hule || !harKamp(her) ? 'fare' : her;
        else if (s.hule) vil = 'hule';
        else if (this.flyr) vil = 'sveve';
        // Før det første hoppet er det bare vind og fugler på stupet
        else if (n < this.stilleTil || (s.stupet && !s.svevd)) vil = null;
        else if (n < this.byggTil) vil = 'hjem';
        else if (s.helst) vil = s.helst;
        else if (her !== 'dag') vil = her;
        else if (erNatt(s.klokke)) vil = 'natt';
        else vil = this.iBy ? 'by' : 'dag';

        if (vil !== this.ny) {
            this.ny = vil;
            this.nySiden = n;
        }
        const treg = !vil || oyeblikk ? 0 : slaass ? TREG.fare : TREG[vil];
        if (vil !== this.stykke && n - this.nySiden >= treg) this.stykke = vil;
        return this.valget(s);
    }
    /** Hvor du er, og hvor lenge du har vært på farten. */
    private reise(s: Situasjon) {
        const dt = klem(s.naa - this.sist, 0, 1);
        this.sist = s.naa;
        // På havet spiller landet du kom fra, videre
        if (s.land !== 'hav') this.land = s.land;
        if (s.base === this.base) this.baseSiden = s.naa;
        else if (s.naa - this.baseSiden > 2) this.base = s.base;
        // Trommene kommer når du har løpt litt, ikke for hvert skritt. De slipper raskere enn de kommer
        const vil = s.modus === 'gaa' && s.fart > 0.6 ? (s.rir ? 1 : 0.6) : 0;
        this.puls += klem(vil - this.puls, -dt / 3, dt / 9);
    }
    /** Den store musikken når du svever: alltid første gang, og siden bare på de lange turene. */
    private sveving(s: Situasjon, iTopp: boolean) {
        const n = s.naa,
            svever = s.modus === 'sveve';
        if (!svever) this.svevFra = 0;
        else if (!this.svevFra) this.svevFra = n;
        if (svever && !this.flyr) {
            const hoyt = s.hoyde > 38;
            if (
                !s.svevd ||
                (n >= this.svevIgjen && (hoyt || (s.hoyde > 16 && n - this.svevFra > 2.4)))
            ) {
                this.flyr = true;
                this.forste = !s.svevd;
            }
        }
        if (!this.flyr) return;
        if (svever || s.modus === 'luft') this.landet = 0;
        else if (!this.landet) this.landet = n;
        // Lander du midt i toppen, får melodien komme helt hjem før det blir stille
        if (!this.landet || n - this.landet < (iTopp ? 14 : 2.5)) return;
        this.stilleTil = n + (this.forste ? 24 : 14);
        this.svevIgjen = n + 100;
        this.flyr = this.forste = false;
        this.landet = 0;
    }
    private valget(s: Situasjon): Valg {
        const { stykke } = this;
        if (!stykke) return { stykke, styrke: 0, kraft: 0, puls: 0, kamp: 0, foran: false };
        const natt = erNatt(s.klokke),
            ute = Object.values(LANDSTYKKE).includes(stykke),
            strid = this.slaass && ute;
        // Ute i landet: en stemme når du står, flere når du går, og alle når du slåss
        const land = strid
            ? 0.6 + 0.4 * s.fare
            : 0.28 + 0.25 * s.fart + (s.modus === 'sveve' ? 0.35 : 0) + 0.2 * this.puls;
        const styrke = {
            skog: land,
            kyst: land,
            fjell: land,
            ild: land,
            taake: land,
            sjef: 0.85,
            dag: 0.28 + 0.25 * s.fart + (s.modus === 'sveve' ? 0.35 : 0),
            natt: 0.35 + 0.15 * s.fart,
            by: s.oyeblikk ? 1 : 0.5 + 0.15 * s.fart,
            fare: 0.55 + 0.45 * s.fare,
            hule: 0.4,
            hjem: s.bygger ? 0.65 : 0.45,
            sveve: this.forste || s.oyeblikk ? 1 : 0.7,
        }[stykke];
        // Den første turen er det største øyeblikket i spillet. Da får musikken være foran
        const stort = s.oyeblikk === 'stort',
            foran = stort || (stykke === 'sveve' && this.forste),
            kraft = foran
                ? 1.7
                : s.oyeblikk === 'fest'
                  ? 1.3
                  : stykke === 'by'
                    ? KRAFT.by * klem(1.25 - s.by / 130, 0.5, 1)
                    : KRAFT[stykke] * (natt && ute && !strid ? 0.9 : 1);
        return {
            stykke,
            styrke,
            kraft,
            puls: ute && !natt ? this.puls * (strid ? 0.4 : 1) : 0,
            // Sjefen har sin egen musikk. Der kommer det siste laget når den har under halve livet igjen
            kamp:
                stykke === 'sjef'
                    ? klem((0.55 - (s.sjef ?? 1)) * 8, 0, 1)
                    : strid
                      ? 0.7 + 0.3 * s.fare
                      : 0,
            deler: ute ? biter(stykke, this.basebit(stykke), natt, strid) : undefined,
            foran,
        };
    }
    /** Melodien til basen du er i, hvis den hører til stykket som spilles. */
    private basebit(stykke: Stykke) {
        const b = BASEBIT[this.base];
        return b && (PLAN[stykke].deler as string[]).includes(b) ? b : undefined;
    }
}

/** Grunnstyrken. Musikken skal ligge bak spillet, ikke oppå. */
const STYRKE = 0.52;

/** Kobler velgeren til dirigenten. Lages på nytt når lyden startes på nytt. */
export class Musikk {
    private readonly velger = new Musikkvelger();
    private dirigent: Dirigent<Stykke> | null = null;
    private ac: AudioContext | null = null;
    private g!: GainNode;
    private kraft = 0;
    private spilte = false;
    private nesteHenting = 0;

    steg(anlegg: { ac: AudioContext; ut: AudioNode } | null, s: Situasjon) {
        const gaar = this.dirigent?.spiller;
        const v = this.velger.les(s, gaar?.stykke === 'sveve' && gaar.del === 'topp');
        if (!anlegg) {
            // Lyden eller musikken er slått av. Slås den på igjen, begynner stykket på nytt.
            if (this.spilte) this.dirigent?.stopp();
            this.spilte = false;
            return musikkForan(false);
        }
        if (this.ac !== anlegg.ac) this.koble(anlegg);
        const d = this.dirigent!;
        musikkForan(v.foran);
        // Hentes mens eleven står på stupet, så den kan starte i samme øyeblikk som vingen slår ut
        if (s.naa > this.nesteHenting && (!s.svevd || (s.modus === 'luft' && s.hoyde > 12))) {
            this.nesteHenting = s.naa + 15;
            d.forbered('sveve');
        }
        if (!v.stykke) {
            if (this.spilte) d.stopp();
            this.spilte = false;
            return;
        }
        this.spilte = true;
        if (Math.abs(v.kraft - this.kraft) > 0.03) {
            this.kraft = v.kraft;
            this.g.gain.setTargetAtTime(
                v.kraft * STYRKE,
                anlegg.ac.currentTime,
                v.stykke === 'sveve' ? 0.05 : 1
            );
        }
        d.onske([v.stykke], v.styrke, false, v);
        d.steg();
    }
    private koble({ ac, ut }: { ac: AudioContext; ut: AudioNode }) {
        this.ac = ac;
        this.g = ac.createGain();
        this.g.gain.value = 0;
        this.g.connect(ut);
        this.kraft = 0;
        this.dirigent = new Dirigent<Stykke>(ac, this.g, {
            plan: PLAN,
            mappe: '/audio/taakelandet/musikk/',
            utenHvile: ['sveve', 'fare', 'sjef'],
            treg: 0,
            hvile: [10, 22],
            straks: ['sveve', 'fare', 'sjef'],
            forslag: 0.2,
            hentFor: 10,
            rate: 24000,
        });
    }
}
