// Kontrakten mellom Tegner (som vet hvor alle står) og en stil (som vet hvordan det ser ut).

import type { Enhet, EnhetType, Kart, Punkt } from '../typer';
import type { Stempler } from './stempel';

/** Én figur på marka. `n` følger figuren hele slaget og gir den sitt eget utseende. */
export interface Figur extends Punkt {
    n: number;
}

export interface Form {
    /** Antall figurer når avdelingen er full. */
    antall: number;
    /** Hvor mange det er plass til i én rad. */
    bredde: number;
    /** Avstand langs rada og mellom radene, i kartenheter. */
    dx: number;
    dy: number;
    /** Omtrentlig størrelse på en figur. */
    r: number;
}

/** En avdeling slik den skal tegnes akkurat nå. */
export interface Tropp extends Punkt {
    e: Enhet;
    form: Form;
    /** I samme rekkefølge som i rekka: de første står fremst. */
    figurer: Figur[];
    /** Retningen de ser. */
    fx: number;
    fy: number;
    flykter: boolean;
    valgt: boolean;
    /** Har vunnet, og hopper og løfter våpnene. */
    jubel: boolean;
    /** Teller skrittene mens de går. Står stille når de gjør det. */
    steg: number;
}

export interface Merke extends Punkt {
    e: Enhet;
    valgt: boolean;
    /** Sant i de blinkene der en vaklende avdeling skal lyse. */
    blink: boolean;
    /** Hvor i bølgen fana er. */
    vift: number;
}

/** Det eleven tegner akkurat nå: en vei å gå, eller en linje å stille seg opp langs. */
export interface Tegnet {
    slag: 'sti' | 'linje';
    /** Frihåndskurven. */
    punkter: Punkt[];
    /** Der avdelingene havner. */
    plasser: (Punkt & { retning: number })[];
    angrip: boolean;
}

export type OrdreSlag = 'gaa' | 'angrip';

export interface Stil {
    form: Record<EnhetType, Form>;
    stempler: Stempler;
    pil: { farge: string; bredde: number };
    /** Maler terrenget på et lerret. `skala` 1 = én piksel per enhet på kartet. */
    malKart: (kart: Kart, skala: number) => HTMLCanvasElement;
    /** Den som faller, males rett på terrenget og blir liggende. */
    malFallen: (ctx: CanvasRenderingContext2D, f: Figur, e: Enhet) => void;
    /** Alt som ligger på bakken under figurene: skygge, valgt-merke, front. */
    tegnUnder: (ctx: CanvasRenderingContext2D, t: Tropp) => void;
    tegnFolk: (ctx: CanvasRenderingContext2D, t: Tropp) => void;
    tegnMerke: (ctx: CanvasRenderingContext2D, m: Merke) => void;
    /** Veien en valgt avdeling skal gå. */
    tegnOrdre: (ctx: CanvasRenderingContext2D, vei: Punkt[], slag: OrdreSlag) => void;
    /** Kurven eleven tegner, og gjennomsiktige rammer der avdelingene havner. */
    tegnPlan: (ctx: CanvasRenderingContext2D, plan: Tegnet) => void;
    tegnSone: (ctx: CanvasRenderingContext2D, soneX: number) => void;
    boks: { fyll: string; strek: string };
    /** Ringen der ordren landet. */
    ring: Record<OrdreSlag, string>;
}
