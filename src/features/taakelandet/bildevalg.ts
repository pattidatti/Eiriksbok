// Bildevalgene, og det eleven kan stille på for seg selv. Ligger for seg selv, så lagringen slipper å laste hele
// grafikken.

export type Bildevalg = 'enkel' | 'vanlig' | 'hoy' | 'ultra' | 'pluss';
export const BILDEVALG: Bildevalg[] = ['enkel', 'vanlig', 'hoy', 'ultra', 'pluss'];

/**
 * Det som kan stilles oppå bildevalget. Tallene til `natur`, `skygge` og `luft` er de samme som bildevalgene:
 * 1 vanlig, 2 høy, 3 ultra, 4 ultra+. -1 følger bildevalget.
 */
export type Finvalg = {
    /** Så mange bilder i sekundet vi sikter på. 0 er alt skjermen klarer. */
    fart: number;
    /** Hvor stort verden tegnes, 0-1. 0 lar spillet finne ut av det. */
    skarphet: number;
    /** Hvor langt unna skogen og gresset er fint. */
    natur: number;
    /** Hvor skarpe skyggene er. Bare på Høy og finere. */
    skygge: number;
    /** Strålene og tåka i lufta. 0 er av. Bare på Høy og finere. */
    luft: number;
    /** Hvor mye stemning av lys og tåke, i prosent. 0 er klart vær. */
    stemning: number;
};
export const STANDARD: Finvalg = {
    fart: 60,
    skarphet: 0,
    natur: -1,
    skygge: -1,
    luft: -1,
    stemning: 100,
};
const LOVLIG: Record<keyof Finvalg, number[]> = {
    fart: [0, 30, 60],
    skarphet: [0, 0.6, 0.8, 1],
    natur: [-1, 1, 2, 3, 4],
    skygge: [-1, 2, 3, 4],
    luft: [-1, 0, 2, 3, 4],
    stemning: [0, 25, 50, 75, 100, 125, 150, 175, 200],
};
/** Bare tall vi kjenner slipper gjennom. Resten blir som standard. */
export const ryddFinvalg = (v: unknown): Finvalg => {
    const inn = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
    return Object.fromEntries(
        (Object.keys(STANDARD) as (keyof Finvalg)[]).map((k) => [
            k,
            LOVLIG[k].includes(inn[k] as number) ? inn[k] : STANDARD[k],
        ])
    ) as Finvalg;
};
