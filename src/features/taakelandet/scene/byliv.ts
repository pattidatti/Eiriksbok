// Livet i byen: folk som jobber, unger som løper rundt treet, og dyrene i gatene.
// Bare pynt. Ingen av dem lagres eller sendes til de andre elevene.

import * as T from 'three';
import { lagTilfeldig, vinkel } from '../regler/tall';
import { Mange, felles, kvalitet, ny, stoff } from './bygg';
import { BARNA, HJELPEPRAT, NAVNLANGT, hvemStaar } from '../regler/byfolk';
import type { By } from './by';
import { hentFolk } from '../hilsener';
import {
    drei,
    nyFigur,
    nyRolle,
    tilfeldigUtseende,
    type Figur,
    type Folk,
    type Utseende,
} from './figur';
import { navnPaa, navngi } from './navnelapper';
import { ROLLER, type Rolle } from './roller';
import { GROV, ball, dreid, slange, stang } from './former';

type Jeg = { x: number; y: number; z: number; fart: number };
type Arbeider = { id: string; f: Figur; slag: string; r: number; x: number; z: number; t: number };

/* ---------- dyrene ---------- */
/** Lager et dyr. Svake maskiner får en enklere utgave. */
export const enkel = (lag: () => T.BufferGeometry) => {
    GROV.paa = !kvalitet.hoy;
    const g = lag();
    GROV.paa = false;
    return g;
};
export const hone = () => {
    const b = ny();
    ball(b, 0.17, '!#ffffff', 0, 0.27, 0, 0, 0, 0, [0.85, 0.9, 1.15], 1);
    b.legg(new T.ConeGeometry(0.13, 0.3, 6), '!#e6d6cc', 0, 0.42, -0.19, -0.75, 0, 0, [0.6, 1, 1]);
    ball(b, 0.095, '!#ffffff', 0, 0.47, 0.15, 0, 0, 0, [0.9, 1.25, 0.9], 1);
    b.legg(new T.ConeGeometry(0.03, 0.08, 4), '#f2a63a', 0, 0.48, 0.26, Math.PI / 2);
    for (const [y, z, r] of [
        [0.59, 0.17, 0.034],
        [0.6, 0.125, 0.03],
        [0.42, 0.235, 0.028],
    ])
        ball(b, r, '#d8433c', 0, y, z, 0, 0, 0, [0.6, 1.2, 1], 0);
    for (const s of [-1, 1]) {
        ball(b, 0.016, '#2a2438', s * 0.07, 0.5, 0.2, 0, 0, 0, 1, 0);
        ball(b, 0.11, '!#d9c6ba', s * 0.13, 0.28, -0.02, 0.2, 0, 0, [0.35, 0.75, 1.15], 1);
        stang(b, [s * 0.06, 0.15, 0], [s * 0.06, 0, 0.02], 0.012, 0.012, '#f2a63a', 3);
    }
    return b.geo(0.2);
};
const katt = () => {
    // Sitter med halen rundt seg.
    const b = ny();
    dreid(
        b,
        [
            [0.14, 0],
            [0.17, 0.1],
            [0.13, 0.3],
            [0.09, 0.42],
            [0, 0.45],
        ],
        9,
        '!#ffffff',
        0,
        0,
        0,
        0,
        0,
        0,
        [0.9, 1, 1.15]
    );
    ball(b, 0.115, '!#ffffff', 0, 0.5, 0.07, 0, 0, 0, [1.05, 0.92, 1], 1);
    ball(b, 0.055, '#fff4e6', 0, 0.465, 0.155, 0, 0, 0, [1.1, 0.75, 0.8], 1);
    ball(b, 0.09, '#fff4e6', 0, 0.26, 0.09, 0, 0, 0, [0.9, 1.5, 0.8], 1);
    for (const s of [-1, 1]) {
        b.legg(
            new T.ConeGeometry(0.045, 0.1, 4),
            '!#ffffff',
            s * 0.07,
            0.61,
            0.06,
            0,
            0,
            -s * 0.25
        );
        ball(b, 0.02, '#4f9a5a', s * 0.05, 0.52, 0.165, 0, 0, 0, [1, 1.3, 0.6], 0);
        ball(b, 0.045, '#fff4e6', s * 0.06, 0.03, 0.16, 0, 0, 0, [0.9, 0.7, 1.3], 0);
    }
    b.boks(0.03, 0.02, 0.02, '#e58a8a', 0, 0.485, 0.2);
    slange(
        b,
        [
            [0, 0.06, -0.16],
            [0.18, 0.05, -0.12],
            [0.24, 0.05, 0.06],
            [0.12, 0.05, 0.2],
        ],
        0.035,
        0.025,
        '!#d8ccc4',
        6,
        5
    );
    return b.geo(0.15);
};
const hund = () => {
    const b = ny();
    slange(
        b,
        [
            [0, 0.42, -0.28],
            [0, 0.44, 0],
            [0, 0.46, 0.26],
        ],
        0.15,
        0.17,
        '#c98a4e',
        4,
        8,
        0
    );
    ball(b, 0.15, '#c98a4e', 0, 0.42, -0.26, 0, 0, 0, 1, 1);
    ball(b, 0.165, '#fff1dc', 0, 0.42, 0.25, 0, 0, 0, [0.95, 1, 0.95], 1);
    ball(b, 0.145, '#c98a4e', 0, 0.68, 0.4, 0, 0, 0, [1, 0.95, 1], 1);
    ball(b, 0.08, '#fff1dc', 0, 0.63, 0.54, 0, 0, 0, [0.9, 0.8, 1.2], 1);
    ball(b, 0.032, '#2a2438', 0, 0.665, 0.635, 0, 0, 0, [1.2, 0.9, 0.8], 0);
    b.boks(0.05, 0.015, 0.09, '#ef7f8e', 0, 0.575, 0.6, 0.4);
    for (const s of [-1, 1]) {
        ball(b, 0.02, '#2a2438', s * 0.062, 0.72, 0.52, 0, 0, 0, 1, 0);
        ball(b, 0.06, '#8a5a34', s * 0.14, 0.68, 0.36, 0, 0, s * 0.25, [0.45, 1.6, 0.9], 1);
        for (const z of [-0.27, 0.24]) {
            stang(b, [s * 0.09, 0.36, z], [s * 0.09, 0.03, z], 0.045, 0.035, '#c98a4e', 6);
            ball(b, 0.045, '#fff1dc', s * 0.09, 0.03, z + 0.02, 0, 0, 0, [1, 0.7, 1.3], 0);
        }
    }
    slange(
        b,
        [
            [0, 0.48, -0.38],
            [0, 0.62, -0.5],
            [0, 0.76, -0.47],
        ],
        0.045,
        0.025,
        '#c98a4e',
        4,
        5
    );
    ball(b, 0.035, '#fff1dc', 0, 0.78, -0.46, 0, 0, 0, 1, 0);
    dreid(
        b,
        [
            [0.135, 0],
            [0.135, 0.045],
        ],
        9,
        '#d2553d',
        0,
        0.53,
        0.32,
        0.6
    );
    return b.geo(0.15);
};
const due = () => {
    const b = ny();
    ball(b, 0.1, '!#ffffff', 0, 0.14, 0, -0.2, 0, 0, [0.85, 0.9, 1.5], 1);
    ball(b, 0.055, '!#b8c4dc', 0, 0.26, 0.12, 0, 0, 0, 1, 1);
    b.legg(new T.ConeGeometry(0.018, 0.05, 4), '#f2a63a', 0, 0.255, 0.185, Math.PI / 2);
    b.legg(new T.ConeGeometry(0.07, 0.18, 4), '!#c4cfe0', 0, 0.14, -0.2, -1.5, 0, 0, [1, 1, 0.3]);
    for (const s of [-1, 1]) ball(b, 0.012, '#2a2438', s * 0.045, 0.27, 0.14, 0, 0, 0, 1, 0);
    return b.geo(0.1);
};
const vinge = () => {
    const b = ny();
    b.legg(
        new T.ConeGeometry(0.13, 0.36, 4),
        '!#e4eaf4',
        0.18,
        0,
        0,
        0,
        0,
        -Math.PI / 2,
        [1, 1, 0.16]
    );
    return b.geo(0.05);
};

