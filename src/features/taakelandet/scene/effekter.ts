// Alt som glimter, brenner, ryker og spruter, og flatene krukkene legger på bakken.

import { bukken } from '../regler/bukk';
import * as T from 'three';
import {
    ARTER,
    blaaser,
    erLeder,
    rekkeAv,
    langt,
    soner,
    tryggeSoner,
    varseltid,
    type Kryp,
} from '../regler/kryp';
import type { Stoffer } from '../regler/stoffer';
import { klem, rutetall } from '../regler/tall';
import { TING, VAAPEN, type Krukke, type Tingen } from '../regler/ting';
import { Mange, egneFarger, felles, fro, kvalitet, ny, rent, stoff } from './bygg';
import { ball, dreid, lokk, slange, stang } from './former';
import { Flekker, Ild, Ildsted, type Ildfarge } from './ild';
import * as mod from './modeller';
import { tingmodell } from './tingdeler';
import { VAAPENDELER } from './vaapen';
import { FALL, hoydenTil } from './monstre';
import { Myk } from './myk';

/** Ei pil i lufta. Den følger målet, så den treffer selv om det flytter seg. */
type Pil = {
    x: number;
    y: number;
    z: number;
    til: () => { x: number; y: number; z: number };
    t: number;
    tid: number;
    framme?: () => void;
};
const BUESKJAER = new T.Color('#fff2c0');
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
const HVIT = new T.Color(1, 1, 1);

const STILLE = { x: 0, z: 0 };
export class Effekter {
    readonly rot = new T.Group();
    private biter: Bit[] = [];
    private kast: Kast[] = [];
    private skudd: Pil[] = [];
    private piler: Mange;
    private losse: Loff[] = [];
    private bitM: Mange;
    /** Gnister og andre små lys, og myke dotter av støv, damp og røyk. */
    private glo: Myk;
    private dotter: Myk;
    /** All ild i verden. */
    private ild: Ild;
    private flekker: Flekker;
    private isbiter: Mange;
    private bestilt: number[] = [];
    private aate: Mange;
    private pinne: Mange;
    private tau: Mange;
    private krukke: Mange;
    private bak: Mange;
    private liv: Mange;
    private ting: Partial<Record<Tingen, Mange>> = {};
    private tingmat = stoff();
    /** Der skjæret rundt ilden ligger: høyden i midten, der det skal ligge, og hvor bratt det er. */
    private skinnplass = new Map<string, [bunn: number, y: number, hx: number, hz: number]>();
    /**
     * Skjæret er ei flat skive. Den følger helningen så langt ut som den rekker, og løftes over det som
     * stikker opp. Ellers kuttet bakken den med en rett, skarp kant.
     */
    private skinn(x: number, z: number, s: number) {
        const bunn = this.gulv(x, z),
            navn = `${x.toFixed(1)},${z.toFixed(1)}`;
        let q = this.skinnplass.get(navn);
        if (!q || Math.abs(q[0] - bunn) > 0.05) {
            const d = s * 0.6,
                [a, b, c, e] = [
                    this.gulv(x + d, z),
                    this.gulv(x - d, z),
                    this.gulv(x, z + d),
                    this.gulv(x, z - d),
                ],
                // En vegg eller en stein rett ved siden av er ikke helning.
                hx = klem((a - b) / (2 * d), -0.6, 0.6),
                hz = klem((c - e) / (2 * d), -0.6, 0.6),
                over = Math.max(a - hx * d, b + hx * d, c - hz * d, e + hz * d) - bunn;
            q = [bunn, bunn + klem(over, 0, 0.45) + 0.1, hx, hz];
            if (this.skinnplass.size > 300) this.skinnplass.clear();
            this.skinnplass.set(navn, q);
        }
        this.flekker.legg('skinn', x, q[1], z, s, 1, q[2], q[3]);
    }
    private lagTing(t: Tingen) {
        return (this.ting[t] = new Mange(this.rot, tingmodell(t), 30, this.tingmat));
    }
    /** Lager det som kan falle på bakken, på forhånd, én ting om gangen. */
    *forbered() {
        for (const t of Object.keys(TING) as Tingen[])
            if (!this.ting[t]) yield void this.lagTing(t).ferdig();
    }
    /** Døde monstre som alt har løst seg opp. */
    private borte = new Set<number>();
    private vifter: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
    private bue: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    /** Stjerna som smeller når du treffer. */
    private smell: { x: number; y: number; z: number; t: number; s: number; r: number }[] = [];
    private sist = new Map<number, number>();
    private buetid = 0;
    private sikte: T.Mesh;
    private prikker: Mange;
    readonly brann: T.PointLight[] = [];
    private gulv: (x: number, z: number) => number;

