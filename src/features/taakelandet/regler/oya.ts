// Øya der alle begynner: hvordan den er formet, hva som står hvor, og hva eleven trenger der.
//
// Landet (`landIPunkt`) vet ikke om øya. Derfor dukker det ikke opp noe tilfeldig på den: alt står akkurat der
// det er satt. Øya er delt i tre av sundet og ryggen, og eleven kommer seg videre ved å lage ei bru og ei hakke:
//
//        nord   brygga, tårnet med tussene, Sverre
//        ------ ryggen, med et ras i skaret
//        tunet  husene, bålet, tjernet, og fyret ute i vest
//        ~~~~~~ sundet, med ei ødelagt bru
//        sør    lunden og stranda der du våkner
//
// `u` og `v` er meter fra midten av øya. Sør er pluss `v`, som i resten av spillet.

import type { Vekst } from './natur';
import { bland, jevn, klem, lagTilfeldig, stoy } from './tall';
import type { Tingen } from './ting';

/** Midten av øya, ute i havet sør for Kysten. */
export const OYA = { x: -1500, z: 3420, r: 190 };
/** Det folk kaller den. */
export const OYNAVN = 'Morgenøya';
/** Fra meter på øya til plassen i verden. */
export const paa = (u: number, v: number) => ({ x: OYA.x + u, z: OYA.z + v });
/** Stranda der en ny elev våkner. */
export const START = { ...paa(-2, 111), bredde: 10 };
/** Der båten legger til på fastlandet: på brygga i elva, rett utenfor byen. Eleven ser opp mot land. */
export const BRYGGA = { x: -203.8, z: 4.4, r: 1.42 };

/* ---------- formen ---------- */
/** Midten av sundet, og midten av ryggen, for hver `u`. */
export const sundet = (u: number) => 54 + 4.5 * Math.sin(u * 0.035 + 0.6);
export const ryggen = (u: number) => -38 + 7 * Math.sin(u * 0.028 + 1.2);
/** Skaret i ryggen, der raset ligger. */
export const SKAR = -8;
/** Brua over sundet. Den går rett nordover. */
export const BRUA = { u: 6, bred: 1.25, sor: 0, nord: 0, hoyde: 4.5, planker: 5 };
BRUA.sor = sundet(BRUA.u) + 10.5;
BRUA.nord = sundet(BRUA.u) - 9.5;
/** Tjernet. Kanten er den samme som `strand` i former.ts regner ut, så vannet og bakken møtes. */
export const TJERNET = { ...paa(46, 6), r: 15, y: 5.7 };
export const tjernkant = (x: number, z: number) =>
    Math.hypot(x - TJERNET.x, z - TJERNET.z) -
    TJERNET.r *
        (1 + 0.17 * stoy(x / 11 + TJERNET.x, z / 11) + 0.06 * stoy(x / 4, z / 4 + TJERNET.z));
export const FYRET = { u: -116, v: 2 };
export const TAARNET = { u: 58, v: -92 };
/** Brygga mot fastlandet, fra stranda og ut, og båten som ligger ved den. */
export const KAIA = { u: -10.8, fra: -120, til: -141, bred: 1.45 };
export const BAATEN = { u: -14.6, v: -136 };

const klokke = (a: number, midt: number, bred: number) => {
    const d = Math.atan2(Math.sin(a - midt), Math.cos(a - midt)) / bred;
    return Math.exp(-d * d);
};
/** Hvor langt inn på land punktet er, og hvor mye strand det er der (0 er stup rett i havet). */
const kysten = (u: number, v: number, d: number) => {
    // 0 er rett sør, og øst er pluss.
    const a = Math.atan2(u, v),
        cx = Math.sin(a) * 2.6,
        cz = Math.cos(a) * 2.6;
    return {
        inn:
            138 -
            16 * klokke(a, 0, 0.27) +
            13 * klokke(a, 0.66, 0.2) +
            15 * klokke(a, -0.62, 0.2) +
            14 * klokke(a, -1.58, 0.24) -
            10 * klokke(a, Math.PI, 0.26) +
            8 * klokke(a, 2.45, 0.24) +
            // Viker og nes. Rett i sør og nord er det bare stranda som bestemmer.
            (13 * stoy(cx + 3, cz + 9) + 7 * stoy(cx * 2.6 + 30, cz * 2.6)) *
                (1 - 0.85 * klokke(a, 0, 0.3) - 0.85 * klokke(a, Math.PI, 0.3)) +
            2.4 * stoy(u / 9, v / 9) -
            d,
        strand: klem(klokke(a, 0, 0.36) * 1.25 + klokke(a, Math.PI + 0.04, 0.34) * 1.25, 0, 1),
    };
};
/** Hvor høyt landet ligger når det er langt til sjøen. */
const slette = (u: number, v: number) =>
    4.4 +
    2.3 * jevn(-v, -46, -18) -
    1.1 * jevn(-v, 60, 110) +
    1.1 * stoy(u / 44 + 5, v / 44) +
    0.4 * stoy(u / 16, v / 16);
