// Severdighetene: alt det rare og fine som ligger spredt i landet og venter på å bli funnet.
// Verden er delt i store ruter. Hver rute har høyst ett funn, og alle maskiner regner ut det samme.

import { borgVed } from './borgplan';
import {
    BYRADIUS,
    DALGROTTA,
    KANT,
    LANDENE,
    LEIRTAKET,
    STED,
    UTKIKKEN,
    bakke,
    elvVed,
    hoyde,
    landIPunkt,
    veiVed,
    type Land,
} from './kart';
import { lagTilfeldig, rutetall } from './tall';
import { FYRET, TAARNET, paa } from './oya';
import type { Tingen } from './ting';

export type Funnslag =
    | 'taarn'
    | 'steinring'
    | 'molle'
    | 'gaard'
    | 'hultre'
    | 'bue'
    | 'svevestein'
    | 'vrak'
    | 'skjelett'
    | 'hvalbein'
    | 'helligsted'
    | 'kilde'
    | 'bronn'
    | 'vogn'
    | 'leir'
    | 'sopper'
    | 'varde'
    | 'hengebru'
    | 'krystall'
    | 'iskjempe'
    | 'damphull'
    | 'obelisk'
    | 'runeport'
    | 'trehytte'
    | 'fyr'
    | 'dam'
    | 'blomsterring'
    | 'heller'
    | 'klokker'
    | 'ildskaaler'
    | 'lyktemann'
    | 'himmeloy'
    | 'foss'
    | 'rothule'
    | 'hvelv';

export type Funn = {
    /** Fast navn på tvers av maskiner. */
    id: string;
    slag: Funnslag;
    navn: string;
    x: number;
    y: number;
    z: number;
    r: number;
    land: Land;
    /** Frøet til alt som er litt ulikt fra sted til sted. */
    fro: number;
    /** Har stedet et lysfrø på gjemmestedet sitt? */
    lysfro: boolean;
};

