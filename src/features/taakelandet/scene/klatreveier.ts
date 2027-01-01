// Klatreveiene slik de ser ut: troll som ble til stein, med gress på alt du kan stå på og lyse tak der du klatrer.

import { runesteinform } from './trolldeler';
import { kanTrolle } from '../regler/trolldom';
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
import { felles, stoff } from './bygg';

const del = (g: T.BufferGeometry, farge: string, tint = 0) => {
    const f = new T.Color(farge),
        n = g.index ? g.toNonIndexed() : g,
        v = n.attributes.position.count,
        c = new Float32Array(v * 3);
    for (let i = 0; i < v; i++) f.toArray(c, i * 3);
    n.deleteAttribute('uv');
    n.setAttribute('color', new T.BufferAttribute(c, 3));
    n.setAttribute('tint', new T.BufferAttribute(new Float32Array(v).fill(tint), 1));
    // Bergteksturen gror mose på det som vender opp. Et lite tillegg her holder flata bar.
    n.setAttribute('emne', new T.BufferAttribute(new Float32Array(v * 3), 3));
    n.computeVertexNormals();
    return n;
};

/** Grunnfarge for berg: mørk, lys og mose. */
const BERG = ['#736c68', '#a59a8f', '#71834d'],
    TRE = ['#5d4d40', '#8f7a63', '#71834d'],
    HELLE = ['#565e6d', '#7f899a', '#7f899a'];
const LAV = new T.Color('#c3c29a');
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
        // Bergarten ligger i lag, og lavet gror i lyse flekker.
        f.multiplyScalar(1 + 0.11 * Math.sin(y * 1.9 + Math.sin(x * 0.6 + z * 0.45) * 1.6));
        if (r() < 0.05) f.lerp(LAV, 0.65);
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
const FINGER = (t: number) =>
    t > 0.9 ? 1.02 - (t - 0.9) * 1.4 : topp(t, 0.84 + 0.16 * Math.cos(t * Math.PI * 6));
const MAGE = (t: number) => topp(t, 0.9 + 0.1 * Math.cos((t - 0.35) * 5));
const LEGG = (t: number) => 0.88 + 0.12 * Math.cos(t * 9 - 0.6);
/** Steinen trollet løfter: smal nederst der hendene holder, og bred på midten. */
const BLOKK = (t: number) =>
    t < 0.5 ? 0.58 + 0.9 * t : t > 0.72 ? 1.03 - (t - 0.72) * 0.45 : 1.03;
/** Håndflata buler svakt opp. */
const FLATE = (t: number) => 1 - 0.22 * Math.max(0, t - 0.55);
/** Et hode er rundt: smalt i haka, og litt inn mot issen. */
const HODE = (t: number) => (t < 0.3 ? 0.8 + 0.7 * t : t > 0.78 ? 1.01 - (t - 0.78) * 0.5 : 1.01);
/** Merker en form som bar: gress og hud får ikke bergmose oppå seg. */
const bar = (g: T.BufferGeometry) => {
    const e = g.attributes.emne;
    for (let i = 0; i < e.count; i++) e.setZ(i, 0.25);
    return g;
};
const STEIN = ['#8d837d', '#a0958b', '#7d756f', '#978a80'],
    KLUBBE = ['#7d6a58', '#8b7662', '#6e5d4e'],
    GRESS = '#86a85a',
    TAK = '#f2e3bd',
    /** Farge som lyser om natta. */
    GLOD = -2,
    /** Varmt lys, som i et vindu: øyne og lysmose. */
    VARM = -1,
    /** Lysmosen og de små blomstene som viser veien videre. */
    MERKE = ['#f6efa0', '#dff3b0', '#fff8d8'],
    SKINN = ['#7e7069', '#ad9b8d', '#9a917a'],
    /** Steinen trollet løfter, er et annet slags fjell enn trollet selv. */
    BLAA = ['#575d66', '#878d94', '#67794f'];
type P = readonly [number, number, number];

