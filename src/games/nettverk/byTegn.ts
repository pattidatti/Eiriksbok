// Maler bykartene ut fra planene i byPlan.ts. Alt males én gang og legges på lager.
// Jo mer byen har vokst, jo tettere står husene.
import { aaker, SEPIA, stoy, tilfeldig, tre } from './hansaKart';
import { type Byplan, BYPLAN, type Husstil, type P } from './byPlan';

type C = CanvasRenderingContext2D;
type R = () => number;
export interface Flate {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}
export const strek = (c: C, b: number, f: string = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};
export const fyll = (c: C, f: string, b = 0.9) => {
    c.fillStyle = f;
    c.fill();
    if (b) strek(c, b);
};
export const lerret = (b: number, h: number) => {
    const l = document.createElement('canvas');
    l.width = Math.max(1, Math.round(b));
    l.height = Math.max(1, Math.round(h));
    return l;
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** En myk strek gjennom punktene. */
export function kurve(c: C | Path2D, p: P[], lukk = false) {
    if (p.length < 3) {
        c.moveTo(...p[0]);
        c.lineTo(...p[1]);
        return;
    }
    const n = p.length;
    const midt = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (lukk) {
        c.moveTo(...midt(p[n - 1], p[0]));
        for (let i = 0; i < n; i++)
            c.quadraticCurveTo(p[i][0], p[i][1], ...midt(p[i], p[(i + 1) % n]));
        c.closePath();
        return;
    }
    c.moveTo(...p[0]);
    for (let i = 1; i < n - 1; i++) {
        const til = i === n - 2 ? p[n - 1] : midt(p[i], p[i + 1]);
        c.quadraticCurveTo(p[i][0], p[i][1], ...til);
    }
}
/** Gatene er rette, med runde hjørner. */
export function vei(c: C, p: P[]) {
    c.moveTo(...p[0]);
    for (let i = 1; i < p.length - 1; i++) {
        const [a, b, d] = [p[i - 1], p[i], p[i + 1]];
        const l = Math.min(
            Math.hypot(a[0] - b[0], a[1] - b[1]),
            Math.hypot(d[0] - b[0], d[1] - b[1])
        );
        c.arcTo(b[0], b[1], d[0], d[1], Math.min(46, l * 0.45));
    }
    c.lineTo(...p[p.length - 1]);
}
/** Punkter langs en gate, med retningen den går i. */
export function langs(p: P[], steg: number) {
    const ut: { x: number; y: number; v: number }[] = [];
    let rest = 0;
    for (let i = 1; i < p.length; i++) {
        const [a, b] = [p[i - 1], p[i]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const v = Math.atan2(b[1] - a[1], b[0] - a[0]);
        let d = rest;
        for (; d < l; d += steg)
            ut.push({ x: a[0] + Math.cos(v) * d, y: a[1] + Math.sin(v) * d, v });
        rest = d - l;
    }
    return ut;
}

// --- Husene ------------------------------------------------------------------------------

const VEGG: Record<Husstil, string[]> = {
    tegl: ['#cf6b4a', '#c4573a', '#e6cfa4', '#d98a62'],
    bindingsverk: ['#f8ebcb', '#f3e0b8', '#efe6d2'],
    bryggen: ['#b3422c', '#d79a3a', '#f1e6cc', '#a8412a', '#c98a2c'],
    stein: ['#d9d2bd', '#cbc4ae', '#e4dcc6'],
    trappegavl: ['#e8c987', '#dca070', '#f3e6c8', '#c4694a'],
    telt: ['#fbf1d6'],
    rodt: ['#a63f2b', '#b84d33', '#c79a4a'],
    tommer: ['#b98148', '#a8733e', '#c99557', '#9c6a3a'],
    sor: ['#f6ecd2', '#efd9a6', '#f3c9a0', '#fbf6e8', '#e8c48c'],
    flat: ['#fbf6e8', '#f3e6c4', '#ecd6a6'],
    korn: ['#e0b36c', '#cf6b4a', '#e8d2a0', '#c98a5a'],
};

/** Et telt med striper, slik de sto på stranda i Skanør. */
function telt(c: C, f: string) {
    c.beginPath();
    c.moveTo(-9, 0);
    c.lineTo(-7.5, -8);
    c.lineTo(0, -17);
    c.lineTo(7.5, -8);
    c.lineTo(9, 0);
    c.closePath();
    c.fillStyle = '#fbf1d6';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = f;
    c.fillRect(-5.5, -18, 3.4, 20);
    c.fillRect(2.4, -18, 3.4, 20);
    c.fillStyle = 'rgba(56,30,10,.2)';
    c.fillRect(1, -18, 12, 20);
    c.restore();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(-2, 0);
    c.lineTo(0, -7);
    c.lineTo(2, 0);
    c.closePath();
    c.fillStyle = '#4a2c14';
    c.fill();
    c.beginPath();
    c.moveTo(0, -17);
    c.lineTo(0, -21);
    c.lineTo(5, -19.5);
    c.lineTo(0, -18.4);
    fyll(c, f, 0.6);
}

/** Husene rundt Middelhavet: lave tak av takstein, eller helt flate tak, og buer over dørene. */
function sorhus(c: C, stil: 'sor' | 'flat', tak: string, r: R) {
    const b = 16 + r() * 5;
    const h = 11 + r() * 7;
    const x = -b / 2;
    const vegg = VEGG[stil][(r() * VEGG[stil].length) | 0];
    c.lineJoin = 'round';
    c.beginPath();
    c.ellipse(1, 0.4, b * 0.62, 3, 0, 0, 7);
    c.fillStyle = 'rgba(56,30,10,.25)';
    c.fill();
    const topp = stil === 'flat' ? 4.6 : 6;
    c.beginPath();
    c.rect(x, -h, b, h);
    fyll(c, vegg, 0.9);
    c.fillStyle = 'rgba(56,30,10,.17)';
    c.fillRect(x + b * 0.66, -h, b * 0.34, h);
    if (stil === 'flat') {
        // Taket ses ovenfra, med en lav kant rundt
        c.beginPath();
        c.rect(x, -h - topp, b, topp);
        fyll(c, '#e2cfa0', 0.9);
        c.beginPath();
        c.rect(x + 1.6, -h - topp + 1.3, b - 3.2, topp - 2);
        c.fillStyle = 'rgba(120,84,40,.3)';
        c.fill();
        if (r() < 0.25) {
            c.beginPath();
            c.arc(x + b * 0.36, -h - 2, 3.8, Math.PI, 0);
            c.closePath();
            fyll(c, '#fbf6e8', 0.8);
        } else if (r() < 0.4) {
            c.beginPath();
            c.rect(x + b * 0.5, -h - topp - 0.6, b * 0.34, 3.2);
            fyll(c, tak, 0.6);
        }
    } else {
        c.beginPath();
        c.moveTo(x - 1.2, -h + 0.4);
        c.lineTo(x + 2.6, -h - topp);
        c.lineTo(x + b - 2.6, -h - topp);
        c.lineTo(x + b + 1.2, -h + 0.4);
        c.closePath();
        fyll(c, tak, 0.9);
        c.beginPath();
        for (let a = x + 3; a < x + b - 1; a += 2.6) {
            c.moveTo(a + 0.4, -h - topp + 0.6);
            c.lineTo(a, -h);
        }
        strek(c, 0.45, 'rgba(70,20,6,.5)');
    }
    // Døra med bue over, og vinduer med skodder
    const d = x + b * (0.3 + r() * 0.3);
    c.beginPath();
    c.moveTo(d - 1.7, 0);
    c.lineTo(d - 1.7, -3.6);
    c.arc(d, -3.6, 1.7, Math.PI, 0);
    c.lineTo(d + 1.7, 0);
    c.closePath();
    c.fillStyle = '#4a2c14';
    c.fill();
    const skodde = ['#4f7a8a', '#6f8a55', '#8a5a34'][(r() * 3) | 0];
    for (const u of [0.2, 0.52, 0.82]) {
        c.fillStyle = '#5b4a33';
        c.fillRect(x + b * u - 0.8, -h + 2, 1.6, 2.6);
        c.fillStyle = skodde;
        c.fillRect(x + b * u - 1.7, -h + 2, 0.8, 2.6);
        c.fillRect(x + b * u + 0.9, -h + 2, 0.8, 2.6);
    }
}

/** Et hus sett forfra, med taket bakover. Forma på gavlen og mønsteret på veggen gir byen særpreg. */
export function byhus(c: C, stil: Husstil, tak: string, r: R) {
    if (stil === 'telt') return telt(c, tak);
    if (stil === 'sor' || stil === 'flat') return sorhus(c, stil, tak, r);
    const hoy = stil === 'korn' || stil === 'bryggen' || stil === 'trappegavl';
    const b = hoy ? 10 + r() * 2 : 11 + r() * 3;
    const h = (stil === 'korn' ? 15 : hoy ? 12 : 9) + r() * 4;
    const d = stil === 'bryggen' ? 5 : 7 + r() * 5;
    const vegg = VEGG[stil][(r() * VEGG[stil].length) | 0];
    const t = b * (stil === 'stein' ? 0.55 : 0.78);
    const x = -(b + d) / 2;
    c.lineJoin = 'round';
    c.beginPath();
    c.ellipse(1, 0.4, (b + d) * 0.6, 3, 0, 0, 7);
    c.fillStyle = 'rgba(56,30,10,.25)';
    c.fill();
    // Langsiden og taket
    c.beginPath();
    c.rect(x + b, -h, d, h);
    c.fillStyle = vegg;
    c.fill();
    c.fillStyle = 'rgba(56,30,10,.28)';
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    c.moveTo(x + b / 2, -h - t);
    c.lineTo(x + b / 2 + d, -h - t);
    c.lineTo(x + b + d + 1, -h + 0.6);
    c.lineTo(x + b, -h + 0.6);
    c.closePath();
    c.fillStyle = tak;
    c.fill();
    strek(c, 0.9);
    c.beginPath();
    for (let i = 1; i < 3; i++) {
        const u = i / 3;
        c.moveTo(x + b / 2 + (b / 2) * u, -h - t * (1 - u));
        c.lineTo(x + b / 2 + d + (b / 2) * u, -h - t * (1 - u));
    }
    strek(c, 0.5, 'rgba(30,12,4,.35)');
    // Gavlen
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, -h);
    if (stil === 'trappegavl' || stil === 'tegl') {
        const n = 3;
        for (let i = 0; i < n; i++) {
            const y = -h - (t * (i + 1)) / n;
            c.lineTo(x + (b / 2 / (n + 0.6)) * i, y);
            c.lineTo(x + (b / 2 / (n + 0.6)) * (i + 1), y);
        }
        for (let i = n - 1; i >= 0; i--) {
            const y = -h - (t * (i + 1)) / n;
            c.lineTo(x + b - (b / 2 / (n + 0.6)) * (i + 1), y);
            c.lineTo(x + b - (b / 2 / (n + 0.6)) * i, y);
        }
    } else c.lineTo(x + b / 2, -h - t);
    c.lineTo(x + b, -h);
    c.lineTo(x + b, 0);
    c.closePath();
    c.fillStyle = vegg;
    c.fill();
    c.save();
    c.clip();
    c.beginPath();
    if (stil === 'bindingsverk') {
        for (const y of [-h, -h * 0.5]) {
            c.moveTo(x, y);
            c.lineTo(x + b, y);
        }
        for (const u of [0.05, 0.5, 0.95]) {
            c.moveTo(x + b * u, 0);
            c.lineTo(x + b * u, -h);
        }
        c.moveTo(x, -h);
        c.lineTo(x + b * 0.5, -h * 0.5);
        c.lineTo(x + b, -h);
        c.moveTo(x + b / 2, -h);
        c.lineTo(x + b / 2, -h - t);
        strek(c, 1.1, '#5a3516');
    } else if (stil === 'bryggen') {
        for (let i = 1.6; i < b; i += 1.9) {
            c.moveTo(x + i, 0);
            c.lineTo(x + i, -h - t);
        }
        strek(c, 0.45, 'rgba(40,14,4,.4)');
    } else if (stil === 'tommer') {
        // Stokkene ligger oppå hverandre
        for (let y = -1.8; y > -h - t; y -= 1.9) {
            c.moveTo(x, y);
            c.lineTo(x + b, y);
        }
        strek(c, 0.55, 'rgba(50,24,6,.55)');
    }
    c.restore();
    if (stil === 'tommer') {
        // Endene stikker ut i hjørnene
        c.beginPath();
        for (let y = -1; y > -h; y -= 1.9)
            for (const a of [x, x + b]) {
                c.moveTo(a + 0.95, y);
                c.arc(a, y, 0.95, 0, 7);
            }
        fyll(c, '#e0b377', 0.5);
    }
    strek(c, 0.9);
    if (stil === 'rodt' || stil === 'bryggen') {
        c.beginPath();
        c.moveTo(x, -0.5);
        c.lineTo(x, -h);
        c.lineTo(x + b / 2, -h - t);
        c.lineTo(x + b, -h);
        c.lineTo(x + b, -0.5);
        strek(c, 1, stil === 'rodt' ? '#fbf1d6' : tak);
    }
    // Dør og vinduer
    c.fillStyle = '#3a1d0c';
    c.fillRect(x + b / 2 - 1.2, -4.6, 2.4, 4.6);
    c.fillStyle = stil === 'korn' ? '#4a2c14' : '#5b4a33';
    const rad = stil === 'korn' ? [-7, -11, -15] : [-h + 1.5];
    for (const y of rad)
        for (const u of stil === 'korn' ? [0.5] : [0.24, 0.76])
            if (y > -h - t * 0.5) c.fillRect(x + b * u - 0.9, y - 1.6, 1.8, 2.3);
}

/** Et bilde av et hus, så de samme strekene ikke må tegnes hundre ganger. */
function husbilder(stil: Husstil, tak: string[], px: number, r: R) {
    const s = 2.25 * px;
    return Array.from({ length: 10 }, (_, i) => {
        const l = lerret(46 * s, 50 * s);
        const c = l.getContext('2d')!;
        c.setTransform(s, 0, 0, s, 23 * s, 42 * s);
        byhus(c, stil, tak[i % tak.length], r);
        return l;
    });
}

// --- Byen --------------------------------------------------------------------------------

export function bakke(c: C, plan: Byplan, u: Flate, fro: number) {
    const [b, h] = [u.x1 - u.x0, u.y1 - u.y0];
    const g = lerret(b / 8, h / 8);
    const gc = g.getContext('2d')!;
    const d = gc.createImageData(g.width, g.height);
    const [lys, mork] = plan.bakke.map(rgb);
    for (let j = 0; j < g.height; j++)
        for (let i = 0; i < g.width; i++) {
            const n = stoy(i / 13 + fro, j / 13) * 0.7 + stoy(i / 4, j / 4) * 0.3;
            const o = (j * g.width + i) * 4;
            for (let k = 0; k < 3; k++) d.data[o + k] = lys[k] + (mork[k] - lys[k]) * n;
            d.data[o + 3] = 255;
        }
    gc.putImageData(d, 0, 0);
    c.imageSmoothingQuality = 'high';
    c.drawImage(g, u.x0, u.y0, b, h);
}

/** Vannet males på et eget lerret, så elver og sjø går i ett og får en lys kant mot land. */
export function vann(c: C, plan: Byplan, u: Flate, r: R) {
    if (!plan.elver && !plan.sjo) return;
    const { width: w, height: h } = c.canvas;
    const m = c.getTransform();
    const flate = lerret(w, h);
    const f = flate.getContext('2d')!;
    f.setTransform(m);
    f.lineCap = f.lineJoin = 'round';
    const form = (k: C, ekstra: number, farge: string) => {
        k.fillStyle = k.strokeStyle = farge;
        for (const p of plan.sjo ?? []) {
            k.beginPath();
            kurve(k, p, true);
            k.fill();
            if (ekstra) {
                k.lineWidth = ekstra;
                k.stroke();
            }
        }
        for (const e of plan.elver ?? []) {
            k.beginPath();
            kurve(k, e.p);
            k.lineWidth = e.b + ekstra;
            k.stroke();
        }
    };
    form(f, 0, '#000');
    f.globalCompositeOperation = 'destination-out';
    f.fillStyle = '#000';
    for (const p of plan.land ?? []) {
        f.beginPath();
        kurve(f, p, true);
        f.fill();
    }
    f.globalCompositeOperation = 'source-in';
    f.setTransform(1, 0, 0, 1, 0, 0);
    const jevn = f.createLinearGradient(0, 0, 0, h);
    jevn.addColorStop(0, plan.vann[0]);
    jevn.addColorStop(1, plan.vann[1]);
    f.fillStyle = jevn;
    f.fillRect(0, 0, w, h);
    // Det motsatte av vannet kaster et lyst skjær inn over kanten. Skjæret er uklart uansett, så det
    // males i en firedel av størrelsen. Det går ti ganger fortere
    const [lw, lh] = [Math.ceil(w / 4), Math.ceil(h / 4)];
    const motsatt = lerret(lw, lh);
    const o = motsatt.getContext('2d')!;
    o.fillStyle = '#000';
    o.fillRect(0, 0, lw, lh);
    o.globalCompositeOperation = 'destination-out';
    o.drawImage(flate, 0, 0, lw, lh);
    const skjaer = lerret(lw, lh);
    const s = skjaer.getContext('2d')!;
    for (const [blur, a] of [
        [46, 0.5],
        [16, 0.6],
    ]) {
        s.shadowColor = `rgba(238,248,228,${a})`;
        s.shadowBlur = (blur * m.a) / 4;
        s.shadowOffsetX = lw * 2;
        s.drawImage(motsatt, -lw * 2, 0);
    }
    f.globalCompositeOperation = 'source-atop';
    f.drawImage(skjaer, 0, 0, w, h);
    f.setTransform(m);
    for (let i = 0; i < 240; i++) {
        const x = u.x0 + r() * (u.x1 - u.x0);
        const y = u.y0 + r() * (u.y1 - u.y0);
        f.beginPath();
        f.moveTo(x - 11, y);
        f.quadraticCurveTo(x - 5, y - 5, x, y);
        f.quadraticCurveTo(x + 5, y - 5, x + 11, y);
        strek(f, 1.6, r() > 0.4 ? 'rgba(18,58,66,.34)' : 'rgba(250,255,246,.4)');
    }
    // Strandkanten under
    const sand = plan.stil === 'telt' ? 62 : 14;
    if (!plan.land) {
        form(c, sand, 'rgba(250,236,192,.75)');
        form(c, 7, SEPIA);
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(flate, 0, 0);
    c.restore();
    for (const p of plan.land ?? []) {
        // Svaberg rundt holmene
        const q = new Path2D();
        kurve(q, p, true);
        c.lineWidth = 15;
        c.strokeStyle = SEPIA;
        c.stroke(q);
        c.lineWidth = 10;
        c.strokeStyle = '#c3bca6';
        c.stroke(q);
    }
}

export function planker(c: C, k: Byplan['kaier'][number]) {
    c.fillStyle = 'rgba(16,40,44,.35)';
    c.fillRect(k.x + 5, k.y + 6, k.b, k.h);
    c.beginPath();
    c.rect(k.x, k.y, k.b, k.h);
    fyll(c, k.stein ? '#cfc7b0' : '#c4955a', 3);
    c.beginPath();
    const s = k.stein ? 26 : 15;
    if (k.b > k.h)
        for (let x = k.x + s; x < k.x + k.b; x += s) {
            c.moveTo(x, k.y + 1);
            c.lineTo(x, k.y + k.h - 1);
        }
    else
        for (let y = k.y + s; y < k.y + k.h; y += s) {
            c.moveTo(k.x + 1, y);
            c.lineTo(k.x + k.b - 1, y);
        }
    strek(c, 1.2, 'rgba(56,30,10,.5)');
    if (k.stein) return;
    const paal = (x: number, y: number) => {
        c.beginPath();
        c.rect(x - 5, y - 12, 10, 22);
        fyll(c, '#7a4c22', 2);
    };
    if (k.b > k.h) for (let x = k.x + 12; x <= k.x + k.b; x += 86) paal(x, k.y + k.h);
    else for (let y = k.y + 16; y <= k.y + k.h; y += 74) paal(k.x + k.b, y);
}

export function bro(
    c: C,
    b: NonNullable<Byplan['broer']>[number],
    bilder: HTMLCanvasElement[],
    r: R,
    /** Størrelsen på husene som står på broa. */
    st = 1
) {
    const l = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]);
    const h = b.bred / 2;
    c.save();
    c.translate(...b.a);
    c.rotate(Math.atan2(b.b[1] - b.a[1], b.b[0] - b.a[0]));
    c.fillStyle = 'rgba(16,40,44,.35)';
    c.fillRect(4, -h + 8, l - 8, b.bred + 5);
    c.beginPath();
    c.rect(-6, -h, l + 12, b.bred);
    fyll(c, b.stein ? '#d8cbab' : '#cf9f63', 2.6);
    c.beginPath();
    for (let x = 6; x < l; x += b.stein ? 17 : 11) {
        c.moveTo(x, -h + 3);
        c.lineTo(x, h - 3);
    }
    strek(c, 1, 'rgba(56,30,10,.35)');
    for (const y of [-h, h]) {
        c.beginPath();
        c.rect(-9, y - 4, l + 18, 8);
        fyll(c, b.stein ? '#b9ad8c' : '#8a5a2c', 1.8);
    }
    c.restore();
    if (!b.hus) return;
    // Hus i to rekker på broa, slik det var på London Bridge
    for (let y = b.a[1] + 34; y < b.b[1]; y += 44 * st)
        for (const s of [-1, 1]) {
            const x = b.a[0] + s * (h + 2);
            hus(c, bilder[(r() * bilder.length) | 0], x, y, st);
        }
}
const hus = (c: C, l: HTMLCanvasElement, x: number, y: number, s = 1) =>
    c.drawImage(l, x - 51.75 * s, y - 94.5 * s, 103.5 * s, 112.5 * s);

