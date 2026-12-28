// Alt som glimter, brenner, ryker og spruter, og flatene krukkene legger på bakken.

import * as T from 'three';
import { ARTER, type Kryp } from '../regler/kryp';
import type { Stoffer } from '../regler/stoffer';
import { rutetall } from '../regler/tall';
import type { Krukke, Tingen } from '../regler/ting';
import { Mange, felles, fro, ny, rent, stoff } from './bygg';
import * as mod from './modeller';
import { HOYDE } from './monstre';

type Bit = {
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    liv: number;
    maks: number;
    s: number;
    g: number;
    c: T.Color;
    r: number;
    glo: boolean;
    sprett: boolean;
};
type Kast = {
    slag: Krukke;
    ax: number;
    ay: number;
    az: number;
    bx: number;
    by: number;
    bz: number;
    t: number;
    tid: number;
    framme: () => void;
};
type Loff = {
    t: Tingen;
    n: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    liv: number;
    mot: { x: number; y: number; z: number } | null;
    ta: () => void;
};
export const KRUKKEFARGE: Record<Krukke, string> = {
    ild: '#ff8a3c',
    olje: '#4a3a4e',
    is: '#8fe0ff',
    aate: '#e8576b',
    royk: '#c9c3dc',
    tau: '#e8c98a',
};
const F: Record<string, T.Color> = {};
export const farge = (c: string) => (F[c] ??= new T.Color(c));
const plate = (r: number, n: number, f: string) =>
    ny()
        .legg(new T.CylinderGeometry(r, r * 1.08, 0.07, n), f, 0, 0, 0)
        .geo();
const HVIT = new T.Color(1, 1, 1);

export class Effekter {
    readonly rot = new T.Group();
    private biter: Bit[] = [];
    private kast: Kast[] = [];
    private losse: Loff[] = [];
    private bitM: Mange;
    private gloM: Mange;
    private flamme: Mange;
    private is: Mange;
    private olje: Mange;
    private vann: Mange;
    private royk: Mange;
    private aate: Mange;
    private pinne: Mange;
    private tau: Mange;
    private krukke: Mange;
    private bak: Mange;
    private liv: Mange;
    private svidd: Mange;
    private ting: Partial<Record<Tingen, Mange>> = {};
    private vifter: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
    private bue: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>;
    private buetid = 0;
    private sikte: T.Mesh;
    private prikker: Mange;
    readonly brann: T.PointLight[] = [];
    private gulv: (x: number, z: number) => number;

