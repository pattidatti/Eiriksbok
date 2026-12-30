// Musikken i Tåkelandet. Alle stykkene er bygd av det samme temaet: et lite tilløp, og så et sprang.
// Her velges stykket etter det som skjer. Dirigenten (src/lib/spillyd) setter det sammen på takten.
// Filene lages av scripts/spill-lyd/taakelandet.py.

import { Dirigent } from '../../lib/spillyd/dirigent';
import type { Modus } from './kropp';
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
    /** Tåka og Ildlandet: steder der ingenting er trygt. */
    dystert: boolean;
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
    /** Musikken er selve øyeblikket, og de andre lydene holder seg bak. */
    foran: boolean;
}

/** Så lenge må noe nytt vare før musikken skifter. Ellers hopper den fram og tilbake. */
const TREG: Record<Stykke, number> = {
    sveve: 0,
    fare: 0.4,
    hule: 0.6,
    hjem: 1.5,
    by: 2.5,
    natt: 4,
    dag: 3,
};
const KRAFT: Record<Stykke, number> = {
    dag: 0.9,
    natt: 0.85,
    by: 0.95,
    fare: 1.05,
    hule: 0.95,
    hjem: 0.85,
    sveve: 1.15,
};
export const erNatt = (klokke: number) => klokke > 20.2 || klokke < 5.3;

/** Husker litt om det som har skjedd, så musikken følger de store linjene. */
export class Musikkvelger {
    private stykke: Stykke | null = null;
    private ny: Stykke | null = null;
    private nySiden = 0;
    private fareTil = -1;
    private slaass = false;
    private svevFra = 0;
    private flyr = false;
    private forste = false;
    private landet = 0;
    private svevIgjen = 0;
    private stilleTil = 0;
    private byggTil = -1;
    private iBy = false;

    /** `iTopp` sier at det siste, store spranget spilles akkurat nå. Det får spille ferdig. */
    les(s: Situasjon, iTopp = false): Valg {
        const n = s.naa;
        // Kampen varer litt etter det siste slaget, og så blir det stille en stund
        if (s.fare > (this.slaass ? 0.15 : 0.35)) this.fareTil = n + 6;
        const slaass = n < this.fareTil;
        if (this.slaass && !slaass) this.stilleTil = n + 9;
        this.slaass = slaass;

        this.sveving(s, iTopp);
        if (s.bygger) this.byggTil = n + 25;
        this.iBy = s.by < (this.iBy ? 92 : 66);

        let vil: Stykke | null;
        const { oyeblikk } = s;
        // De store øyeblikkene går foran alt: det store temaet når landet åpner seg, bymusikken når en
        // gård reiser seg, og helt stille når noe stort går forbi i mørket.
        if (oyeblikk)
            vil = { stort: 'sveve' as const, fest: 'by' as const, stille: null }[oyeblikk];
        else if (this.flyr && this.forste) vil = 'sveve';
        else if (slaass) vil = 'fare';
        else if (s.hule) vil = 'hule';
        else if (this.flyr) vil = 'sveve';
        // Før det første hoppet er det bare vind og fugler på stupet
        else if (n < this.stilleTil || (s.stupet && !s.svevd)) vil = null;
        else if (n < this.byggTil) vil = 'hjem';
        else if (s.dystert) vil = 'hule';
        else if (s.helst) vil = s.helst;
        else if (erNatt(s.klokke)) vil = 'natt';
        else vil = this.iBy ? 'by' : 'dag';

        if (vil !== this.ny) {
            this.ny = vil;
            this.nySiden = n;
        }
        const treg = !vil || oyeblikk ? 0 : vil === 'hule' && !s.hule ? 5 : TREG[vil];
        if (vil !== this.stykke && n - this.nySiden >= treg) this.stykke = vil;
        return this.valget(s);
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
        if (!stykke) return { stykke, styrke: 0, kraft: 0, foran: false };
        const styrke = {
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
                    : KRAFT[stykke];
        return { stykke, styrke, kraft, foran };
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
        d.onske([v.stykke], v.styrke, false);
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
            utenHvile: ['sveve', 'fare'],
            treg: 0,
            hvile: [20, 40],
            straks: ['sveve', 'fare'],
            forslag: 0.2,
            hentFor: 10,
            rate: 24000,
        });
    }
}
