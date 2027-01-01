// Klatreveiene slik de ser ut: troll som ble til stein, med gress på alt du kan stå på og lyse tak der du klatrer.

import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lyd } from '../lyd';
import type { Flate, Vegg } from '../regler/flater';
import {
    BORTE,
    fot,
    framsida,
    glid,
    HOLDER,
    KANT,
    KLATREVEIER,
    ute,
    type Del,
    type Klatrevei,
} from '../regler/klatreveier';
import { lagTilfeldig } from '../regler/tall';
import { gjor } from '../regler/spiller';
import type { Bruk, Spill } from '../spill';
import { stoff } from './bygg';

const del = (g: T.BufferGeometry, farge: string, tint = 0) => {
    const f = new T.Color(farge),
        n = g.index ? g.toNonIndexed() : g,
        v = n.attributes.position.count,
        c = new Float32Array(v * 3);
    for (let i = 0; i < v; i++) f.toArray(c, i * 3);
    n.deleteAttribute('uv');
    n.setAttribute('color', new T.BufferAttribute(c, 3));
    n.setAttribute('tint', new T.BufferAttribute(new Float32Array(v).fill(tint), 1));
    n.computeVertexNormals();
    return n;
};

/** Grunnfarge for berg: mørk, lys og mose. */
const BERG = ['#736c68', '#a59a8f', '#71834d'],
    TRE = ['#5d4d40', '#8f7a63', '#71834d'],
    HELLE = ['#565e6d', '#7f899a', '#7f899a'];
/** Farger hver lille flate for seg: store, rolige flekker, litt ulikhet, og mose der det vender opp. */
const stein = (g: T.BufferGeometry, farge: string[], r: () => number) => {
    const n = del(g, farge[0]),
        p = n.attributes.position,
        v = n.attributes.normal,
        c = n.attributes.color,
        [morkt, lyst, mose] = farge.map((f) => new T.Color(f)),
        f = new T.Color();
    for (let i = 0; i < p.count; i += 3) {
        const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i),
            flekk = 0.5 + 0.5 * Math.sin(x * 0.7 + y * 0.45) * Math.sin(z * 0.8 - y * 0.3);
        f.lerpColors(morkt, lyst, 0.25 + flekk * 0.45 + r() * 0.25);
        const opp = v.getY(i);
        if (opp > 0.32 || (y < 1.6 && r() < 0.35)) f.lerp(mose, 0.75);
        else if (opp < -0.35) f.multiplyScalar(0.8);
        for (let k = 0; k < 3; k++) f.toArray(c.array, (i + k) * 3);
    }
    return n;
};
/** Øverst er alt så bredt som gresset på toppen, ellers ser det ut som et lokk. */
const topp = (t: number, m: number) => m + (1.06 - m) * Math.min(1, Math.max(0, (t - 0.72) / 0.22));
/** Fingrene er tykke i leddene og smale mellom. */
const FINGER = (t: number) => topp(t, 0.9 + 0.1 * Math.cos(t * Math.PI * 6));
const MAGE = (t: number) => topp(t, 0.9 + 0.1 * Math.cos((t - 0.35) * 5));
const LEGG = (t: number) => 0.88 + 0.12 * Math.cos(t * 9 - 0.6);
const STEIN = ['#8d837d', '#a0958b', '#7d756f', '#978a80'],
    KLUBBE = ['#7d6a58', '#8b7662', '#6e5d4e'],
    GRESS = '#86a85a',
    TAK = '#f2e3bd',
    /** Farge som lyser om natta. */
    GLOD = -2;
type P = readonly [number, number, number];