type Krav = {
    navn: string[];
    /** Hvor stor plass det tar, og hvor ujevn bakken kan være. */
    rad: number;
    ujevn: number;
    hvor?: 'topp' | 'strand';
    /** Så langt unna er det tegnet, i meter. */
    synlig: number;
    /** En gåte: kista eller frøet kommer først når den er løst. */
    gate?: boolean;
};
// prettier-ignore
export const FUNNSLAG: Record<Funnslag, Krav> = {
    taarn:        { rad: 6, ujevn: 2.4, synlig: 640, navn: ['Ravnetårnet', 'Ulvetårnet', 'Månetårnet', 'Vindtårnet', 'Kråketårnet', 'Det glemte tårnet', 'Vaktmannens tårn', 'Tornetårnet', 'Grevlingtårnet'] },
    steinring:    { rad: 8, ujevn: 2, synlig: 380, gate: true, navn: ['Dansesteinene', 'Hviskesteinene', 'De ni søstrene', 'Solringen', 'Trollringen', 'Tingsteinene'] },
    molle:        { rad: 6, ujevn: 2, synlig: 640, navn: ['Gammelmølla', 'Vindmølla på bakken', 'Knirkemølla', 'Kornmølla', 'Østavindsmølla'] },
    gaard:        { rad: 12, ujevn: 2.4, synlig: 380, navn: ['Sørgarden', 'Nordgarden', 'Bekkestua', 'Haugen gård', 'Lia gård', 'Enerhaugen', 'Myrstua'] },
    hultre:       { rad: 6, ujevn: 2.4, synlig: 560, navn: ['Bestefartreet', 'Ugletreet', 'Det hule treet', 'Tusenårstreet', 'Alvetreet', 'Kongseika'] },
    bue:          { rad: 9, ujevn: 4, synlig: 560, navn: ['Trollporten', 'Steinbuen', 'Himmelbuen', 'Nåløyet', 'Kjempebuen'] },
    svevestein:   { rad: 8, ujevn: 4, synlig: 640, navn: ['Svevesteinene', 'Himmeltrappa', 'Skyøyene', 'Den ødelagte trappa', 'Vindøyene'] },
    vrak:         { rad: 9, ujevn: 3, synlig: 420, hvor: 'strand', navn: ['Havfruens vrak', 'Stormfuglen', 'Det strandede skipet', 'Gråmåka', 'Bølgebryteren'] },
    skjelett:     { rad: 10, ujevn: 3, synlig: 460, navn: ['Dragebeina', 'Lindormen', 'Beinåsen', 'Den siste dragen', 'Ormeryggen'] },
    hvalbein:     { rad: 9, ujevn: 3, synlig: 420, hvor: 'strand', navn: ['Hvalbeina', 'Hvalens hvile', 'Kjempehvalen', 'Beinstranda'] },
    helligsted:   { rad: 6, ujevn: 2, synlig: 380, navn: ['Lykteskrinet', 'Skogens alter', 'Stillheten', 'Vandrerens skrin', 'Lyshuset', 'Månealteret'] },
    kilde:        { rad: 7, ujevn: 3.6, synlig: 420, navn: ['Den varme kilden', 'Trollbadet', 'Dampdammene', 'Badekulpene', 'Varmekulpen'] },
    bronn:        { rad: 4, ujevn: 1.5, synlig: 300, navn: ['Ønskebrønnen', 'Myntbrønnen', 'Lykkebrønnen', 'Den dype brønnen'] },
    vogn:         { rad: 4, ujevn: 1.6, synlig: 300, navn: ['Den forlatte vogna', 'Kjøpmannens uhell', 'Vogna uten hest', 'Det knekte hjulet'] },
    leir:         { rad: 6, ujevn: 1.8, synlig: 420, navn: ['Jegerleiren', 'Leiren under stjernene', 'Fangstleiren', 'Vandrerleiren', 'Røyksignalet'] },
    sopper:       { rad: 8, ujevn: 2.6, synlig: 420, navn: ['Kjempesoppene', 'Hoppesoppene', 'Soppringen', 'Tåkehattene', 'Paddehattene'] },
    varde:        { rad: 4, ujevn: 5, synlig: 420, hvor: 'topp', gate: true, navn: ['Høyvarden', 'Stormvarden', 'Ørnevarden', 'Himmelvarden', 'Gråvarden', 'Vindvarden', 'Fjellmannens varde'] },
    hengebru:     { rad: 13, ujevn: 5, synlig: 480, navn: ['Dirrebrua', 'Taubrua', 'Vaklebrua', 'Skrekkbrua', 'Vindbrua'] },
    krystall:     { rad: 6, ujevn: 3, synlig: 420, navn: ['Krystallhagen', 'Lyssteinene', 'Isrosen', 'Glitterhola', 'Stjernekrystallene'] },
    iskjempe:     { rad: 7, ujevn: 4, synlig: 560, navn: ['Den frosne kjempen', 'Istrollet', 'Den sovende', 'Kjempen som ventet'] },
    damphull:     { rad: 8, ujevn: 3.4, synlig: 460, navn: ['Dampsøylene', 'Glohullene', 'Fresehullene', 'Dragepusten'] },
    obelisk:      { rad: 6, ujevn: 2.6, synlig: 640, navn: ['Tåkenåla', 'Skyggesteinen', 'Hviskesøyla', 'Den svarte nåla'] },
    runeport:     { rad: 6, ujevn: 2.4, synlig: 460, navn: ['Runeporten', 'Speilporten', 'Den stille porten', 'Tåkeporten'] },
    trehytte:     { rad: 9, ujevn: 3, synlig: 420, navn: ['Tretopphuset', 'Ekornhytta', 'Utkikkshytta', 'Hytta i krona', 'Fuglekassa'] },
    fyr:          { rad: 6, ujevn: 4, synlig: 900, hvor: 'strand', navn: ['Gamlefyret', 'Stormfyret', 'Måkefyret', 'Rødfyret', 'Ensomfyret'] },
    dam:          { rad: 9, ujevn: 1.7, synlig: 340, navn: ['Andedammen', 'Speildammen', 'Froskedammen', 'Fiskedammen', 'Stilletjern'] },
    blomsterring: { rad: 5, ujevn: 1.8, synlig: 200, gate: true, navn: ['Alveringen', 'Blomsterringen', 'Sommerringen', 'Hulderringen'] },
    heller:       { rad: 7, ujevn: 1.8, synlig: 300, gate: true, navn: ['Tallsteinene', 'Hoppehellene', 'Trinnsteinene', 'Den rette veien'] },
    klokker:      { rad: 7, ujevn: 2, synlig: 340, gate: true, navn: ['De tre klokkene', 'Klokkelunden', 'Klangsteinene', 'Vindklokkene'] },
    ildskaaler:   { rad: 7, ujevn: 1.8, synlig: 380, gate: true, navn: ['Ildplassen', 'De fire flammene', 'Fakkelhagen', 'Solplassen'] },
    lyktemann:    { rad: 4, ujevn: 1.8, synlig: 300, gate: true, navn: ['Lyktemannens stolpe', 'Lyset som lokker', 'Den gamle lykta', 'Blålyset'] },
    himmeloy:     { rad: 11, ujevn: 5, synlig: 900, navn: ['Himmeløya', 'Skyholmen', 'Øya i vinden', 'Ørnøya', 'Drømmeholmen'] },
    foss:         { rad: 11, ujevn: 3.4, synlig: 480, navn: ['Slørfossen', 'Sølvfossen', 'Huldrefossen', 'Hviskefossen', 'Stjernefossen'] },
    rothule:      { rad: 7.5, ujevn: 1.9, synlig: 420, navn: ['Rotkammeret', 'Treet med døra', 'Under Gammeleika', 'Hiet', 'Mosekammeret'] },
    hvelv:        { rad: 9.5, ujevn: 1.9, synlig: 380, navn: ['Det glemte hvelvet', 'Den hule steinen', 'Kammeret i stein', 'Lyset i sprekken', 'Det stille rommet'] },
};
/** Hvor rekkefølgen er slik at naboruter nesten aldri får det samme. */
const LISTE: Record<Land, Funnslag[]> = {
    // prettier-ignore
    dal: ['taarn', 'blomsterring', 'gaard', 'heller', 'hultre', 'leir', 'steinring', 'molle', 'klokker', 'dam', 'bue', 'vogn', 'ildskaaler', 'svevestein', 'bronn', 'lyktemann', 'helligsted', 'taarn', 'gaard', 'sopper', 'hengebru', 'foss', 'himmeloy', 'rothule', 'hvelv'],
    // prettier-ignore
    skog: ['trehytte', 'rothule', 'foss', 'hvelv', 'sopper', 'helligsted', 'blomsterring', 'hultre', 'leir', 'lyktemann', 'taarn', 'steinring', 'dam', 'klokker', 'hengebru', 'ildskaaler', 'vogn', 'svevestein', 'heller', 'kilde', 'himmeloy'],
    // prettier-ignore
    kyst: ['fyr', 'vrak', 'bue', 'leir', 'hvalbein', 'klokker', 'molle', 'svevestein', 'ildskaaler', 'steinring', 'vrak', 'taarn', 'dam', 'lyktemann', 'heller', 'himmeloy', 'foss', 'hvelv'],
    // prettier-ignore
    fjell: ['varde', 'krystall', 'kilde', 'hengebru', 'iskjempe', 'kilde', 'helligsted', 'taarn', 'ildskaaler', 'svevestein', 'varde', 'klokker', 'bue', 'foss', 'himmeloy', 'hvelv'],
    // prettier-ignore
    ild: ['damphull', 'skjelett', 'ildskaaler', 'krystall', 'taarn', 'bue', 'hengebru', 'damphull', 'varde', 'steinring', 'heller'],
    // prettier-ignore
    taake: ['obelisk', 'sopper', 'svevestein', 'runeport', 'skjelett', 'lyktemann', 'krystall', 'obelisk', 'steinring', 'runeport', 'klokker', 'hultre', 'himmeloy', 'rothule', 'hvelv'],
};