export type Dyr = {
    x: number;
    y: number;
    z: number;
    r: number;
    mx: number;
    mz: number;
    t: number;
    opp: number;
    farge: T.Color;
};
export const flytt = (d: Dyr, dt: number, fart: number) => {
    const dx = d.mx - d.x,
        dz = d.mz - d.z,
        l = Math.hypot(dx, dz);
    if (l < 0.15) return false;
    d.r += vinkel(d.r, Math.atan2(dx, dz)) * Math.min(1, dt * 9);
    const s = Math.min(l, fart * dt);
    d.x += (dx / l) * s;
    d.z += (dz / l) * s;
    return true;
};

/** Signe og Ragna ser like ut hver gang, også uten en egen rolle. */
const KLAER: Record<string, Utseende> = {
    klesbod: {
        kjole: '#8a5bd0',
        bukse: '#5a3f7c',
        hud: '#ecb98f',
        haar: '#d6752f',
        hode: 'fletter',
    },
    stall: {
        kjole: '#5f8a4c',
        bukse: '#6a5644',
        hud: '#f2c49e',
        haar: '#c4622f',
        hode: 'fletter',
    },
};

/** Da har de fleste i byen gått hjem. Bare smeden og gjestene på vertshuset er ute. */
export const erSent = (klokke: number) => klokke > 21.5 || klokke < 6;

