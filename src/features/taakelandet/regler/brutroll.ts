// Brutrollet har fri: trollet under brua vest for byen har passet den i tre hundre år. I natt er det du som er
// trollet. Bukkene Bruse kommer, og den som havner i elva, har tapt. Bukkene står i bukk.ts.
// Rene regler uten grafikk. Tjeneren bruker den samme planen.
//
// Alt om historien står i `sp.gjort`:
//   brutroll      hvor langt du har kommet, se TRINN
//
// Alt som skjer med brua, er porter: de åpnes én gang, og alle på brua får vite det. Derfor trenger ikke nettet
// noen egne beskjeder om planker og sperringer.

import { spredBukker, type Brua, type Bukkeslag } from './bukk';
import type { Plan, Planrom, Replikk } from './krims';
import { nyttKryp, livFor, type Kryp } from './kryp';
import type { Spiller } from './spiller';
import { klem } from './tall';
import type { Tingen } from './ting';

export type P = { x: number; z: number };

/* ---------- brua ---------- */
/** Midten av brua i landet, og hvor høyt dekket ligger. Den går rett øst og vest over elva. */
export const BRUA = { x: -207, y: 14.6, z: -51 };
/** Brua er åtte felt lang og tre felt bred. Feltene på midten ligger på en stokk, og ryker aldri. */
export const FELT = { lang: 8, bred: 3, l: 5.5, b: 3.8 };
export const HALV = (FELT.lang * FELT.l) / 2,
    BREDDE = (FELT.bred * FELT.b) / 2,
    /** Landfestene i hver ende: hvor lange og hvor brede de er. */
    FESTE = { l: 11, b: 8 },
    ENDE = HALV + FESTE.l;
export const ANTALLFELT = FELT.lang * FELT.bred;
/** Feltet du står på, eller -1. */
export const feltVed = (x: number, z: number) => {
    const i = Math.floor((x + HALV) / FELT.l),
        j = Math.floor((z + BREDDE) / FELT.b);
    return i < 0 || i >= FELT.lang || j < 0 || j >= FELT.bred ? -1 : j * FELT.lang + i;
};
export const feltmidte = (n: number): P => ({
    x: ((n % FELT.lang) + 0.5) * FELT.l - HALV,
    z: (Math.floor(n / FELT.lang) + 0.5) * FELT.b - BREDDE,
});
export const paaStokken = (n: number) => Math.floor(n / FELT.lang) === 1;
/** Brua buer seg litt opp på midten. */
export const bruflata = (x: number, _z = 0) =>
    Math.abs(x) >= HALV ? 0 : 0.45 * (1 + Math.cos((x / HALV) * Math.PI));

/* ---------- portene: alt som kan skje ---------- */
export const BOLGER = 3;
/** Klokka har ringt for denne bølgen, og bølgen er slått. */
export const RINGT = 10,
    KLART = 20,
    /** Feltet er sprukket, borte, har en sperring, eller en sperring som er knust. */
    SPRUKKET = 100,
    HULL = 200,
    SPERRET = 300,
    KNUST = 400;
type Port = { id: number; aapen: boolean };
export type Bruhule = { porter: Port[] };
const NR = new Map<number, number>();
export const BRUPORTER: number[] = [
    ...[1, 2, 3].map((n) => RINGT + n),
    ...[1, 2, 3].map((n) => KLART + n),
    ...[SPRUKKET, HULL, SPERRET, KNUST].flatMap((q) =>
        Array.from({ length: ANTALLFELT }, (_, i) => q + i)
    ),
];
BRUPORTER.forEach((id, i) => NR.set(id, i));
export const aapen = (h: Bruhule, id: number) => !!h.porter[NR.get(id)!]?.aapen;
export const harHull = (h: Bruhule, n: number) => aapen(h, HULL + n);
export const harSperring = (h: Bruhule, n: number) => aapen(h, SPERRET + n) && !aapen(h, KNUST + n);
/** Kan du sette en sperring på dette feltet? Hvert felt tåler bare én. */
export const kanSperre = (h: Bruhule, n: number) =>
    n >= 0 && !aapen(h, SPERRET + n) && !aapen(h, HULL + n);
