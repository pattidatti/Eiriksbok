// Åpningene til de små, hemmelige hulene. De ligger ved foten av bratte berg, og lager litt lys.

import * as T from 'three';
import { HULER, type Smaahule } from '../regler/huler';
import { bakke } from '../regler/kart';
import type { Spill } from '../spill';
import { fro, kvalitet, stoff, tilf } from './bygg';
import { berg, medMose, myk } from './funnmodeller';
import * as del from './huledeler';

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
type Munn = { h: Smaahule; o: T.Group; geo: T.BufferGeometry[] };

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
    steg(dt: number) {
        if ((this.sjekk -= dt) > 0) return;
        this.sjekk = 0.7;
        const { x, z } = this.s.jeg;
        for (const h of HULER) {
            const d = Math.hypot(h.x - x, h.z - z),
                m = this.paa.get(h.nr);
            if (!m && d < 190) this.lag(h);
            else if (m && d > 230) this.vekk(m);
        }
    }
    private lag(h: Smaahule) {
        const o = new T.Group(),
            geo: T.BufferGeometry[] = [],
            legg = (g: T.BufferGeometry, x: number, y: number, z: number, r: number, s: number) => {
                const m = new T.Mesh(g, this.mat);
                m.position.set(x, y, z);
                m.rotation.y = r;
                m.scale.setScalar(s);
                m.castShadow = m.receiveShadow = true;
                o.add(m);
                if (!geo.includes(g)) geo.push(g);
            },
            k = del.krystall(FARGE[h.sone].krystall, 5, 90 + h.nr);
        legg(munn(h), 0, 0, 0, 0, 1);
        // Det som vokser inne i hula, har funnet veien ut. Den som ser etter, ser det.
        legg(k, 2.9, 0, 1.5, 0.6, 0.85);
        legg(k, -3.5, -0.05, 1, 2.2, 0.6);
        if (h.sone === 0 || h.sone === 4) legg(del.rot(), 0.1, 2.95, 0.75, 0, 0.62);
        if (h.sone === 3) legg(del.istapp(), 0, 2.45, 0.7, 0, 0.95);
        if (h.sone !== 3 && h.sone !== 5) {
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
        this.s.natur.rydd(h.x, h.z, 5);
        this.s.natur.rydd(h.x + Math.sin(h.r) * 6, h.z + Math.cos(h.r) * 6, 3.5);
        this.paa.set(h.nr, { h, o, geo });
    }
    private vekk(m: Munn) {
        this.til.remove(m.o);
        for (const g of m.geo) g.dispose();
        this.paa.delete(m.h.nr);
    }
    dispose() {
        for (const m of [...this.paa.values()]) this.vekk(m);
        this.mat.dispose();
    }
}
