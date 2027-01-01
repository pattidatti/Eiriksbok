// Klatreveiene slik de ser ut: ei bergnål med lyse tak i steinen, eføy, et tau ned baksiden og noe på toppen.

import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lyd } from '../lyd';
import { fot, framsida, KLATREVEIER, NAALR, type Klatrevei } from '../regler/klatreveier';
import { lagTilfeldig } from '../regler/tall';
import { gjor } from '../regler/spiller';
import type { Bruk, Spill } from '../spill';
import { stoff } from './bygg';

const del = (g: T.BufferGeometry, farge: string) => {
    const f = new T.Color(farge),
        n = g.index ? g.toNonIndexed() : g,
        v = n.attributes.position.count,
        c = new Float32Array(v * 3);
    for (let i = 0; i < v; i++) f.toArray(c, i * 3);
    n.deleteAttribute('uv');
    n.setAttribute('color', new T.BufferAttribute(c, 3));
    n.setAttribute('tint', new T.BufferAttribute(new Float32Array(v), 1));
    n.computeVertexNormals();
    return n;
};

/** Selve nåla, i lag med hver sin gråfarge. Den er aldri bredere enn veggen du klatrer i. */
const nalform = (k: Klatrevei) => {
    const r = lagTilfeldig(k.h * 97),
        deler: T.BufferGeometry[] = [],
        lag = Math.ceil(k.h / 2.4),
        h = (k.h + 2) / lag,
        a = framsida(k),
        paa = (v: number, ut: number, y: number) =>
            [Math.sin(v) * ut, y, Math.cos(v) * ut] as const,
        legg = (
            g: T.BufferGeometry,
            farge: string,
            p: readonly [number, number, number],
            vri = 0
        ) => {
            g.rotateY(vri);
            g.translate(...p);
            deler.push(del(g, farge));
        };
    // Lag på lag med stein. Kantene buler inn og ut, så det ser ut som berg og ikke en søyle.
    for (let i = 0; i < lag; i++) {
        const g = new T.CylinderGeometry(NAALR, NAALR, h, 13, 2),
            p = g.attributes.position,
            bul = Array.from({ length: 39 }, () => r());
        for (let n = 0; n < p.count; n++) {
            const x = p.getX(n),
                z = p.getZ(n),
                d = Math.hypot(x, z);
            if (d < 0.1) continue;
            const del_ = ((Math.round((Math.atan2(x, z) / (Math.PI * 2)) * 13) % 13) + 13) % 13,
                rad = Math.round((p.getY(n) / h + 0.5) * 2),
                k_ = (NAALR - bul[rad * 13 + del_] * (rad === 1 ? 0.7 : 0.35)) / d;
            p.setX(n, x * k_);
            p.setZ(n, z * k_);
        }
        legg(
            g,
            ['#8d837d', '#a0958b', '#7d756f', '#978a80'][i % 4],
            [0, -2 + h * (i + 0.5), 0],
            r() * 3
        );
    }
    // Knauser som stikker fram på sidene og bak, og mose nede ved foten.
    for (let i = 0; i < k.h * 1.3 + 8; i++) {
        const v = a + (r() < 0.5 ? -1 : 1) * (1.1 + r() * 2),
            y = i < 8 ? 0.1 : r() * (k.h - 1);
        legg(
            new T.DodecahedronGeometry(i < 8 ? 0.9 + r() * 0.6 : 0.35 + r() * 0.45, 0),
            i < 8 ? '#6f7d55' : ['#8d837d', '#a0958b', '#6f6862'][i % 3],
            paa(v, NAALR - 0.35, y),
            r() * 3
        );
    }
    // Takene går i sikksakk opp framsida. De er lyse, så de synes på lang vei.
    for (let y = 0.8, i = 0; y < k.h - 0.3; y += 0.95, i++) {
        const v = a + Math.sin(i * 1.15) * 0.32 + (r() - 0.5) * 0.08;
        legg(new T.BoxGeometry(0.75, 0.2, 0.34), '#f2e3bd', paa(v, NAALR - 0.02, y), v);
    }
    // Eføy ved siden av takene.
    for (let i = 0; i < k.h * 4; i++) {
        const v = a + (r() < 0.5 ? -1 : 1) * (0.55 + r() * 0.4),
            y = r() * (k.h - 0.6) * (i % 3 ? 1 : 0.3);
        legg(
            new T.TetrahedronGeometry(0.22 + r() * 0.18, 0),
            r() < 0.5 ? '#5f8f45' : '#79a64f',
            paa(v, NAALR - 0.12, y),
            r() * 3
        );
    }
    // Tauet ned baksiden, og knuten det henger i.
    legg(
        new T.CylinderGeometry(0.06, 0.06, k.h + 0.4, 5),
        '#d9b571',
        paa(a + Math.PI, NAALR + 0.05, (k.h + 0.4) / 2 - 0.2)
    );
    legg(new T.SphereGeometry(0.22, 6, 5), '#d9b571', paa(a + Math.PI, NAALR - 0.1, k.h + 0.3));
    legg(new T.CylinderGeometry(NAALR + 0.05, NAALR - 0.1, 0.35, 11), '#86a85a', [
        0,
        k.h - 0.17,
        0,
    ]);
    // En stang med vimpel, så nåla skiller seg fra vanlig berg.
    legg(new T.CylinderGeometry(0.07, 0.09, 3, 6), '#8a5f3c', [0, k.h + 1.5, 0]);
    legg(new T.BoxGeometry(1.4, 0.6, 0.05), '#e8a63a', [0.72, k.h + 2.65, 0]);
    return mergeGeometries(deler)!;
};

