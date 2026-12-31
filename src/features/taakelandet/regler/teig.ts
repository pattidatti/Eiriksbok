// Teigen: din egen bit av landet. Hvor den kan ligge, hva du kan bygge, og hvem som får bruke det.

import { BASELAND, LYKTESTAD } from './baser';
import { funnIVeien } from './funn';
import { gardVed } from './gardene';
import { gruveVed } from './gruver';
import { AAPNINGER } from './huler';
import { BYRADIUS, DALGROTTA, RAVNEBORG, STED, VEI, elvVed, hoyde, linjene } from './kart';
import { klem } from './tall';
import type { Benk, Tingen } from './ting';
import { sperret, type Verden } from './verden';

export const TEIGSIDE = 36;
export const SKJOTEPRIS = 60;
export type Byggting =
    | 'telt'
    | 'hytte'
    | 'hus'
    | 'arbeidsbenk'
    | 'ovn'
    | 'gryte'
    | 'smie'
    | 'kiste'
    | 'aaker'
    | 'lykt'
    | 'gjerde'
    | 'mur'
    | 'port'
    | 'taarn'
    | 'hode'
    | 'seng'
    | 'bord'
    | 'stol'
    | 'peis'
    | 'teppe'
    | 'hylle'
    | 'plante'
    | 'banner'
    | 'blomster'
    | 'snorkestein'
    | 'lyktetre'
    | 'trollkonge';
