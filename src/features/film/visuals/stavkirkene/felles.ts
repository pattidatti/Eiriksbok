import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Hjelpere for stavkirke-filmen: glidning, kamera, frø, geometri og teksturer for spon og planker. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Tilfeldig tall med frø, så scenen ser lik ut hver gang. */
export function frø(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

/**
 * Kameraet glir mot målet for beaten. Første bilde hopper rett dit, og det samme gjør
 * beats der `kutt` sier ja (når vi går fra utsiden og inn i kirken).
 */
export function useKamera(
    mål: (beat: number, t: number) => { pos: THREE.Vector3; se: THREE.Vector3 },
    beat: number,
    playing: boolean,
    kutt?: (beat: number) => boolean
) {
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            if (forrige.current !== -1 && kutt?.(beat)) forste.current = true;
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = mål(beat, beatTid.current);
        const k = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return beatTid;
}

/**
 * UV-er i meter ut fra normalen til hver flate, så teksturen får samme størrelse på alle
 * deler av bygget uten å klone den med ulik repeat.
 */
export function verdensUV(geo: THREE.BufferGeometry, meter = 1.6) {
    const pos = geo.getAttribute('position');
    const nor = geo.getAttribute('normal');
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const nx = Math.abs(nor.getX(i));
        const ny = Math.abs(nor.getY(i));
        const nz = Math.abs(nor.getZ(i));
        let u = x;
        let w = y;
        if (nx >= ny && nx >= nz) u = z;
        else if (ny > nx && ny > nz) w = z;
        uv[i * 2] = u / meter;
        uv[i * 2 + 1] = w / meter;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return geo;
}

function flater(punkter: number[][]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(punkter.flat()), 3));
    g.computeVertexNormals();
    return verdensUV(g);
}

/**
 * Et skjørt-tak rundt et rektangel: fra halvmål (a, b) nederst til (a2, b2) øverst,
 * høyde h. Med a2 = b2 = 0 blir det et pyramidetak (spiret).
 */
export function skjortGeo(a: number, b: number, a2: number, b2: number, h: number) {
    const n = [
        [-a, 0, b],
        [a, 0, b],
        [a, 0, -b],
        [-a, 0, -b],
    ];
    const o = [
        [-a2, h, b2],
        [a2, h, b2],
        [a2, h, -b2],
        [-a2, h, -b2],
    ];
    const tri: number[][] = [];
    for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        tri.push(n[i], n[j], o[j], n[i], o[j], o[i]);
    }
    if (a2 > 0) tri.push(o[0], o[1], o[2], o[0], o[2], o[3]);
    return flater(tri);
}

/** Saltak langs x: lengde L, bredde W ved takfoten, høyde h til mønet. */
export function saltakGeo(L: number, W: number, h: number) {
    const x = L / 2;
    const z = W / 2;
    const tri: number[][] = [
        // Sørside og nordside
        [-x, 0, z],
        [x, 0, z],
        [x, h, 0],
        [-x, 0, z],
        [x, h, 0],
        [-x, h, 0],
        [x, 0, -z],
        [-x, 0, -z],
        [-x, h, 0],
        [x, 0, -z],
        [-x, h, 0],
        [x, h, 0],
        // Gavlene
        [x, 0, z],
        [x, 0, -z],
        [x, h, 0],
        [-x, 0, -z],
        [-x, 0, z],
        [-x, h, 0],
    ];
    return flater(tri);
}

/** En boks med UV-er i meter. */
export function boksGeo(b: number, h: number, d: number) {
    return verdensUV(new THREE.BoxGeometry(b, h, d));
}

let sponBase: THREE.CanvasTexture | null = null;
let plankeBase: THREE.CanvasTexture | null = null;

/** Spon: små trefliser i rader, lagt som skjell, svarte av tjære. */
export function sponTekstur() {
    if (sponBase) return sponBase;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#1f1611';
    g.fillRect(0, 0, 128, 128);
    for (let rad = 0; rad < 5; rad++) {
        const y = rad * 26;
        for (let i = -1; i < 5; i++) {
            const x = i * 32 + (rad % 2) * 16;
            const lys = 46 + Math.round(frø(rad * 9 + i) * 14);
            g.fillStyle = `rgb(${lys + 8}, ${lys - 6}, ${lys - 18})`;
            g.beginPath();
            g.moveTo(x + 2, y);
            g.lineTo(x + 30, y);
            g.lineTo(x + 30, y + 18);
            g.quadraticCurveTo(x + 16, y + 34, x + 2, y + 18);
            g.closePath();
            g.fill();
            g.strokeStyle = '#120c09';
            g.lineWidth = 2;
            g.stroke();
        }
    }
    sponBase = new THREE.CanvasTexture(c);
    sponBase.wrapS = sponBase.wrapT = THREE.RepeatWrapping;
    sponBase.colorSpace = THREE.SRGBColorSpace;
    return sponBase;
}

/** Stående veggplanker i brunt treverk. */
export function plankeTekstur() {
    if (plankeBase) return plankeBase;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 6; i++) {
        const lys = 0.85 + frø(i + 40) * 0.25;
        g.fillStyle = `rgb(${Math.round(112 * lys)}, ${Math.round(72 * lys)}, ${Math.round(42 * lys)})`;
        g.fillRect(i * 21.33, 0, 21.33, 128);
        g.fillStyle = '#3a2414';
        g.fillRect(i * 21.33, 0, 2, 128);
    }
    plankeBase = new THREE.CanvasTexture(c);
    plankeBase.wrapS = plankeBase.wrapT = THREE.RepeatWrapping;
    plankeBase.colorSpace = THREE.SRGBColorSpace;
    return plankeBase;
}
