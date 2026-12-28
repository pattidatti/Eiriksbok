// Fysikken i Byggmesteren. Hver stein er en stiv kloss. Fugene mellom dem er små fjærer som tåler
// mye trykk, men nesten ikke strekk. Ingen regel her vet hva en bue eller en strebepilar er.
// Ren simulering uten DOM og uten tilfeldighet. Meter, tonn, sekunder og kilonewton.

import {
    areal,
    avstand,
    beroring,
    delOpp,
    loddrett,
    naermestPaa,
    toppVed,
    tyngdepunkt,
    type Oppdelt,
} from './geometri';
import type { Del, Last, Poly, Punkt } from './typer';

export const TALL = {
    /** Tonn per kubikkmeter. */
    tetthet: 2.4,
    tyngde: 9.81,
    /** Hvor stive fugene er, kN per m³. */
    stivhet: 2e5,
    /** Strekk en fuge tåler før den sprekker, kN per m². */
    strekk: 150,
    /** Stein mot stein: så stor del av trykket kan holde igjen sidelengs. */
    friksjon: 0.7,
    /** Heft sidelengs i en hel fuge, kN per m². */
    heft: 150,
    /** Så lang tid tar det å senke stillaset, i sekunder. */
    senk: 1.4,
    /** En stein som har flyttet seg så langt, er et ras. */
    ras: 0.35,
    /** Åpning og glidning som regnes som svikt i en fuge. */
    apning: 0.04,
    glidning: 0.06,
};

export const STEG = 1 / 300;
const DELSTEG = 8;
const DT = STEG / DELSTEG;
const DEMPING = 1.2e-4;
const KONTAKT = 2e4;

export interface Kloss {
    /** Id-en til delen, eller -1 for bakken. */
    del: number;
    nr: number;
    form: Poly;
    x: number;
    y: number;
    v: number;
    vx: number;
    vy: number;
    vv: number;
    masse: number;
    im: number;
    ii: number;
    x0: number;
    y0: number;
    fx: number;
    fy: number;
    m: number;
    cos: number;
    sin: number;
    poly: Poly;
}

interface Fjaer {
    ax: number;
    ay: number;
    bx: number;
    by: number;
    flate: number;
    hel: boolean;
    glidd: number;
    /** Trykk i kN, negativt når fugen strekkes. */
    kraft: number;
    /** Kraften sidelengs i fugen. */
    tverr: number;
    apen: number;
    /** 0 er undersiden, 1 er oversiden. */
    u: number;
}

export interface Fuge {
    slag: 'indre' | 'ende' | 'side';
    a: number;
    b: number;
    /** Normalen fra a mot b, i klossen a sitt eget system. */
    nx: number;
    ny: number;
    fjaerer: Fjaer[];
    del: number;
    nr: number;
    slutt: boolean;
    sviktet: boolean;
}

export interface Svikt {
    tid: number;
    fuge: Fuge;
    /** Der fugen lå før stillaset ble tatt bort. */
    sted: Punkt;
    art: 'under' | 'over' | 'gli';
    /** Hvor langt hver del sin ende hadde flyttet seg da. */
    flytt: Map<number, { a: Punkt; b: Punkt }>;
}

interface Kontakt {
    a: number;
    b: number;
    nx: number;
    ny: number;
    ax: number;
    ay: number;
    bx: number;
    by: number;
    dybde: number;
}

export interface Vandrer extends Last {
    x: number;
    y: number;
    vy: number;
    tilstand: 'venter' | 'gaar' | 'ligger' | 'falt' | 'framme';
    /** Når blokka landet. */
    landet: number;
}

export interface Oppsett {
    deler: Del[];
    bakke: Poly[];
    laster?: Last[];
    /** Lastene går fra x0 til x1. */
    vei?: [number, number];
}

export interface Sim {
    tid: number;
    klosser: Kloss[];
    fuger: Fuge[];
    deler: Del[];
    svikt: Svikt[];
    laster: Vandrer[];
    vei: [number, number];
    ras: number | null;
    ferdig: boolean;
    uroe: number;
    koblet: Map<number, Fuge>;
    overlapp: Set<number>;
    kontakter: Kontakt[];
}