/** `y` er med når tingen står på et gulv og ikke på bakken. */
export type Bygd = { t: Byggting; x: number; z: number; r: number; tid?: number; y?: number };
export type Hvem = 'meg' | 'klan' | 'alle' | 'betaling';
export type Teig = {
    x: number;
    z: number;
    navn: string;
    bygg: Bygd[];
    /** Vegger, gulv og tak, pakket til én tekst. Se klosser.ts. */
    klosser?: string;
    hvem: Hvem;
    pris: number;
    /** Stedet den sto før den ble flyttet fordi den sto i veien for noe. Da får eleven vite det. */
    fra?: { x: number; z: number };
    /** Mynter andre har lagt igjen. */
    kasse: number;
    /** Hvor kjent teigen er, 0-1. Vokser når alle får bruke den gratis. */
    kjent: number;
    besok: number;
};
export type Byggvare = {
    navn: string;
    om: string;
    gruppe: 'Møbler' | 'Benker' | 'Ute' | 'Gammelt';
    koster: [Tingen, number][];
    niva: number;
    xp: number;
    /** Lengde og bredde i meter. */
    l: number;
    b: number;
    /** Hvor høy den er å støte borti. 0 kan du gå over. */
    h: number;
    benk?: Benk;
    /** Må være gjort før den kan settes ned. */
    krever?: string;
};
// prettier-ignore
export const BYGG: Record<Byggting, Byggvare> = {
    seng:        { navn: 'Seng', gruppe: 'Møbler', om: 'Faller du i nærheten, våkner du her.', koster: [['tre', 3]], niva: 1, xp: 20, l: 1.5, b: 2.4, h: 0.6 },
    kiste:       { navn: 'Kiste', gruppe: 'Møbler', om: 'Åpner banken din hjemmefra.', koster: [['tre', 4]], niva: 2, xp: 24, l: 1.5, b: 1.1, h: 0.9 },
    bord:        { navn: 'Bord', gruppe: 'Møbler', om: 'Med duk, mat og lys.', koster: [['tre', 2]], niva: 2, xp: 10, l: 2, b: 1.2, h: 0.9 },
    stol:        { navn: 'Krakk', gruppe: 'Møbler', om: 'En krakk til bordet.', koster: [['tre', 1]], niva: 2, xp: 6, l: 0.7, b: 0.7, h: 0.5 },
    teppe:       { navn: 'Teppe', gruppe: 'Møbler', om: 'Mykt under føttene.', koster: [['urt', 2]], niva: 3, xp: 10, l: 2.6, b: 1.8, h: 0 },
    peis:        { navn: 'Peis', gruppe: 'Møbler', om: 'Varmer og lyser. Du kan lage mat på den.', koster: [['stein', 5]], niva: 4, xp: 30, l: 1.9, b: 1, h: 2.4, benk: 'gryte' },
    hylle:       { navn: 'Hylle', gruppe: 'Møbler', om: 'Full av krukker og bøker.', koster: [['tre', 2]], niva: 4, xp: 12, l: 1.8, b: 0.6, h: 2 },
    banner:      { navn: 'Banner', gruppe: 'Møbler', om: 'I fargen til tomta di.', koster: [['tre', 1], ['urt', 1]], niva: 5, xp: 12, l: 1.1, b: 0.3, h: 0 },
    hode:        { navn: 'Haugkallens hode', gruppe: 'Møbler', om: 'Beviset på at du slo ham.', koster: [], niva: 1, xp: 0, l: 1.6, b: 1.2, h: 1.6, krever: 'kjempe:dal' },
    arbeidsbenk: { navn: 'Arbeidsbenk', gruppe: 'Benker', om: 'Fyll krukker og sy klær.', koster: [['tre', 5]], niva: 1, xp: 30, l: 2.2, b: 1.1, h: 1, benk: 'arbeidsbenk' },
    gryte:       { navn: 'Gryte', gruppe: 'Benker', om: 'Stek kjøtt og kok suppe.', koster: [['stein', 4], ['tre', 2]], niva: 2, xp: 30, l: 1.7, b: 1.5, h: 0.8, benk: 'gryte' },
    ovn:         { navn: 'Ovn', gruppe: 'Benker', om: 'Brenn krukker og smelt malm.', koster: [['stein', 8], ['leire', 4]], niva: 3, xp: 50, l: 2.2, b: 2.1, h: 2.2, benk: 'ovn' },
    smie:        { navn: 'Smie', gruppe: 'Benker', om: 'Lag våpen og redskap.', koster: [['stein', 8], ['barre', 3]], niva: 6, xp: 90, l: 1.9, b: 1.5, h: 1.1, benk: 'smie' },
    telt:        { navn: 'Telt', gruppe: 'Ute', om: 'Faller du i nærheten, våkner du her og ikke i Klokkeheim.', koster: [['tre', 4]], niva: 1, xp: 30, l: 3, b: 3.4, h: 0 },
    lykt:        { navn: 'Lykt', gruppe: 'Ute', om: 'Lyser opp når det blir mørkt.', koster: [['tre', 2]], niva: 1, xp: 12, l: 0.5, b: 0.5, h: 2.9 },
    gjerde:      { navn: 'Gjerde', gruppe: 'Ute', om: 'Tre meter lavt gjerde.', koster: [['tre', 1]], niva: 1, xp: 6, l: 3, b: 0.3, h: 1.1 },
    blomster:    { navn: 'Blomsterbed', gruppe: 'Ute', om: 'Får sommerfuglene til å komme.', koster: [['urt', 1]], niva: 2, xp: 10, l: 2, b: 1.2, h: 0 },
    aaker:       { navn: 'Urteåker', gruppe: 'Ute', om: 'Gir seks urter hver gang den er moden.', koster: [['tre', 2], ['urt', 3]], niva: 2, xp: 30, l: 4, b: 3, h: 0 },
    plante:      { navn: 'Lite tre', gruppe: 'Ute', om: 'Et tre som aldri blir hogd.', koster: [['urt', 1], ['tre', 1]], niva: 3, xp: 10, l: 1, b: 1, h: 3 },
    snorkestein: { navn: 'Snorkesteinen', gruppe: 'Ute', om: 'Et lite troll som sover i hagen din.', koster: [], niva: 1, xp: 0, l: 1.9, b: 1.7, h: 1.2, krever: 'skatt:snorkestein' },
    lyktetre:    { navn: 'Lyktetreet', gruppe: 'Ute', om: 'Lyser opp hagen når det blir mørkt.', koster: [], niva: 1, xp: 0, l: 0.9, b: 0.9, h: 3, krever: 'skatt:lyktetre' },
    trollkonge:  { navn: 'Trollkongen', gruppe: 'Ute', om: 'Han passer på huset ditt.', koster: [], niva: 1, xp: 0, l: 1.8, b: 1.8, h: 2.2, krever: 'skatt:trollkonge' },
    hytte:       { navn: 'Hytte', gruppe: 'Gammelt', om: '', koster: [['tre', 20], ['stein', 10]], niva: 5, xp: 120, l: 5.6, b: 5, h: 5 },
    hus:         { navn: 'Stort hus', gruppe: 'Gammelt', om: '', koster: [['tre', 35], ['stein', 25], ['leire', 10]], niva: 14, xp: 300, l: 5.6, b: 5.4, h: 7 },
    mur:         { navn: 'Steinmur', gruppe: 'Gammelt', om: '', koster: [['stein', 5]], niva: 7, xp: 24, l: 4, b: 1, h: 3 },
    port:        { navn: 'Borgport', gruppe: 'Gammelt', om: '', koster: [['stein', 10], ['tre', 6]], niva: 10, xp: 90, l: 5.4, b: 1.4, h: 5 },
    taarn:       { navn: 'Tårn', gruppe: 'Gammelt', om: '', koster: [['stein', 20], ['tre', 6]], niva: 12, xp: 160, l: 3.6, b: 3.6, h: 8 },
};
export const BYGGTING = Object.keys(BYGG) as Byggting[];
export const nyTeig = (x: number, z: number, navn: string): Teig => ({
    x: Math.round(x),
    z: Math.round(z),
    navn,
    bygg: [],
    hvem: 'alle',
    pris: 2,
    kasse: 0,
    kjent: 0,
    besok: 0,
});
/** Hvorfor teigen ikke kan ligge her, eller tom tekst hvis den kan. */
/** Tomtene til dem som bodde her før elevene kom. Husene ligger i naboer.ts. */
export const NABOTOMT: Record<'stua' | 'borgen', [number, number]> = {
    stua: [-72, 196],
    borgen: [RAVNEBORG.x, RAVNEBORG.z],
};
/** `grend`: her er det en fast tomt i grenda til en base, så plassen rundt basen er ikke i veien. */
export const hvorforIkke = (
    x: number,
    z: number,
    andre: { x: number; z: number }[] = [],
    grend = false
) => {
    if (Math.hypot(x, z) < BYRADIUS + 70) return 'Det er for nær Klokkeheim.';
    if (Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 65) return 'Det er for nær Dalgrotta.';
    if (
        STED.some((s) => s.i && Math.hypot(s.x - x, s.z - z) < (grend ? 78 : BASELAND)) ||
        gardVed(x, z, 56) ||
        gruveVed(x, z, 48)
    )
        return 'Stedet her er for alle.';
    if (Math.hypot(LYKTESTAD.x - x, LYKTESTAD.z - z) < LYKTESTAD.r)
        return 'Her skal det bygges en ny by.';
    if (
        [...andre, ...Object.values(NABOTOMT).map(([a, b]) => ({ x: a, z: b }))].some(
            (t) => Math.abs(t.x - x) < TEIGSIDE + 6 && Math.abs(t.z - z) < TEIGSIDE + 6
        )
    )
        return 'Noen andre bor her.';
    if (AAPNINGER.some((q) => Math.hypot(q.x - x, q.z - z) < TEIGSIDE / 2 + 9))
        return 'Det er en hule her. Den er for alle.';
    if (funnIVeien(x, z, TEIGSIDE * 0.62)) return 'Det står noe gammelt her som er for alle.';
    let lav = 1e9,
        hoy = -1e9;
    const h = TEIGSIDE / 2,
        { veier } = linjene();
    for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
            const px = x + a * h,
                pz = z + b * h,
                y = hoyde(px, pz),
                e = elvVed(px, pz);
            if (y < 1.8 || e.d < e.bred + 2) return 'Det er for vått her.';
            lav = Math.min(lav, y);
            hoy = Math.max(hoy, y);
        }
    if (hoy - lav > 11) return 'Det er for bratt her.';
    for (const v of veier)
        for (let i = 0; i < v.x.length; i++)
            if (Math.abs(v.x[i] - x) < h + 4 && Math.abs(v.z[i] - z) < h + 4)
                return 'Veien går rett gjennom her.';
    return '';
};
type Boks = { x: number; z: number; r: number; l: number; b: number };
/** Overlapper to dreide rektangler? */
const overlapper = (p: Boks, q: Boks) => {
    for (const r of [p.r, p.r + Math.PI / 2, q.r, q.r + Math.PI / 2]) {
        const ax = Math.cos(r),
            az = -Math.sin(r),
            ut = (o: Boks) =>
                (o.l / 2) * Math.abs(Math.cos(o.r) * ax - Math.sin(o.r) * az) +
                (o.b / 2) * Math.abs(Math.sin(o.r) * ax + Math.cos(o.r) * az);
        if (Math.abs((q.x - p.x) * ax + (q.z - p.z) * az) > ut(p) + ut(q) - 0.12) return false;
    }
    return true;
};
/** Så langt fra midten av tomta noe kan stå, i meter. */
export const innenfor = (t: Bygd['t']) => TEIGSIDE / 2 - Math.min(BYGG[t].l, BYGG[t].b) / 2;
export const hvorforIkkeBygge = (t: Teig, ny: Bygd) => {
    const v = BYGG[ny.t],
        h = innenfor(ny.t);
    if (Math.abs(ny.x - t.x) > h || Math.abs(ny.z - t.z) > h) return 'Det er utenfor tomta di.';
    if (
        t.bygg.some(
            (q) =>
                Math.abs((q.y ?? ny.y ?? 0) - (ny.y ?? q.y ?? 0)) < 1.5 &&
                // Tepper kan ligge under andre ting.
                (q.t === 'teppe') === (ny.t === 'teppe') &&
                overlapper({ ...ny, l: v.l, b: v.b }, { ...q, l: BYGG[q.t].l, b: BYGG[q.t].b })
        )
    )
        return 'Det står noe der.';
    if (t.bygg.length >= 120) return 'Tomta er full.';
    return '';
};
export const benkene = (t: Teig) => new Set(t.bygg.map((b) => BYGG[b.t].benk).filter(Boolean)).size;
export const harHjem = (t: Teig | null) =>
    !!t?.bygg.some((b) => ['telt', 'seng', 'hytte', 'hus'].includes(b.t));