/** Samler biter til én form. Alt er i trollets egne mål: x til siden, y opp og z fram. */
class Form {
    readonly deler: T.BufferGeometry[] = [];
    readonly r: () => number;
    /** Hånda har bar hud av stein. Resten av berget får mose. */
    hud = false;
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
        if (STEIN.includes(farge)) this.deler.push(this.flater(this.deler.pop()!, farge));
    }
    private flater(g: T.BufferGeometry, farge: string) {
        const n = stein(g, [farge, lysere(farge), this.hud ? SKINN[2] : BERG[2]], this.r);
        return this.hud ? bar(n) : n;
    }
    /** En bjelke fra ett punkt til et annet, smalere i den ene enden. Stein får ujevne flater og ledd. */
    strek(a: P, b: P, ra: number, rb: number, farge: string, kanter = 7) {
        const fra = new T.Vector3(...a),
            vei = new T.Vector3(...b).sub(fra),
            ringer = Math.max(1, Math.round(vei.length() / 1.1)),
            g = new T.CylinderGeometry(rb, ra, vei.length(), kanter, ringer),
            berg = STEIN.includes(farge),
            p = g.attributes.position;
        if (berg) {
            const hakk = Array.from({ length: (ringer + 1) * kanter }, () => 0.78 + this.r() * 0.3),
                hoyde = vei.length() / ringer;
            for (let n = 0; n < p.count; n++) {
                const x = p.getX(n),
                    z = p.getZ(n);
                if (Math.hypot(x, z) < 0.01) continue;
                const k =
                        ((Math.round((Math.atan2(x, z) / (Math.PI * 2)) * kanter) % kanter) +
                            kanter) %
                        kanter,
                    m = hakk[Math.round(p.getY(n) / hoyde + ringer / 2) * kanter + k];
                p.setX(n, x * m);
                p.setZ(n, z * m);
            }
        }
        g.applyQuaternion(
            new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), vei.clone().normalize())
        );
        g.translate(...fra.addScaledVector(vei, 0.5).toArray());
        this.deler.push(berg ? this.flater(g, farge) : del(g, farge));
    }
    /** Lysmose og små blomster: de gløder svakt om natta. */
    merke(u: number, y: number, v: number, s = 0.12) {
        const g = new T.IcosahedronGeometry(s, 0);
        g.scale(1, 0.55, 1);
        this.legg(g, MERKE[Math.floor(this.r() * 3)], [u, y, v], [0, this.r() * 3, 0], VARM);
    }
    /**
     * Viser veien på en stein: lysmose på siden du kommer fra, og en klynge blomster på kanten
     * der du skal hoppe videre. `fra` og `til` er retninger sett fra midten av steinen.
     */
    vis(u: number, v: number, r: number, y: number, fra?: number, til?: number) {
        if (fra !== undefined)
            for (let i = -2; i <= 2; i++) {
                const a = fra + i * 0.2;
                this.merke(
                    u + Math.sin(a) * r * 0.97,
                    y - 0.42 - (i % 2 ? 0.22 : 0),
                    v + Math.cos(a) * r * 0.97,
                    i ? 0.09 : 0.13
                );
            }
        if (til !== undefined)
            for (let i = 0; i < 7; i++) {
                const a = til + (this.r() - 0.5) * 0.6,
                    d = r - 0.18 - this.r() * 0.35;
                this.merke(u + Math.sin(a) * d, y + 0.08, v + Math.cos(a) * d, 0.11);
            }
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
        fra?: [number, number],
        /** Høyder der det går en mørk fure rundt, som i leddene på en finger. */
        ledd?: number[],
        kanter?: number
    ) {
        const ringer = Math.max(2, Math.round((y1 - y0) / 0.95)),
            sider = kanter ?? (r > 2.2 ? 19 : 13),
            g = new T.CylinderGeometry(r, r, y1 - y0, sider, ringer),
            p = g.attributes.position,
            bul = kanter ? 0.2 : Math.min(0.17, 0.1 + 0.07 / r),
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
        const n = stein(g, farge, this.r);
        if (ledd) {
            const pos = n.attributes.position,
                c = n.attributes.color;
            for (let i = 0; i < pos.count; i += 3) {
                const h = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
                if (!ledd.some((l) => Math.abs(h - l) < 0.34)) continue;
                for (let k = 0; k < 3; k++)
                    c.setXYZ(
                        i + k,
                        c.getX(i + k) * 0.72,
                        c.getY(i + k) * 0.68,
                        c.getZ(i + k) * 0.68
                    );
            }
        }
        this.deler.push(farge === SKINN ? bar(n) : n);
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
        bar(this.deler[this.deler.length - 1]);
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
        // Tuer oppå, så toppen ikke ser ut som et lokk.
        for (let i = 0; i < r * 3; i++) {
            const a = this.r() * 7,
                d = this.r() * r * 0.75,
                l = 0.16 + this.r() * 0.2;
            this.legg(new T.ConeGeometry(0.1, l, 3), i % 2 ? '#79a64f' : '#9dbb62', [
                u + Math.sin(a) * d,
                y + l / 2 - 0.02,
                v + Math.cos(a) * d,
            ]);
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
            new T.IcosahedronGeometry(0.27, 0),
            '#ffb648',
            [u + s * r * 0.4, y - 2.05, fram + 0.34],
            [0, 0, 0],
            VARM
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

const LYSERE = new Map<string, string>();
const lysere = (h: string) => {
    let l = LYSERE.get(h);
    if (!l) LYSERE.set(h, (l = `#${new T.Color(h).offsetHSL(0, 0, 0.09).getHexString()}`));
    return l;
};
/** Retningen fra én stein til en annen. */
const mot = (a: Del, b: Del) => Math.atan2(b.u - a.u, b.v - a.v);
/** Steinen som er nesa til trollet. */
const nesa = (k: Klatrevei) => k.rute.find((q) => q.u === 0 && q.slag === 'trinn')!;
const stanga = (k: Klatrevei) => {
    const q = k.rute[k.rute.length - 1];
    return [q.u, q.v - q.r * 0.55] as const;
};
/** Beltespennen til kjempen: rund og av gammel bronse, med nagler og et tegn som gløder. */
const spenne = (f: Form, a: number, y: number, r: number) => {
    const p = (x: number, hy: number, ut: number): P => [
            Math.sin(a) * (r + ut) + Math.cos(a) * x,
            y + hy,
            Math.cos(a) * (r + ut) - Math.sin(a) * x,
        ],
        skive = new T.CylinderGeometry(1.3, 1.3, 0.34, 10);
    skive.rotateX(Math.PI / 2);
    f.legg(skive, '#77603a', p(0, 0, 0), [0, a, 0]);
    f.legg(new T.TorusGeometry(1.18, 0.18, 5, 20), '#b58f45', p(0, 0, 0.2), [0, a, 0]);
    for (let i = 0; i < 8; i++) {
        const v = (i / 8) * Math.PI * 2;
        f.legg(
            new T.IcosahedronGeometry(0.13, 0),
            '#d3b267',
            p(Math.sin(v) * 0.82, Math.cos(v) * 0.82, 0.22),
            [0, a, 0]
        );
    }
    // En tynn spiral.
    for (let i = 0; i < 16; i++) {
        const v = i * 0.6,
            d = 0.08 + i * 0.036;
        f.boks(
            0.2,
            0.11,
            0.1,
            '#ffb648',
            p(Math.sin(v) * d, Math.cos(v) * d, 0.22),
            [0, a, -v],
            GLOD
        );
    }
};

/** Alt som står stille i en klatrevei. Det som vakler og glir, har sin egen form. */
const trollform = (k: Klatrevei) => {
    const f = new Form(k.h * 97),
        alle = [...k.kropp, ...k.rute],
        faste = alle.filter((q) => q.slag === 'kropp');
    f.hud = k.form === 'haand';
    for (const q of alle) {
        const { u, v, r, y0, y, slag } = q;
        if (slag === 'glir' || slag === 'vakler') {
            // En knekt stump viser hvor steinen som vakler, hang fast.
            if (slag === 'vakler') feste(f, q, faste, 0.28);
            continue;
        }
        if (slag === 'sopp') {
            // Selve soppen er sin egen form, så den kan gi etter.
            feste(f, q, faste, 0.45);
            continue;
        }
        const klubbe = k.form === 'kjempe' && r === 3.3,
            handflate = k.form === 'haand' && slag === 'kropp',
            form = handflate
                ? FLATE
                : k.form === 'haand' && y > 2
                  ? FINGER
                  : slag !== 'kropp'
                    ? undefined
                    : klubbe
                      ? (t: number) => 0.72 + 0.28 * Math.min(1, t * 2.2)
                      : k.form === 'loefter' && r > 5.4
                        ? BLOKK
                        : r > 5
                          ? MAGE
                          : slag === 'kropp' && y0 > 9 && r >= 3
                            ? HODE
                            : r < 3
                              ? LEGG
                              : undefined,
            // Fingrene har to ledd, og de sitter der fingeren er smalest.
            blokk = form === BLOKK,
            ledd =
                k.form === 'haand' && slag !== 'kropp'
                    ? [1 / 6, 1 / 2].map((t) => y0 + (y - 0.1 - y0) * t).filter((h) => h > 0.8)
                    : undefined;
        f.berg(
            u,
            v,
            r,
            y0,
            y - 0.1,
            klubbe ? TRE : f.hud ? SKINN : blokk ? BLAA : BERG,
            form,
            q.fot,
            ledd,
            blokk ? 11 : undefined
        );
        if (form === BLOKK)
            // Knuter, så det ser ut som en stein revet ut av fjellet og ikke et kar.
            for (let i = 0; i < 16; i++) {
                const b = i * 2.4,
                    t = 0.18 + f.r() * 0.6,
                    d = r * (BLOKK(t) - 0.25);
                f.klump(
                    r * (0.18 + f.r() * 0.1),
                    STEIN[i % 4],
                    [u + Math.sin(b) * d, y0 + (y - y0) * t, v + Math.cos(b) * d],
                    [1, 0.8, 1]
                );
            }
        if (slag === 'tak') f.tak(q);
        if (slag !== 'kropp' || k.rute.includes(q)) f.gress(u, v, blokk ? r * 0.94 : r, y);
        if (slag !== 'kropp' && y0 > 0) {
            // Undersiden er revet løs: en spiss inn mot festet og takker rundt.
            f.klump(r * 0.8, STEIN[2], [u, y0 - 0.1, v], [1, 0.6, 1]);
            for (let i = 0; i < 5; i++) {
                const b = i * 1.4 + y,
                    l = 0.3 + f.r() * 0.55;
                f.legg(
                    new T.ConeGeometry(0.2, l, 4),
                    STEIN[i % 2 ? 0 : 2],
                    [u + Math.sin(b) * r * 0.55, y0 - 0.2 - l / 2, v + Math.cos(b) * r * 0.55],
                    [Math.PI, b, 0]
                );
            }
            // Nesa henger fast i ansiktet fra før.
            if (!(k.form !== 'haand' && u === 0 && slag === 'trinn' && q === nesa(k)))
                feste(f, q, faste, 0.5);
        }
    }
    k.rute.forEach((q, i) => {
        if (q.slag === 'vakler' || q.slag === 'glir' || q.slag === 'sopp') return;
        const A = k.rute[i - 1],
            B = k.rute[i + 1],
            fra = A && mot(q, A),
            til = B && mot(q, B);
        // Ved foten av takene gror det lysmose, så du finner dem om natta også.
        if (q.slag === 'tak')
            return fra === undefined
                ? undefined
                : f.vis(q.u, q.v, q.r, Math.max(q.y0, 0) + 1.2, fra);
        if (q.slag !== 'kropp') return f.vis(q.u, q.v, q.r, q.y, fra, til);
        // På de store flatene går det en rad av blomster fra der du kom til der du skal.
        f.vis(q.u, q.v, q.r, q.y, undefined, til);
        if (fra === undefined || til === undefined) return;
        const dv = Math.atan2(Math.sin(til - fra), Math.cos(til - fra));
        for (let n = 1; n < 12; n++) {
            const a = fra + (dv * n) / 12 + (f.r() - 0.5) * 0.08,
                d = q.r - 0.75 - f.r() * 0.3;
            f.merke(q.u + Math.sin(a) * d, q.y + 0.07, q.v + Math.cos(a) * d, 0.1);
        }
    });
    if (k.form === 'haand') {
        // Negler ytterst, blanke fingertupper innover, og jord som er brutt opp.
        k.rute.forEach((q) => {
            if (q.slag === 'kropp') return;
            const l = Math.hypot(q.u, q.v),
                ux = q.u / l,
                uz = q.v / l,
                a = Math.atan2(ux, uz),
                flis = (rx: number, ry: number, farge: string, ut: number, hy: number) => {
                    const g = new T.SphereGeometry(rx, 8, 5);
                    g.scale(1, ry, 0.3);
                    f.legg(g, farge, [q.u + ux * ut, hy, q.v + uz * ut], [0, a, 0]);
                };
            // En skygge under gjør at neglen leses som en negl og ikke en knapp.
            flis(q.r * 0.4, 1.75, '#574b45', q.r - 0.2, q.y - 1.72);
            flis(q.r * 0.38, 1.7, '#b7a48c', q.r - 0.13, q.y - 1.5);
            flis(q.r * 0.46, 1.2, '#a8968a', -q.r * 0.7, q.y - 1.45);
            const fx = q.fot?.[0] ?? q.u,
                fz = q.fot?.[1] ?? q.v;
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
        // Linjene i håndflata.
        const linje = (p: [number, number][]) => {
            for (let i = 1; i < p.length; i++) {
                const [au, av] = p[i - 1],
                    [bu, bv] = p[i];
                f.boks(
                    Math.hypot(bu - au, bv - av) + 0.1,
                    0.1,
                    0.16,
                    '#4e4540',
                    [(au + bu) / 2, 1.92, (av + bv) / 2],
                    [0, Math.atan2(-(bv - av), bu - au), 0]
                );
            }
        };
        linje([
            [-2.2, 0.5],
            [-0.8, -0.1],
            [0.7, -0.3],
            [2.3, -1],
        ]);
        linje([
            [-2.3, -0.8],
            [-0.7, -1.4],
            [1, -2.1],
        ]);
        linje([
            [1.6, 1.4],
            [0.4, 0.6],
            [-0.4, -0.6],
            [-0.6, -2.2],
        ]);
        // Håndrota går ned i jorda foran, mellom tommelen og lillefingeren.
        f.strek([0.2, -0.6, 5.6], [0, 0.9, 1.4], 1.3, 2, STEIN[2], 11);
        // Ringen på ringfingeren.
        const q = k.rute[2];
        f.legg(
            new T.TorusGeometry(q.r * 0.9, 0.2, 6, 16),
            '#f2c34e',
            [
                q.fot![0] + (q.u - q.fot![0]) * (3.2 / (q.y - 1.5)),
                3.2,
                q.fot![1] + (q.v - q.fot![1]) * (3.2 / (q.y - 1.5)),
            ],
            [Math.PI / 2, 0, 0]
        );
    } else {
        const nese = nesa(k),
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
        spenne(f, 0.25, 14.7, 5.72);
        for (const s of [-1, 1])
            for (let i = 0; i < 4; i++)
                f.klump(0.85 - i * 0.08, STEIN[i % 2], [s * (3 + i * 0.95), 0.3, 2.6 - i * 0.3]);
        // Fingrene på hånda som henger, og albuene.
        for (let i = 0; i < 4; i++) {
            const x = -9.4 + i * 0.68;
            f.strek(
                [x, 11.6, 0.3],
                [x - 0.15, 9.6 + (i % 3) * 0.35, 0.9],
                0.38,
                0.22,
                STEIN[i % 2]
            );
        }
        f.strek([-7.2, 12.4, 0.5], [-6.7, 10.9, 1.3], 0.45, 0.25, STEIN[0]);
        for (const [u, y] of [
            [-8.4, 20],
            [7.6, 30.5],
        ])
            f.klump(1.5, STEIN[0], [u, y, -0.9], [1.05, 0.8, 1.15]);
        f.klump(2, STEIN[1], [-8.4, 12.6, -0.3], [1, 1.1, 0.9]);
        for (const s of [-1, 1]) f.klump(2.5, STEIN[3], [s * 6.8, 27.3, -0.4], [1, 0.75, 1]);
        grep(f, 7.9, -0.5, 1.5, 34, 0.4);
        f.strek([7.6, 30, -0.5], [9.2, 37, -0.5], 0.9, 1.3, KLUBBE[2]);
        for (let i = 0; i < 9; i++) {
            const a = i * 2.4;
            f.klump(0.55, KLUBBE[i % 3], [
                9.6 + Math.sin(a) * 2.85,
                37.2 + (i % 4) * 1.5,
                -0.5 + Math.cos(a) * 2.85,
            ]);
        }
        // Jernbånd rundt klubba, og sprekker i veden.
        for (const [y, r] of [
            [37.4, 2.9],
            [42, 3.15],
        ])
            f.legg(
                new T.TorusGeometry(r, 0.17, 5, 19),
                '#4d4a4e',
                [9.6, y, -0.5],
                [Math.PI / 2, 0, 0]
            );
        for (let i = 0; i < 8; i++) {
            const a = i * 0.79 + 0.2;
            f.boks(
                0.14,
                2 + f.r() * 2,
                0.2,
                '#46382d',
                [9.6 + Math.sin(a) * 3.02, 38.6 + f.r() * 2, -0.5 + Math.cos(a) * 3.02],
                [0, a, (f.r() - 0.5) * 0.2]
            );
        }
    }
    // Stanga til vimpelen, så toppen synes på lang vei.
    const [px, pz] = stanga(k);
    f.legg(new T.CylinderGeometry(0.07, 0.09, 3, 6), '#8a5f3c', [px, k.h + 1.5, pz]);
    return f.ferdig();
};
/** Steinarmen som holder en stein fast i trollet. Bare det som glir, svever fritt. */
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
    const rot: P = [q.u + (best.u - q.u) * inn, q.y0 - 2.4, q.v + (best.v - q.v) * inn],
        ende: P = [q.u, q.y0 - 0.2, q.v],
        midt: P = [
            rot[0] * 0.55 + ende[0] * 0.45,
            q.y0 - 2 + f.r() * 0.4,
            rot[2] * 0.55 + ende[2] * 0.45,
        ];
    f.strek(rot, midt, tykk * 2.1, tykk * 1.25, STEIN[2]);
    f.strek(midt, ende, tykk * 1.25, tykk * 1.5, STEIN[0]);
    f.klump(tykk * 2, STEIN[1], rot, [1.1, 1.35, 1.1]);
    f.klump(tykk * 1.35, STEIN[3], midt);
};
/** Steinen som vakler: tre løse biter med sprekker mellom. */
const vakleform = (q: Del, fra: number) => {
    const f = new Form(q.y * 13);
    for (let i = 0; i < 3; i++) {
        const g = new T.CylinderGeometry(
            q.r,
            q.r * 0.6,
            q.y - q.y0,
            4,
            2,
            false,
            i * 2.094 + 0.07,
            1.95
        );
        // Bare undersiden og midten er hakkete. Toppkanten er der du får tak.
        const p = g.attributes.position;
        for (let n = 0; n < p.count; n++) {
            if (p.getY(n) > (q.y - q.y0) * 0.4) continue;
            const m =
                0.8 + 0.2 * Math.abs(Math.sin(p.getX(n) * 7 + p.getZ(n) * 11 + p.getY(n) * 5));
            p.setX(n, p.getX(n) * m);
            p.setZ(n, p.getZ(n) * m);
        }
        g.translate(0, (q.y0 - q.y) / 2, 0);
        f.deler.push(stein(g, [['#a08a70', '#93806a', '#ab9579'][i], '#c4ac8a', '#a08a70'], f.r));
    }
    f.legg(new T.CylinderGeometry(q.r * 0.9, q.r * 0.6, 0.3, 9), '#4a3d33', [
        0,
        q.y0 - q.y + 0.15,
        0,
    ]);
    // En knoll under, så det er en løs stein og ikke et fat.
    const knoll = new T.DodecahedronGeometry(q.r * 0.62, 0);
    knoll.scale(1, 0.85, 1);
    knoll.translate(0, q.y0 - q.y - 0.05, 0);
    f.deler.push(stein(del(knoll, '#93806a'), ['#8d7b66', '#ab9579', '#93806a'], f.r));
    // Sprekker tvers over toppen og steinsprut på kanten.
    for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.06;
        f.boks(
            0.1,
            0.07,
            q.r * 0.5,
            '#3d332c',
            [Math.sin(a) * q.r * 0.48, 0.02, Math.cos(a) * q.r * 0.48],
            [0, a, 0]
        );
        f.boks(
            0.07,
            0.07,
            q.r * 0.25,
            '#3d332c',
            [Math.sin(a + 0.35) * q.r * 0.7, 0.02, Math.cos(a + 0.35) * q.r * 0.7],
            [0, a + 0.9, 0]
        );
    }
    // Løse småstein som henger under: den holder ikke lenge.
    for (let i = 0; i < 4; i++)
        f.klump(0.16 + f.r() * 0.16, '#b39470', [
            (f.r() - 0.5) * q.r,
            q.y0 - q.y - 0.3 - f.r() * 0.7,
            (f.r() - 0.5) * q.r,
        ]);
    f.vis(0, 0, q.r, 0, fra);
    return f.ferdig();
};
/** Steinen som glir: ei helle med tegn som lyser, holdt oppe av gammel trolldom. */
const glideform = (q: Del, fra: number) => {
    const f = new Form(q.y * 17),
        h = q.y - q.y0;
    f.berg(0, 0, q.r, -h, -0.05, HELLE, (t) => 0.5 + 0.55 * t);
    f.legg(new T.ConeGeometry(q.r * 0.8, 0.9, 7), '#5d6472', [0, -h - 0.4, 0], [Math.PI, 0, 0]);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.35,
            l = 0.5 + f.r() * 0.9;
        f.legg(
            new T.ConeGeometry(0.34, l, 4),
            i % 2 ? '#6a7283' : '#4e5563',
            [Math.sin(a) * q.r * 0.55, -h - 0.1 - l / 2, Math.cos(a) * q.r * 0.55],
            [Math.PI, a, 0]
        );
    }
    // Runene rundt: en strek opp og en på skrå, ulikt fra tegn til tegn.
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2,
            p: P = [Math.sin(a) * q.r * 0.9, -h * 0.4, Math.cos(a) * q.r * 0.9];
        f.boks(0.09, 0.44, 0.1, '#8ff0ff', p, [0, a, 0], GLOD);
        f.boks(
            0.09,
            0.28,
            0.12,
            '#8ff0ff',
            [p[0], p[1] + ((i % 3) - 1) * 0.12, p[2]],
            [0, a, i % 2 ? 0.9 : -0.9],
            GLOD
        );
    }
    f.legg(
        new T.TorusGeometry(q.r * 0.55, 0.07, 3, 12),
        '#8ff0ff',
        [0, 0, 0],
        [Math.PI / 2, 0, 0],
        GLOD
    );
    f.vis(0, 0, q.r, 0, fra);
    return f.ferdig();
};
/** Småstein som går i ring under ei helle som svever. */
const kretsform = (q: Del) => {
    const f = new Form(q.y * 19);
    for (let i = 0; i < 5; i++) {
        const a = i * 1.257,
            d = q.r * (0.5 + f.r() * 0.35);
        f.klump(0.14 + f.r() * 0.14, '#7f899a', [Math.sin(a) * d, -f.r() * 0.9, Math.cos(a) * d]);
        if (i % 2)
            f.legg(
                new T.IcosahedronGeometry(0.08, 0),
                '#8ff0ff',
                [Math.cos(a) * d, -0.4, Math.sin(a) * d],
                [0, 0, 0],
                GLOD
            );
    }
    return f.ferdig();
};
/** Fluesoppen, med origo ved foten, så den kan gi etter når du lander på den. */
const soppform = (q: Del) => {
    const f = new Form(q.y * 23),
        h = q.y - q.y0;
    f.legg(new T.CylinderGeometry(0.4, 0.6, h + 0.5, 8), '#fff6e4', [0, h / 2 - 0.35, 0]);
    const g = new T.SphereGeometry(q.r, 13, 5, 0, 7, 0, Math.PI / 2);
    g.scale(1, 0.75, 1);
    f.legg(g, '#d8452f', [0, h - q.r * 0.72, 0]);
    // Skivene under hatten.
    f.legg(new T.CylinderGeometry(q.r * 0.98, q.r * 0.45, 0.28, 13), '#eadcc0', [
        0,
        h - q.r * 0.72 - 0.1,
        0,
    ]);
    for (let i = 0; i < 9; i++) {
        const a = i * 0.8;
        f.legg(
            new T.IcosahedronGeometry(i % 2 ? 0.17 : 0.12, 0),
            '#fff6e4',
            [Math.sin(a) * q.r * 0.66, h - 0.42, Math.cos(a) * q.r * 0.66],
            [0, 0, 0],
            GLOD
        );
    }
    return f.ferdig();
};
const vimpelform = () => {
    const g = new T.ConeGeometry(0.42, 1.6, 3);
    g.rotateZ(-Math.PI / 2);
    g.scale(1, 1, 0.08);
    g.translate(0.84, 0, 0);
    return del(g, '#e8a63a');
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
/** Steinen står ytterst på toppen, så det er plass til deg også. */
const steinplass = (
    p: { x: number; z: number },
    r: number,
    y: number
): [number, number, number] => [p.x + r - 0.35, y, p.z];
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
    /** Småsteinene rundt ei helle, og om hella lå stille sist. */
    krets?: T.Mesh;
    hvilte: boolean;
};
type Stige = {
    q: Del;
    mesh: T.Mesh;
    nokkel: string;
    navn: string;
    vegg: Vegg;
    /** 0-1: hvor langt ned den har rullet. */
    ute: number;
    /** Hvor mye den gynger etter at den falt ned. */
    gyng: number;
};
type Troll = {
    k: Klatrevei;
    y: number;
    a: number;
    topp: { x: number; z: number; r: number };
    bytte: T.Mesh;
    /** Runesteinen på toppen. Den ser du når du kan trolldom. */
    rune: T.Mesh;
    lose: Losdel[];
    stiger: Stige[];
    vimpel: T.Mesh;
    sopper: { q: Del; mesh: T.Mesh; t: number }[];
    /** Steinen du sto på sist. */
    paa: number;
};
/** Så nær må du være før steinene rører på seg. */
const LIV = 110;

