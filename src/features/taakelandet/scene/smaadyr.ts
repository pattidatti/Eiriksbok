// De minste: frosker i vannkanten, ekorn som piler opp i treet når du kommer, pinnsvin om natta, og
// ryper som ligger så godt gjemt i gresset at du først ser dem når de braker opp foran føttene dine.
// Bare til pynt: hver maskin har sine egne.

import * as T from 'three';
import { tjernVed } from '../regler/former';
import { bakke, elvVed, landsdel, vannflate, veiVed } from '../regler/kart';
import { klem, lagTilfeldig, rutetall, vinkel } from '../regler/tall';
import type { Spill } from '../spill';
import { villyd } from '../villyd';
import { felles } from './bygg';
import { Flokk, dyrestoff } from './dyremodeller';
import { erTre } from './natur';

type Slag = 'frosk' | 'ekorn' | 'pinnsvin' | 'rype';
type Liten = {
    slag: Slag;
    rute: string;
    x: number;
    y: number;
    z: number;
    r: number;
    s: number;
    vis: number;
    t: 'ro' | 'hopp' | 'flykter' | 'klatrer' | 'titter' | 'borte';
    tid: number;
    fase: number;
    fart: number;
    /** Dit den vil: vannet, treet eller et sted å snuse. */
    mx: number;
    mz: number;
    hx: number;
    hz: number;
    /** Hvor høyt den er kommet i treet, og hvor tykk stammen er. */
    hoyt: number;
    stamme: number;
    lyd: number;
};
const RUTE = 40,
    RYPE = [new T.Color('#b8875a'), new T.Color('#9a6a48')],
    FROSK = [new T.Color('#ffffff'), new T.Color('#ffd9a0'), new T.Color('#c8e8ff')],
    TAU = Math.PI * 2;

const EL = { d: 0, h: 0, bred: 0 },
    TJ = { d: 0, y: 0 },
    tilVann = (x: number, z: number) => {
        const e = elvVed(x, z, EL);
        tjernVed(x, z, TJ);
        return Math.min(e.d - e.bred, TJ.d);
    };
/** Et punkt rett ved vannet, og et punkt ute i det. Null når det ikke er vann i nærheten. */
const vannkanten = (x: number, z: number): [number, number, number, number] | null => {
    if (tilVann(x, z) > 30) return null;
    for (let k = 0; k < 7; k++) {
        const d = tilVann(x, z),
            gx = tilVann(x + 0.6, z) - d,
            gz = tilVann(x, z + 0.6) - d,
            l = Math.hypot(gx, gz) || 1;
        if (d > 0.4 && d < 1.8 && bakke(x, z) > vannflate(x, z) + 0.05) {
            const vx = x - (gx / l) * (d + 2.4),
                vz = z - (gz / l) * (d + 2.4);
            return vannflate(vx, vz) > bakke(vx, vz) + 0.1 ? [x, z, vx, vz] : null;
        }
        x -= (gx / l) * (d - 1.1);
        z -= (gz / l) * (d - 1.1);
    }
    return null;
};

