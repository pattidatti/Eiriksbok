// Haugen som gikk sin vei: en trollunge som har sovet i 300 år, reiser seg i søvne med huset til Borghild på
// ryggen. Du klatrer opp, og ryggen, hodet og øret er en bane som går gjennom landet mens du spiller den.
// Rene regler uten grafikk. Tjeneren bruker den samme flata.
//
// Ryggen står stille i sitt eget rom, og +z er framover mot hodet. Hvor i landet ungen er, sier `reisen`.
//
// Alt om historien står i `sp.gjort`:
//   haug           hvor langt du har kommet, se TRINN
//   haug:reist     du har sett haugen reise seg
//   tatt:<frø>:p   filten som er kuttet og hånda som er lokket fram i dag, som en bit hver

import type { Plan, Planrom, Replikk } from './krims';
import type { Kryp } from './kryp';
import { bakke } from './kart';
import type { Spiller } from './spiller';
import { bland, jevn, klem, stoy } from './tall';
import type { Tingen } from './ting';

export type P = { x: number; z: number };

/* ---------- kroppen ---------- */
/** Langs ryggen: hvor langt fram, halve bredden, og hvor høyt det er midt på. */
const PROFIL: [z: number, bred: number, topp: number][] = [
    [-60, 4, -15],
    [-54, 12, -5],
    [-44, 17, -1],
    [-24, 20, -0.6],
    [0, 21, 0.6],
    [20, 23, 3.4],
    [31, 18, 2.4],
    [38, 10, -4],
];
const BUK = 24,
    /** Så stor del av bredden du kan gå på. Utenfor er det for bratt. */
    GANGBAR = 0.76,
    BAK = -50,
    NAKKE = 31;
export const HODE = { x: 0, z: 56, r: 18, topp: 11.5, gang: 11.6 };
/** Innsiden av øret ligger for seg selv, langt foran hodet. Midt på gulvet er trommehinna. */
export const ORE = { x: 0, z: 150, r: 14.5 };
export const TROMME = { x: 0, z: 150, r: 4.3 };
const F = { bred: 0, topp: 0 };
export const profilen = (z: number) => {
    let i = 1;
    while (i < PROFIL.length - 1 && PROFIL[i][0] < z) i++;
    const a = PROFIL[i - 1],
        b = PROFIL[i],
        u = jevn(z, a[0], b[0]) * 0.5 + klem((z - a[0]) / (b[0] - a[0]), 0, 1) * 0.5;
    F.bred = bland(a[1], b[1], u);
    F.topp = bland(a[2], b[2], u);
    return F;
};
/** Rundt som en rygg: flatt på midten, og så bærer det utfor. */
const rundt = (t: number) => 1 - Math.cbrt(Math.max(0, 1 - Math.min(1, t) ** 3));
/** Høyden på ryggen, uten hodet. */
export const ryggflate = (x: number, z: number) => {
    const p = profilen(z);
    return p.topp + stoy(x / 9, z / 9) * 0.55 - BUK * rundt(Math.abs(x) / p.bred);
};
/** Høyden på hodet, uten ryggen. */
export const hodeflate = (x: number, z: number) =>
    HODE.topp +
    stoy(x / 7 + 40, z / 7) * 0.4 -
    20 * rundt(Math.hypot(x - HODE.x, z - HODE.z) / HODE.r);
/** Hvor høyt kroppen er her. Langt utenfor er det ingenting under deg. */
export const flata = (x: number, z: number) => {
    if (z > 100) return 0;
    const paa = z > -60 && z < 38 && Math.abs(x) < profilen(z).bred;
    return Math.max(
        paa ? ryggflate(x, z) : -60,
        Math.hypot(x - HODE.x, z - HODE.z) < HODE.r ? hodeflate(x, z) : -60
    );
};
/** Hvor langt det er til kanten. Minus betyr at du står trygt. */
export const tilKanten = (x: number, z: number) => {
    if (z > 100) return Math.hypot(x - ORE.x, z - ORE.z) - ORE.r;
    const rygg = Math.max(Math.abs(x) - profilen(z).bred * GANGBAR, BAK - z, z - NAKKE);
    return Math.min(rygg, Math.hypot(x - HODE.x, z - HODE.z) - HODE.gang);
};