export const antallSperringer = (h: Bruhule) => {
    let n = 0;
    for (let i = 0; i < ANTALLFELT; i++) if (harSperring(h, i)) n++;
    return n;
};
export const SPERRINGER = 3;

/* ---------- kantene ---------- */
const kasse = (x: number, z: number, mx: number, mz: number, hx: number, hz: number) => {
    const dx = Math.abs(x - mx) - hx,
        dz = Math.abs(z - mz) - hz;
    return dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz);
};
/** Hvor langt det er til kanten. Under null står du trygt. */
export const brukant = (h: Bruhule | null, x: number, z: number) => {
    let d = Math.min(
        // Dekket går litt inn på landfestene, så det ikke er noen skjøt å falle i.
        kasse(x, z, 0, 0, HALV + 5, BREDDE),
        kasse(x, z, -HALV - FESTE.l / 2, 0, FESTE.l / 2, FESTE.b),
        kasse(x, z, HALV + FESTE.l / 2, 0, FESTE.l / 2, FESTE.b)
    );
    if (h && Math.abs(x) < HALV + 3)
        for (let i = 0; i < ANTALLFELT; i++) {
            if (!harHull(h, i)) continue;
            const m = feltmidte(i),
                // Hullet når helt ut forbi kanten, så det ikke blir stående igjen en list.
                ut = m.z < 0 ? -2 : 2;
            d = Math.max(d, -kasse(x, z, m.x, m.z + ut, FELT.l / 2, FELT.b / 2 + 2));
        }
    return d;
};
/** Er det elva du faller i herfra? Landfestene har mur rundt. */
/** Midten av elva her. Den renner på skrå under brua. */
export const elvx = (z: number) => 1.6 - 0.17 * z;
/** Der du havner når du går utfor. Elva er smalere enn brua, men alle treffer den. */
export const plaskeplass = (x: number, z: number, side: number): P => {
    const ut = side * (Math.max(Math.abs(z), BREDDE) + 3.6);
    return { x: elvx(ut) + klem(x * 0.18, -3.2, 3.2), z: ut };
};
export const overElva = (x: number) => Math.abs(x) < HALV + 0.6;
/** Tre runde ting per sperring, så ingen kiler seg fast i et hjørne. */
export const sperringer = (h: Bruhule): (P & { r: number; n: number })[] => {
    const ut: (P & { r: number; n: number })[] = [];
    for (let n = 0; n < ANTALLFELT; n++) {
        if (!harSperring(h, n)) continue;
        const m = feltmidte(n);
        for (const s of [-1.15, 0, 1.15]) ut.push({ x: m.x, z: m.z + s, r: 0.8, n });
    }
    return ut;
};
/** Det bukkene får vite om brua. `aapne` sier fra til alle at noe røk. */
export const lagBrua = (h: Bruhule, aapne: (id: number) => void): Brua => ({
    slutt: HALV - 5,
    kant: (x, z) => (overElva(x) ? brukant(h, x, z) : -5),
    landet: (x, z) => {
        const n = feltVed(x, z);
        if (n < 0) return;
        if (harSperring(h, n)) return aapne(KNUST + n);
        if (paaStokken(n) || harHull(h, n)) return;
        if (!aapen(h, SPRUKKET + n)) return aapne(SPRUKKET + n);
        aapne(HULL + n);
    },
    sperring: (x, z, r) =>
        sperringer(h).find((q) => Math.hypot(q.x - x, q.z - z) < q.r + r)?.n ?? -1,
    knus: (n) => {
        aapne(KNUST + n);
        if (!paaStokken(n) && !aapen(h, SPRUKKET + n)) aapne(SPRUKKET + n);
    },
});