export const FUNNRUTE = 200;
const w = new Float32Array(6);
export const landet = (x: number, z: number): Land | null => {
    landIPunkt(x, z, w);
    let b = 0;
    for (let l = 1; l < 6; l++) if (w[l] > w[b]) b = l;
    return w[b] > 0.42 ? LANDENE[b] : null;
};
/** Forskjellen på høyeste og laveste punkt i en ring, og snittet. */
const ring = (x: number, z: number, rad: number) => {
    let lav = 1e9,
        hoy = -1e9,
        sum = 0;
    for (let k = 0; k < 8; k++) {
        const a = k * 0.7854,
            h = hoyde(x + Math.sin(a) * rad, z + Math.cos(a) * rad);
        if (h < lav) lav = h;
        if (h > hoy) hoy = h;
        sum += h;
    }
    return { lav, hoy, snitt: sum / 8 };
};
export const opptatt = (x: number, z: number, rad: number) =>
    x * x + z * z < (BYRADIUS + 38 + rad) ** 2 ||
    Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 72 + rad ||
    Math.hypot(x - LEIRTAKET.x, z - LEIRTAKET.z) < 34 + rad ||
    Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z) < 48 + rad ||
    STED.some((s) => s.i && Math.abs(s.x - x) < 64 + rad && Math.abs(s.z - z) < 64 + rad);

