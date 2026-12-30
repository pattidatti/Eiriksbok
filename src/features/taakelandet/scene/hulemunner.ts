// Åpningene til de små, hemmelige hulene. De ligger ved foten av bratte berg, og lager litt lys.

import * as T from 'three';
import { AAPNINGER, type Smaahule } from '../regler/huler';
import { lyd } from '../lyd';
import { bakke } from '../regler/kart';
import { klem } from '../regler/tall';
import type { Spill } from '../spill';
import { fro, kvalitet, stoff, tilf } from './bygg';
import { berg, medMose, myk } from './funnmodeller';
import { GROV } from './former';
import * as del from './huledeler';
import { Ildsted } from './ild';
import { NESE, haugformer, haugkropp, haugnese } from './snorkehaug';

/** Stein, mose og skinnet innerst, for hvert slag hule. */
const FARGE: {
    stein: string[];
    topp: string;
    skinn: string;
    krystall: [string, string, string];
}[] = [
    {
        stein: ['#8b8397', '#9d95a8', '#79718a'],
        topp: '#86a657',
        skinn: '#ffb45c',
        krystall: ['*#2fb8a8', '*#5fe0cc', '*#c8fff2'],
    },
    {
        stein: ['#87869c', '#9a99ae', '#757389'],
        topp: '#7fa65c',
        skinn: '#6fb4ff',
        krystall: ['*#3a7be0', '*#6fb4ff', '*#d4ecff'],
    },
    {
        stein: ['#8d7a92', '#a08ca4', '#786680'],
        topp: '#86a657',
        skinn: '#ff6a7e',
        krystall: ['*#d02f5a', '*#ff6a7e', '*#ffd0c8'],
    },
    {
        stein: ['#9fc0d8', '#b8d6ea', '#88abc8'],
        topp: '#f4fbff',
        skinn: '#9fe6ff',
        krystall: ['*#5fc8f0', '*#a2ecff', '*#f2fdff'],
    },
    {
        stein: ['#7c8088', '#8f959b', '#6b6e79'],
        topp: '#6fa050',
        skinn: '#7dffb0',
        krystall: ['*#38b86a', '*#7dffb0', '*#e2ffe8'],
    },
    {
        stein: ['#5e4a58', '#735c69', '#4b3947'],
        topp: '#7a6470',
        skinn: '#ff8a3c',
        krystall: ['*#e0481c', '*#ff8a3c', '*#ffe0a0'],
    },
];
const munn = (h: Smaahule) => {
    fro(200 + h.nr);
    const f = FARGE[h.sone],
        b = myk();
    let nr = 0;
    // Slitte steiner med myke kanter, og mose der det vender opp.
    const klump = (x: number, y: number, z: number, r: number, s: [number, number, number]) => {
        const k = r * (0.96 + tilf() * 0.16);
        b.mal(
            berg(h.nr * 40 + nr++, r > 0.6 && kvalitet.hoy ? 2 : 1, 0.3),
            medMose(f.stein[Math.floor(tilf() * 3)], 0.42, f.topp),
            x,
            y,
            z,
            0,
            tilf() * 6,
            0,
            [s[0] * k, s[1] * k, s[2] * k]
        );
    };
    // Mørket, og et svakt skinn langt der inne.
    b.legg(new T.CircleGeometry(1.95, 14, -0.35, Math.PI + 0.7), '#0d0818', 0, 0.55, 0.05);
    const natt = new T.Color('#0d0818'),
        lys = new T.Color(f.skinn);
    for (let i = 1; i <= 7; i++)
        b.legg(
            new T.CircleGeometry(1.6 - i * 0.19, 16),
            '#' +
                natt
                    .clone()
                    .lerp(lys, (i / 7) ** 1.8 * 0.85)
                    .getHexString(),
            0,
            0.95 - i * 0.03,
            0.05 + i * 0.02
        );
    // Skjeve steiner rundt åpningen. Ingen har hugget dem, så ingen er like.
    for (let i = 0; i < 9; i++) {
        const a = -0.25 + (i / 8) * (Math.PI + 0.5),
            r = 0.72 + tilf() * 0.36;
        klump(
            Math.cos(a) * (2.2 + tilf() * 0.2),
            0.6 + Math.sin(a) * (2.05 + tilf() * 0.25),
            0.25 + tilf() * 0.35,
            r,
            [1, 1, 1.15]
        );
    }
    // Berget bak, så åpningen vokser rett ut av bakken.
    for (const [x, y, z, r] of [
        [0, 2.5, -2.4, 2.6],
        [-2.5, 1.1, -2, 2.4],
        [2.5, 1.1, -2, 2.4],
        [-1.2, 3.1, -4.6, 2.9],
        [1.6, 2.6, -4.8, 3],
        [-3.8, 0.4, -0.9, 1.4],
        [3.9, 0.3, -0.7, 1.2],
    ])
        klump(x, y, z, r, [1.15, 0.95, 1]);
    for (let i = 0; i < 7; i++) {
        const s = i % 2 ? 1 : -1;
        klump(s * (2 + tilf() * 2.6), 0.06, 1.2 + tilf() * 2, 0.22 + tilf() * 0.24, [1.2, 0.8, 1]);
    }
    return b.geo(0.22);
};
const P = new T.Vector3();
type Munn = { h: Smaahule; o: T.Group; geo: T.BufferGeometry[]; kropp?: T.Mesh; nese?: T.Mesh };

