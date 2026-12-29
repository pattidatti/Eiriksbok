// Velger tomter og plasser for de store byggverkene i storbyene til Kjøpmannen, ut fra oppskriftene i
// src/games/nettverk/verden/storbyer.ts og vannet og gatene i byPlan.ts. Skriver src/games/nettverk/kart/storbyer.json.
//   npx tsx scripts/nettverk-storbyer.mts            alle byene
//   npx tsx scripts/nettverk-storbyer.mts bergen     bare én (de andre blir stående)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { BYPLAN, type P } from '../src/games/nettverk/byPlan';
import { DELTEGN, OPPSKRIFTER } from '../src/games/nettverk/verden/storbyer';

const UT = new URL('../src/games/nettverk/kart/storbyer.json', import.meta.url);
/** Fra enhetene i byPlan.ts til storbyens egne. */
const K = 1.42;
type Boks = [number, number, number, number];
/** Plassen hvert byggverk tar rundt punktet sitt, i storbyens enheter. */
const VERKBOKS: Record<string, Boks> = {
    raadhus: [-92, -70, 92, 16],
    kran: [-30, -44, 30, 10],
    hospital: [-70, -58, 70, 16],
    kirke: [-92, -84, 96, 16],
};
const TOMT: Boks = [-60, -48, 60, 48];

const inni = (p: P[], [x, y]: P) => {
    let i = false;
    for (let a = 0, b = p.length - 1; a < p.length; b = a++)
        if (p[a][1] > y !== p[b][1] > y)
            if (x < ((p[b][0] - p[a][0]) * (y - p[a][1])) / (p[b][1] - p[a][1]) + p[a][0]) i = !i;
    return i;
};
const tilStrek = (p: P[], [x, y]: P) => {
    let n = Infinity;
    for (let i = 1; i < p.length; i++) {
        const [[ax, ay], [bx, by]] = [p[i - 1], p[i]];
        const l = (bx - ax) ** 2 + (by - ay) ** 2;
        const t = l
            ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l))
            : 0;
        n = Math.min(n, Math.hypot(ax + (bx - ax) * t - x, ay + (by - ay) * t - y));
    }
    return n;
};
const krysser = (a: P, A: Boks, b: P, B: Boks, luft: number) =>
    a[0] + A[0] < b[0] + B[2] + luft &&
    a[0] + A[2] > b[0] + B[0] - luft &&
    a[1] + A[1] < b[1] + B[3] + luft &&
    a[1] + A[3] > b[1] + B[1] - luft;