/** Små skjær: midten, hvor brede de er nede på bunnen, og høyden på toppen. */
const SKJAER: [number, number, number, number][] = [
    [-52, 156, 12, 3.4],
    [-63, 150, 8, 1.6],
    [64, 151, 13, 5],
    [158, 40, 14, 6],
    [150, -72, 11, 3],
    [-166, -34, 12, 4.4],
    [40, -160, 10, 2.4],
];
/** Høyden på øya, eller null når punktet ikke er på den. */
export const oyhoyde = (x: number, z: number): number | null => {
    const u = x - OYA.x,
        v = z - OYA.z;
    if (u > OYA.r || u < -OYA.r || v > OYA.r || v < -OYA.r) return null;
    const d = Math.hypot(u, v);
    if (d > OYA.r) return null;
    const { inn, strand } = kysten(u, v, d);
    if (inn < -52) return -24;
    // Tårnet og plassen rundt det ligger på en liten høyde.
    let topp = slette(u, v) + 3.4 * (1 - jevn(Math.hypot(u - TAARNET.u, v - TAARNET.v), 15, 32));
    // Fyret står på den høyeste knatten, og den er slak nok til å gå opp.
    const fyr = Math.hypot(u - FYRET.u, v - FYRET.v);
    if (fyr < 44) topp = bland(20, topp, jevn(fyr, 6, 42));
    // Ryggen stenger tvers over øya. Bare i skaret er det en vei.
    const rygg = Math.abs(v - ryggen(u));
    let berg = 0;
    if (rygg < 15) {
        const skar = jevn(Math.abs(u - SKAR), 2.6, 6.8),
            // Aldri så lav at noen kan gå over.
            h = Math.max(9.6, 11.5 + 3.4 * stoy(u / 17 + 8, v / 23)) + 1.4 * stoy(u / 6, v / 6);
        berg = skar * h * (1 - jevn(rygg + 1.1 * stoy(u / 5 + 2, v / 5), 4.6, 10.6));
    }
    // Ut mot havet: ei slak strand, eller et stup. Berget i ryggen går rett ut i sjøen.
    const slak = inn < 0 ? Math.max(-9, inn * 0.14) : topp * (1 - Math.exp((-0.105 * inn) / topp)),
        ut = jevn(inn + 1.6 * stoy(u / 7, v / 7 + 4), -4.5, 4.5),
        bratt = bland(-6, topp, ut);
    let h = bland(bratt, slak, strand) + berg * ut;
    // Sundet. Sørsida er slak, og på nordsida er det berg rett opp.
    const s = v - sundet(u);
    if (s < 17 && s > -10)
        h = Math.min(h, bland(-2.7, Math.max(h, 0.5), jevn(s > 0 ? s : -s, 4, s > 0 ? 16 : 9)));
    // Bruhodene er flate og like høye, så brua ligger rett.
    const b = Math.max(Math.abs(u - BRUA.u) - 2.2, 0);
    if (b < 6) {
        const mot = v > sundet(u) ? BRUA.sor + 1.5 - v : v - (BRUA.nord - 1.5);
        if (mot < 3 && mot > -14)
            h = bland(
                BRUA.hoyde - 0.12,
                h,
                Math.max(jevn(b, 0, 6), jevn(Math.max(mot, -mot - 7), 0, 6))
            );
    }
    // Tjernet på tunet.
    const t = tjernkant(x, z);
    if (t < 13) {
        const kant = TJERNET.y + 0.3 + t * 0.1;
        h =
            t < 0
                ? Math.min(h, TJERNET.y + 0.3 + Math.max(-3, t * 0.42))
                : bland(kant, Math.max(h, kant), jevn(t, 0.5, 13));
    }
    if (inn < -30) h = bland(h, -24, jevn(-inn, 30, 52));
    // Skjærene utenfor. Der sitter måkene.
    if (inn < -6)
        for (const [a, b, r, t] of SKJAER) {
            const l = Math.hypot(u - a, v - b);
            // Rund på toppen, og med hyller i berget.
            if (l < r)
                h = Math.max(
                    h,
                    bland(t, -9, Math.pow(l / r, 2.4)) + 1.3 * stoy(u / 3.4 + r, v / 3.4) - 0.5
                );
        }
    return h;
};