export class Smaadyr {
    private s: Spill;
    private liste: Liten[] = [];
    private vent = 0;
    private stille = new Map<string, number>();
    private mat = dyrestoff();
    private flokker = new Map<Slag, Flokk>();
    constructor(s: Spill) {
        this.s = s;
    }
    /** Fyller rutene rundt eleven. De samme dyra bor på de samme stedene hver gang. */
    private finn() {
        const { s } = this,
            { x, z } = s.jeg,
            langt = s.hoy ? 66 : 36,
            natt = felles.natt.value,
            her = new Set(this.liste.map((d) => d.rute));
        this.liste = this.liste.filter(
            (d) => Math.hypot(d.x - x, d.z - z) < langt + 16 && !(d.t === 'borte' && d.vis <= 0)
        );
        for (let i = Math.floor((x - langt) / RUTE); i <= Math.floor((x + langt) / RUTE); i++)
            for (let j = Math.floor((z - langt) / RUTE); j <= Math.floor((z + langt) / RUTE); j++) {
                const id = `${i},${j}`;
                if (her.has(id) || (this.stille.get(id) ?? -1) > s.naa) continue;
                const u = lagTilfeldig(rutetall(i, j, 171) * 1e9),
                    px = (i + u()) * RUTE,
                    pz = (j + u()) * RUTE,
                    a = Math.hypot(px - x, pz - z);
                if (a > langt || a < 18 || Math.hypot(px, pz) < 78) continue;
                const land = landsdel(px, pz);
                if (land === 'hav' || land === 'ild') continue;
                const nytt = this.velg(u, px, pz, natt, land === 'fjell');
                if (!nytt) {
                    this.stille.set(id, s.naa + 25);
                    continue;
                }
                this.liste.push({ ...nytt, rute: id });
            }
    }
    private velg(
        u: () => number,
        px: number,
        pz: number,
        natt: number,
        fjell: boolean
    ): Omit<Liten, 'rute'> | null {
        const ny = (slag: Slag, x: number, z: number, s: number) => ({
            slag,
            x,
            z,
            y: bakke(x, z),
            r: u() * TAU,
            s,
            vis: 0,
            t: 'ro' as const,
            tid: 1 + u() * 3,
            fase: u() * TAU,
            fart: 0,
            mx: x,
            mz: z,
            hx: x,
            hz: z,
            hoyt: 0,
            stamme: 0.4,
            lyd: 1 + u() * 4,
        });
        // Vannkanten først: der bor frosken.
        const kant = vannkanten(px, pz);
        if (kant) {
            const [x, z, vx, vz] = kant;
            return { ...ny('frosk', x, z, 1.25 + u() * 0.5), mx: vx, mz: vz };
        }
        const tall = u();
        if (natt > 0.45 && tall < 0.35 && this.torr(px, pz)) return ny('pinnsvin', px, pz, 1.7);
        if (natt < 0.7 && tall < 0.6 && !fjell)
            for (const t of this.s.natur.naert(px, pz, 14))
                if (erTre(t.slag)) {
                    const v = u() * TAU,
                        x = t.x + Math.sin(v) * 3.4,
                        z = t.z + Math.cos(v) * 3.4;
                    if (!this.torr(x, z)) continue;
                    return { ...ny('ekorn', x, z, 1.55), mx: t.x, mz: t.z, stamme: 0.42 * t.s };
                }
        // Rypene ligger der gresset er høyt, og aldri midt i veien.
        if (tall > 0.55 && this.torr(px, pz) && veiVed(px, pz).d > 5) return ny('rype', px, pz, 1);
        return null;
    }
    private torr(x: number, z: number) {
        return vannflate(x, z) < bakke(x, z) - 0.1;
    }
    steg(dt: number) {
        if ((this.vent -= dt) < 0) {
            this.vent = 0.8;
            this.finn();
        }
        const { s } = this,
            j = s.jeg,
            braak = 0.55 + klem(s.farten / 7, 0, 1) * 0.6;
        for (const d of this.liste) {
            const a = Math.hypot(d.x - j.x, d.z - j.z),
                naer = Math.abs(d.y - j.y) < 7 ? a : 99;
            d.vis = klem(d.vis + (d.t === 'borte' ? -dt * 5 : dt * 1.6), 0, 1);
            d.tid -= dt;
            if (d.slag === 'rype') this.rypa(d, naer);
            else if (d.slag === 'frosk') this.frosken(d, dt, naer / braak);
            else if (d.slag === 'ekorn') this.ekornet(d, dt, a, naer / braak);
            else this.pinnsvinet(d, dt, naer);
        }
    }
    private bort(d: Liten, sek: number) {
        d.t = 'borte';
        this.stille.set(d.rute, this.s.naa + sek);
    }
    private rypa(d: Liten, a: number) {
        const { s } = this;
        if (d.t === 'borte' || a > 3.4 || s.kropp.modus !== 'gaa') return;
        s.funn.dyr.letterFra(
            d.x,
            d.y + 0.2,
            d.z,
            3 + Math.floor(d.fase % 3),
            RYPE[d.fase > 3 ? 1 : 0],
            1.5
        );
        villyd(s, 'vinger', d.x, d.z, 1, 40);
        s.kamera.stot(0.05);
        s.effekter.sprut(d.x, d.y + 0.4, d.z, 14, ['#8fcf5a', '#c9a27a', '#ffffff'], {
            fart: 3.4,
            opp: 4.4,
            s: 0.14,
            g: 7,
            liv: 1,
        });
        d.vis = 0;
        this.bort(d, 90);
    }
    private frosken(d: Liten, dt: number, a: number) {
        const { s } = this;
        if ((d.lyd -= dt) < 0) {
            d.lyd = (felles.natt.value > 0.4 ? 1.4 : 3.5) + Math.random() * 4;
            if (d.t === 'ro') villyd(s, 'kvekk', d.x, d.z, 0.5, 32);
        }
        if (d.t === 'ro' && a < 5.5) {
            d.t = 'flykter';
            d.fase = 0;
        }
        if (d.t !== 'flykter' && d.t !== 'hopp') {
            // Et lite hopp for seg selv innimellom.
            if (d.tid < 0) {
                d.tid = 3 + Math.random() * 6;
                d.r += (Math.random() - 0.5) * 2;
            }
            return;
        }
        // To lange hopp, og så er den under vann.
        const v = Math.atan2(d.mx - d.x, d.mz - d.z);
        d.r += vinkel(d.r, v) * Math.min(1, dt * 14);
        d.fase += dt * 7.5;
        d.x += Math.sin(v) * dt * 5.2;
        d.z += Math.cos(v) * dt * 5.2;
        d.y = bakke(d.x, d.z);
        if (vannflate(d.x, d.z) > bakke(d.x, d.z) + 0.12 || d.fase > 12) {
            const y = vannflate(d.x, d.z);
            villyd(s, 'plask', d.x, d.z, 0.6, 34);
            s.effekter.sprut(d.x, y + 0.05, d.z, 10, ['#d8f4ff', '#8fd0e8'], {
                fart: 1.6,
                opp: 3.6,
                s: 0.1,
                liv: 0.6,
            });
            d.vis = 0;
            this.bort(d, 30);
        }
    }
    private ekornet(d: Liten, dt: number, a: number, naer: number) {
        const { s } = this,
            tx = d.mx,
            tz = d.mz,
            j = s.jeg;
        if (d.t === 'ro') {
            d.fase += dt * 9;
            d.fart = 0;
            if (d.tid < 0) {
                d.tid = 1.5 + Math.random() * 3;
                d.r += (Math.random() - 0.5) * 2.4;
            }
            if (naer < 9) d.t = 'flykter';
        } else if (d.t === 'flykter') {
            const v = Math.atan2(tx - d.x, tz - d.z);
            d.r += vinkel(d.r, v) * Math.min(1, dt * 12);
            d.fart = 7;
            d.fase += dt * 17;
            d.x += Math.sin(v) * 7 * dt;
            d.z += Math.cos(v) * 7 * dt;
            d.y = bakke(d.x, d.z);
            if (Math.hypot(tx - d.x, tz - d.z) < d.stamme + 0.15) {
                d.t = 'klatrer';
                d.hoyt = 0.2;
            }
        } else if (d.t === 'klatrer' || d.t === 'titter') {
            // Alltid på den siden av stammen som vender bort fra deg.
            const bak = Math.atan2(tx - j.x, tz - j.z) + (d.t === 'titter' ? 1.15 : 0),
                v = Math.atan2(d.x - tx, d.z - tz),
                w = v + klem(vinkel(v, bak), -dt * 4.5, dt * 4.5);
            d.x = tx + Math.sin(w) * d.stamme;
            d.z = tz + Math.cos(w) * d.stamme;
            d.r = w + Math.PI;
            const opp = d.t === 'klatrer' && d.hoyt < 2.9;
            d.fart = opp ? 5 : 0;
            if (opp) {
                d.hoyt += dt * 4.8;
                d.fase += dt * 22;
            } else if (d.t === 'klatrer') {
                d.t = 'titter';
                d.tid = 7;
            }
            d.y = bakke(tx, tz) + d.hoyt;
            if (d.t === 'titter' && (d.lyd -= dt) < 0) {
                d.lyd = 1.6 + Math.random() * 2;
                villyd(s, 'knekk', d.x, d.z, 0.25, 18);
            }
            if (d.t === 'titter' && (naer < 3.4 || d.tid < 0)) {
                // Opp i krona, og borte.
                d.hoyt += dt * 6;
                d.fase += dt * 22;
                d.fart = 5;
                if (d.hoyt > 4.6) this.bort(d, 45);
            }
            if (a > 24 && d.t === 'titter') this.bort(d, 4);
        } else {
            d.y += dt * 5;
        }
    }
    private pinnsvinet(d: Liten, dt: number, a: number) {
        const { s } = this;
        if (felles.natt.value < 0.2) return this.bort(d, 60);
        const redd = a < 4.6;
        d.t = redd ? 'titter' : 'ro';
        d.hoyt = klem(d.hoyt + (redd ? dt * 5 : -dt * 0.7), 0, 1);
        if (redd || d.hoyt > 0.1) {
            d.fart = 0;
            return;
        }
        if (d.tid < 0) {
            d.tid = 3 + Math.random() * 4;
            const v = Math.random() * TAU;
            d.mx = d.hx + Math.sin(v) * 5;
            d.mz = d.hz + Math.cos(v) * 5;
            villyd(s, 'snufs', d.x, d.z, 0.25, 18);
        }
        const e = Math.hypot(d.mx - d.x, d.mz - d.z);
        d.fart = e > 0.4 ? 0.7 : 0;
        if (!d.fart) return;
        d.r += klem(vinkel(d.r, Math.atan2(d.mx - d.x, d.mz - d.z)), -dt * 3, dt * 3);
        const nx = d.x + Math.sin(d.r) * d.fart * dt,
            nz = d.z + Math.cos(d.r) * d.fart * dt;
        if (this.torr(nx, nz)) {
            d.x = nx;
            d.z = nz;
            d.y = bakke(nx, nz);
        }
        d.fase += dt * 11;
    }
    private flokk(slag: Slag) {
        let f = this.flokker.get(slag);
        if (!f)
            this.flokker.set(
                slag,
                (f = new Flokk(this.s.ute, slag as 'frosk', 12, this.mat, false, !this.s.hoy))
            );
        return f;
    }
    tegn() {
        const t = felles.tid.value,
            j = this.s.jeg;
        for (const f of this.flokker.values()) f.tom();
        for (const d of this.liste) {
            if (d.slag === 'rype' || d.vis <= 0) continue;
            const p = { x: d.x, y: d.y, z: d.z, r: d.r, s: d.s * d.vis };
            if (d.slag === 'frosk') {
                const h = d.t === 'flykter' ? Math.abs(Math.sin(d.fase)) : 0;
                p.y += h * 0.75;
                this.flokk('frosk').legg(
                    p,
                    [-1.4 * h, 0, 0, 0],
                    d.t === 'flykter' ? -Math.cos(d.fase) * 0.5 : 0,
                    0,
                    FROSK[Math.floor(d.s * 100) % 3]
                );
            } else if (d.slag === 'ekorn') {
                const oppe = d.t === 'klatrer' || d.t === 'titter' || d.t === 'borte',
                    h = d.fart ? Math.sin(d.fase) : 0,
                    // Halen vipper hele tida.
                    hale = d.fart ? h * 0.5 : Math.max(0, Math.sin(t * 5 + d.s * 9)) * 0.7;
                if (!oppe) p.y += Math.max(0, h) * 0.22;
                this.flokk('ekorn').legg(
                    p,
                    [
                        d.fart ? h * 0.8 : hale * 0.3,
                        d.t === 'ro' ? 0.25 + Math.sin(t * 14 + d.s) * 0.12 : 0,
                        d.t === 'titter'
                            ? klem(vinkel(d.r, Math.atan2(j.x - d.x, j.z - d.z)), -1.2, 1.2)
                            : 0,
                        0,
                    ],
                    oppe ? -1.45 : d.fart ? -Math.cos(d.fase) * 0.3 : 0
                );
            } else {
                // Den ruller seg sammen til en ball med pigger.
                p.y -= d.hoyt * 0.05;
                this.flokk('pinnsvin').legg(
                    p,
                    [d.fart ? Math.sin(d.fase) * 0.6 : d.hoyt * 1.2, d.hoyt * 1.9, 0, 0],
                    d.hoyt * 0.35
                );
            }
        }
        for (const f of this.flokker.values()) f.ferdig();
    }
    dispose() {
        for (const f of this.flokker.values()) f.dispose();
        this.mat.dispose();
    }
}