/** Samler biter til én form. Alt er i trollets egne mål: x til siden, y opp og z fram. */
class Form {
    readonly deler: T.BufferGeometry[] = [];
    readonly r: () => number;
    constructor(fro: number) {
        this.r = lagTilfeldig(fro);
    }
    legg(g: T.BufferGeometry, farge: string, p: P, vri: P = [0, 0, 0], tint = 0) {
        g.rotateX(vri[0]);
        g.rotateZ(vri[2]);
        g.rotateY(vri[1]);
        g.translate(...p);
        this.deler.push(del(g, farge, tint));
    }
    boks(b: number, h: number, l: number, farge: string, p: P, vri?: P, tint?: number) {
        this.legg(new T.BoxGeometry(b, h, l), farge, p, vri, tint);
    }
    klump(r: number, farge: string, p: P, s: P = [1, 1, 1]) {
        const g = new T.DodecahedronGeometry(r, 0);
        g.scale(...s);
        this.legg(g, farge, p, [this.r(), 0, this.r()]);
    }
    /** En bjelke fra ett punkt til et annet, smalere i den ene enden. */
    strek(a: P, b: P, ra: number, rb: number, farge: string, kanter = 7) {
        const fra = new T.Vector3(...a),
            vei = new T.Vector3(...b).sub(fra),
            g = new T.CylinderGeometry(rb, ra, vei.length(), kanter);
        g.applyQuaternion(
            new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vei.clone().normalize())
        );
        g.translate(...fra.addScaledVector(vei, 0.5).toArray());
        this.deler.push(del(g, farge));
    }
    /**
     * En lem av stein: en sammenhengende form med ujevne flater, mose på det som vender opp, og ingen skjøter.
     * Den er aldri bredere enn veggen du støter borti. `form` er tykkelsen fra bunn (0) til topp (1), og `fra` er
     * der lemmen starter når den står på skrå.
     */
    berg(
        u: number,
        v: number,
        r: number,
        y0: number,
        y1: number,
        farge = BERG,
        form: (t: number) => number = () => 1,
        fra?: [number, number]
    ) {
        const ringer = Math.max(2, Math.round((y1 - y0) / 0.95)),
            sider = r > 2.2 ? 19 : 13,
            g = new T.CylinderGeometry(r, r, y1 - y0, sider, ringer),
            p = g.attributes.position,
            bul = Math.min(0.17, 0.1 + 0.07 / r),
            fro = this.r() * 50,
            stoy = Array.from({ length: (ringer + 1) * sider }, () => this.r());
        for (let n = 0; n < p.count; n++) {
            const x = p.getX(n),
                z = p.getZ(n),
                y = p.getY(n),
                t = y / (y1 - y0) + 0.5,
                hoyde = y0 + (y1 - y0) * t,
                a = Math.atan2(x, z),
                k = ((Math.round((a / (Math.PI * 2)) * sider) % sider) + sider) % sider,
                // Store buler går over flere ringer, og små hakk gir kantene.
                stor = Math.sin(a * 2 + hoyde * 0.55 + fro) * Math.sin(a * 3 - hoyde * 0.34 + fro),
                m =
                    form(t) *
                    (1 -
                        bul * (0.5 + 0.5 * stor) -
                        bul * 0.7 * stoy[Math.round(t * ringer) * sider + k]),
                s = fra ? Math.min(1, Math.max(0, hoyde / (y1 - 1.5))) : 1;
            p.setXYZ(
                n,
                x * m + (fra ? fra[0] + (u - fra[0]) * s : u),
                // Ringene ligger litt skjevt, så ingen ser at de er ringer.
                hoyde + (t > 0.01 && t < 0.99 ? Math.sin(a + fro + hoyde) * 0.22 : 0),
                z * m + (fra ? fra[1] + (v - fra[1]) * s : v)
            );
        }
        this.deler.push(stein(g, farge, this.r));
    }
    gress(u: number, v: number, r: number, y: number) {
        const g = new T.CylinderGeometry(r + 0.02, r - 0.12, 0.34, 17),
            p = g.attributes.position,
            ujevn = Array.from({ length: 17 }, () => 0.9 + this.r() * 0.12);
        for (let n = 0; n < p.count; n++) {
            const k =
                ((Math.round((Math.atan2(p.getX(n), p.getZ(n)) / (Math.PI * 2)) * 17) % 17) + 17) %
                17;
            p.setX(n, p.getX(n) * ujevn[k]);
            p.setZ(n, p.getZ(n) * ujevn[k]);
        }
        this.legg(g, GRESS, [u, y - 0.16, v]);
        // Strå som henger over kanten, så du ser hvor du får tak.
        for (let i = 0; i < r * 7; i++) {
            const a = this.r() * 7,
                l = 0.25 + this.r() * 0.4;
            this.legg(
                new T.ConeGeometry(0.13, l, 3),
                i % 3 ? '#79a64f' : '#9dbb62',
                [u + Math.sin(a) * r, y - 0.2 - l / 2, v + Math.cos(a) * r],
                [Math.PI, 0, 0]
            );
        }
    }
    /** Lyse tak hele veien rundt, oppover i en spiral. */
    tak(q: Del) {
        for (let y = Math.max(q.y0, 0) + 0.5, i = 0; y < q.y - 0.3; y += 0.45, i++) {
            const a = i * 2.2;
            this.boks(
                0.7,
                0.2,
                0.34,
                TAK,
                [q.u + Math.sin(a) * q.r * 0.97, y, q.v + Math.cos(a) * q.r * 0.97],
                [0, a, 0]
            );
        }
    }
    ferdig() {
        return mergeGeometries(this.deler)!;
    }
}