/* ---------- hvor du er ---------- */
export type Del = 'sor' | 'tun' | 'nord';
/** Hvilken del av øya punktet er på, eller null når det ikke er på øya. */
export const delen = (x: number, z: number): Del | null => {
    const u = x - OYA.x,
        v = z - OYA.z;
    if (Math.hypot(u, v) > OYA.r + 60) return null;
    return v > sundet(u) ? 'sor' : v > ryggen(u) ? 'tun' : 'nord';
};
export const vedOya = (x: number, z: number) => Math.hypot(x - OYA.x, z - OYA.z) < OYA.r;
/** Meter fra vannkanten, minus er uti. Sundet regnes også som vann. */
export const innPaaLand = (x: number, z: number) => {
    const u = x - OYA.x,
        v = z - OYA.z;
    return kysten(u, v, Math.hypot(u, v)).inn;
};
/** 0-1: hvor mye bar sand det er. Strendene i sør og nord er brede og lyse. */
export const oysand = (x: number, z: number) => {
    const u = x - OYA.x,
        v = z - OYA.z,
        d = Math.hypot(u, v);
    if (d > OYA.r) return 0;
    const { inn, strand } = kysten(u, v, d);
    return (
        jevn(strand, 0.25, 0.7) *
        (1 - jevn(inn + 3 * stoy(u / 7, v / 7), v > 0 ? 17 : 11, v > 0 ? 29 : 19))
    );
};
/** Så langt eleven har kommet: hvilke deler av øya som er åpne. */
export const aapne = (gjort: Record<string, number>): Del[] =>
    gjort.iland || gjort['oy:ras']
        ? ['sor', 'tun', 'nord']
        : gjort['oy:bru']
          ? ['sor', 'tun']
          : ['sor'];
/** Der bølgene skyller deg i land når du har svømt for langt. */
export const SKYLT: Record<Del, { x: number; z: number; r: number }> = {
    sor: { ...paa(-10, 114), r: Math.PI },
    tun: { ...paa(BRUA.u - 1, BRUA.nord - 3), r: Math.PI },
    nord: { ...paa(-30, -114), r: 0 },
};

/* ---------- stien ---------- */
/** Stien fra stranda til brygga, med avstikkerne til tjernet, Sverre, tårnet og fyret. */
const STIER: [number, number][][] = [
    [
        [1, 100],
        [3, 90],
        [-1, 80],
        [4, 70],
        [BRUA.u, BRUA.sor],
    ],
    [
        [BRUA.u, BRUA.nord],
        [5, 34],
        [2, 22],
        [0, 12],
        [-5, 0],
        [-9, -14],
        [SKAR, -26],
        [SKAR, -48],
        [-3, -60],
        [-8, -76],
        [-16, -94],
        [-13, -110],
        [KAIA.u, KAIA.fra],
    ],
    [
        [3, 25],
        [14, 20],
        [26, 17],
    ],
    [
        [-3, -60],
        [8, -65],
        [24, -74],
        [40, -84],
        [48, -89],
    ],
    [
        [0, 14],
        [-16, 6],
        [-38, 11],
        [-60, 4],
        [-80, 8],
        [-96, -4],
        [-108, 4],
    ],
];
/** Dyr som alltid er der, så stranda aldri er tom. Slag, hvor, hvor mange, og hvor vidt de går. */
export const OYDYR: ['krabbe' | 'fugl', number, number, number, number][] = [
    ['krabbe', -15, 118, 4, 5],
    ['krabbe', 18, 112, 3, 4],
    ['fugl', -24, 121, 4, 4],
    ['fugl', 12, 119, 3, 3],
    ['krabbe', -23, -121, 3, 4],
    ['fugl', 0, -121, 4, 4],
];
/** Hvor langt det er til midten av stien. */
export const stiVed = (x: number, z: number) => {
    const u = x - OYA.x,
        v = z - OYA.z;
    let best = 1e9;
    if (u * u + v * v > OYA.r * OYA.r) return best;
    for (const l of STIER)
        for (let i = 1; i < l.length; i++) {
            const [ax, ay] = l[i - 1],
                dx = l[i][0] - ax,
                dy = l[i][1] - ay,
                t = klem(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy), 0, 1),
                d = Math.hypot(u - ax - dx * t, v - ay - dy * t);
            if (d < best) best = d;
        }
    // Litt skjev i kantene, så det ser ut som noe føttene har laget.
    return best + 0.7 * stoy(x / 5, z / 5) + 0.5 * stoy(x / 17 + 4, z / 17);
};