/* ---------- det som står på ryggen ---------- */
export type Pynteting = P & {
    slag: 'gran' | 'bjork' | 'stein' | 'sopp' | 'hus' | 'ved' | 'benk' | 'brønn' | 'hårtopp';
    r: number;
    s: number;
    v: number;
};
const t = (
    slag: Pynteting['slag'],
    x: number,
    z: number,
    r: number,
    s = 1,
    v = x * 1.7 + z
): Pynteting => ({ slag, x, z, r, s, v });
export const BENKER: P[] = [
    { x: -6.4, z: 3.4 },
    { x: -5.6, z: 51.5 },
];
export const VEDEN: P = { x: 3.2, z: -5.6 };
export const PYNT: Pynteting[] = [
    t('gran', -12.4, -42, 0.7, 1),
    t('gran', 11.8, -45, 0.7, 1.15),
    t('bjork', 9.4, -37.4, 0.5, 0.9),
    t('stein', -7, -46.6, 1.1, 1.1),
    t('gran', -13.6, -31, 0.8, 1.25),
    t('gran', -10.2, -26.2, 0.7, 0.95),
    t('gran', 13.2, -29.6, 0.8, 1.2),
    t('bjork', 9.8, -20.4, 0.5, 1),
    t('gran', -13.8, -18.6, 0.8, 1.1),
    t('gran', 14, -17, 0.7, 0.95),
    t('stein', 5.4, -31.6, 1.2, 1.2),
    t('sopp', -4.6, -19.4, 0.6, 1.1),
    t('sopp', -5.8, -18.3, 0.4, 0.7),
    t('hus', 9.2, 2.6, 4.1, 1, -1.35),
    t('ved', VEDEN.x, VEDEN.z, 1, 1, 0.5),
    t('benk', BENKER[0].x, BENKER[0].z, 1, 1, 2.2),
    t('brønn', -10.6, -5.4, 1.3, 1),
    t('bjork', -12.8, 6.4, 0.5, 1.1),
    t('gran', 13.4, -8.6, 0.7, 1.05),
    t('stein', 13.4, 14, 1.2, 1.2),
    t('stein', -14.2, 24.6, 1.1, 1),
    t('hårtopp', -8.4, 58.6, 0.8, 1.2),
    t('hårtopp', 3.4, 64.6, 0.8, 1),
    t('hårtopp', -3.6, 63.2, 0.7, 1.3),
    t('hårtopp', 7.6, 49.6, 0.7, 1),
    t('benk', BENKER[1].x, BENKER[1].z, 1, 1, 1.1),
];

/* ---------- filten: tre fletter du må kutte ---------- */
export const PORT = { filt: 2, hand: 4 } as const;
export const FILT = -12.5;
export const FLETTER: P[] = [-7.4, 0, 7.4].map((x) => ({ x, z: FILT - 0.9 }));
/** Så mange slag hver av dem tåler, og så mye hår du får. */
export const FLETTESLAG = 3;

/* ---------- kløen ---------- */
/** Lusebolene. Klør det der, kommer hånda. */
export const BOL: P[] = [
    { x: -9.6, z: 14.6 },
    { x: 9.4, z: 21.4 },
    { x: -4.4, z: 26.4 },
];
export const KLOE = {
    /** Så nær bolet må du stå for å klø, og så lang tid bruker hånda. */
    naer: 3.7,
    tid: 2.3,
    r: 5.2,
    skade: 20,
};
export const LUSNIVA = 6;
/** Der hånda blir liggende når alt er knust, og der den setter deg av. */
export const HANDA = { x: 6.4, z: 28.6 };
export const AVSATT = { x: 3.6, z: 48.4 };
/** Kanten av øret. */
export const OREHULL = { x: 10.2, z: 57 };
export const VOKSET: P[] = [
    { x: 7.8, z: 61.2 },
    { x: 9.6, z: 53.4 },
];
/** Små topper av hår du kan plukke. */
export const TOTTER: P[] = [
    { x: -3.4, z: -40.8 },
    { x: 6.8, z: -25.8 },
    { x: -9.4, z: -22.8 },
    { x: 2.6, z: 11.2 },
    { x: -1.6, z: 57.4 },
];

/* ---------- skjelvingen ---------- */
/** Ungen nyser og klør seg. Alt på ryggen blir kastet til siden. Følger klokka, så alle får det likt. */
export const RYKK = { hvert: 23, varsel: 1.9, fart: 10.5, dytt: 7, skade: 5 };
export const rykket = (tid: number) => {
    const nr = Math.floor(tid / RYKK.hvert);
    return { nr, om: (nr + 1) * RYKK.hvert - tid, side: (nr % 2 ? 1 : -1) as 1 | -1 };
};
/** De små på ryggen blir kastet. Står de ved kanten, detter de av. */
export const rist = (l: Kryp[], side: number) => {
    for (const k of l) {
        if (k.t === 'dod' || k.z > 40 || k.dyr === 'kjempe') continue;
        k.vx = side * RYKK.fart;
        k.t = 'pust';
        k.tid = 0.9;
        k.glir = 0.75;
    }
};
/** Så fort må en liten en gli før den ikke klarer å stoppe på kanten. */
export const UTFORFART = 3.4;
export const utfor = (x: number, z: number, vx: number, vz: number) =>
    z < 100 && tilKanten(x, z) > -0.9 && Math.hypot(vx, vz) > UTFORFART;