/** Det som ligger på toppen. Det ligger ved siden av stanga og forsvinner når du har tatt det. */
const byttet = (k: Klatrevei) => {
    const r = lagTilfeldig(k.h * 31),
        deler: T.BufferGeometry[] = [],
        legg = (g: T.BufferGeometry, farge: string, x: number, y: number, z: number) => {
            g.translate(x, y, z);
            deler.push(del(g, farge));
        };
    if (k.slag === 'kiste') {
        legg(new T.BoxGeometry(1.2, 0.6, 0.75), '#8a5a34', 0, 0.3, 0);
        legg(new T.BoxGeometry(1.26, 0.28, 0.8), '#a66f3f', 0, 0.72, 0);
        for (const x of [-0.4, 0.4])
            legg(new T.BoxGeometry(0.14, 0.9, 0.84), '#f2c34e', x, 0.45, 0);
        legg(new T.BoxGeometry(0.2, 0.22, 0.1), '#ffe08a', 0, 0.55, 0.42);
    } else
        for (let i = 0; i < 9; i++) {
            const x = (r() - 0.5) * 1.8,
                z = (r() - 0.5) * 1.4;
            if (k.slag === 'urter') {
                legg(new T.ConeGeometry(0.22, 0.6, 5), '#6fae4a', x, 0.3, z);
                legg(new T.IcosahedronGeometry(0.12, 0), i % 2 ? '#f6d94f' : '#b784e0', x, 0.65, z);
            } else
                legg(
                    new T.DodecahedronGeometry(0.25 + r() * 0.2, 0),
                    i % 3 ? '#c9743d' : '#7e8ba3',
                    x,
                    0.22,
                    z
                );
        }
    return mergeGeometries(deler)!;
};

export class Klatreveiene {
    private s: Spill;
    private liste: { k: Klatrevei; y: number; bytte: T.Mesh; bak: number }[];
    constructor(s: Spill) {
        this.s = s;
        const mat = stoff();
        this.liste = KLATREVEIER.map((k) => {
            const y = fot(k),
                nal = new T.Mesh(nalform(k), mat),
                bytte = new T.Mesh(byttet(k), mat),
                a = framsida(k);
            nal.position.set(k.x, y, k.z);
            bytte.position.set(k.x + Math.sin(a) * 1.5, y + k.h, k.z + Math.cos(a) * 1.5);
            bytte.rotation.y = a;
            nal.castShadow = nal.receiveShadow = true;
            s.ute.add(nal, bytte);
            s.natur.rydd(k.x, k.z, 16);
            return { k, y, bytte, bak: a + Math.PI };
        });
        s.hoyder.sett('klatrevei', {
            vegger: this.liste.map(({ k, y }) => ({
                x: k.x,
                z: k.z,
                r: 0,
                hl: NAALR,
                hb: NAALR,
                rund: true,
                y0: y - 3,
                y1: y + k.h,
            })),
            flater: this.liste.map(({ k, y }) => ({
                x: k.x,
                z: k.z,
                r: 0,
                hl: NAALR,
                hb: NAALR,
                rund: true,
                y: y + k.h,
            })),
        });
        s.nyeVegger();
        this.steg();
    }
    /** Er det tatt? Det som vokser igjen, er borte ut dagen. */
    private tatt(k: Klatrevei) {
        const d = this.s.sp.gjort[`kv:${k.id}`];
        return !!d && (!k.daglig || d === this.s.idag());
    }
    steg() {
        for (const q of this.liste) q.bytte.visible = !this.tatt(q.k);
    }
    bruk(): Bruk {
        const s = this.s,
            j = s.jeg;
        for (const q of this.liste) {
            const { k, y } = q;
            if (Math.abs(j.y - y - k.h) > 0.6 || Math.hypot(j.x - k.x, j.z - k.z) > NAALR + 0.3)
                continue;
            if (!this.tatt(k)) return { tekst: k.knapp, gjor: () => this.ta(q) };
            return {
                tekst: 'Fir deg ned',
                gjor: () => {
                    lyd('rull', 0.6);
                    s.flyttTil(
                        k.x + Math.sin(q.bak) * (NAALR + 1.2),
                        k.z + Math.cos(q.bak) * (NAALR + 1.2),
                        q.bak
                    );
                    s.kropp.landet();
                },
            };
        }
        return null;
    }
    private ta({ k, y, bytte }: { k: Klatrevei; y: number; bytte: T.Mesh }) {
        const s = this.s,
            { x, z } = bytte.position,
            topp = y + k.h;
        const forste = !s.sp.gjort[`kv:${k.id}`];
        s.sp.gjort[`kv:${k.id}`] = s.idag();
        bytte.visible = false;
        for (const [t, n] of k.ting) s.slippTing(t, n, x, topp + 0.8, z);
        if (k.kobber) s.faPenger(k.kobber, x, topp + 1, z);
        if (forste) {
            s.gaXp('klatre', k.xp);
            gjor(s.sp, 'topp');
        }
        lyd('seier', 0.4);
        s.effekter.sprut(x, topp + 0.9, z, 26, ['#ffcf4a', '#fff2b0'], {
            fart: 4,
            opp: 7,
            s: 0.15,
            liv: 1.1,
            glo: true,
        });
        s.tavle.endret();
    }
}