    constructor(til: T.Object3D, gulv: (x: number, z: number) => number) {
        this.gulv = gulv;
        til.add(this.rot);
        const r = this.rot,
            klar = (o: number, c = '#ffffff') =>
                rent({ transparent: true, opacity: o, color: c, depthWrite: false });
        fro(5);
        this.bitM = new Mange(
            r,
            ny().legg(new T.OctahedronGeometry(0.5, 0), '!#ffffff').geo(),
            500,
            stoff(),
            false
        );
        this.gloM = new Mange(r, new T.OctahedronGeometry(0.5, 0), 500, rent(), false);
        const fl = ny()
            .legg(
                new T.ConeGeometry(0.36, 1.25, 6, 4),
                (_, y) =>
                    y < 0.2 ? '#fff0a0' : y < 0.5 ? '#ffc23c' : y < 0.85 ? '#ff8a2a' : '#f2502a',
                0,
                0.58,
                0
            )
            .legg(
                new T.ConeGeometry(0.2, 0.7, 5, 3),
                (_, y) => (y < 0.25 ? '#ffe07a' : '#ffa030'),
                0.24,
                0.32,
                0.12,
                0.1,
                0,
                -0.18
            )
            .geo();
        this.flamme = new Mange(r, fl, 420, rent({ vertexColors: true }), false);
        this.is = new Mange(
            r,
            ny()
                .legg(
                    new T.CylinderGeometry(0.7, 0.78, 0.1, 6),
                    (_, y) => (y > 0.03 ? '#d6f6ff' : '#8fd6f5'),
                    0,
                    0,
                    0
                )
                .kjegle(0.09, 0.26, 4, '#ffffff', 0.3, 0.12, 0.2)
                .geo(),
            420,
            stoff({ emissive: '#2f6a8a', emissiveIntensity: 0.55 }),
            false
        );
        this.olje = new Mange(
            r,
            plate(0.78, 8, '#2b2036'),
            420,
            stoff({ emissive: '#1a1024' }),
            false
        );
        this.vann = new Mange(r, plate(0.76, 8, '#5fb0e0'), 420, klar(0.6, '#7fc6ee'), false);
        this.svidd = new Mange(r, plate(0.74, 7, '#3a2f2c'), 500, klar(0.42, '#2b2220'), false);
        this.royk = new Mange(r, ny().kule(0.95, '!#ffffff').geo(), 420, stoffRoyk(), false);
        this.aate = new Mange(
            r,
            ny()
                .kule(0.24, '#c8404e', 0, 0.2, 0, 0, 0, 0, [1.2, 0.85, 0.9], 1)
                .kule(0.08, '#ffd8cf', 0.12, 0.33, 0.1, 0, 0, 0, 1, 0)
                .ror(0.05, 0.05, 0.6, 5, '#fff2dc', 0.2, 0.24, 0, 0, 0, 1.3)
                .geo(),
            20,
            stoff()
        );
        this.pinne = new Mange(
            r,
            ny().ror(0.05, 0.06, 0.6, 5, '#74492c', 0, 0.25, 0).geo(),
            60,
            stoff()
        );
        this.tau = new Mange(
            r,
            ny()
                .ror(0.035, 0.035, 1, 4, '#e8c98a', 0, 0, 0.5, Math.PI / 2)
                .geo(),
            30,
            stoff()
        );
        this.krukke = new Mange(r, mod.krukke(), 30, stoff());
        this.bak = new Mange(
            r,
            new T.PlaneGeometry(1.14, 0.17),
            40,
            rent({ color: '#241a33', depthTest: false, transparent: true }),
            false
        );
        this.liv = new Mange(
            r,
            new T.PlaneGeometry(1.06, 0.1).translate(0.53, 0, 0),
            40,
            rent({ depthTest: false, transparent: true }),
            false
        );
        this.bak.m.renderOrder = 20;
        this.liv.m.renderOrder = 21;
        this.prikker = new Mange(
            r,
            new T.OctahedronGeometry(0.09, 0),
            30,
            rent({ color: '#ffffff', transparent: true, opacity: 0.85 }),
            false
        );
        this.sikte = new T.Mesh(
            new T.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2),
            rent({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false })
        );
        this.sikte.renderOrder = 12;
        this.sikte.visible = false;
        this.bue = new T.Mesh(
            new T.RingGeometry(0.75, 1, 18, 1, Math.PI / 2 - 1.1, 2.2).rotateX(-Math.PI / 2),
            rent({ color: '#fff6dc', transparent: true, side: T.DoubleSide, depthWrite: false })
        );
        this.bue.visible = false;
        r.add(this.sikte, this.bue);
        for (let i = 0; i < 6; i++) {
            const m = new T.Mesh(vifteGeo(), vifteStoff());
            m.visible = false;
            m.frustumCulled = false;
            m.renderOrder = 6;
            r.add(m);
            this.vifter.push(m);
        }
        for (let i = 0; i < 2; i++) {
            const l = new T.PointLight('#ff8a3c', 0, 15, 1.7);
            this.brann.push(l);
            r.add(l);
        }
    }
    sprut(
        x: number,
        y: number,
        z: number,
        n: number,
        c: string | string[],
        o: {
            fart?: number;
            opp?: number;
            s?: number;
            liv?: number;
            g?: number;
            glo?: boolean;
            sprett?: boolean;
            spred?: number;
        } = {}
    ) {
        const {
            fart = 4,
            opp = 3.5,
            s = 0.16,
            liv = 0.6,
            g = 12,
            glo = false,
            sprett = true,
            spred = 0.2,
        } = o;
        for (let i = 0; i < n && this.biter.length < 480; i++) {
            const a = Math.random() * 6.283,
                v = fart * (0.35 + Math.random() * 0.65);
            this.biter.push({
                x: x + (Math.random() - 0.5) * spred,
                y: y + (Math.random() - 0.5) * spred,
                z: z + (Math.random() - 0.5) * spred,
                vx: Math.cos(a) * v,
                vy: opp * (0.4 + Math.random() * 0.8),
                vz: Math.sin(a) * v,
                liv: 0,
                maks: liv * (0.6 + Math.random() * 0.7),
                s: s * (0.6 + Math.random() * 0.8),
                g,
                c: farge(typeof c === 'string' ? c : c[i % c.length]),
                r: Math.random() * 6,
                glo,
                sprett,
            });
        }
    }
    kastKrukke(
        slag: Krukke,
        a: { x: number; y: number; z: number },
        b: { x: number; y: number; z: number },
        framme: () => void
    ) {
        const d = Math.hypot(b.x - a.x, b.z - a.z);
        this.kast.push({
            slag,
            ax: a.x,
            ay: a.y,
            az: a.z,
            bx: b.x,
            by: b.y,
            bz: b.z,
            t: 0,
            tid: 0.28 + d * 0.028,
            framme,
        });
    }
    /** En ting som spretter ut og flyr til den som plukker den opp. */
    slipp(t: Tingen, n: number, x: number, y: number, z: number, ta: () => void) {
        const a = Math.random() * 6.283;
        this.losse.push({
            t,
            n,
            x,
            y,
            z,
            vx: Math.cos(a) * 2.6,
            vy: 5 + Math.random() * 1.5,
            vz: Math.sin(a) * 2.6,
            liv: 0,
            mot: null,
            ta,
        });
    }
    slagbue(x: number, y: number, z: number, r: number, stor: number, vei: number) {
        const b = this.bue;
        b.position.set(x, y, z);
        b.rotation.set(vei === 3 ? -0.5 : 0, r + Math.PI, vei === 2 ? -0.25 : 0.25, 'YXZ');
        b.scale.setScalar(stor);
        b.visible = true;
        this.buetid = 0.16;
    }
    settSikte(
        p: {
            x: number;
            y: number;
            z: number;
            fx: number;
            fy: number;
            fz: number;
            r: number;
            c: string;
        } | null
    ) {
        this.sikte.visible = !!p;
        this.prikker.tom();
        if (p) {
            this.sikte.position.set(p.x, p.y + 0.12, p.z);
            this.sikte.scale.setScalar(p.r * (1 + 0.03 * Math.sin(felles.tid.value * 9)));
            (this.sikte.material as T.MeshBasicMaterial).color.set(p.c);
            const d = Math.hypot(p.x - p.fx, p.z - p.fz);
            for (let i = 1; i < 14; i++) {
                const t = (i + ((felles.tid.value * 3) % 1)) / 14;
                this.prikker.legg(
                    p.fx + (p.x - p.fx) * t,
                    p.fy + (p.y - p.fy) * t + Math.sin(t * Math.PI) * (0.8 + d * 0.17),
                    p.fz + (p.z - p.fz) * t,
                    0,
                    1 - t * 0.3
                );
            }
        }
        this.prikker.ferdig();
    }
    oppdater(
        dt: number,
        st: Stoffer,
        kryp: Kryp[],
        hoydeAv: (k: Kryp) => number,
        kam: T.Camera,
        meg: { x: number; y: number; z: number }
    ) {
        const t = felles.tid.value;
        /* biter */
        this.bitM.tom();
        this.gloM.tom();
        this.biter = this.biter.filter((b) => {
            b.liv += dt;
            if (b.liv > b.maks) return false;
            b.vy -= b.g * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.z += b.vz * dt;
            if (b.sprett) {
                const h = this.gulv(b.x, b.z);
                if (b.y < h + 0.05 && b.vy < 0) {
                    b.y = h + 0.05;
                    b.vy *= -0.35;
                    b.vx *= 0.6;
                    b.vz *= 0.6;
                }
            }
            const s = b.s * (1 - (b.liv / b.maks) ** 2);
            (b.glo ? this.gloM : this.bitM).legg(
                b.x,
                b.y,
                b.z,
                b.r + b.liv * 6,
                s,
                b.liv * 5,
                0,
                b.c
            );
            return true;
        });
        this.bitM.ferdig();
        this.gloM.ferdig();
        /* krukker i lufta */
        this.krukke.tom();
        this.kast = this.kast.filter((k) => {
            k.t += dt / k.tid;
            if (k.t >= 1) {
                const c = KRUKKEFARGE[k.slag];
                if (k.slag !== 'tau')
                    this.sprut(k.bx, k.by + 0.2, k.bz, 10, ['#c96f4b', '#e08a63'], {
                        fart: 4,
                        s: 0.15,
                    });
                this.sprut(k.bx, k.by + 0.3, k.bz, 14, c, {
                    fart: 5,
                    opp: 4,
                    s: 0.2,
                    glo: k.slag === 'ild',
                });
                k.framme();
                return false;
            }
            const d = Math.hypot(k.bx - k.ax, k.bz - k.az);
            this.krukke.legg(
                k.ax + (k.bx - k.ax) * k.t,
                k.ay + (k.by - k.ay) * k.t + Math.sin(k.t * Math.PI) * (0.8 + d * 0.17),
                k.az + (k.bz - k.az) * k.t,
                0,
                1,
                k.t * 11,
                0,
                farge(KRUKKEFARGE[k.slag])
            );
            return true;
        });
        this.krukke.ferdig();
        /* ting på vei til sekken */
        for (const k in this.ting) this.ting[k as Tingen]!.tom();
        this.losse = this.losse.filter((l) => {
            l.liv += dt;
            if (l.liv > 0.55) l.mot = meg;
            if (l.mot) {
                const f = Math.min(1, dt * (6 + (l.liv - 0.55) * 26));
                l.x += (l.mot.x - l.x) * f;
                l.y += (l.mot.y + 0.9 - l.y) * f;
                l.z += (l.mot.z - l.z) * f;
                if (Math.hypot(l.x - l.mot.x, l.z - l.mot.z) < 0.5) {
                    l.ta();
                    return false;
                }
            } else {
                l.vy -= 17 * dt;
                l.x += l.vx * dt;
                l.z += l.vz * dt;
                l.y = Math.max(this.gulv(l.x, l.z) + 0.1, l.y + l.vy * dt);
            }
            const m = (this.ting[l.t] ??= new Mange(this.rot, mod.tingmodell(l.t), 30, stoff()));
            for (let i = 0; i < Math.min(l.n, 3); i++)
                m.legg(l.x + i * 0.12, l.y + i * 0.2, l.z, l.liv * 5 + i, 0.9);
            return true;
        });
        for (const k in this.ting) this.ting[k as Tingen]!.ferdig();
        /* bakken */
        for (const m of [this.flamme, this.is, this.olje, this.vann, this.royk, this.svidd])
            m.tom();
        let b1x = 0,
            b1z = 0,
            bn = 0;
        for (const r of st.ruter.values()) {
            const u = rutetall(r.x, r.z, 1),
                v = rutetall(r.x, r.z, 2),
                x = r.x + 0.5 + (u - 0.5) * 0.3,
                z = r.z + 0.5 + (v - 0.5) * 0.3,
                y = this.gulv(x, z);
            const hx = (this.gulv(x + 0.6, z) - this.gulv(x - 0.6, z)) / 1.2,
                hz = (this.gulv(x, z + 0.6) - this.gulv(x, z - 0.6)) / 1.2;
            const flat = (m: Mange, liv: number, opp: number) => {
                const s = Math.min(1, liv * 1.5) * (0.92 + u * 0.25);
                m.legg(x, y + opp, z, 0, [s, 1, s], Math.atan(hz), -Math.atan(hx));
            };
            if (r.ild > 0) {
                const s =
                    Math.min(1, r.ild * 0.9) *
                    (r.olje > 0 ? 1.5 : 1) *
                    (0.75 + 0.25 * Math.sin(t * 13 + u * 20) + 0.15 * Math.sin(t * 29 + v * 9));
                this.flamme.legg(
                    x,
                    y - 0.05,
                    z,
                    u * 6 + t * 2,
                    [s * 1.05, s * (0.9 + 0.35 * Math.sin(t * 17 + v * 30)), s * 1.05],
                    Math.sin(t * 7 + u * 9) * 0.12,
                    Math.cos(t * 6 + v * 9) * 0.12
                );
                if (u < 0.35) this.flamme.legg(x + 0.3, y - 0.05, z - 0.25, u * 9, s * 0.6);
                if (Math.random() < dt * 0.7)
                    this.sprut(x, y + 0.7, z, 1, ['#ffb63c', '#ff7a2e'], {
                        fart: 0.6,
                        opp: 2.6,
                        s: 0.09,
                        g: -1.5,
                        liv: 1.1,
                        glo: true,
                        sprett: false,
                    });
                b1x += x;
                b1z += z;
                bn++;
                flat(this.svidd, r.ild, 0.012);
            } else if (r.gress > 0) flat(this.svidd, 1, 0.012);
            if (r.olje > 0) flat(this.olje, r.olje, 0.02);
            if (r.vann > 0) flat(this.vann, r.vann, 0.03);
            if (r.is > 0) flat(this.is, r.is, 0.035);
            if (r.royk > 0) {
                const s = Math.min(1, r.royk * 0.6) * (0.8 + u * 0.55);
                this.royk.legg(
                    x + Math.sin(t * 0.7 + u * 9) * 0.25,
                    y + 0.75 + v * 0.9 + Math.sin(t * 0.9 + v * 9) * 0.15,
                    z + Math.cos(t * 0.6 + v * 9) * 0.25,
                    u * 6 + t * 0.2,
                    s,
                    0,
                    0,
                    r.kald > 0 ? farge('#a9dcf5') : r.olje > 0 ? farge('#5a5068') : farge('#dcd6ea')
                );
            }
        }
        for (const m of [this.flamme, this.is, this.olje, this.vann, this.royk, this.svidd])
            m.ferdig();
        const l = this.brann[0];
        if (bn) l.position.set(b1x / bn, this.gulv(b1x / bn, b1z / bn) + 1.6, b1z / bn);
        l.intensity +=
            ((bn ? Math.min(60, 14 + bn * 2.2) : 0) * (0.85 + 0.15 * Math.sin(t * 21)) -
                l.intensity) *
            Math.min(1, dt * 9);
        /* åte og tau */
        this.aate.tom();
        this.pinne.tom();
        this.tau.tom();
        for (const a of st.aate) {
            this.aate.legg(a.x, this.gulv(a.x, a.z), a.z, a.id, 0.7 + a.igjen * 0.07, 0, 0);
            if (Math.random() < dt * 5)
                this.sprut(
                    a.x,
                    this.gulv(a.x, a.z) + 0.5,
                    a.z,
                    1,
                    a.stekt ? '#ffb27a' : a.olje ? '#5a4a66' : '#e8576b',
                    { fart: 0.3, opp: 1.3, g: -0.6, s: 0.1, liv: 1.3, sprett: false, glo: true }
                );
        }
        for (const a of st.tau) {
            const n = 6;
            for (const [x, z] of [
                [a.ax, a.az],
                [a.bx, a.bz],
            ])
                this.pinne.legg(x, this.gulv(x, z), z);
            for (let i = 0; i < n; i++) {
                const p = (q: number): [number, number, number] => {
                    const x = a.ax + ((a.bx - a.ax) * q) / n,
                        z = a.az + ((a.bz - a.az) * q) / n;
                    return [x, this.gulv(x, z) + 0.34 - Math.sin((q / n) * Math.PI) * 0.08, z];
                };
                const u = p(i),
                    v = p(i + 1),
                    dx = v[0] - u[0],
                    dy = v[1] - u[1],
                    dz = v[2] - u[2],
                    lg = Math.hypot(dx, dz);
                this.tau.legg(
                    u[0],
                    u[1],
                    u[2],
                    Math.atan2(dx, dz),
                    [1, 1, Math.hypot(lg, dy)],
                    -Math.atan2(dy, lg)
                );
            }
        }
        this.aate.ferdig();
        this.pinne.ferdig();
        this.tau.ferdig();
        /* varselflater og livsstriper */
        this.bak.tom();
        this.liv.tom();
        let vi = 0;
        kam.getWorldQuaternion(BLIKK);
        for (const k of kryp) {
            const a = ARTER[k.dyr];
            if (k.t === 'varsel' && vi < this.vifter.length) {
                const m = this.vifter[vi++],
                    rundt = k.dyr === 'kjempe' && k.slag === 1,
                    rekke = a.rekke * (rundt ? 0.95 : 1) + 0.2 + (rundt ? 0 : a.kast * 0.55);
                leggVifte(m, k.x, k.z, k.r, rekke, rundt ? Math.PI : a.vifte, this.gulv);
                m.material.uniforms.fylt.value = 1 - k.tid / a.varsel;
                m.visible = true;
            }
            if (k.t !== 'dod' && k.liv < k.maks && k.dyr !== 'kjempe') {
                const y = hoydeAv(k) + HOYDE[k.dyr];
                strek(this.bak, k.x, y, k.z, 0, 1);
                strek(
                    this.liv,
                    k.x,
                    y,
                    k.z,
                    -0.53,
                    k.liv / k.maks,
                    k.brenner > 0 ? farge('#ff8a3c') : farge('#ff5d73')
                );
            }
        }
        for (; vi < this.vifter.length; vi++) this.vifter[vi].visible = false;
        this.bak.ferdig();
        this.liv.ferdig();
        if (this.buetid > 0) {
            this.buetid -= dt;
            this.bue.material.opacity = Math.max(0, this.buetid / 0.16) * 0.85;
            this.bue.scale.multiplyScalar(1 + dt * 1.6);
            if (this.buetid <= 0) this.bue.visible = false;
        }
    }
    dispose() {
        this.rot.traverse((o) => {
            const m = o as T.Mesh;
            if (!m.isMesh) return;
            m.geometry.dispose();
            (m.material as T.Material).dispose();
        });
        this.rot.removeFromParent();
    }
}
const BLIKK = new T.Quaternion(),
    V = new T.Vector3(),
    M = new T.Matrix4(),
    S = new T.Vector3();
