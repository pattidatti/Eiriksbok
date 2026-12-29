// Skiltene i byen: en rund skive med et stort bilde på hvert sted du kan bruke. De henger høyt og vender mot
// torget, så du finner fram uten å lese. Alle er én eneste modell, så de koster nesten ingenting å tegne.

import * as T from 'three';
import { SKILTTEGN } from '../drakt/skilttegn';
import { bysted, type Bystedid } from '../regler/byfolk';
import { fro, kvalitet, ny, type Bygg } from './bygg';
import { ball, dreid, ring, slange, stang } from './former';

export type Skiltplass = {
    id: Bystedid;
    x: number;
    z: number;
    /** Bakken der det står. */
    y: number;
    /** Den veien bildet vender. */
    r: number;
    /** `stolpe` står på bakken med en arm ut til siden, `mast` stikker opp av et tak, og `tak` henger på en kant. */
    slag: 'stolpe' | 'mast' | 'tak';
    /** Midten av skiva, i meter over bakken. */
    h: number;
    /** Hvilken side armen går. */
    side?: 1 | -1;
};
type V3 = [number, number, number];
/** Veiskiltet på torget, og stedene det peker mot. */
export type Veiviser = { x: number; y: number; z: number; til: Bystedid[] };
/** Fra stolpen til midten av skiva. */
const ARM = 1.15,
    RADIUS = 0.98,
    /** Tegningene er 32 brede, og platen bak er 21,4 fra midten til kanten. */
    K = RADIUS / 21.4,
    KLAR = 1.5,
    TRE = '#7d5334',
    JERN = '#3d374a',
    GULL = '#dba94a';