const lagKloss = (poly: Poly, del: number, nr: number): Kloss => {
    const c = del < 0 ? { x: 0, y: 0 } : tyngdepunkt(poly);
    const form = poly.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
    const masse = Math.abs(areal(poly)) * TALL.tetthet;
    let treghet = 0;
    for (let i = 0; i < form.length; i++) {
        const p = form[i];
        const q = form[(i + 1) % form.length];
        const k = Math.abs(p.x * q.y - q.x * p.y);
        treghet +=
            (k * (p.x * p.x + p.x * q.x + q.x * q.x + p.y * p.y + p.y * q.y + q.y * q.y)) / 12;
    }
    return {
        del,
        nr,
        form,
        x: c.x,
        y: c.y,
        v: 0,
        vx: 0,
        vy: 0,
        vv: 0,
        masse,
        im: del < 0 ? 0 : 1 / masse,
        ii: del < 0 ? 0 : 1 / (treghet * TALL.tetthet),
        x0: c.x,
        y0: c.y,
        fx: 0,
        fy: 0,
        m: 0,
        cos: 1,
        sin: 0,
        poly: poly.map((p) => ({ ...p })),
    };
};

const lokal = (k: Kloss, p: Punkt): Punkt => {
    const dx = p.x - k.x;
    const dy = p.y - k.y;
    return { x: k.cos * dx + k.sin * dy, y: -k.sin * dx + k.cos * dy };
};

const oppdater = (k: Kloss) => {
    for (let i = 0; i < k.form.length; i++) {
        const f = k.form[i];
        k.poly[i].x = k.x + k.cos * f.x - k.sin * f.y;
        k.poly[i].y = k.y + k.sin * f.x + k.cos * f.y;
    }
};

const par = (a: number, b: number) => (a < b ? a * 4096 + b : b * 4096 + a);
const snudd = (p: Punkt): Punkt => ({ x: -p.x, y: -p.y });

