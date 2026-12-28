// Felles typer. Meter, sekunder og kilonewton per meter dybde. Y peker opp.

export interface Punkt {
    x: number;
    y: number;
}

/** En rad steiner mellom to punkter. `bue` er hvor høyt midten er dratt opp fra den rette linja. */
export interface Del {
    id: number;
    a: Punkt;
    b: Punkt;
    bue: number;
    /** Tykkelse. */
    t: number;
    /** Vegg som står der fra før. Fortegnet sier hvilken vei den vokser når den gjøres tykkere. */
    fast?: -1 | 1;
    /** Tykkelsen den hadde da brettet begynte. Bare det eleven legger til, koster stein. */
    t0?: number;
    /** Hører til brettet og kan ikke endres. */
    laast?: true;
    /** Samme del på den andre siden, når eleven bygger speilvendt. */
    tvilling?: number;
}

export interface Sone {
    x0: number;
    x1: number;
    y0: number;
    y1: number;
    /** «vann» er elva, «rom» er gulvet der folk skal gå. */
    slag: 'vann' | 'rom';
}

export interface Last {
    /** «blokk» er en tung stein som senkes ned ovenfra ved x. De andre går langs veien. */
    slag: 'mann' | 'okse' | 'blokk';
    /** Kilonewton. */
    vekt: number;
    start: number;
    x?: number;
    /** Høyden blokka henger i før den senkes. */
    y?: number;
}

export type Poly = Punkt[];
