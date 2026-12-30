// Havet som et rutenett, så flåtene kan seile hvor som helst. Rutene er laget av scripts/nettverk-kart.mts.
// Ruta finnes med A*, og strekkes ut til så få rette strekk som mulig.
import havJson from '../kart/hav.json';

interface Punkt {
    x: number;
    y: number;
}
const { x: X0, y: Y0, rute: R, nx: NX, ny: NY } = havJson;
const N = NX * NY;

/** 1 er hav. `dyrt` er høyere nær land, så flåtene holder seg litt ute. */
let hav: Uint8Array | null = null;
let dyrt: Float32Array;
function last() {
    if (hav) return hav;
    const raa = atob(havJson.hav);
    hav = new Uint8Array(N);
    for (let c = 0; c < N; c++) hav[c] = (raa.charCodeAt(c >> 3) >> (c & 7)) & 1;
    dyrt = new Float32Array(N).fill(1);
    for (let j = 1; j < NY - 1; j++)
        for (let i = 1; i < NX - 1; i++) {
            let n = 0;
            for (let dj = -1; dj <= 1; dj++)
                for (let di = -1; di <= 1; di++) n += hav[(j + dj) * NX + i + di] ? 0 : 1;
            dyrt[j * NX + i] = 1 + n * 0.25;
        }
    return hav;
}
const rute = (x: number, y: number) => {
    const i = Math.max(0, Math.min(NX - 1, Math.floor((x - X0) / R)));
    const j = Math.max(0, Math.min(NY - 1, Math.floor((y - Y0) / R)));
    return j * NX + i;
};
const midt = (c: number): Punkt => ({
    x: X0 + ((c % NX) + 0.5) * R,
    y: Y0 + (Math.floor(c / NX) + 0.5) * R,
});

export const erHav = (x: number, y: number) => last()[rute(x, y)] === 1;

/** Det nærmeste punktet på havet, eller null når det er langt til sjøen. */
export function naerHav(x: number, y: number, maks = 130): Punkt | null {
    const h = last();
    const c = rute(x, y);
    if (h[c]) return { x, y };
    const [ci, cj] = [c % NX, Math.floor(c / NX)];
    const n = Math.ceil(maks / R);
    let [best, bd] = [-1, n + 0.5];
    for (let j = Math.max(0, cj - n); j <= Math.min(NY - 1, cj + n); j++)
        for (let i = Math.max(0, ci - n); i <= Math.min(NX - 1, ci + n); i++) {
            const d = Math.hypot(i - ci, j - cj);
            if (d < bd && h[j * NX + i]) [best, bd] = [j * NX + i, d];
        }
    return best < 0 ? null : midt(best);
}

/** Er det fritt hav hele veien mellom to punkter? */
function fritt(a: Punkt, b: Punkt) {
    const h = last();
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(l / (R * 0.5)));
    for (let i = 0; i <= n; i++) {
        const t = i / n;
        if (!h[rute(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)]) return false;
    }
    return true;
}

// Med Float32 ville avrundingen fått samme rute til å bli regnet om og om igjen
const kost = new Float64Array(N);
const forrige = new Int32Array(N);
const runde = new Int32Array(N);
let nr = 0;

/**
 * Sjøveien fra a til b som x,y,x,y ..., med a først. Null når det ikke går noen vei.
 * Begge endene flyttes til nærmeste hav.
 */
export function sjovei(fra: Punkt, til: Punkt): number[] | null {
    const h = last();
    const a = naerHav(fra.x, fra.y);
    const b = naerHav(til.x, til.y);
    if (!a || !b) return null;
    if (fritt(a, b)) return [a.x, a.y, b.x, b.y];
    const [s, m] = [rute(a.x, a.y), rute(b.x, b.y)];
    const [mi, mj] = [m % NX, Math.floor(m / NX)];
    const igjen = (c: number) => {
        const di = Math.abs((c % NX) - mi);
        const dj = Math.abs(Math.floor(c / NX) - mj);
        return Math.max(di, dj) + 0.414 * Math.min(di, dj);
    };
    nr++;
    // En haug med den billigste ruta øverst
    const hc: number[] = [];
    const hv: number[] = [];
    const opp = (c: number, v: number) => {
        let i = hc.length;
        hc.push(c);
        hv.push(v);
        while (i) {
            const p = (i - 1) >> 1;
            if (hv[p] <= v) break;
            [hc[i], hv[i]] = [hc[p], hv[p]];
            i = p;
        }
        [hc[i], hv[i]] = [c, v];
    };
    const ned = () => {
        const ut = hc[0];
        const [c, v] = [hc.pop()!, hv.pop()!];
        const n = hc.length;
        if (!n) return ut;
        let i = 0;
        for (;;) {
            let k = i * 2 + 1;
            if (k >= n) break;
            if (k + 1 < n && hv[k + 1] < hv[k]) k++;
            if (hv[k] >= v) break;
            [hc[i], hv[i]] = [hc[k], hv[k]];
            i = k;
        }
        [hc[i], hv[i]] = [c, v];
        return ut;
    };
    kost[s] = 0;
    runde[s] = nr;
    forrige[s] = -1;
    opp(s, igjen(s));
    let funnet = false;
    while (hc.length) {
        const c = ned();
        if (c === m) {
            funnet = true;
            break;
        }
        const [i, j] = [c % NX, Math.floor(c / NX)];
        for (let dj = -1; dj <= 1; dj++)
            for (let di = -1; di <= 1; di++) {
                if (!di && !dj) continue;
                const [x, y] = [i + di, j + dj];
                if (x < 0 || y < 0 || x >= NX || y >= NY) continue;
                const n = y * NX + x;
                if (!h[n]) continue;
                const k = kost[c] + (di && dj ? 1.414 : 1) * dyrt[n];
                if (runde[n] === nr && kost[n] <= k) continue;
                runde[n] = nr;
                kost[n] = k;
                forrige[n] = c;
                opp(n, k + igjen(n));
            }
    }
    if (!funnet) return null;
    const raa: Punkt[] = [b];
    for (let c = forrige[m]; c > 0 && c !== s; c = forrige[c]) raa.push(midt(c));
    raa.push(a);
    raa.reverse();
    // Strekk ut: hopp over punktene som ligger innenfor en rett strek på havet
    const ut = [a.x, a.y];
    for (let i = 0; i < raa.length - 1;) {
        let n = i + 1;
        for (let k = Math.min(raa.length - 1, i + 60); k > n; k--) if (fritt(raa[i], raa[k])) n = k;
        ut.push(Math.round(raa[n].x), Math.round(raa[n].y));
        i = n;
    }
    return ut;
}
export const lengde = (p: number[]) => {
    let n = 0;
    for (let i = 2; i < p.length; i += 2) n += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    return n;
};