/** Noen få funn er lagt ut for hånd, der alle nye elever ser dem fra Utkikken. */
type Fast = {
    slag: Funnslag;
    x: number;
    z: number;
    r: number;
    navn: string;
    lysfro: boolean;
    /** Det som ligger i kista, når det ikke er tilfeldig. */
    ting?: [Tingen, number][];
};
const FASTE: Fast[] = [
    { slag: 'molle', x: -80, z: 110, r: 0.8, navn: 'Gammelmølla', lysfro: true },
    { slag: 'taarn', x: 168, z: 150, r: -0.9, navn: 'Ravnetårnet', lysfro: true },
    { slag: 'blomsterring', x: -34, z: 128, r: 0, navn: 'Alveringen', lysfro: true },
    { slag: 'hultre', x: -168, z: 262, r: 1.7, navn: 'Bestefartreet', lysfro: true },
    { slag: 'himmeloy', x: -310, z: 115, r: 1.2, navn: 'Himmeløya', lysfro: true },
    { slag: 'foss', x: -224, z: 266, r: 2.5, navn: 'Slørfossen', lysfro: true },
    { slag: 'rothule', x: -70, z: 254, r: -1.2, navn: 'Mosekammeret', lysfro: true },
    { slag: 'hvelv', x: 56, z: 226, r: -0.3, navn: 'Det glemte hvelvet', lysfro: true },
    // Øya der alle begynner har to gamle bygg. Ingen peker på kistene i dem.
    {
        slag: 'fyr',
        ...paa(FYRET.u, FYRET.v),
        r: 1.6,
        navn: 'Gamlefyret',
        lysfro: false,
        ting: [
            ['skinn', 2],
            ['barre', 1],
        ],
    },
    {
        slag: 'taarn',
        ...paa(TAARNET.u, TAARNET.v),
        r: -1.2,
        navn: 'Tussetårnet',
        lysfro: false,
        ting: [
            ['skinn', 1],
            ['stein', 4],
        ],
    },
];
const lagFast = (n: number): Funn => {
    const q = FASTE[n],
        rad = FUNNSLAG[q.slag].rad;
    return {
        id: `s${n}`,
        slag: q.slag,
        navn: q.navn,
        x: q.x,
        z: q.z,
        r: q.r,
        y: grunnen(q.x, q.z, rad),
        land: 'dal',
        fro: 1000 + n * 77,
        lysfro: q.lysfro,
    };
};
/** Modellen står på snittet av bakken rundt, så den verken svever eller drukner. */
const grunnen = (x: number, z: number, rad: number) =>
    ring(x, z, rad * 0.6).snitt * 0.6 + bakke(x, z) * 0.4;

