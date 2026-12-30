// Hendelseslederen: bestemmer NÅR noe skal skje rundt eleven, og HVA slags øyeblikk det skal være.
// Ren regning uten grafikk. Selve scenene ligger i mappa hendelser/, og leder.ts setter dem opp.
//
// Slik tenker den:
//  - Tida teller bare når eleven er på vandring. I byen, i en hule eller i et vindu står den stille.
//  - Etter hver scene er det en pause. Den er lengst etter en kamp, så øyeblikkene får stå alene.
//  - Det som kommer etterpå, skal føles annerledes enn det forrige: først noe som lokker, så noe farlig,
//    så en belønning, så ro. Tabellen RYTME sier hvor godt to stemninger passer etter hverandre.
//  - Natta og veien hjem betyr noe: langt fra veien og i mørket er det oftere farlig.
//  - Nye elever får bare fredelige scener. Den som nettopp ble slått ned, får fred en stund.

import type { Land } from './kart';
import { bland, jevn, klem, type Tilfeldig } from './tall';

export type Stemning = 'rolig' | 'lokkende' | 'skummel' | 'kamp' | 'belonning';
export type Kort = {
    id: string;
    stemning: Stemning;
    /** Når på døgnet den passer. */
    tid: 'dag' | 'natt' | 'skumring' | 'alltid';
    /** Hvor ofte den kommer, sammenlignet med de andre. 1 er vanlig. */
    vekt: number;
    /** Sekunder før den kan komme igjen. */
    hvile: number;
    /** Sekunder eleven må ha vært ute i verden til sammen før den kan komme. */
    utetid?: number;
    /** Den bruker monstre. Da kan den ikke skje når tjeneren styrer dem. */
    monstre?: boolean;
    land?: Land[];
    /** Den hører til historien, og blir ferdig selv om eleven bruker lang tid. */
    historie?: boolean;
    /** Så sterke er monstrene, om det ikke skal følge av stedet. */
    niva?: number;
    /** En sjef blir ikke så mye sterkere av at den som kommer er det. */
    sjef?: boolean;
    /** Den må skje nær en vei, eller et stykke unna veien. */
    vei?: 'ved' | 'borte';
};
export type Situasjon = {
    /** Spilltida nå, og sekundene eleven har vært på vandring til sammen, i sekunder. */
    naa: number;
    utetid: number;
    /** 0 er dag og 1 er natt. */
    natt: number;
    /** Meter til nærmeste vei. */
    vei: number;
    land: Land;
    /** Hvor mye eleven er jaget akkurat nå, og hvor mye liv som er igjen. Begge 0-1. */
    fare: number;
    liv: number;
    /** Tjeneren styrer monstrene her, fordi flere er sammen. */
    styrt: boolean;
    /** Eleven er helt ny. Da skjer det bare fredelige ting. */
    ny: boolean;
};

/** Hvor godt en stemning passer etter den forrige. */
const RYTME: Record<Stemning, Record<Stemning, number>> = {
    rolig: { rolig: 0.3, lokkende: 1.7, skummel: 1.1, kamp: 1.1, belonning: 0.5 },
    lokkende: { rolig: 0.7, lokkende: 0.5, skummel: 1.4, kamp: 1.7, belonning: 0.9 },
    skummel: { rolig: 0.6, lokkende: 0.9, skummel: 0.25, kamp: 1.5, belonning: 1.6 },
    kamp: { rolig: 1.6, lokkende: 1, skummel: 0.5, kamp: 0.25, belonning: 1.9 },
    belonning: { rolig: 1.3, lokkende: 1.5, skummel: 1.2, kamp: 0.9, belonning: 0.1 },
};
/** Pausen etterpå i sekunder, fra og til. */
const PAUSE: Record<Stemning, [number, number]> = {
    rolig: [17, 27],
    lokkende: [22, 33],
    skummel: [24, 38],
    kamp: [30, 44],
    belonning: [24, 36],
};
/** Så lenge får du fred etter at du ble slått ned. */
export const NAADE = 130;

/** Hvor farlig det er der eleven går, 0-1. Natt og avstand til veien legges sammen. */
export const farlighet = (s: Pick<Situasjon, 'natt' | 'vei' | 'land'>) =>
    klem(
        0.12 +
            0.42 * s.natt +
            0.3 * jevn(s.vei, 15, 170) +
            (s.land === 'dal' ? 0 : s.land === 'skog' || s.land === 'kyst' ? 0.12 : 0.25),
        0,
        1
    );
const passerTid = (k: Kort, natt: number) =>
    k.tid === 'alltid' ||
    (k.tid === 'dag'
        ? natt < 0.4
        : k.tid === 'natt'
          ? natt > 0.6
          : // Skumringa er tida mellom dag og natt.
            natt > 0.08 && natt < 0.92);

