// Tegner det som rører på seg på ryggen til trollungen: filten du kutter, hånda som klør, lusebolene, geita,
// trommehinna, snørrbobla og Øretvisten. Hva som skjer når, bestemmes i ../haug.ts.

import * as T from 'three';
import {
    AVSATT,
    BOL,
    FILT,
    FLETTER,
    FLETTESLAG,
    HANDA,
    KLOE,
    OREHULL,
    TROMME,
    VOKSET,
    flata,
} from '../regler/haug';
import { graver, type Kryp } from '../regler/kryp';
import { bland, klem, lagTilfeldig } from '../regler/tall';
import { GLO, felles, helt, stoff } from './bygg';
import { Flokk, dyrestoff } from './dyremodeller';
import { fg, glodende, myk, slange, toner } from './funnmodeller';
import { Myk } from './myk';
import * as unge from './unge';

const GULT = new T.Color('#ffd98a'),
    HVITT = new T.Color('#fff6dc'),
    GRONT = new T.Color('#d6ff5c'),
    F = new T.Color();
type P = { x: number; z: number };

/* ---------- formene ---------- */
/** Veven av hår på hver side av flettene. Den henger fra to hårtopper og er tykk som en vegg. */
const filten = () => {
    const b = myk(),
        r = lagTilfeldig(12);
    for (let i = 0; i < 74; i++) {
        const x = (i / 73 - 0.5) * 35,
            y0 = flata(x, FILT),
            h = (Math.abs(x) < 13 ? 3.7 : 2.6) + r() * 1.1,
            u = (r() - 0.5) * 1.7,
            z = (r() - 0.5) * 0.9;
        slange(
            b,
            [
                [x, y0 - 0.4, FILT + z],
                [x + u * 0.5, y0 + h * 0.5, FILT + z * 0.4 + (r() - 0.5) * 0.7],
                [x + u, y0 + h, FILT + z],
                [x + u * 1.7, y0 + h * 0.8, FILT + z * 1.6],
            ],
            0.3,
            0.06,
            (_, y) => toner('#84391f', i % 3 ? '#d9783c' : '#ffa85a', (y - y0) / h),
            7,
            5
        );
    }
    // Løkker som binder det sammen.
    for (let i = 0; i < 22; i++) {
        const x = (i / 21 - 0.5) * 30,
            y = flata(x, FILT) + 0.7 + r() * 2.4;
        slange(
            b,
            [
                [x - 1.6, y + r() * 0.5, FILT - 0.55],
                [x, y - 0.3, FILT - 0.8],
                [x + 1.6, y + r() * 0.5, FILT - 0.55],
            ],
            0.17,
            0.17,
            i % 2 ? '#8a4a30' : '#c57640',
            8,
            5
        );
    }
    return b.geo(0.2);
};
/** Et lusebol: en rosa, sint bule med hår rundt og hull i toppen. */
const bolet = () => {
    const b = myk();
    b.mal(
        new T.SphereGeometry(1.7, 16, 9),
        (_, y, __, n) => toner('#b34a5c', '#f0a08c', y / 1.3 + n * 0.2),
        0,
        -0.1,
        0,
        0,
        0,
        0,
        [1, 0.7, 1]
    );
    for (const [x, y, z, s] of [
        [0, 1.05, 0.1, 0.5],
        [0.9, 0.66, 0.5, 0.36],
        [-0.85, 0.7, 0.35, 0.36],
        [0.1, 0.72, -0.95, 0.38],
    ])
        b.kule(s, '#2a0f18', x, y, z, z * 0.5, 0, -x * 0.5, [1, 0.35, 1], 1);
    for (let i = 0; i < 12; i++) {
        const a = i * 0.524,
            q = 1.65 + (i % 2) * 0.2;
        slange(
            b,
            [
                [Math.sin(a) * q, -0.1, Math.cos(a) * q],
                [Math.sin(a) * (q + 0.15), 0.8, Math.cos(a) * (q + 0.15)],
                [Math.sin(a) * (q + 0.6), 1.15 + (i % 3) * 0.2, Math.cos(a) * (q + 0.6)],
            ],
            0.11,
            0.02,
            '#a85630',
            4,
            5
        );
    }
    return unge.bar(b.geo(0.2));
};
const voksen = () => {
    const b = myk();
    for (const [x, y, z, r] of [
        [0, 0.4, 0, 0.72],
        [0.7, 0.26, 0.2, 0.48],
        [-0.6, 0.22, 0.35, 0.44],
        [0.1, 0.95, -0.05, 0.4],
        [0.3, 0.2, -0.65, 0.42],
    ])
        b.mal(
            new T.SphereGeometry(r, 11, 8),
            (_, __, ___, n) => toner('#cf8f1c', '#ffe07a', 0.45 + n * 0.55),
            x,
            y,
            z,
            0,
            0,
            0,
            [1, 0.9, 1]
        );
    return unge.bar(b.geo(0.2));
};
/** Trommehinna: et stort, stramt skinn med ring rundt. */
const trommehinna = () => {
    const b = myk(),
        r = TROMME.r;
    b.mal(
        new T.CylinderGeometry(r, r * 1.04, 0.24, 40, 1),
        (x, _, z) => {
            const d = Math.hypot(x, z) / r,
                a = Math.abs(Math.sin(Math.atan2(x, z) * 5 + d * 4));
            return toner('#e8a48e', '#ffdcc0', 1 - d * 0.8).lerp(fg('#c0626a'), a < 0.12 ? 0.6 : 0);
        },
        0,
        0.1,
        0
    );
    b.mal(
        new T.TorusGeometry(r * 1.03, 0.34, 9, 44),
        (_, __, ___, n) => toner('#9c4654', '#e89a90', 0.5 + n * 0.5),
        0,
        0.12,
        0,
        Math.PI / 2
    );
    return unge.bar(b.geo(0));
};
const lysring = () => {
    const b = myk(),
        g = new T.TorusGeometry(TROMME.r * 0.72, 0.09, 6, 40).rotateX(Math.PI / 2);
    glodende(b, g, -1, 1, 0, 0.26, 0);
    glodende(
        b,
        new T.TorusGeometry(TROMME.r * 0.34, 0.07, 6, 30).rotateX(Math.PI / 2),
        -1,
        1,
        0,
        0.26,
        0
    );
    return unge.bar(b.geo(0));
};

