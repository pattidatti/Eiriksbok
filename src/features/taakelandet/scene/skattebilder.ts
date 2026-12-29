// Små bilder av alt i samlingen, til boka. Ett om gangen, i det samme lille rommet som selvbildet:
// da slipper maskinen å bygge en tegner til, og spillet hakker ikke mens boka fylles.

import type * as T from 'three';
import type { Skatteting, Spor } from '../regler/skatter';
import { G, bildet } from './selvbilde';

/** Hvilken vei tingen er vendt, og hvor mye bildet er lagt på skrå. */
const VRI: Record<Spor, [vri: number, skraa: number]> = {
    hatt: [0.5, 0],
    kappe: [0.4, 0],
    vinge: [0.35, 0],
    sekk: [0.45, 0],
    vaapen: [0.7, 0.75],
    folge: [0.45, 0],
    hilsen: [0.5, 0],
    bygg: [0.42, 0],
};
/** En ting i samlingen, midt i et kvadrat på `S` piksler. Har du den ikke, ser du bare skyggen av den. */
export const skattbilde = (
    tegner: T.WebGLRenderer,
    q: Skatteting,
    S: number,
    skygge: string | null
) => {
    const R = Math.round(S * 1.7),
        [vri, skraa] = VRI[q.spor],
        { c, rute } = bildet(tegner, R, R, ({ k, folk }) => {
            folk.stas.utstilt(q, 0, 0, 0, vri, G, 1.3);
            k.up.set(Math.sin(skraa), Math.cos(skraa), 0);
            // Vingene må sees ovenfra, ellers blir de bare en strek.
            if (q.spor === 'vinge') k.position.set(0, 3.5 * G, 2.6 * G);
            else k.position.set(0, 0.95 * G, 4.3 * G);
            k.lookAt(0, 0, 0);
            k.up.set(0, 1, 0);
        }),
        [x, y, b, h] = rute,
        m = (S * 0.94) / Math.max(b, h),
        ut = document.createElement('canvas');
    ut.width = ut.height = S;
    const g = ut.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, x, y, b, h, (S - b * m) / 2, (S - h * m) / 2, b * m, h * m);
    if (skygge) {
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = skygge;
        g.fillRect(0, 0, S, S);
    }
    return ut;
};