export class Hulemunner {
    private mat = stoff();
    private paa = new Map<number, Munn>();
    private sjekk = 0;
    private s: Spill;
    private til: T.Object3D;
    constructor(s: Spill, til: T.Object3D) {
        this.s = s;
        this.til = til;
    }
    /** Faklene ved Snorkehaugen brenner og lyser. */
    readonly baal: Ildsted[] = [];
    private pust = 0;
    /** Haugen puster inn i nesten to sekunder, og blåser ut så nesa blafrer. */
    private snork(dt: number) {
        const m = [...this.paa.values()].find((q) => q.nese);
        if (!m) return;
        const for_ = this.pust,
            t = (this.pust = (this.pust + dt) % 3.6),
            inn = t < 1.7 ? t / 1.7 : 1 - (t - 1.7) / 1.9,
            u = inn * inn * (3 - 2 * inn),
            ut = t > 1.7 && t < 2.9 ? Math.sin((t - 1.7) * 34) * 0.035 * (2.9 - t) : 0;
        m.kropp!.scale.set(1 + u * 0.012, 1 + u * 0.035, 1 + u * 0.012);
        m.nese!.scale.set(1.22 + u * 0.11 + ut, 1.22 + u * 0.07 - ut, 1.22 + u * 0.06);
        m.nese!.rotation.x = -u * 0.07 + ut;
        const { s } = this,
            d = Math.hypot(m.h.x - s.jeg.x, m.h.z - s.jeg.z);
        if (d > 70 || s.hule) return;
        if (t < for_) lyd('snork', klem(0.95 - d / 60, 0, 1) ** 1.3 * 0.8);
        if (!(for_ < 1.75 && t >= 1.75)) return;
        // Pusten kommer ut av neseborene som varm damp.
        for (const q of [-1, 1]) {
            m.nese!.updateWorldMatrix(true, false);
            P.set(q * 0.5, -0.75, 1.1).applyMatrix4(m.nese!.matrixWorld);
            s.effekter.sprut(P.x, P.y, P.z, 5, ['#f4ecff', '#e4dcf4'], {
                fart: 0.7,
                opp: -0.4,
                s: 0.34,
                g: -1.1,
                liv: 1.5,
                sprett: false,
                spred: 0.12,
            });
        }
    }
    steg(dt: number) {
        this.snork(dt);
        if ((this.sjekk -= dt) > 0) return;
        this.sjekk = 0.7;
        const { x, z } = this.s.jeg;
        for (const h of AAPNINGER) {
            const d = Math.hypot(h.x - x, h.z - z),
                m = this.paa.get(h.nr);
            if (!m && d < 190) this.lag(h);
            else if (m && d > 230) this.vekk(m);
        }
    }
    /** Fjellet rundt hver åpning. Bygges én gang og deles ut hver gang du kommer tilbake. */
    private berg = new Map<number, T.BufferGeometry>();
    private nesa!: T.BufferGeometry;
    private form(h: Smaahule) {
        let g = this.berg.get(h.nr);
        if (!g) {
            GROV.paa = !!h.haug && !kvalitet.hoy;
            g = h.haug ? haugkropp() : munn(h);
            if (h.haug) this.nesa = haugnese();
            GROV.paa = false;
            this.berg.set(h.nr, g);
        }
        return g;
    }
    *forbered() {
        for (const h of [...AAPNINGER].sort((a, b) => +!!b.haug - +!!a.haug)) yield this.form(h);
    }
    private lag(h: Smaahule) {
        const o = new T.Group(),
            geo: T.BufferGeometry[] = [],
            ny: Munn = { h, o, geo },
            legg = (g: T.BufferGeometry, x: number, y: number, z: number, r: number, s: number) => {
                const m = new T.Mesh(g, this.mat);
                m.position.set(x, y, z);
                m.rotation.y = r;
                m.scale.setScalar(s);
                m.castShadow = m.receiveShadow = true;
                o.add(m);
                if (!geo.includes(g)) geo.push(g);
                return m;
            },
            k = del.krystall(FARGE[h.sone].krystall, 5, 90 + h.nr);
        if (h.haug) {
            ny.kropp = legg(this.form(h), 0, 0, 0, 0, 1);
            ny.nese = legg(this.nesa, ...NESE, 0, 1.22);
            // Lys på hver side av munnen, så ingen leter etter veien inn.
            const p = del.fakkel();
            for (const q of [-1, 1]) {
                legg(p, q * 3.7, 0, 1.6, q, 1.15);
                const c = Math.cos(h.r),
                    v = Math.sin(h.r);
                this.baal.push(
                    new Ildsted(
                        h.x + c * q * 3.7 + v * 1.6,
                        bakke(h.x, h.z) + 2.55,
                        h.z - v * q * 3.7 + c * 1.6,
                        0.5,
                        0.48
                    )
                );
            }
            this.s.hoyder.sett('haugen', haugformer(h.x, bakke(h.x, h.z), h.z, h.r));
        } else legg(this.form(h), 0, 0, 0, 0, 1);
        // Det som vokser inne i hula, har funnet veien ut. Den som ser etter, ser det.
        if (!h.haug) {
            legg(k, 2.9, 0, 1.5, 0.6, 0.85);
            legg(k, -3.5, -0.05, 1, 2.2, 0.6);
        }
        if ((h.sone === 0 && !h.haug) || h.sone === 4) legg(del.rot(), 0.1, 2.95, 0.75, 0, 0.62);
        if (h.sone === 3) legg(del.istapp(), 0, 2.45, 0.7, 0, 0.95);
        if (h.sone !== 3 && h.sone !== 5 && !h.haug) {
            const p = del.sopp();
            legg(p, -2.6, 0, 2, 0, 0.95);
            legg(p, 3.8, 0, 2.4, 1.9, 0.6);
        }
        if (h.id === 'ravn' || h.id === 'smugler') {
            const p = del.fakkel();
            legg(p, 1.75, 1.75, 0.95, 0, 0.8);
        }
        o.position.set(h.x, bakke(h.x, h.z) - 0.05, h.z);
        o.rotation.y = h.r;
        this.til.add(o);
        // Stien inn mot åpningen er fri. En stein midt foran stoppet folk i et halvt minutt.
        for (const [d, r] of h.haug
            ? [
                  [-7.5, 12],
                  [2, 6],
                  [9, 5],
                  [15, 4],
              ]
            : [
                  [0, 5],
                  [5, 4.6],
                  [10, 4.2],
                  [15, 3.6],
              ])
            this.s.natur.rydd(h.x + Math.sin(h.r) * d, h.z + Math.cos(h.r) * d, r);
        this.paa.set(h.nr, ny);
    }
    private vekk(m: Munn) {
        this.til.remove(m.o);
        if (m.h.haug) {
            this.s.hoyder.sett('haugen', null);
            this.baal.length = 0;
        }
        for (const g of m.geo) g.dispose();
        this.paa.delete(m.h.nr);
    }
    dispose() {
        for (const m of [...this.paa.values()]) this.vekk(m);
        this.mat.dispose();
    }
}
