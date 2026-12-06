/** Felles for filmen om urfolk i Arktis: land-id-er og farger. */

export type LngLat = [number, number];

/** ISO 3166-1 numerisk, slik verdenskartet bruker dem. */
export const ID = {
    norge: '578',
    sverige: '752',
    finland: '246',
    russland: '643',
    gronland: '304',
    canada: '124',
    usa: '840',
    danmark: '208',
    island: '352',
};

export const FARGE = {
    hav: '#cfe3f1',
    land: '#f3eee0',
    landKant: '#b9ad92',
    tekst: '#0f172a',
    grense: '#b91c1c',
    sameland: '#fdba74',
    sapmi: '#c2410c',
    inuittland: '#a7f3d0',
    medlem: '#fbbf24',
    medlemMork: '#b45309',
    stanset: '#cbd5e1',
};