export const lagSim = (o: Oppsett): Sim => {
    const klosser = o.bakke.map((p, i) => lagKloss(p, -1, i));
    const fuger: Fuge[] = [];
    const koblet = new Map<number, Fuge>();
    const opp = new Map<number, Oppdelt & { fra: number }>();

    for (const d of o.deler) {
        const u = delOpp(d);
        opp.set(d.id, { ...u, fra: klosser.length });
        u.steiner.forEach((s, i) => klosser.push(lagKloss(s, d.id, i)));
    }

    const nyFuge = (
        slag: Fuge['slag'],
        del: number,
        nr: number,
        a: number,
        b: number,
        n: Punkt,
        punkter: { p: Punkt; flate: number; u: number }[],
        hel = true
    ) => {
        let f = koblet.get(par(a, b));
        if (!f) {
            f = {
                slag,
                del,
                nr,
                a,
                b,
                nx: n.x,
                ny: n.y,
                fjaerer: [],
                slutt: false,
                sviktet: false,
            };
            koblet.set(par(a, b), f);
            fuger.push(f);
        }
        for (const { p, flate, u } of punkter) {
            const la = lokal(klosser[a], p);
            const lb = lokal(klosser[b], p);
            f.fjaerer.push({
                ax: la.x,
                ay: la.y,
                bx: lb.x,
                by: lb.y,
                flate,
                hel,
                glidd: 0,
                kraft: 0,
                tverr: 0,
                apen: 0,
                u,
            });
        }
    };
    const FEM = [0, 0.25, 0.5, 0.75, 1];
    const langs = (p: Punkt, q: Punkt, u: number) => ({
        x: p.x + (q.x - p.x) * u,
        y: p.y + (q.y - p.y) * u,
    });

    // 1. Fugene inne i hver del.
    for (const d of o.deler) {
        const { snitt, fra } = opp.get(d.id)!;
        for (let i = 1; i < snitt.length - 1; i++) {
            const s = snitt[i];
            nyFuge(
                'indre',
                d.id,
                i,
                fra + i - 1,
                fra + i,
                s.tangent,
                FEM.map((u) => ({ p: langs(s.under, s.over, u), flate: d.t / 5, u }))
            );
        }
    }

    // 2. Endene. Først møter ender hverandre (toppen av en spissbue), så hviler de på det som er der.
    const ender = o.deler.flatMap((d) => {
        const { snitt, steiner, fra } = opp.get(d.id)!;
        const siste = snitt.length - 1;
        const motsatt = d.b.x < d.a.x - 1e-6 || (Math.abs(d.b.x - d.a.x) <= 1e-6 && d.b.y < d.a.y);
        return [
            {
                d,
                s: snitt[0],
                ut: snudd(snitt[0].tangent),
                kloss: fra,
                nr: 0,
                punkt: motsatt ? d.b : d.a,
            },
            {
                d,
                s: snitt[siste],
                ut: snitt[siste].tangent,
                kloss: fra + steiner.length - 1,
                nr: siste,
                punkt: motsatt ? d.a : d.b,
            },
        ];
    });
    for (let i = 0; i < ender.length; i++) {
        for (let j = i + 1; j < ender.length; j++) {
            const e = ender[i];
            const f = ender[j];
            if (e.d === f.d || loddrett(e.d) || loddrett(f.d)) continue;
            if (avstand(e.punkt, f.punkt) > 0.2) continue;
            const n = { x: e.ut.x - f.ut.x, y: e.ut.y - f.ut.y };
            const l = Math.hypot(n.x, n.y);
            if (l < 0.5) continue;
            nyFuge(
                'ende',
                e.d.id,
                e.nr,
                e.kloss,
                f.kloss,
                { x: n.x / l, y: n.y / l },
                FEM.map((u) => ({
                    p: langs(langs(e.s.under, e.s.over, u), langs(f.s.under, f.s.over, u), 0.5),
                    flate: Math.min(e.d.t, f.d.t) / 5,
                    u,
                }))
            );
        }
    }
    // Liggende ender først, for de er hugget til etter flata de treffer.
    for (const bratt of [false, true]) {
        for (const e of ender) {
            if (loddrett(e.d) !== bratt) continue;
            const rekke = bratt ? 0.12 : e.d.t * 0.85 + 0.12;
            const treff = new Map<number, { p: Punkt; flate: number; u: number }[]>();
            for (const u of FEM) {
                const p = langs(e.s.under, e.s.over, u);
                let best = { i: -1, d: rekke };
                for (let i = 0; i < klosser.length; i++) {
                    if (klosser[i].del === e.d.id) continue;
                    const r = naermestPaa(klosser[i].poly, p);
                    if (r.d >= best.d) continue;
                    // Endeflata må vende mot det den hviler på. Ellers ligger steinen bare oppå.
                    if (-(r.n.x * e.ut.x + r.n.y * e.ut.y) < 0.26) continue;
                    if (bratt && r.d > 0) {
                        const v = { x: r.p.x - p.x, y: r.p.y - p.y };
                        if (Math.abs(v.x * e.ut.y - v.y * e.ut.x) > 0.06) continue;
                    }
                    best = { i, d: r.d };
                }
                if (best.i < 0) continue;
                const liste = treff.get(best.i) ?? [];
                liste.push({ p, flate: e.d.t / 5, u });
                treff.set(best.i, liste);
            }
            for (const [i, punkter] of treff) {
                if (koblet.has(par(e.kloss, i))) continue;
                nyFuge('ende', e.d.id, e.nr, e.kloss, i, e.ut, punkter);
            }
        }
    }

    // 3. Flater som ligger inntil hverandre: tørr stein mot stein, uten strekk.
    const staaende = new Set(o.deler.filter(loddrett).map((d) => d.id));
    const overlapp = new Set<number>();
    for (let i = 0; i < klosser.length; i++) {
        for (let j = i + 1; j < klosser.length; j++) {
            const a = klosser[i];
            const b = klosser[j];
            if ((a.del < 0 && b.del < 0) || koblet.has(par(i, j))) continue;
            const r = beroring(a.poly, b.poly, a.del === b.del ? 0 : 0.12);
            if (!r) continue;
            if (a.del === b.del || r.punkter.length < 2) {
                overlapp.add(par(i, j));
                continue;
            }
            const [p, q] = r.punkter.map((k) => k.p);
            const flate = avstand(p, q) / 3;
            nyFuge(
                'side',
                b.del,
                b.nr,
                i,
                j,
                r.n,
                [0, 0.5, 1].map((u) => ({ p: langs(p, q, u), flate, u })),
                // En pilar mures sammen med veggen den står inntil.
                staaende.has(a.del) && staaende.has(b.del)
            );
        }
    }

    const vei = o.vei ?? [0, 0];
    return {
        tid: 0,
        klosser,
        fuger,
        deler: o.deler,
        svikt: [],
        laster: (o.laster ?? []).map((l) => ({
            ...l,
            x: l.x ?? vei[0],
            y: l.y ?? 0,
            vy: 0,
            tilstand: 'venter',
            landet: 0,
        })),
        vei,
        ras: null,
        ferdig: false,
        uroe: 0,
        koblet,
        overlapp,
        kontakter: [],
    };
};

