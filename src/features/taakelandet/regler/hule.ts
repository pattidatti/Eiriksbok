// Hulene: tolv rom på rekke, trangere og farligere jo dypere du går. Bygges likt av samme frø.

import * as bru from './brutroll';
import { smaahule, type Smaahule } from './huler';
import { giSlekt, gjorSjef, nyttKryp, styrkeFor, type Dyr, type Kryp } from './kryp';
import { landsdel } from './kart';
import { slektIFlokk } from './slekter';
import { AVSTIGNING, FILT, KISTA, PORT, PYNT, flata, tilKanten } from './haug';
import { bland, jevn, klem, lagTilfeldig, stoy, vinkel } from './tall';
import type { Tingen } from './ting';

export type Rom = {
    i: number;
    x: number;
    z: number;
    y: number;
    r: number;
    /** «sal» er det innerste rommet i en liten hule. «port» er rommet rett foran Haugkallen. */
    slag: 'rom' | 'hvile' | 'port' | 'sjef' | 'skatt' | 'sal' | 'nisje';
};
export type Gang = { a: number; b: number; bred: number };
export type Skatt = {
    id: string;
    slag: 'kiste' | 'krystall' | 'malm';
    x: number;
    z: number;
    r: number;
    innhold: [Tingen, number][];
    kobber: number;
    rom: number;
};
export type Pynt = {
    slag:
        | 'fakkel'
        | 'sopp'
        | 'stein'
        | 'bein'
        | 'baal'
        | 'gryte'
        | 'stige'
        | 'soyle'
        | 'krystall'
        | 'totem';
    x: number;
    z: number;
    r: number;
    s: number;
    rom: number;
};
/** En steinport midt i en gang. Den er stengt til noen løser gåta i rommet foran. */
export type Port = { id: number; x: number; z: number; r: number; bred: number; aapen: boolean };
export type Haug = {
    x: number;
    z: number;
    r: number;
    rom: number;
    n: number;
    v: number;
    s: number;
};
export type Hule = {
    fro: number;
    /** Den lille hula dette er, eller null i Dalgrotta. */
    sted: Smaahule | null;
    /** Hvor mange rom det er på rekke innover. */
    antall: number;
    rom: Rom[];
    ganger: Gang[];
    skatter: Skatt[];
    pynt: Pynt[];
    /** Der lyset slipper ned når hula er ferdig, så du slipper å gå hele veien tilbake. */
    snarvei: { x: number; z: number; rom: number } | null;
    /** Døra videre fra hvert rom, og retningen den går. */
    dorer: { x: number; z: number; r: number; rom: number }[];
    porter: Port[];
    /** Skrot langs veggene og trona i en hule med plan. Både du og de som bor der, går rundt. */
    hauger: Haug[];
    olje: [number, number, number][];
    vann: [number, number, number][];
    x0: number;
    z0: number;
    x1: number;
    z1: number;
    /** Avstanden til veggen, regnet ut på forhånd i et rutenett. */
    felt: Float32Array | null;
    nx: number;
};
export const ANTALLROM = 12;
/** Rommet foran Haugkallen. Ingen bor her: bare et bål, en gryte og porten inn til ham. */
export const PORTEN = 11;
/** Rommet med to troll på én gang. Kista de vokter, er den beste før porten. */
export const TROLLROM = 9;
/** Rommene i Dalgrotta med bål og stige. Du våkner ved det siste av dem du har kommet til. */
export const HVILEROM = [1, 6, PORTEN];
export const hvilerom = (rom: number) => HVILEROM.filter((n) => n <= rom).at(-1) ?? 1;
/** Der du kommer ned. Har du nådd porten, slipper du å gå hele veien igjen til Haugkallen er slått. */
export const nedgang = (gjort: Partial<Record<string, number>>) =>
    hvilerom(gjort['kjempe:dal'] ? Math.min(6, gjort.rom ?? 1) : (gjort.rom ?? 1));
// prettier-ignore
const HVEM: [Dyr, number][][] = [
    [], [['tusse', 1]], [['tusse', 3]], [['edderkopp', 1], ['tusse', 2]], [['edderkopp', 3]], [['troll', 1], ['tusse', 2]], [],
    [['draug', 4]], [['edderkopp', 4]], [['troll', 2]], [['edderkopp', 3], ['tusse', 3]], [], [['kjempe', 1]],
];
/** Det som ligger i de vanlige kistene. Alltid to ting du kan bruke i neste rom. */
const ROMKISTE: [Tingen, number][][] = [
    [
        ['ild', 2],
        ['suppe', 1],
    ],
    [
        ['olje', 1],
        ['aate', 2],
    ],
    [
        ['royk', 2],
        ['suppe', 1],
    ],
    [
        ['is', 1],
        ['tau', 2],
    ],
];

/** Kista et troll har passet på. Den skal alltid være verdt slagene. */
const trollkiste = (n: number): [Tingen, number][] =>
    n > 1
        ? [
              ['gullskaal', 2],
              ['suppe', 2],
              ['is', 2],
          ]
        : [
              ['gullskaal', 1],
              ['suppe', 1],
              ['ild', 2],
          ];