const ut: Record<string, unknown> = existsSync(UT) ? JSON.parse(readFileSync(UT, 'utf8')) : {};
const bare = process.argv.slice(2);
let feil = 0;
for (const [id, o] of Object.entries(OPPSKRIFTER)) {
    if (bare.length && !bare.includes(id)) continue;
    const plan = BYPLAN[id];
    const s = (p: P): P => [p[0] * K, p[1] * K];
    const by = o.by.map((f) => f.map(s));
    const gater = [...plan.gater.map((g) => g.p), ...o.gater].map((g) => g.map(s));
    const elver = (plan.elver ?? []).map((e) => ({ p: e.p.map(s), b: e.b * K }));
    const sjo = (plan.sjo ?? []).map((f) => f.map(s));
    const land = (plan.land ?? []).map((f) => f.map(s));
    const mur = (o.mur ?? (o.verk.mur ? plan.mur : undefined))?.map(s);
    const torg = s(o.torg ?? plan.torg);
    const merke = s(o.merke ?? plan.merke);
    /** Hvor langt det er til vann. Negativt ute i vannet. */
    const vann = (p: P) => {
        let n = Infinity;
        for (const e of elver) n = Math.min(n, tilStrek(e.p, p) - e.b / 2);
        const paaLand = land.some((f) => inni(f, p));
        for (const f of sjo) {
            const d = tilStrek([...f, f[0]], p);
            n = Math.min(n, inni(f, p) && !paaLand ? -d : land.length ? Infinity : d);
        }
        for (const f of land) {
            const d = tilStrek([...f, f[0]], p);
            if (inni(f, p)) n = Math.min(n, d);
        }
        return n;
    };
    const iBy = (p: P) => by.some((f) => inni(f, p));
    const satt: { p: P; b: Boks; luft: number }[] = [
        { p: torg, b: [-108, -50, 108, 42], luft: 4 },
        ...(o.merkeErKirke ? [] : [{ p: merke, b: [-56, -84, 56, 16] as Boks, luft: 6 }]),
        ...plan.kaier.map((k) => ({
            p: s([k.x, k.y]),
            b: (k.b > k.h ? [0, -6, k.b * K, 34] : [-6, 0, 34, k.h * K]) as Boks,
            luft: 2,
        })),
    ];
    // Alt som er fast, regnes ut én gang for hver rute på 8 enheter
    const [X0, Y0, NX, NY] = [-40, -80, 290, 190];
    const celler = new Int8Array(NX * NY);
    const tilGate = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++)
        for (let i = 0; i < NX; i++) {
            const q: P = [X0 + i * 8, Y0 + j * 8];
            const stengt = vann(q) < 9 || (mur && tilStrek(mur, q) < 17);
            celler[j * NX + i] = stengt ? 0 : iBy(q) ? 1 : 2;
            tilGate[j * NX + i] = Math.min(...gater.map((g) => tilStrek(g, q)));
        }
    const ledig = (p: P, b: Boks, ute: boolean, gate = 13) => {
        for (const q of satt) if (krysser(p, b, q.p, q.b, q.luft)) return false;
        const rute = (n: number, fra: number) => Math.round((n - fra) / 8);
        for (let j = rute(p[1] + b[1], Y0); j <= rute(p[1] + b[3], Y0); j++)
            for (let i = rute(p[0] + b[0], X0); i <= rute(p[0] + b[2], X0); i++) {
                if (i < 0 || j < 0 || i >= NX || j >= NY) return false;
                const o = j * NX + i;
                if (celler[o] !== (ute ? 2 : 1) || tilGate[o] < gate) return false;
            }
        return true;
    };
    const [vx0, vy0, vx1, vy1] = [150, 40, 1450, 870].map((n) => n * K);
    const ruter: P[] = [];
    for (let y = vy0; y <= vy1; y += 8) for (let x = vx0; x <= vx1; x += 8) ruter.push([x, y]);
    const naermest = (maal: P, b: Boks, ute: boolean) =>
        ruter
            .map((p) => ({ p, d: Math.hypot(p[0] - maal[0], (p[1] - maal[1]) * 1.2) }))
            .sort((a, c) => a.d - c.d)
            .find(({ p }) => ledig(p, b, ute))?.p;

    // De store byggverkene først, for de trenger mest plass
    const verk: Record<string, P> = {};
    const midt: P = [
        by[0].reduce((n, p) => n + p[0], 0) / by[0].length,
        by[0].reduce((n, p) => n + p[1], 0) / by[0].length,
    ];
    const kai = plan.kaier[0];
    for (const slag of ['raadhus', 'kirke', 'hospital', 'kran', 'mur'] as const) {
        const v = o.verk[slag];
        if (!v) continue;
        let p: P | undefined;
        if (slag === 'mur') {
            // Porten står der gata går gjennom muren, så nær det ønskede stedet som mulig
            const maal = s(o.port!);
            let naer = 190;
            for (let i = 1; i < mur!.length; i++)
                for (let u = 0; u < 1; u += 0.01) {
                    const [a, b] = [mur![i - 1], mur![i]];
                    const q: P = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
                    const d = Math.hypot(q[0] - maal[0], q[1] - maal[1]);
                    if (d < naer && gater.some((g) => tilStrek(g, q) < 4)) [naer, p] = [d, q];
                }
            if (!p) console.log(`  ${id}: ingen gate går gjennom porten`);
            p ??= maal;
        } else if (slag === 'kran')
            p =
                kai.b > kai.h
                    ? [
                          // Midt mellom to skip, så bommen kan svinge
                          [0.3, 0.4, 0.5, 0.6, 0.7, 0.8]
                              .map((u) => (kai.x + kai.b * u) * K)
                              .map((x) => ({
                                  x,
                                  d: Math.min(...plan.skip.map((q) => Math.abs(q[0] * K - x))),
                              }))
                              .sort((a, b) => b.d - a.d)[0].x,
                          kai.y * K + 12,
                      ]
                    : [kai.x * K + 14, (kai.y + kai.h * 0.3) * K];
        else {
            const maal: P = v.ved
                ? s(v.ved)
                : slag === 'raadhus'
                  ? [torg[0], torg[1] - 60]
                  : slag === 'kirke'
                    ? [torg[0] + (midt[0] > torg[0] ? 240 : -240), torg[1] - 20]
                    : [midt[0] + (midt[0] > torg[0] ? 330 : -330), midt[1] + 120];
            p = naermest(maal, VERKBOKS[slag], !!v.ved && !iBy(s(v.ved)));
        }
        if (!p) {
            console.log(`  ${id}: ingen plass til ${slag}`);
            feil++;
            continue;
        }
        verk[slag] = p;
        satt.push({ p, b: VERKBOKS[slag] ?? [-46, -100, 46, 16], luft: slag === 'mur' ? 0 : 5 });
    }

    // Tomtene: hver bydel har sitt sted å samle seg rundt, og de legger seg gjerne vegg i vegg
    /** Hvor langt det er å bære vann, eller fisk opp fra båten. */
    const tilVann = (p: P) =>
        Math.min(
            vann([p[0], p[1] + 30]),
            vann([p[0], p[1] - 30]),
            vann([p[0] + 40, p[1]]),
            vann([p[0] - 40, p[1]]),
            ...plan.kaier.map((k) => {
                const [x, y] = [
                    Math.max(k.x * K, Math.min((k.x + k.b) * K, p[0])),
                    Math.max(k.y * K, Math.min((k.y + k.h) * K, p[1])),
                ];
                return Math.hypot(x - p[0], y - p[1]) - 40;
            })
        );
    const tomter: [number, number, string, 0 | 1][] = [];
    const uteVed = o.ute?.map(s);
    const kirke = verk.kirke ?? midt;
    for (const tegn of o.tomter.replace(/ /g, '')) {
        const del = DELTEGN[tegn];
        const ute = del === 'markene' && !uteVed;
        const alt = ruter.filter(
            (p) =>
                ledig(p, TOMT, ute, 11) || (uteVed && del === 'markene' && ledig(p, TOMT, true, 11))
        );
        const verdi = (p: P) => {
            const v = tilVann(p);
            const dit = (q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
            const gate = Math.min(...gater.map((g) => tilStrek(g, [p[0], p[1] + 30])));
            const andre = tomter.map((t) => dit([t[0], t[1]]));
            const nabo = Math.min(...andre, 999);
            let n = -Math.max(0, gate - 40) * 2;
            // Litt tett er bra, men ikke fire på rad
            n += nabo < 172 ? 26 : nabo < 260 ? 6 : 0;
            n -= andre.filter((d) => d < 260).length * 22;
            if (del === 'markene') {
                if (uteVed) return n - Math.min(...uteVed.map(dit)) * 3;
                const kant = Math.min(...by.map((f) => tilStrek([...f, f[0]], p)));
                // Synlig fra byen, spredt utover, og ved en vei
                n -= Math.abs(kant - 105) * 0.9 + Math.max(0, gate - 110) * 1.5;
                n -= tomter.filter((t, i) => t[2] === 'markene' && andre[i] < 420).length * 60;
                n -= Math.abs(p[0] - midt[0]) * 0.12 + Math.abs(p[1] - midt[1]) * 0.2;
                return n;
            }
            if (del === 'havna') return n - Math.max(0, v - 30) * 3 - dit(midt) * 0.05;
            if (del === 'torget') return n - dit(torg) * 0.8;
            if (del === 'kirken') return n - dit(kirke) * 0.8;
            return n - Math.abs(dit(torg) - 330) * 0.35 - (v < 90 ? 40 : 0);
        };
        const best = alt.map((p) => ({ p, v: verdi(p) })).sort((a, b) => b.v - a.v)[0];
        if (!best) {
            console.log(`  ${id}: ingen plass til ${del}`);
            feil++;
            continue;
        }
        const { p } = best;
        satt.push({ p, b: TOMT, luft: 3 });
        const vaat = del === 'havna' || tilVann(p) < 95;
        tomter.push([Math.round(p[0]), Math.round(p[1]), del, vaat && del !== 'markene' ? 1 : 0]);
    }
    if (tomter.length !== o.aapner[3]) {
        console.log(`  ${id}: ${tomter.length} tomter, men ${o.aapner[3]} skal åpne`);
        feil++;
    }
    const naboer = tomter.filter((a, i) =>
        tomter.some((b, j) => i !== j && Math.hypot(a[0] - b[0], a[1] - b[1]) < 178)
    ).length;
    console.log(
        `${id.padEnd(11)} ${tomter.length} tomter, ${naboer} med nabo, ${tomter.filter((t) => t[3]).length} ved vann, byggverk: ${Object.keys(verk).join(' ')}`
    );
    ut[id] = {
        tomter,
        verk: Object.fromEntries(Object.entries(verk).map(([k, p]) => [k, p.map(Math.round)])),
    };
}
writeFileSync(
    UT,
    JSON.stringify(ut, null, 1)
        .replace(/\n\s+(-?\d+|"\w+"),?(?=\n)/g, (m) => m.replace(/\n\s+/, ' '))
        .replace(/\[ /g, '[')
        .replace(/\n\s+\]/g, ']') + '\n'
);
console.log(feil ? `RØDT: ${feil} feil` : 'GRØNT');
process.exitCode = feil ? 1 : 0;