const strek = (
    m: Mange,
    x: number,
    y: number,
    z: number,
    dx: number,
    b: number,
    c: T.Color = HVIT
) => {
    if (m.m.count >= m.m.instanceMatrix.count) return;
    V.set(dx, 0, 0).applyQuaternion(BLIKK);
    m.m.setMatrixAt(m.m.count, M.compose(V.set(x + V.x, y + V.y, z + V.z), BLIKK, S.set(b, 1, 1)));
    m.m.setColorAt(m.m.count, c);
    m.m.count++;
};
const stoffRoyk = () =>
    stoff({
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        emissive: '#6a6480',
        emissiveIntensity: 0.35,
    });
const VN = 18,
    VR = 5;
const vifteGeo = () => {
    const g = new T.BufferGeometry(),
        ix: number[] = [],
        u: number[] = [];
    for (let r = 0; r <= VR; r++) for (let i = 0; i <= VN; i++) u.push(i / VN, r / VR);
    for (let r = 0; r < VR; r++)
        for (let i = 0; i < VN; i++) {
            const a = r * (VN + 1) + i,
                b = a + VN + 1;
            ix.push(a, b, a + 1, a + 1, b, b + 1);
        }
    g.setAttribute(
        'position',
        new T.BufferAttribute(new Float32Array((VN + 1) * (VR + 1) * 3), 3).setUsage(
            T.DynamicDrawUsage
        )
    );
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    return g;
};
const vifteStoff = () =>
    new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -40,
        uniforms: { fylt: { value: 0 } },
        vertexShader:
            'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec2 u; uniform float fylt;
 void main(){ float kant = max(smoothstep(.93, .97, u.y), max(smoothstep(.03, .0, u.x), smoothstep(.97, 1., u.x)));
 float inne = step(u.y, fylt); float a = .24 + .34 * inne + .5 * kant; gl_FragColor = vec4(mix(vec3(.95, .08, .1), vec3(1., .45, .2), kant), a);
 #include <colorspace_fragment>
 }`,
    });
const leggVifte = (
    m: T.Mesh,
    x: number,
    z: number,
    r: number,
    l: number,
    v: number,
    gulv: (x: number, z: number) => number
) => {
    const p = m.geometry.attributes.position as T.BufferAttribute;
    let n = 0;
    for (let q = 0; q <= VR; q++)
        for (let i = 0; i <= VN; i++) {
            const a = r + (i / VN - 0.5) * 2 * v,
                d = (q / VR) * l,
                px = x + Math.sin(a) * d,
                pz = z + Math.cos(a) * d;
            p.setXYZ(n++, px, gulv(px, pz) + 0.06, pz);
        }
    p.needsUpdate = true;
};
