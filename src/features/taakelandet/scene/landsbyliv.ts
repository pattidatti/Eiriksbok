// Folk og høner i landsbyen du er i. Bare pynt, og de samme for alle som går forbi.

import * as T from 'three';
import { NAVNLANGT, YRKE, enSom, folkenavnet, stedstall } from '../regler/byfolk';
import { gulv } from '../regler/kart';
import { lagTilfeldig, vinkel } from '../regler/tall';
import { Mange, felles } from './bygg';
import { enkel, flytt, hone, type Dyr } from './byliv';
import { drei, nyFigur, nyRolle, tilfeldigUtseende, type Figur, type Folk } from './figur';
import { navngi } from './navnelapper';
import { vaktutstyr } from './vakter';
import type { Landsbyjobb } from './steder';

type Landsbyboer = Landsbyjobb & {
    f: Figur;
    t: number;
    /** Så lenge har den vært på vei hjem etter at monstrene ble jaget, i sekunder. */
    hjem?: number;
    /** Dit alle løper når noen roper at maten er klar. */
    mot?: { x: number; z: number };
};
const HONS = ['#fff6ea', '#d99a5a', '#b56a3a', '#8a7a86'];

export class Landsbyliv {
    private folk: Landsbyboer[] = [];
    private unger: { f: Figur; x: number; z: number }[] = [];
    private honer: Dyr[] = [];
    private m: Mange;
    private r = lagTilfeldig(911);
    constructor(til: T.Object3D, mat: T.Material) {
        this.m = new Mange(til, enkel(hone), 10, mat);
    }
    /** Nye folk når du kommer til et nytt sted, eller når det er bygd noe der. */
    flytt(jobber: Landsbyjobb[], honer: [number, number][], lag = 1) {
        const forst = jobber[0],
            r = lagTilfeldig(forst ? Math.abs(Math.round(forst.x * 7 + forst.z * 13)) + 3 : 1);
        // Ingen i den samme landsbyen heter det samme.
        const brukt = new Set(jobber.flatMap((j) => (j.hvem ? [j.hvem.navn] : []))),
            egen = (hode: string, n: number, rolle?: string) => {
                // I en stor by er det flere folk enn navn. Da får to hete det samme.
                for (let i = 0; i < 60 && brukt.has(folkenavnet(hode, n)); i++) n += 2;
                brukt.add(folkenavnet(hode, n));
                return enSom(hode, n, rolle);
            };
        this.folk = jobber.map((j) => {
            const vakt = j.slag === 'vakt',
                f = j.rolle ? nyRolle(j.rolle) : nyFigur(j.ser ?? tilfeldigUtseende(r));
            navngi(
                f,
                j.hvem
                    ? { ...j.hvem, langt: NAVNLANGT.vei }
                    : egen(f.hode, stedstall(j.x, j.z), vakt ? 'Vakt' : j.rolle && YRKE[j.rolle])
            );
            if (vakt) {
                // Vaktene går i det beste folk har her i landet.
                f.utstyr = vaktutstyr(lag);
                f.vakt = true;
            }
            f.x = j.x;
            f.z = j.z;
            f.y = j.y ?? gulv(j.x, j.z);
            f.r = f.vilR = j.r;
            if (j.slag === 'smed') {
                f.holder = 'hammer';
            } else if (j.slag === 'feie') f.holder = 'kost';
            else if (j.slag !== 'sitte') f.f.kappe = null;
            f.gjor =
                j.slag === 'smed'
                    ? 'hamre'
                    : j.slag === 'feie'
                      ? 'feie'
                      : j.slag === 'sitte'
                        ? 'sitte'
                        : null;
            return { ...j, f, t: r() * 5 };
        });
        this.unger = [];
        // To unger løper rundt bålet når det bor nok folk her.
        const midt = jobber.filter((j) => j.slag === 'sitte');
        if (jobber.length > 4 && midt[0])
            for (let i = 0; i < 2; i++) {
                const f = nyFigur(tilfeldigUtseende(r));
                f.stor = 0.68 + i * 0.06;
                f.hode = i ? 'fletter' : 'krolle';
                navngi(f, egen(f.hode, stedstall(midt[0].x, midt[0].z) + i * 3));
                // Krakkene står tre meter fra bålet og ser mot det.
                const x = midt[0].x + Math.sin(midt[0].r) * 3,
                    z = midt[0].z + Math.cos(midt[0].r) * 3;
                f.x = x + 5;
                f.z = z + i * 2;
                this.unger.push({ f, x, z });
            }
        this.honer = honer.flatMap(([x, z]) =>
            [0, 1, 2, 3].map((i): Dyr => ({
                x: x + r() * 2 - 1,
                y: 0,
                z: z + r() * 2 - 1,
                r: r() * 6.28,
                mx: x,
                mz: z,
                t: r() * 4,
                opp: 0,
                farge: new T.Color(HONS[(i + Math.floor(r() * 4)) % 4]),
            }))
        );
    }
    /** Alle voksne som bor her nå, og om de er ute på denne tida. */
    get boere(): readonly Landsbyboer[] {
        return this.folk;
    }
    ute(a: Landsbyjobb, klokke: number) {
        return a.slag === 'sitte' || a.slag === 'smed' || (klokke <= 21.5 && klokke >= 6);
    }
    /** Alle kommer løpende hit, jubler en stund, og går tilbake til sitt. */
    samles(x: number, z: number) {
        this.folk.forEach((a, i) => {
            a.hjem = -i * 0.15;
            a.mot = { x, z };
        });
    }
    /** Ropet fra dem som er på vei hjem. */
    rop: (f: Figur, nr: number) => void = () => {};
    /** Stedet er fritt: folkene kommer løpende ut av skogen, takker deg, og går så hver til sitt. */
    kommerHjem(x: number, z: number, vent = 2.2) {
        this.folk.forEach((a, i) => {
            const v = i * 2.4 + 0.6;
            a.hjem = -vent - i * 0.35;
            a.f.x = x + Math.sin(v) * 40;
            a.f.z = z + Math.cos(v) * 40;
            a.f.y = gulv(a.f.x, a.f.z);
            a.f.gjor = null;
        });
    }
    /** Først bort til deg, så en stund med jubel, og til slutt hjem. Svarer ja mens den holder på. */
    private paaVei(a: Landsbyboer, nr: number, dt: number, jeg: { x: number; z: number }) {
        const { f } = a,
            for_ = a.hjem!;
        a.hjem = for_ + dt;
        if (a.hjem < 0) return true;
        const takker = a.hjem < 13,
            // Er de mange rundt gryta, står de i to ringer.
            v = a.mot ? nr * 2.4 : nr * 1.9 + 0.4,
            ring = a.mot ? 2.5 + (nr % 2) * 1.2 : 2.9,
            midt = a.mot ?? jeg,
            mx = takker ? midt.x + Math.sin(v) * ring : a.x,
            mz = takker ? midt.z + Math.cos(v) * ring : a.z,
            l = Math.hypot(mx - f.x, mz - f.z);
        if (l > (takker ? 0.7 : 0.35)) {
            const fart = Math.min(takker ? 6 : 2.6, l / Math.max(dt, 1e-3));
            f.vilR = Math.atan2(mx - f.x, mz - f.z);
            f.x += Math.sin(f.vilR) * fart * dt;
            f.z += Math.cos(f.vilR) * fart * dt;
            f.gjor = null;
            f.fart = fart / 6;
            f.fase += dt * (6 + fart * 2);
        } else if (takker) {
            f.fart = 0;
            f.vilR = Math.atan2(midt.x - f.x, midt.z - f.z);
            f.gjor = a.mot ? 'juble' : 'vinke';
            f.hopp = Math.abs(Math.sin(a.hjem * 7 + nr)) * 0.35;
        } else {
            f.x = a.x;
            f.z = a.z;
            f.r = f.vilR = a.r;
            f.fart = 0;
            f.gjor = a.slag === 'smed' ? 'hamre' : a.slag === 'sitte' ? 'sitte' : null;
            a.hjem = a.mot = undefined;
        }
        if (!takker || !f.gjor) f.hopp = 0;
        f.y = gulv(f.x, f.z);
        // De roper etter tur, så du rekker å lese.
        const rop = 3.4 + nr * 1.5;
        if (!a.mot && for_ < rop && a.hjem !== undefined && a.hjem >= rop) this.rop(f, nr);
        drei(f, dt, 9);
        return true;
    }
    steg(dt: number, jeg: { x: number; z: number }, klokke: number) {
        const t = felles.tid.value,
            sent = klokke > 21.5 || klokke < 6;
        for (const [nr, a] of this.folk.entries()) {
            const { f } = a,
                d = Math.hypot(jeg.x - f.x, jeg.z - f.z);
            if (d > 130) continue;
            if (a.hjem !== undefined && this.paaVei(a, nr, dt, jeg)) continue;
            const mot = Math.atan2(jeg.x - f.x, jeg.z - f.z);
            a.t -= dt;
            if (a.slag === 'smed' || a.slag === 'feie') {
                if (a.t < 0) a.t = 7 + this.r() * 6;
                f.gjor = d < 6 && a.t < 1.6 ? 'vinke' : a.slag === 'smed' ? 'hamre' : 'feie';
                f.vilR = f.gjor === 'vinke' ? mot : a.r;
                if (a.slag === 'feie') {
                    const u = t * 0.16 + a.r;
                    f.x = a.x + Math.sin(u) * 1.3;
                    f.z = a.z + Math.cos(u * 0.7) * 0.8;
                    f.y = gulv(f.x, f.z);
                    f.fart = 0.12;
                    f.fase += dt * 3;
                }
            } else if (a.slag !== 'sitte') {
                const ser = d < 9 && Math.abs(vinkel(a.r, mot)) < 1.9;
                f.vilR = ser ? mot : a.r + Math.sin(t * 0.3 + a.x) * 0.5;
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
        if (!sent)
            this.unger.forEach(({ f, x, z }, i) => {
                const u = t * 0.6 + i * 0.5 + Math.sin(t * 0.7 + i * 2) * 0.25,
                    R = 4.6 + Math.sin(t * 0.53 + i * 1.7) * 0.7,
                    mx = x + Math.sin(u) * R,
                    mz = z + Math.cos(u) * R,
                    l = Math.hypot(mx - f.x, mz - f.z),
                    v = Math.min(l / Math.max(dt, 1e-3), 4.2);
                f.vilR = Math.atan2(mx - f.x, mz - f.z);
                f.x += Math.sin(f.vilR) * v * dt;
                f.z += Math.cos(f.vilR) * v * dt;
                f.y = gulv(f.x, f.z);
                f.fart = v / 6.3;
                f.fase += dt * (6 + v * 2.2);
                drei(f, dt, 10);
            });
        for (const h of this.honer) {
            if (Math.hypot(jeg.x - h.x, jeg.z - h.z) < 1.7 && h.opp < 0.4) {
                const a = Math.atan2(h.x - jeg.x, h.z - jeg.z) + this.r() - 0.5;
                h.mx = h.x + Math.sin(a) * 2.4;
                h.mz = h.z + Math.cos(a) * 2.4;
                h.opp = 1;
            }
            h.opp = Math.max(0, h.opp - dt * 1.3);
            if (!flytt(h, dt, h.opp > 0 ? 3.4 : 0.7) && (h.t -= dt) < 0) {
                h.t = 1.5 + this.r() * 4;
                h.mx = h.x + this.r() * 2 - 1;
                h.mz = h.z + this.r() * 2 - 1;
            }
            h.y = gulv(h.x, h.z);
        }
    }
    tegn(folk: Folk, klokke: number) {
        const t = felles.tid.value,
            sent = klokke > 21.5 || klokke < 6;
        for (const a of this.folk)
            if (a.hjem !== undefined ? a.hjem > 0 || !!a.mot : this.ute(a, klokke)) folk.tegn(a.f);
        if (!sent) for (const u of this.unger) folk.tegn(u.f);
        this.m.tom();
        this.honer.forEach((h, i) => {
            const pikk =
                h.opp > 0
                    ? 0
                    : Math.max(0, Math.sin(t * 2.3 + i * 1.9)) ** 3 *
                      (0.75 + 0.15 * Math.sin(t * 19));
            this.m.legg(
                h.x,
                h.y + Math.sin(Math.min(1, h.opp) * Math.PI) * 0.5,
                h.z,
                h.r,
                1,
                pikk,
                Math.sin(t * 9 + i) * 0.05,
                h.farge
            );
        });
        this.m.ferdig();
    }
    /** Ingen er i nærheten, så hønene skal ikke tegnes. */
    skjul() {
        this.m.tom();
    }
    dispose() {
        this.m.m.geometry.dispose();
    }
}