function mur(c: C, p: P[]): { y: number; mal: () => void }[] {
    const ut: { y: number; mal: () => void }[] = [];
    const pkt = langs(p, 13);
    for (const q of pkt)
        ut.push({
            y: q.y,
            mal: () => {
                c.beginPath();
                c.rect(q.x - 8, q.y - 27, 16, 29);
                c.fillStyle = '#cfc5a8';
                c.fill();
                c.beginPath();
                c.rect(q.x - 6, q.y - 33, 7, 8);
                fyll(c, '#d9d0b6', 1.4);
                c.beginPath();
                c.moveTo(q.x - 8, q.y - 26);
                c.lineTo(q.x + 8, q.y - 26);
                c.moveTo(q.x - 8, q.y + 2);
                c.lineTo(q.x + 8, q.y + 2);
                c.moveTo(q.x - 8, q.y - 12);
                c.lineTo(q.x + 1, q.y - 12);
                strek(c, 1.5, 'rgba(56,34,15,.75)');
            },
        });
    for (let i = 0; i < pkt.length; i += 9) {
        const q = pkt[i];
        ut.push({
            y: q.y + 1,
            mal: () => {
                c.beginPath();
                c.rect(q.x - 14, q.y - 52, 28, 57);
                const g = c.createLinearGradient(q.x - 14, 0, q.x + 14, 0);
                g.addColorStop(0, '#efe7cf');
                g.addColorStop(1, '#a89c7c');
                c.fillStyle = g;
                c.fill();
                strek(c, 2);
                c.beginPath();
                c.moveTo(q.x - 17, q.y - 52);
                c.lineTo(q.x, q.y - 78);
                c.lineTo(q.x + 17, q.y - 52);
                c.closePath();
                fyll(c, '#a8412a', 2);
                c.fillStyle = SEPIA;
                c.fillRect(q.x - 2, q.y - 40, 4, 10);
            },
        });
    }
    return ut;
}