export const lagHule = (fro: number): Hule => {
    const sted = smaahule(fro),
        antall = sted ? sted.hvem.length : ANTALLROM,
        r = lagTilfeldig(fro * 97 + 5),
        rom: Rom[] = [],
        ganger: Gang[] = [];
    const ledig = (x: number, z: number, rad: number, fra: number) =>
        rom.every((q) => q.i === fra || Math.hypot(q.x - x, q.z - z) > q.r + rad + 5);
    let vei = -Math.PI / 2;
    const plan = sted?.plan;
    if (plan) {
        rom.push(...plan.rom.map((q) => ({ ...q })));
        ganger.push(...plan.ganger.map(([a, b, bred]) => ({ a, b, bred })));
    }
    if (plan?.rygg) return lagRygg(fro, sted!, rom, ganger);
    if (plan?.bru) return lagBrua(fro, sted!, rom, ganger);
    for (let i = 1; i <= antall && !plan; i++) {
        const sjef = !sted && i === antall,
            sal = !!sted && i === antall,
            rad = sjef
                ? 17
                : sal
                  ? sted.sjef
                      ? 15
                      : 11.5
                  : i === 1
                    ? sted
                        ? 6.5
                        : 8
                    : i === 6
                      ? 7.5
                      : 8.2 + r() * 3 + (!sted && i === PORTEN ? 1.2 : 0);
        if (i === 1) {
            rom.push({ i: 1, x: 0, z: 0, y: 0, r: rad, slag: 'rom' });
            continue;
        }
        const f = rom[i - 2];
        let x = 0,
            z = 0;
        for (let k = 0; k < 80; k++) {
            const v = vei + (r() - 0.5) * (1.7 + k * 0.05),
                d = f.r + rad + 7 + r() * 5 + k * 0.15;
            x = f.x + Math.cos(v) * d;
            z = f.z + Math.sin(v) * d;
            if (ledig(x, z, rad, f.i)) {
                vei = v * 0.7 + vei * 0.3;
                break;
            }
        }
        rom.push({
            i,
            x,
            z,
            y: f.y - 1.3,
            r: rad,
            slag: sjef
                ? 'sjef'
                : sal
                  ? 'sal'
                  : i === 6
                    ? 'hvile'
                    : i === PORTEN && !sted
                      ? 'port'
                      : 'rom',
        });
        ganger.push({ a: i - 2, b: i - 1, bred: 2.3 + r() * 0.5 });
    }
    // Tre skattkammer på siden, som du må lete etter.
    for (const fra of plan ? [] : sted ? [2] : [3, 7, 10]) {
        const f = rom[fra - 1];
        for (let k = 0; k < 90; k++) {
            const v = r() * 6.283,
                d = f.r + 9 + r() * 5,
                x = f.x + Math.cos(v) * d,
                z = f.z + Math.sin(v) * d;
            if (!ledig(x, z, 4.6, fra)) continue;
            rom.push({ i: 100 + fra, x, z, y: f.y, r: 4.6, slag: 'skatt' });
            // Trangt, men et troll skal komme inn. Ellers ble det stående utenfor og glo.
            ganger.push({ a: fra - 1, b: rom.length - 1, bred: 1.9 });
            break;
        }
    }
    const h: Hule = {
        fro,
        sted,
        antall,
        rom,
        ganger,
        skatter: [],
        pynt: [],
        snarvei: null,
        dorer: [],
        porter: [],
        hauger: [],
        olje: [],
        vann: [],
        x0: 0,
        z0: 0,
        x1: 0,
        z1: 0,
        felt: null,
        nx: 0,
    };
    h.x0 = Math.min(...rom.map((q) => q.x - q.r)) - 8;
    h.x1 = Math.max(...rom.map((q) => q.x + q.r)) + 8;
    h.z0 = Math.min(...rom.map((q) => q.z - q.r)) - 8;
    h.z1 = Math.max(...rom.map((q) => q.z + q.r)) + 8;
    lagFelt(h);
    /* innholdet */
    const opptatt: [number, number, number][] = [];
    if (plan) {
        opptatt.push(
            ...plan.holdes,
            ...plan.soyler.map(([x, z, s]): [number, number, number] => [x, z, s + 1])
        );
        h.olje.push(...plan.olje);
        for (const [x, z, s] of plan.soyler)
            h.pynt.push({ slag: 'soyle', x, z, r: 0, s, rom: antall });
        for (const b of plan.baal) {
            opptatt.push([b.x, b.z, 2]);
            h.pynt.push({ slag: 'baal', x: b.x, z: b.z, r: 0, s: 1, rom: b.rom });
        }
        for (const p of plan.porter) {
            const g = ganger[p.gang],
                a = rom[g.a],
                b = rom[g.b],
                r = Math.atan2(b.x - a.x, b.z - a.z);
            h.porter.push({
                id: p.id,
                x: a.x + Math.sin(r) * (a.r + 1.5),
                z: a.z + Math.cos(r) * (a.r + 1.5),
                r,
                bred: g.bred,
                aapen: false,
            });
        }
    }
    const plass = (q: Rom, inn: number, ut: number, bred: number): [number, number] | null => {
        for (let k = 0; k < 40; k++) {
            const v = r() * 6.283,
                d = q.r * (inn + r() * (ut - inn)),
                x = q.x + Math.cos(v) * d,
                z = q.z + Math.sin(v) * d;
            if (inne(h, x, z) > -bred - 0.2) continue;
            // Ikke midt i en gang.
            if (ganger.some((g) => tilLinje(rom[g.a], rom[g.b], x, z).d < g.bred + bred)) continue;
            if (opptatt.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + bred)) continue;
            opptatt.push([x, z, bred]);
            return [x, z];
        }
        return null;
    };
    const pynt = (slag: Pynt['slag'], q: Rom, p: [number, number] | null, s = 1) =>
        p && h.pynt.push({ slag, x: p[0], z: p[1], r: r() * 6.283, s, rom: q.i });
    for (const q of rom) {
        const n = sted ? klem(sted.dyp + (q.i % 100) - 2, 2, 11) : q.i % 100,
            dypt = n / ANTALLROM;
        if (q.slag === 'nisje') continue;
        if (q.slag === 'skatt') {
            opptatt.push([q.x, q.z, 1]);
            h.skatter.push({
                id: `k${q.i}`,
                slag: 'kiste',
                x: q.x,
                z: q.z,
                r: 0,
                rom: q.i,
                kobber: Math.round(25 + n * 3 + r() * 6),
                innhold: [
                    ['gullskaal', 1],
                    [n > 6 ? 'iskrystall' : 'kobbermalm', 3],
                ],
            });
            pynt('fakkel', q, plass(q, 0.6, 0.85, 0.3));
            continue;
        }
        if (q.i === 1) {
            opptatt.push([q.x, q.z + q.r * 0.55, 2]);
            h.pynt.push({ slag: 'stige', x: q.x, z: q.z + q.r * 0.62, r: 0, s: 1, rom: 1 });
            // Bålet der du våkner hvis du faller. Det står lengst unna både stigen og veien inn.
            const ut = Math.atan2(rom[1].x - q.x, rom[1].z - q.z);
            let v = 0,
                best = -1;
            for (let k = 0; k < 24; k++) {
                const a = (k / 24) * Math.PI * 2 - Math.PI,
                    d = Math.min(Math.abs(vinkel(a, ut)), Math.abs(vinkel(a, 0)));
                if (d > best) {
                    best = d;
                    v = a;
                }
            }
            const x = q.x + Math.sin(v) * q.r * 0.48,
                z = q.z + Math.cos(v) * q.r * 0.48;
            opptatt.push([x, z, 1.6]);
            h.pynt.push({ slag: 'baal', x, z, r: 0, s: 1, rom: 1 });
        }
        if (q.slag === 'hvile') {
            opptatt.push([q.x, q.z, 2]);
            h.pynt.push({ slag: 'baal', x: q.x, z: q.z, r: 0, s: 1, rom: 6 });
            const p = plass(q, 0.55, 0.75, 1);
            if (p) h.pynt.push({ slag: 'stige', x: p[0], z: p[1], r: 0, s: 1, rom: 6 });
        }
        if (q.slag === 'port') {
            // Bålet står litt til siden for veien inn til Haugkallen, så du ser porten fra det.
            const n = rom[antall - 1],
                d = Math.hypot(n.x - q.x, n.z - q.z),
                ux = (n.x - q.x) / d,
                uz = (n.z - q.z) / d,
                sett = (
                    slag: Pynt['slag'],
                    fram: number,
                    side: number,
                    s: number,
                    bred: number
                ) => {
                    const x = q.x + ux * fram - uz * side,
                        z = q.z + uz * fram + ux * side;
                    if (inne(h, x, z) > -0.7) return;
                    opptatt.push([x, z, bred]);
                    h.pynt.push({ slag, x, z, r: Math.atan2(-ux, -uz), s, rom: q.i });
                };
            sett('baal', -1.6, 2.5, 1, 2.6);
            sett('gryte', -1.6, 2.5, 1, 0);
            // Merkene hans, og restene av dem som var her før deg.
            for (const s of [-1, 1]) {
                sett('totem', q.r * 0.52, s * 4.7, 0.62, 1.3);
                sett('bein', q.r * 0.74, s * 3.7, 1.1, 0.7);
            }
            // Stigen står bakerst og litt til siden, så du ser rett på porten når du kommer ned.
            const fram = (a: number[]) => {
                const [x, z] = [a[0] - q.x, a[1] - q.z];
                return x * ux + z * uz + Math.max(0, 4.2 - Math.abs(x * uz - z * ux)) * 2;
            };
            let p: number[] | null = null;
            for (let i = 0; i < 16; i++) {
                const a = plass(q, 0.55, 0.75, 1);
                // Bare den vi velger, skal ta plass.
                if (a) opptatt.pop();
                if (a && (!p || fram(a) < fram(p))) p = a;
            }
            if (p) opptatt.push([p[0], p[1], 1.3]);
            const k = plass(q, 0.5, 0.72, 1.1);
            if (p) h.pynt.push({ slag: 'stige', x: p[0], z: p[1], r: 0, s: 1, rom: q.i });
            if (k)
                h.skatter.push({
                    id: `k${q.i}`,
                    slag: 'kiste',
                    x: k[0],
                    z: k[1],
                    r: Math.atan2(q.x - k[0], q.z - k[1]),
                    rom: q.i,
                    kobber: 35,
                    innhold: [
                        ['ild', 3],
                        ['stek', 2],
                    ],
                });
        }
        if (q.slag === 'sal') {
            // Den store kista står innerst, og vender mot den som kommer inn.
            const f = rom[antall - 2],
                d = Math.hypot(q.x - f.x, q.z - f.z),
                ux = (q.x - f.x) / d,
                uz = (q.z - f.z) / d,
                x = q.x + ux * q.r * 0.5,
                z = q.z + uz * q.r * 0.5;
            opptatt.push([x, z, 2.2]);
            h.skatter.push({
                id: 'kH',
                slag: 'kiste',
                x,
                z,
                r: Math.atan2(-ux, -uz),
                rom: q.i,
                kobber: sted!.kobber,
                innhold: sted!.skatt,
            });
        }
        for (let k = 0; k < (q.slag === 'sjef' || q.slag === 'sal' ? 6 : 2); k++)
            pynt('fakkel', q, plass(q, 0.78, 0.92, 0.35));
        for (let k = 0; k < 4 + r() * 3; k++)
            pynt(
                n < 5 ? 'sopp' : r() < 0.5 ? 'stein' : plan?.fest ? 'sopp' : 'bein',
                q,
                plass(q, 0.55, 0.92, 0.5),
                0.7 + r() * 0.7
            );
        if (q.slag === 'rom' && q.r > 9 && !plan)
            pynt('soyle', q, plass(q, 0.25, 0.5, 1.1), 0.9 + r() * 0.4);
        // I en tegnet hule er det bare det som står i planen.
        for (
            let k = 0;
            !plan &&
            k <
                (q.slag === 'sjef'
                    ? 8
                    : n >= 3 && n !== 6 && q.slag !== 'port'
                      ? 1 + Math.floor(r() * 2)
                      : 0);
            k++
        ) {
            const p = plass(q, q.slag === 'sjef' ? 0.55 : 0.6, 0.88, 0.8);
            if (p)
                h.skatter.push({
                    id: `i${q.i}.${k}`,
                    slag: 'krystall',
                    x: p[0],
                    z: p[1],
                    r: r() * 6,
                    rom: q.i,
                    kobber: 0,
                    innhold: [['iskrystall', 1]],
                });
        }
        if (!plan && n > 1 && n < 12 && n !== 6 && q.slag !== 'port' && r() < 0.65) {
            const p = plass(q, 0.6, 0.85, 1);
            if (p)
                h.skatter.push({
                    id: `m${q.i}`,
                    slag: 'malm',
                    x: p[0],
                    z: p[1],
                    r: r() * 6,
                    rom: q.i,
                    kobber: 0,
                    innhold: [['kobbermalm', 2]],
                });
        }
        const fast = sted?.fast?.[q.i],
            hvem = (sted ? sted.hvem[q.i - 1] : HVEM[q.i]) ?? [],
            troll = hvem.find(([d]) => d === 'troll')?.[1] ?? 0;
        if (q.slag === 'rom' && (fast || troll || (!plan && n > 2 && r() < 0.35 + dypt * 0.3))) {
            const p = plass(q, 0.5, 0.8, 0.9) ?? (troll ? plass(q, 0.2, 0.9, 0.7) : null);
            if (p)
                h.skatter.push({
                    id: `k${q.i}`,
                    slag: 'kiste',
                    x: p[0],
                    z: p[1],
                    r: Math.atan2(q.x - p[0], q.z - p[1]),
                    rom: q.i,
                    kobber: Math.round((troll ? 30 + troll * 16 : 25) + n + r() * 4),
                    innhold:
                        fast ??
                        (troll ? trollkiste(troll) : null) ??
                        ROMKISTE[Math.floor(r() * ROMKISTE.length)],
                });
        }
        if (plan) continue;
        if (n === 4 || n === 8 || n === 9)
            h.olje.push([q.x + (r() - 0.5) * 4, q.z + (r() - 0.5) * 4, 2.6 + r()]);
        if (n === 5 || n === 10)
            h.vann.push([q.x + (r() - 0.5) * 4, q.z + (r() - 0.5) * 4, 2.4 + r()]);
    }
    // Døra videre har en fakkel på hver side. Alle andre dører er mørke.
    for (const g of ganger) {
        const a = rom[g.a],
            b = rom[g.b];
        if (b.i > ANTALLROM) continue;
        const l = Math.hypot(b.x - a.x, b.z - a.z),
            ux = (b.x - a.x) / l,
            uz = (b.z - a.z) / l,
            x = a.x + ux * (a.r - 0.9),
            z = a.z + uz * (a.r - 0.9);
        h.dorer.push({ x, z, r: Math.atan2(ux, uz), rom: a.i });
        for (const s of [-1, 1]) {
            let d = 1.2;
            while (d < 5 && inne(h, x + uz * s * (d + 0.15), z - ux * s * (d + 0.15)) < -0.55)
                d += 0.15;
            h.pynt.push({
                slag: 'fakkel',
                x: x + uz * s * d,
                z: z - ux * s * d,
                r: r() * 6.283,
                s: 1.2,
                rom: a.i,
            });
        }
    }
    const siste = rom[antall - 1],
        p = plass(siste, 0.5, 0.72, 1.4);
    if (p) h.snarvei = { x: p[0], z: p[1], rom: siste.i };
    if (plan) lagHauger(h);
    return h;
};
/** Ryggen til trollungen er ingen hule. Den har kanter i stedet for vegger, og alt på den har sin faste plass. */
const lagRygg = (fro: number, sted: Smaahule, rom: Rom[], ganger: Gang[]): Hule => ({
    fro,
    sted,
    antall: rom.length,
    rom,
    ganger,
    skatter: [
        {
            id: 'kH',
            slag: 'kiste',
            ...KISTA,
            rom: rom.length,
            kobber: sted.kobber,
            innhold: sted.skatt,
        },
    ],
    pynt: [
        { slag: 'stige', ...AVSTIGNING, r: 0, s: 1, rom: 1 },
        ...sted.plan!.baal.map((b): Pynt => ({
            slag: 'baal',
            x: b.x,
            z: b.z,
            r: 0,
            s: 1,
            rom: b.rom,
        })),
    ],
    snarvei: null,
    dorer: rom.map((q, i) => {
        const b = rom[Math.min(i + 1, 4)];
        return { x: q.x, z: q.z + (b === q ? 6 : 7), r: 0, rom: q.i };
    }),
    porter: [
        { id: PORT.filt, x: 0, z: FILT, r: 0, bred: 19, aapen: false },
        // Hånda sperrer ingenting. Den står her så dere som er sammen, får den samtidig.
        { id: PORT.hand, x: 0, z: 90, r: 0, bred: 0, aapen: false },
    ],
    hauger: PYNT.map((p) => ({ x: p.x, z: p.z, r: p.r, rom: 0, n: -1, v: p.v, s: p.s })),
    olje: [],
    vann: [],
    x0: -30,
    z0: -66,
    x1: 30,
    z1: 172,
    felt: null,
    nx: 0,
});
/** Brua til trollet. Heller ikke den er en hule: den har kanter, og feltene ryker mens dere slåss. */
const lagBrua = (fro: number, sted: Smaahule, rom: Rom[], ganger: Gang[]): Hule => ({
    fro,
    sted,
    antall: rom.length,
    rom,
    ganger,
    skatter: [
        {
            id: 'kH',
            slag: 'kiste',
            ...bru.KISTA,
            rom: 2,
            kobber: sted.kobber,
            innhold: sted.skatt,
        },
    ],
    pynt: [
        { slag: 'stige', ...bru.STIEN, r: 0, s: 1, rom: 1 },
        { slag: 'baal', ...bru.BAALET, r: 0, s: 1, rom: 1 },
    ],
    snarvei: null,
    dorer: rom.map((q) => ({ x: 0, z: 0, r: -Math.PI / 2, rom: q.i })),
    porter: bru.BRUPORTER.map((id) => ({ id, x: 0, z: 0, r: 0, bred: 0, aapen: false })),
    hauger: [],
    olje: [],
    vann: [],
    x0: -bru.ENDE - 2,
    z0: -bru.FESTE.b - 2,
    x1: bru.ENDE + 2,
    z1: bru.FESTE.b + 2,
    felt: null,
    nx: 0,
});
const L = { d: 0, t: 0 };
const tilLinje = (
    a: { x: number; z: number },
    b: { x: number; z: number },
    x: number,
    z: number
) => {
    const dx = b.x - a.x,
        dz = b.z - a.z;
    L.t = klem(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    L.d = Math.hypot(a.x + dx * L.t - x, a.z + dz * L.t - z);
    return L;
};
const G = 0.75;
/** Hvor langt det er til nærmeste vegg. Minus betyr at du er inne i hula. */
export const inne = (h: Hule, x: number, z: number) => {
    if (h.sted?.plan?.rygg) return tilKanten(x, z);
    if (h.sted?.plan?.bru) return bru.brukant(h, x, z);
    const f = h.felt;
    if (!f) return raaInne(h, x, z);
    const fx = (x - h.x0) / G,
        fz = (z - h.z0) / G,
        i = Math.floor(fx),
        j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= h.nx - 1 || (j + 2) * h.nx > f.length) return 9;
    const u = fx - i,
        v = fz - j,
        k = j * h.nx + i;
    return (
        (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) +
        (f[k + h.nx] * (1 - u) + f[k + h.nx + 1] * u) * v
    );
};
const lagFelt = (h: Hule) => {
    h.nx = Math.ceil((h.x1 - h.x0) / G) + 1;
    const nz = Math.ceil((h.z1 - h.z0) / G) + 1,
        f = new Float32Array(h.nx * nz);
    for (let j = 0; j < nz; j++)
        for (let i = 0; i < h.nx; i++) f[j * h.nx + i] = raaInne(h, h.x0 + i * G, h.z0 + j * G);
    h.felt = f;
};
const raaInne = (h: Hule, x: number, z: number) => {
    let d = 1e9;
    const u = stoy(x * 0.32 + h.fro, z * 0.32) * 0.75;
    for (const q of h.rom) {
        if (q.slag === 'nisje') continue;
        const a = Math.hypot(x - q.x, z - q.z) - q.r;
        if (a < d) d = a;
    }
    d += u;
    // Gangene er jevnere enn rommene, så ingen blir sittende fast i et trangt punkt.
    for (const g of h.ganger) {
        const a = tilLinje(h.rom[g.a], h.rom[g.b], x, z).d - g.bred + u * 0.4;
        if (a < d) d = a;
    }
    // Nisjene har ingen bulker. Med bulkene grodde noen av dem igjen, og da kom ingen inn.
    for (const q of h.rom) if (q.slag === 'nisje') d = Math.min(d, iNisja(h, q, x, z));
    return d;
};
/** Halve bredden på åpningen fra gangen og inn i ei nisje. */
const NISJEAAPNING = 1.6;
/** Rommet i nisja, og veien dit rett fra midten av gangen. */
const iNisja = (h: Hule, q: Rom, x: number, z: number) => {
    let naer = 1e9,
        t = 0,
        gang = h.ganger[0];
    for (const g of h.ganger) {
        const l = tilLinje(h.rom[g.a], h.rom[g.b], q.x, q.z);
        if (l.d >= naer) continue;
        naer = l.d;
        t = l.t;
        gang = g;
    }
    const a = h.rom[gang.a],
        b = h.rom[gang.b],
        fot = { x: bland(a.x, b.x, t), z: bland(a.z, b.z, t) };
    return Math.min(Math.hypot(x - q.x, z - q.z) - q.r, tilLinje(fot, q, x, z).d - NISJEAAPNING);
};
export const gulvI = (h: Hule, x: number, z: number) => {
    if (h.sted?.plan?.rygg) return flata(x, z);
    if (h.sted?.plan?.bru) return bru.bruflata(x);
    let best = 1e9,
        y = 0;
    for (const q of h.rom) {
        // Nisjene følger gulvet i gangen. Ellers ble det en kant midt i veien.
        if (q.slag === 'nisje') continue;
        const a = Math.hypot(x - q.x, z - q.z) - q.r - 0.8;
        if (a < best) {
            best = a;
            y = q.y;
        }
        if (a < 0) return q.y;
    }
    for (const g of h.ganger) {
        const a = h.rom[g.a],
            b = h.rom[g.b],
            l = tilLinje(a, b, x, z),
            e = l.d - g.bred;
        if (e >= best) continue;
        best = e;
        const lengde = Math.hypot(b.x - a.x, b.z - a.z);
        y = bland(a.y, b.y, jevn(l.t, (a.r + 0.8) / lengde, 1 - (b.r + 0.8) / lengde));
    }
    return y;
};
export const romVed = (h: Hule, x: number, z: number) => {
    let b = h.rom[0],
        d = 1e9;
    for (const q of h.rom) {
        const a = Math.hypot(q.x - x, q.z - z) - q.r;
        if (a < d) {
            d = a;
            b = q;
        }
    }
    return b;
};
/** Hvor langt foran porten punktet er, og hvor langt til siden. */
const vedPort = (q: Port, x: number, z: number) => {
    const dx = x - q.x,
        dz = z - q.z,
        s = Math.sin(q.r),
        c = Math.cos(q.r);
    return { fram: dx * s + dz * c, side: dx * c - dz * s };
};
const PORTTYKK = 0.45;
/** Står det en stengt port mellom de to punktene? */
const portMellom = (h: Hule, ax: number, az: number, bx: number, bz: number) =>
    !h.sted?.plan?.bru &&
    h.porter.some((q) => {
        if (q.aapen) return false;
        const a = vedPort(q, ax, az),
            b = vedPort(q, bx, bz);
        if (a.fram * b.fram >= 0) return false;
        const u = a.fram / (a.fram - b.fram);
        return Math.abs(a.side + (b.side - a.side) * u) < q.bred + 1.6;
    });
