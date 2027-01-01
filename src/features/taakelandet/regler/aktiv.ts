// De aktive evnene og formlene: hva hvert treff gjør med fienden. Delt av elevene og tjeneren.
// Fila importerer ingenting: `kryp.ts` leser den, og en ring av importer velter spillet.

/** Våpenevnene: tre for hvert våpen, én i hver av de tre første rutene på linja. */
export type Aktiv = 'stormlop' | 'fallhugg' | 'bakkesmell' | 'flerrehugg' | 'bindepil' | 'taupil';
export type Vaapenslag = 'sverd' | 'tohand' | 'bue';
/** Evnene til hvert våpen, i den rekkefølgen de ligger på linja. Den på nivå 35 er ikke laget ennå. */
export const VAAPENEVNER: Record<Vaapenslag, Aktiv[]> = {
    sverd: ['stormlop', 'fallhugg'],
    tohand: ['bakkesmell', 'flerrehugg'],
    bue: ['bindepil', 'taupil'],
};
/** Så mange sekunder må du vente før neste gang. */
export const EVNEVENT: Record<Aktiv, number> = {
    stormlop: 20,
    bakkesmell: 20,
    bindepil: 20,
    fallhugg: 16,
    flerrehugg: 16,
    taupil: 12,
};
/** Så langt rekker Stormløpet, og så vidt treffer Bakkesmellet og Flerrehugget, i meter. */
export const STORMREKKE = 12,
    SMELLREKKE = 4.2,
    FLERREREKKE = 4.6;
type Slaget = {
    /** Skade, regnet i vanlige slag. */
    skade: number;
    /** Over åtte går det forbi skjoldene. */
    dytt: number;
    /** Så langt fienden flyttes. Uten tallet er det `dytt`. */
    flytt?: number;
    /** Det fienden blir gjort til, og hvor lenge. */
    t?: 'nede' | 'pust';
    tid?: number;
    svimmel?: boolean;
};
/** Hvert slag har et navn, og det er navnet som går over nettet. */
export const EVNESLAG = {
    stormlop: { dytt: 11, flytt: 2, t: 'nede', tid: 1.8, skade: 1.5, svimmel: true },
    bakkesmell: { dytt: 11, flytt: 2, t: 'nede', tid: 2.2, skade: 1.3 },
    bindepil: { dytt: 11, flytt: 2, t: 'pust', tid: 3.5, skade: 1.2 },
    fallhugg: { dytt: 11, flytt: 4, t: 'nede', tid: 1.6, skade: 1.4 },
    flerrehugg: { dytt: 12, t: 'pust', tid: 0.9, skade: 1.4 },
    taupil: { dytt: 2, skade: 0.8 },
    gnist: { dytt: 2, skade: 1.2 },
    trollvind: { dytt: 12, t: 'pust', tid: 0.8, skade: 0.3 },
    frostpust: { dytt: 9, flytt: 0.5, t: 'pust', tid: 2.6, skade: 0.7 },
    lynslag: { dytt: 11, flytt: 1, t: 'pust', tid: 1, skade: 2.6 },
} as const satisfies Record<string, Slaget>;
export type Evneslag = keyof typeof EVNESLAG;
export const evneslag = (e: unknown): Slaget | undefined =>
    typeof e === 'string' && Object.hasOwn(EVNESLAG, e) ? EVNESLAG[e as Evneslag] : undefined;
/** Fallhugget slår hardere jo høyere du faller: fra én og en halv til fire ganger et vanlig slag. */
export const fallkraft = (fall: number) =>
    Math.min(4, EVNESLAG.fallhugg.skade + Math.max(0, fall - 2) * 0.16);
