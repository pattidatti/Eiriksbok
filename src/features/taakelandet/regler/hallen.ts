// Handelshallen: elevene legger ut det de vil selge eller kjøpe, og handelen skjer også når de er logget av.
//
// Alt som ligger ute, er betalt på forhånd: varene i et salg og pengene i et kjøp er tatt fra eleven når budet
// legges ut. Derfor kan ingen selge noe de ikke har, og summen av varer og penger er alltid den samme, bortsett
// fra avgiften.

import { budmaks, kanByttes, type Bunke } from './bytte';
import { TING, type Tingen } from './ting';

export type Budslag = 'selg' | 'kjop';
export type Hallbud = {
    id: number;
    eier: number;
    slag: Budslag;
    t: Tingen;
    /** Så mange er igjen. */
    n: number;
    /** Kobber for hver. */
    pris: number;
    /** Dagen i verden da det ble lagt ut. Den står nesten stille i feriene. */
    dag: number;
};
/** Det en elev har til gode. Det hentes i hallen eller i en bank. */
export type Kasse = { varer: Bunke[]; penger: number };
export type Hall = { nr: number; bud: Hallbud[]; kasser: Record<number, Kasse> };
export type Handlet = { eier: number; slag: Budslag; t: Tingen; n: number; kobber: number };

export const MAKSBUD = 8,
    MAKSPRIS = 9999,
    /** Så mange dager i verden ligger et bud ute før eleven får det tilbake. */
    BUDDAGER = 14,
    AVGIFT = 0.05;
/** Det selgeren sitter igjen med. Små salg er uten avgift. */
export const etterAvgift = (kobber: number) => kobber - Math.floor(kobber * AVGIFT);
export const tomHall = (): Hall => ({ nr: 1, bud: [], kasser: {} });
export const tomKasse = (): Kasse => ({ varer: [], penger: 0 });
/** Eleven begynner på nytt. Budene og kassa hører til den gamle figuren og blir borte sammen med den. */
export const glemEier = (h: Hall, eier: number) => {
    h.bud = h.bud.filter((b) => b.eier !== eier);
    delete h.kasser[eier];
};
export const kassaTil = (h: Hall, eier: number) => h.kasser[eier] ?? tomKasse();
const heltTall = (n: unknown, fra: number, til: number) =>
    Number.isInteger(n) && (n as number) >= fra && (n as number) <= til;
export const gyldigHallbud = (slag: unknown, t: unknown, n: unknown, pris: unknown) =>
    (slag === 'selg' || slag === 'kjop') &&
    typeof t === 'string' &&
    Object.hasOwn(TING, t) &&
    kanByttes(t as Tingen) &&
    heltTall(n, 1, budmaks(t as Tingen)) &&
    heltTall(pris, 1, MAKSPRIS) &&
    (n as number) * (pris as number) <= 1e6;
const iKassa = (h: Hall, eier: number, l: Bunke[], penger: number) => {
    const k = (h.kasser[eier] ??= tomKasse());
    k.penger += penger;
    for (const { t, n } of l) {
        const p = k.varer.find((q) => q.t === t);
        if (p) p.n += n;
        else k.varer.push({ t, n });
    }
};
/** Budene fra andre som passer, det beste for deg først. Er to like gode, går det eldste foran. */
export const passer = <B extends Pick<Hallbud, 'id' | 'slag' | 't' | 'pris'>>(
    l: B[],
    slag: Budslag,
    t: Tingen,
    pris: number
) =>
    l
        .filter(
            (b) =>
                b.t === t && b.slag !== slag && (slag === 'kjop' ? b.pris <= pris : b.pris >= pris)
        )
        .sort((a, b) => (slag === 'kjop' ? a.pris - b.pris : b.pris - a.pris) || a.id - b.id);
/**
 * Legger ut et bud. Først handles det med dem som alt ligger ute, og alltid til prisen de har satt. Resten blir
 * liggende, eller går tilbake når `naa` er satt. Svaret er det eleven får med en gang, og hvem som solgte eller
 * kjøpte.
 */
export const leggUt = (h: Hall, b: Omit<Hallbud, 'id'>, naa: boolean) => {
    const faar = tomKasse(),
        handlet: Handlet[] = [];
    let igjen = b.n;
    for (const o of passer(
        h.bud.filter((q) => q.eier !== b.eier),
        b.slag,
        b.t,
        b.pris
    )) {
        if (!igjen) break;
        const n = Math.min(igjen, o.n),
            kobber = n * o.pris;
        igjen -= n;
        o.n -= n;
        if (b.slag === 'kjop') {
            // Pengene var lagt av til din egen pris. Var det billigere, får du resten tilbake.
            faar.penger += n * (b.pris - o.pris);
            iKassa(h, o.eier, [], etterAvgift(kobber));
        } else {
            faar.penger += etterAvgift(kobber);
            iKassa(h, o.eier, [{ t: b.t, n }], 0);
        }
        handlet.push({
            eier: o.eier,
            slag: o.slag,
            t: b.t,
            n,
            kobber: o.slag === 'selg' ? etterAvgift(kobber) : kobber,
        });
    }
    h.bud = h.bud.filter((q) => q.n > 0);
    if (b.slag === 'kjop' && igjen < b.n) faar.varer.push({ t: b.t, n: b.n - igjen });
    if (igjen && naa) {
        if (b.slag === 'kjop') faar.penger += igjen * b.pris;
        else faar.varer.push({ t: b.t, n: igjen });
    } else if (igjen) h.bud.push({ ...b, id: h.nr++, n: igjen });
    return { faar, handlet };
};
/** Tar ned et bud. Det som er igjen, legges i kassa til eieren. */
export const taNed = (h: Hall, b: Hallbud) => {
    h.bud = h.bud.filter((q) => q !== b);
    if (b.slag === 'selg') iKassa(h, b.eier, [{ t: b.t, n: b.n }], 0);
    else iKassa(h, b.eier, [], b.n * b.pris);
};
/** Tømmer kassa til en elev, så langt det går på en gang. */
export const tomKassa = (h: Hall, eier: number, slag: number): Kasse => {
    const k = h.kasser[eier];
    if (!k) return tomKasse();
    const ut: Kasse = { varer: [], penger: k.penger },
        rest: Bunke[] = [];
    for (const { t, n } of k.varer) {
        const tar = ut.varer.length < slag ? Math.min(n, budmaks(t)) : 0;
        if (tar) ut.varer.push({ t, n: tar });
        if (n > tar) rest.push({ t, n: n - tar });
    }
    if (rest.length) h.kasser[eier] = { varer: rest, penger: 0 };
    else delete h.kasser[eier];
    return ut;
};
/** Hva det koster å kjøpe `n` nå, eller hva du får for å selge dem. `tak` er den dårligste prisen du må godta. */
export const hvaKoster = (
    l: Pick<Hallbud, 'id' | 'slag' | 't' | 'n' | 'pris'>[],
    slag: Budslag,
    t: Tingen,
    n: number
) => {
    let igjen = n,
        kobber = 0,
        tak = 0;
    for (const b of passer(l, slag, t, slag === 'kjop' ? MAKSPRIS : 1)) {
        if (!igjen) break;
        const k = Math.min(igjen, b.n);
        igjen -= k;
        kobber += slag === 'selg' ? etterAvgift(k * b.pris) : k * b.pris;
        tak = b.pris;
    }
    return { n: n - igjen, kobber, tak };
};