/* ---------- Øretvisten ---------- */
export const TVIST = {
    navn: 'Øretvisten',
    liv: 640,
    /** Han graver seg ned, følger etter deg, og spretter opp. Det siste sekundet står han stille. */
    grav: { slag: 5, tid: 2.5, stopp: 0.85, fart: 7.4, r: 3.3, hvert: 6.4 },
    /** Så lenge ligger han på ryggen når trommehinna slår. */
    velt: 4.4,
    /** Trommehinna trenger litt tid mellom hvert drønn. */
    hvile: 8,
    rekke: 11.5,
};
/** Trommehinna dytter akkurat så hardt. Ingenting annet gjør det, så slik kjenner han den igjen. */
export const DRONN = 11.75;

/* ---------- planen ---------- */
export const ROM = { hale: 1, skog: 2, tun: 3, skulder: 4, hode: 5, ore: 6 } as const;
const romliste: Planrom[] = [
    { i: 1, x: 0, z: -42, y: 0, r: 8, slag: 'rom' },
    { i: 2, x: 0, z: -24, y: 0, r: 10.5, slag: 'rom' },
    { i: 3, x: 0, z: -1, y: 0, r: 11, slag: 'rom' },
    { i: 4, x: 0, z: 21, y: 3, r: 11, slag: 'rom' },
    { i: 5, x: HODE.x, z: HODE.z, y: 11, r: HODE.gang, slag: 'rom' },
    { i: 6, x: ORE.x, z: ORE.z, y: 0, r: ORE.r, slag: 'sal' },
];
export const HAUGPLAN: Plan = {
    rygg: true,
    rom: romliste,
    ganger: [
        [0, 1, 6],
        [1, 2, 6],
        [2, 3, 6],
    ],
    porter: [],
    baal: [
        { rom: ROM.hale, x: 4.6, z: -40.6 },
        { rom: ROM.tun, x: -1.6, z: 0.8 },
        { rom: ROM.hode, x: -1.2, z: 51.4 },
    ],
    soyler: [],
    olje: [],
    holdes: [],
    hauger: [],
    trone: [0, -999, 0],
    soner: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 4 },
};
/** Der du klatrer av igjen. */
export const AVSTIGNING: P = { x: -6.4, z: -47.2 };
/** Den store kista ligger i øret, bak trommehinna. */
export const KISTA = { x: 0, z: 161.5, r: Math.PI };

/* ---------- reisen gjennom landet ---------- */
/** Den går rett sørover: fra snøen på fjellet, ned i dalen og fram til byporten. */
const FRA = -1640,
    TIL = -172;
/** Så langt skal den være kommet når du er i hvert rom. */
const MERKE = [FRA, FRA + 150, -1270, -960, -560, -300, TIL];
export const reisemaal = (rom: number) => MERKE[klem(rom, 1, 6)];
export const REISESTART = FRA;
export const reisevei = (z: number) => bland(168, 14, jevn(z, -1000, -190));
/** Høyden på ryggen over landet. Jevnet ut, så den aldri hopper. */
export const RYGGHOYDE = 31;
export const reisehoyde = (z: number) => {
    let sum = 0,
        topp = -99;
    for (let i = -4; i <= 4; i++) {
        const q = z + i * 24,
            h = bakke(reisevei(q), q);
        sum += h;
        if (Math.abs(i) < 3) topp = Math.max(topp, h - 17);
    }
    return Math.max(sum / 9, topp) + RYGGHOYDE;
};

/* ---------- ute i landet ---------- */
/** Der haugen ligger og sover, og der huset står når alt er over. */
export const HAUGEN = { x: 125, z: -4, r: 27 };
/** Borghild står ved foten av den, på siden mot byen. */
export const BORGHILD = { x: 102, z: 1 };
/** Der ungen står når den våkner: med hånda over den sørlige porten. */
export const VED_PORTEN = { x: 14, z: -112, r: 0 };
/** Der ungen stopper og sover videre, og furua den har tråkket ned. */
export const SOVER = { x: 98, z: -168, r: Math.PI + 0.16 };
export const FURUA = { x: 91, z: -131 };
/** Så stor er ungen ute i landet, målt mot ryggen du går på. */
export const UTE = 0.45;

