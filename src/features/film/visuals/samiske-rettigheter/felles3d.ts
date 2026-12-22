import * as THREE from 'three';
import { boks, kjegle, sylinder, slaSammen, type Del } from '../../stil/former';

/** Felles former og regnestykker for 3D-scenene i filmen om samiske rettigheter. */

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

/** Tilfeldig tall med frø, så scenen ser lik ut hver gang. */
export function fro(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

/** Flytt og drei en ferdig figur (flere deler) som én enhet. */
export function flytt(deler: Del[], p: [number, number, number], drei = 0, skala = 1): Del[] {
    return deler.map((d) => {
        const g = d.g.clone();
        g.applyMatrix4(
            new THREE.Matrix4().compose(
                new THREE.Vector3(...(d.p ?? [0, 0, 0])),
                new THREE.Quaternion().setFromEuler(new THREE.Euler(...(d.r ?? [0, 0, 0]))),
                new THREE.Vector3(...(d.s ?? [1, 1, 1]))
            )
        );
        return { g, farge: d.farge, p, r: [0, drei, 0], s: [skala, skala, skala] };
    });
}

const kule = (r: number) => new THREE.SphereGeometry(r, 20, 14);

/** Et menneske, ca. 1,8 høyt, som ser mot +z. Kofte er blå med røde og gule bånd. */
export function person(opt: { kofte?: boolean; farge?: string; sitter?: boolean; lue?: string }) {
    const farge = opt.kofte ? '#2450a4' : (opt.farge ?? '#5b6b58');
    const y = opt.sitter ? -0.62 : 0;
    const d: Del[] = [
        { g: sylinder(0.24, 0.38, 0.95, 14), farge, p: [0, 1.05 + y, 0] },
        { g: kule(0.21), farge: '#e6bf9c', p: [0, 1.74 + y, 0] },
        { g: kule(0.225), farge: opt.lue ?? '#b3261e', p: [0, 1.8 + y, -0.04] },
    ];
    for (const s of [-1, 1]) {
        d.push({
            g: sylinder(0.075, 0.075, 0.62, 8),
            farge,
            p: [s * 0.32, 1.12 + y, 0.12],
            r: [-0.5, 0, s * 0.18],
        });
        if (opt.sitter)
            d.push({
                g: sylinder(0.11, 0.1, 0.8, 8),
                farge: '#33302e',
                p: [s * 0.16, 0.13, 0.42],
                r: [Math.PI / 2, 0, 0],
            });
        else d.push({ g: sylinder(0.1, 0.09, 0.62, 8), farge: '#33302e', p: [s * 0.13, 0.31, 0] });
    }
    if (opt.kofte) {
        d.push({ g: sylinder(0.385, 0.4, 0.09, 14), farge: '#c62828', p: [0, 0.62 + y, 0] });
        d.push({ g: sylinder(0.375, 0.385, 0.05, 14), farge: '#f2b632', p: [0, 0.7 + y, 0] });
        d.push({ g: sylinder(0.17, 0.27, 0.14, 14), farge: '#c62828', p: [0, 1.5 + y, 0] });
        d.push({ g: sylinder(0.315, 0.33, 0.07, 14), farge: '#7a4a22', p: [0, 1.05 + y, 0] });
    }
    return d;
}

/** En rein som ser mot +x. `beiter` senker hodet mot bakken. */
export function rein(beiter = false): Del[] {
    const hodeY = beiter ? 0.55 : 1.85;
    const hodeX = beiter ? 1.3 : 1.15;
    const d: Del[] = [
        { g: kule(0.5), farge: '#8b6a4a', p: [0, 1.15, 0], s: [1.5, 0.82, 0.74] },
        { g: kule(0.4), farge: '#e9dfcf', p: [0.55, 1.12, 0], s: [0.85, 0.95, 0.85] },
        {
            g: sylinder(0.15, 0.24, 0.9, 10),
            farge: '#d9ccb8',
            p: [0.88, beiter ? 0.88 : 1.5, 0],
            r: [0, 0, beiter ? -2.35 : -0.6],
        },
        { g: kule(0.2), farge: '#7a5a3c', p: [hodeX, hodeY, 0], s: [1.45, 0.85, 0.8] },
        { g: kule(0.12), farge: '#f4eee2', p: [-0.76, 1.3, 0] },
    ];
    for (const [x, z] of [
        [-0.5, -0.2],
        [-0.45, 0.2],
        [0.5, -0.2],
        [0.55, 0.2],
    ])
        d.push({ g: sylinder(0.075, 0.055, 0.9, 7), farge: '#5b432c', p: [x, 0.45, z] });
    for (const z of [-1, 1]) {
        d.push({
            g: sylinder(0.03, 0.045, 0.8, 5),
            farge: '#cbb38c',
            p: [hodeX - 0.22, hodeY + 0.45, z * 0.24],
            r: [z * 0.45, 0, 0.35],
        });
        d.push({
            g: sylinder(0.025, 0.035, 0.45, 5),
            farge: '#cbb38c',
            p: [hodeX - 0.1, hodeY + 0.7, z * 0.4],
            r: [z * 0.3, 0, -0.7],
        });
    }
    return d;
}

/** Et samisk telt av stenger og duk, åpning mot +z. */
export function telt(): Del[] {
    const d: Del[] = [
        {
            g: new THREE.CylinderGeometry(0.42, 2.9, 4.3, 18, 1, true, 0.24, Math.PI * 2 - 0.48),
            farge: '#c9b894',
            p: [0, 2.15, 0],
        },
        { g: sylinder(0.44, 0.52, 0.18, 18), farge: '#8b7a5c', p: [0, 4.2, 0] },
    ];
    for (let i = 0; i < 9; i++) {
        const a = 0.35 + (i / 9) * Math.PI * 2;
        const h = 6.1;
        // Stanga lener seg mot midten og stikker ut øverst.
        const g = new THREE.CylinderGeometry(0.05, 0.065, h, 6);
        g.translate(0, h / 2, 0);
        g.rotateX(-0.53);
        d.push({
            g,
            farge: '#5d432b',
            p: [Math.sin(a) * 2.88, 0, Math.cos(a) * 2.88],
            r: [0, a, 0],
        });
    }
    return d;
}

export const glatt = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

/** Myk støy av noen sinusbølger. */
export const kul = (x: number, z: number) =>
    Math.sin(x * 0.17 + z * 0.09) * 0.5 +
    Math.sin(x * 0.07 - z * 0.13 + 2) * 0.7 +
    Math.sin(x * 0.31 + z * 0.27 + 5) * 0.22;

/** Terreng som ett nett: `hoyde` gir formen, `farge` fargen ut fra høyde og bratthet. */
export function lagTerreng(
    bredde: number,
    dybde: number,
    ruter: number,
    hoyde: (x: number, z: number) => number,
    farge: (x: number, y: number, z: number, flathet: number) => string
) {
    const bunn = new THREE.PlaneGeometry(
        bredde,
        dybde,
        ruter,
        Math.round((ruter * dybde) / bredde)
    );
    bunn.rotateX(-Math.PI / 2);
    const p = bunn.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, hoyde(p.getX(i), p.getZ(i)));
    const g = bunn.toNonIndexed();
    g.computeVertexNormals();
    const q = g.attributes.position;
    const n = g.attributes.normal;
    const f = new Float32Array(q.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < q.count; i += 3) {
        const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3;
        const y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3;
        const z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3;
        c.set(farge(x, y, z, n.getY(i)));
        c.offsetHSL(0, 0, (fro(i) - 0.5) * 0.035);
        for (let j = 0; j < 3; j++) f.set([c.r, c.g, c.b], (i + j) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(f, 3));
    return g;
}

/** Gran eller bjørk, forenklet. */
export function tre(vinter: boolean): Del[] {
    return [
        { g: sylinder(0.1, 0.14, 1, 6), farge: '#6b5138', p: [0, 0.5, 0] },
        { g: kjegle(0.8, 1.9, 9), farge: vinter ? '#dfe9ee' : '#3f6b47', p: [0, 1.7, 0] },
        { g: kjegle(0.58, 1.5, 9), farge: vinter ? '#f2f7fa' : '#4c7a52', p: [0, 2.6, 0] },
    ];
}

/** Gravemaskin som peker mot +z. */
export function gravemaskin(): Del[] {
    const gul = '#e0a21b';
    return [
        { g: boks(0.7, 0.8, 3.4), farge: '#33312f', p: [-1, 0.45, 0] },
        { g: boks(0.7, 0.8, 3.4), farge: '#33312f', p: [1, 0.45, 0] },
        { g: boks(2.5, 1.3, 2.9), farge: gul, p: [0, 1.6, -0.3] },
        { g: boks(1.05, 1.5, 1.3), farge: '#f1c04d', p: [-0.65, 2.8, 0.35] },
        { g: boks(0.85, 0.85, 0.06), farge: '#2f4a5a', p: [-0.65, 2.95, 1.02] },
        { g: boks(0.42, 0.5, 3.4), farge: gul, p: [0.65, 3.35, 1.9], r: [-0.62, 0, 0] },
        { g: boks(0.36, 2.6, 0.42), farge: gul, p: [0.65, 3.25, 3.6], r: [-0.3, 0, 0] },
        { g: boks(1.1, 0.75, 0.9), farge: '#4a4744', p: [0.65, 1.85, 4.0], r: [0.3, 0, 0] },
    ];
}

export { slaSammen };
