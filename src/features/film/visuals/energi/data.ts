/**
 * Verdens energibruk i TWh, fra Energistabelen i artikkelen (Ritchie mfl., 2020).
 * Brukes bare til høyden på søyler, lag og linjer. Tallene skrives ikke i bildet.
 */
export type Kilde = 'ved' | 'kull' | 'olje' | 'gass' | 'vannAtom' | 'solVind';

export const AAR = [1800, 1850, 1900, 1950, 1975, 2000, 2025];

export const DATA: Record<Kilde, number[]> = {
    ved: [5556, 7222, 6111, 7500, 9732, 12623, 12526],
    kull: [97, 569, 5728, 12603, 18045, 27453, 46120],
    olje: [0, 0, 181, 5444, 31997, 42987, 55826],
    gass: [0, 0, 64, 2092, 11660, 23994, 41860],
    vannAtom: [0, 0, 17, 333, 2570, 10467, 13102],
    solVind: [0, 0, 0, 0, 164, 958, 8432],
};

export const FARGER: Record<Kilde, string> = {
    ved: '#4d7c0f',
    kull: '#111827',
    olje: '#92400e',
    gass: '#2563eb',
    vannAtom: '#0891b2',
    solVind: '#eab308',
};

export const NAVN: Record<Kilde, string> = {
    ved: 'Ved og planter',
    kull: 'Kull',
    olje: 'Olje',
    gass: 'Gass',
    vannAtom: 'Vann og atom',
    solVind: 'Sol, vind og annet',
};