/* ---------- bølgene ---------- */
type Gruppe = [Bukkeslag, number][];
export const GRUPPER: Gruppe[][] = [
    [[['kje', 2]], [['kje', 3]], [['kje', 4]]],
    [
        [['bukk', 1]],
        [['bukk', 2]],
        [
            ['bukk', 1],
            ['kje', 3],
        ],
        [
            ['bukk', 2],
            ['kje', 2],
        ],
    ],
    [
        [['bruse', 1]],
        [['kje', 2]],
        [
            ['bukk', 1],
            ['kje', 1],
        ],
    ],
];
/** Hvor langt bølgen er kommet. Den som styrer bukkene, passer på dette. */
export type Bolgestand = { bolge: number; gruppe: number; tid: number };
export const nyBolgestand = (): Bolgestand => ({ bolge: 0, gruppe: 0, tid: 0 });
/** Den siste bølgen det er ringt for. */
export const bolgenNaa = (h: Bruhule) => {
    for (let n = BOLGER; n > 0; n--) if (aapen(h, RINGT + n)) return n;
    return 0;
};
export const slaatteBolger = (h: Bruhule) => {
    for (let n = BOLGER; n > 0; n--) if (aapen(h, KLART + n)) return n;
    return 0;
};
/** Er bukkene på vei eller her? */
export const iKamp = (h: Bruhule) => bolgenNaa(h) > slaatteBolger(h);
const paaBeina = (l: Kryp[]) => l.filter((k) => k.t !== 'dod');
/**
 * Ett steg for bølgene. Svarer med bukkene som kommer inn nå. `folk` er hvor mange dere er på brua. Er dere
 * flere, kommer det flere små, og den store tåler mer.
 */
export const stegBolger = (
    h: Bruhule,
    b: Bolgestand,
    l: Kryp[],
    dt: number,
    folk: number,
    aapne: (id: number) => void
): Kryp[] => {
    spredBukker(l, BREDDE);
    const n = bolgenNaa(h);
    if (n !== b.bolge) Object.assign(b, { bolge: n, gruppe: 0, tid: n === BOLGER ? 3.4 : 2.6 });
    if (!n || aapen(h, KLART + n)) return [];
    const igjen = paaBeina(l),
        sjef = igjen.find((k) => k.verv === 'bruse'),
        grupper = GRUPPER[n - 1];
    // De som er på brua fra før, er kommet med noen som var alene her. Da er den første gruppa alt ute.
    if (b.gruppe === 0 && (n === BOLGER ? sjef : igjen.length))
        b.gruppe = sjef ? 1 : grupper.length - 1;
    if (n === BOLGER && b.gruppe > 0 && !sjef) {
        // Uten storebror går de små hjem.
        for (const k of igjen) Object.assign(k, { t: 'dod', liv: 0, tid: 0 });
        aapne(KLART + n);
        return [];
    }
    b.tid -= dt;
    if (b.gruppe >= grupper.length) {
        if (!igjen.length && n < BOLGER && b.tid < 0) aapne(KLART + n);
        return [];
    }
    const klar =
        n === BOLGER && b.gruppe > 0
            ? sjef!.liv <= sjef!.maks * (b.gruppe === 1 ? 0.67 : 0.34)
            : n === BOLGER || igjen.length <= (b.gruppe ? 1 : 0);
    if (!klar || b.tid > 0) return [];
    const ut: Kryp[] = [];
    for (const [slag, antall] of grupper[b.gruppe]) {
        const flere =
            slag === 'bruse' ? 1 : Math.round(antall * (1 + 0.45 * (klem(folk, 1, 8) - 1)));
        for (let i = 0; i < Math.min(flere, 12); i++) ut.push(nyBukk(slag, i, flere, folk));
    }
    b.gruppe++;
    b.tid = 1.4;
    return ut;
};
export const nyBukk = (slag: Bukkeslag, i: number, av: number, folk = 1): Kryp => {
    const stor = slag === 'bruse',
        z = stor ? 0 : ((i + 0.5) / av - 0.5) * 8,
        k = nyttKryp('ulv', -ENDE + 2 - (i % 3) * 0.8, z, 1.35);
    k.verv = slag;
    k.liv = k.maks = Math.round(livFor(k) * (stor ? 1 + 0.35 * (klem(folk, 1, 6) - 1) : 1));
    k.r = Math.PI / 2;
    k.vei = { x: stor ? -11 : -HALV + 6 + (i % 2) * 2, z: z * 0.8, fart: stor ? 0.9 : 1.45 };
    return k;
};