/** Et bratt fjell med snø på toppen. */
export function fjell(c: C, x: number, y: number, s: number, r: R, myk = false) {
    const h = 150 * s;
    const b = 130 * s;
    const topp: P[] = [];
    for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const y1 = -h * (1 - Math.abs(u - 0.46) * 1.95) * (0.92 + r() * 0.16);
        topp.push([x - b + u * 2 * b, y + Math.min(0, y1)]);
    }
    const sti = new Path2D();
    sti.moveTo(x - b, y + 8);
    topp.forEach(([a, e]) => sti.lineTo(a, e));
    sti.lineTo(x + b, y + 8);
    sti.closePath();
    const g = c.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, '#a7a697');
    g.addColorStop(0.55, '#8f9b77');
    g.addColorStop(1, 'rgba(138,160,102,0)');
    c.fillStyle = g;
    c.fill(sti);
    c.save();
    c.clip(sti);
    c.beginPath();
    c.moveTo(x - b * 0.08, y - h * 1.1);
    c.lineTo(x + b * 0.12, y - h * 0.5);
    c.lineTo(x - b * 0.05, y + 10);
    c.lineTo(x + b * 1.1, y + 10);
    c.lineTo(x + b, y - h);
    c.closePath();
    // Der foten er synlig, tynnes skyggen ut ned mot bakken
    const mork = c.createLinearGradient(0, y - h, 0, y);
    mork.addColorStop(0.45, 'rgba(40,44,40,.3)');
    mork.addColorStop(1, 'rgba(40,44,40,0)');
    c.fillStyle = myk ? mork : 'rgba(40,44,40,.3)';
    c.fill();
    c.beginPath();
    c.moveTo(x - b, y - h * 1.2);
    for (let i = 0; i <= 14; i++)
        c.lineTo(x - b + (i / 14) * 2 * b, y - h * (0.7 + (i % 2) * 0.12 + r() * 0.05));
    c.lineTo(x + b, y - h * 1.2);
    c.closePath();
    c.fillStyle = 'rgba(253,253,250,.88)';
    c.fill();
    c.beginPath();
    for (let i = 0; i < 16; i++) {
        const [a, e] = [x - b + r() * 2 * b, y - r() * h * 0.7];
        c.moveTo(a, e);
        c.lineTo(a + 8 * s, e + 20 * s);
    }
    strek(c, 1.3, 'rgba(40,40,24,.35)');
    c.restore();
    // Foten går i ett med bakken, så bare ryggen får strek
    c.beginPath();
    topp.forEach(([a, e], i) => (i ? c.lineTo(a, e) : c.moveTo(a, e)));
    strek(c, 2.2);
}

