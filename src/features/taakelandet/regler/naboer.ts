// Husene som sto her før elevene kom. De er bygd av de samme klossene som elevene har,
// så alt du ser på dem, kan du lage selv.

import { bakke } from './kart';
import { RUTE, STEG, bunn, pakk, x0, yFor, z0, type Kloss, type Klosslag } from './klosser';
import { NABOTOMT, type Bygd, type Byggting, type Teig } from './teig';

export type Nabo = Teig & { eiernavn: string; fast: true };
type Celle = [number, number];

/** En liten tegnemaskin: ruter inn, klosser ut. */
const tegner = (x: number, z: number, celler: Celle[]) => {
    const t = { x, z },
        l: Kloss[] = [],
        bygg: Bygd[] = [];
    let m = -1e9;
    for (const [i, j] of celler)
        for (const a of [0, 1])
            for (const b of [0, 1])
                m = Math.max(m, bakke(x0(t) + (i + a) * RUTE, z0(t) + (j + b) * RUTE));
    /** Høyden på golvet, i steg. Alt annet måles fra den. */
    const H = Math.ceil((m - bunn(t)) / STEG),
        k = (slag: Klosslag, i: number, j: number, h: number, r = 0) =>
            l.push({ t: slag, i, j, h: H + h, r }),
        flate = (slag: Klosslag, c: Celle[], h: number, uten: Celle[] = []) => {
            for (const [i, j] of c)
                if (!uten.some((u) => u[0] === i && u[1] === j)) k(slag, i, j, h);
        },
        /** Vegger rundt en gruppe ruter. `hva` velger klossen, ut fra side (0 nord, 1 vest, 2 sør, 3 øst). */
        rundt = (
            c: Celle[],
            h: number,
            hva: (side: number, i: number, j: number) => Klosslag | null
        ) => {
            const med = new Set(c.map(String));
            for (const [i, j] of c)
                for (const [side, di, dj] of [
                    [0, 0, -1],
                    [1, -1, 0],
                    [2, 0, 1],
                    [3, 1, 0],
                ]) {
                    if (med.has(String([i + di, j + dj]))) continue;
                    const slag = hva(side, i, j);
                    if (slag) k(slag, i + (side === 3 ? 1 : 0), j + (side === 2 ? 1 : 0), h, side);
                }
        },
        /** Møbler inne, i ruter fra hjørnet av teigen. `h` er golvet det står på. */
        inne = (s: Byggting, i: number, j: number, r = 0, h = 0) =>
            bygg.push({ t: s, x: x0(t) + i * RUTE, z: z0(t) + j * RUTE, r, y: yFor(t, H + h) }),
        ute = (s: Byggting, i: number, j: number, r = 0) =>
            bygg.push({ t: s, x: x0(t) + i * RUTE, z: z0(t) + j * RUTE, r });
    return { l, bygg, k, flate, rundt, inne, ute };
};
const rute = (i0: number, j0: number, b: number, d: number): Celle[] =>
    Array.from({ length: b * d }, (_, n) => [i0 + (n % b), j0 + Math.floor(n / b)]);
const ferdig = (
    x: number,
    z: number,
    navn: string,
    eiernavn: string,
    b: { l: Kloss[]; bygg: Bygd[] },
    besok: number
): Nabo => ({
    x,
    z,
    navn,
    eiernavn,
    fast: true,
    klosser: pakk(b.l),
    bygg: b.bygg,
    hvem: 'alle',
    pris: 1,
    kasse: 0,
    kjent: 1,
    besok,
});

/** Ei stue med loft. Så mye rekker du på din første kveld. */
const stua = (): Nabo => {
    const [x, z] = NABOTOMT.stua,
        hoved = rute(4, 4, 4, 3),
        kjokken = rute(4, 7, 2, 2),
        alt = [...hoved, ...kjokken],
        b = tegner(x, z, [...alt, [6, 7], [7, 7]]);
    b.flate('gulv', [...alt, [6, 7], [7, 7]], 0);
    b.rundt(alt, 0, (s, i, j) => (s === 2 && i === 6 ? 'dor' : (i + j + s) % 2 ? 'vindu' : 'vegg'));
    b.rundt(
        [
            [6, 7],
            [7, 7],
        ],
        0,
        (s, i) => ((s === 2 && i === 6) || s === 0 || s === 1 ? null : 'rekkverk')
    );
    b.flate('gulv', hoved, 6, [[4, 4]]);
    b.k('trapp', 4, 4, 0, 1);
    b.rundt(hoved, 6, (_, i, j) => ((i + j) % 2 ? 'vegg' : 'vindu'));
    b.flate('tak', hoved, 12);
    b.flate('tak', kjokken, 6);
    b.inne('peis', 7.62, 5.5, -Math.PI / 2);
    b.inne('teppe', 6.4, 5.4);
    b.inne('bord', 6.1, 5.1);
    b.inne('stol', 5.6, 5.4, 1.2);
    b.inne('gryte', 4.8, 8.2);
    b.inne('hylle', 5.7, 7.9, -Math.PI / 2);
    b.inne('seng', 7.2, 4.8, 0, 6);
    b.inne('teppe', 6.2, 5.6, 0, 6);
    b.inne('kiste', 5.4, 6.6, Math.PI, 6);
    b.ute('blomster', 3.5, 6.2, Math.PI / 2);
    b.ute('blomster', 8.5, 5.2, -Math.PI / 2);
    b.ute('lykt', 7.9, 8.6);
    b.ute('aaker', 9.4, 9.2);
    b.ute('gjerde', 9.4, 10.2);
    b.ute('gjerde', 10.5, 9.2, Math.PI / 2);
    b.ute('arbeidsbenk', 2.6, 8.4, 0.4);
    return ferdig(x, z, 'Bjørkestua', 'Une, som liker å ha det stille', b, 212);
};

