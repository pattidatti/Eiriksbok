import * as THREE from 'three';

export const HIMMEL = {
    ettermiddag: {
        topp: '#2f6ea8',
        midt: '#8fc0dd',
        horisont: '#f7dcb0',
        sol: '#ffdcae',
        bakke: '#5a4a3a',
        vannDyp: '#14506b',
        vannGrunn: '#4f9bb0',
    },
    kveld: {
        topp: '#1d2b53',
        midt: '#7a6f9b',
        horisont: '#f4a870',
        sol: '#ffb37a',
        bakke: '#3b2f3a',
        vannDyp: '#122a47',
        vannGrunn: '#7a6a86',
    },
} as const;

export type Himmeltype = keyof typeof HIMMEL;

let mykt: THREE.CanvasTexture | null = null;

/** Hvit flekk som tones ut mot kanten. Brukes til skygger og skyer. */
export function myktKart() {
    if (mykt) return mykt;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.65)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    mykt = new THREE.CanvasTexture(c);
    return mykt;
}

/**
 * Bølgemønster som går sømløst i ring: alle bølgene har et helt antall topper over flisen.
 * Flisen dekker ca. 45 x 45 enheter av havet.
 */
export function vannKart(h: (typeof HIMMEL)[Himmeltype]) {
    const N = 256;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d')!;
    const bilde = g.createImageData(N, N);
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const dyp = rgb(h.vannDyp);
    const grunn = rgb(h.vannGrunn);
    const glans = rgb(h.sol);
    const F = (Math.PI * 2) / N;
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
            const a = Math.sin(F * (3 * x + y) + Math.sin(F * 2 * y) * 2);
            const b = Math.sin(F * (5 * y - x) + Math.sin(F * 3 * x) * 2.5);
            const glimt = Math.sin(F * 17 * x) * Math.sin(F * 23 * y) * Math.sin(F * 9 * (x + y));
            const bolge = 0.45 + (a * 0.5 + b * 0.5) * 0.22;
            const lys = Math.max(0, glimt - 0.6) * 0.9;
            const i = (y * N + x) * 4;
            for (let k = 0; k < 3; k++) {
                const f = dyp[k] + (grunn[k] - dyp[k]) * bolge;
                bilde.data[i + k] = f + (glans[k] - f) * lys;
            }
            bilde.data[i + 3] = 255;
        }
    g.putImageData(bilde, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(11, 9);
    t.anisotropy = 2;
    return t;
}