const skyvFraPorter = (h: Hule, p: { x: number; z: number }, r: number) => {
    for (const q of h.porter) {
        if (q.aapen) continue;
        const { fram, side } = vedPort(q, p.x, p.z),
            m = PORTTYKK + r;
        if (Math.abs(fram) >= m || Math.abs(side) > q.bred + 1.6) continue;
        const d = (fram < 0 ? -m : m) - fram;
        p.x += Math.sin(q.r) * d;
        p.z += Math.cos(q.r) * d;
    }
};
const skyvFra = (p: { x: number; z: number }, x: number, z: number, m: number) => {
    const d = Math.hypot(p.x - x, p.z - z) || 1e-4;
    if (d >= m) return;
    p.x = x + ((p.x - x) / d) * m;
    p.z = z + ((p.z - z) / d) * m;
};
/** Hauger langs veggene, men aldri foran en åpning. Trona står innerst, rett mot døra. */
const lagHauger = (h: Hule) => {
    const { hauger, trone } = h.sted!.plan!;
    for (const [rom, n, fase, s] of hauger) {
        const q = h.rom.find((a) => a.i === rom)!,
            ut = h.ganger
                .filter((g) => h.rom[g.a] === q || h.rom[g.b] === q)
                .map((g) => (h.rom[g.a] === q ? h.rom[g.b] : h.rom[g.a]))
                .map((b) => Math.atan2(b.x - q.x, b.z - q.z));
        for (let i = 0; i < n; i++) {
            const v = fase + (i / n) * Math.PI * 2,
                x = q.x + Math.sin(v) * (q.r - 1.7),
                z = q.z + Math.cos(v) * (q.r - 1.7);
            if (
                ut.some((u) => Math.cos(u - v) > Math.cos(4.4 / q.r)) ||
                inne(h, x, z) > -1.1 ||
                [...h.pynt.filter((p) => p.slag !== 'stein'), ...h.skatter].some(
                    (p) => Math.hypot(p.x - x, p.z - z) < 2.6
                )
            )
                continue;
            h.hauger.push({ x, z, r: 1.3 * s, rom, n: (i + rom) % 5, v: v * 3, s });
        }
    }
    const [x, z, v] = trone;
    h.hauger.push({ x, z, r: 2, rom: 0, n: -1, v, s: 1.1 });
};
export const kolliderI = (h: Hule, p: { x: number; z: number }, r: number) => {
    if (h.sted?.plan?.bru) for (const q of bru.sperringer(h)) skyvFra(p, q.x, q.z, q.r + r);
    else skyvFraPorter(h, p, r);
    if (h.sted?.plan) {
        for (const [x, z, s] of h.sted.plan.soyler) skyvFra(p, x, z, s * 1.05 + r);
        for (const q of h.hauger) skyvFra(p, q.x, q.z, q.r + r);
    }
    for (let k = 0; k < 3; k++) {
        const d = inne(h, p.x, p.z) + r;
        if (d <= 0) return;
        const e = 0.25,
            gx = inne(h, p.x + e, p.z) - inne(h, p.x - e, p.z),
            gz = inne(h, p.x, p.z + e) - inne(h, p.x, p.z - e),
            g = Math.hypot(gx, gz) || 1;
        p.x -= (gx / g) * d;
        p.z -= (gz / g) * d;
    }
};
export const seerI = (h: Hule, ax: number, az: number, bx: number, bz: number) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.9);
    for (let i = 1; i < n; i++)
        if (inne(h, ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n) > -0.25) return false;
    return !portMellom(h, ax, az, bx, bz);
};
/** Er det plass til en kropp på `r` meter hele veien? Helt ved endene kan den stå inntil en vegg. */
const friVei = (h: Hule, ax: number, az: number, bx: number, bz: number, r: number) => {
    const l = Math.hypot(bx - ax, bz - az),
        n = Math.ceil(l / 0.7);
    for (let i = 1; i < n; i++) {
        const u = i / n,
            krav = Math.min(r, 0.25 + u * l * 0.8, 0.25 + (1 - u) * l * 0.8);
        if (inne(h, ax + (bx - ax) * u, az + (bz - az) * u) > -krav) return false;
    }
    return !portMellom(h, ax, az, bx, bz);
};
/** Punktet midt i gangen som er nærmest, blant gangene ut av et rom. */
const iGangen = (h: Hule, x: number, z: number, rom: number) => {
    let d = 1e9,
        ut: { x: number; z: number } = h.rom[rom];
    for (const g of h.ganger) {
        if (g.a !== rom && g.b !== rom) continue;
        const a = h.rom[g.a],
            b = h.rom[g.b],
            l = tilLinje(a, b, x, z);
        if (l.d >= d) continue;
        d = l.d;
        ut = { x: bland(a.x, b.x, l.t), z: bland(a.z, b.z, l.t) };
    }
    return ut;
};
/**
 * Neste punkt på veien for en kropp på `r` meter. Gangene går fra midten av ett rom til midten av
 * neste. Ser den ikke hele veien fram, går den til det lengste punktet den kommer rett til.
 */
