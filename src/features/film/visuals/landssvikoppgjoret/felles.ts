import * as THREE from 'three';

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Fargene filmen bruker om de samme tingene i alle visualene. */
export const FARGE = {
    straff: '#b91c1c',
    lov: '#1d4ed8',
    lovlig: '#15803d',
    ns: '#475569',
    kvinne: '#9d174d',
    blek: '#cbd5e1',
    tekst: '#0f172a',
    undertekst: '#475569',
};

/** Frøet tilfeldighet, så folkemengden står likt hver gang. */
export function tilfeldig(frø: number) {
    let s = frø;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}