/** Det som bare finnes i én by. */
export function saerpreg(
    c: C,
    id: string,
    r: R,
    /** Storbyene er tegnet i en annen målestokk: hvor langt fra hverandre, og hvor store. */
    [avstand, st] = [1, 1]
): { x: number; y: number; mal: () => void }[] {
    const ut: { x: number; y: number; mal: () => void }[] = [];
    const til = (x: number, y: number, mal: () => void, s = 1) =>
        ut.push({
            x: x * avstand,
            y: y * avstand,
            mal: () => {
                c.save();
                c.translate(x * avstand, y * avstand);
                c.scale(s * st, s * st);
                mal();
                c.restore();
            },
        });
    const haug = (f: string, b: number, h: number) => {
        c.beginPath();
        c.moveTo(-b, 0);
        c.quadraticCurveTo(-b * 0.2, -h * 1.9, b, 0);
        c.closePath();
        fyll(c, f, 2);
        c.beginPath();
        c.moveTo(b * 0.1, -h * 0.9);
        c.quadraticCurveTo(b * 0.5, -h * 0.5, b, 0);
        c.lineTo(b * 0.25, 0);
        c.closePath();
        c.fillStyle = 'rgba(60,50,40,.16)';
        c.fill();
    };
    if (id === 'luneburg') {
        // Kalkberget og haugene med salt
        til(1420, 250, () => {
            for (const [x, y, b, h] of [
                [-60, 0, 90, 70],
                [50, 6, 110, 95],
            ]) {
                c.save();
                c.translate(x, y);
                haug('#f0ead8', b, h);
                c.restore();
            }
        });
        for (const [x, y] of [
            [700, 548],
            [440, 470],
            [1230, 480],
            [955, 540],
            [715, 730],
        ])
            til(x, y, () => haug('#ffffff', 20, 17));
    }
    if (id === 'skanor') {
        // Båter som er dratt opp, og sild som henger til tørk
        for (const [x, y, f] of [
            [760, 720, '#c98f4e'],
            [930, 566, '#a8412a'],
            [1010, 536, '#6f8a94'],
            [1210, 420, '#c98f4e'],
            [1290, 372, '#a8412a'],
            [470, 700, '#6f8a94'],
        ] as const)
            til(x, y, () => {
                c.rotate(-0.5);
                c.beginPath();
                c.moveTo(-34, 0);
                c.quadraticCurveTo(0, -20, 34, 0);
                c.quadraticCurveTo(0, 20, -34, 0);
                fyll(c, f, 2.4);
                c.beginPath();
                c.ellipse(0, 0, 21, 6.5, 0, 0, 7);
                fyll(c, '#6b431c', 1.4);
                c.beginPath();
                for (const a of [-9, 6]) {
                    c.moveTo(a, -6);
                    c.lineTo(a, 6);
                }
                strek(c, 3, '#d9a766');
            });
        for (const [x, y] of [
            [1210, 250],
            [900, 135],
            [400, 540],
        ])
            til(x, y, () => {
                c.beginPath();
                for (const a of [-36, 0, 36]) {
                    c.moveTo(a, 0);
                    c.lineTo(a, -34);
                }
                c.moveTo(-40, -32);
                c.lineTo(40, -32);
                strek(c, 3.4, '#6b431c');
                for (let i = 0; i < 9; i++) {
                    c.beginPath();
                    c.ellipse(-32 + i * 8, -23, 2.6, 8, 0, 0, 7);
                    fyll(c, '#b9ccd2', 1);
                }
            });
    }
    if (id === 'danzig') {
        // Krana ved elva, den største i hele Hansaen
        til(1112, 246, () => {
            for (const x of [-46, 14]) {
                c.beginPath();
                c.rect(x, -46, 32, 50);
                fyll(c, '#c4573a', 2);
            }
            c.beginPath();
            c.moveTo(-34, -40);
            c.lineTo(-26, -108);
            c.lineTo(58, -118);
            c.lineTo(58, -98);
            c.lineTo(34, -92);
            c.lineTo(34, -40);
            c.closePath();
            fyll(c, '#7a4c22', 2.2);
            c.beginPath();
            c.moveTo(-32, -106);
            c.lineTo(0, -140);
            c.lineTo(64, -118);
            c.closePath();
            fyll(c, '#8c3a22', 2.2);
            c.beginPath();
            c.moveTo(52, -100);
            c.lineTo(52, -40);
            strek(c, 1.8);
            c.beginPath();
            c.rect(44, -42, 16, 14);
            fyll(c, '#e0b377', 1.8);
        });
    }
    if (id === 'visby')
        // Rosene Visby er kjent for
        for (let i = 0; i < 26; i++) {
            const x = 440 + r() * 820;
            const y = r() > 0.5 ? 352 + r() * 6 : 560 + r() * 70;
            til(x, y, () => {
                for (let k = 0; k < 6; k++) {
                    c.beginPath();
                    c.arc(-9 + r() * 18, -r() * 13, 4.4, 0, 7);
                    c.fillStyle = k % 2 ? '#d4627a' : '#7f9455';
                    c.fill();
                }
            });
        }
    if (id === 'london')
        // Sauer på engene
        for (const [x, y] of [
            [470, 190],
            [500, 206],
            [440, 212],
            [1190, 190],
            [1220, 206],
            [1250, 420],
            [1290, 436],
            [1240, 448],
            [360, 560],
            [340, 576],
        ])
            til(x, y, () => {
                c.beginPath();
                for (const a of [-5, 5]) {
                    c.moveTo(a, -2);
                    c.lineTo(a, 5);
                }
                strek(c, 2);
                c.beginPath();
                c.ellipse(0, -6, 10, 6.6, 0, 0, 7);
                fyll(c, '#fffdf6', 1.7);
                c.beginPath();
                c.ellipse(-10, -8, 3.6, 3, 0.4, 0, 7);
                fyll(c, '#4a3a2c', 1);
            });
    if (id === 'novgorod') {
        // Små hvite kirker med løkkupler over hele byen
        for (const [x, y, f] of [
            [1215, 212, '#d9a02c'],
            [330, 640, '#5f9183'],
            [1010, 700, '#5f9183'],
            [330, 350, '#d9a02c'],
        ] as const)
            til(x, y, () => {
                c.beginPath();
                c.rect(-26, -40, 52, 44);
                fyll(c, '#fbf6e6', 2.2);
                c.beginPath();
                c.moveTo(-30, -40);
                c.quadraticCurveTo(-15, -58, 0, -42);
                c.quadraticCurveTo(15, -58, 30, -40);
                c.closePath();
                fyll(c, '#8a7a63', 2);
                c.beginPath();
                c.rect(-8, -66, 16, 20);
                fyll(c, '#fbf6e6', 1.8);
                c.beginPath();
                c.moveTo(-9, -66);
                c.bezierCurveTo(-20, -82, -4, -88, 0, -98);
                c.bezierCurveTo(4, -88, 20, -82, 9, -66);
                c.closePath();
                fyll(c, f, 2);
                c.beginPath();
                c.moveTo(0, -98);
                c.lineTo(0, -112);
                c.moveTo(-5, -106);
                c.lineTo(5, -106);
                strek(c, 2);
                c.beginPath();
                for (const a of [-14, 14]) c.rect(a - 2.5, -30, 5, 12);
                c.rect(-5, -16, 10, 20);
                c.fillStyle = '#4a3320';
                c.fill();
            });
        // Skinn som er spent opp til tørk
        for (const [x, y] of [
            [1180, 690],
            [520, 700],
        ])
            til(x, y, () => {
                for (const [i, f] of ['#8a5630', '#a5764a', '#5f6468'].entries()) {
                    c.save();
                    c.translate(-32 + i * 32, 0);
                    c.beginPath();
                    c.rect(-13, -34, 26, 34);
                    strek(c, 3, '#6b431c');
                    c.scale(1.05, 1.35);
                    c.translate(0, -12.5);
                    c.beginPath();
                    c.moveTo(-5, -9);
                    c.lineTo(5, -9);
                    c.lineTo(8, -4);
                    c.lineTo(5, 1);
                    c.lineTo(8, 8);
                    c.lineTo(0, 5);
                    c.lineTo(-8, 8);
                    c.lineTo(-5, 1);
                    c.lineTo(-8, -4);
                    c.closePath();
                    fyll(c, f, 1.4);
                    c.restore();
                }
            });
    }
    if (id === 'bergen')
        // Tørrfisk på stativ ved kaia
        for (const [x, y] of [
            [440, 606],
            [1190, 604],
        ])
            til(x, y, () => {
                c.beginPath();
                c.moveTo(-30, 0);
                c.lineTo(-18, -38);
                c.moveTo(30, 0);
                c.lineTo(18, -38);
                c.moveTo(-24, -34);
                c.lineTo(24, -34);
                strek(c, 3.2, '#6b431c');
                for (let i = 0; i < 6; i++) {
                    c.beginPath();
                    c.moveTo(-17 + i * 7, -33);
                    c.lineTo(-20 + i * 7, -12);
                    c.lineTo(-14 + i * 7, -12);
                    c.closePath();
                    fyll(c, '#e9cf93', 1.2);
                }
            });
    return ut;
}