const FART = 3.4;
/** Så lang tid bruker tauet på å gi slipp på blokka, i sekunder. */
const SLIPP = 0.9;

/** Finner den øverste steinen under et punkt. */
export const underlag = (s: Sim, x: number, tak: number) => {
    let best: { i: number; y: number } | null = null;
    for (let i = 0; i < s.klosser.length; i++) {
        const y = toppVed(s.klosser[i].poly, x);
        if (y !== null && y < tak && (!best || y > best.y)) best = { i, y };
    }
    return best;
};

/** En fot er bredere enn en sprekk, så lasten tar steget over små gliper. */
const underFot = (s: Sim, x: number, tak: number) => {
    let best: { i: number; y: number } | null = null;
    for (const dx of [0, -0.3, 0.3]) {
        const u = underlag(s, x + dx, tak);
        if (u && (!best || u.y > best.y + 0.4)) best = u;
    }
    return best;
};

const flyttLaster = (s: Sim) => {
    for (const l of s.laster) {
        if (l.tilstand === 'venter' && s.tid >= l.start && s.ras === null) l.tilstand = 'gaar';
        if (l.slag === 'blokk' && l.tilstand === 'gaar') {
            // Blokka senkes til den ligger på stein. På bakken gjør den ingen nytte.
            const under = underFot(s, l.x, l.y + 0.3);
            l.y -= 1.4 * STEG;
            if (under && l.y <= under.y) {
                l.y = under.y;
                l.landet = s.tid;
                l.tilstand = s.klosser[under.i].im ? 'ligger' : 'falt';
            }
        } else if (l.tilstand === 'ligger') {
            const under = underFot(s, l.x, l.y + 0.3);
            if (!under || !s.klosser[under.i].im || under.y < l.y - 0.8) l.tilstand = 'falt';
            else l.y = under.y;
        } else if (l.tilstand === 'gaar') {
            const under = underFot(s, l.x, l.y + 1.6);
            if (!under || under.y < l.y - 1.2) {
                l.tilstand = 'falt';
                continue;
            }
            const stigning = Math.abs(under.y - l.y);
            l.y = under.y;
            // Saktere i bratte bakker.
            l.x += (FART * STEG) / Math.sqrt(1 + (stigning / (FART * STEG)) ** 2);
            // Mannen går litt lenger, så oksen får plass bak ham.
            if (l.x >= s.vei[1] + (l.slag === 'mann' ? 1.7 : 0)) l.tilstand = 'framme';
        } else if (l.tilstand === 'falt') {
            l.vy -= TALL.tyngde * STEG;
            const bunn = s.klosser.reduce(
                (m, k) => (k.del < 0 ? Math.max(m, toppVed(k.poly, l.x) ?? m) : m),
                -6
            );
            l.y = Math.max(bunn, l.y + l.vy * STEG);
        }
    }
};