/* ---------- farger og skog ---------- */
/**
 * Hva slags mark det er på øya: litt av Dalen, litt av Kysten, og litt av skogen i nord. Bare det som males og
 * vokser som pynt, leser dette. Spør noen hvilket land det er, er svaret fortsatt hav.
 */
export const oymark = (x: number, z: number, w: Float32Array) => {
    if (!vedOya(x, z)) return w;
    const v = z - OYA.z,
        nord = jevn(-v, 26, 60),
        sor = jevn(v, 44, 70);
    w.fill(0);
    w[1] = 0.24 * nord;
    w[2] = klem(0.12 + 0.44 * nord + 0.5 * sor + 0.4 * jevn(-innPaaLand(x, z), -34, -8), 0, 0.88);
    w[0] = 1 - w[1] - w[2];
    return w;
};
/** Lundene: midten, hvor store de er hver vei, og hvor tett det står. */
const LUNDER: [number, number, number, number, number][] = [
    [-24, 80, 24, 13, 0.95],
    [30, 78, 22, 14, 0.9],
    [-62, 74, 24, 16, 0.75],
    [66, 72, 20, 14, 0.7],
    [-40, 32, 17, 10, 0.8],
    [-34, -16, 18, 9, 0.85],
    [22, -14, 14, 8, 0.8],
    [76, 24, 17, 17, 0.8],
    [72, -14, 20, 11, 0.8],
    [-72, -20, 20, 12, 0.6],
    [-78, 32, 18, 12, 0.6],
    [-48, -68, 22, 15, 0.85],
    [22, -106, 13, 10, 0.55],
    [88, -56, 18, 14, 0.8],
    [-66, -92, 15, 13, 0.6],
];
/** Hvor tett kronetaket er, 0-1. Under det er det skogbunn i stedet for eng. */
export const oylund = (x: number, z: number) => {
    const u = x - OYA.x,
        v = z - OYA.z;
    let t = 0;
    for (const [a, b, ra, rb, k] of LUNDER) {
        const d = Math.hypot((u - a) / ra, (v - b) / rb);
        if (d < 1.15) t = Math.max(t, k * (1 - jevn(d + 0.25 * stoy(x / 9, z / 9), 0.62, 1.12)));
    }
    return t * jevn(stiVed(x, z), 2.2, 5);
};

