// Tegner det som vokser rundt eleven. Hver rute regnes ut én gang og limes inn i store lister,
// så det koster nesten ingenting å gå videre.

import * as T from 'three';
import { BYRADIUS, bakke, elvVed, hoyde, veiVed, landIPunkt } from '../regler/kart';
import { BREDDE, RUTE, lagRute, type Ting, type Vekst } from '../regler/natur';
import { rutetall, stoy } from '../regler/tall';
import { Mange, stoff } from './bygg';
import { bakkefarge } from './land';
import * as mod from './modeller';
import * as mod2 from './modeller2';

type Rute = {
    ting: Ting[];
    naer: Partial<Record<Vekst, Float32Array>>;
    fjern: Float32Array[];
    brukt: number;
};
const NAER = 2,
    M = new T.Matrix4(),
    Q2 = new T.Quaternion(),
    Q = new T.Quaternion(),
    P = new T.Vector3(),
    S = new T.Vector3(),
    OPP = new T.Vector3(0, 1, 0);
const matriser = (l: Ting[], stor = 1) => {
    const a = new Float32Array(l.length * 16);
    l.forEach((t, i) =>
        M.compose(
            P.set(t.x, t.y - 0.05, t.z),
            Q.setFromAxisAngle(OPP, t.r),
            S.setScalar(t.s * stor)
        ).toArray(a, i * 16)
    );
    return a;
};
const TRAER: Vekst[] = ['lauv', 'bjork', 'gran', 'dod', 'taake'];
export const erTre = (v: Vekst) => TRAER.includes(v);

const GRUTE = 12;
type Gressrute = { m: Float32Array; c: Float32Array; b: Float32Array; bc: Float32Array };

export class Natur {
    private ruter = new Map<string, Rute>();
    private lag: Record<Vekst, Mange>;
    private fjern: Mange[];
    private gress: Mange;
    private blomst: Mange;
    private gressruter = new Map<string, Gressrute>();
    private her = '';
    private gressHer = '';
    private nr = 0;
    private mangler = true;
    /** Det eleven har hogd eller plukket, og når det er tilbake. */
    readonly borte = new Map<string, number>();
    /** Det som ristes i eller faller akkurat nå, tegnet for seg. */
    private levende = new Map<
        string,
        { t: Ting; ryst: number; fall: number; vei: number; ro: number }
    >();
    private los: Record<Vekst, Mange>;
    readonly fjernt: number;
    private gressRadius: number;