    constructor(til: T.Object3D, gulv: (x: number, z: number) => number) {
        this.gulv = gulv;
        til.add(this.rot);
        const r = this.rot;
        fro(5);
        this.bitM = new Mange(
            r,
            // Et flak: ser ut som en flis, et blad eller en steinsplint, alt etter fargen.
            ny()
                .legg(
                    new T.OctahedronGeometry(0.5, 0),
                    '!#ffffff',
                    0,
                    0,
                    0,
                    0,
                    0.4,
                    0,
                    [1.15, 0.38, 0.72]
                )
                .geo(),
            500,
            stoff(),
            false
        );
        this.flekker = new Flekker(r);
        this.dotter = new Myk(r, 700, { kant: 0.05 });
        this.ild = new Ild(r);
        this.glo = new Myk(r, 520, { lys: true, kant: 0.15 });
        this.glo.m.renderOrder = 5;
        this.isbiter = new Mange(
            r,
            isbit(),
            160,
            stoff({ emissive: '#2f6a8a', emissiveIntensity: 0.5 }),
            false
        );
        this.aate = new Mange(r, kjottet(), 20, stoff());
        this.piler = new Mange(r, VAAPENDELER.pil0().geo(), 40, stoff(), false);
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
        this.bue = new T.Mesh(new T.PlaneGeometry(1, 1, 30, 1), buestoff());
        this.bue.frustumCulled = false;
        this.bue.renderOrder = 6;
        this.bue.visible = false;
        r.add(this.sikte, this.bue);
        for (let i = 0; i < 20; i++) {
            const m = new T.Mesh(vifteGeo(), vifteStoff());
            m.visible = false;
            m.frustumCulled = false;
            m.renderOrder = 6;
            r.add(m);
            this.vifter.push(m);
        }
        const l = new T.PointLight('#ff8a3c', 0, 15, 1.7);
        this.brann.push(l);
        r.add(l);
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
            /** Alt flyr mest denne veien, i meter i sekundet. */
            mot?: { x: number; z: number };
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
            mot = STILLE,
        } = o;
        for (let i = 0; i < n && this.biter.length < 480; i++) {
            const a = Math.random() * 6.283,
                v = fart * (0.35 + Math.random() * 0.65);
            this.biter.push({
                x: x + (Math.random() - 0.5) * spred,
                y: y + (Math.random() - 0.5) * spred,
                z: z + (Math.random() - 0.5) * spred,
                vx: Math.cos(a) * v + mot.x * (0.5 + Math.random() * 0.5),
                vy: opp * (0.4 + Math.random() * 0.8),
                vz: Math.sin(a) * v + mot.z * (0.5 + Math.random() * 0.5),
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
    skytPil(
        fra: { x: number; y: number; z: number },
        til: () => { x: number; y: number; z: number },
        framme?: () => void
    ) {
        const m = til(),
            d = Math.hypot(m.x - fra.x, m.y - fra.y, m.z - fra.z);
        this.skudd.push({ ...fra, til, t: 0, tid: Math.max(0.08, d / 34), framme });
    }
    private tegnPiler(dt: number) {
        this.piler.tom();
        this.skudd = this.skudd.filter((p) => {
            p.t += dt;
            const u = Math.min(1, p.t / p.tid),
                m = p.til(),
                dx = m.x - p.x,
                dy = m.y - p.y,
                dz = m.z - p.z,
                l = Math.hypot(dx, dz),
                // Litt bue på banen, mer jo lenger den skal.
                topp = Math.min(1.1, l * 0.04),
                x = p.x + dx * u,
                y = p.y + dy * u + Math.sin(u * Math.PI) * topp,
                z = p.z + dz * u,
                opp = dy + Math.cos(u * Math.PI) * Math.PI * topp;
            this.piler.legg(x, y, z, Math.atan2(dx, dz), 1.25, -Math.atan2(opp, l || 0.01));
            this.glo.legg(x - dx * 0.02, y, z - dz * 0.02, 0.09, BUESKJAER, 0.6);
            if (u < 1) return true;
            p.framme?.();
            return false;
        });
        this.piler.ferdig();
    }
    /** Alle ildsteder i nærheten. Spillet bytter ut lista når noe er bygd. */
    faste: T.Vector3[] = [];
    /** Tenner en flamme i neste bilde. Må bestilles på nytt hver gang. */
    ildsted(x: number, y: number, z: number, s = 1, farge: Ildfarge = 0) {
        if (this.bestilt.length < 200) this.bestilt.push(x, y, z, s, farge);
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
    /** Buen etter våpenet. `vei` 1 er fra høyre, 2 fra venstre, 3 ovenfra og 4 hele veien rundt. */
    slagbue(
        x: number,
        y: number,
        z: number,
        r: number,
        stor: number,
        vei: number,
        /** Trinnet på våpenet. Buen har den samme fargen som det. */
        vaapen = 0
    ) {
        const b = this.bue,
            u = b.material.uniforms;
        b.position.set(x, y + (vei === 3 ? 0.25 : 0), z);
        b.rotation.set(
            vei === 3 ? 0 : -0.06,
            r,
            vei === 3 ? 1.12 : vei === 2 ? -0.28 : vei === 1 ? 0.28 : 0,
            'YXZ'
        );
        b.scale.setScalar(stor);
        u.spenn.value = vei === 4 ? 6.283 : vei === 3 ? 2.7 : 2.75;
        u.midt.value = vei === 3 ? 0.55 : 0;
        u.vei.value = vei === 1 || vei === 4 ? 1 : -1;
        u.farge.value.set(VAAPEN[vaapen].bue);
        b.visible = true;
        this.buetid = BUETID;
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
        this.glo.tom();
        this.dotter.tom();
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
            const u = b.liv / b.maks,
                s = b.s * (1 - u ** 2);
            if (b.glo) {
                // En lysende prikk som blir en strek når den er rask.
                const v = Math.hypot(b.vx, b.vy, b.vz);
                this.glo.legg(b.x, b.y, b.z, s * 0.8, b.c, 0.95, {
                    lang: 1 + Math.min(1.2, v * 0.1),
                    glo: 1,
                });
            } else if (b.g <= 5) {
                // Støv og damp: vokser og blir borte.
                this.dotter.legg(b.x, b.y, b.z, b.s * (1.3 + u * 3.2), b.c, 0.62 * (1 - u) ** 1.4, {
                    r: b.r,
                });
            } else this.bitM.legg(b.x, b.y, b.z, b.r + b.liv * 6, s, b.liv * 5, 0, b.c);
            return true;
        });
        this.bitM.ferdig();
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
            const m = this.ting[l.t] ?? this.lagTing(l.t);
            for (let i = 0; i < Math.min(l.n, 3); i++)
                m.legg(l.x + i * 0.12, l.y + i * 0.2, l.z, l.liv * 5 + i, 0.9);
            return true;
        });
        for (const k in this.ting) this.ting[k as Tingen]!.ferdig();
        /* bakken */
        const { ild, flekker, isbiter, dotter } = this;
        ild.tom();
        flekker.tom();
        isbiter.tom();
        let b1x = 0,
            b1z = 0,
            bn = 0;
        for (const r of st.ruter.values()) {
            const u = rutetall(r.x, r.z, 1),
                v = rutetall(r.x, r.z, 2),
                x = r.x + 0.5 + (u - 0.5) * 0.4,
                z = r.z + 0.5 + (v - 0.5) * 0.4,
                y = this.gulv(x, z),
                hx = (this.gulv(x + 0.6, z) - this.gulv(x - 0.6, z)) / 1.2,
                hz = (this.gulv(x, z + 0.6) - this.gulv(x, z - 0.6)) / 1.2,
                stor = 0.98 + u * 0.3;
            if (r.ild > 0) {
                const kraft = Math.min(1, r.ild * 0.9),
                    s = kraft * (r.olje > 0 ? 1.45 : 1) * (0.74 + 0.5 * v);
                ild.legg(x, y - 0.04, z, s, u, Math.min(1, kraft * 2), 0.9 + 0.3 * v, 0.55);
                // Én tung røyksky for hver fjerde rute er nok til at det ser ut som det ryker.
                if (u < 0.26) {
                    const f = (t * 0.34 + v) % 1;
                    dotter.legg(
                        x + Math.sin(f * 4 + u * 9) * 0.3 + f * 0.7,
                        y + 1.1 + f * 2.7,
                        z,
                        0.4 + f * 1.1,
                        ROYK[r.olje > 0 ? 1 : 0],
                        0.42 * kraft * Math.min(1, f * 5) * (1 - f),
                        { r: u * 6 + f }
                    );
                }
                if (Math.random() < dt * 0.8)
                    this.sprut(x, y + 0.7, z, 1, ['#ffb63c', '#ff7a2e'], {
                        fart: 0.7,
                        opp: 2.8,
                        s: 0.075,
                        g: -1.5,
                        liv: 1.2,
                        glo: true,
                        sprett: false,
                    });
                b1x += x;
                b1z += z;
                bn++;
                flekker.legg('svidd', x, y + 0.03, z, stor * 1.3, kraft, hx, hz, 1);
                if (v < 0.25) this.skinn(x, z, 4.2 * kraft);
            } else if (r.gress > 0)
                flekker.legg('svidd', x, y + 0.03, z, stor * 1.25, 1, hx, hz, 0);
            if (r.olje > 0)
                flekker.legg(
                    'olje',
                    x,
                    y + 0.035,
                    z,
                    stor * 1.42,
                    Math.min(1, r.olje * 1.5),
                    hx,
                    hz
                );
            if (r.vann > 0)
                flekker.legg(
                    'vann',
                    x,
                    y + 0.04,
                    z,
                    stor * 1.42,
                    Math.min(1, r.vann * 1.5),
                    hx,
                    hz
                );
            if (r.is > 0) {
                const k = Math.min(1, r.is * 1.5);
                flekker.legg('is', x, y + 0.045, z, stor * 1.45, k, hx, hz);
                if (u < 0.34) isbiter.legg(x, y - 0.03, z, v * 6.28, k * (0.55 + v * 0.7));
            }
            if (r.royk > 0) {
                const s = Math.min(1, r.royk * 0.6),
                    c = r.kald > 0 ? FROST : r.olje > 0 ? ROYK[1] : DIS;
                for (let k = 0; k < 2; k++)
                    dotter.legg(
                        x + Math.sin(t * 0.5 + u * 9 + k * 3) * 0.45,
                        y + 0.55 + (k ? 1.05 : 0) + v * 0.6 + Math.sin(t * 0.8 + v * 9 + k) * 0.15,
                        z + Math.cos(t * 0.45 + v * 9 + k * 2) * 0.45,
                        s * (1.35 + u * 0.7 - k * 0.2),
                        c,
                        0.5 * s,
                        { r: u * 6 + t * (k ? 0.12 : -0.1) }
                    );
            }
        }
        // Bål, smier og fakler som er nær nok til å ses.
        const kx = kam.position.x,
            kz = kam.position.z;
        for (const p of this.faste)
            if (p instanceof Ildsted && (p.x - kx) ** 2 + (p.z - kz) ** 2 < 130 * 130)
                this.ildsted(p.x, p.y - p.ned, p.z, p.s, p.farge);
        for (let i = 0; i < this.bestilt.length; i += 5) {
            const [x, y, z, s] = this.bestilt.slice(i, i + 4),
                farge = this.bestilt[i + 4] as Ildfarge,
                u = Math.abs((x * 0.37 + z * 0.71) % 1);
            ild.legg(x, y, z, s, u, 1, 1, 1, farge);
            if (s > 0.35 && !farge) this.skinn(x, z, 2.2 + s * 2.6);
            // To mindre tunger foran og bak gjør bålet rundt.
            if (s > 0.55) {
                ild.legg(x + 0.26 * s, y, z + 0.18 * s, s * 0.62, u + 0.31, 1, 1, 0, farge);
                ild.legg(x - 0.24 * s, y, z - 0.2 * s, s * 0.68, u + 0.67, 1, 1, 0, farge);
            }
            if (s < 0.3 || (x - kx) ** 2 + (z - kz) ** 2 > 55 * 55) continue;
            for (let k = 0; k < 4; k++) {
                const f = (t * 0.26 + k / 4 + u) % 1;
                dotter.legg(
                    x + Math.sin(f * 5 + k + u * 9) * 0.16 * s + f * f * 0.9,
                    y + (1.2 + f * 3) * s,
                    z + f * f * 0.3,
                    (0.22 + f * 0.85) * s,
                    ROYK[0],
                    0.36 * Math.min(1, f * 5) * (1 - f),
                    { r: k + f * 2 }
                );
            }
            if (Math.random() < dt * 2.2 * s)
                this.sprut(x, y + 0.6 * s, z, 1, ['#ffc24a', '#ff8a3c'], {
                    fart: 0.5,
                    opp: 2.3,
                    s: 0.06,
                    g: -1.2,
                    liv: 1.4,
                    glo: true,
                    sprett: false,
                });
        }
        this.bestilt.length = 0;
        this.smell = this.smell.filter((h) => {
            h.t += dt / 0.2;
            const f = 1 - h.t;
            if (f <= 0) return false;
            this.glo.legg(h.x, h.y, h.z, h.s * (0.55 + h.t * 0.5), HVIT, f * f);
            for (let i = 0; i < 4; i++)
                this.glo.legg(h.x, h.y, h.z, h.s * 0.09 * f, i % 2 ? GULT : HVIT, 1, {
                    r: h.r + i * 0.785,
                    lang: (i % 2 ? 8 : 13) * (0.6 + h.t),
                    glo: 1,
                });
            return true;
        });
        ild.ferdig();
        flekker.ferdig();
        isbiter.ferdig();
        this.tegnPiler(dt);
        this.glo.ferdig();
        dotter.ferdig();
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
            if (k.t === 'varsel' && langt(k)) {
                // Stedene det kommer til å treffe, og de grønne flekkene der du går fri.
                const fylt = 1 - k.tid / varseltid(k);
                for (const [q, trygg] of [
                    ...soner(k).map((q) => [q, 0] as const),
                    ...tryggeSoner(k).map((q) => [q, 1] as const),
                ]) {
                    if (vi >= this.vifter.length) break;
                    const m = this.vifter[vi++],
                        kant = trygg ? 0 : 0.2,
                        loft = trygg ? 0.05 : 0;
                    if (q.form === 'bane') leggBane(m, q.x, q.z, q.v, q.l, q.b + kant, this.gulv);
                    else if (q.form === 'vifte')
                        leggVifte(m, q.x, q.z, q.v, q.l + kant, q.halv, this.gulv);
                    else
                        leggVifte(
                            m,
                            q.x,
                            q.z,
                            0,
                            q.r + kant,
                            Math.PI,
                            this.gulv,
                            (q.hull ?? 0) / (q.r + kant),
                            loft
                        );
                    m.material.uniforms.fylt.value = fylt;
                    m.material.uniforms.trygg.value = trygg;
                    m.renderOrder = trygg ? 7 : 6;
                    m.visible = true;
                }
            } else if (k.t === 'varsel' && !blaaser(k) && vi < this.vifter.length) {
                const m = this.vifter[vi++],
                    rundt = k.dyr === 'kjempe' && k.slag === 1,
                    rekke = rekkeAv(k) * (rundt ? 0.95 : 1) + 0.2 + (rundt ? 0 : a.kast * 0.55);
                m.material.uniforms.trygg.value = 0;
                leggVifte(m, k.x, k.z, k.r, rekke, rundt ? Math.PI : a.vifte, this.gulv);
                m.material.uniforms.fylt.value = 1 - k.tid / varseltid(k);
                m.visible = true;
            }
            // Monsteret løser seg opp i mørke dotter og noen lysende prikker som stiger.
            // Et nytt treff: en stjerne som smeller, størst på det første bildet.
            if (k.truffet > (this.sist.get(k.id) ?? 0) + 0.02) {
                const h = hoydenTil(k),
                    mot = Math.atan2(meg.x - k.x, meg.z - k.z);
                this.smell.push({
                    x: k.x + Math.sin(mot) * a.r * 0.8,
                    y: hoydeAv(k) + Math.min(1.5, h * 0.42),
                    z: k.z + Math.cos(mot) * a.r * 0.8,
                    t: 0,
                    s: 0.75 + a.r * 0.35,
                    r: Math.random() * 3,
                });
            }
            this.sist.set(k.id, k.truffet);
            if (k.t !== 'dod') this.borte.delete(k.id);
            // Bukkene er ikke borte. De bader.
            else if (!bukken(k) && k.tid >= FALL[k.dyr].los && !this.borte.has(k.id)) {
                this.borte.add(k.id);
                const st = hoydenTil(k) * 0.42,
                    y = hoydeAv(k) + st * 0.5,
                    n = k.dyr === 'kjempe' ? 3 : 1;
                this.sprut(k.x, y, k.z, 14 * n, ['#4a3b6e', '#6d5a99', '#352a52', '#8f7bb8'], {
                    fart: 2.6 * st,
                    opp: 1.5 * st,
                    s: 0.34 * st,
                    g: 0.5,
                    liv: 0.75,
                    sprett: false,
                    spred: st,
                });
                this.sprut(k.x, y, k.z, 9 * n, ['#ffe9a8', '#c9a6ff'], {
                    fart: 1.4 * st,
                    opp: 3.2,
                    s: 0.09 + st * 0.03,
                    g: -1,
                    liv: 1.3,
                    sprett: false,
                    glo: true,
                    spred: st,
                });
            }
            if (
                k.dyr !== 'kjempe' &&
                k.verv !== 'bruse' &&
                (k.liv < k.maks ? k.t !== 'dod' : KAMP.includes(k.t))
            ) {
                // Stripa er like bred som dyret, så en flokk ikke blir én lang strek.
                const y = hoydeAv(k) + hoydenTil(k),
                    bredde = k.dyr === 'troll' ? 1.2 : erLeder(k) ? 1.1 : 0.62;
                strek(this.bak, k.x, y, k.z, 0, 1, bredde);
                strek(
                    this.liv,
                    k.x,
                    y,
                    k.z,
                    -0.53,
                    k.liv / k.maks,
                    bredde,
                    k.brenner > 0 ? farge('#ff8a3c') : farge('#ff5d73')
                );
            }
        }
        for (; vi < this.vifter.length; vi++) this.vifter[vi].visible = false;
        this.bak.ferdig();
        this.liv.ferdig();
        if (this.buetid > 0) {
            this.buetid -= dt;
            this.bue.material.uniforms.t.value = 1 - Math.max(0, this.buetid) / BUETID;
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
/** Er den etter deg, ser du livet dens også før du har truffet. */
const KAMP = ['jag', 'varsel', 'slag', 'pust'];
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
    s: number,
    c: T.Color = HVIT
) => {
    if (m.m.count >= m.m.instanceMatrix.count) return;
    V.set(dx * s, 0, 0).applyQuaternion(BLIKK);
    M.compose(V.set(x + V.x, y + V.y, z + V.z), BLIKK, S.set(b * s, s, 1));
    m.m.setMatrixAt(m.m.count, M);
    c.toArray(egneFarger(m.m), m.m.count * 3);
    m.m.count++;
};
const ROYK = [new T.Color('#8d8794'), new T.Color('#3d3645')],
    DIS = new T.Color('#e4def0'),
    FROST = new T.Color('#c4e8fa');
/** Skarpe iskrystaller som skyter opp av isen. */
const isbit = () => {
    const b = ny();
    for (const [x, z, h, rx, rz] of [
        [0, 0, 0.62, 0.1, -0.12],
        [0.2, 0.1, 0.4, 0.15, -0.5],
        [-0.18, 0.12, 0.34, 0.35, 0.45],
        [0.04, -0.2, 0.28, -0.5, 0.1],
    ]) {
        b.legg(
            new T.CylinderGeometry(0.055, 0.09, h * 0.7, 5),
            (_, y) => (y > h * 0.45 ? '#e8fbff' : '#9fdcf5'),
            x - rz * 0.1,
            h * 0.35,
            z + rx * 0.1,
            rx,
            x * 9,
            rz
        );
        b.legg(
            new T.ConeGeometry(0.055, h * 0.3, 5),
            '#ffffff',
            x - Math.sin(rz) * h * 0.83,
            h * 0.35 + Math.cos(rz) * h * 0.5,
            z + Math.sin(rx) * h * 0.5 + rx * 0.1,
            rx,
            x * 9,
            rz
        );
    }
    return b.geo(0.1);
};
/** Åte: et stort stekt lår på et blad. */
const kjottet = () => {
    const b = ny();
    for (const a of [0.4, 2.5, 4.4])
        ball(
            b,
            0.3,
            a > 3 ? '#6fa84a' : '#82ba55',
            Math.sin(a) * 0.24,
            0.03,
            Math.cos(a) * 0.24,
            0,
            a,
            0,
            [0.62, 0.1, 1.15],
            1
        );
    slange(
        b,
        [
            [-0.26, 0.2, 0],
            [-0.04, 0.25, 0],
            [0.2, 0.24, 0.02],
        ],
        0.23,
        0.11,
        '#c4553f',
        5,
        9
    );
    ball(b, 0.23, '#b84837', -0.26, 0.21, 0, 0, 0, 0, [0.7, 1, 1], 1);
    ball(b, 0.09, '#f3b9a4', -0.4, 0.22, 0.02, 0, 0, 0, [0.4, 1, 1], 1);
    for (let i = 0; i < 3; i++)
        stang(
            b,
            [-0.24 + i * 0.13, 0.42 - i * 0.035, -0.09],
            [-0.18 + i * 0.13, 0.41 - i * 0.035, 0.12],
            0.018,
            0.018,
            '#7d2f2a',
            4
        );
    stang(b, [0.16, 0.24, 0.02], [0.46, 0.28, 0.04], 0.05, 0.045, '#fff2dc', 7);
    for (const e of [-1, 1]) ball(b, 0.062, '#fff2dc', 0.48, 0.28 + e * 0.045, 0.04, 0, 0, 0, 1, 1);
    dreid(
        b,
        [
            [0.03, 0],
            [0.05, 0.03],
            [0, 0.06],
        ],
        6,
        '#ffd35e',
        0.1,
        0.03,
        0.3
    );
    lokk(b, 0.05, 0.16, '#82ba55', -0.05, 0.42, 0.02);
    return b.geo(0.15);
};
const BUETID = 0.24,
    GULT = new T.Color('#ffcf5a');
/** En månesigd som sveiper med våpenet: skarp ytterst og foran, og tynn bak. */
const buestoff = () =>
    new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: {
            t: { value: 0 },
            spenn: { value: 2.7 },
            midt: { value: 0 },
            vei: { value: 1 },
            farge: { value: new T.Color() },
        },
        vertexShader: `varying vec2 u2; uniform float spenn, midt, vei, t;
 void main(){ u2 = uv; float a = midt + (uv.x - .5) * spenn * vei; float r = mix(.42, 1., uv.y) * (1. + t * .12);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(sin(a) * r, 0., cos(a) * r, 1.); }`,
        fragmentShader: `varying vec2 u2; uniform float t; uniform vec3 farge;
 void main(){ float hode = 1.15 * (1. - pow(1. - min(1., t * 1.7), 2.6)); float bak = hode - u2.x;
  // Bredden: null helt foran, størst like bak, og så en lang, tynn hale.
  float b = max(0., bak); float w = 1.75 * smoothstep(0., .2, b) * pow(max(0., 1. - b / .95), 1.5) * (1. - t * .5);
  float ut = 1. - u2.y;
  float form = smoothstep(w * .62 + .004, w * .3, ut) * smoothstep(0., .035, ut) * step(.001, bak);
  float kjerne = smoothstep(w * .26, w * .06, ut) * form;
  float a = form * smoothstep(1., .5, t) * smoothstep(0., .02, w);
  vec3 c = mix(farge, vec3(1.), .1 + .9 * kjerne);
  gl_FragColor = vec4(c, a * (.5 + .5 * kjerne));
  #include <colorspace_fragment>
  ${kvalitet.niva > 1 ? 'gl_FragColor.rgb *= 1. + 1.3 * kjerne;' : ''}
 }`,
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
        uniforms: { fylt: { value: 0 }, trygg: { value: 0 } },
        vertexShader:
            'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec2 u; uniform float fylt; uniform float trygg;
 void main(){ float kant = max(smoothstep(.93, .97, u.y), max(smoothstep(.03, .0, u.x), smoothstep(.97, 1., u.x)));
 float inne = step(u.y, fylt), front = smoothstep(.09, 0., abs(u.y - fylt)), siste = smoothstep(.7, 1., fylt);
 float striper = smoothstep(.42, .5, abs(fract(u.y * 5. - fylt * 2.) - .5)) * .1;
 vec3 c = mix(vec3(.96, .1, .12), vec3(1., .5, .18), max(kant, front)); c = mix(c, vec3(1., .9, .62), siste * .6 * inne);
 c = mix(c, mix(vec3(.12, .7, .42), vec3(.75, 1., .8), max(kant, front)), trygg);
 float a = (.2 + .3 * max(inne, trygg) + striper + .52 * kant + .4 * front) * smoothstep(0., .12, fylt + .04); gl_FragColor = vec4(c, min(.92, a));
 #include <colorspace_fragment>
 }`,
    });
/** En rett bane fram fra monsteret, der noe kommer til å rulle. */
const leggBane = (
    m: T.Mesh,
    x: number,
    z: number,
    r: number,
    l: number,
    bred: number,
    gulv: (x: number, z: number) => number
) => {
    const p = m.geometry.attributes.position as T.BufferAttribute;
    let n = 0;
    for (let q = 0; q <= VR; q++)
        for (let i = 0; i <= VN; i++) {
            const s = (i / VN - 0.5) * 2 * bred,
                d = (q / VR) * l,
                px = x + Math.sin(r) * d + Math.cos(r) * s,
                pz = z + Math.cos(r) * d - Math.sin(r) * s;
            p.setXYZ(n++, px, gulv(px, pz) + 0.06, pz);
        }
    p.needsUpdate = true;
};
const leggVifte = (
    m: T.Mesh,
    x: number,
    z: number,
    r: number,
    l: number,
    v: number,
    gulv: (x: number, z: number) => number,
    /** Hullet i midten, som del av lengden, og hvor mye høyere enn de andre den ligger. */
    hull = 0,
    loft = 0
) => {
    const p = m.geometry.attributes.position as T.BufferAttribute;
    let n = 0;
    for (let q = 0; q <= VR; q++)
        for (let i = 0; i <= VN; i++) {
            const a = r + (i / VN - 0.5) * 2 * v,
                d = (hull + (q / VR) * (1 - hull)) * l,
                px = x + Math.sin(a) * d,
                pz = z + Math.cos(a) * d;
            p.setXYZ(n++, px, gulv(px, pz) + 0.06 + loft, pz);
        }
    p.needsUpdate = true;
};
