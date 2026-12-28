// Selve spillet: binder sammen reglene, scenen og styringen.

import * as T from 'three';
import { BYRADIUS, bakke, gulv, vannflate, veiVed } from './regler/kart';
import { klem, lagTilfeldig } from './regler/tall';
import { felles } from './scene/bygg';
import { By } from './scene/by';
import { Folk, drei, nyFigur, tilfeldigUtseende, type Figur } from './scene/figur';
import { Himmel } from './scene/himmel';
import { Kamera } from './scene/kamera';
import { Terreng } from './scene/land';
import { Natur } from './scene/natur';
import { Styring, type Trykk } from './styring';

export class Spill {
    readonly scene = new T.Scene();
    readonly tegner: T.WebGLRenderer;
    readonly kamera = new Kamera();
    readonly styring: Styring;
    readonly himmel: Himmel;
    readonly terreng: Terreng;
    readonly natur: Natur;
    readonly by: By;
    readonly folk: Folk;
    readonly ute = new T.Group();
    readonly jeg: Figur;
    private beboere: { f: Figur; mx: number; mz: number; vent: number }[] = [];
    private lys: T.PointLight[] = [];
    private ramme = 0;
    private sist = 0;
    private skala = 1;
    private maalt = { n: 0, t: 0 };
    private rydd: (() => void)[] = [];
    private rnd = lagTilfeldig(81273);