const glatt = (x: number) => {
    const k = Math.min(1, Math.max(0, x));
    return k * k * (3 - 2 * k);
};

const fugekraft = (s: Sim, f: Fuge) => {
    const a = s.klosser[f.a];
    const b = s.klosser[f.b];
    const nx = a.cos * f.nx - a.sin * f.ny;
    const ny = a.sin * f.nx + a.cos * f.ny;
    for (const j of f.fjaerer) {
        const rax = a.cos * j.ax - a.sin * j.ay;
        const ray = a.sin * j.ax + a.cos * j.ay;
        const rbx = b.cos * j.bx - b.sin * j.by;
        const rby = b.sin * j.bx + b.cos * j.by;
        const dx = b.x + rbx - a.x - rax;
        const dy = b.y + rby - a.y - ray;
        const vx = b.vx - b.vv * rby - a.vx + a.vv * ray;
        const vy = b.vy + b.vv * rbx - a.vy - a.vv * rax;
        const apen = dx * nx + dy * ny;
        const k = TALL.stivhet * j.flate;
        j.apen = apen;
        if (j.hel && apen * TALL.stivhet > TALL.strekk) j.hel = false;
        if (!j.hel && apen > 0) {
            j.kraft = 0;
            j.tverr = 0;
            j.glidd = dx * -ny + dy * nx;
            continue;
        }
        j.kraft = -k * apen;
        let fn = j.kraft - k * DEMPING * (vx * nx + vy * ny);
        if (!j.hel && fn < 0) fn = 0;
        // Sidelengs: holder igjen til friksjonen slipper.
        const sidelengs = dx * -ny + dy * nx;
        const tak = TALL.friksjon * Math.max(0, j.kraft) + (j.hel ? TALL.heft * j.flate : 0);
        const kt = k * 0.6;
        let ft = -kt * (sidelengs - j.glidd);
        if (Math.abs(ft) > tak) {
            j.hel = false;
            ft = Math.sign(ft) * tak;
            j.glidd = sidelengs + ft / kt;
        } else ft -= kt * DEMPING * (vx * -ny + vy * nx);
        j.tverr = ft;
        const fx = fn * nx - ft * ny;
        const fy = fn * ny + ft * nx;
        b.fx += fx;
        b.fy += fy;
        b.m += rbx * fy - rby * fx;
        a.fx -= fx;
        a.fy -= fy;
        a.m -= rax * fy - ray * fx;
    }
};

const kontaktkraft = (s: Sim, c: Kontakt) => {
    const a = s.klosser[c.a];
    const b = s.klosser[c.b];
    const rax = a.cos * c.ax - a.sin * c.ay;
    const ray = a.sin * c.ax + a.cos * c.ay;
    const rbx = b.cos * c.bx - b.sin * c.by;
    const rby = b.sin * c.bx + b.cos * c.by;
    const inn = c.dybde - ((b.x + rbx - a.x - rax) * c.nx + (b.y + rby - a.y - ray) * c.ny);
    if (inn <= 0) return;
    const vx = b.vx - b.vv * rby - a.vx + a.vv * ray;
    const vy = b.vy + b.vv * rbx - a.vy - a.vv * rax;
    const vn = vx * c.nx + vy * c.ny;
    const vt = -vx * c.ny + vy * c.nx;
    // Steiner som er på vei fra hverandre, får ikke mer fart. Ellers spretter de ut av raset.
    if (vn > 0.5) return;
    const fn = Math.max(0, KONTAKT * Math.min(inn, 0.1) - 110 * vn);
    const tak = TALL.friksjon * fn;
    const ft = Math.max(-tak, Math.min(tak, -300 * vt));
    const fx = fn * c.nx - ft * c.ny;
    const fy = fn * c.ny + ft * c.nx;
    b.fx += fx;
    b.fy += fy;
    b.m += rbx * fy - rby * fx;
    a.fx -= fx;
    a.fy -= fy;
    a.m -= rax * fy - ray * fx;
};

