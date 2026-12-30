// Vimplene på toppene, lysringene mellom dem og vinden som løfter deg opp.
// Kommer du til topps, går vimpelen til værs. Så ser du langt unna hvilke topper du har tatt.

import * as T from 'three';
import { lyd } from '../lyd';
import { klem } from '../regler/tall';
import { fotvind, ruteFra, topperNaer, type Rute, type Topp, type Vind } from '../regler/topper';
import { gjor } from '../regler/spiller';
import type { Spill } from '../spill';
import { Mange, felles, stoff } from './bygg';
import type { Deler } from './smaa';
import { stangform, vimpelform } from './smaamodeller';

type Her = {
    t: Topp;
    d: number;
    rute: Rute | null;
    vind: Vind[];
    fast: boolean;
    /** Hvor høyt vimpelen henger, 0 til 1, og sekunder siden den ble heist. */
    oppe: number;
    tid: number;
    trinn: number;
    vent: number;
    ferdig: number;
};
const FARGER = ['#e2513f', '#e8a63a', '#3f8fb0', '#7fae45', '#a06fc8'],
    RING = new T.Color('#8fe6ff'),
    NESTE = new T.Color('#fff0b0'),
    F = new T.Color();
const hash = (t: Topp) => Math.abs(Math.round(t.x * 7 + t.z * 13));

export class Toppene {
    private s: Spill;
    private liste: Her[] = [];
    private sjekk = 0.7;
    private stang: Mange;
    private vimpel: Mange;
    private ring: Mange;
    private mat = stoff();
    /** Topper eleven ikke har vært på. Fuglene kretser over dem. */
    ukjente: { x: number; y: number; z: number; fro: number; d: number }[] = [];