/** Borgen på høyden. Muren kan du gå på, og tårnet kan du klatre til topps i. */
const borgen = (): Nabo => {
    const [x, z] = NABOTOMT.borgen,
        alle = rute(0, 0, 12, 12),
        b = tegner(x, z, alle),
        taarn = [rute(0, 0, 2, 2), rute(10, 0, 2, 2), rute(0, 10, 2, 2), rute(10, 10, 2, 2)],
        gang: Celle[] = [
            ...rute(2, 0, 8, 1),
            ...rute(2, 11, 8, 1),
            ...rute(0, 2, 1, 8),
            ...rute(11, 2, 1, 8),
        ],
        port = (i: number) => i === 5 || i === 6;
    // Muren, med en gang på toppen.
    for (let i = 2; i < 10; i++) {
        b.k('steinvegg', i, 0, 0, 0);
        b.k('murkrone', i, 0, 6, 0);
        b.k(port(i) ? 'steindor' : 'steinvegg', i, 12, 0, 2);
        b.k('murkrone', i, 12, 6, 2);
        b.k('steinvegg', 0, i, 0, 1);
        b.k('murkrone', 0, i, 6, 1);
        b.k('steinvegg', 12, i, 0, 3);
        b.k('murkrone', 12, i, 6, 3);
    }
    b.flate('steingulv', gang, 6);
    b.k('steintrapp', 1, 8, 0, 0);
    // Fire tårn i hjørnene.
    taarn.forEach((c, n) => {
        const spir = n < 2;
        b.flate('steingulv', c, 6);
        b.rundt(c, 0, (_, i, j) => (i > 0 && i < 11 && j > 0 && j < 11 ? null : 'steinvegg'));
        b.rundt(c, 6, (s, i, j) => {
            // Åpent inn mot gangen på muren.
            const inn = (s === 1 && i === 10) || (s === 3 && i === 1),
                ned = (s === 0 && j === 10) || (s === 2 && j === 1);
            if (inn && (j === 0 || j === 11)) return 'steindor';
            if (ned && (i === 0 || i === 11)) return 'steindor';
            return (i + j) % 2 ? 'steinvindu' : 'steinvegg';
        });
        b.flate('steingulv', c, 12);
        if (spir) {
            b.rundt(c, 12, () => 'steinvindu');
            b.k('spir', c[0][0], c[0][1], 18);
        } else b.rundt(c, 12, () => 'murkrone');
    });
    // Hovedtårnet: stein nederst, tre og rødt tak øverst.
    const hoved = rute(4, 2, 4, 4);
    b.flate('steingulv', hoved, 0);
    for (const [e, h] of [0, 6, 12].entries()) {
        const hull: Celle = e % 2 ? [7, 2] : [4, 2];
        b.rundt(hoved, h, (s, i, j) =>
            h === 0 && s === 2 && port(i)
                ? 'steindor'
                : h === 12
                  ? (i + j) % 2
                      ? 'vindu'
                      : 'vegg'
                  : h && (i + j + s) % 2
                    ? 'steinvindu'
                    : 'steinvegg'
        );
        if (h < 12) {
            b.k('steintrapp', hull[0], hull[1], h, e % 2 ? 1 : 3);
            b.flate(h ? 'gulv' : 'steingulv', hoved, h + 6, [hull]);
        }
    }
    b.flate('tak', hoved, 18);
    b.inne('bord', 6, 4.6);
    b.inne('stol', 5.4, 4.6, Math.PI / 2);
    b.inne('stol', 6.6, 4.6, -Math.PI / 2);
    b.inne('teppe', 6, 4.6);
    b.inne('peis', 7.62, 4.4, -Math.PI / 2);
    b.inne('hylle', 4.35, 5, Math.PI / 2);
    // Riddersalen i andre etasje.
    b.inne('teppe', 6, 4.5, 0, 6);
    b.inne('bord', 6, 4.5, 0, 6);
    b.inne('stol', 5.35, 4.3, Math.PI / 2, 6);
    b.inne('stol', 6.65, 4.7, -Math.PI / 2, 6);
    b.inne('stol', 6, 5.1, Math.PI, 6);
    b.inne('peis', 7.62, 4.6, -Math.PI / 2, 6);
    b.inne('hylle', 4.35, 4.6, Math.PI / 2, 6);
    b.inne('banner', 5, 5.88, Math.PI, 6);
    b.inne('banner', 7, 5.88, Math.PI, 6);
    b.inne('seng', 5, 5.2, Math.PI, 12);
    b.inne('kiste', 7, 5.5, Math.PI, 12);
    b.inne('teppe', 6, 4.2, 0, 12);
    // Borggården.
    b.ute('ovn', 9.6, 7.6, -Math.PI / 2);
    b.ute('smie', 9.4, 9.2, -Math.PI / 2);
    b.ute('arbeidsbenk', 2.6, 7.4, Math.PI / 2);
    b.ute('gryte', 2.6, 9.3, Math.PI / 2);
    b.ute('lykt', 4.6, 10.4);
    b.ute('lykt', 7.4, 10.4);
    b.ute('lykt', 4.4, 6.7);
    b.ute('lykt', 7.6, 6.7);
    b.ute('blomster', 3.4, 5, Math.PI / 2);
    b.ute('blomster', 8.6, 5, -Math.PI / 2);
    return ferdig(x, z, 'Ravneborg', 'Ragna Murer og folkene hennes', b, 1480);
};
let alle: Nabo[] | null = null;
export const naboene = (): Nabo[] => (alle ??= [stua(), borgen()]);