/** Løse steiner som tar borti hverandre. */
const finnKontakter = (s: Sim) => {
    s.kontakter.length = 0;
    const bokser = s.klosser.map((k, i) => {
        let x0 = Infinity;
        let x1 = -Infinity;
        let y0 = Infinity;
        let y1 = -Infinity;
        for (const p of k.poly) {
            x0 = Math.min(x0, p.x);
            x1 = Math.max(x1, p.x);
            y0 = Math.min(y0, p.y);
            y1 = Math.max(y1, p.y);
        }
        return { i, x0, x1, y0, y1 };
    });
    bokser.sort((p, q) => p.x0 - q.x0 || p.i - q.i);
    for (let m = 0; m < bokser.length; m++) {
        const p = bokser[m];
        for (let n = m + 1; n < bokser.length && bokser[n].x0 < p.x1 + 0.02; n++) {
            const q = bokser[n];
            if (q.y0 > p.y1 + 0.02 || q.y1 < p.y0 - 0.02) continue;
            const a = Math.min(p.i, q.i);
            const b = Math.max(p.i, q.i);
            if (s.klosser[a].del < 0 && s.klosser[b].del < 0) continue;
            const nokkel = par(a, b);
            const fuge = s.koblet.get(nokkel);
            if (fuge && !fuge.slutt) continue;
            const r = beroring(s.klosser[a].poly, s.klosser[b].poly, 0.02);
            if (s.overlapp.has(nokkel)) {
                if (!r || r.punkter.every((k) => k.dybde <= 0)) s.overlapp.delete(nokkel);
                else continue;
            }
            if (!r) continue;
            for (const k of r.punkter) {
                const la = lokal(s.klosser[a], k.p);
                const lb = lokal(s.klosser[b], k.p);
                s.kontakter.push({
                    a,
                    b,
                    nx: r.n.x,
                    ny: r.n.y,
                    ax: la.x,
                    ay: la.y,
                    bx: lb.x,
                    by: lb.y,
                    dybde: k.dybde,
                });
            }
        }
    }
};

const flytting = (k: Kloss): Punkt => ({ x: k.x - k.x0, y: k.y - k.y0 });

const seEtterSvikt = (s: Sim) => {
    for (const f of s.fuger) {
        if (f.slutt) continue;
        let apen = -Infinity;
        let minst = Infinity;
        let u = 0;
        for (const j of f.fjaerer) {
            minst = Math.min(minst, j.apen);
            if (j.apen > apen) {
                apen = j.apen;
                u = j.u;
            }
        }
        const gli = Math.abs(f.fjaerer[0].glidd);
        if (!f.sviktet && f.slag !== 'side' && (apen > TALL.apning || gli > TALL.glidning)) {
            f.sviktet = true;
            const j = f.fjaerer[Math.floor(f.fjaerer.length / 2)];
            const a = s.klosser[f.a];
            const forst = new Map<number, { a: Punkt; b: Punkt }>();
            for (const d of s.deler) {
                const egne = s.klosser.filter((k) => k.del === d.id);
                forst.set(d.id, { a: flytting(egne[0]), b: flytting(egne[egne.length - 1]) });
            }
            s.svikt.push({
                tid: s.tid,
                fuge: f,
                sted: { x: a.x0 + j.ax, y: a.y0 + j.ay },
                art: apen > TALL.apning ? (u < 0.5 ? 'under' : 'over') : 'gli',
                flytt: forst,
            });
        }
        // Helt fra hverandre: herfra er de to steinene løse.
        if (minst > 0.08 || gli > 0.25) f.slutt = true;
    }
};