    constructor(s: Spill, hoy: boolean) {
        this.s = s;
        this.stang = new Mange(s.ute, stangform(), 14, this.mat).hvert();
        this.vimpel = new Mange(s.ute, vimpelform(), 14, this.mat, false).hvert();
        this.ring = new Mange(
            s.ute,
            new T.TorusGeometry(2.9, 0.17, hoy ? 7 : 5, hoy ? 40 : 26),
            44,
            new T.MeshBasicMaterial({ transparent: true, opacity: 0.86, depthWrite: false }),
            false
        );
    }
    private tatt(t: Topp) {
        return !!this.s.sp.gjort[`t:${t.id}`];
    }
    private finn() {
        const s = this.s,
            { x, z } = s.jeg,
            gamle = new Map(this.liste.map((q) => [q.t.id, q]));
        let nye = 0;
        this.liste = [];
        for (const t of topperNaer(x, z, 430)) {
            let q = gamle.get(t.id);
            gamle.delete(t.id);
            if (!q) {
                // Ruta tar litt tid å regne ut. En om gangen holder.
                if (nye++) {
                    this.sjekk = 0.15;
                    continue;
                }
                const rute = ruteFra(t),
                    v = fotvind(t);
                q = {
                    t,
                    d: 0,
                    rute,
                    vind: [v, rute?.vind].filter((w): w is Vind => !!w),
                    fast: false,
                    oppe: this.tatt(t) ? 1 : 0,
                    tid: 99,
                    trinn: 0,
                    vent: 0,
                    ferdig: 0,
                };
                s.natur.rydd(t.x, t.z, 2.6);
                for (const w of q.vind) s.natur.rydd(w.x, w.z, 5);
            }
            q.d = Math.hypot(t.x - x, t.z - z);
            this.liste.push(q);
        }
        for (const q of gamle.values()) this.luft(q, false);
        for (const q of this.liste) this.luft(q, true);
        this.ukjente = this.liste
            .filter((q) => !this.tatt(q.t) && q.d < 320)
            .sort((a, b) => a.d - b.d)
            .slice(0, 2)
            .map((q) => ({ x: q.t.x, y: q.t.y + 8, z: q.t.z, fro: hash(q.t) % 97, d: q.d }));
    }
    private luft(q: Her, paa: boolean) {
        if (paa === q.fast) return;
        q.fast = paa;
        const l = this.s.loft;
        for (const w of q.vind) {
            const i = l.findIndex((o) => o.x === w.x && o.z === w.z);
            if (i >= 0) l.splice(i, 1);
            if (paa) l.push({ x: w.x, z: w.z, r: w.r, topp: w.topp, v: 9 });
        }
    }
    steg(dt: number) {
        const s = this.s,
            j = s.jeg;
        if ((this.sjekk -= dt) <= 0) {
            this.sjekk = 0.8;
            this.finn();
        }
        // Vinden holder på deg, så du slipper å treffe midten.
        if (s.kropp.modus === 'sveve')
            for (const l of s.loft) {
                const dx = j.x - l.x,
                    dz = j.z - l.z;
                if (Math.hypot(dx, dz) > l.r || j.y > l.topp - 1.5) continue;
                const k = Math.min(1, dt * (s.retning().l > 0.15 ? 0.8 : 3.4)),
                    v = s.kropp.v;
                v.x += (-dx * 1.3 - v.x) * k;
                v.z += (-dz * 1.3 - v.z) * k;
                break;
            }
        for (const q of this.liste) {
            const t = q.t;
            q.tid += dt;
            q.oppe = klem(q.oppe + (this.tatt(t) ? dt * 1.5 : 0), 0, 1);
            if (!this.tatt(t) && Math.hypot(t.x - j.x, t.z - j.z) < 3.4 && Math.abs(t.y - j.y) < 2)
                this.heis(q);
            if (q.rute) this.ringene(q, q.rute, dt);
        }
    }
    private heis(q: Her) {
        const s = this.s,
            { x, y, z, slag, h } = q.t;
        s.sp.gjort[`t:${q.t.id}`] = 1;
        gjor(s.sp, 'topp');
        q.tid = 0;
        lyd('lur', 0.5);
        lyd('ring', 0.6);
        s.kamera.stot(0.06);
        const c = FARGER[hash(q.t) % 5];
        for (const [n, o] of [
            [26, 9],
            [18, 5],
        ])
            s.effekter.sprut(x, y + 2.6, z, n, [c, '#ffffff', '#ffd36b'], {
                fart: 5,
                opp: o,
                s: 0.17,
                liv: 1.5,
                g: 6,
            });
        s.gaXp('klatre', Math.round(6 + h * 0.6));
        s.faPenger(3 + Math.round(h / 4), x, y + 1.4, z);
        if (slag === 'spir') s.faLysfro(x, y + 1.2, z);
        s.tavle.endret();
    }
    private ringene(q: Her, r: Rute, dt: number) {
        const s = this.s,
            j = s.jeg;
        q.ferdig = Math.max(0, q.ferdig - dt);
        if (q.trinn && (q.vent -= dt) <= 0) q.trinn = 0;
        if (s.kropp.modus !== 'sveve' && s.kropp.modus !== 'luft') return;
        // Mister du en ring, kan du ta den neste.
        for (let k = q.trinn; k < Math.min(r.ringer.length, q.trinn + 3); k++) {
            const [x, y, z] = r.ringer[k];
            if (Math.hypot(x - j.x, y - j.y - 1, z - j.z) > 3.7) continue;
            if (!q.trinn && k > 1) continue;
            q.trinn = k + 1;
            q.vent = 16;
            s.kropp.skyv(1.22);
            lyd('plukk', 1, k * 2);
            s.effekter.sprut(x, y, z, 18, ['#8fe6ff', '#ffffff', '#ffe9a8'], {
                fart: 7,
                opp: 2,
                s: 0.15,
                liv: 0.8,
                glo: true,
            });
            if (q.trinn < r.ringer.length) return;
            q.trinn = 0;
            q.ferdig = 3;
            lyd('seier', 0.5);
            s.gaXp('klatre', 15);
            if (s.sp.gjort[`t:${r.id}`]) return s.faPenger(3, x, y, z);
            s.sp.gjort[`t:${r.id}`] = 1;
            return s.faLysfro(x, y, z);
        }
    }
    /** Tegner, og svarer med vinden som skal synes. */
    tegn(d: Deler, soyler: [x: number, y: number, z: number, h: number][]) {
        const t = felles.tid.value,
            j = this.s.jeg,
            svever = this.s.kropp.modus === 'sveve',
            vinge = this.s.kropp.harVinge && !this.s.falk.laaner;
        for (const m of [this.stang, this.vimpel, this.ring]) m.tom();
        for (const q of this.liste) {
            const { x, y, z } = q.t,
                fro = hash(q.t),
                r = 0.7 + Math.sin(t * 0.35 + fro) * 0.5,
                u = q.oppe,
                st = 1 + klem((q.d - 90) / 300, 0, 0.7);
            this.stang.legg(x, y - 0.1, z, 0, st);
            this.vimpel.legg(
                x,
                y + (0.75 + 2.65 * (1 - (1 - u) ** 2)) * st,
                z,
                r + Math.sin(t * 2.3 + fro) * 0.12,
                [st, st * (u < 0.05 ? 0.9 : 1), st * (0.55 + 0.45 * u)],
                (u < 1 ? 1.1 * (1 - u) : 0) + Math.sin(t * 3.1 + fro) * 0.07,
                0,
                F.set(FARGER[fro % 5])
            );
            if (u < 1 && q.d < 260)
                d.gloen(x, y + 1.1, z, 1.6 + 0.4 * Math.sin(t * 2), NESTE, 0.55);
            // Vinden og ringene ser du først når du har noe å fange dem med.
            if (!vinge) continue;
            for (const w of q.vind)
                if (Math.hypot(w.x - j.x, w.z - j.z) < 260)
                    soyler.push([w.x, w.y, w.z, w.topp - w.y]);
            if (!q.rute) continue;
            // Den første ringen henger alltid utenfor kanten. Resten kommer når du er der oppe.
            const l = q.rute.ringer,
                vis = q.trinn > 0 || q.d < 30 || (svever && q.d < 90);
            l.forEach(([a, b, c], k) => {
                if (q.trinn > k || (!vis && k)) return;
                const n = l[Math.min(k + 1, l.length - 1)],
                    f = l[k === l.length - 1 ? k - 1 : k],
                    avst = Math.hypot(a - j.x, c - j.z);
                if (avst > 280) return;
                const neste = k === q.trinn,
                    puls = neste ? 1 + 0.07 * Math.sin(t * 5) : 1;
                this.ring.legg(
                    a,
                    b + 1,
                    c,
                    Math.atan2(n[0] - f[0], n[2] - f[2]),
                    puls,
                    0,
                    t * 0.4 + k,
                    F.copy(neste ? NESTE : RING)
                );
                if (neste && avst < 120) d.gloen(a, b + 1, c, 7, NESTE, 0.22);
            });
        }
        for (const m of [this.stang, this.vimpel, this.ring]) {
            m.ferdig();
            m.m.visible = m.m.count > 0;
        }
    }
    dispose() {
        for (const m of [this.stang, this.vimpel, this.ring]) {
            m.m.geometry.dispose();
            m.m.dispose();
        }
        this.mat.dispose();
        (this.ring.m.material as T.Material).dispose();
    }
}
