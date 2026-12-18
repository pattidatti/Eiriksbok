/** Konstanter og hjelpefunksjoner som visualene i filmen om etikk på nett deler (guiden §3c punkt 54). */
import * as THREE from 'three';

export const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };
export const B = 1600;
export const H = 900;

/** Fargen til «du» og til mottakeren, fra hver sin ende av hjulet (guiden §2). */
export const DU = '#0d9488';
export const MOTTAKER = '#ea580c';

/** Bredden et kort trenger for en tekst (ca. 0,62 x skriftstørrelse per tegn i fet skrift). */
export function bredde(tekst: string, str: number, luft = 60) {
    return Math.round(tekst.length * str * 0.62 + luft);
}

/** Dempet glidning mot et mål, uavhengig av bildefrekvens. */
export function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