/**
 * Nattas trapp: hvor lenge du har vært ute i mørket uten lys i nærheten, i sekunder, og hva det fører til.
 * Først ser du øyne. Så hører du dem. Så er det noe som følger etter deg, og det angriper til slutt.
 * Et bål, byen eller huset ditt tar deg ned igjen på noen sekunder.
 */
export const TRAPP = { oyne: 5, lyder: 20, folger: 42 };
export const morkere = (t: number, dt: number, s: { mork: boolean; lys: boolean; vei: number }) =>
    !s.mork || s.lys
        ? Math.max(0, t - dt * 9)
        : // Langs veien går det halvparten så fort. Der er det folk og lykter.
          t + dt * bland(0.5, 1, jevn(s.vei, 6, 30));

export class Regissor {
    /** Når hver scene sist ble brukt. */
    private brukt = new Map<string, number>();
    private siste: string[] = [];
    private forrige: Stemning = 'rolig';
    /** Sekunder på vandring til neste scene. */
    vent: number;
    private fred = 0;
    private r: Tilfeldig;
    private kort: Kort[];
    constructor(kort: Kort[], r: Tilfeldig, vent = 14) {
        this.kort = kort;
        this.r = r;
        this.vent = vent;
    }
    /** Eleven ble slått ned. Nå skal ingenting angripe på en stund. */
    slaatt() {
        this.fred = NAADE;
        this.vent = Math.max(this.vent, 20);
    }
    get fredet() {
        return this.fred > 0;
    }
    /** Hvor godt et kort passer nå. 0 er at det ikke kan komme. */
    passer(k: Kort, s: Situasjon) {
        const farlig = k.stemning === 'kamp' || k.stemning === 'skummel';
        if (
            !passerTid(k, s.natt) ||
            (k.land && !k.land.includes(s.land)) ||
            (k.monstre && s.styrt) ||
            (farlig && (s.ny || this.fred > 0 || s.liv < 0.45)) ||
            s.utetid < (k.utetid ?? 0) ||
            s.naa - (this.brukt.get(k.id) ?? -1e9) < k.hvile ||
            this.siste.includes(k.id) ||
            (k.vei === 'ved' && s.vei > 55) ||
            (k.vei === 'borte' && s.vei < 28)
        )
            return 0;
        const f = farlighet(s);
        return (
            k.vekt *
            RYTME[this.forrige][k.stemning] *
            (farlig ? bland(0.35, 1.9, f) : bland(1.25, 0.65, f)) *
            // Det du aldri har sett, kommer før det du kjenner.
            (this.brukt.has(k.id) ? 1 : 1.8)
        );
    }
    /** Tida går. Svarer med kortet som skal spilles nå, eller null. `vandrer` er om tida teller. */
    steg(dt: number, s: Situasjon, vandrer: boolean): Kort | null {
        this.fred = Math.max(0, this.fred - dt);
        if (!vandrer || s.fare > 0.25) return null;
        if ((this.vent -= dt) > 0) return null;
        const v = this.kort.map((k) => this.passer(k, s)),
            sum = v.reduce((a, b) => a + b, 0);
        if (sum <= 0) {
            this.vent = 6;
            return null;
        }
        let q = this.r() * sum;
        return this.kort[v.findIndex((w) => (q -= w) < 0)] ?? null;
    }
    /** Natta har ventet lenge nok: denne skal komme nå, hvis den kan. */
    krev(id: string, s: Situasjon, hvile: number): Kort | null {
        const k = this.kort.find((q) => q.id === id)!;
        if (
            s.ny ||
            this.fred > 0 ||
            s.liv < 0.45 ||
            s.fare > 0.25 ||
            (k.monstre && s.styrt) ||
            !passerTid(k, s.natt) ||
            s.utetid < (k.utetid ?? 0) ||
            s.naa - (this.brukt.get(id) ?? -1e9) < hvile
        )
            return null;
        return k;
    }
    /** Scenen fikk plass og er i gang. */
    startet(k: Kort, naa: number) {
        this.brukt.set(k.id, naa);
        this.siste.push(k.id);
        if (this.siste.length > 4) this.siste.shift();
        this.forrige = k.stemning;
    }
    /** Det var ikke plass her. Prøv noe annet om et øyeblikk. */
    ikkePlass(k: Kort) {
        this.vent = 1.5;
        this.siste.push(k.id);
        if (this.siste.length > 4) this.siste.shift();
    }
    /** Scenen er over. Farlige steder gir kortere pauser. */
    slutt(k: Kort, s: Pick<Situasjon, 'natt' | 'vei' | 'land'>, opplevd = true) {
        const [a, b] = PAUSE[k.stemning];
        // Gikk eleven rett forbi, kommer det noe nytt med en gang.
        this.vent = opplevd ? bland(a, b, this.r()) * bland(1.12, 0.78, farlighet(s)) : 7;
    }
}