/** Myke tepper av rutete åker, skog eller eng rundt byen. */
export function malBykart(c: C, id: string, antall: number, nivaa: number, u: Flate) {
    const plan = BYPLAN[id];
    const fro = id.length * 31 + id.charCodeAt(1);
    const r = tilfeldig(fro);
    const px = c.getTransform().a;
    const [b, h] = [u.x1 - u.x0, u.y1 - u.y0];
    bakke(c, plan, u, fro);
    c.lineJoin = c.lineCap = 'round';

    const gate = (bredde: number, f: string) => {
        for (const g of plan.gater) {
            c.beginPath();
            vei(c, g.p);
            strek(c, g.b + bredde, f);
        }
    };
    vann(c, plan, u, r);
    const sti = plan.stil === 'telt' || plan.stil === 'rodt';
    const stein = plan.stil === 'trappegavl' || plan.stil === 'stein';
    if (!sti) gate(7, 'rgba(96,62,26,.45)');
    gate(0, stein ? '#cdc3a4' : sti ? 'rgba(206,172,112,.75)' : '#dcc08c');
    gate(-12, stein ? '#dcd4b8' : sti ? 'rgba(232,206,150,.7)' : '#e6cf9f');
    // Torget
    c.beginPath();
    c.ellipse(plan.torg[0], plan.torg[1], 62, 36, 0, 0, 7);
    c.fillStyle = stein ? '#dcd4b8' : '#e6cf9f';
    c.fill();

    // Det som er opptatt av vann, gater og tomter, på et lite lerret
    const M = 0.25;
    const mask = lerret(b * M, h * M);
    const k = mask.getContext('2d', { willReadFrequently: true })!;
    k.setTransform(M, 0, 0, M, -u.x0 * M, -u.y0 * M);
    k.lineCap = k.lineJoin = 'round';
    k.fillStyle = k.strokeStyle = '#000';
    for (const p of plan.sjo ?? []) {
        k.beginPath();
        kurve(k, p, true);
        k.fill();
    }
    k.globalCompositeOperation = 'destination-out';
    for (const p of plan.land ?? []) {
        k.beginPath();
        kurve(k, p, true);
        k.fill();
    }
    k.globalCompositeOperation = 'source-over';
    const vannet = k.getImageData(0, 0, mask.width, mask.height).data;
    for (const g of [...(plan.elver ?? []), ...plan.gater]) {
        k.beginPath();
        if (plan.gater.includes(g)) vei(k, g.p);
        else kurve(k, g.p);
        k.lineWidth = g.b + 6;
        k.stroke();
    }
    // Alle tomtene, også de som ikke er åpnet ennå
    for (const [x, y] of plan.tomter) k.fillRect(x - 112, y - 66, 224, 146);
    for (const q of plan.kaier) k.fillRect(q.x, q.y - 4, q.b, q.h + 8);
    k.fillRect(plan.merke[0] - 92, plan.merke[1] - 62, 184, 100);
    for (const [x, y] of plan.fri ?? []) k.fillRect(x - 52, y - 60, 104, 96);
    // I Bergen bygger ingen oppe i fjellsida
    if (plan.rundt === 'fjell') k.fillRect(u.x0, u.y0, b, 176 - u.y0);
    if (plan.mur) {
        k.beginPath();
        kurve(k, plan.mur);
        k.lineWidth = 20;
        k.stroke();
    }
    const data = k.getImageData(0, 0, mask.width, mask.height).data;
    const opptatt = (x: number, y: number) => {
        const [i, j] = [Math.round((x - u.x0) * M), Math.round((y - u.y0) * M)];
        if (i < 0 || j < 0 || i >= mask.width || j >= mask.height) return true;
        return data[(j * mask.width + i) * 4 + 3] > 90;
    };
    /** Er det plass til et hus som står her? Ser også bakover, så det ikke dekker en gate. */
    const ledig = (x: number, y: number, bred: number, hoy: number) => {
        for (const a of [-bred, 0, bred])
            for (const e of [2, -hoy / 2, -hoy]) if (opptatt(x + a, y + e)) return false;
        return true;
    };

    // Tomtene: tråkket jord. De som ikke er åpnet, ligger som eng til byen vokser.
    plan.tomter.slice(0, antall).forEach(([x, y]) => {
        c.save();
        c.translate(x, y);
        c.beginPath();
        c.roundRect(-108, -66, 216, 142, 22);
        c.fillStyle = 'rgba(120,78,34,.3)';
        c.fill();
        c.beginPath();
        c.roundRect(-102, -61, 204, 131, 18);
        c.fillStyle = plan.stil === 'telt' ? '#e6cc92' : '#d8b67c';
        c.fill();
        strek(c, 2, 'rgba(86,52,20,.55)');
        for (let i = 0; i < 26; i++) {
            c.beginPath();
            c.ellipse(-90 + r() * 180, -50 + r() * 110, 3 + r() * 5, 2, 0, 0, 7);
            c.fillStyle = r() > 0.5 ? 'rgba(110,70,28,.16)' : 'rgba(255,240,200,.28)';
            c.fill();
        }
        c.restore();
    });

    const bilder = husbilder(plan.stil, plan.tak, px, r);
    for (const q of plan.kaier) planker(c, q);
    for (const q of plan.broer ?? []) bro(c, q, bilder, r);

    const vaatt = (x: number, y: number) => {
        const [i, j] = [Math.round((x - u.x0) * M), Math.round((y - u.y0) * M)];
        const elv = (plan.elver ?? []).some((e) =>
            langs(e.p, 20).some((p) => Math.hypot(p.x - x, p.y - y) < e.b / 2 + 24)
        );
        return elv || vannet[(j * mask.width + i) * 4 + 3] > 90;
    };
    /** Utenfor byen, eller ute i vannet. */
    const utenfor = (x: number, y: number) =>
        x < 370 || x > 1290 || y < 150 || y > 740 || vaatt(x, y);

    // Husene står langs gatene, tettere for hvert trinn byen har vokst. Alt sorteres nedover.
    const ting: { y: number; mal: () => void }[] = saerpreg(c, id, r);
    const satt: P[] = [];
    const naer = (x: number, y: number, dx: number, dy: number) =>
        satt.some(([a, e]) => Math.abs(a - x) < dx && Math.abs(e - y) < dy);
    const tett = [0.3, 0.55, 0.8, 1][nivaa] ?? 1;
    const sett = (x: number, y: number, l: HTMLCanvasElement) => {
        satt.push([x, y]);
        ting.push({ y, mal: () => hus(c, l, x, y) });
    };
    const br = plan.stil === 'telt' ? 42 : 46;
    const husr = tilfeldig(fro + 5);
    for (const rad of [0, 1])
        for (const g of plan.gater)
            for (const q of langs(g.p, 12))
                for (const s of [-1, 1]) {
                    const ut = g.b / 2 + 14 + rad * 46;
                    const [x, y] = [
                        q.x - Math.sin(q.v) * s * (ut + 14),
                        q.y + Math.cos(q.v) * s * ut + (Math.cos(q.v) * s > 0.5 ? 30 : 0),
                    ];
                    // Terningen kastes alltid, så husene fra før blir stående når byen vokser
                    const [t, n] = [husr(), husr()];
                    const midt = Math.hypot(x - 830, (y - 440) * 1.3);
                    if (midt > 590 || !ledig(x, y, 20, 22) || naer(x, y, br, 34)) continue;
                    if (t > tett * (midt > 480 ? 0.6 : 1)) {
                        satt.push([x, y]);
                        ting.push({ y, mal: () => tre(c, x, y, 2 + n * 0.4, n > 0.6, r) });
                        continue;
                    }
                    sett(x, y, bilder[(n * bilder.length) | 0]);
                }
    // På hver ledige flekk ellers i byen står det også hus når byen er stor
    for (let i = 0; i < 500; i++) {
        const [x, y, t, n] = [360 + husr() * 940, 110 + husr() * 640, husr(), husr()];
        if (t > (tett - 0.3) * 1.2 || !ledig(x, y, 21, 26) || naer(x, y, br, 36)) continue;
        sett(x, y, bilder[(n * bilder.length) | 0]);
    }
    if (plan.mur) ting.push(...mur(c, plan.mur));
    // En by som er blitt stor, pynter hovedgata med vimpler
    if (nivaa > 1)
        for (const g of plan.gater.slice(0, 1))
            for (const q of langs(g.p, nivaa > 2 ? 62 : 124).slice(1))
                for (const s of [-1, 1]) {
                    const [x, y] = [
                        q.x - Math.sin(q.v) * s * (g.b / 2 + 5),
                        q.y + Math.cos(q.v) * s * (g.b / 2 + 5),
                    ];
                    if (utenfor(x, y)) continue;
                    ting.push({
                        y: y + 1,
                        mal: () => vimpel(c, x, y, s > 0 ? '#c8371f' : '#ffc928'),
                    });
                }

    // Landet rundt
    const utkant = (x: number, y: number) => Math.hypot(x - 830, (y - 440) * 1.25);
    if (plan.rundt === 'fjell')
        for (const [x, y, s] of [
            [780, 130, 0.9],
            [560, 140, 1.1],
            [1010, 146, 1.15],
            [1190, 170, 0.9],
            [330, 200, 1.35],
            [120, 330, 1.5],
            [180, 560, 1.1],
            [1500, 130, 1.5],
            [1700, 170, 1.3],
        ])
            fjell(c, x, y, s, r);
    for (let i = 0; i < 700; i++) {
        const [x, y] = [u.x0 + r() * b, u.y0 + 30 + r() * h];
        const ute = utkant(x, y);
        const aapen = plan.rundt === 'aaker' && ute > 560;
        const [dx, dy] = aapen ? [92, 58] : [54, 34];
        if (!ledig(x, y, aapen ? 40 : 14, aapen ? 20 : 8) || naer(x, y, dx, dy)) continue;
        if (ute < 470 && r() > 0.35) continue;
        satt.push([x, y]);
        if (aapen)
            ting.push({
                y: y - 40,
                mal: () => {
                    c.save();
                    c.translate(x, y);
                    c.scale(2.7, 2.7);
                    aaker(c, 0, 0, r);
                    c.restore();
                },
            });
        else {
            const gran = plan.rundt === 'gran' || plan.rundt === 'fjell';
            const faa = plan.rundt === 'eng' || plan.rundt === 'sand';
            if (faa && r() > (plan.rundt === 'sand' ? 0.35 : 0.55)) {
                ting.push({ y, mal: () => tust(c, x, y, plan.rundt === 'sand', r) });
                continue;
            }
            for (let j = 0; j < (gran ? 3 : 2); j++) {
                const [a, e] = [x + r() * 40 - 20, y + r() * 20 - 10];
                if (opptatt(a, e)) continue;
                ting.push({
                    y: e,
                    mal: () => tre(c, a, e, 1.9 + r() * 0.6, gran || r() < 0.2, r),
                });
            }
        }
    }
    ting.sort((a, e) => a.y - e.y);
    for (const t of ting) t.mal();
}

/** Strå i enga eller i sanda. */
export function tust(c: C, x: number, y: number, sand: boolean, r: R) {
    c.beginPath();
    for (let i = 0; i < 9; i++) {
        const a = x - 14 + i * 3.5;
        c.moveTo(a, y + r() * 4);
        c.quadraticCurveTo(a + 1, y - 7, a + (r() - 0.4) * 9, y - 9 - r() * 8);
    }
    strek(c, 1.7, sand ? 'rgba(130,120,50,.8)' : 'rgba(90,110,48,.75)');
}

export function vimpel(c: C, x: number, y: number, f: string) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - 40);
    strek(c, 3.4, '#5a3516');
    c.beginPath();
    c.moveTo(x + 1, y - 40);
    c.lineTo(x + 22, y - 34);
    c.lineTo(x + 1, y - 25);
    c.closePath();
    fyll(c, f, 1.6);
    c.beginPath();
    c.moveTo(x + 1, y - 35.5);
    c.lineTo(x + 13, y - 33.6);
    strek(c, 2.6, '#fbf1d6');
}