export class Klatreveiene {
    private s: Spill;
    private liste: Troll[];
    constructor(s: Spill) {
        this.s = s;
        const mat = stoff(),
            // Trollene får den samme bergteksturen som kjempene ellers i landet.
            berg = stoff({}, 'fast', 1, true);
        this.liste = KLATREVEIER.map((k) => {
            const y = fot(k),
                a = framsida(k),
                ny = (
                    g: T.BufferGeometry,
                    x: number,
                    hy: number,
                    z: number,
                    vri = a,
                    stoffet: T.Material = mat
                ) => {
                    const m = new T.Mesh(g, stoffet);
                    m.position.set(x, hy, z);
                    m.rotation.order = 'YXZ';
                    m.rotation.y = vri;
                    m.castShadow = m.receiveShadow = true;
                    s.ute.add(m);
                    return m;
                },
                her = (q: { u: number; v: number }) => ute(k, a, q.u, q.v),
                oppe = k.rute[k.rute.length - 1],
                p = her(oppe),
                b = ute(k, a, oppe.u, oppe.v + oppe.r * 0.3);
            ny(trollform(k), k.x, y, k.z, a, berg);
            const [su, sv] = stanga(k),
                stang = ute(k, a, su, sv);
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
                rune: ny(runesteinform(1.5), ...steinplass(p, oppe.r, y + k.h), a + 0.6),
                bytte: ny(byttet(k), b.x, y + k.h, b.z),
                vimpel: ny(vimpelform(), stang.x, y + k.h + 2.55, stang.z),
                paa: -1,
                sopper: k.rute
                    .filter((q) => q.slag === 'sopp')
                    .map((q) => {
                        const { x, z } = her(q);
                        return { q, mesh: ny(soppform(q), x, y + q.y0, z), t: 9 };
                    }),
                lose: k.rute.flatMap((q, i): Losdel[] => {
                    if (q.slag !== 'vakler' && q.slag !== 'glir') return [];
                    const { x, z } = her(q),
                        fra = mot(q, k.rute[i - 1]),
                        form = q.slag === 'glir' ? glideform(q, fra) : vakleform(q, fra),
                        l: Losdel = {
                            q,
                            mesh: ny(form, x, y + q.y, z, a, berg),
                            hvilte: true,
                            navn: `klatrevei:${k.id}:${i}`,
                            x,
                            y: y + q.y,
                            z,
                            t: 0,
                            borte: false,
                        };
                    if (q.slag === 'glir') {
                        l.krets = new T.Mesh(kretsform(q), mat);
                        l.krets.position.y = q.y0 - q.y - 0.6;
                        l.mesh.add(l.krets);
                    }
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
                            gyng: 0,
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
            t.rune.visible = kanTrolle(this.s.sp);
            const d = Math.hypot(j.x - t.k.x, j.z - t.k.z),
                naer = d < LIV;
            for (const g of t.stiger) if (naer || g.ute < 0) this.stigen(t, g, dt);
            if (!naer) continue;
            for (const l of t.lose)
                if (l.q.slag === 'glir') this.gli(t, l, naa);
                else this.vakle(l, dt, naa);
            t.vimpel.rotation.y = t.a + Math.sin(naa * 2.3) * 0.25 + Math.sin(naa * 5.1) * 0.08;
            t.vimpel.rotation.x = Math.sin(naa * 3.7) * 0.07;
            for (const sopp of t.sopper) this.soppen(t, sopp, dt, naa);
            if (d < t.k.rad + 6) this.tramp(t);
            if (d < 75) this.smaatt(t, dt);
        }
    }
    /** Et klakk i steinen hver gang du får fotfeste et nytt sted. */
    private tramp(t: Troll) {
        const i = t.k.rute.findIndex((q) => {
            if (q.slag === 'glir') return false;
            const p = ute(t.k, t.a, q.u, q.v);
            return this.staarPaa(p.x, t.y + q.y, p.z, q.r);
        });
        if (i < 0 || i === t.paa) return;
        t.paa = i;
        lyd('stein', 0.3);
    }
    /** Soppen duver, og gir etter og slenger sporer når du lander på den. */
    private soppen(t: Troll, sopp: Troll['sopper'][number], dt: number, naa: number) {
        const { s } = this,
            { q, mesh } = sopp,
            { x, z } = mesh.position,
            topp = t.y + q.y,
            over = s.jeg.y - topp;
        if (
            sopp.t > 0.6 &&
            s.kropp.vy > 12 &&
            over > -0.3 &&
            over < 1.6 &&
            Math.hypot(s.jeg.x - x, s.jeg.z - z) < q.r + 0.4
        ) {
            sopp.t = 0;
            s.effekter.sprut(x, topp, z, 14, ['#fff6e4', '#ffd7c9'], {
                fart: 2.5,
                opp: 1.5,
                s: 0.11,
                liv: 1.2,
                g: 1,
            });
        }
        sopp.t += dt;
        const dupp = sopp.t < 1.5 ? -Math.cos(sopp.t * 17) * 0.32 * Math.exp(-sopp.t * 3.2) : 0,
            pust = Math.sin(naa * 1.7) * 0.015;
        mesh.scale.set(1 - dupp * 0.6, 1 + dupp + pust, 1 - dupp * 0.6);
    }
    /** Det lille som rører seg: ildfluer ved steinene om natta, gnister under hellene, grus som drysser. */
    private smaatt(t: Troll, dt: number) {
        const { s } = this,
            natt = felles.natt.value;
        if (Math.random() < dt * (natt > 0.5 ? 5 : 0)) {
            const q = t.k.rute[Math.floor(Math.random() * t.k.rute.length)],
                v = Math.random() * 7,
                p = ute(t.k, t.a, q.u + Math.sin(v) * q.r, q.v + Math.cos(v) * q.r);
            s.effekter.sprut(p.x, t.y + q.y - 0.3, p.z, 1, '#e6ff8a', {
                fart: 0.5,
                opp: 0.6,
                s: 0.09,
                liv: 2.6,
                g: 0.15,
                glo: true,
            });
        }
        for (const l of t.lose)
            if (l.q.slag === 'glir' && Math.random() < dt * 5)
                s.effekter.sprut(l.x, l.y - 1.2, l.z, 1, '#8ff0ff', {
                    fart: 1,
                    opp: 0,
                    s: 0.08,
                    liv: 1.1,
                    g: 1.5,
                    glo: true,
                });
        // Nå og da løsner det litt grus fra trollet.
        if (Math.random() < dt * 0.25) {
            const q = t.k.kropp[Math.floor(Math.random() * t.k.kropp.length)],
                v = Math.random() * 2.4 - 1.2,
                p = ute(t.k, t.a, q.u + Math.sin(v) * q.r, q.v + Math.cos(v) * q.r);
            s.effekter.sprut(p.x, t.y + Math.max(0.5, q.y0), p.z, 4, ['#a59a8f', '#736c68'], {
                fart: 0.4,
                opp: 0,
                s: 0.12,
                liv: 1.3,
                g: 9,
            });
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
        if (l.krets) l.krets.rotation.y = naa * 0.8;
        // Det skraper i det hella setter seg i gang.
        const hviler = Math.abs(s) >= 1,
            d = Math.hypot(j.x - p.x, j.y - y, j.z - p.z);
        if (l.hvilte && !hviler && d < 22) lyd('glid', 1 - d / 30);
        l.hvilte = hviler;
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
        lyd('knak', 0.6);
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
            lyd('knak', 0.45);
            s.stov(g.vegg.x, t.y + g.q.y, g.vegg.z, 8);
            s.tavle.endret();
        }
        if (g.ute >= 1) {
            // Den gynger ut fra veggen og roer seg.
            g.gyng = Math.max(0, g.gyng - dt * 0.4);
            const naa = s.naa;
            g.mesh.rotation.x =
                -g.gyng * g.gyng * 0.12 * (0.5 + 0.5 * Math.sin(naa * 5)) -
                0.008 * (1 + Math.sin(naa * 1.3 + g.vegg.x));
            return;
        }
        g.ute = Math.min(1, g.ute + dt * 1.1);
        this.rull(g);
        if (g.ute === 1) {
            g.gyng = 1;
            lyd('dunk', 0.3);
        }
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
            // Steinen på toppen. Der risses de sterkeste runene.
            const [sx, , sz] = steinplass(topp, topp.r, 0);
            if (kanTrolle(s.sp) && Math.hypot(j.x - sx, j.z - sz) < 1.25)
                return { tekst: 'Riss runer', gjor: () => s.vindu('toppstein') };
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