/* ---------- Øretvisten ---------- */
const BRUN = '#5c1f14',
    ROD = '#a8432a',
    RAV = '#e0913c';
const skall = (r: number, l: number, h = 0.72) => {
    const b = myk();
    b.mal(
        new T.SphereGeometry(r, 16, 11),
        (x, y, _, n) =>
            toner(BRUN, ROD, 0.25 + n * 0.75).lerp(
                fg(RAV),
                Math.abs(x) > r * 0.78 || y < -r * 0.3 ? 0.6 : 0
            ),
        0,
        0,
        0,
        0,
        0,
        0,
        [1, h, l]
    );
    return b;
};
const tvisthode = () => {
    const b = skall(0.95, 0.95, 0.78);
    for (const s of [-1, 1]) {
        b.kule(0.42, '#1c0d10', s * 0.62, 0.3, 0.52, 0, 0, 0, 1, 1);
        b.kule(0.34, GLO, s * 0.69, 0.35, 0.68, 0, 0, 0, 1, 2);
        // Sinte bryn.
        b.boks(0.62, 0.13, 0.24, BRUN, s * 0.62, 0.68, 0.74, 0.3, 0, s * 0.5);
        // Følehorn.
        slange(
            b,
            [
                [s * 0.35, 0.5, 0.7],
                [s * 0.8, 1.5, 1.4],
                [s * 1.7, 1.9, 2.5],
                [s * 2.3, 1.2, 3.5],
            ],
            0.09,
            0.03,
            RAV,
            14,
            6
        );
        // Kjever som gnager.
        slange(
            b,
            [
                [s * 0.5, -0.25, 0.75],
                [s * 0.62, -0.3, 1.25],
                [s * 0.14, -0.3, 1.5],
            ],
            0.17,
            0.03,
            '#f0d9a8',
            6,
            6
        );
    }
    return unge.bar(b.geo(0.15));
};
const tangen = () => {
    const b = myk();
    for (const s of [-1, 1]) {
        slange(
            b,
            [
                [s * 0.35, 0, -0.1],
                [s * 1.35, 0.15, -1.1],
                [s * 1.45, 0.1, -2.3],
                [s * 0.24, -0.05, -3.35],
            ],
            0.36,
            0.07,
            (_, __, z) => toner(RAV, '#3a120c', -z / 3),
            14,
            8
        );
        for (let i = 0; i < 4; i++)
            b.kjegle(
                0.11,
                0.34,
                5,
                '#f0d9a8',
                s * (1.12 - i * 0.05),
                0.12,
                -1.1 - i * 0.42,
                0,
                0,
                s * 1.57
            );
    }
    return unge.bar(b.geo(0.1));
};
const beinet = () => {
    const b = myk();
    slange(
        b,
        [
            [0, 0, 0],
            [1, 0.75, 0.1],
            [1.75, 0.25, 0.2],
            [2.15, -0.75, 0.25],
        ],
        0.19,
        0.05,
        RAV,
        10,
        6
    );
    return unge.bar(b.geo(0.1));
};
export class Tvistmodell {
    readonly rot = new T.Group();
    private kropp = new T.Group();
    private hode = new T.Group();
    private ledd: T.Group[] = [];
    private tang = new T.Group();
    private bein: { g: T.Group; s: number; i: number }[] = [];
    private former: T.BufferGeometry[] = [];
    private mat: T.MeshLambertMaterial;
    private nede = 0;
    private dyp = 0;
    private fase = 0;
    constructor(til: T.Object3D) {
        this.mat = helt(stoff());
        const m = (g: T.BufferGeometry, til2: T.Object3D) => {
            const o = new T.Mesh(g, this.mat);
            o.castShadow = o.receiveShadow = true;
            o.frustumCulled = false;
            til2.add(o);
            this.former.push(g);
            return o;
        };
        this.rot.add(this.kropp);
        m(tvisthode(), this.hode);
        this.hode.position.set(0, 0.25, 2);
        this.kropp.add(this.hode);
        m(unge.bar(skall(1.15, 0.95).geo(0.15)), this.kropp).position.set(0, 0.2, 0.75);
        // Bakkroppen: fem ledd som henger i hverandre, så den kan krumme seg.
        let far: T.Object3D = this.kropp;
        for (let i = 0; i < 5; i++) {
            const g = new T.Group();
            g.position.set(0, i ? 0 : 0.2, i ? -0.78 : -0.35);
            m(unge.bar(skall([1.25, 1.32, 1.25, 1.08, 0.86][i], 0.62, 0.74).geo(0.15)), g);
            far.add(g);
            this.ledd.push(g);
            far = g;
        }
        m(tangen(), this.tang);
        this.tang.position.z = -0.6;
        far.add(this.tang);
        const g = beinet();
        for (let i = 0; i < 6; i++) {
            const s = i % 2 ? -1 : 1,
                q = new T.Group();
            m(g, q);
            q.scale.x = s;
            q.position.set(s * 0.85, -0.05, 1.2 - Math.floor(i / 2) * 0.85);
            q.rotation.y = s * (Math.floor(i / 2) - 1) * 0.45;
            this.kropp.add(q);
            this.bein.push({ g: q, s, i });
        }
        this.rot.visible = false;
        til.add(this.rot);
    }
    steg(dt: number, k: Kryp | undefined, y: number) {
        this.rot.visible = !!k;
        if (!k) return;
        const t = felles.tid.value,
            under = graver(k) && k.t === 'varsel',
            f = (v: number) => Math.min(1, dt * v),
            dod = k.t === 'dod' ? k.tid : 0,
            varsel = k.t === 'varsel' && !under ? 1 : 0;
        this.nede += ((k.t === 'nede' || dod ? 1 : 0) - this.nede) * f(9);
        // Ned på et øyeblikk, og opp igjen som en propp.
        this.dyp += ((under ? 1 : 0) - this.dyp) * f(under ? 7 : 22);
        const slag = k.t === 'slag' ? 1 : 0,
            hopp = graver(k) && slag ? Math.sin(klem(1 - k.tid / 0.3, 0, 1) * Math.PI) * 1.8 : 0;
        this.fase += dt * (k.fart * 14 + (this.nede > 0.5 ? 9 : 0));
        this.rot.position.set(k.x, y + 0.95 + hopp - this.dyp * 3.4, k.z);
        this.rot.rotation.set(0, k.r, 0);
        const s = 1.28 * (dod > 1.6 ? klem(1 - (dod - 1.6) / 0.5, 0.001, 1) : 1);
        this.rot.scale.setScalar(s);
        this.kropp.rotation.set(
            -this.dyp * 0.7 - hopp * 0.25 + Math.sin(this.fase * 0.5) * 0.02,
            0,
            this.nede * Math.PI + (this.nede > 0.5 && !dod ? Math.sin(t * 11) * 0.14 : 0)
        );
        this.kropp.position.y = this.nede * 0.25;
        // Tanga krummer seg over ryggen før han slår, som på en skorpion.
        const krum =
            bland(0.1 + Math.sin(t * 1.7) * 0.03, 0.42, varsel) - slag * 0.3 - this.nede * 0.15;
        this.ledd.forEach((g, i) => {
            g.rotation.x += ((i ? krum : krum * 0.4) - g.rotation.x) * f(slag ? 26 : 8);
            g.rotation.y = Math.sin(this.fase * 0.6 - i * 0.7) * 0.07;
        });
        this.tang.rotation.x = -0.1;
        const klipp = varsel
            ? Math.abs(Math.sin(t * 17)) * 0.25
            : Math.max(0, Math.sin(t * 2.3)) * 0.12;
        this.tang.scale.x = 1 + klipp - slag * 0.35;
        this.hode.rotation.set(
            Math.sin(t * 2.1) * 0.06 - varsel * 0.25,
            Math.sin(t * 1.3) * 0.12,
            0
        );
        for (const b of this.bein) {
            const a = this.fase + (b.i % 2 ? Math.PI : 0) + Math.floor(b.i / 2) * 2.1;
            b.g.rotation.z =
                b.s *
                (Math.max(0, Math.cos(a)) * 0.4 * (k.fart > 0.1 || this.nede > 0.5 ? 1 : 0.1));
            b.g.rotation.y =
                b.s * (Math.floor(b.i / 2) - 1) * 0.45 +
                Math.sin(a) * 0.3 * klem(k.fart + this.nede, 0, 1);
        }
        const hvit = k.t === 'dod' ? 0 : klem(k.truffet / 0.12, 0, 1),
            rod = varsel * (0.5 + 0.5 * Math.sin(t * 24));
        this.mat.color.setRGB(
            1 + hvit * 2.4 + rod * 0.6,
            1 + hvit * 2.4 - rod * 0.3,
            1 + hvit * 2.4 - rod * 0.4
        );
    }
    dispose() {
        for (const g of new Set(this.former)) g.dispose();
        this.mat.dispose();
    }
}