/* ---------- hos trollet ---------- */
/** Alt på landfestet i øst, der trollet bor. */
export const BJELLA = { x: HALV + 2.2, z: -5.6 };
export const BENKEN = { x: HALV + 8.6, z: -6.2, r: 0 };
export const SENGA = { x: HALV + 7.6, z: 5, r: -Math.PI / 2 };
export const BAALET: P = { x: HALV + 4.2, z: 4.2 };
export const VEDEN: P & { r: number } = { x: HALV + 5.1, z: -6.7, r: 0 };
/** Der du kommer inn, og der stien går hjem. */
export const INNE: P = { x: HALV + 6, z: -0.6 };
export const STIEN: P = { x: ENDE - 0.6, z: -3 };
/** Kista til bukkene, på den andre sida. */
export const KISTA = { x: -ENDE + 2.6, z: 4.6, r: Math.PI / 2 };
export const DOGG: (P & { r: number })[] = [
    { ...BJELLA, r: 0.5 },
    { ...BENKEN, r: 1.3 },
    { ...SENGA, r: 2.1 },
    { ...VEDEN, r: 1 },
];
const romliste: Planrom[] = [
    { i: 1, x: HALV + 5.5, z: 0, y: 0, r: 8, slag: 'rom' },
    { i: 2, x: -HALV - 5.5, z: 0, y: 0, r: 8, slag: 'rom' },
    { i: 3, x: 0, z: 0, y: 0, r: HALV - 1, slag: 'sal' },
];
export const BRUPLAN: Plan = {
    bru: true,
    rom: romliste,
    ganger: [
        [0, 2, 1.9],
        [2, 1, 1.9],
    ],
    porter: [],
    baal: [{ rom: 1, ...BAALET }],
    soyler: [],
    olje: [],
    holdes: [],
    hauger: [],
    trone: [0, -90, 0],
    soner: { 1: 0, 2: 0, 3: 0 },
};
export const BRUSE = { navn: 'Store Bukken Bruse', niva: 6, liv: 900 };

/* ---------- hornet ---------- */
export const HORNET = {
    rekke: 9,
    /** Halve åpningen, i radianer. */
    vifte: 0.85,
    dytt: 12,
    skade: 6,
    hvile: 5,
};
/** Er den foran hornet? */
export const foranHornet = (j: P, r: number, k: P, bred: number) => {
    const dx = k.x - j.x,
        dz = k.z - j.z,
        d = Math.hypot(dx, dz) - bred;
    if (d > HORNET.rekke) return false;
    if (d < 1) return true;
    let v = Math.atan2(dx, dz) - r;
    v = Math.atan2(Math.sin(v), Math.cos(v));
    return Math.abs(v) < HORNET.vifte;
};
/** Det koster litt å havne i elva: så stor del av livet ditt. */
export const PLASK = 0.12;

/* ---------- historien ---------- */
export const TRINN = {
    /** Du har sagt ja. Trollet er på ferie. */
    vakt: 1,
    /** Alle bukkene er i elva. */
    hjem: 2,
    ferdig: 3,
} as const;
type Eier = Pick<Spiller, 'gjort'>;
export const trinnet = (s: Eier) => s.gjort.brutroll ?? 0;
export const kanBegynne = (s: Eier) => !trinnet(s) && !!s.gjort.iland && !!s.gjort.landet;
/**
 * Trollet sitter like ved brygga der du går i land. Før du har møtt Embla og smidd sverdet ditt, er det byen som
 * er målet, så du ikke går rett fra båten til en lang kamp med ei klubbe. Gråten hører du, og du kan gå dit selv.
 */
