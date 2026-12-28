// Felles typer for Feltherren (`/oving/feltherren`).

export type EnhetType = 'spyd' | 'sverd' | 'bue' | 'rytter';
/** 0 = eleven (starter til venstre), 1 = fienden. */
export type Side = 0 | 1;

export interface Punkt {
    x: number;
    y: number;
}

export interface Ellipse extends Punkt {
    rx: number;
    ry: number;
}

export interface Kart {
    id: string;
    /** Bare for øyet: farger marka, og lar det snø eller ligge tåke. */
    vaer?: 'snoe' | 'hete' | 'taake';
    /** Bare for øyet: telt og halmdukker rundt øvelsesmarka. */
    leir?: boolean;
    /** Åser: høyden er i meter på toppen og faller mykt til null i kanten. */
    aaser: (Ellipse & { h: number })[];
    skog: Ellipse[];
    myr: Ellipse[];
    elv?: {
        punkter: Punkt[];
        bredde: number;
        /** Går an å vade over. Det er tungt og kaldt. */
        grunn?: boolean;
    };
    /** Broer går på tvers av elva, altså langs x-aksen. */
    broer: (Punkt & { lengde: number; bredde: number })[];
}

export type Ordre =
    | { slag: 'staa' }
    | {
          slag: 'gaa';
          x: number;
          y: number;
          /** Avdelingen de skal angripe når den tegnede veien er gått. */ saa?: number;
      }
    | { slag: 'angrip'; id: number };

export type Tilstand = 'klar' | 'marsj' | 'kamp' | 'flykter' | 'borte';

/** Hvor på avdelingen slaget traff. */
export type Vinkel = 'front' | 'flanke' | 'bak';

export interface Enhet {
    id: number;
    side: Side;
    type: EnhetType;
    x: number;
    y: number;
    /** Radianer. 0 = mot høyre. */
    retning: number;
    /** Hvor mange som står igjen, i prosent. */
    styrke: number;
    /** Kampmot. Faller det for lavt, flykter avdelingen. */
    mot: number;
    /** Hvor uthvilte de er. */
    krefter: number;
    ordre: Ordre;
    sti: Punkt[];
    stiAlder: number;
    /** Tak på farten når flere går sammen, så rekka holder seg samlet. */
    maksFart: number;
    /** Veien de skal vende når de er framme. */
    vend: number | null;
    tilstand: Tilstand;
    /** Avdelingen de slåss mot akkurat nå. */
    motstander: number | null;
    /** 0-1. Fart bygget opp av å løpe fritt. Gir støt når de treffer. */
    tilsprang: number;
    /** Når de sist var i nærkamp eller ble truffet av piler. */
    sistUro: number;
    piler: number;
    nesteSkudd: number;
    /** Der KI-en satte dem. En avdeling som holder stillingen, går tilbake hit. */
    post: Punkt;
    jagerTil: number;
    jagerPause: number;
    /** Står i skog og er ikke oppdaget av motparten. */
    skjult: boolean;
    sistSkjult: number;
    /** Tatt på marsj. Uten rekke slåss de dårlig til de får stilt seg opp. */
    overrumplet?: boolean;
    /** Har fått ordre om å holde stand. Fotfolk lager da en vegg av skjold. */
    holder: boolean;
    /** Tida ordren om å holde stand kom. */
    holdtFra: number;
    /** Alle som fikk den samme ordren om å gå sammen. */
    flokk: number | null;
    /** Marsjen de tok pause fra for å hjelpe en i flokken. */
    videre: { sti: Punkt[]; maksFart: number; vend: number | null } | null;
    /** 0-3. Slag de har vunnet før. Veteraner slår hardere og holder motet bedre. */
    erfaring: number;
}

export interface Regnskap {
    /** Skade gjort, i avdelingsprosent (100 = én hel avdeling). */
    front: number;
    flanke: number;
    bak: number;
    piler: number;
    stot: number;
    /** Den delen av skaden som ble gjort nedover en bakke. */
    ovenfra: number;
    /** Den delen som ble gjort oppover en bakke. */
    nedenfra: number;
    /** Den delen som ble gjort like ved ei bru. */
    vedBru: number;
    spydMotRytter: number;
    /** Fiendens avdelinger som er truffet i siden eller ryggen i nærkamp. */
    omgaatt: Set<number>;
    /** Fiendens avdelinger som forlot stillingen for å jage. */
    lokket: Set<number>;
    /** Egne ryttere som red rett inn i spyd. */
    ritMotSpyd: number;
}

export type Hendelse =
    | { slag: 'flanke' | 'bak'; id: number; tid: number }
    | { slag: 'flukt'; id: number; tid: number }
    | { slag: 'spydvegg'; id: number; tid: number }
    | { slag: 'lokket'; id: number; tid: number }
    | { slag: 'bakhold'; id: number; tid: number }
    | { slag: 'sett'; id: number; tid: number }
    | { slag: 'hjelp'; id: number; tid: number };

export interface Pil {
    fra: Punkt;
    til: Punkt;
    tid: number;
}

export type Plan = 'angrip' | 'hold' | 'kolonne' | 'marsj' | 'ingen';

export interface Oppstilt extends Punkt {
    type: EnhetType;
    retning?: number;
    /** Bare i felttoget, der hæren følger med fra slag til slag. */
    styrke?: number;
    mot?: number;
    erfaring?: number;
}