/** Hodet til et troll: panne, øyne, kinn, munn, ører og hår av mose. Nesa er en stein du kan stå på. */
const hodet = (f: Form, q: Del, nese: Del) => {
    const { u, v, r, y } = q,
        fram = v + r * 0.86;
    f.boks(r * 1.35, 0.75, 1, STEIN[2], [u, y - 1.15, fram], [0.25, 0, 0]);
    for (const s of [-1, 1]) {
        f.klump(0.62, '#2f2a2b', [u + s * r * 0.42, y - 2.05, fram - 0.02], [1.1, 0.85, 0.5]);
        f.legg(
            new T.IcosahedronGeometry(0.2, 0),
            '#ffb648',
            [u + s * r * 0.4, y - 2.05, fram + 0.3],
            [0, 0, 0],
            GLOD
        );
        f.klump(r * 0.3, STEIN[1], [u + s * r * 0.5, y - 3.5, fram - 0.2], [1.1, 0.8, 0.8]);
        // Ørene peker ut og litt opp.
        const g = new T.ConeGeometry(0.75, 2.6, 5);
        g.scale(1, 1, 0.45);
        f.legg(g, STEIN[3], [u + s * (r + 0.75), y - 2.1, v], [0, 0, -s * 1.15]);
        f.legg(new T.ConeGeometry(0.2, 0.85, 5), '#e9dfc6', [
            u + s * r * 0.3,
            y - 4.35,
            fram + 0.15,
        ]);
    }
    f.boks(r * 0.95, 0.5, 0.6, '#2f2a2b', [u, y - 4.7, fram - 0.15]);
    f.boks(r * 1.05, 0.5, 0.9, STEIN[2], [u, y - 5.2, fram - 0.1]);
    // Nesa: rota i ansiktet og tuppen under gresset.
    f.strek([u, y - 1.6, fram - 0.4], [nese.u, nese.y - 0.9, nese.v], 0.7, 1.15, STEIN[3]);
    f.klump(1.25, STEIN[1], [nese.u, nese.y - 1.05, nese.v], [1, 0.75, 1]);
    for (let i = 0; i < 26; i++) {
        const a = Math.PI + (f.r() - 0.5) * 4.4,
            l = 0.9 + f.r() * 1.9;
        f.legg(
            new T.ConeGeometry(0.34, l, 4),
            ['#5f8f45', '#79a64f', '#4f7a3c'][i % 3],
            [u + Math.sin(a) * r, y - 0.1 - l / 2, v + Math.cos(a) * r],
            [Math.PI, a, 0]
        );
    }
};
/** Fingrene som griper rundt noe, sett utenfra. */
const grep = (f: Form, u: number, v: number, r: number, y: number, fra: number) => {
    for (let i = 0; i < 4; i++) {
        const a = fra + (i - 1.5) * 0.42;
        f.strek(
            [u + Math.sin(a) * r, y - 0.5, v + Math.cos(a) * r],
            [u + Math.sin(a) * (r + 0.25), y + 1.5, v + Math.cos(a) * (r + 0.25)],
            0.5,
            0.36,
            STEIN[i % 2]
        );
    }
};