/** Ett steg på 1/300 sekund. */
export const steg = (s: Sim) => {
    flyttLaster(s);
    for (const k of s.klosser) if (k.im) oppdater(k);
    finnKontakter(s);
    const last = s.laster
        .filter((l) => l.tilstand === 'ligger' || (l.tilstand === 'gaar' && l.slag !== 'blokk'))
        .map((l) => ({ l, u: underFot(s, l.x, l.y + 0.2) }));
    for (let n = 0; n < DELSTEG; n++) {
        const tid = s.tid + n * DT;
        const g = TALL.tyngde * glatt(tid / TALL.senk);
        // Mens stillaset senkes, bremser det steinene. Etterpå er de nesten helt frie.
        const brems = s.ras !== null ? 0.02 : 0.4 + 5 * (1 - glatt((tid - 0.6) / TALL.senk));
        for (const k of s.klosser) {
            k.fx = 0;
            k.fy = -k.masse * g;
            k.m = 0;
        }
        for (const { l, u } of last) {
            if (!u) continue;
            const k = s.klosser[u.i];
            const vekt = l.slag === 'blokk' ? l.vekt * glatt((tid - l.landet) / SLIPP) : l.vekt;
            k.fy -= vekt;
            k.m -= (l.x - k.x) * vekt;
        }
        for (const f of s.fuger) if (!f.slutt) fugekraft(s, f);
        for (const c of s.kontakter) kontaktkraft(s, c);
        for (const k of s.klosser) {
            if (!k.im) continue;
            const b = 1 - brems * DT;
            k.vx = (k.vx + k.fx * k.im * DT) * b;
            k.vy = (k.vy + k.fy * k.im * DT) * b;
            k.vv = (k.vv + k.m * k.ii * DT) * b;
            k.x += k.vx * DT;
            k.y += k.vy * DT;
            k.v += k.vv * DT;
            k.cos = Math.cos(k.v);
            k.sin = Math.sin(k.v);
        }
    }
    s.tid += STEG;
    seEtterSvikt(s);
    s.uroe = 0;
    for (const k of s.klosser) {
        if (!k.im) continue;
        s.uroe = Math.max(s.uroe, Math.hypot(k.vx, k.vy));
        if (s.ras === null && Math.hypot(k.x - k.x0, k.y - k.y0) > TALL.ras) s.ras = s.tid;
    }
    const venter = s.laster.some(
        (l) =>
            l.tilstand === 'venter' ||
            l.tilstand === 'gaar' ||
            (l.tilstand === 'ligger' && s.tid < l.landet + SLIPP + 0.8)
    );
    s.ferdig =
        s.ras !== null
            ? s.tid > s.ras + 2.4
            : !venter && s.tid > 2.8 && (s.uroe < 0.01 || s.tid > 15);
};

/** Hvor hardt hver bue skyver til sidene der den hviler, i kN. Positiv er mot høyre. */
export const skyv = (s: Sim) => {
    const ut: { sted: Punkt; kraft: number }[] = [];
    for (const d of s.deler) {
        if (loddrett(d)) continue;
        for (const ytre of [0, 1]) {
            const p = { x: 0, y: 0 };
            let trykk = 0;
            let kraft = 0;
            for (const f of s.fuger) {
                if (f.del !== d.id || f.slag !== 'ende' || f.slutt || (f.nr > 0 ? 1 : 0) !== ytre) {
                    continue;
                }
                const a = s.klosser[f.a];
                const nx = a.cos * f.nx - a.sin * f.ny;
                const ny = a.sin * f.nx + a.cos * f.ny;
                for (const j of f.fjaerer) {
                    const n = Math.max(0, j.kraft);
                    p.x += n * (a.x + a.cos * j.ax - a.sin * j.ay);
                    p.y += n * (a.y + a.sin * j.ax + a.cos * j.ay);
                    trykk += n;
                    kraft += j.kraft * nx - j.tverr * ny;
                }
            }
            if (trykk > 1) ut.push({ sted: { x: p.x / trykk, y: p.y / trykk }, kraft });
        }
    }
    return ut;
};

/**
 * Hvor hardt byggverket skyver til sidene når hele tyngden er på, i kilonewton. Måles mot vegger som ikke
 * gir etter. Ellers raser den flate buen før tallet er ferdig.
 */
export const fulltSkyv = (o: Oppsett): number => {
    const s = lagSim({ ...o, deler: o.deler.map((d) => (d.fast ? { ...d, t: 4 } : d)) });
    while (!s.ferdig) steg(s);
    return Math.max(0, ...skyv(s).map((v) => Math.abs(v.kraft)));
};