    constructor(el: HTMLCanvasElement, hoy: boolean) {
        const g = (this.tegner = new T.WebGLRenderer({
            canvas: el,
            antialias: hoy,
            powerPreference: 'high-performance',
        }));
        g.shadowMap.enabled = true;
        g.shadowMap.type = T.PCFSoftShadowMap;
        g.toneMapping = T.NeutralToneMapping;
        g.toneMappingExposure = 1.02;
        this.skala = Math.min(devicePixelRatio, hoy ? 1.6 : 1);
        this.himmel = new Himmel(this.scene, hoy ? 2048 : 1024);
        this.scene.add(this.ute);
        this.terreng = new Terreng(this.ute);
        this.natur = new Natur(this.ute, hoy);
        this.by = new By(this.ute);
        this.folk = new Folk(this.scene);
        for (let i = 0; i < 5; i++) {
            const l = new T.PointLight('#ffb45e', 0, 17, 1.6);
            this.lys.push(l);
            this.scene.add(l);
        }
        this.jeg = nyFigur({
            kjole: '#c8503a',
            bukse: '#5b4a3a',
            hud: '#f2c5a0',
            haar: '#e2b45c',
            hode: 'fletter',
            kappe: '#5b4a9c',
            sekk: '#c79a63',
        });
        this.jeg.x = 2;
        this.jeg.z = 15;
        this.jeg.y = gulv(2, 15);
        this.jeg.r = this.jeg.vilR = Math.PI;
        this.jeg.bunt = 0.3;
        for (let i = 0; i < 14; i++) {
            const f = nyFigur(tilfeldigUtseende(this.rnd));
            const s = this.by.soner[i % 9];
            f.x = s.x + this.rnd() * 6 - 3;
            f.z = s.z + this.rnd() * 6 - 3;
            this.beboere.push({ f, mx: f.x, mz: f.z, vent: this.rnd() * 5 });
        }
        this.styring = new Styring(el, (t) => this.trykk(t));
        const passe = () => this.passe();
        window.addEventListener('resize', passe);
        this.rydd.push(() => window.removeEventListener('resize', passe));
        this.passe();
        for (let i = 0; i < 40; i++)
            if (this.terreng.oppdater(this.jeg.x, this.jeg.z, 60, 1.6) <= 0) break;
        this.natur.oppdater(this.jeg.x, this.jeg.z, 120);
    }
    passe() {
        const el = this.tegner.domElement,
            b = el.clientWidth || innerWidth,
            h = el.clientHeight || innerHeight;
        this.tegner.setPixelRatio(this.skala);
        this.tegner.setSize(b, h, false);
        this.kamera.c.aspect = b / h;
        this.kamera.c.updateProjectionMatrix();
    }
    start() {
        this.sist = performance.now();
        const l = (na: number) => {
            this.ramme = requestAnimationFrame(l);
            const dt = Math.min(0.05, (na - this.sist) / 1000);
            this.tilpass(na - this.sist);
            this.sist = na;
            this.steg(dt);
            this.tegn();
        };
        this.ramme = requestAnimationFrame(l);
    }
    flyttTil(x: number, z: number, r = this.jeg.r) {
        const j = this.jeg;
        j.x = x;
        j.z = z;
        j.y = gulv(x, z);
        j.r = j.vilR = r;
        this.kamera.vend = r;
        this.kamera.hopp();
    }
    /** Færre piksler hvis maskinen strever, flere igjen hvis den har godt med krefter. */
    private tilpass(ms: number) {
        const m = this.maalt;
        if (ms > 400) return;
        m.n++;
        m.t += ms;
        if (m.n < 90) return;
        const s = m.t / m.n;
        m.n = m.t = 0;
        const ny =
            s > 27
                ? Math.max(0.55, this.skala * 0.85)
                : s < 17.5
                  ? Math.min(Math.min(devicePixelRatio, 1.6), this.skala * 1.08)
                  : this.skala;
        if (Math.abs(ny - this.skala) > 0.02) {
            this.skala = ny;
            this.passe();
        }
    }
    trykk(t: Trykk) {
        const j = this.jeg;
        if (t === 'slag' && (j.slag < 0 || j.slag > 0.7)) {
            j.kombo = (j.kombo % 3) + 1;
            j.slag = 0;
        }
        if (t === 'rull' && j.rull <= 0) {
            j.rull = 0.38;
            this.kamera.drag(5);
        }
    }
    steg(dt: number) {
        felles.tid.value += dt;
        this.styring.les(dt);
        this.styrMeg(dt);
        for (const b of this.beboere) this.styrBeboer(b, dt);
        const p = new T.Vector3(this.jeg.x, this.jeg.y, this.jeg.z);
        this.himmel.oppdater(dt, p);
        this.kamera.oppdater(dt, this.styring, this.jeg, this.by.vegger, false);
        this.lyktene();
    }
    private lyktene() {
        const n = this.himmel.natt,
            c = this.jeg;
        const naer = [
            ...this.by.lykter.map((p) => ({ p, k: n })),
            ...this.by.baal.map((p) => ({ p, k: 0.35 + 0.65 * n })),
        ].sort(
            (a, b) =>
                (a.p.x - c.x) ** 2 + (a.p.z - c.z) ** 2 - (b.p.x - c.x) ** 2 - (b.p.z - c.z) ** 2
        );
        this.lys.forEach((l, i) => {
            const o = naer[i];
            l.intensity = o.k * 26 * (0.92 + 0.08 * Math.sin(felles.tid.value * 11 + i * 3));
            l.position.copy(o.p);
        });
    }
    private styrMeg(dt: number) {
        const j = this.jeg,
            { x: ix, y: iy } = this.styring.gaa,
            l = Math.hypot(ix, iy),
            v = this.kamera.vend,
            // Kameraet ser mot (sin v, cos v). Høyre er (-cos v, sin v).
            dx = Math.sin(v) * iy - Math.cos(v) * ix,
            dz = Math.cos(v) * iy + Math.sin(v) * ix;
        let fart = 0;
        if (j.rull > 0) {
            j.rull -= dt;
            fart = 11;
        } else if (l > 0.05) {
            j.vilR = Math.atan2(dx, dz);
            fart = 6.1 * l * (veiVed(j.x, j.z).d < 4 ? 1.28 : 1) * (j.slag >= 0 ? 0.3 : 1);
        }
        const rx = j.rull > 0 ? Math.sin(j.r) : dx / (l || 1),
            rz = j.rull > 0 ? Math.cos(j.r) : dz / (l || 1);
        if (fart > 0) this.flytt(j, rx * fart * dt, rz * fart * dt);
        const m = klem(fart / 6, 0, 1.15);
        j.fart += (m - j.fart) * Math.min(1, dt * 10);
        j.fase += dt * (6 + 8.5 * j.fart) * (j.fart > 0.05 ? 1 : 0);
        drei(j, dt);
        if (j.slag >= 0) {
            j.slag += dt / 0.4;
            if (j.slag >= 1) j.slag = -1;
        }
        j.holder = 'oks';
    }
    private flytt(f: Figur, dx: number, dz: number) {
        const p = { x: f.x + dx, z: f.z + dz },
            l = Math.hypot(dx, dz) || 1,
            foran = gulv(f.x + (dx / l) * 0.9, f.z + (dz / l) * 0.9),
            stigning = (foran - gulv(f.x, f.z)) / 0.9;
        if (stigning > 1.05) return;
        if (stigning > 0.4) {
            const k = 1 - (stigning - 0.4) * 1.1;
            p.x = f.x + dx * k;
            p.z = f.z + dz * k;
        }
        this.by.kolliderer(p, 0.36);
        this.natur.kolliderer(p.x, p.z, 0.34, p);
        f.x = p.x;
        f.z = p.z;
        const vann = vannflate(f.x, f.z),
            y = Math.max(gulv(f.x, f.z), vann - 1.05);
        f.y += (y - f.y) * 0.5;
    }
    private styrBeboer(b: (typeof this.beboere)[number], dt: number) {
        const { f } = b,
            d = Math.hypot(b.mx - f.x, b.mz - f.z);
        if (b.vent > 0 || d < 0.6) {
            b.vent -= dt;
            f.fart *= Math.exp(-8 * dt);
            if (b.vent <= 0 && d < 0.6) {
                const s = this.by.soner[Math.floor(this.rnd() * this.by.soner.length)];
                if (Math.hypot(s.x, s.z) < BYRADIUS) {
                    b.mx = s.x + this.rnd() * 5 - 2.5;
                    b.mz = s.z + this.rnd() * 5 - 2.5;
                }
                b.vent = 0;
            } else if (d < 0.6 && b.vent < -1) b.vent = 2 + this.rnd() * 8;
        } else {
            f.vilR = Math.atan2(b.mx - f.x, b.mz - f.z);
            const x = f.x,
                z = f.z;
            this.flytt(f, Math.sin(f.r) * 2.1 * dt, Math.cos(f.r) * 2.1 * dt);
            f.fart += (0.5 - f.fart) * Math.min(1, dt * 6);
            f.fase += dt * 8;
            if (Math.hypot(f.x - x, f.z - z) < 0.6 * dt) {
                b.mx = f.x + this.rnd() * 14 - 7;
                b.mz = f.z + this.rnd() * 14 - 7;
            }
        }
        // Folk går til side for eleven.
        const sx = f.x - this.jeg.x,
            sz = f.z - this.jeg.z,
            s = Math.hypot(sx, sz);
        if (s < 1 && s > 0.01) this.flytt(f, (sx / s) * dt * 3, (sz / s) * dt * 3);
        f.y = bakke(f.x, f.z);
        drei(f, dt, 6);
    }
    tegn() {
        const { x, z } = this.kamera.c.position;
        this.terreng.oppdater(x, z, 5, 1.6);
        this.natur.oppdater(this.jeg.x, this.jeg.z, 4);
        this.folk.tom();
        this.folk.tegn(this.jeg);
        for (const b of this.beboere)
            if (Math.hypot(b.f.x - x, b.f.z - z) < 120) this.folk.tegn(b.f);
        this.folk.ferdig();
        this.tegner.render(this.scene, this.kamera.c);
    }
    dispose() {
        cancelAnimationFrame(this.ramme);
        for (const f of this.rydd) f();
        this.styring.dispose();
        this.terreng.dispose();
        this.natur.dispose();
        this.by.dispose();
        this.folk.dispose();
        this.himmel.dispose();
        this.tegner.dispose();
    }
}