/** Hvor mange som går forbi et punkt på en dag. Veier forbi stengte steder er tomme. */
export const gaarForbi = (w: Verden, x: number, z: number) => {
    const { veier } = linjene();
    let n = 0;
    VEI.forEach(([a, b], k) => {
        const v = veier[k];
        let d = 1e9;
        for (let i = 0; i < v.x.length; i += 2) d = Math.min(d, Math.hypot(v.x[i] - x, v.z[i] - z));
        if (d > 130 || sperret(w, b) || sperret(w, a)) return;
        n +=
            Math.max(a ? Math.min(w.flyt[a], w.flyt[b]) : w.flyt[b], 0) *
            klem(1.35 - d / 100, 0, 1);
    });
    return n;
};
/** Andre bruker benkene dine mens du gjør noe annet. `dt` er i dager. */
export const besokTeig = (t: Teig, w: Verden, dt: number) => {
    const b = benkene(t);
    if (!b || t.hvem === 'meg' || t.hvem === 'klan') return 0;
    const forbi = gaarForbi(w, t.x, t.z),
        lokker = t.hvem === 'alle' ? 1.5 : Math.exp(-(t.pris - 1) * 0.3),
        n = forbi * (0.4 + 0.3 * b) * (1 + t.kjent) * lokker * dt;
    t.kjent = klem(t.kjent + (t.hvem === 'alle' ? 0.12 : -0.04) * dt, 0, 1);
    t.besok += n;
    if (t.hvem === 'betaling') t.kasse += n * t.pris;
    return n;
};
