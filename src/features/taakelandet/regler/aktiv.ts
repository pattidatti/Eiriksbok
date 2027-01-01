// De aktive evnene: én knapp, og våpenet ditt bestemmer hva den gjør. Delt av elevene og tjeneren.
// Fila importerer ingenting: `kryp.ts` leser den, og en ring av importer velter spillet.

export type Aktiv = 'stormlop' | 'bakkesmell' | 'bindepil';
/** Så mange sekunder må du vente før neste gang. */
export const EVNEVENT = 20;
/** Så langt rekker Stormløpet, og så vidt treffer Bakkesmellet, i meter. */
export const STORMREKKE = 12,
    SMELLREKKE = 4.2;
/**
 * Hver evne dytter akkurat så hardt. Ingenting annet gjør det, så slik kjenner `skad` dem igjen, også på tjeneren.
 * `tid` er hvor lenge fienden blir stående eller liggende.
 */
export const EVNESLAG = {
    stormlop: { dytt: 11.05, t: 'nede', tid: 1.8, skade: 1.5 },
    bakkesmell: { dytt: 11.45, t: 'nede', tid: 2.2, skade: 1.3 },
    bindepil: { dytt: 11.65, t: 'pust', tid: 3.5, skade: 1.2 },
} as const;
export const evneslag = (dytt: number) =>
    Object.values(EVNESLAG).find((e) => Math.abs(e.dytt - dytt) < 0.01);
