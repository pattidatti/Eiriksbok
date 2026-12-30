// Grunnplanen til de fire borgene som ikke er runde: et skip, ei ishule, en firkantet steinborg og et tårn du går
// rundt og rundt oppover. Alt er målt i meter fra midten av borgen, der +z er ut mot den som kommer.
// Høyden på gulvet er én verdi for hvert punkt, så veien kan aldri gå under seg selv. Tjeneren bruker det samme.

import { jevn, klem } from './tall';

export type P2 = [x: number, z: number];
/** En vegg. De lave stenger veien, men ikke blikket. */
export type Linje = { a: P2; b: P2; lav?: boolean };
export type Plan = {
    /** Så langt fra midten rekker borgen. */
    r: number;
    vegger: Linje[];
    /** Avstanden til massiv is, for hula. Mindre enn null er inne i isen. */
    masse?: (x: number, z: number) => number;
    /** Punkter på veien: porter, hjørner og svinger. */
    noder: P2[];
    /** Hvilken del av borgen punktet hører til, eller -1 utenfor. */
    del: (x: number, z: number) => number;
    /** Høyden på gulvet over bakken. */
    loft: (x: number, z: number) => number;
    /** Salen til sjefen. `dor` er retningen fra midten og bort til døra. */
    hall: { x: number; z: number; r: number; dor: number };
    /** Portene, den ytterste først. `v` er retningen ut, og `del` den delen du kommer inn i. */
    porter: { x: number; z: number; v: number; del: number }[];
};
const linje = (l: P2[], lav?: boolean): Linje[] =>
        l.slice(1).map((b, i) => ({ a: l[i], b, ...(lav && { lav }) })),
    mot = (x: number, z: number) => Math.atan2(x, z);

/* ---------- Vrakborgen: ett skip på hundre meter, knekt i to ---------- */
/** Halve bredden på skroget, fra baugen (+52) til akterspeilet (-50). Bruddet er mellom 26 og 14. */
const SKROG: P2[] = [
    [52, 0.4],
    [48, 4],
    [42, 7.2],
    [35, 9.8],
    [26, 11.6],
    [14, 13.6],
    [0, 14.8],
    [-18, 15.4],
    [-34, 15.6],
    [-44, 14.8],
    [-50, 13.4],
];
export const skrogbredde = (z: number) => {
    for (let i = 1; i < SKROG.length; i++) {
        const [a, wa] = SKROG[i - 1],
            [b, wb] = SKROG[i];
        if (z >= b) return wa + (wb - wa) * klem((a - z) / (a - b), 0, 1);
    }
    return 13.4;
};
const kant = (s: number, fra: number, til: number): P2[] =>
    SKROG.filter(([z]) => z <= fra && z >= til).map(([z, w]) => [s * w, z]);
const KYST: Plan = {
    r: 54,
    vegger: [
        // Baugen har et hull i styrbord side. Der kommer du inn.
        ...linje(kant(-1, 52, -50)),
        ...linje([[-0.4, 52], ...kant(1, 52, 42)]),
        ...linje(kant(1, 35, -50)),
        ...linje([
            [-13.4, -50],
            [13.4, -50],
        ]),
        // Bruddet: planker på tvers, med et hull på babord side.
        ...linje([
            [-13.6, 14],
            [-9, 14],
        ]),
        ...linje([
            [-3, 14],
            [13.6, 14],
        ]),
        // Lasten står i to rekker, så du må på kryss og tvers gjennom rommet.
        ...linje([
            [-14.5, 4],
            [4.5, 4],
        ]),
        ...linje([
            [15, -7],
            [-5, -7],
        ]),
        // Skottet foran kahytta.
        ...linje([
            [-15.4, -18],
            [5, -18],
        ]),
        ...linje([
            [11, -18],
            [15.4, -18],
        ]),
    ],
    noder: [
        [13, 40.3],
        [8.5, 38.5],
        [3, 36],
        [0, 26],
        [-6, 18],
        [-6, 14],
        [-6, 9.5],
        [8, 9],
        [9.5, 4],
        [9, -1.5],
        [-8, -1.5],
        [-10, -7],
        [-9, -12.5],
        [8, -12.5],
        [8, -18],
        [7, -23],
        [0, -34],
    ],
    del: (x, z) =>
        Math.abs(x) > skrogbredde(z) || z > 52 || z < -50 ? -1 : z > 14 ? 0 : z > -18 ? 1 : 2,
    // Kahytta ligger høyere enn lasterommet.
    loft: (x, z) =>
        z < -15 && z >= -50 && Math.abs(x) < skrogbredde(z) ? 1.8 * jevn(-z, 15, 21) : 0,
    hall: { x: 0, z: -34, r: 15, dor: mot(8, 16) },
    porter: [
        { x: 8.5, z: 38.5, v: mot(7, 2.6), del: 0 },
        { x: -6, z: 14, v: 0, del: 1 },
        { x: 8, z: -18, v: 0, del: 2 },
    ],
};