/* ---------- historien ---------- */
export const TRINN = {
    /** Borghild har fortalt. Du trenger en gripekrok, og så skal du opp. */
    opp: 1,
    /** Du er på ryggen. */
    rygg: 2,
    /** Øretvisten er slått, og ungen er våken. */
    hjem: 3,
    ferdig: 4,
} as const;
type Eier = Pick<Spiller, 'gjort'>;
export const trinnet = (s: Eier) => s.gjort.haug ?? 0;
/** Den som har fakket tyven, får være med på det neste. */
export const kanBegynne = (s: Eier) => !trinnet(s) && !!s.gjort.iland && (s.gjort.krims ?? 0) >= 6;
export const iGang = (s: Eier) => trinnet(s) > 0 && trinnet(s) < TRINN.ferdig;
export const videre = (s: Eier, til: number) => {
    if (trinnet(s) >= til) return false;
    s.gjort.haug = til;
    return true;
};
/** Oppskriftene til oppdraget. Du ser dem først når du trenger dem. */
export const FOR_HAUGEN: Record<string, (s: Eier) => boolean> = {
    gripekrok: iGang,
    kloepinne: (s) => trinnet(s) >= TRINN.rygg,
    oerepropp: (s) => trinnet(s) >= TRINN.rygg,
    tauHaar: (s) => trinnet(s) >= TRINN.rygg,
};
export const synligOppskrift = (s: Eier, id: string) => FOR_HAUGEN[id]?.(s) ?? true;
export const REDSKAPENE: Tingen[] = ['gripekrok', 'kloepinne', 'oerepropp'];

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver, og én ting om gangen. */
export const SIER = {
    roper: 'Hjelp! Huset mitt gikk sin vei!',
    foer: ['Haugen min snorker om natta. Rart, ikke sant?', 'Jeg bor øverst der. Fin utsikt!'],
    byen: 'Den tråkker på byen! Løp!',
    etter: ['Pipa di ryker fint i dag.', 'Ungen vinker når den går forbi.'],
    start: [
        ['borghild', 'Huset mitt gikk! Med beina!', 'prate'],
        ['borghild', 'Haugen var et troll. Et kjempetroll!', 'prate'],
        ['borghild', 'Den går i søvne. Den sover der borte nå.', 'peke'],
        ['borghild', 'Lag en gripekrok i smia. Så kommer du opp.', 'peke'],
    ],
    trengerKrok: ['Smia, vennen. Du trenger en gripekrok.', 'Geita mi er der oppe også!'],
    harKrok: ['Fin krok! Ungen sover ved den bøyde furua.'],
    paaVei: ['Er du nede igjen? Huset er jo der oppe!'],
    hjem: [
        ['borghild', 'Du kom hjem med huset mitt!', 'juble'],
        ['borghild', 'Og geita! Hun ser ut som hun har kost seg.', 'juble'],
        ['borghild', 'Tenk at jeg har bodd på en baby.', 'prate'],
        ['borghild', 'Denne er til deg. Pipa virker!', 'peke'],
    ],
} satisfies Record<string, string | string[] | Replikk[]>;
/** Det du hører på vei mellom fjellet og byen. */
export const ROPER = {
    vaakner: 'Au, hodet... Hvor er jeg?',
    snudd: 'Den har snudd! Den går mot byen!',
    gravere: ['Gull! Vi graver til vi finner gull!', 'Hei! Det er VÅR rygg!'],
    fall: ['Aaaaaah!', 'Uææææ!', 'Ikke igjeeen!'],
    geit: ['Mæ.', 'Mæææ!', 'Mæ?'],
    klor: ['Mmm... klø der...', 'Åååh... lenger ned...', 'Aaah... deilig...'],
    snork: 'ZZZZZ',
    nyser: ['A... a...', 'ATSJOOO!'],
    tvist: ['Gå... knus byen... knusss...', 'HVA? Jeg hører ingenting!', 'Ut av øret MITT!'],
    vaaken: 'Mamma?',
    mor: 'KNØTTET MITT!',
    unge: 'Hei, lille.',
};
/** Navnet på hvert sted, og hva du skal gjøre der. */
export const ROMTEKST: Record<number, [navn: string, gjor: string]> = {
    [ROM.hale]: ['Rumpa til trollet', 'Kom deg fram til øret'],
    [ROM.skog]: ['Ryggskogen', 'Dytt gullgraverne utfor'],
    [ROM.tun]: ['Tunet til Borghild', 'Lag en kløpinne på benken'],
    [ROM.skulder]: ['Der det klør', 'Klø ved lusebolene, og løp!'],
    [ROM.hode]: ['Toppen av hodet', 'Lag ørepropper av voks'],
};