/** Alt som står stille i en klatrevei. Det som vakler og glir, har sin egen form. */
const trollform = (k: Klatrevei) => {
    const f = new Form(k.h * 97),
        alle = [...k.kropp, ...k.rute],
        faste = alle.filter((q) => q.slag === 'kropp');
    for (const q of alle) {
        const { u, v, r, y0, y, slag } = q;
        if (slag === 'glir' || slag === 'vakler') {
            // En knekt stump viser hvor steinen som vakler, hang fast.
            if (slag === 'vakler') feste(f, q, faste, 0.28);
            continue;
        }
        if (slag === 'sopp') {
            feste(f, q, faste, 0.45);
            f.legg(new T.CylinderGeometry(0.4, 0.55, 1.1, 8), '#fff6e4', [u, y0 - 0.1, v]);
            const g = new T.SphereGeometry(r, 11, 5, 0, 7, 0, Math.PI / 2);
            g.scale(1, 0.75, 1);
            f.legg(g, '#d8452f', [u, y - r * 0.72, v]);
            for (let i = 0; i < 8; i++) {
                const a = i * 0.8;
                f.legg(new T.IcosahedronGeometry(0.17, 0), '#fff6e4', [
                    u + Math.sin(a) * r * 0.66,
                    y - 0.42,
                    v + Math.cos(a) * r * 0.66,
                ]);
            }
            continue;
        }
        const klubbe = k.form === 'kjempe' && r === 3.3,
            form =
                k.form === 'haand' && y > 2
                    ? FINGER
                    : slag !== 'kropp'
                      ? undefined
                      : klubbe
                        ? (t: number) => 0.72 + 0.28 * Math.min(1, t * 2.2)
                        : r > 5
                          ? MAGE
                          : r < 3
                            ? LEGG
                            : undefined;
        f.berg(u, v, r, y0, y - 0.1, klubbe ? TRE : BERG, form, q.fot);
        if (slag === 'tak') f.tak(q);
        if (slag !== 'kropp' || k.rute.includes(q)) f.gress(u, v, r, y);
        if (slag !== 'kropp' && y0 > 0) {
            // Undersiden smalner inn mot festet.
            f.legg(new T.ConeGeometry(r * 0.9, 1, 9), STEIN[2], [u, y0 - 0.45, v], [Math.PI, 0, 0]);
            feste(f, q, faste, 0.6);
        }
    }
    const oppe = k.rute[k.rute.length - 1];
    if (k.form === 'haand') {
        // Negler ytterst, knoker på midten, og jord som er brutt opp.
        k.rute.forEach((q, i) => {
            if (q.slag === 'kropp') return;
            const l = Math.hypot(q.u, q.v),
                ux = q.u / l,
                uz = q.v / l,
                a = Math.atan2(ux, uz);
            const g = new T.SphereGeometry(0.85, 7, 5);
            g.scale(1, 1.35, 0.3);
            f.legg(
                g,
                '#d9c9a0',
                [q.u + ux * (q.r - 0.1), q.y - 1.5, q.v + uz * (q.r - 0.1)],
                [0, a, 0]
            );
            const fx = q.fot?.[0] ?? q.u,
                fz = q.fot?.[1] ?? q.v;
            // Rynkene over leddene, og roten som går inn i håndbaken.
            for (const t of i ? [0.34, 0.66] : [0.55])
                for (const w of [-0.16, 0.16])
                    f.boks(
                        q.r * 0.8,
                        0.07,
                        0.12,
                        '#5f5955',
                        [
                            fx + (q.u - fx) * t + ux * q.r * 0.9,
                            q.y * t + w,
                            fz + (q.v - fz) * t + uz * q.r * 0.9,
                        ],
                        [0, a, 0]
                    );
            f.strek([fx * 0.35, -0.4, fz * 0.35], [fx, q.y * 0.2, fz], 1.5, q.r * 0.8, STEIN[2], 9);
            for (let n = 0; n < 5; n++) {
                const b = f.r() * 7;
                f.klump(0.5 + f.r() * 0.5, n % 2 ? '#6b5a45' : '#6f7d55', [
                    fx + Math.sin(b) * (q.r + 0.3),
                    0,
                    fz + Math.cos(b) * (q.r + 0.3),
                ]);
            }
        });
        // Ringen på ringfingeren.
        const q = k.rute[2];
        f.legg(
            new T.TorusGeometry(q.r + 0.06, 0.2, 6, 16),
            '#f2c34e',
            [q.u + 0.55, 3.2, q.v],
            [Math.PI / 2, 0, 0]
        );
    } else {
        const nese = k.rute.find((q) => q.u === 0 && q.slag === 'trinn')!,
            hode = k.rute.find(
                (q) => q.slag === 'kropp' && q.y0 === (k.form === 'kjempe' ? 29 : 9.5)
            )!;
        hodet(f, hode, nese);
    }
    if (k.form === 'loefter') {
        for (const s of [-1, 1]) {
            // Albuene og hendene under steinen.
            f.klump(1.9, STEIN[1], [s * 7.5, s < 0 ? 16.2 : 15, -1.1], [1, 0.9, 1]);
            // Overarmen går ut fra skulderen og ned til albuen.
            f.strek([s * 4.2, 8, -1], [s * 8.2, 9.6, -1.1], 1.9, 1.7, STEIN[3], 9);
            f.klump(2, STEIN[0], [s * 8.4, 9.2, -1.1], [1, 0.85, 1]);
            grep(f, s * 5.2, -1, 0.9, 21.6, (s * Math.PI) / 2);
            grep(f, 0, -1, 5.5, 22.6, s * 1.45);
        }
        f.strek([8.3, 14.6, -1.4], [6.4, 20, -1.6], 1.6, 1.4, STEIN[0], 9);
    }
    if (k.form === 'kjempe') {
        // Beltet med frynser, tærne, hånda som henger, og neven rundt klubba.
        f.legg(new T.CylinderGeometry(5.75, 5.75, 1.3, 15), '#6b4a33', [0, 14.7, 0]);
        for (let i = 0; i < 22; i++) {
            const a = (i / 22) * Math.PI * 2,
                l = 2 + f.r() * 1.6;
            f.legg(
                new T.ConeGeometry(0.62, l, 4),
                i % 2 ? '#7d6a50' : '#6a5a46',
                [Math.sin(a) * 5.1, 14 - l / 2, Math.cos(a) * 5.1],
                [Math.PI, a, 0]
            );
        }
        f.boks(3, 1.9, 0.4, '#d9a53c', [-2.4, 14.9, 5.5]);
        for (const s of [-1, 1])
            for (let i = 0; i < 4; i++)
                f.klump(0.85 - i * 0.08, STEIN[i % 2], [s * (3 + i * 0.95), 0.3, 2.6 - i * 0.3]);
        f.klump(2, STEIN[1], [-8.4, 12.6, -0.3], [1, 1.1, 0.9]);
        for (const s of [-1, 1]) f.klump(2.5, STEIN[3], [s * 6.8, 27.3, -0.4], [1, 0.75, 1]);
        grep(f, 7.9, -0.5, 1.5, 34, 0.4);
        f.strek([7.6, 30, -0.5], [9.2, 37, -0.5], 0.9, 1.3, KLUBBE[2]);
        for (let i = 0; i < 9; i++) {
            const a = i * 2.4;
            f.klump(0.55, KLUBBE[i % 3], [
                9.6 + Math.sin(a) * 3.2,
                37.2 + (i % 4) * 1.5,
                -0.5 + Math.cos(a) * 3.2,
            ]);
        }
    }
    // En stang med vimpel, så toppen synes på lang vei.
    const px = oppe.u,
        pz = oppe.v - oppe.r * 0.55;
    f.legg(new T.CylinderGeometry(0.07, 0.09, 3, 6), '#8a5f3c', [px, k.h + 1.5, pz]);
    f.boks(1.4, 0.6, 0.05, '#e8a63a', [px + 0.72, k.h + 2.65, pz]);
    return f.ferdig();
};
/** Roten som holder en stein fast i trollet. Bare det som glir, svever fritt. */
const feste = (f: Form, q: Del, faste: Del[], tykk: number) => {
    let best: Del | null = null,
        bd = 1e9;
    for (const b of faste) {
        if (q.y0 - 1 < b.y0 || q.y0 - 1.5 > b.y) continue;
        const d = Math.hypot(b.u - q.u, b.v - q.v) - b.r;
        if (d < bd) {
            bd = d;
            best = b;
        }
    }
    if (!best) return;
    const l = Math.hypot(best.u - q.u, best.v - q.v) || 1,
        inn = (bd + 0.5) / l;
    f.strek(
        [q.u + (best.u - q.u) * inn, q.y0 - 1.7, q.v + (best.v - q.v) * inn],
        [q.u, q.y0 + 0.1, q.v],
        tykk * 1.5,
        tykk,
        STEIN[2]
    );
};
/** Steinen som vakler: tre løse biter med sprekker mellom. */
const vakleform = (q: Del) => {
    const f = new Form(q.y * 13);
    for (let i = 0; i < 3; i++) {
        const g = new T.CylinderGeometry(
            q.r,
            q.r * 0.72,
            q.y - q.y0,
            5,
            1,
            false,
            i * 2.094 + 0.06,
            1.97
        );
        f.legg(g, ['#c0a27c', '#b39470', '#cbb08a'][i], [0, (q.y0 - q.y) / 2, 0]);
    }
    f.legg(new T.CylinderGeometry(q.r * 0.9, q.r * 0.6, 0.3, 9), '#4a3d33', [
        0,
        q.y0 - q.y + 0.15,
        0,
    ]);
    return f.ferdig();
};
/** Steinen som glir: ei helle med tegn som lyser, holdt oppe av gammel trolldom. */
const glideform = (q: Del) => {
    const f = new Form(q.y * 17),
        h = q.y - q.y0;
    f.berg(0, 0, q.r, -h, -0.05, HELLE);
    f.legg(new T.ConeGeometry(q.r * 0.8, 1.1, 9), '#5d6472', [0, -h - 0.5, 0], [Math.PI, 0, 0]);
    f.legg(
        new T.TorusGeometry(q.r + 0.02, 0.09, 4, 18),
        '#8ff0ff',
        [0, -h * 0.5, 0],
        [Math.PI / 2, 0, 0],
        GLOD
    );
    f.legg(
        new T.TorusGeometry(q.r * 0.55, 0.06, 3, 12),
        '#8ff0ff',
        [0, 0, 0],
        [Math.PI / 2, 0, 0],
        GLOD
    );
    return f.ferdig();
};
/** Taustigen henger ned fra origo. */
const stigeform = (h: number) => {
    const f = new Form(7);
    for (const s of [-1, 1])
        f.legg(new T.CylinderGeometry(0.05, 0.05, h, 5), '#d9b571', [s * 0.42, -h / 2, 0]);
    for (let y = 0.25; y < h; y += 0.5) f.boks(0.95, 0.09, 0.12, '#9a6c42', [0, -y, 0]);
    return f.ferdig();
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

type Losdel = {
    q: Del;
    mesh: T.Mesh;
    navn: string;
    x: number;
    y: number;
    z: number;
    /** Hvor lenge du har stått på steinen som vakler, eller hvor lenge den har vært borte. */
    t: number;
    borte: boolean;
};
type Stige = {
    q: Del;
    mesh: T.Mesh;
    nokkel: string;
    navn: string;
    vegg: Vegg;
    /** 0-1: hvor langt ned den har rullet. */
    ute: number;
};
type Troll = {
    k: Klatrevei;
    y: number;
    a: number;
    topp: { x: number; z: number; r: number };
    bytte: T.Mesh;
    lose: Losdel[];
    stiger: Stige[];
};
/** Så nær må du være før steinene rører på seg. */
const LIV = 110;

export class Klatreveiene {
    private s: Spill;
    private liste: Troll[];
    constructor(s: Spill) {
        this.s = s;
        const mat = stoff();
        this.liste = KLATREVEIER.map((k) => {
            const y = fot(k),
                a = framsida(k),
                ny = (g: T.BufferGeometry, x: number, hy: number, z: number, vri = a) => {
                    const m = new T.Mesh(g, mat);
                    m.position.set(x, hy, z);
                    m.rotation.y = vri;
                    m.castShadow = m.receiveShadow = true;
                    s.ute.add(m);
                    return m;
                },
                her = (q: { u: number; v: number }) => ute(k, a, q.u, q.v),
                oppe = k.rute[k.rute.length - 1],
                p = her(oppe),
                b = ute(k, a, oppe.u, oppe.v + oppe.r * 0.3);
            ny(trollform(k), k.x, y, k.z);
            s.natur.rydd(k.x, k.z, k.rad + 9);
            // Ingen trær foran ansiktet.
            const foran = ute(k, a, 0, k.rad + 12);
            s.natur.rydd(foran.x, foran.z, 10);
            this.former(k, y, a);
            return {
                k,
                y,
                a,
                topp: { ...p, r: oppe.r },
                bytte: ny(byttet(k), b.x, y + k.h, b.z),
                lose: k.rute.flatMap((q, i): Losdel[] => {
                    if (q.slag !== 'vakler' && q.slag !== 'glir') return [];
                    const { x, z } = her(q),
                        form = q.slag === 'glir' ? glideform(q) : vakleform(q),
                        l: Losdel = {
                            q,
                            mesh: ny(form, x, y + q.y, z),
                            navn: `klatrevei:${k.id}:${i}`,
                            x,
                            y: y + q.y,
                            z,
                            t: 0,
                            borte: false,
                        };
                    this.sett(l);
                    return [l];
                }),
                stiger: k.rute.flatMap((q, i): Stige[] => {
                    if (!q.stige) return [];
                    const { vinkel, ned } = q.stige,
                        r = q.r + 0.1,
                        { x, z } = ute(
                            k,
                            a,
                            q.u + Math.sin(vinkel) * r,
                            q.v + Math.cos(vinkel) * r
                        );
                    return [
                        {
                            q,
                            mesh: ny(stigeform(q.y - ned), x, y + q.y - 0.05, z, a + vinkel),
                            nokkel: `kv:${k.id}:${i}`,
                            navn: `klatrevei:${k.id}:stige${i}`,
                            vegg: {
                                x,
                                z,
                                r: a + vinkel,
                                hl: 0.65,
                                hb: 0.1,
                                y0: y + ned - 1,
                                y1: y + q.y,
                            },
                            ute: -1,
                        },
                    ];
                }),
            };
        });
        s.nyeVegger();
    }
    /** Alt som står stille: glatt berg, kanter du får tak i, og søylene du klatrer i. */
    private former(k: Klatrevei, y: number, a: number) {
        const vegger: Vegg[] = [],
            flater: Flate[] = [];
        for (const q of [...k.kropp, ...k.rute]) {
            if (q.slag === 'vakler' || q.slag === 'glir') continue;
            const rund = (u: number, v: number, r: number, y0: number, y1: number, glatt = true) =>
                vegger.push({
                    ...ute(k, a, u, v),
                    r: 0,
                    hl: r,
                    hb: r,
                    rund: true,
                    y0: y + y0,
                    y1: y + y1,
                    glatt,
                });
            if (q.slag === 'kropp') {
                // Også på skuldrene og hodet får du tak i kanten.
                const kant = k.rute.includes(q) ? KANT : 0;
                rund(q.u, q.v, q.r, q.y0, q.y - kant);
                if (kant) rund(q.u, q.v, q.r, q.y - kant, q.y, false);
            } else if (q.slag === 'tak') rund(q.u, q.v, q.r, q.y0, q.y, false);
            else {
                const n = Math.max(1, Math.ceil((q.y - KANT - q.y0) / 2)),
                    h = (q.y - KANT - q.y0) / n,
                    [fu, fv] = q.fot ?? [q.u, q.v];
                if (h > 0)
                    for (let i = 0; i < (q.fot ? n : 1); i++) {
                        const t = q.fot ? Math.max(0, (q.y0 + h * (i + 0.5)) / (q.y - 1.5)) : 1,
                            hh = q.fot ? h : h * n;
                        rund(
                            fu + (q.u - fu) * t,
                            fv + (q.v - fv) * t,
                            q.r * 0.96,
                            q.y0 + hh * i,
                            q.y0 + hh * (i + 1)
                        );
                    }
                rund(q.u, q.v, q.r, Math.max(q.y0, q.y - KANT), q.y, q.slag === 'sopp');
                if (q.slag === 'sopp')
                    flater.push({
                        ...ute(k, a, q.u, q.v),
                        r: 0,
                        hl: q.r + 0.1,
                        hb: q.r,
                        rund: true,
                        y: y + q.y,
                        sprett: q.sprett,
                    });
            }
        }
        this.s.hoyder.sett(`klatrevei:${k.id}`, { vegger, flater });
    }
    private sett(l: Losdel) {
        const { q, x, y, z } = l;
        this.s.hoyder.sett(
            l.navn,
            l.borte
                ? null
                : {
                      vegger: [
                          { x, z, r: 0, hl: q.r, hb: q.r, rund: true, y0: y - q.y + q.y0, y1: y },
                      ],
                  }
        );
    }
    /** Er det tatt? Det som vokser igjen, er borte ut dagen. */
    private tatt(k: Klatrevei) {
        const d = this.s.sp.gjort[`kv:${k.id}`];
        return !!d && (!k.daglig || d === this.s.idag());
    }
    private staarPaa(x: number, y: number, z: number, r: number) {
        const { jeg: j, kropp } = this.s;
        return (
            kropp.modus === 'gaa' &&
            !this.s.hule &&
            Math.abs(j.y - y) < 0.4 &&
            Math.hypot(j.x - x, j.z - z) < r + 0.2
        );
    }
    steg(dt: number) {
        const { jeg: j, naa } = this.s;
        for (const t of this.liste) {
            t.bytte.visible = !this.tatt(t.k);
            const naer = Math.hypot(j.x - t.k.x, j.z - t.k.z) < LIV;
            for (const g of t.stiger) if (naer || g.ute < 0) this.stigen(t, g, dt);
            if (!naer) continue;
            for (const l of t.lose)
                if (l.q.slag === 'glir') this.gli(t, l, naa);
                else this.vakle(l, dt, naa);
        }
    }
    /** Steinen glir, og den som står på den, blir med. */
    private gli(t: Troll, l: Losdel, naa: number) {
        const { q } = l,
            [du, dv, dy] = q.glir!,
            s = glid(q, naa),
            p = ute(t.k, t.a, q.u + du * s, q.v + dv * s),
            y = t.y + q.y + dy * s,
            j = this.s.jeg;
        if (this.staarPaa(l.x, l.y, l.z, q.r)) {
            j.x += p.x - l.x;
            j.z += p.z - l.z;
            j.y += y - l.y;
        }
        l.x = p.x;
        l.y = y;
        l.z = p.z;
        l.mesh.position.set(p.x, y, p.z);
        this.sett(l);
    }
    private vakle(l: Losdel, dt: number, naa: number) {
        const { s } = this,
            m = l.mesh,
            for_ = l.t;
        if (l.borte) {
            l.t += dt;
            m.position.y = l.y - 12 * l.t * l.t;
            m.visible = l.t < 1;
            if (l.t < BORTE) return;
            l.borte = false;
            l.t = 0;
            m.visible = true;
            m.position.set(l.x, l.y, l.z);
            m.rotation.x = m.rotation.z = 0;
            s.stov(l.x, l.y, l.z, 6);
            return this.sett(l);
        }
        l.t = this.staarPaa(l.x, l.y, l.z, l.q.r) ? l.t + dt : Math.max(0, l.t - dt * 2);
        if (!l.t && !for_) return;
        // Den rister mer og mer, og det drysser. Det er beskjeden om å komme seg videre.
        const ris = 0.02 + (l.t / HOLDER) * 0.07;
        m.rotation.x = Math.sin(naa * 41) * ris * (l.t ? 1 : 0);
        m.rotation.z = Math.sin(naa * 33) * ris * (l.t ? 1 : 0);
        if (Math.floor(l.t / 0.35) > Math.floor(for_ / 0.35) || (l.t && !for_)) {
            s.stov(l.x, l.y - 0.8, l.z, 5);
            lyd('stein', 0.25 + l.t * 0.2);
        }
        if (l.t < HOLDER) return;
        l.borte = true;
        l.t = 0;
        lyd('dunk', 0.4);
        s.stov(l.x, l.y, l.z, 10);
        this.sett(l);
    }
    /** Første gang du når et hvilested, ruller stigen ut. Faller du siden, klatrer du rett opp hit igjen. */
    private stigen(t: Troll, g: Stige, dt: number) {
        const { s } = this,
            har = !!s.sp.gjort[g.nokkel];
        if (g.ute < 0) {
            g.ute = har ? 1 : 0;
            this.rull(g);
            return;
        }
        if (!har) {
            // En annen spiller på samme maskin starter med stigen rullet opp.
            if (g.ute) {
                g.ute = 0;
                this.rull(g);
            }
            const p = ute(t.k, t.a, g.q.u, g.q.v);
            if (!this.staarPaa(p.x, t.y + g.q.y, p.z, g.q.r)) return;
            s.sp.gjort[g.nokkel] = 1;
            s.gaXp('klatre', 15);
            lyd('rull', 0.9);
            s.stov(g.vegg.x, t.y + g.q.y, g.vegg.z, 8);
            s.tavle.endret();
        }
        if (g.ute >= 1) return;
        g.ute = Math.min(1, g.ute + dt * 1.1);
        this.rull(g);
        if (g.ute === 1) lyd('dunk', 0.3);
    }
    private rull(g: Stige) {
        g.mesh.scale.y = Math.max(0.035, g.ute * g.ute);
        this.s.hoyder.sett(g.navn, g.ute < 1 ? null : { vegger: [g.vegg] });
    }
    bruk(): Bruk {
        const s = this.s,
            j = s.jeg;
        for (const t of this.liste) {
            const { k, y, a, topp } = t;
            if (
                Math.abs(j.y - y - k.h) > 0.6 ||
                Math.hypot(j.x - topp.x, j.z - topp.z) > topp.r + 0.3
            )
                continue;
            if (!this.tatt(k)) return { tekst: k.knapp, gjor: () => this.ta(t) };
            return {
                tekst: 'Fir deg ned',
                gjor: () => {
                    const p = ute(k, a, ...k.ned);
                    lyd('rull', 0.6);
                    s.flyttTil(p.x, p.z, Math.atan2(p.x - k.x, p.z - k.z));
                    s.kropp.landet();
                },
            };
        }
        return null;
    }
    private ta({ k, y, bytte }: Troll) {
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
