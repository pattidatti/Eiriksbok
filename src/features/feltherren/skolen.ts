// Militærskolen: helt fra side 1, én ny ting per brett. Eleven leser nesten ingenting.
// Her ligger reglene for et brett. Selve brettene står i ovelser.ts.
// En hånd viser grepet, tida står stille til eleven har prøvd, og marka svarer.

import { avstand } from './terreng';
import { kampklar, type Slag } from './sim';
import type { EnhetType, Kart, Oppstilt, Plan, Punkt } from './typer';

/** Så nær må de være for å ta et flagg. Ringen på marka er litt mindre, så det alltid holder å stå i den. */
export const VED_FLAGG = 58;

export interface Steg {
    /** Noen få ord. Tomt betyr at eleven bare skal se hva som skjer. */
    tekst: string;
    /** Veien hånda viser. Den starter hos `fra` og slutter hos `til`, der de er akkurat nå. */
    vis?: { fra?: number; via?: Punkt[]; til?: number };
    /** Knappen for dette slaget soldater lyser. */
    type?: EnhetType;
    /** Knappen «Alle» lyser. */
    alle?: boolean;
    /** Avdelingen eleven skal trykke på. */
    trykk?: number;
    /** Knappen «Hold stand» lyser. */
    hold?: boolean;
    /** Tida står stille til steget er gjort. */
    frys?: boolean;
    gjort: (slag: Slag, valgte: Set<number>) => boolean;
}

export interface Leksjon {
    id: string;
    navn: string;
    steg: Steg[];
    /** Vises når brettet er klart. Én kort setning. */
    laert: string;
    /** Vises når det ikke gikk. Én kort setning. */
    hint: string;
    kart: Kart;
    egne: Oppstilt[];
    fiender: Oppstilt[];
    plan: Plan;
    /** Flagg som skal hentes. */
    flagg?: Punkt[];
    /** Hvor store soldatene tegnes. Er det få av dem, er det plass til at de er store. */
    storrelse: number;
    /** Valget er tatt når alle er i nærkamp. Da spoler vi fram til svaret. */
    spolKamp?: boolean;
    /** Et lite slag der eleven styrer fritt, med de samme knappene som i de store. */
    kamp?: boolean;
    bestaatt: (slag: Slag, flaggTatt: number) => boolean;
}

export const slaatt = (slag: Slag) =>
    slag.enheter.filter((e) => e.side === 1 && !kampklar(e)).length;
export const mine = (slag: Slag) => slag.enheter.filter((e) => e.side === 0);

/** Én gjennomføring av et brett: hvilket steg eleven er på, og om det er klart. */
export class Time {
    nr = 0;
    tatt = new Set<number>();
    klart = false;
    /** Det går ikke an å klare brettet lenger. */
    tapt = false;
    private stille = 0;
    private purr = false;
    private leksjon: Leksjon;

    constructor(leksjon: Leksjon) {
        this.leksjon = leksjon;
    }

    get steg() {
        return this.leksjon.steg[this.nr];
    }
    /** Nå skal eleven tegne en rekke på gresset. Da gjelder streken alltid hele hæren. */
    get tegnerRekke() {
        const { vis } = this.steg;
        return !!vis?.via && vis.fra === undefined;
    }
    get tekst() {
        return this.purr ? 'Ta dem som er igjen!' : this.steg.tekst;
    }

    /** Kalles hele tida. `dt` er tida som gikk i slaget siden sist. */
    oppdater(slag: Slag, valgte: Set<number>, dt: number) {
        const { leksjon: l } = this;
        const egne = mine(slag);
        l.flagg?.forEach((f, i) => {
            if (egne.some((e) => avstand(e, f) < VED_FLAGG)) this.tatt.add(i);
        });
        this.klart = l.bestaatt(slag, this.tatt.size);
        if (this.klart) return;
        const maal = this.steg.vis?.til;
        const borte = maal !== undefined && !kampklar(slag.enheter[maal]);
        if (this.nr + 1 < l.steg.length && (borte || this.steg.gjort(slag, valgte))) {
            this.nr++;
            this.stille = 0;
            return;
        }
        // Står alle stille uten at brettet er klart, må eleven få vite hva som mangler.
        const rolig = slag.enheter.every(
            (e) => !kampklar(e) || (e.tilstand === 'klar' && e.ordre.slag === 'staa')
        );
        this.stille = rolig ? this.stille + dt : 0;
        if (!rolig) this.purr = false;
        if (this.stille < 2.2) return;
        this.stille = 0;
        // I et lite slag er det slaget selv som avgjør.
        if (l.kamp) this.purr = this.nr === l.steg.length - 1;
        else if (egne.some((e) => !kampklar(e))) this.tapt = true;
        else if (l.fiender.length && this.nr === l.steg.length - 1) this.purr = true;
        else this.nr = 0;
    }
}