/* ---------- alt som står der ---------- */
const sted = (u: number, v: number, y?: number) => ({ ...paa(u, v), y });
/** Hvor folkene og tingene på øya står. Målene peker hit med «oy:navnet». */
export const OYSTED: Record<string, { x: number; z: number; y?: number }> = {
    tora: sted(5, 98),
    leirbaal: sted(8, 99.5),
    stubbe: sted(-5.5, 95),
    skog: sted(-14, 76),
    ask: sted(BRUA.u + 4.6, BRUA.sor + 2.6),
    bru: sted(BRUA.u, BRUA.sor),
    bukk: sted(BRUA.u + 7.4, BRUA.sor + 3.4),
    siv: sted(31, 14),
    runa: sted(17, 16.5),
    benk: sted(14.2, 13.6),
    nils: sted(33.4, 18.6),
    tjernbrygge: sted(36.2, 13.8),
    baal: sted(1, 6),
    ras: sted(SKAR, ryggen(SKAR)),
    sverre: sted(8, -69.5),
    sverrebenk: sted(12.4, -71.6),
    dukker: sted(17, -64),
    leir: sted(TAARNET.u - 4, TAARNET.v + 3),
    vilja: sted(KAIA.u - 0.6, -128.5),
    /** Der du går i land hvis du kommer tilbake. */
    brygga: sted(KAIA.u, -124),
    baat: sted(BAATEN.u, BAATEN.v),
    mast: sted(KAIA.u, BAATEN.v + 1.5),
    fyr: sted(FYRET.u, FYRET.v),
    /** Der du våkner hvis du faller på øya. */
    vaakne: sted(-2.4, 9.5),
};
/** Treet stormen veltet over stien. Det første du hopper over. */
export const STOKKEN = { u: -0.6, v: 80.6, r: 0.16, l: 2.7, h: 0.72 };
/** Steinene i raset, forrest først. Hakka tar dem én for én. */
export const RASET: [number, number, number][] = [
    [SKAR - 2.5, -27.2, 1.05],
    [SKAR + 0.6, -27.8, 1.2],
    [SKAR + 3.3, -28.6, 0.95],
    [SKAR - 1.2, -31.2, 1.3],
    [SKAR + 2.1, -31.6, 1.15],
];
/** Her må det være åpent: rundt folk, benker og bål, og der noe skal synes. */
const FRITT: [number, number, number][] = [
    [0, 104, 17],
    [BRUA.u, BRUA.sor + 3, 7],
    [BRUA.u, BRUA.nord - 3, 7],
    [1, 6, 13],
    [15, 15, 7],
    [-21, 16, 8],
    [-15, -7, 7.5],
    [23, 1, 7],
    [34, 17, 6],
    [SKAR, -28, 7],
    [SKAR, -52, 8],
    [10, -68, 12],
    [TAARNET.u, TAARNET.v, 17],
    [KAIA.u, -122, 14],
    [FYRET.u, FYRET.v, 11],
];
const fritt = (u: number, v: number, kant: number) =>
    FRITT.every(([a, b, r]) => Math.hypot(u - a, v - b) > r + kant);
const helling = (x: number, z: number) =>
    Math.hypot(
        oyhoyde(x + 1.4, z)! - oyhoyde(x - 1.4, z)!,
        oyhoyde(x, z + 1.4)! - oyhoyde(x, z - 1.4)!
    ) / 2.8;