export const veienI = (
    h: Hule,
    ax: number,
    az: number,
    bx: number,
    bz: number,
    r = 0.4
): { x: number; z: number } => {
    if (friVei(h, ax, az, bx, bz, r)) return { x: bx, z: bz };
    const fra = h.rom.indexOf(romVed(h, ax, az)),
        til = h.rom.indexOf(romVed(h, bx, bz)),
        // Letes bakfra, så hvert rom vet hvilket som er neste.
        neste = new Map([[til, -1]]),
        ko = [til];
    while (ko.length && !neste.has(fra)) {
        const n = ko.shift()!;
        for (const g of h.ganger) {
            const m = g.a === n ? g.b : g.b === n ? g.a : -1;
            if (m < 0 || neste.has(m)) continue;
            neste.set(m, n);
            ko.push(m);
        }
    }
    const rute: { x: number; z: number }[] = [];
    for (let n = fra; n >= 0; n = neste.get(n) ?? -1) rute.push(h.rom[n]);
    // Står målet inne i en gang, går den siste biten midt i gangen.
    const t = h.rom[til];
    if (Math.hypot(bx - t.x, bz - t.z) > t.r) rute.push(iGangen(h, bx, bz, til));
    for (let i = rute.length - 1; i > 0; i--)
        if (friVei(h, ax, az, rute[i].x, rute[i].z, r)) return rute[i];
    // Ser den ikke noe av dette, følger den ruta: til det nærmeste punktet på den, og litt videre.
    rute.push({ x: bx, z: bz });
    let best = 1e9,
        ut = rute[0];
    for (let i = 1; i < rute.length; i++) {
        const a = rute[i - 1],
            b = rute[i],
            l = Math.hypot(b.x - a.x, b.z - a.z),
            { d, t } = tilLinje(a, b, ax, az);
        if (l < 0.01 || d >= best) continue;
        best = d;
        const u = Math.min(1, t + 1.6 / l);
        ut = { x: bland(a.x, b.x, u), z: bland(a.z, b.z, u) };
    }
    return ut;
};
/** Haugkallen er det siste du møter i Dalen. */
const HAUGNIVA = 15;
/** Monstrene i hula. Hvert rom er litt verre enn det forrige. */
export const beboere = (h: Hule, tommeRom: ReadonlySet<number> = new Set()): Kryp[] => {
    const ut: Kryp[] = [],
        r = lagTilfeldig(h.fro + 3);
    for (const q of h.rom) {
        if (q.i > ANTALLROM || tommeRom.has(q.i)) continue;
        const niva = h.sted?.plan
            ? h.sted.dyp
            : h.sted
              ? h.sted.dyp + (q.i - 2) * (h.sted.dyp > 12 ? 2 : 1)
              : Math.round(1 + q.i * 0.9);
        // I de vanlige hulene bor de samme variantene som i landet utenfor. Dalgrotta og hulene med en egen
        // historie er som før.
        const land =
            h.sted && !h.sted.plan && !h.sted.sover && h.sted.sjef?.slag !== 'tvist'
                ? landsdel(h.sted.x, h.sted.z)
                : null;
        for (const [dyr, n] of h.sted ? h.sted.hvem[q.i - 1] : HVEM[q.i])
            for (let k = 0; k < n; k++) {
                const v = r() * 6.283,
                    d = dyr === 'kjempe' ? 0 : q.r * (0.15 + r() * 0.35);
                const sjef = dyr === 'kjempe' ? h.sted?.sjef : undefined,
                    ny = nyttKryp(
                        dyr,
                        q.x + Math.cos(v) * d,
                        q.z + Math.sin(v) * d,
                        styrkeFor(dyr === 'kjempe' ? (sjef?.niva ?? HAUGNIVA) : niva)
                    );
                if (sjef?.slag === 'brud') {
                    // Han er laget av noe annet enn de andre kjempene.
                    const b = gjorSjef(nyttKryp('tusse', q.x, q.z, styrkeFor(sjef.niva)), 'brud');
                    b.liv = b.maks = sjef.liv ?? b.maks;
                    ut.push(b);
                    continue;
                }
                if (sjef?.slag === 'konge') ny.konge = true;
                else if (sjef?.slag === 'tvist') ny.tvist = true;
                else if (sjef?.slag === 'is' || sjef?.slag === 'ild') ny.taaler = sjef.slag;
                if (sjef?.liv) ny.liv = ny.maks = sjef.liv;
                if (dyr === 'troll' && h.sted?.sover) {
                    // Et ungt troll er mindre, tåler mindre og slår svakere.
                    ny.styrke = h.sted.sover.styrke;
                    ny.liv = ny.maks = h.sted.sover.liv;
                    ny.stor = 0.86;
                    ny.x = ny.hx = q.x;
                    ny.z = ny.hz = q.z;
                    ny.sover = true;
                }
                if (land && land !== 'hav')
                    giSlekt(ny, slektIFlokk(dyr, land, niva, h.sted!.x + q.i * 7, h.sted!.z, k));
                ut.push(ny);
            }
    }
    return ut;
};