export class Byliv {
    private folk: Arbeider[] = [];
    private unger: Figur[] = [];
    private honer: Dyr[] = [];
    private katter: Dyr[] = [];
    private duer: Dyr[] = [];
    private bikkje: Dyr;
    private m: Record<'hone' | 'katt' | 'hund' | 'due' | 'vinge', Mange>;
    private mat = stoff();
    private r = lagTilfeldig(7711);
    private H: number;
    private duehjem: [number, number] = [5.5, 8.5];
    private naer = false;
    /** Bildene til vinduene hentes når eleven nærmer seg byen. */
    private hentet = false;

    constructor(til: T.Object3D, by: By, H: number) {
        const r = this.r,
            d = (x: number, y: number, z: number, farge: string): Dyr => ({
                x,
                y,
                z,
                r: r() * 6.28,
                mx: x,
                mz: z,
                t: r() * 4,
                opp: 0,
                farge: new T.Color(farge),
            });
        this.H = H;
        this.m = {
            hone: new Mange(til, enkel(hone), 12, this.mat).hvert(),
            katt: new Mange(til, enkel(katt), 8, this.mat).hvert(),
            hund: new Mange(til, enkel(hund), 1, this.mat).hvert(),
            due: new Mange(til, enkel(due), 18, this.mat).hvert(),
            vinge: new Mange(til, vinge(), 36, this.mat, false),
        };
        for (const a of by.arbeid) {
            // Får en av dem sin egen rolle i roller.ts, brukes den.
            const id = a.hvem ?? a.rolle ?? '',
                f =
                    id in ROLLER
                        ? nyRolle(id as Rolle)
                        : nyFigur(KLAER[id] ?? tilfeldigUtseende(r)),
                hvem = hvemStaar(id);
            if (hvem) navngi(f, hvem);
            f.x = a.x;
            f.z = a.z;
            f.y = H + (a.y ?? 0);
            f.r = f.vilR = a.r;
            if (a.slag === 'smed') {
                f.holder = 'hammer';
                f.gjor = 'hamre';
            } else if (a.slag === 'sitte') f.gjor = 'sitte';
            else if (a.slag === 'feie') {
                f.gjor = 'feie';
                f.holder = 'kost';
            }
            this.folk.push({ id, f, slag: a.slag, r: a.r, x: a.x, z: a.z, t: r() * 5 });
        }
        for (let i = 0; i < 3; i++) {
            const f = nyFigur(tilfeldigUtseende(r));
            f.stor = 0.66 + i * 0.05;
            f.hode = (['fletter', 'krolle', 'kort'] as const)[i];
            navngi(f, { navn: BARNA[i], langt: NAVNLANGT.vanlig });
            f.x = Math.sin(i * 2) * 5;
            f.z = Math.cos(i * 2) * 5;
            f.y = H;
            this.unger.push(f);
        }
        const HONS = ['#fff6ea', '#d99a5a', '#b56a3a', '#fff6ea', '#8a7a86'];
        for (const [x, z] of by.honsegard)
            for (let i = 0; i < 4; i++)
                this.honer.push(
                    d(x + r() * 3 - 1.5, H, z + r() * 3 - 1.5, HONS[Math.floor(r() * 5)])
                );
        const KATT = ['#e39a4e', '#6a6478', '#f4ead8', '#4a4456', '#c9a47a'];
        by.katteplasser
            .slice(0, 7)
            .forEach(([x, y, z], i) => this.katter.push(d(x, y, z, KATT[i % 5])));
        const DUE = ['#eef2f8', '#aebbd2', '#c9d2e2', '#8f9db8'];
        for (let i = 0; i < 12; i++) {
            const a = r() * 6.28,
                l = Math.sqrt(r()) * 2.6;
            this.duer.push(
                d(
                    this.duehjem[0] + Math.sin(a) * l,
                    H,
                    this.duehjem[1] + Math.cos(a) * l,
                    DUE[i % 4]
                )
            );
        }
        this.bikkje = d(4, H, -4, '#ffffff');
    }
    /** Disse går ikke hjem for natta. Noen har stjålet fra dem. */
    vaakne = new Set<string>();
    /** Noe braker løs over byen, og alle duene letter. */
    skremDuene() {
        for (const q of this.duer) if (q.opp <= 0) q.opp = 0.001 + this.r() * 0.05;
    }
    /** Den som jobber her, og hvor hen står når alt er som vanlig. */
    hvem(id: string) {
        return this.folk.find((a) => a.id === id) ?? null;
    }
    /** Den av hjelperne du står nærmest, og hvor langt unna hen er. */
    hjelper(jeg: { x: number; z: number }) {
        let best: Arbeider | null = null,
            d = 2.2;
        for (const a of this.folk) {
            const l = Math.hypot(a.f.x - jeg.x, a.f.z - jeg.z);
            if (l >= d || !HJELPEPRAT[a.id]) continue;
            best = a;
            d = l;
        }
        return best && { id: best.id, f: best.f, d };
    }
    private boble: { f: Figur; igjen: number } | null = null;
    /** Hjelperen svarer med en snakkeboble. */
    prat(id: string, f: Figur) {
        const l = navnPaa(f);
        if (!l) return;
        if (this.boble) this.stille();
        l.sier = HJELPEPRAT[id];
        this.boble = { f, igjen: 3.5 };
    }
    private stille() {
        const l = this.boble && navnPaa(this.boble.f);
        if (l) l.sier = '';
        this.boble = null;
    }
    /** Embla er ute og tar imot deg. Da står det ingen ved ambolten. */
    private ute: (rolle: string) => boolean = () => false;
    steg(dt: number, jeg: Jeg, klokke: number, ute = this.ute) {
        this.ute = ute;
        if (this.boble && (this.boble.igjen -= dt) <= 0) this.stille();
        this.naer = Math.hypot(jeg.x, jeg.z) < 130;
        if (!this.naer) return;
        if (!this.hentet) {
            this.hentet = true;
            hentFolk();
        }
        const { H } = this,
            t = felles.tid.value,
            sent = erSent(klokke);
        for (const a of this.folk) {
            const { f } = a,
                d = Math.hypot(jeg.x - f.x, jeg.z - f.z);
            a.t -= dt;
            if (a.slag === 'smed' || a.slag === 'feie') {
                // Ser opp og vinker av og til.
                if (a.t < 0) a.t = 7 + this.r() * 6;
                f.gjor = d < 5 && a.t < 1.6 ? 'vinke' : a.slag === 'smed' ? 'hamre' : 'feie';
                f.vilR = f.gjor === 'vinke' ? Math.atan2(jeg.x - f.x, jeg.z - f.z) : a.r;
                if (a.slag === 'feie') {
                    const u = t * 0.16 + a.r;
                    f.x = a.x + Math.sin(u) * 2.4;
                    f.z = a.z + Math.cos(u * 0.7) * 1.8;
                    f.fart = 0.12;
                    f.fase += dt * 3;
                }
            } else if (a.slag !== 'sitte') {
                const ser =
                    d < 9 && Math.abs(vinkel(a.r, Math.atan2(jeg.x - f.x, jeg.z - f.z))) < 1.7;
                f.vilR = ser
                    ? Math.atan2(jeg.x - f.x, jeg.z - f.z)
                    : a.r + Math.sin(t * 0.3 + a.x) * 0.5;
                f.gjor = ser
                    ? d > 4.2
                        ? 'vinke'
                        : 'prate'
                    : Math.sin(t * 0.21 + a.z) > 0.3
                      ? 'prate'
                      : null;
            }
            drei(f, dt, 5);
        }
        // Ungene leker sisten rundt treet, og hunden løper etter.
        this.unger.forEach((f, i) => {
            const u = t * 0.62 + i * 0.42 + Math.sin(t * 0.7 + i * 2) * 0.22,
                R = 5.1 + Math.sin(t * 0.53 + i * 1.7) * 1.1,
                mx = Math.sin(u) * R,
                mz = Math.cos(u) * R,
                l = Math.hypot(mx - f.x, mz - f.z);
            if (sent) return;
            f.vilR = Math.atan2(mx - f.x, mz - f.z);
            const v = Math.min(l / Math.max(dt, 1e-3), 4.4);
            f.x += Math.sin(f.vilR) * v * dt;
            f.z += Math.cos(f.vilR) * v * dt;
            f.fart = v / 6.3;
            f.fase += dt * (6 + v * 2.2);
            drei(f, dt, 10);
        });
        const b = this.bikkje,
            etter = this.unger[2];
        b.mx = etter.x - Math.sin(etter.r) * 1.5;
        b.mz = etter.z - Math.cos(etter.r) * 1.5;
        b.opp = flytt(b, dt, 4.4) ? Math.abs(Math.sin(t * 11)) * 0.13 : 0;
        for (const h of this.honer) {
            const d = Math.hypot(jeg.x - h.x, jeg.z - h.z);
            if (d < 1.7 && h.opp < 0.4) {
                // Flakser unna.
                const a = Math.atan2(h.x - jeg.x, h.z - jeg.z) + this.r() - 0.5;
                h.mx = h.x + Math.sin(a) * 2.4;
                h.mz = h.z + Math.cos(a) * 2.4;
                h.opp = 1;
                h.t = 1.5;
            }
            h.opp = Math.max(0, h.opp - dt * 1.3);
            const gaar = flytt(h, dt, h.opp > 0 ? 3.4 : 0.7);
            if (!gaar && (h.t -= dt) < 0) {
                h.t = 1.5 + this.r() * 4;
                h.mx = h.x + this.r() * 2 - 1;
                h.mz = h.z + this.r() * 2 - 1;
            }
        }
        // Duene letter når du løper mot dem, tar en runde rundt treet og lander igjen.
        const [dx, dz] = this.duehjem,
            skremt = Math.hypot(jeg.x - dx, jeg.z - dz) < 5 && jeg.fart > 0.35;
        for (const q of this.duer) {
            if (skremt && q.opp <= 0) {
                q.opp = 0.001 + this.r() * 0.02;
                q.t = 0;
            }
            if (q.opp > 0) {
                q.opp += dt / (7 + (q.farge.r - 0.5) * 3);
                if (q.opp >= 1) {
                    q.opp = 0;
                    q.t = 2;
                }
                continue;
            }
            if (!flytt(q, dt, 0.5) && (q.t -= dt) < 0) {
                q.t = 1 + this.r() * 4;
                const a = this.r() * 6.28,
                    l = Math.sqrt(this.r()) * 2.8;
                q.mx = dx + Math.sin(a) * l;
                q.mz = dz + Math.cos(a) * l;
            }
        }
        void H;
    }
    tegn(folk: Folk, klokke: number) {
        const { m, H } = this,
            t = felles.tid.value,
            sent = erSent(klokke);
        for (const k of Object.values(m)) {
            k.m.visible = this.naer;
            k.tom();
        }
        if (!this.naer) return;
        // Dyr du ikke kan se, trenger ikke tegnes.
        const o = folk.oye,
            syn = kvalitet.hoy ? 60 : 32,
            borte = (p: { x: number; z: number }) => !!o && Math.hypot(p.x - o.x, p.z - o.z) > syn;
        for (const a of this.folk)
            if (
                this.ute(a.id)
                    ? false
                    : a.slag === 'smed' || !sent || a.slag === 'sitte' || this.vaakne.has(a.id)
            )
                folk.tegn(a.f);
        if (!sent) for (const f of this.unger) folk.tegn(f);
        this.honer.forEach((h, i) => {
            if (borte(h)) return;
            const pikk =
                h.opp > 0
                    ? 0
                    : Math.max(0, Math.sin(t * 2.3 + i * 1.9)) ** 3 *
                      (0.75 + 0.15 * Math.sin(t * 19));
            m.hone.legg(
                h.x,
                H + Math.sin(Math.min(1, h.opp) * Math.PI) * 0.5,
                h.z,
                h.r,
                [1, 1, 1],
                pikk,
                Math.sin(t * 9 + i) * 0.05,
                h.farge
            );
        });
        this.katter.forEach((k, i) => {
            if (borte(k)) return;
            const pust = 1 + Math.sin(t * 1.7 + i) * 0.015;
            m.katt.legg(
                k.x,
                k.y,
                k.z,
                k.r + Math.sin(t * 0.23 + i * 2) * 0.5,
                [1, pust, 1],
                0,
                0,
                k.farge
            );
        });
        const b = this.bikkje;
        if (!sent) m.hund.legg(b.x, H + b.opp, b.z, b.r, 1, b.opp * 1.6 - 0.05);
        this.duer.forEach((q, i) => {
            let { x, z, r } = q,
                y = H,
                rx = Math.max(0, Math.sin(t * 3 + i * 2.1)) ** 4 * 0.9,
                slag = 1.25;
            if (q.opp > 0) {
                // En vid sirkel rundt klokketårnet og ned igjen.
                const o = q.opp,
                    u = o * Math.PI * 2 + i * 0.25,
                    h = Math.sin(o * Math.PI),
                    R = h * (9 + (i % 4) * 1.3),
                    nx = q.x + Math.sin(u) * R,
                    nz = q.z + (Math.cos(u) - 1) * R * 0.8;
                r = Math.atan2(Math.cos(u), -Math.sin(u) * 0.8);
                x = nx;
                z = nz;
                y = H + h * (9 + (i % 5) * 0.8);
                rx = -0.15;
                slag = Math.sin(t * 21 + i) * 0.9;
            }
            m.due.legg(x, y, z, r, 1, rx, 0, q.farge);
            for (const s of [-1, 1]) {
                const c = Math.cos(r),
                    n = Math.sin(r);
                m.vinge.legg(
                    x + c * s * 0.05,
                    y + 0.19,
                    z - n * s * 0.05,
                    r + (s < 0 ? Math.PI : 0) + (q.opp > 0 ? 0 : s * 1.35),
                    q.opp > 0 ? 1 : 0.72,
                    0,
                    q.opp > 0 ? slag : -0.25,
                    q.farge
                );
            }
        });
        for (const k of Object.values(m)) k.ferdig();
    }
    dispose() {
        for (const k of Object.values(this.m)) k.m.geometry.dispose();
        this.mat.dispose();
    }
}