const lagFunn = (i: number, j: number): Funn | null => {
    const r = lagTilfeldig(rutetall(i, j, 91) * 2e9),
        x0 = i * FUNNRUTE,
        z0 = j * FUNNRUTE,
        land = landet(x0 + 100, z0 + 100) ?? landet(x0 + 40, z0 + 40) ?? landet(x0 + 160, z0 + 160);
    if (!land) return null;
    // Dalen er tettest. Lenger ute er det litt lenger mellom.
    if (land !== 'dal' && r() < 0.2) return null;
    const plass: { x: number; z: number; h: number; u: number; vei: number }[] = [];
    for (let k = 0; k < 11; k++) {
        const x = x0 + 26 + r() * (FUNNRUTE - 52),
            z = z0 + 26 + r() * (FUNNRUTE - 52),
            h = hoyde(x, z);
        if (h < 0.7 || opptatt(x, z, 8) || borgVed(x, z, 9)) continue;
        if (FASTE.some((f) => Math.hypot(f.x - x, f.z - z) < 84)) continue;
        const e = elvVed(x, z);
        if (e.d < e.bred + 15) continue;
        const q = ring(x, z, 7);
        plass.push({ x, z, h, u: Math.max(q.hoy, h) - Math.min(q.lav, h), vei: veiVed(x, z).d });
    }
    if (!plass.length) return null;
    const liste = LISTE[land],
        n = liste.length,
        fra =
            i * 7 + j * 4 + Math.floor(rutetall(Math.floor(i / 6), Math.floor(j / 6), 5) * n) + 7e3;
    for (let k = 0; k < Math.min(n, 8); k++) {
        const slag = liste[(fra + k * 17) % n],
            krav = FUNNSLAG[slag],
            skala = krav.rad / 7;
        let best: (typeof plass)[number] | null = null,
            poeng = -1e9;
        for (const p of plass) {
            if (p.u * skala > krav.ujevn || p.vei < krav.rad + 5) continue;
            if (krav.hvor === 'strand' ? p.h > 5.5 : p.h < 1.9) continue;
            // Helst der noen ser det fra veien, og varder helst høyt.
            const q =
                krav.hvor === 'topp'
                    ? p.h
                    : krav.hvor === 'strand'
                      ? -p.h
                      : -p.u * 3 - Math.abs(Math.min(p.vei, 220) - 60) * 0.05;
            if (q > poeng) {
                poeng = q;
                best = p;
            }
        }
        if (!best) continue;
        const her = landet(best.x, best.z) ?? land,
            a = r();
        return {
            id: `${i},${j}`,
            slag,
            navn: krav.navn[Math.floor(a * 997) % krav.navn.length],
            x: best.x,
            z: best.z,
            y: grunnen(best.x, best.z, krav.rad),
            r: r() * 6.283,
            land: her,
            fro: Math.floor(r() * 1e6),
            lysfro: slag === 'blomsterring' || r() < (land === 'dal' ? 0.42 : 0.16),
        };
    }
    return null;
};
const minne = new Map<number, Funn | null>();
/** Funnet i en rute, eller null. Regnes ut første gang noen spør. */
export const funnI = (i: number, j: number) => {
    const k = (i + 512) * 1024 + j + 512;
    let f = minne.get(k);
    if (f === undefined) minne.set(k, (f = lagFunn(i, j)));
    return f;
};
let faste: Funn[] | null = null;
export const fasteFunn = () => (faste ??= FASTE.map((_, n) => lagFast(n)));
/** Alle funn innenfor `d` meter. `maks` sier hvor mange nye ruter som kan regnes ut nå. */
export const funnRundt = (x: number, z: number, d: number, maks = 1e9): Funn[] => {
    const ut = fasteFunn().filter((f) => Math.hypot(f.x - x, f.z - z) < d),
        a = Math.floor((x - d) / FUNNRUTE),
        b = Math.floor((x + d) / FUNNRUTE),
        c = Math.floor((z - d) / FUNNRUTE),
        e = Math.floor((z + d) / FUNNRUTE);
    for (let j = c; j <= e; j++)
        for (let i = a; i <= b; i++) {
            if (!minne.has((i + 512) * 1024 + j + 512) && maks-- <= 0) continue;
            const f = funnI(i, j);
            if (f && Math.hypot(f.x - x, f.z - z) < d) ut.push(f);
        }
    return ut;
};
/** Et funn etter navnet sitt, uansett hvor det er. */
export const funnMed = (id: string): Funn | null => {
    if (id[0] === 's') return fasteFunn()[+id.slice(1)] ?? null;
    const [i, j] = id.split(',').map(Number);
    return Number.isFinite(i) && Number.isFinite(j) ? funnI(i, j) : null;
};
/** Er det noe her fra før? Til den som vil sette ned en teig. */
export const funnIVeien = (x: number, z: number, d: number) =>
    funnRundt(x, z, d + 14).some((f) => Math.hypot(f.x - x, f.z - z) < d + FUNNSLAG[f.slag].rad);
/** Alle ruter som kan ha noe. Bare til testene: det tar et halvt sekund. */
export const alleFunn = () => {
    const ut = [...fasteFunn()];
    for (let j = Math.floor(KANT.z0 / FUNNRUTE); j * FUNNRUTE < KANT.z1; j++)
        for (let i = Math.floor(KANT.x0 / FUNNRUTE); i * FUNNRUTE < KANT.x1; i++) {
            const f = funnI(i, j);
            if (f) ut.push(f);
        }
    return ut;
};