/* ---------- alt sammen ---------- */
export class Haugscene {
    readonly rot = new T.Group();
    private mat = stoff();
    private hud = helt(stoff({}, 'fast', 1, true));
    private vegg = stoff({}, 'vegg');
    private skinn: T.MeshLambertMaterial;
    private lys: Myk;
    private filt: T.Mesh;
    private fletter: { m: T.Mesh; liv: number; rist: number; t: number }[] = [];
    private bol: { m: T.Mesh; t: number }[] = [];
    private voks: T.Mesh[] = [];
    private haand = new T.Group();
    private skygge: T.Mesh;
    private boble: T.Mesh;
    private tromme: T.Mesh;
    private ring: T.Mesh;
    private dyr = dyrestoff();
    private flokk: Flokk;
    private former: T.BufferGeometry[] = [];
    /** Tauet fra hånda di til trollet. */
    readonly tvist: Tvistmodell;
    /** Der geita står, og hvor mye hun hopper av glede. */
    readonly geit = { x: -4.2, z: -6.6, y: 0, r: 0.6, s: 1.05 };
    geitehopp = 0;
    constructor(hoy: boolean) {
        const m = (g: T.BufferGeometry, til: T.Object3D, mat: T.Material = this.mat) => {
            const o = new T.Mesh(g, mat);
            o.castShadow = o.receiveShadow = true;
            til.add(o);
            this.former.push(g);
            return o;
        };
        this.lys = new Myk(this.rot, 300, { lys: true, kant: 0 });
        this.filt = m(filten(), this.rot, this.vegg);
        const fl = unge.flette(4.1);
        for (const p of FLETTER) {
            const o = m(fl, this.rot);
            o.position.set(p.x, flata(p.x, p.z) - 0.2, p.z + 0.3);
            o.scale.set(1.5, 1, 1.5);
            this.fletter.push({ m: o, liv: FLETTESLAG, rist: 0, t: -1 });
        }
        const bg = bolet();
        for (const p of BOL) {
            const o = m(bg, this.rot);
            o.position.set(p.x, flata(p.x, p.z), p.z);
            this.bol.push({ m: o, t: -1 });
        }
        const vg = voksen();
        for (const p of VOKSET) {
            const o = m(vg, this.rot);
            o.position.set(p.x, flata(p.x, p.z) - 0.1, p.z);
            o.rotation.y = p.x;
            this.voks.push(o);
        }
        m(unge.haanda(), this.haand, this.hud);
        m(unge.neglene(), this.haand);
        this.haand.visible = false;
        this.rot.add(this.haand);
        this.skygge = m(
            new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2),
            this.rot,
            new T.MeshBasicMaterial({
                color: '#1a0f1c',
                transparent: true,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -6,
                polygonOffsetUnits: -6,
            })
        );
        this.skygge.castShadow = this.skygge.receiveShadow = false;
        this.skygge.visible = false;
        this.boble = m(
            new T.SphereGeometry(1, 18, 12),
            this.rot,
            new T.MeshBasicMaterial({
                color: '#c9efb4',
                transparent: true,
                opacity: 0.55,
                depthWrite: false,
            })
        );
        this.boble.castShadow = false;
        this.skinn = helt(stoff());
        this.tromme = m(trommehinna(), this.rot, this.skinn);
        this.tromme.position.set(TROMME.x, 0, TROMME.z);
        this.ring = m(lysring(), this.rot);
        this.ring.position.copy(this.tromme.position);
        this.ring.castShadow = false;
        this.flokk = new Flokk(this.rot, 'geit', 1, this.dyr, hoy, !hoy);
        this.tvist = new Tvistmodell(this.rot);
    }
    /** Fletta er slått på. Med `kutt` ryker den. */
    slaaFlette(i: number, kutt: boolean, straks = false) {
        const q = this.fletter[i];
        q.rist = 1;
        if (kutt) q.t = straks ? 9 : 0;
    }
    private filttid = -1;
    aapneFilt(straks = false) {
        if (this.filttid >= 0) return;
        this.filttid = straks ? 9 : 0;
        this.fletter.forEach((q) => (q.t = q.t < 0 ? this.filttid : q.t));
    }
    knusBol(i: number, straks = false) {
        const q = this.bol[i];
        if (q.t < 0) q.t = straks ? 9 : 0;
    }
    taVoks(i: number, borte: boolean) {
        this.voks[i].visible = !borte;
    }
    /** Hånda. `y` er høyden over ryggen, `kroek` hvor mye fingrene krafser. Null er borte. */
    settHaand(p: (P & { y: number; r: number; krafs: number }) | null) {
        this.haand.visible = !!p;
        if (!p) return;
        const t = felles.tid.value;
        this.haand.position.set(
            p.x + Math.sin(p.r) * Math.sin(t * 23) * 0.9 * p.krafs,
            flata(p.x, p.z) + p.y,
            p.z + Math.cos(p.r) * Math.sin(t * 23) * 0.9 * p.krafs
        );
        this.haand.rotation.set(klem(p.y * 0.03, 0, 0.3), p.r, 0);
        this.haand.scale.setScalar(1.15);
    }
    /** Skyggen der hånda kommer til å lande, 0-1. */
    settSkygge(p: P | null, u = 0) {
        this.skygge.visible = !!p;
        if (!p) return;
        this.skygge.position.set(p.x, flata(p.x, p.z) + 0.25, p.z);
        this.skygge.scale.setScalar(KLOE.r * (0.35 + 0.65 * u));
        (this.skygge.material as T.MeshBasicMaterial).opacity = 0.2 + 0.45 * u;
    }
    /** Hvor mye trommehinna buler, og om den er klar. */
    private bul = 0;
    private bulfart = 0;
    drum() {
        this.bulfart = -9;
    }
    steg(
        dt: number,
        o: { jeg: P; klar: number; peker: P[]; tvist?: Kryp; snork: number; haandklar: boolean }
    ) {
        const l = this.lys,
            t = felles.tid.value,
            inni = o.jeg.z > 100;
        l.tom();
        // Det som er langt unna, slipper skjermkortet å tegne.
        this.filt.visible = !inni && this.filttid < 1.2;
        if (this.filttid >= 0 && this.filttid < 3) this.filttid += dt;
        if (this.filttid >= 0) {
            const u = klem(this.filttid / 1.2, 0, 1);
            this.filt.scale.set(1 + u * 0.5, 1 - u * u * 0.97, 1);
            this.filt.position.y = -u * u * 0.4;
        }
        for (const q of this.fletter) {
            q.rist = Math.max(0, q.rist - dt * 3);
            if (q.t >= 0) q.t += dt;
            const u = klem(q.t / 0.6, 0, 1);
            q.m.visible = !inni && u < 1;
            q.m.rotation.set(q.t >= 0 ? u * 1.4 : 0, 0, Math.sin(t * 40) * 0.12 * q.rist);
            q.m.scale.y = 1 - u * 0.5;
        }
        this.bol.forEach((q, i) => {
            if (q.t >= 0) q.t += dt;
            const u = klem(q.t / 0.25, 0, 1);
            q.m.visible = !inni && u < 1;
            q.m.scale.set(
                1 + u * 0.6,
                Math.max(0.02, 1 + Math.sin(t * 2.4 + i * 2) * 0.06 - u),
                1 + u * 0.6
            );
        });
        const puls = 0.5 + 0.5 * Math.sin(t * 4);
        for (const p of o.peker)
            for (let i = 0; i < 5; i++) {
                const u = (t * 0.6 + i * 0.2) % 1;
                l.legg(
                    p.x + Math.sin(i * 2.5 + t) * 0.8,
                    flata(p.x, p.z) + 0.4 + u * 2.8,
                    p.z + Math.cos(i * 2.5 + t) * 0.8,
                    0.14,
                    GULT,
                    Math.sin(u * Math.PI)
                );
            }
        for (let i = 0; i < VOKSET.length; i++)
            if (this.voks[i].visible && !inni) {
                const p = VOKSET[i];
                l.legg(p.x, flata(p.x, p.z) + 0.8, p.z, 1.5, GULT, 0.08 + 0.1 * puls);
            }
        if (o.haandklar && !inni) {
            l.legg(HANDA.x, flata(HANDA.x, HANDA.z) + 2.6, HANDA.z, 2.8, GULT, 0.25 + 0.25 * puls);
            l.legg(AVSATT.x, flata(AVSATT.x, AVSATT.z) + 1, AVSATT.z, 1.2, GULT, 0.2);
        }
        if (!inni) {
            // Det siver et grønt, ekkelt lys opp av øret.
            l.legg(
                OREHULL.x,
                flata(OREHULL.x, OREHULL.z) + 0.7,
                OREHULL.z,
                2.2 + puls * 0.4,
                GRONT,
                0.3
            );
            // Snørrbobla vokser når den puster ut, og krymper når den puster inn.
            const b = 0.5 + 0.5 * Math.sin(t * 1.15);
            this.boble.visible = o.snork > 0;
            this.boble.scale.setScalar(0.4 + 3.1 * b * o.snork);
            this.boble.position.set(2.4 + b * 1.4, -4.2 + b * 1.2, 81.5 + b * 2.4);
            l.legg(
                this.boble.position.x + b,
                this.boble.position.y + b * 1.4,
                81 + b,
                0.5 * b,
                HVITT,
                0.8
            );
        } else this.boble.visible = false;
        /* geita */
        this.geitehopp = Math.max(0, this.geitehopp - dt);
        this.flokk.tom();
        if (!inni) {
            const g = this.geit,
                h = this.geitehopp > 0 ? Math.abs(Math.sin(this.geitehopp * 9)) * 0.9 : 0,
                spis = Math.max(0, Math.sin(t * 0.5)) > 0.3 && !this.geitehopp ? 0.7 : 0;
            g.y = flata(g.x, g.z) + h;
            this.flokk.legg(g, [
                h ? Math.sin(t * 20) * 0.5 : 0,
                spis + Math.sin(t * 7) * 0.06 * spis,
                Math.sin(t * 0.7) * 0.4,
                0,
            ]);
        }
        this.flokk.ferdig();
        /* trommehinna */
        this.bulfart += (-this.bul * 260 - this.bulfart * 5) * dt;
        this.bul += this.bulfart * dt;
        this.tromme.visible = this.ring.visible = inni;
        this.tromme.scale.set(1, 1 + this.bul * 3, 1);
        this.tromme.position.y = this.bul * 0.6;
        this.ring.position.y = this.bul * 0.8;
        this.ring.visible = inni && o.klar >= 1;
        this.skinn.color.setScalar(0.62 + 0.38 * o.klar + (o.klar >= 1 ? 0.25 * puls : 0));
        if (inni && o.klar >= 1) {
            for (let i = 0; i < 16; i++) {
                const a = (i / 16) * Math.PI * 2 + t * 0.6;
                l.legg(
                    TROMME.x + Math.sin(a) * TROMME.r * 0.95,
                    0.5 + puls * 0.3,
                    TROMME.z + Math.cos(a) * TROMME.r * 0.95,
                    0.42,
                    GULT,
                    0.7
                );
            }
            l.legg(TROMME.x, 0.8, TROMME.z, TROMME.r * 1.05, F.copy(GULT), 0.3 + 0.2 * puls);
        }
        const k = o.tvist;
        this.tvist.steg(dt, inni ? k : undefined, k ? flata(k.x, k.z) : 0);
        if (inni && k && k.t !== 'dod' && !graver(k)) {
            const s = Math.sin(k.r),
                c = Math.cos(k.r);
            if (k.t !== 'nede')
                for (const u of [-0.88, 0.88])
                    l.legg(k.x + s * 3.5 + c * u, 1.75, k.z + c * 3.5 - s * u, 0.7, GRONT, 0.6);
            else
                for (let i = 0; i < 5; i++) {
                    const a = t * 4 + i * 1.257;
                    l.legg(
                        k.x + s * 2.6 + Math.sin(a) * 1.2,
                        3 + Math.sin(a * 2) * 0.15,
                        k.z + c * 2.6 + Math.cos(a) * 1.2,
                        0.34,
                        GULT,
                        1
                    );
                }
        }
        l.ferdig();
    }
    dispose() {
        this.lys.dispose();
        this.flokk.dispose();
        this.tvist.dispose();
        for (const g of new Set(this.former)) g.dispose();
        for (const m of [
            this.mat,
            this.hud,
            this.vegg,
            this.skinn,
            this.dyr,
            this.skygge.material,
            this.boble.material,
        ])
            (m as T.Material).dispose();
        this.rot.removeFromParent();
    }
}
