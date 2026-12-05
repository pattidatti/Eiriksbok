import * as THREE from 'three';

/** Felles hjelpere for bussfilmen: dempet glidning og vektorer. */

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Halvmåne som flat form, åpning mot høyre. Radius r. */
export function halvmaneForm(r: number) {
    const s = new THREE.Shape();
    s.absarc(0, 0, r, Math.PI * 0.28, Math.PI * 1.72, false);
    const hull = r * 0.8;
    // Innsida: en mindre bue forskjøvet mot høyre, tegnet tilbake.
    s.absarc(r * 0.36, 0, hull, Math.PI * 1.62, Math.PI * 0.38, true);
    return s;
}

/** En trekant med hull, så to av dem blir davidsstjernen. */
export function trekantForm(r: number, opp: boolean) {
    const s = new THREE.Shape();
    const p = (rr: number) =>
        [0, 1, 2].map((i) => {
            const a = ((opp ? 90 : -90) + i * 120) * (Math.PI / 180);
            return new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr);
        });
    const ytre = p(r);
    s.moveTo(ytre[0].x, ytre[0].y);
    s.lineTo(ytre[1].x, ytre[1].y);
    s.lineTo(ytre[2].x, ytre[2].y);
    s.closePath();
    const indre = p(r * 0.68);
    const h = new THREE.Path();
    h.moveTo(indre[0].x, indre[0].y);
    h.lineTo(indre[2].x, indre[2].y);
    h.lineTo(indre[1].x, indre[1].y);
    h.closePath();
    s.holes.push(h);
    return s;
}