export const visesVei = (s: Eier) =>
    kanBegynne(s) && !!(s.gjort['lagd:sverd1'] || s.gjort.skjote || s.gjort['kjempe:dal']);
export const iGang = (s: Eier) => trinnet(s) > 0 && trinnet(s) < TRINN.ferdig;
export const videre = (s: Eier, til: number) => {
    if (trinnet(s) >= til) return false;
    s.gjort.brutroll = til;
    return true;
};
export const FOR_BRUA: Record<string, (s: Eier) => boolean> = {
    trollhorn: (s) => trinnet(s) >= TRINN.vakt,
    sperring: (s) => trinnet(s) >= TRINN.vakt,
};
export const BRUTING: Tingen[] = ['bukkeragg', 'knekthorn', 'trollhorn', 'sperring'];

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver, og én ting om gangen. */
export const SIER = {
    graater: ['BUHUUU!', 'Snufs... tre hundre år...', 'Ingen passer på brutroll. INGEN!'],
    start: [
        ['troll', 'Tre hundre år har jeg passet denne brua!', 'prate'],
        ['troll', 'Og ikke én dag fri. BUHUUU!', 'prate'],
        ['troll', 'Kan DU passe den? Bare i natt?', 'peke'],
        ['troll', 'Bukkene Bruse kommer. Dytt dem i elva!', 'peke'],
        ['troll', 'De tåler det. De elsker å bade.', 'prate'],
        ['troll', 'Jeg drar til stranda! HA DET!', 'juble'],
    ],
    hjem: [
        ['troll', 'Jeg er hjemme! Se så brun jeg ble!', 'juble'],
        ['troll', 'Au. Ikke klapp meg på ryggen.', 'prate'],
        ['troll', 'Bukkene Bruse i ELVA? Alle tre?!', 'juble'],
        ['troll', 'Du er det beste brutrollet i landet!', 'juble'],
        ['troll', 'Her. Storebukken mistet noe. Ta på deg!', 'peke'],
    ],
    etter: [
        'Neste år drar jeg på ski!',
        'Vil du passe brua i natt også?',
        'Bukkene spør etter deg. De vil ha omkamp!',
    ],
} satisfies Record<string, string | string[] | Replikk[]>;
/** Det du og bukkene roper på brua. */
export const ROPER = {
    /** Dette sier du selv, for i natt er det du som er trollet. */
    du: [
        'Hvem er det som TRAMPER på brua mi?',
        'Hvem er det som HOPPER på brua mi?',
        'Hvem er det som RISTER hele brua mi?!',
    ],
    svar: [
        'Det er bare oss! Vi skal til seters!',
        'Flytt deg, lille troll!',
        'DET ER MEG! STORE BUKKEN BRUSE!',
    ],
    gaar: ['Tripp', 'trapp', 'tripp', 'trapp'],
    kje: ['Bææ!', 'Du er ikke et troll!', 'Tripp trapp!', 'Hæ? Hvor er trollet?'],
    bukk: ['Her kommer jeg!', 'Hopp-sa!', 'BÆÆÆ!'],
    fall: ['BÆÆÆ-æ-æ-æ...', 'Ikke igjeeen...', 'Uiii!', 'Badetiiid!'],
    bruse: ['Er det ALT?', 'Jeg har to spyd i panna!', 'NÅ er jeg sint!'],
    henger: ['Klauvene mine!', 'Ikke igjen!'],
    slutt: 'Jeg kommer tilbaaake!',
    gjedda: ['Gjedda spyttet deg opp!', 'Blærgh! Ikke god!', 'Du smaker troll!'],
};
/** Overskriften når hver bølge kommer. */
export const BOLGETEKST: [navn: string, gjor: string][] = [
    ['Lillebukkene', 'Dytt dem i elva!'],
    ['Mellombukkene', 'De knekker plankene. Se opp!'],
    [BRUSE.navn, 'Lokk ham inn i en sperring!'],
];