/* ---------- det som ligger i kistene ---------- */
/** Den store tingen fra hvert sted ligger i samlingen, se skatter.ts. Dette er det som kommer i tillegg. */
type Bytte = {
    kobber: [number, number];
    /** To ulike av disse. Alt her kan brukes med en gang, så ingen kiste er et nedtur. */
    bruk: [Tingen, number][];
    /** Av og til noe som er verdt mer. */
    ekstra: [Tingen, number][];
};
// prettier-ignore
const BYTTE: Record<Land, Bytte> = {
    dal: {
        kobber: [25, 34],
        bruk: [['ild', 2], ['olje', 1], ['aate', 2], ['royk', 2], ['suppe', 1], ['tau', 1]],
        ekstra: [['barre', 1], ['iskrystall', 1]],
    },
    skog: {
        kobber: [28, 42],
        bruk: [['tau', 2], ['suppe', 1], ['olje', 1], ['royk', 2], ['ild', 2]],
        ekstra: [['silke', 2], ['barre', 1], ['gullskaal', 1]],
    },
    kyst: {
        kobber: [30, 52],
        bruk: [['olje', 1], ['fiskesuppe', 1], ['aate', 2], ['is', 1], ['tau', 2]],
        ekstra: [['gullskaal', 1], ['barre', 2]],
    },
    fjell: {
        kobber: [34, 64],
        bruk: [['is', 2], ['suppe', 2], ['ild', 2], ['tau', 2]],
        ekstra: [['jern', 2], ['jernbarre', 1], ['gullskaal', 1]],
    },
    ild: {
        kobber: [48, 95],
        bruk: [['is', 2], ['suppe', 2], ['royk', 2], ['olje', 2]],
        ekstra: [['varmestein', 1], ['jernbarre', 1], ['gullskaal', 1]],
    },
    taake: {
        kobber: [52, 105],
        bruk: [['suppe', 2], ['ild', 3], ['is', 2], ['royk', 3]],
        ekstra: [['stjernemalm', 1], ['gullskaal', 1]],
    },
};
/** Ei kiste full av gull og stein skal gi gull og stein, også neste gang du finner en. */
const PASSER: Partial<Record<Funnslag, [Tingen, number][]>> = {
    hvelv: [
        ['gullskaal', 1],
        ['iskrystall', 2],
    ],
    krystall: [['iskrystall', 2]],
    vrak: [['silke', 2]],
    skjelett: [['gullskaal', 1]],
};
/** Innholdet er likt for alle, men alle får sitt eget. */
export const innhold = (f: Funn): { kobber: number; ting: [Tingen, number][] } => {
    const fast = f.id[0] === 's' && FASTE[+f.id.slice(1)]?.ting;
    if (fast) return { kobber: 25, ting: fast.map((q): [Tingen, number] => [...q]) };
    const r = lagTilfeldig(f.fro + 5),
        b = BYTTE[f.land],
        a = Math.floor(r() * b.bruk.length),
        c = (a + 1 + Math.floor(r() * (b.bruk.length - 1))) % b.bruk.length,
        ting: [Tingen, number][] = [[...b.bruk[a]], [...b.bruk[c]]],
        passer = PASSER[f.slag];
    if (passer) ting.push(...passer.map((q): [Tingen, number] => [...q]));
    else if (r() < 0.4) ting.push([...b.ekstra[Math.floor(r() * b.ekstra.length)]]);
    return { kobber: Math.round(b.kobber[0] + r() * (b.kobber[1] - b.kobber[0])), ting };
};

/* ---------- det eleven har gjort der, som biter i ett tall ---------- */
export const SETT = 1,
    KISTE = 2,
    FRO = 4,
    LOST = 8;
type Gjort = { gjort: Record<string, number> };
export const harGjort = (s: Gjort, f: { id: string }, bit: number) =>
    ((s.gjort[`funn:${f.id}`] ?? 0) & bit) > 0;
export const merkGjort = (s: Gjort, f: { id: string }, bit: number) => {
    const k = `funn:${f.id}`;
    s.gjort[k] = (s.gjort[k] ?? 0) | bit;
};
