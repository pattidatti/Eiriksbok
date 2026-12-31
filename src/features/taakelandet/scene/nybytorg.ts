// Torget og Bryggene i Lyktestad, ferdige: husene får farger, bindingsverk, vinduer og tak. Torget får en åpen
// markedshall. Båtene og bodene på kaia settes ut i nyby.ts.
// Veggene, dørene og det du kan støte borti, lages i nyby.ts. Her er bare det som er oppå.

import { ny, type Bygg } from './bygg';
import { PUSS, STEIN2, TAKENE, TRE2, dor, skiltarm, tak, vindu } from './hus';
import type { Bydel, Byhus } from '../regler/nyby';

const PUSSEN = [PUSS, '#f2dfc4', '#e9d3cb', '#dfe3cf'],
    TEGL = ['gul', 'rod', 'gul', 'plomme'] as const;
/** Bryggene har malte trehus og blå tak. */
const SJOHUS = ['#c8604a', '#d9a05a', '#e8e0cf', '#8fa8c0'],
    SKIFER = ['bla', 'gul', 'bla', 'rod'] as const;
/** Lyktehøyden har hvite hus og mørke tak. */
const HVITE = ['#f4f1ea', '#e9eef2', '#f7ead0', '#eeeae0'],
    MORKE = ['bla', 'plomme', 'bla', 'gronn'] as const;
const STIL: Record<Bydel, { vegg: readonly string[]; tak: readonly (keyof typeof TAKENE)[] }> = {
    torget: { vegg: PUSSEN, tak: TEGL },
    bryggene: { vegg: SJOHUS, tak: SKIFER },
    hoyden: { vegg: HVITE, tak: MORKE },
    smiene: {
        vegg: ['#d9b48a', '#c9bba8', '#e0a86a', '#cbb59a'],
        tak: ['rod', 'gul', 'rod', 'straa'],
    },
    krokene: {
        vegg: ['#c4aed0', '#d9c7ae', '#a996b8', '#e0b080'],
        tak: ['plomme', 'plomme', 'bla', 'rod'],
    },
    hagene: {
        vegg: ['#dfe6cf', PUSS, '#cddcc0', '#f2e6c4'],
        tak: ['gronn', 'straa', 'gronn', 'straa'],
    },
};
/** Samme hus får samme farger hver gang. */
const nr = (h: Byhus) => Math.abs(Math.round(h.x * 7 + h.z * 13)) % 4;
export const veggfarge = (h: Byhus) => STIL[h.bydel].vegg[nr(h)];

/** Alt utenpå et hus, i husets egne mål: fronten er mot +z, gulvet på 0. */
export const pynt = (h: Byhus, takhoyde: number): Bygg => {
    const b = ny(),
        { l, b: br } = h,
        hoy = h.h,
        front = br / 2,
        etasjer = Math.max(1, Math.floor(hoy / 2.9)),
        etg = hoy / etasjer;
    tak(b, {
        l: l + 0.8,
        b: br + 1.1,
        h: takhoyde,
        y: hoy,
        f: TAKENE[STIL[h.bydel].tak[nr(h)]],
    });
    // Stolper i hjørnene og bjelke i hver etasje.
    for (const x of [-1, 1])
        for (const z of [-1, 1]) b.boks(0.3, hoy, 0.3, TRE2, x * (l / 2), hoy / 2, z * (br / 2));
    for (let e = 1; e <= etasjer; e++) {
        const y = e * etg - 0.1;
        for (const s of [-1, 1]) {
            b.boks(l + 0.14, 0.2, 0.14, TRE2, 0, y, s * front);
            b.boks(0.14, 0.2, br + 0.14, TRE2, s * (l / 2), y, 0);
        }
    }
    // Vinduer: foran på begge sider av døra, og på gavlene.
    for (let e = 0; e < etasjer; e++) {
        const y = e * etg + 1.75,
            plass = l / 2 - 1.6;
        for (const s of [-1, 1]) {
            if (plass > 2) vindu(b, s * (l / 2 - 2), y, front + 0.04, 0, 1, 1.15, { kasse: e > 0 });
            vindu(b, s * (l / 2 + 0.04), y, 0, (s * Math.PI) / 2, 0.9, 1.05);
        }
        if (e > 0) vindu(b, 0, y, front + 0.04, 0, 1, 1.15);
    }
    if (h.aapen) {
        // Karmen rundt den åpne døra.
        for (const s of [-1, 1]) b.boks(0.22, 3.1, 0.16, TRE2, s * 1.36, 1.55, front + 0.02);
        b.boks(3, 0.24, 0.2, TRE2, 0, 3.12, front + 0.02);
    } else dor(b, 0, 0, front + 0.02, 0, 1.4, 2.3);
    b.boks(l + 0.34, 0.5, 0.12, STEIN2, 0, 0.1, -front - 0.02);
    if (h.navn === 'Vertshuset')
        skiltarm(b, 2.2, 4.4, front, '#f6d98a', (q, x, y, z) => {
            // Et krus med skum.
            q.boks(0.2, 0.42, 0.36, '#c98a3c', x, y, z).boks(
                0.2,
                0.14,
                0.42,
                '#fff1d0',
                x,
                y + 0.27,
                z
            );
        });
    if (h.navn === 'Banken')
        skiltarm(b, 2.2, 4.2, front, '#dfe7f2', (q, x, y, z) => {
            q.ror(0.28, 0.28, 0.2, 14, '#ffcf5a', x, y, z, 0, 0, Math.PI / 2);
        });
    return b;
};