export type Oyting = [slag: Vekst, x: number, z: number, s: number, ras?: number];
const lagTing = (): Oyting[] => {
    const l: Oyting[] = [],
        r = lagTilfeldig(20417),
        sett = (slag: Vekst, u: number, v: number, s = 1) => {
            const p = paa(u, v);
            l.push([slag, p.x, p.z, s]);
        };
    // Raset må stå først, så nummeret i lista er nummeret på steinen.
    RASET.forEach(([u, v, s], i) => {
        const p = paa(u, v);
        l.push(['stein', p.x, p.z, s, i + 1]);
    });
    /* pinner og løse steiner: mange nok til en hel klasse, for de ligger der for hver av dere */
    // prettier-ignore
    for (const [u, v] of [[-4.5, 105.5], [2.6, 104], [-8.2, 100.6], [9.4, 104.2], [-12.5, 106.5], [13.4, 99], [-1.2, 93.4], [-10.6, 93], [5.4, 88.5], [-16.8, 100.2]])
        sett('pinne', u, v);
    // prettier-ignore
    for (const [u, v] of [[-2.4, 101.4], [6.6, 107.4], [-9.4, 97.2], [12.2, 94.4], [-14.6, 103], [3.4, 93.6]])
        sett('smaastein', u, v);
    // Tunet: steiner til hakka ved bekkefaret, og noen pinner for den som er tom for ved.
    // prettier-ignore
    for (const [u, v] of [[9.6, 24.4], [21.5, 9.6], [-7.4, 13.2], [11.8, 3.2], [-12.4, -17.6], [-3, -20.5], [25, 23.5]])
        sett('smaastein', u, v);
    // prettier-ignore
    for (const [u, v] of [[10.8, 30], [-13.6, 26.4], [18.5, 25.8], [-15.4, -14], [12.6, -4.4]])
        sett('pinne', u, v);
    // Nordsida.
    // prettier-ignore
    for (const [u, v] of [[-13.2, -58.4], [-1.5, -72.6], [15.6, -78.4], [22, -61], [-20, -84]])
        sett('pinne', u, v);
    // prettier-ignore
    for (const [u, v] of [[3.2, -57.2], [-10.4, -66.8], [19.8, -81.2]]) sett('smaastein', u, v);
    /* siv rundt tjernet, og litt ved stranda i nord for den som mangler til skjoldet */
    for (let i = 0; i < 11; i++) {
        const a = (i < 5 ? 0.95 : 1.55) + i * 0.23 + (r() - 0.5) * 0.1;
        let d = TJERNET.r - 6;
        while (d < 30 && tjernkant(TJERNET.x - Math.sin(a) * d, TJERNET.z - Math.cos(a) * d) < 0.7)
            d += 0.25;
        sett(
            'siv',
            TJERNET.x - OYA.x - Math.sin(a) * d,
            TJERNET.z - OYA.z - Math.cos(a) * d,
            0.95 + r() * 0.25
        );
    }
    // prettier-ignore
    for (const [u, v] of [[-34, -109], [-37, -106], [-31, -112]]) sett('siv', u, v, 0.9);
    /* trærne */
    const STEG = 6.2;
    for (let b = -140; b < 140; b += STEG)
        for (let a = -140; a < 140; a += STEG) {
            const u = a + (r() - 0.5) * STEG * 0.8,
                v = b + (r() - 0.5) * STEG * 0.8,
                valg = r(),
                t = r(),
                k = r(),
                { x, z } = paa(u, v);
            if (!vedOya(x, z)) continue;
            const inn = innPaaLand(x, z),
                tett = oylund(x, z),
                h = oyhoyde(x, z)!;
            if (h < 2.6 || inn < 7 || tjernkant(x, z) < 3 || stiVed(x, z) < 3) continue;
            if (Math.abs(v - sundet(u)) < 12 || !fritt(u, v, 1.4)) continue;
            const bratt = helling(x, z);
            if (bratt > 0.8) continue;
            const nord = v < ryggen(u),
                sor = v > sundet(u);
            if (valg < tett * 0.86) {
                const s = 0.8 + t * 0.42;
                if (k < 0.2) sett('ung', u, v, 0.8 + t * 0.5);
                else if (nord) sett(k < 0.72 ? 'furu' : k < 0.88 ? 'gran' : 'bjork', u, v, s);
                else if (sor) sett(k < 0.66 ? 'bjork' : k < 0.86 ? 'furu' : 'lauv', u, v, s);
                else sett(k < 0.6 ? 'lauv' : 'bjork', u, v, s);
            } else if (valg > 0.965 && tett < 0.1)
                sett(nord ? 'furu' : 'busk', u, v, 0.8 + t * 0.4);
            else if (valg > 0.952 && tett < 0.1 && inn > 12) sett('blokk', u, v, 0.55 + t * 0.4);
            else if (valg > 0.93 && tett > 0.03) sett('busk', u, v, 0.8 + t * 0.4);
        }
    /* trærne du skal legge merke til */
    // prettier-ignore
    for (const [slag, u, v, s] of [
        // Porten inn i lunden, og de du hogger ved brua.
        ['bjork', -4.6, 85, 1.05], ['bjork', 9.4, 84, 1.12], ['ung', -7, 75.5, 1], ['bjork', 10.8, 74.6, 0.95],
        ['bjork', -4.4, 70, 0.9], ['ung', 13, 80.5, 1.1],
        // Eika på tunet, og bjørkene bak husene.
        ['lauv', -13, 27.5, 1.32], ['bjork', -28.5, 21, 1.1], ['bjork', -22, -15.4, 1.15], ['lauv', 24.5, 33, 1.15],
        // Furuer som henger utover stupene.
        ['furu', -34, 113, 1.1], ['furu', 37, 111, 1.15], ['furu', -29, 118, 0.85], ['furu', 21, -56, 1.1],
        ['furu', 44, -112, 1.1], ['furu', -44, -108, 1.05], ['furu', -99, 20, 0.9],
    ] as [Vekst, number, number, number][]) sett(slag, u, v, s);
    return l;
};
/** Alt som vokser og ligger på øya: slag, plass og størrelse. Steinene i raset har et nummer til slutt. */
export const OYTING: Oyting[] = lagTing();

/* ---------- det eleven trenger ---------- */
/** Det hver oppskrift på øya krever, og hvor resten av det finnes. */
export const TRENGER: Record<string, [Tingen, number][]> = {
    oks: [
        ['tre', 3],
        ['stein', 1],
    ],
    sekk: [['siv', 6]],
    hakke: [
        ['tre', 3],
        ['stein', 2],
    ],
    klubbe: [['tre', 4]],
    skjold: [
        ['tre', 5],
        ['siv', 2],
    ],
};
/** Så mye av livet har du når du våkner på stranda. Maten hos Nils gir deg resten. */
export const SLITEN = 0.45;
