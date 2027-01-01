// Høyde: alt du kan stå oppå som ikke er bakken, og alt du støter borti.
// Gulv, trapper, tak, steinheller, tårn og bygninger legger inn formene sine her.

/**
 * Noe du kan stå på: et dreid rektangel (eller en sirkel) i høyden `y`.
 * `hl` er halv lengde langs egen x, `hb` halv bredde langs egen z. Dreiningen er som i three.js.
 * Med `stig` er det en skråning: høyden går fra `y` ved egen -z til `y + stig` ved egen +z.
 */
export type Flate = {
    x: number;
    z: number;
    r: number;
    hl: number;
    hb: number;
    y: number;
    stig?: number;
    rund?: boolean;
    /** Fart rett opp når du lander her, som på en stor sopp. */
    sprett?: number;
};
/** Noe du støter borti. Uten `y0` og `y1` er det i veien uansett hvor høyt du er. */
export type Vegg = {
    x: number;
    z: number;
    hl: number;
    hb: number;
    r: number;
    /** Nederste og øverste punkt. Er føttene dine over `y1`, går du klar. */
    y0?: number;
    y1?: number;
    /** Rund i stedet for firkantet. Da er `hl` radien. */
    rund?: boolean;
    /** Ikke noe å holde seg fast i: rekkverk og blanke murer kan ikke klatres. */
    glatt?: boolean;
    /** En grunnmur du går oppå. Rommet over den er åpent. */
    sokkel?: boolean;
    /** Noe folk har bygd: hus, porter, boder og lykter. Det klatrer ingen i. */
    hus?: boolean;
    /** Grunnmuren under et hus folk bor i. Den går du opp på når den er lav nok. */
    trinn?: boolean;
    /** Låver, møller og lykter ute i landet. Du må hoppe mot veggen for å få tak. */
    hopp?: boolean;
    /** Under et trappetrinn. Veggen skal ikke strekkes opp til det som ligger over. */
    lav?: boolean;
    /** Det ligger et gulv oppå. Kommer du opp en trapp, går du rett over kanten. */
    over?: boolean;
};
export type Former = { flater?: Flate[]; vegger?: Vegg[] };

/** Navnene på det folk og monstre har bygd: byen, stedene, tomtene og leirene. */
const HUS = /^(by|sted|teig|leir)\b/;
const RUTE = 8,
    nr = (i: number, j: number) => i * 65536 + j;
/** Hvor høyt eleven stiger opp uten å hoppe. */
export const TRINN = 0.62;

export class Hoyder {
    private flater = new Map<number, Flate[]>();
    private vegger = new Map<number, Vegg[]>();
    private grupper = new Map<string, Former>();

