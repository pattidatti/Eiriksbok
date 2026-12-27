// Lager kartene til nettverksspillet: kystlinje, byer og ferdige sjøveier mellom alle byene.
// Kjøres for hånd når et kapittel får nye byer: npx tsx scripts/nettverk-kart.mts
// Resultatet (src/games/nettverk/kart/*.json) sjekkes inn, så spillet slipper å regne på det.
import { readFileSync, writeFileSync } from 'fs';
import { geoConicConformal, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';

type P = [number, number];
interface Kapittel {
    id: string;
    ramme: [P, P]; // lengde/bredde, sørvest og nordøst
    byer: Record<string, { navn: string; pos: P; etikett?: P }>;
    /** Luft øverst, til boblene over den nordligste byen. */
    topp: number;
    /** Trange sund som kartet ellers ville lukket. */
    sund: P[][];
}

const W = 1600;
const H = 900;
const KANT = 500; // kartet går utenfor spillflata, så brede og høye skjermer også fylles
const C = 4;

const ORESUND: P[] = [
    [12.3, 56.6],
    [12.62, 56.05],
    [12.75, 55.8],
    [12.7, 55.4],
    [12.6, 55.0],
];

const KAPITLER: Kapittel[] = [
    {
        id: 'hansa',
        topp: 85,
        ramme: [
            [-2, 50.6],
            [31.5, 61.2],
        ],
        byer: {
            bergen: { navn: 'Bergen', pos: [5.32, 60.39], etikett: [0, -1] },
            danzig: { navn: 'Danzig', pos: [18.7, 54.38] },
            lubeck: { navn: 'Lübeck', pos: [10.8, 53.9] },
            brugge: { navn: 'Brugge', pos: [3.2, 51.25] },
            skanor: { navn: 'Skanør', pos: [13.6, 55.62] },
            london: { navn: 'London', pos: [0.2, 51.5] },
            reval: { navn: 'Reval', pos: [24.75, 59.4] },
            novgorod: { navn: 'Novgorod', pos: [30.6, 58.9] },
            // Litt vest for den ekte byen, ellers ligger den oppå Lübeck
            hamburg: { navn: 'Hamburg', pos: [8.7, 53.35] },
            // Punkter til havs der sjørøverne kan ligge. Vises ikke som byer.
            havGotland: { navn: 'Gotland', pos: [19.6, 56.9] },
            havBornholm: { navn: 'Bornholm', pos: [16.2, 55.35] },
            havNordsjoen: { navn: 'Nordsjøen', pos: [5.2, 55.4] },
            havSkagerrak: { navn: 'Skagerrak', pos: [8.6, 57.9] },
        },
        sund: [
            ORESUND,
            [
                [28.5, 59.9],
                [30.1, 59.9],
            ],
        ],
    },
    {
        id: 'pest',
        topp: 60,
        ramme: [
            [-13, 31],
            [38, 61.5],
        ],
        byer: {
            kaffa: { navn: 'Kaffa', pos: [35.4, 45.0] },
            konstantinopel: { navn: 'Konstantinopel', pos: [28.95, 41.02], etikett: [0, -1] },
            alexandria: { navn: 'Alexandria', pos: [29.9, 31.25], etikett: [0, -1] },
            messina: { navn: 'Messina', pos: [15.6, 38.15] },
            venezia: { navn: 'Venezia', pos: [12.4, 45.4], etikett: [0, -1] },
            genova: { navn: 'Genova', pos: [8.9, 44.4], etikett: [0, -1] },
            marseille: { navn: 'Marseille', pos: [5.3, 43.3], etikett: [0, -1] },
            barcelona: { navn: 'Barcelona', pos: [2.2, 41.4] },
            lisboa: { navn: 'Lisboa', pos: [-9.3, 38.7] },
            bordeaux: { navn: 'Bordeaux', pos: [-1.0, 45.2], etikett: [0, -1] },
            london: { navn: 'London', pos: [-1.0, 51.7], etikett: [0, -1] },
            brugge: { navn: 'Brugge', pos: [3.9, 51.1] },
            lubeck: { navn: 'Lübeck', pos: [10.8, 53.95] },
            danzig: { navn: 'Danzig', pos: [18.7, 54.4] },
            bergen: { navn: 'Bergen', pos: [5.32, 60.39], etikett: [0, -1] },
        },
        sund: [
            ORESUND,
            [
                [25.8, 39.8],
                [26.4, 40.2],
                [27.2, 40.6],
                [28.9, 40.95],
                [29.1, 41.3],
            ],
            [
                [15.6, 38.6],
                [15.6, 37.7],
            ],
            [
                [-7, 35.95],
                [-4, 35.95],
            ],
            [
                [36.4, 44.9],
                [35.4, 44.7],
            ],
        ],
    },
];

const verden = JSON.parse(readFileSync('public/data/world/countries-50m.json', 'utf8'));
// Slått sammen til bare land: dagens grenser hører ikke hjemme i middelalderen
const land = topojson.merge(verden, verden.objects.countries.geometries) as never;

for (const k of KAPITLER) {
    const [[x0, y0], [x1, y1]] = k.ramme;
    const punkter: P[] = [];
    for (let i = 0; i <= 10; i++) {
        const x = x0 + ((x1 - x0) * i) / 10;
        punkter.push([x, y0], [x, y1]);
    }
    const proj = geoConicConformal()
        .parallels([y0 + (y1 - y0) * 0.2, y0 + (y1 - y0) * 0.8])
        .rotate([-(x0 + x1) / 2, 0])
        .fitExtent(
            [
                [50, k.topp],
                [W - 50, H - 90],
            ],
            { type: 'MultiPoint', coordinates: punkter }
        )
        .clipExtent([
            [-KANT, -KANT],
            [W + KANT, H + KANT],
        ]);

    // Kystlinja som ringer
    const ringer: P[][] = [];
    let ring: P[] = [];
    geoPath(proj, {
        moveTo: (x: number, y: number) => void (ring = [[x, y]]),
        lineTo: (x: number, y: number) => void ring.push([x, y]),
        closePath: () => void ringer.push(ring),
        arc: () => {},
        beginPath: () => {},
    } as never)(land);
    const areal = (r: P[]) =>
        Math.abs(
            r.reduce((s, p, i) => {
                const q = r[(i + 1) % r.length];
                return s + p[0] * q[1] - q[0] * p[1];
            }, 0) / 2
        );
    const store = ringer.filter((r) => areal(r) > 25);
    const sti = store
        .map((r) => {
            let ut = '';
            let sist: P | null = null;
            for (const p of r) {
                if (sist && Math.hypot(p[0] - sist[0], p[1] - sist[1]) < 1.6) continue;
                ut +=
                    (sist ? 'L' : 'M') +
                    Math.round(p[0] * 10) / 10 +
                    ',' +
                    Math.round(p[1] * 10) / 10;
                sist = p;
            }
            return ut + 'Z';
        })
        .join('');

    // Rutenett over sjøen
    const M = 200;
    const nx = (W + 2 * M) / C;
    const ny = (H + 2 * M) / C;
    const erLand = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) {
        const y = j * C - M + C / 2;
        const kryss: number[] = [];
        for (const r of store)
            for (let i = 0; i < r.length; i++) {
                const a = r[i];
                const b = r[(i + 1) % r.length];
                if (a[1] > y !== b[1] > y)
                    kryss.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
            }
        kryss.sort((a, b) => a - b);
        for (let n = 0; n + 1 < kryss.length; n += 2)
            for (let i = 0; i < nx; i++) {
                const x = i * C - M + C / 2;
                if (x >= kryss[n] && x <= kryss[n + 1]) erLand[j * nx + i] = 1;
            }
    }
    const celle = (p: P) => [Math.floor((p[0] + M) / C), Math.floor((p[1] + M) / C)];
    const trangt = new Uint8Array(nx * ny);
    for (const s of k.sund)
        for (let n = 0; n + 1 < s.length; n++) {
            const a = proj(s[n]) as P;
            const b = proj(s[n + 1]) as P;
            for (let t = 0; t <= 1; t += 0.01) {
                const [i, j] = celle([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
                for (const [di, dj] of [
                    [0, 0],
                    [1, 0],
                    [0, 1],
                    [-1, 0],
                    [0, -1],
                ]) {
                    erLand[(j + dj) * nx + i + di] = 0;
                    trangt[(j + dj) * nx + i + di] = 1;
                }
            }
        }
    // Avstand til land, så skipene holder seg litt ute i sjøen
    const naer = new Float32Array(nx * ny);
    for (let j = 3; j < ny - 3; j++)
        for (let i = 3; i < nx - 3; i++) {
            if (trangt[j * nx + i]) continue;
            let d = 4;
            for (let dj = -3; dj <= 3; dj++)
                for (let di = -3; di <= 3; di++)
                    if (erLand[(j + dj) * nx + i + di]) d = Math.min(d, Math.hypot(di, dj));
            naer[j * nx + i] = d < 4 ? (4 - d) * 0.9 : 0;
        }

    const byer = Object.entries(k.byer).map(([id, b]) => {
        const p = proj(b.pos) as P;
        return {
            id,
            navn: b.navn,
            x: Math.round(p[0]),
            y: Math.round(p[1]),
            over: b.etikett?.[1] === -1,
        };
    });

    // Største sammenhengende hav, så ingen by havner i en innsjø
    const hav = new Uint8Array(nx * ny);
    {
        const start = celle(proj(k.id === 'hansa' ? [3, 56] : [-11, 45]) as P);
        const ko = [start[1] * nx + start[0]];
        hav[ko[0]] = 1;
        while (ko.length) {
            const c = ko.pop()!;
            for (const d of [1, -1, nx, -nx]) {
                const n = c + d;
                if (n < 0 || n >= nx * ny || erLand[n] || hav[n]) continue;
                hav[n] = 1;
                ko.push(n);
            }
        }
    }
    const havn = (b: { id: string; x: number; y: number }) => {
        const [ci, cj] = celle([b.x, b.y]);
        let best = -1;
        let bd = 1e9;
        for (let j = Math.max(0, cj - 40); j < Math.min(ny, cj + 40); j++)
            for (let i = Math.max(0, ci - 40); i < Math.min(nx, ci + 40); i++)
                if (hav[j * nx + i] && Math.hypot(i - ci, j - cj) < bd) {
                    bd = Math.hypot(i - ci, j - cj);
                    best = j * nx + i;
                }
        console.log(`  ${b.id}: ${Math.round(bd * C)} enheter til sjøen`);
        return best;
    };
    const fra = byer.map(havn);

    const veier: Record<string, number[]> = {};
    for (let a = 0; a < byer.length; a++) {
        // Dijkstra fra havna til alle celler
        const kost = new Float32Array(nx * ny).fill(1e9);
        const forrige = new Int32Array(nx * ny).fill(-1);
        const kasser: number[][] = [];
        const legg = (c: number, v: number) => (
            (kasser[Math.floor(v)] ??= []).push(c),
            (kost[c] = v)
        );
        legg(fra[a], 0);
        for (let v = 0; v < kasser.length; v++)
            for (let q = 0; q < (kasser[v]?.length ?? 0); q++) {
                const c = kasser[v][q];
                if (Math.floor(kost[c]) !== v) continue;
                const i = c % nx;
                const j = (c / nx) | 0;
                for (let dj = -1; dj <= 1; dj++)
                    for (let di = -1; di <= 1; di++) {
                        if (!di && !dj) continue;
                        if (i + di < 0 || i + di >= nx || j + dj < 0 || j + dj >= ny) continue;
                        const n = c + dj * nx + di;
                        if (!hav[n]) continue;
                        const ny_ = kost[c] + Math.hypot(di, dj) * (1 + naer[n]);
                        if (ny_ < kost[n] - 1e-4) {
                            forrige[n] = c;
                            legg(n, ny_);
                        }
                    }
            }
        for (let b = a + 1; b < byer.length; b++) {
            const raa: P[] = [];
            for (let c = fra[b]; c >= 0; c = forrige[c])
                raa.push([(c % nx) * C - M + 2, ((c / nx) | 0) * C - M + 2]);
            if (raa.at(-1) && forrige[fra[b]] < 0)
                throw new Error(`Ingen sjøvei ${byer[a].id}-${byer[b].id}`);
            raa.reverse();
            // Glatt: glidende snitt, tynn ut, og la endene være selve byen
            let g = raa;
            for (let r = 0; r < 3; r++)
                g = g.map((_, i) => {
                    const u = g.slice(Math.max(0, i - 3), i + 4);
                    return [
                        u.reduce((s, p) => s + p[0], 0) / u.length,
                        u.reduce((s, p) => s + p[1], 0) / u.length,
                    ];
                });
            const ut: P[] = [[byer[a].x, byer[a].y]];
            for (const p of g)
                if (Math.hypot(p[0] - ut.at(-1)![0], p[1] - ut.at(-1)![1]) >= 9) ut.push(p);
            const e: P = [byer[b].x, byer[b].y];
            while (ut.length > 1 && Math.hypot(e[0] - ut.at(-1)![0], e[1] - ut.at(-1)![1]) < 9)
                ut.pop();
            ut.push(e);
            veier[`${byer[a].id}|${byer[b].id}`] = ut.flat().map((v) => Math.round(v));
        }
    }
    const json = JSON.stringify({ id: k.id, bredde: W, hoyde: H, land: sti, byer, veier });
    writeFileSync(`src/games/nettverk/kart/${k.id}.json`, json + '\n');
    console.log(
        `${k.id}: ${byer.length} byer, ${Object.keys(veier).length} veier, ${(json.length / 1024) | 0} kB`
    );
}
