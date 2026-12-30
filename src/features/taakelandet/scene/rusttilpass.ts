// Rustningen er tegnet på en rundere kropp enn den elevene har. Her sys hver del om til Hogd, én gang, når
// formen lages. Da følger brynja livet og brystet, og skinnene er like lange som armene og beina.

import * as T from 'three';
import { bland, klem } from '../regler/tall';
import { omriss } from './roller';
import { STILER } from './stiler';
import { kanter, snittVed } from './stiler/felles';
import { KROPP } from './stiler/hogd';

/** Delene som må passe til kroppen: brynja, hjelmen, skinnene og sekken. */
export const TILPASSET = /^(brynje|hjelm|armskinne|leggskinne|sekk)\d$/;
/** Høydene klærne er tegnet etter, og de samme på Hogd: kanten nederst, midjen og halsen. */
const [BUNN, LIVET, HALS] = [-0.1, 0.232, 0.645],
    [NY_BUNN, NYTT_LIV, NY_HALS] = [-0.18, 0.14, 0.575],
    /** Så bratt må to flater møtes før det blir en skarp kant. */
    KNEKK = 0.62,
    /** Skinn har mykere kanter enn metall. */
    MYKT = 1.1,
    /** Undersiden av foten, målt fra kneet. */
    SAALE = -0.452;
/** Hvert punkt beholder vinkelen og avstanden fra kroppen, men følger den nye kroppen. */
const sy = (p: T.BufferAttribute | T.InterleavedBufferAttribute, tykk: number) => {
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i) / 0.8,
            a = Math.atan2(x, z),
            r = omriss(klem(y, -0.14, 0.645)),
            k = Math.hypot(x, z) / r,
            ut = Math.max(0, k - 1) * r * tykk,
            h =
                y < LIVET
                    ? NYTT_LIV + ((y - LIVET) / (LIVET - BUNN)) * (NYTT_LIV - NY_BUNN)
                    : bland(NYTT_LIV, NY_HALS, (y - LIVET) / (HALS - LIVET)),
            [, rx, rz] = snittVed(KROPP, klem(h, -0.2, NY_HALS - 0.045)),
            inn = klem(k, 0, 1);
        p.setXYZ(i, Math.sin(a) * (rx * inn + ut), h, Math.cos(a) * (rz * inn + ut));
    }
};
export const paaHogd = (k: string, g: T.BufferGeometry) => {
    const p = g.attributes.position;
    if (k.startsWith('brynje')) sy(p, 0.9);
    else if (k.startsWith('sekk')) sy(p, 0.88);
    else if (k.startsWith('hjelm')) g.scale(...STILER.hogd.hodemaal);
    else if (k.startsWith('arm')) g.scale(1.02, 1.27, 1.02);
    else if (/[45]$/.test(k)) {
        // De to dyreste settene dekker hele støvelen, helt ned på foten.
        g.scale(1.22, 1.6, 1.34);
        for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), SAALE));
    } else g.scale(1.1, 1.32, 1.16);
    return kanter(g, k === 'brynje1' || k === 'hjelm1' ? MYKT : KNEKK);
};