    /** Setter inn alt som hører til én ting, eller bytter det ut. Tomt fjerner det. */
    sett(navn: string, f: Former | null) {
        const for_ = this.grupper.get(navn);
        if (for_) {
            this.ut(this.flater, for_.flater);
            this.ut(this.vegger, for_.vegger);
            this.grupper.delete(navn);
        }
        if (!f || !(f.flater?.length || f.vegger?.length)) return;
        this.grupper.set(navn, f);
        if (HUS.test(navn))
            for (const v of f.vegger ?? []) {
                v.hus = true;
                v.trinn = navn.startsWith('teig');
            }
        this.inn(this.flater, f.flater);
        this.inn(this.vegger, f.vegger);
    }
    har(navn: string) {
        return this.grupper.has(navn);
    }
    private ruter(q: { x: number; z: number; hl: number; hb: number; rund?: boolean }) {
        const d = q.rund ? q.hl : Math.hypot(q.hl, q.hb),
            l: number[] = [];
        for (let i = Math.floor((q.x - d) / RUTE); i <= Math.floor((q.x + d) / RUTE); i++)
            for (let j = Math.floor((q.z - d) / RUTE); j <= Math.floor((q.z + d) / RUTE); j++)
                l.push(nr(i, j));
        return l;
    }
    private inn<X extends Flate | Vegg>(m: Map<number, X[]>, l?: X[]) {
        for (const q of l ?? [])
            for (const k of this.ruter(q)) {
                const a = m.get(k);
                if (a) a.push(q);
                else m.set(k, [q]);
            }
    }
    private ut<X extends Flate | Vegg>(m: Map<number, X[]>, l?: X[]) {
        for (const q of l ?? [])
            for (const k of this.ruter(q)) {
                const a = m.get(k);
                if (!a) continue;
                const i = a.indexOf(q);
                if (i >= 0) a.splice(i, 1);
                if (!a.length) m.delete(k);
            }
    }
    /** Den høyeste flata som er under `y`, eller null. `r` gjør kantene litt snillere. */
    stotte(x: number, z: number, y: number, r = 0.18): number | null {
        const k = nr(Math.floor(x / RUTE), Math.floor(z / RUTE)),
            l = this.flater.get(k),
            w = this.vegger.get(k);
        let best: number | null = null;
        if (l)
            for (const f of l) {
                const h = hoydeI(f, x, z, r);
                if (h !== null && h <= y && (best === null || h > best)) best = h;
            }
        // Toppen av alt du kan støte borti, kan du også stå på.
        if (w)
            for (const v of w)
                if (
                    v.y1 !== undefined &&
                    v.y1 <= y &&
                    (best === null || v.y1 > best) &&
                    inniVegg(v, x, z, r)
                )
                    best = v.y1;
        return best;
    }
    /** Hvor hardt flata under deg kaster deg opp igjen, eller 0. */
    sprett(x: number, z: number, y: number) {
        const l = this.flater.get(nr(Math.floor(x / RUTE), Math.floor(z / RUTE)));
        if (l)
            for (const f of l) {
                if (!f.sprett) continue;
                const h = hoydeI(f, x, z, 0.2);
                if (h !== null && Math.abs(h - y) < 0.3) return f.sprett;
            }
        return 0;
    }
    /** Alle flatene over et punkt, til kameraet og byggingen. */
    *over(x: number, z: number): Generator<Flate> {
        const l = this.flater.get(nr(Math.floor(x / RUTE), Math.floor(z / RUTE)));
        if (l) for (const f of l) if (hoydeI(f, x, z, 0) !== null) yield f;
    }
    /** Skyver en rund figur ut av det den har havnet inni. `y` er føttene, `h` er høyden på figuren. */
    skyvUt(p: { x: number; z: number }, r: number, y: number, h = 1.7) {
        let traff = false;
        const l = this.vegger.get(nr(Math.floor(p.x / RUTE), Math.floor(p.z / RUTE)));
        if (l) for (const v of l) if (skyvFra(v, p, r, y, h)) traff = true;
        return traff;
    }
    /** Er punktet inni noe? Til kameraet og krukkene. */
    inni(x: number, y: number, z: number, r = 0) {
        const l = this.vegger.get(nr(Math.floor(x / RUTE), Math.floor(z / RUTE)));
        if (!l) return false;
        for (const v of l) {
            if (y < (v.y0 ?? -1e9) || y > (v.y1 ?? 1e9)) continue;
            if (inniVegg(v, x, z, r)) return true;
        }
        return false;
    }
    /**
     * Stenger noe for kameraet på vei fra høyden `for_` til `y`? Stolper, gjerder og annet tynt teller
     * ikke. Kameraet ser forbi dem. Flater høyere enn `tak` er tak og duker. De er så tykke som `tykk`, så
     * linsa ikke legger seg rett inntil dem.
     */
    sperrer(x: number, y: number, z: number, for_: number, tak = 1e9, tykk = 0.15) {
        const k = nr(Math.floor(x / RUTE), Math.floor(z / RUTE)),
            w = this.vegger.get(k),
            l = this.flater.get(k);
        if (w)
            for (const v of w) {
                if (y < (v.y0 ?? -1e9) - 0.1) continue;
                if (y > (v.y1 ?? 1e9) + 0.2) {
                    // Veggen slutter ved takskjegget. Loftet mellom den og taket stenger også.
                    if (
                        !v.sokkel &&
                        Math.min(v.hl, v.hb) > 1 &&
                        inniVegg(v, x, z, 0.25) &&
                        this.tak(x, y, z)
                    )
                        return true;
                    continue;
                }
                if (v.rund && v.hl < 0.6) continue;
                if (
                    !v.rund &&
                    Math.min(v.hl, v.hb) < 0.24 &&
                    (Math.max(v.hl, v.hb) < 0.8 || (v.y1 ?? 1e9) - (v.y0 ?? -1e9) < 1.7)
                )
                    continue;
                if (inniVegg(v, x, z, 0.25)) return true;
            }
        if (l)
            for (const f of l) {
                if (f.rund ? f.hl < 0.6 : Math.min(f.hl, f.hb) < 0.35) continue;
                const h = hoydeI(f, x, z, 0.1);
                if (h === null) continue;
                if ((for_ - h) * (y - h) <= 0 || (h > tak && Math.abs(y - h) < tykk)) return true;
            }
        return false;
    }
    /** Står det et hus, en mur eller en lang vegg mellom to steder? Boder, benker og stolper går du rundt selv. */
    stengt(ax: number, az: number, bx: number, bz: number, y: number, rest = 0) {
        const l = Math.hypot(bx - ax, bz - az);
        for (let d = 0.4; d < l - rest; d += 0.4) {
            const x = ax + ((bx - ax) * d) / l,
                z = az + ((bz - az) * d) / l;
            for (const v of this.vegger.get(nr(Math.floor(x / RUTE), Math.floor(z / RUTE))) ?? [])
                if (
                    y > (v.y0 ?? -1e9) &&
                    y < (v.y1 ?? 1e9) &&
                    Math.max(v.hl, v.hb) > (v.rund ? 1.6 : 1.4) &&
                    inniVegg(v, x, z, 0.1)
                )
                    return true;
        }
        return false;
    }
    /** Går streken mellom to punkter gjennom et skrått tak? Da er den over det i den ene enden og under i den andre. */
    gjennomTak(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
        const l = this.flater.get(nr(Math.floor(x1 / RUTE), Math.floor(z1 / RUTE)));
        if (l)
            for (const f of l) {
                if (!f.stig) continue;
                const a = hoydeI(f, x0, z0, 0.1),
                    b = hoydeI(f, x1, z1, 0.1);
                if (a !== null && b !== null && (y0 - a) * (y1 - b) <= 0) return true;
            }
        return false;
    }
    /** Er det et tak over punktet? */
    private tak(x: number, y: number, z: number) {
        for (const f of this.over(x, z)) if (hoydeI(f, x, z, 0)! > y - 0.3) return true;
        return false;
    }
    /** Står du mot en vegg som ser ut som noe å klatre i, men som er for glatt? */
    forGlatt(p: { x: number; z: number }, y: number) {
        const l = this.vegger.get(nr(Math.floor(p.x / RUTE), Math.floor(p.z / RUTE)));
        if (!l) return false;
        for (const v of l)
            if (v.glatt && !v.hus && y > (v.y0 ?? -1e9) - 0.6 && (v.y1 ?? 1e9) > y + 1.8)
                if (inniVegg(v, p.x, p.z, 0.5)) return true;
        return false;
    }
    /** Den nærmeste veggen du kan klatre i fra høyden `y`: hvor den er høyest, og hvilken vei den vender. */
    naer(p: { x: number; z: number }, r: number, y: number) {
        const l = this.vegger.get(nr(Math.floor(p.x / RUTE), Math.floor(p.z / RUTE)));
        if (!l) return null;
        let best = r,
            ut: { nx: number; nz: number; topp: number; hopp?: boolean; lav: boolean } | null =
                null;
        for (const v of l) {
            const lav = !!v.trinn && v.y1! - y < 0.9;
            if (
                v.glatt ||
                (v.hus && !lav) ||
                v.y1 === undefined ||
                y > v.y1 ||
                y < (v.y0 ?? -1e9) - 0.6
            )
                continue;
            const dx = p.x - v.x,
                dz = p.z - v.z;
            let nx = dx,
                nz = dz,
                d: number;
            if (v.rund) {
                const h = Math.hypot(dx, dz) || 1;
                d = h - v.hl;
                nx /= h;
                nz /= h;
            } else {
                const c = Math.cos(v.r),
                    s = Math.sin(v.r),
                    a = dx * c - dz * s,
                    b = dx * s + dz * c,
                    ua = a - Math.max(-v.hl, Math.min(v.hl, a)),
                    ub = b - Math.max(-v.hb, Math.min(v.hb, b));
                d = Math.hypot(ua, ub);
                if (d < 1e-4) continue;
                nx = (ua * c + ub * s) / d;
                nz = (-ua * s + ub * c) / d;
            }
            if (d > best) continue;
            best = d;
            ut = { nx, nz, topp: v.y1, hopp: v.hopp, lav };
        }
        return ut;
    }
}
const inniVegg = (v: Vegg, x: number, z: number, r: number) => {
    const dx = x - v.x,
        dz = z - v.z;
    if (v.rund) return Math.hypot(dx, dz) < v.hl + r;
    const c = Math.cos(v.r),
        s = Math.sin(v.r);
    return Math.abs(dx * c - dz * s) < v.hl + r && Math.abs(dx * s + dz * c) < v.hb + r;
};
export const hoydeI = (f: Flate, x: number, z: number, r: number): number | null => {
    const dx = x - f.x,
        dz = z - f.z;
    if (f.rund) return dx * dx + dz * dz < (f.hl + r) * (f.hl + r) ? f.y : null;
    const c = Math.cos(f.r),
        s = Math.sin(f.r),
        a = dx * c - dz * s,
        b = dx * s + dz * c;
    if (Math.abs(a) > f.hl + r || Math.abs(b) > f.hb + r) return null;
    if (!f.stig) return f.y;
    return f.y + f.stig * Math.min(1, Math.max(0, (b + f.hb) / (2 * f.hb)));
};
export const skyvFra = (v: Vegg, p: { x: number; z: number }, r: number, y: number, h: number) => {
    if (v.y1 !== undefined && y > v.y1 - (v.over ? TRINN - 0.02 : 0.12)) return false;
    if (v.y0 !== undefined && y + h < v.y0) return false;
    const dx = p.x - v.x,
        dz = p.z - v.z;
    if (v.rund) {
        const d = Math.hypot(dx, dz),
            m = v.hl + r;
        if (d >= m || d < 1e-4) return false;
        p.x = v.x + (dx / d) * m;
        p.z = v.z + (dz / d) * m;
        return true;
    }
    const c = Math.cos(v.r),
        s = Math.sin(v.r),
        a = dx * c - dz * s,
        b = dx * s + dz * c,
        na = Math.max(-v.hl, Math.min(v.hl, a)),
        nb = Math.max(-v.hb, Math.min(v.hb, b));
    let ua = a - na,
        ub = b - nb;
    const d = Math.hypot(ua, ub);
    if (d >= r) return false;
    if (d > 1e-5) {
        ua *= r / d;
        ub *= r / d;
        ua += na;
        ub += nb;
    } else {
        // Midt inni: ut den korteste veien.
        const ga = v.hl - Math.abs(a),
            gb = v.hb - Math.abs(b);
        ua = ga < gb ? Math.sign(a || 1) * (v.hl + r) : a;
        ub = ga < gb ? b : Math.sign(b || 1) * (v.hb + r);
    }
    p.x = v.x + ua * c + ub * s;
    p.z = v.z - ua * s + ub * c;
    return true;
};