/** Leser en tegning og lager former av den. Bare M, L, C og Z, med mellomrom mellom tallene. */
export const formene = (vei: string) => {
    const ut: T.Shape[] = [];
    let s: T.Shape | null = null;
    for (const [, k, tall] of vei.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
        const n = tall.trim() ? tall.trim().split(/\s+/).map(Number) : [],
            x = (i: number) => (n[i] - 16) * K,
            y = (i: number) => (16 - n[i]) * K;
        if (k === 'M') {
            s = new T.Shape();
            ut.push(s);
            s.moveTo(x(0), y(1));
        }
        for (let i = k === 'M' ? 2 : 0; k !== 'C' && i < n.length; i += 2)
            s!.lineTo(x(i), y(i + 1));
        for (let i = 0; k === 'C' && i < n.length; i += 6)
            s!.bezierCurveTo(x(i), y(i + 1), x(i + 2), y(i + 3), x(i + 4), y(i + 5));
    }
    return ut;
};
/** Platen under bildet: malt, med en kant av messing. Midten er i (0, 0, 0). */
const plate = (b: Bygg, id: Bystedid) => {
    const n = kvalitet.hoy ? 28 : 16;
    b.legg(
        new T.CylinderGeometry(RADIUS, RADIUS, 0.12, n),
        `*${bysted(id)!.farge}`,
        0,
        0,
        0,
        Math.PI / 2
    );
    ring(b, RADIUS, 0.075, GULL, Math.PI * 2, n, 0, 0, 0);
};
/** Bildet på platen. `flat` er nok på baksiden, og når bildet er lite. */
const bilde = (b: Bygg, id: Bystedid, bak = true, flat = !kvalitet.hoy) => {
    for (const [vei, farge, lag] of SKILTTEGN[bysted(id)!.skilt])
        for (const f of formene(vei))
            for (const s of bak ? [1, -1] : [1]) {
                const tykk = !flat && s === 1;
                b.legg(
                    tykk ? relieff(f) : new T.ShapeGeometry(f, 3),
                    `*${farge}`,
                    0,
                    0,
                    s * (0.03 + lag * 0.034 + (tykk ? 0 : 0.035)),
                    0,
                    s === 1 ? 0 : Math.PI
                );
            }
};
/** En form som stikker litt ut fra platen. Siden som ligger inni platen, ser ingen, så den tas bort. */
const relieff = (f: T.Shape) => {
    const g = new T.ExtrudeGeometry(f, { depth: 0.045, bevelEnabled: false, curveSegments: 4 }),
        p = g.attributes.position,
        ut: number[] = [];
    for (let i = 0; i < p.count; i += 3)
        if (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2) > 0.001)
            for (let k = i; k < i + 3; k++) ut.push(p.getX(k), p.getY(k), p.getZ(k));
    g.dispose();
    const uten = new T.BufferGeometry();
    uten.setAttribute('position', new T.Float32BufferAttribute(ut, 3));
    uten.computeVertexNormals();
    return uten;
};
/** Veiskiltet på torget: en stolpe med piler som peker rett mot stedene, med det samme bildet som på skiltet der. */
const lagVeiviser = (b: Bygg, bilder: Bygg, v: Veiviser, plasser: Skiltplass[]) => {
    const l = v.til.flatMap((id) => plasser.find((q) => q.id === id) ?? []),
        topp = 1.75 + l.length * 0.47,
        q = ny(),
        alle = ny();
    stang(q, [0, -0.3, 0], [0, topp + 0.1, 0], 0.15, 0.11, TRE, 9);
    for (let i = 0; i < 6; i++)
        ball(
            q,
            0.24 + (i % 3) * 0.05,
            i % 2 ? '#aaa3b8' : '#8a839b',
            Math.sin(i * 1.05) * 0.3,
            0.06,
            Math.cos(i * 1.05) * 0.3,
            0,
            i,
            0,
            [1.15, 0.8, 1],
            1
        );
    dreid(
        q,
        [
            [0.17, 0],
            [0.22, 0.07],
            [0.12, 0.2],
            [0, 0.3],
        ],
        8,
        GULL,
        0,
        topp + 0.06,
        0
    );
    l.forEach((p, i) => {
        const pil = ny(),
            form = new T.Shape(),
            skilt = ny(),
            sider = ny(),
            y = topp - 0.24 - i * 0.47,
            r = Math.atan2(p.x - v.x, p.z - v.z) - Math.PI / 2;
        form.moveTo(-0.34, -0.2);
        form.lineTo(1.02, -0.2);
        form.lineTo(1.36, 0);
        form.lineTo(1.02, 0.2);
        form.lineTo(-0.34, 0.2);
        form.lineTo(-0.24, 0);
        pil.legg(
            new T.ExtrudeGeometry(form, { depth: 0.09, bevelEnabled: false }),
            ['#d0a06c', '#c08a58'][i % 2],
            0,
            0,
            -0.045
        );
        skilt.legg(new T.CircleGeometry(RADIUS * 1.09, 16), GULL, 0, 0, 0.03);
        skilt.legg(new T.CircleGeometry(RADIUS * 0.96, 16), `*${bysted(p.id)!.farge}`, 0, 0, 0.05);
        bilde(skilt, p.id, false, true);
        // Ett bilde på hver side av planken.
        for (const k of [0, Math.PI]) sider.del(skilt, 0.62, 0, k ? -0.05 : 0.05, k, 0.27);
        q.del(pil, 0, y, 0, r);
        alle.del(sider, 0, y, 0, r);
    });
    bilder.del(alle, v.x, v.y, v.z);
    b.del(q, v.x, v.y, v.z);
};
/** Alle skiltene som én modell, i landets egne mål. Bildene ligger sist, etter de `uten` første punktene. */
export const lagSkilt = (plasser: Skiltplass[], veiviser?: Veiviser) => {
    fro(412);
    const b = ny(),
        bilder = ny();
    for (const p of plasser) {
        const q = ny(),
            d = p.slag === 'stolpe' ? (p.side ?? 1) * ARM : 0,
            s = ny();
        plate(s, p.id);
        q.del(s, d, p.h, 0);
        // Skiltene på taket har mønet bak seg.
        const m = ny(),
            n = ny();
        bilde(m, p.id, p.slag !== 'tak');
        n.del(m, d, p.h, 0);
        bilder.del(n, p.x, p.y, p.z, p.r);
        if (p.slag === 'stolpe') {
            const topp = p.h + RADIUS + 0.42;
            stang(q, [0, -0.2, 0], [0, topp + 0.25, 0], 0.13, 0.1, TRE, 8);
            dreid(
                q,
                [
                    [0.17, 0],
                    [0.2, 0.06],
                    [0.1, 0.16],
                    [0, 0.24],
                ],
                8,
                GULL,
                0,
                topp + 0.22,
                0
            );
            // Armen med en skrå støtte under, og to kjettinger.
            stang(q, [0, topp, 0], [d * 1.55, topp, 0], 0.075, 0.06, TRE, 7);
            slange(
                q,
                [
                    [0, topp - 0.75, 0],
                    [d * 0.12, topp - 0.28, 0],
                    [d * 0.42, topp - 0.04, 0],
                ],
                0.04,
                0.03,
                JERN,
                6,
                5
            );
            for (const k of [-0.45, 0.45])
                stang(
                    q,
                    [d + k, topp, 0],
                    [d + k, p.h + Math.sqrt(RADIUS ** 2 - k * k), 0],
                    0.025,
                    0.025,
                    JERN,
                    5
                );
        } else if (p.slag === 'mast')
            stang(q, [0, p.h - RADIUS - 1.5, 0], [0, p.h - RADIUS + 0.04, 0], 0.09, 0.075, TRE, 7);
        else
            for (const k of [-0.5, 0.5])
                stang(q, [k, p.h - 0.7, -0.05], [k, p.h - 0.35, -0.75], 0.05, 0.05, TRE, 6);
        b.del(q, p.x, p.y, p.z, p.r);
    }
    if (veiviser) lagVeiviser(b, bilder, veiviser, plasser);
    const uten = b.punkter;
    b.del(bilder);
    const g = b.geo(0.12),
        { color, tint } = g.attributes;
    // Malingen er klarere enn alt rundt, så bildet kan leses tvers over torget.
    for (let i = 0; i < tint.count; i++)
        if (tint.getX(i) === -2)
            color.setXYZ(
                i,
                ...([color.getX(i), color.getY(i), color.getZ(i)].map((c) => c * KLAR) as V3)
            );
    return { g, uten };
};
/** Rett over skiva. Der står navnet. */
export const overSkiltet = (p: Skiltplass) => {
    const d = p.slag === 'stolpe' ? (p.side ?? 1) * ARM : 0;
    return {
        x: p.x + Math.cos(p.r) * d,
        y: p.y + p.h + RADIUS + (p.slag === 'stolpe' ? 0.75 : 0.22),
        z: p.z - Math.sin(p.r) * d,
    };
};