    constructor(til: T.Object3D, hoyKvalitet: boolean) {
        this.fjernt = hoyKvalitet ? 13 : 8;
        this.gressRadius = hoyKvalitet ? 4 : 2;
        const p = stoff({}, 'plante');
        this.lag = {
            lauv: new Mange(til, mod.lauvtre(), 900, p),
            bjork: new Mange(til, mod.bjork(), 500, p),
            gran: new Mange(til, mod.gran(), 2200, p),
            dod: new Mange(til, mod.dodtre(), 500, p),
            taake: new Mange(til, mod.taaketre(), 900, p),
            busk: new Mange(til, mod.busk(), 300, p),
            stein: new Mange(til, mod.stein(), 300, stoff()),
            kobber: new Mange(til, mod.kobberstein(), 200, stoff()),
            leire: new Mange(til, mod.leire(), 120, stoff()),
            urt: new Mange(til, mod.urt(), 300, p),
            jern: new Mange(til, mod2.jernstein(), 120, stoff()),
            varmestein: new Mange(til, mod2.varmestein(), 120, stoff()),
            stjernemalm: new Mange(til, mod2.stjernemalm(), 120, stoff()),
            is: new Mange(til, mod2.iskrystall(), 120, stoff()),
            silke: new Mange(til, mod2.silkesekk(), 160, p),
            tonne: new Mange(til, mod2.drivtonne(), 120, stoff()),
        };
        this.los = Object.fromEntries(
            Object.entries(this.lag).map(([k, m]) => [
                k,
                new Mange(til, m.m.geometry, 10, m.m.material as T.Material),
            ])
        ) as Record<Vekst, Mange>;
        this.fjern = [
            new Mange(til, mod.fjernGran(), 9000, stoff({ side: T.DoubleSide }, 'plante'), false),
            new Mange(til, mod.fjernLauv(), 6000, stoff({}, 'plante'), false),
            new Mange(til, mod.fjernTaake(), 5000, stoff({ side: T.DoubleSide }, 'plante'), false),
        ];
        this.gress = new Mange(
            til,
            mod.gress(),
            17000,
            stoff({ side: T.DoubleSide }, 'gress'),
            false
        );
        this.blomst = new Mange(til, mod.blomst(), 700, stoff({}, 'gress'), false);
        this.gress.m.receiveShadow = true;
    }
    private hent(i: number, j: number) {
        const k = `${i},${j}`;
        let r = this.ruter.get(k);
        if (!r) {
            const ting = lagRute(i, j);
            r = { ting, naer: {}, fjern: [], brukt: 0 };
            this.ruter.set(k, r);
            this.fyll(r);
        }
        r.brukt = this.nr;
        return r;
    }
    private fyll(r: Rute) {
        const igjen = r.ting.filter((t) => !this.borte.has(t.id) && !this.levende.has(t.id));
        r.naer = {};
        for (const slag of Object.keys(this.lag) as Vekst[]) {
            const l = igjen.filter((t) => t.slag === slag);
            if (l.length) r.naer[slag] = matriser(l);
        }
        // Langt borte holder halvparten av trærne, litt større.
        const halv = igjen.filter((t, i) => erTre(t.slag) && t.slag !== 'dod' && i % 2 === 0);
        r.fjern = [
            matriser(
                halv.filter((t) => t.slag === 'gran'),
                1.28
            ),
            matriser(
                halv.filter((t) => t.slag !== 'gran' && t.slag !== 'taake'),
                1.25
            ),
            matriser(
                halv.filter((t) => t.slag === 'taake'),
                1.25
            ),
        ];
    }
    /** Alt som står nær et punkt, og som ikke er hogd eller plukket. */
    *naert(x: number, z: number, d: number): Generator<Ting> {
        const a = Math.floor((x - d) / RUTE),
            b = Math.floor((x + d) / RUTE),
            c = Math.floor((z - d) / RUTE),
            e = Math.floor((z + d) / RUTE);
        for (let j = c; j <= e; j++)
            for (let i = a; i <= b; i++)
                for (const t of this.hent(i, j).ting)
                    if (
                        Math.abs(t.x - x) < d &&
                        Math.abs(t.z - z) < d &&
                        !this.borte.has(t.id) &&
                        Math.hypot(t.x - x, t.z - z) < d
                    )
                        yield t;
    }
    ta(t: Ting, tilbake: number) {
        this.borte.set(t.id, tilbake);
        this.nyRute(t.id);
    }
    /** Tingen rister når du treffer den. */
    ryst(t: Ting) {
        const l = this.levende.get(t.id);
        if (l) {
            l.ryst = 1;
            l.ro = 4;
        } else {
            this.levende.set(t.id, { t, ryst: 1, fall: -1, vei: 0, ro: 4 });
            this.nyRute(t.id);
        }
    }
    /** Treet faller bort fra deg. Stein og leire synker sammen. */
    fell(t: Ting, vei: number, tilbake: number) {
        this.borte.set(t.id, tilbake);
        const l = this.levende.get(t.id);
        if (l) {
            l.fall = 0;
            l.vei = vei;
        }
    }
    tegnLevende(dt: number, falt: (t: Ting, vei: number) => void) {
        for (const k in this.los) this.los[k as Vekst].tom();
        for (const [id, l] of this.levende) {
            const m = this.los[l.t.slag],
                tre = erTre(l.t.slag);
            if (l.fall >= 0) {
                const f0 = l.fall;
                l.fall += dt * (tre ? 1.15 : 3);
                if (tre && f0 < 0.8 && l.fall >= 0.8) falt(l.t, l.vei);
                if (l.fall > (tre ? 1.35 : 1)) {
                    this.levende.delete(id);
                    continue;
                }
                if (tre) {
                    // Sakte først, så fort, og et lite hopp når det lander.
                    const v =
                            l.fall < 0.8
                                ? (l.fall / 0.8) ** 2.6 * 1.5
                                : 1.5 -
                                  Math.abs(Math.sin((l.fall - 0.8) * 9)) * 0.08 * (1.35 - l.fall),
                        s = l.t.s * (1 - Math.max(0, (l.fall - 1.1) / 0.25));
                    Q.setFromAxisAngle(new T.Vector3(Math.cos(l.vei), 0, -Math.sin(l.vei)), v);
                    Q2.setFromAxisAngle(OPP, l.t.r);
                    m.m.setMatrixAt(
                        m.m.count++,
                        M.compose(
                            P.set(l.t.x, l.t.y, l.t.z),
                            Q.multiply(Q2),
                            S.setScalar(Math.max(0.01, s))
                        )
                    );
                } else
                    m.legg(l.t.x, l.t.y - l.fall * 0.8, l.t.z, l.t.r, l.t.s * (1 - l.fall * 0.7));
                continue;
            }
            l.ryst = Math.max(0, l.ryst - dt * 3.2);
            l.ro -= dt;
            if (l.ro <= 0) {
                this.levende.delete(id);
                this.nyRute(id);
                continue;
            }
            const v = Math.sin(l.ryst * 22) * l.ryst * (tre ? 0.07 : 0.05);
            m.legg(
                l.t.x,
                l.t.y - 0.05,
                l.t.z,
                l.t.r,
                l.t.s * (1 + l.ryst * (tre ? 0.015 : 0.06)),
                v,
                v * 0.7
            );
        }
        for (const k in this.los) this.los[k as Vekst].ferdig();
    }
    private nyRute(id: string) {
        const k = id.slice(0, id.lastIndexOf(',')),
            r = this.ruter.get(k);
        if (r) this.fyll(r);
        this.mangler = true;
        this.her = '';
    }
    /** Rydder plass for noe som skal stå der for godt. */
    rydd(x: number, z: number, d: number) {
        for (const t of [...this.naert(x, z, d + 2)])
            if (Math.hypot(t.x - x, t.z - z) < d + BREDDE[t.slag] * t.s) this.ta(t, 1e9);
    }
    /** Trær og stein kommer tilbake etter en stund. */
    voks(na: number) {
        for (const [id, t] of this.borte)
            if (t <= na) {
                this.borte.delete(id);
                this.nyRute(id);
            }
    }
    kolliderer(x: number, z: number, r: number, ut: { x: number; z: number }) {
        for (const t of this.naert(x, z, 2.6)) {
            const b = BREDDE[t.slag];
            if (!b) continue;
            const m = b * t.s + r,
                dx = ut.x - t.x,
                dz = ut.z - t.z,
                d = Math.hypot(dx, dz);
            if (d < m && d > 1e-4) {
                ut.x = t.x + (dx / d) * m;
                ut.z = t.z + (dz / d) * m;
            }
        }
    }
    private lagGress(i: number, j: number): Gressrute {
        const m: number[] = [],
            c: number[] = [],
            b: number[] = [],
            bc: number[] = [],
            f = [0, 0, 0],
            w = new Float32Array(6),
            BL = ['#fff4f4', '#ffd36b', '#d9b8ff', '#ff9fb0', '#9fd0ff'].map((q) => new T.Color(q));
        for (let k = 0; k < 330; k++) {
            const x = (i + rutetall(i, j, k * 2 + 7)) * GRUTE,
                z = (j + rutetall(j, i, k * 2 + 8)) * GRUTE;
            if (Math.hypot(x, z) < BYRADIUS + 1) continue;
            const v = veiVed(x, z).d;
            if (v < 3.3) continue;
            const e = elvVed(x, z);
            if (e.d < e.bred + 1.5) continue;
            landIPunkt(x, z, w);
            const tett = w[0] + w[1] * 0.75 + w[2] * 0.6 + w[3] * 0.4 + w[5] * 0.5;
            if (rutetall(i + k, j, 3) > tett * (0.74 + 0.5 * stoy(x / 21, z / 21))) continue;
            const h = hoyde(x, z);
            if (h < 1.6) continue;
            const br = Math.hypot(hoyde(x + 1.5, z) - h, hoyde(x, z + 1.5) - h) / 1.5;
            if (br > 0.6 || (w[3] > 0.3 && h > 200)) continue;
            bakkefarge(x, z, h, br, f);
            const s = 0.75 + rutetall(k, i, j) * 0.75,
                a = rutetall(k, j, i + 5) * 6.283;
            M.compose(P.set(x, bakke(x, z), z), Q.setFromAxisAngle(OPP, a), S.setScalar(s));
            const blom = stoy(x / 17 + 90, z / 17) > 0.42 && w[0] + w[2] > 0.5 && k % 3 === 0;
            if (blom) {
                b.push(...M.elements);
                const q = BL[Math.floor(rutetall(Math.floor(x / 22), Math.floor(z / 22), 4) * 5)];
                bc.push(q.r, q.g, q.b);
            } else {
                m.push(...M.elements);
                c.push(f[0] * 1.06, f[1] * 1.08, f[2]);
            }
        }
        return {
            m: new Float32Array(m),
            c: new Float32Array(c),
            b: new Float32Array(b),
            bc: new Float32Array(bc),
        };
    }
    private leggGress(cx: number, cz: number) {
        const R = this.gressRadius,
            i0 = Math.floor(cx / GRUTE),
            j0 = Math.floor(cz / GRUTE),
            k = `${i0},${j0}`;
        if (k === this.gressHer) return;
        let nye = 0;
        const liste: [Gressrute, number][] = [];
        for (let d = 0; d <= R; d++)
            for (let j = -d; j <= d; j++)
                for (let i = -d; i <= d; i++) {
                    if (Math.max(Math.abs(i), Math.abs(j)) !== d) continue;
                    const n = `${i0 + i},${j0 + j}`;
                    let g = this.gressruter.get(n);
                    if (!g) {
                        if (nye++ > 14) continue;
                        this.gressruter.set(n, (g = this.lagGress(i0 + i, j0 + j)));
                    }
                    // Glissere lenger ute, der du ikke ser forskjellen.
                    liste.push([g, d < 2 ? 1 : d < 3 ? 0.7 : 0.4]);
                }
        if (nye <= 14) this.gressHer = k;
        for (const [m, a, f] of [
            [this.gress, 'm', 'c'],
            [this.blomst, 'b', 'bc'],
        ] as const) {
            m.tom();
            if (!m.m.instanceColor) m.m.setColorAt(0, new T.Color());
            const c = m.m.instanceColor!.array as Float32Array;
            for (const [g, del] of liste) {
                const fra = m.m.count;
                m.leggMange(g[a].subarray(0, Math.ceil((g[a].length / 16) * del) * 16));
                c.set(g[f].subarray(0, (m.m.count - fra) * 3), fra * 3);
            }
            m.ferdig();
        }
        if (this.gressruter.size > 420) this.gressruter.clear();
    }
    oppdater(cx: number, cz: number, ms: number) {
        this.leggGress(cx, cz);
        const i0 = Math.floor(cx / RUTE),
            j0 = Math.floor(cz / RUTE),
            k = `${i0},${j0}`;
        if (k === this.her && !this.mangler) return;
        this.nr++;
        const t = performance.now(),
            naer: Rute[] = [],
            fjern: Rute[] = [];
        let mangler = false;
        for (let d = 0; d <= this.fjernt; d++)
            for (let j = -d; j <= d; j++)
                for (let i = -d; i <= d; i++) {
                    if (
                        Math.max(Math.abs(i), Math.abs(j)) !== d ||
                        i * i + j * j > (this.fjernt + 0.5) ** 2
                    )
                        continue;
                    const finnes = this.ruter.has(`${i0 + i},${j0 + j}`);
                    if (!finnes && d > NAER && performance.now() - t > ms) {
                        mangler = true;
                        continue;
                    }
                    (d <= NAER ? naer : fjern).push(this.hent(i0 + i, j0 + j));
                }
        this.mangler = mangler;
        this.her = k;
        for (const slag of Object.keys(this.lag) as Vekst[]) {
            const m = this.lag[slag];
            m.tom();
            for (const r of naer) if (r.naer[slag]) m.leggMange(r.naer[slag]);
            m.ferdig();
            m.m.visible = m.m.count > 0;
        }
        this.fjern.forEach((m, n) => {
            m.tom();
            for (const r of fjern) m.leggMange(r.fjern[n]);
            m.ferdig();
        });
        if (this.ruter.size > 1500)
            for (const [n, r] of this.ruter) if (this.nr - r.brukt > 60) this.ruter.delete(n);
    }
    synlig(v: boolean) {
        for (const m of [
            ...Object.values(this.lag),
            ...Object.values(this.los),
            ...this.fjern,
            this.gress,
            this.blomst,
        ])
            m.m.visible = v;
        if (v) {
            this.her = this.gressHer = '';
            this.mangler = true;
        }
    }
    dispose() {
        for (const m of [
            ...Object.values(this.lag),
            ...Object.values(this.los),
            ...this.fjern,
            this.gress,
            this.blomst,
        ]) {
            m.m.geometry.dispose();
            (m.m.material as T.Material).dispose();
            m.m.dispose();
        }
    }
}
