// Et koselig hjem gjør deg uthvilt. Jo mer du har pyntet, jo lenger lærer du fortere.

import { pakkOpp } from './klosser';
import { BYGG, type Byggting, type Teig } from './teig';

/** Tingene som gjør et hjem koselig. Hver av dem teller én gang. */
export const KOSETING: Byggting[] = [
    'peis',
    'teppe',
    'bord',
    'stol',
    'hylle',
    'lykt',
    'blomster',
    'banner',
];
/** Tingene du har som gjør det koselig, én av hvert slag. */
export const kosetingene = (t: Pick<Teig, 'bygg'>) =>
    KOSETING.filter((k) => t.bygg.some((b) => b.t === k));
/** Fra 0 til 10: ett poeng per slags ting, og to for tak over hodet. */
export const kosen = (t: Pick<Teig, 'bygg' | 'klosser'>) =>
    kosetingene(t).length + (pakkOpp(t.klosser).some((k) => k.t === 'tak') ? 2 : 0);
/** Det som mangler, med navn, så eleven vet hva som kan gjøre det bedre. */
export const mangler = (t: Pick<Teig, 'bygg' | 'klosser'>) => [
    ...(pakkOpp(t.klosser).some((k) => k.t === 'tak') ? [] : ['tak']),
    ...KOSETING.filter((k) => !t.bygg.some((b) => b.t === k)).map((k) =>
        BYGG[k].navn.toLowerCase()
    ),
];
/** Hvor mange sekunder du er uthvilt etter ei natt her. */
export const hviletid = (kos: number) => 180 + kos * 60;
/** Så mye fortere du lærer når du er uthvilt. */
export const HVILEBONUS = 1.3;