/* ---------- Frostgapet: ei hule inne i en isbre ---------- */
/** Rom og ganger: fra, til og halve bredden. Isen ligger i et lag på ni meter rundt dem. */
export const HULEROM: { a: P2; b: P2; r: number; tak: number }[] = [
    { a: [-4, 27], b: [14, 23], r: 11, tak: 9.5 },
    { a: [-24, 6], b: [-26, -10], r: 11.5, tak: 10.5 },
    { a: [11, -19], b: [11, -19], r: 16.5, tak: 17 },
    { a: [-4, 27], b: [-24, 6], r: 4.2, tak: 6 },
    { a: [-26, -14], b: [11, -19], r: 4.2, tak: 6.5 },
];
/** Munningen går fra det første rommet og ut i dagen. */
const MUNNING = { a: [8, 25] as P2, b: [8, 52] as P2, r: 4.4, tak: 7 };
export const TYKK = 9;
export const tilLinje = (x: number, z: number, [ax, az]: P2, [bx, bz]: P2) => {
    const dx = bx - ax,
        dz = bz - az,
        l = dx * dx + dz * dz,
        t = l ? klem(((x - ax) * dx + (z - az) * dz) / l, 0, 1) : 0;
    return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
/** Minste avstand inn til et åpent rom. Mindre enn null er inne i hula. */
export const tilHula = (x: number, z: number, munning = true) => {
    let d = munning ? tilLinje(x, z, MUNNING.a, MUNNING.b) - MUNNING.r : 1e9;
    for (const q of HULEROM) d = Math.min(d, tilLinje(x, z, q.a, q.b) - q.r);
    return d;
};
const nes = (x: number, z: number) =>
    TYKK + 1.9 * Math.sin(x * 0.23 + Math.sin(z * 0.19) * 1.7) * Math.cos(z * 0.27 - 0.6);
/** Ytterkanten av breen, med nes og kløfter. Mindre enn null er inne i isen eller hula. */
export const tilBre = (x: number, z: number) => tilHula(x, z, false) - nes(x, z);
/** Avstanden til selve isen. Mindre enn null er inne i den. */
const tilIsen = (x: number, z: number) => {
    const rom = tilHula(x, z, false),
        hule = Math.min(rom, tilLinje(x, z, MUNNING.a, MUNNING.b) - MUNNING.r);
    return Math.max(rom - nes(x, z), -hule);
};
/** Høyden på taket inne i hula. Det møter gulvet som en bue langs veggen. */
export const isTak = (x: number, z: number) => {
    let h = 0;
    for (const q of [...HULEROM, MUNNING]) {
        const u = tilLinje(x, z, q.a, q.b) / q.r;
        if (u < 1) h = Math.max(h, q.tak * Math.pow(1 - u * u, 0.42));
    }
    return h;
};
const FJELL: Plan = {
    r: 52,
    vegger: [],
    masse: tilIsen,
    noder: [
        [8, 57],
        [8, 50],
        [8, 42],
        [8, 32],
        [-4, 27],
        [-14, 16.5],
        [-24, 6],
        [-26, -13],
        [-12, -15.9],
        [-5, -16.8],
        [11, -19],
    ],
    del: (x, z) =>
        Math.hypot(x - 11, z + 19) < 18
            ? 2
            : tilBre(x, z) > 0
              ? -1
              : x < -13 && z < 18
                ? 1
                : z > 8
                  ? 0
                  : 1,
    loft: () => 0,
    hall: { x: 11, z: -19, r: 16, dor: mot(-16, 2.2) },
    porter: [
        { x: 8, z: 43, v: 0, del: 0 },
        { x: -14, z: 16.5, v: mot(10, 10.5), del: 1 },
        { x: -4.7, z: -16.9, v: mot(-16, 2.2), del: 2 },
    ],
};

/* ---------- Slaggverket: en firkantet steinborg med vollgrav av lava ---------- */
/** Kjernetårnet står oppå en terrasse i det ene hjørnet. */
export const KJERNE = { x: 18.5, z: -18.5, halv: 15, h: 3.2 },
    LAVA = { fra: 6, til: 12, bru: 22, halv: 3.2 },
    RAMPE = { x0: -11, x1: 3.5, z: -22, halv: 3.2 },
    BORG = 34;
/** Står punktet i lavaen? */
export const iLava = (x: number, z: number) =>
    z > LAVA.fra + 0.4 &&
    z < LAVA.til - 0.4 &&
    Math.abs(x) < BORG &&
    Math.abs(x - LAVA.bru) > LAVA.halv;
const ILD: Plan = {
    r: 49,
    vegger: [
        ...linje([
            [-3, 34],
            [-34, 34],
            [-34, -34],
            [34, -34],
            [34, 34],
            [3, 34],
        ]),
        // Lavaen renner tvers gjennom borgen. Du kan se over, men bare gå over brua.
        ...linje(
            [
                [-34, 12],
                [18.8, 12],
                [18.8, 6],
                [-34, 6],
            ],
            true
        ),
        ...linje(
            [
                [34, 12],
                [25.2, 12],
                [25.2, 6],
                [34, 6],
            ],
            true
        ),
        // Kjernetårnet, med dør mot vest.
        ...linje([
            [3.5, -18.8],
            [3.5, -3.5],
            [34, -3.5],
        ]),
        ...linje([
            [3.5, -25.2],
            [3.5, -34],
        ]),
        ...linje(
            [
                [-11, -18.8],
                [3.5, -18.8],
            ],
            true
        ),
        ...linje(
            [
                [-11, -25.2],
                [3.5, -25.2],
            ],
            true
        ),
    ],
    noder: [
        [0, 39],
        [0, 34],
        [0, 28],
        [22, 16],
        [22, 9],
        [22, 1.5],
        [-1, 1.5],
        [-14, -10],
        [-14, -22],
        [3.5, -22],
        [9, -21.5],
        [18.5, -18.5],
    ],
    del: (x, z) =>
        Math.max(Math.abs(x), Math.abs(z)) > BORG ? -1 : z > 9 ? 0 : x > 3.5 && z < -3.5 ? 2 : 1,
    loft: (x, z) => {
        if (Math.max(Math.abs(x), Math.abs(z)) > BORG) return 0;
        if (x > RAMPE.x1 && z < -3.5) return KJERNE.h;
        if (x > RAMPE.x0 && x <= RAMPE.x1 && Math.abs(z - RAMPE.z) < RAMPE.halv)
            return (KJERNE.h * (x - RAMPE.x0)) / (RAMPE.x1 - RAMPE.x0);
        // Brua buer seg litt over lavaen.
        if (z > LAVA.fra && z < LAVA.til && Math.abs(x - LAVA.bru) < LAVA.halv)
            return 0.55 * Math.sin(((z - LAVA.fra) / (LAVA.til - LAVA.fra)) * Math.PI);
        return 0;
    },
    hall: { x: KJERNE.x, z: KJERNE.z, r: 15, dor: mot(-15, -3.5) },
    porter: [
        { x: 0, z: 34, v: 0, del: 0 },
        { x: 22, z: 9, v: 0, del: 1 },
        { x: 3.5, z: -22, v: -Math.PI / 2, del: 2 },
    ],
};

/* ---------- Spinnerborgen: et tårn der veien går to ganger rundt på utsiden ---------- */
/** Ytterkanten av hver runde, og toppen. `stig` er hvor høyt du kommer for hver runde. */
export const TAARN = { ute: 34.5, midt: 26.5, topp: 18, stig: 11, del: -0.35 };
const TAU = Math.PI * 2,
    rundt = (v: number) => ((v % TAU) + TAU) % TAU,
    pol = (v: number, d: number): P2 => [Math.sin(v) * d, Math.cos(v) * d];
/** Høyden på veien i retningen `v`, på den ytre (0) eller den indre (1) runden. */
export const taarnhoyde = (v: number, runde: number) => {
    const { stig, del } = TAARN;
    return runde
        ? stig + stig * klem((rundt(v - del) - 0.45) / (TAU - 0.45 - 0.42), 0, 1)
        : stig * klem((rundt(v) - 0.32) / (TAU - 0.32 - 0.38), 0, 1);
};
/** En sirkel av rette stykker, åpen fra `a` til `b`. */
const bue = (r: number, a: number, b: number) => {
    const n = Math.round((r * (TAU - (b - a))) / 5.2);
    return linje(
        Array.from({ length: n + 1 }, (_, i) => pol(b + ((TAU - (b - a)) * i) / n, r + 0.05))
    );
};
const { ute: UTE, midt: MIDT, topp: TOPP, del: DEL } = TAARN;
/** Åpningene: inn nederst, opp til neste runde, og opp på toppen. */
export const TAARNPORT = {
    ute: [0.04, 0.23],
    midt: [-0.31, -0.06],
    topp: [DEL - 0.36, DEL - 0.03],
};
const TAAKE: Plan = {
    r: 36,
    vegger: [
        ...bue(UTE, TAARNPORT.ute[0], TAARNPORT.ute[1]),
        ...bue(MIDT, TAARNPORT.midt[0], TAARNPORT.midt[1]),
        ...bue(TOPP, TAARNPORT.topp[0], TAARNPORT.topp[1]),
        ...linje([pol(0, MIDT), pol(0, UTE)]),
        ...linje([pol(DEL, TOPP), pol(DEL, MIDT)]),
    ],
    noder: [
        pol(0.135, 39),
        pol(0.135, UTE),
        ...Array.from({ length: 13 }, (_, i) => pol(0.2 + i * 0.488, 30.6)),
        pol(-0.18, 30.6),
        pol(-0.18, MIDT),
        ...Array.from({ length: 13 }, (_, i) => pol(-0.18 + i * 0.468, 22.4)),
        pol(DEL - 0.2, 22.4),
        pol(DEL - 0.2, TOPP),
        pol(DEL - 0.2, 14),
        [0, 0],
    ],
    del: (x, z) => {
        const d = Math.hypot(x, z);
        return d < TOPP ? 2 : d < MIDT ? 1 : d < UTE ? 0 : -1;
    },
    loft: (x, z) => {
        const d = Math.hypot(x, z);
        return d < TOPP
            ? TAARN.stig * 2
            : d < UTE
              ? taarnhoyde(Math.atan2(x, z), d < MIDT ? 1 : 0)
              : 0;
    },
    hall: { x: 0, z: 0, r: 17, dor: DEL - 0.2 },
    porter: [
        { x: pol(0.135, UTE)[0], z: pol(0.135, UTE)[1], v: 0.135, del: 0 },
        { x: pol(-0.18, MIDT)[0], z: pol(-0.18, MIDT)[1], v: -0.18, del: 1 },
        { x: pol(DEL - 0.2, TOPP)[0], z: pol(DEL - 0.2, TOPP)[1], v: DEL - 0.2, del: 2 },
    ],
};

/* ---------- plassen i verden ---------- */
export type Borgplass = { id: string; x: number; z: number; vend: number; plan: Plan };
export const BORGPLASSER: Borgplass[] = [
    { id: 'kyst', x: 1780, z: 2470, vend: 3.6, plan: KYST },
    { id: 'fjell', x: -2090, z: -1070, vend: 3.5, plan: FJELL },
    { id: 'ild', x: 3520, z: 1090, vend: 4.4, plan: ILD },
    { id: 'taake', x: 5560, z: 2740, vend: 5, plan: TAAKE },
];
/** Fra kartet til planen, og tilbake. */
export const tilPlan = (b: Borgplass, x: number, z: number): P2 => {
    const s = Math.sin(b.vend),
        c = Math.cos(b.vend),
        dx = x - b.x,
        dz = z - b.z;
    return [dx * c - dz * s, dx * s + dz * c];
};
export const fraPlan = (b: Borgplass, x: number, z: number) => {
    const s = Math.sin(b.vend),
        c = Math.cos(b.vend);
    return { x: b.x + x * c + z * s, z: b.z - x * s + z * c };
};
/** Borgen du er i eller nær, med `d` meter å gå på. */
export const borgVed = (x: number, z: number, d = 0) => {
    for (const b of BORGPLASSER) {
        const r = b.plan.r + d;
        if (Math.abs(x - b.x) < r && Math.abs(z - b.z) < r && Math.hypot(x - b.x, z - b.z) < r)
            return b;
    }
    return null;
};
/** Så mye høyere enn bakken gulvet er her. Null overalt utenom i borgene. */
export const borgloft = (x: number, z: number) => {
    const b = borgVed(x, z);
    return b ? b.plan.loft(...tilPlan(b, x, z)) : 0;
};
/** Rundt en borg er landet jevnet ut. Så langt ut går skråningen tilbake til det det var. */
export const SKRAANING = 42;

/* ---------- vegger og veier ---------- */
const side = (p: P2, q: P2, r: P2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
const kryss = (a: P2, b: P2, c: P2, d: P2) =>
    side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
/** Går linja gjennom en vegg? Med `blikk` teller ikke de lave. */
export const planSperret = (p: Plan, a: P2, b: P2, blikk = false) => {
    const x0 = Math.min(a[0], b[0]),
        x1 = Math.max(a[0], b[0]),
        z0 = Math.min(a[1], b[1]),
        z1 = Math.max(a[1], b[1]);
    for (const v of p.vegger) {
        const { a: c, b: d } = v;
        // De fleste veggene er langt unna, og de skal koste minst mulig.
        if ((c[0] < x0 && d[0] < x0) || (c[0] > x1 && d[0] > x1)) continue;
        if ((c[1] < z0 && d[1] < z0) || (c[1] > z1 && d[1] > z1)) continue;
        if (!(blikk && v.lav) && kryss(a, b, c, d)) return true;
    }
    if (!p.masse) return false;
    // Hopper så langt fram som det er trygt, til neste is.
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0; t < l;) {
        const d = p.masse(a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l);
        if (d < -0.05) return true;
        // Kanten på breen er taggete, så avstanden er ikke helt til å stole på.
        t += Math.max(0.35, d * 0.5);
    }
    return false;
};
const HALVVEGG = 0.45;
/** Skyver punktet ut av vegger og is. */
export const planUt = (p: Plan, q: P2, rad: number): P2 => {
    let [x, z] = q;
    const luft = HALVVEGG + rad;
    for (const { a, b } of p.vegger) {
        if (
            x < Math.min(a[0], b[0]) - luft ||
            x > Math.max(a[0], b[0]) + luft ||
            z < Math.min(a[1], b[1]) - luft ||
            z > Math.max(a[1], b[1]) + luft
        )
            continue;
        const dx = b[0] - a[0],
            dz = b[1] - a[1],
            t = klem(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1),
            nx = x - a[0] - dx * t,
            nz = z - a[1] - dz * t,
            d = Math.hypot(nx, nz);
        if (d >= luft || d < 1e-4) continue;
        x = a[0] + dx * t + (nx / d) * luft;
        z = a[1] + dz * t + (nz / d) * luft;
    }
    if (p.masse) {
        const m = p.masse,
            d = m(x, z);
        if (d < rad) {
            const gx = m(x + 0.1, z) - m(x - 0.1, z),
                gz = m(x, z + 0.1) - m(x, z - 0.1),
                l = Math.hypot(gx, gz);
            if (l > 1e-4) {
                x += (gx / l) * (rad - d);
                z += (gz / l) * (rad - d);
            }
        }
    }
    return [x, z];
};
/** Er det for trangt til at en kropp kommer fram i en rett linje? */
const trangt = (p: Plan, a: P2, b: P2) => {
    if (planSperret(p, a, b)) return true;
    const dx = b[0] - a[0],
        dz = b[1] - a[1],
        l = Math.hypot(dx, dz);
    if (l < 1.5) return false;
    const x = (-dz / l) * 1.35,
        z = (dx / l) * 1.35;
    // Den som står helt inntil en vegg, skal ikke bli stående av den grunn.
    const t = 0.8 / l,
        fra: P2 = [a[0] + dx * t, a[1] + dz * t];
    return [-1, 1].some((s) =>
        planSperret(p, [fra[0] + x * s, fra[1] + z * s], [b[0] + x * s, b[1] + z * s])
    );
};
/** Så mange meter omvei er en trang vei verdt. */
const TRANGT = 14;
type Nett = { p: P2[]; d: number[][] };
const NETT = new WeakMap<Plan, Nett>();
/** Alle punktene på veien, også åtte utenfor, og den korteste veien mellom hvert par. */
const nettet = (p: Plan): Nett => {
    let q = NETT.get(p);
    if (q) return q;
    const l: P2[] = [
            ...p.noder,
            ...Array.from({ length: 10 }, (_, i) => pol((i / 10) * TAU, p.r + 9)),
        ],
        d = l.map((a) =>
            l.map((b) =>
                a === b ? 0 : trangt(p, a, b) ? Infinity : Math.hypot(a[0] - b[0], a[1] - b[1])
            )
        );
    for (let k = 0; k < l.length; k++)
        for (let i = 0; i < l.length; i++)
            for (let j = 0; j < l.length; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    NETT.set(p, (q = { p: l, d }));
    return q;
};
/** Neste punkt på veien fra `a` til `b`. */
export const planVei = (p: Plan, a: P2, b: P2): P2 => {
    if (!trangt(p, a, b)) return b;
    const { p: l, d } = nettet(p),
        slutt: [number, number][] = [];
    l.forEach((q, i) => {
        if (!planSperret(p, q, b))
            slutt.push([i, Math.hypot(q[0] - b[0], q[1] - b[1]) + (trangt(p, q, b) ? TRANGT : 0)]);
    });
    // Den korteste veien. En trang vei koster litt ekstra, så de går klar av hjørnene uten å snu for det.
    let best = planSperret(p, a, b) ? Infinity : Math.hypot(a[0] - b[0], a[1] - b[1]) + TRANGT,
        ut = b;
    l.forEach((q, i) => {
        const naer = Math.hypot(q[0] - a[0], q[1] - a[1]);
        // Punktet du alt står på, er ikke noe å gå mot.
        if (naer < 0.8) return;
        let rest = Infinity;
        for (const [j, r] of slutt) rest = Math.min(rest, d[i][j] + r);
        const pris = naer + rest;
        if (pris >= best || planSperret(p, a, q)) return;
        const alt = pris + (trangt(p, a, q) ? TRANGT : 0);
        if (alt >= best) return;
        best = alt;
        ut = q;
    });
    return ut;
};
