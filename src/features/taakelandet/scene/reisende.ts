// Folk som går langs veiene. Jo flere som bruker en vei, desto flere møter du der.

import * as T from 'three';
import { enSom } from '../regler/byfolk';
import { paaGata } from '../regler/nyby';
import { VEI, gulv, linjene } from '../regler/kart';
import { klem, lagTilfeldig } from '../regler/tall';
import type { Verden } from '../regler/verden';
import { Mange, stoff } from './bygg';
import { drei, nyFigur, tilfeldigUtseende, type Figur, type Folk } from './figur';
import { vogn } from './bydeler';
import { navngi } from './navnelapper';

type Gaaende = { f: Figur; vei: number; t: number; ret: 1 | -1; vogn: boolean; fart: number };
export class Reisende {
    liste: Gaaende[] = [];
    private r = lagTilfeldig(4471);
    private vent = 0;
    private vogner: Mange;
    constructor(til: T.Object3D) {
        this.vogner = new Mange(til, vogn(), 8, stoff());
    }
    private punkt(vei: number, t: number) {
        const l = linjene().veier[vei],
            i = klem(Math.floor(t), 0, l.x.length - 2),
            u = klem(t - i, 0, 1),
            dx = l.x[i + 1] - l.x[i],
            dz = l.z[i + 1] - l.z[i],
            lengde = Math.hypot(dx, dz) || 1;
        const [x, z] = paaGata(l.x[i] + dx * u, l.z[i] + dz * u);
        return {
            x,
            z,
            dx: dx / lengde,
            dz: dz / lengde,
            lengde,
            n: l.x.length,
        };
    }
    steg(dt: number, w: Verden, jeg: { x: number; z: number }, natt: boolean) {
        if ((this.vent -= dt) <= 0) {
            this.vent = 1.5;
            this.finnFolk(w, jeg, natt);
        }
        this.liste = this.liste.filter((g) => {
            const p = this.punkt(g.vei, g.t),
                f = g.f;
            g.t += (dt * g.fart * g.ret) / p.lengde;
            if (g.t < 0 || g.t > p.n - 1.01) return false;
            // De går på høyre side av veien, og litt til side for deg.
            const sx = -p.dz * g.ret * 1.3,
                sz = p.dx * g.ret * 1.3,
                ax = p.x + sx - jeg.x,
                az = p.z + sz - jeg.z,
                d = Math.hypot(ax, az),
                k = d < 1.5 && d > 0.01 ? (1.5 - d) / d : 0;
            f.x += (p.x + sx + ax * k - f.x) * Math.min(1, dt * 4);
            f.z += (p.z + sz + az * k - f.z) * Math.min(1, dt * 4);
            f.y = gulv(f.x, f.z);
            f.vilR = Math.atan2(p.dx * g.ret, p.dz * g.ret);
            // De hilser når dere møtes.
            if (!g.vogn && f.gjor !== 'baere')
                f.gjor = d < 7 && d > 2 && (ax * p.dx + az * p.dz) * g.ret < 0 ? 'vinke' : null;
            f.fart = g.fart / 5;
            f.fase += dt * (5 + g.fart * 1.4);
            drei(f, dt, 6);
            return d < 190;
        });
    }
    private finnFolk(w: Verden, jeg: { x: number; z: number }, natt: boolean) {
        VEI.forEach(([a, b], k) => {
            if (w.stengt[b] || w.stengt[a]) return;
            const l = linjene().veier[k];
            let best = 1e9,
                n = 0;
            for (let i = 0; i < l.x.length; i += 2) {
                const d = Math.hypot(l.x[i] - jeg.x, l.z[i] - jeg.z);
                if (d < best) {
                    best = d;
                    n = i;
                }
            }
            if (best > 90) return;
            const flyt = a ? Math.min(w.flyt[a], w.flyt[b]) : w.flyt[b],
                // Noen er alltid på vei et sted, også på en vei få bruker.
                vil = Math.max(1, Math.min(5, Math.round(flyt / 2.2)) * (natt ? 0.4 : 1)),
                har = this.liste.filter((g) => g.vei === k).length;
            if (har >= vil || this.liste.length > 10) return;
            const ret = this.r() < 0.5 ? 1 : -1,
                t = n - ret * (7 + this.r() * 3),
                kjorer = this.r() < 0.28;
            if (t < 0 || t > l.x.length - 2) return;
            const f = nyFigur({
                    ...tilfeldigUtseende(this.r),
                    sekk: this.r() < 0.6 ? '#b58652' : undefined,
                }),
                p = this.punkt(k, t);
            navngi(f, enSom(f.hode, this.r() * 1e3, kjorer ? 'Kjører varer' : 'På reise', 9));
            f.x = p.x;
            f.z = p.z;
            f.r = f.vilR = Math.atan2(p.dx * ret, p.dz * ret);
            f.bunt = this.r();
            if (!kjorer && this.r() < 0.35) f.gjor = 'baere';
            this.liste.push({
                f,
                vei: k,
                t,
                ret,
                vogn: kjorer,
                fart: kjorer ? 1.7 : 2.1 + this.r() * 0.7,
            });
        });
    }
    tegn(folk: Folk) {
        this.vogner.tom();
        for (const g of this.liste) {
            folk.tegn(g.f);
            if (!g.vogn) continue;
            const x = g.f.x - Math.sin(g.f.r) * 2.6,
                z = g.f.z - Math.cos(g.f.r) * 2.6,
                y = gulv(x, z);
            this.vogner.legg(x, y, z, g.f.r, 1, -Math.atan2(g.f.y - y, 2.6));
        }
        this.vogner.ferdig();
    }
    dispose() {
        this.vogner.m.geometry.dispose();
    }
}
