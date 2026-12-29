// Skiltene i byen: en rund skive med et stort bilde på hvert sted du kan bruke. De henger høyt og vender mot
// torget, så du finner fram uten å lese. Alle er én eneste modell, så de koster nesten ingenting å tegne.

import * as T from 'three';
import { SKILTTEGN } from '../drakt/skilttegn';
import { bysted, type Bystedid } from '../regler/byfolk';
import { fro, kvalitet, ny, type Bygg } from './bygg';
import { dreid, ring, slange, stang } from './former';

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
/** Skiva med bildet på begge sider. Midten er i (0, 0, 0). */
const skive = (b: Bygg, id: Bystedid) => {
    const q = bysted(id)!,
        fin = kvalitet.hoy,
        n = fin ? 30 : 16;
    // Platen er malt, og kanten er av messing.
    b.legg(new T.CylinderGeometry(RADIUS, RADIUS, 0.12, n), `*${q.farge}`, 0, 0, 0, Math.PI / 2);
    ring(b, RADIUS, 0.075, GULL, Math.PI * 2, n, 0, 0, 0);
    for (const [vei, farge, lag] of SKILTTEGN[q.skilt])
        for (const f of formene(vei)) {
            const g = fin
                ? new T.ExtrudeGeometry(f, { depth: 0.045, bevelEnabled: false, curveSegments: 6 })
                : new T.ShapeGeometry(f, 3);
            for (const s of [0, Math.PI])
                b.legg(
                    g.clone(),
                    `*${farge}`,
                    0,
                    0,
                    (s ? -1 : 1) * (0.03 + lag * 0.034 + (fin ? 0 : 0.03)),
                    0,
                    s
                );
            g.dispose();
        }
};
/** Alle skiltene som én modell, i landets egne mål. */
export const lagSkilt = (plasser: Skiltplass[]) => {
    fro(412);
    const b = ny();
    for (const p of plasser) {
        const q = ny(),
            d = p.slag === 'stolpe' ? (p.side ?? 1) * ARM : 0,
            s = ny();
        skive(s, p.id);
        q.del(s, d, p.h, 0);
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
    const g = b.geo(0.12),
        { color, tint } = g.attributes;
    // Malingen er klarere enn alt rundt, så bildet kan leses tvers over torget.
    for (let i = 0; i < tint.count; i++)
        if (tint.getX(i) === -2)
            color.setXYZ(
                i,
                ...([color.getX(i), color.getY(i), color.getZ(i)].map((c) => c * KLAR) as V3)
            );
    return g;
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
