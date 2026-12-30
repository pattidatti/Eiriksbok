// Måler hva et bilde koster på akkurat denne maskinen, og hva hver del av verden koster. Brukes fra ?fart:
// trykk på panelet. Vanligvis venter skjermkortet på skjermen, så 60 bilder i sekundet ser likt ut enten
// maskinen har mye eller lite å gå på. Her ber vi om ett punkt av bildet etter hvert bilde. Da må skjermkortet
// bli helt ferdig før vi tar tida, og vi ser hva bildet egentlig kostet.

import type * as T from 'three';
import { bakkeprove } from './scene/land';

type Tegner = T.WebGLRenderer & {
    renderBufferDirect: (
        c: T.Camera,
        s: T.Scene,
        g: T.BufferGeometry,
        m: T.Material,
        o: T.Object3D,
        gruppe: unknown
    ) => void;
};
/** Navnet på stoffet til en ting. Skyggen av tingen tegnes med et annet stoff, så vi spør tingen selv. */
const stoffnavn = (o: T.Object3D) => {
    const m = (o as T.Mesh).material,
        en = Array.isArray(m) ? m[0] : m;
    return en ? en.customProgramCacheKey?.() || en.type : '';
};
/** Det vi prøver å ta bort, ett om gangen. */
const DELER: [navn: string, treff: RegExp][] = [
    ['uten gress', /gress|smaa/],
    ['uten trær og planter', /lov|bilde/],
    ['uten bakken', /bakke/],
    ['uten hus, ting og dyr', /vegg|fast|mobel|dyr/],
    ['uten vann', /vann|foss/],
];
const BILDER = 12;

/**
 * `tegn` tegner ett bilde. `skaler` ganger skarpheten og svarer med hvor mange piksler bildet da har.
 * `si` får teksten etter hvert som den blir til.
 */
export const maalFart = async (
    tegner: T.WebGLRenderer,
    tegn: () => void,
    skaler: (f: number) => number,
    si: (tekst: string) => void
) => {
    const g = tegner as Tegner,
        gl = tegner.getContext(),
        punkt = new Uint8Array(4),
        ekte = g.renderBufferDirect,
        linjer = ['Måling: millisekunder per bilde når skjermkortet må bli helt ferdig'],
        pust = () => new Promise((r) => setTimeout(r, 30));
    let skjul: RegExp | null = null,
        // Disse tegnes uten å spørre skyggekartet.
        utenSkygge: RegExp | null = null;
    g.renderBufferDirect = function (c, s, geo, m, o, gruppe) {
        if (skjul?.test(stoffnavn(o))) return;
        const far = o.receiveShadow;
        if (far && utenSkygge?.test(stoffnavn(o))) o.receiveShadow = false;
        ekte.call(this, c, s, geo, m, o, gruppe);
        o.receiveShadow = far;
    };
    const maal = () => {
        let alt = 0,
            js = 0;
        for (let i = -3; i < BILDER; i++) {
            const fra = performance.now();
            tegn();
            const midt = performance.now();
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punkt);
            // De første bildene etter en endring er ikke som de neste.
            if (i < 0) continue;
            js += midt - fra;
            alt += performance.now() - fra;
        }
        return [alt / BILDER, js / BILDER];
    };
    const rad = (navn: string, ms: number, mer = '') =>
        linjer.push(`${navn.padEnd(24)}${ms.toFixed(1).padStart(6)}${mer}`);
    try {
        si('Måler …');
        await pust();
        const piksler = skaler(1),
            [alt, js] = maal();
        rad(
            'alt',
            alt,
            `  (prosessoren ${js.toFixed(1)}, ${(piksler / 1e6).toFixed(2)} mill. piksler)`
        );
        si(linjer.join('\n'));
        await pust();
        const faerre = skaler(Math.SQRT1_2),
            [halv] = maal();
        skaler(1);
        rad('halvparten av pikslene', halv, `  (${(faerre / 1e6).toFixed(2)} mill.)`);
        for (const [navn, treff] of DELER) {
            si(linjer.join('\n'));
            await pust();
            skjul = treff;
            rad(navn, maal()[0]);
        }
        skjul = null;
        // Så bakken for seg: hva koster skyggene på den, og hva koster stråene og jorda i fargen?
        const proving: [navn: string, paa: () => void][] = [
            ['bakken uten skygger', () => (utenSkygge = /bakke/)],
            ['ingenting får skygger', () => (utenSkygge = /./)],
            ['bakken uten strå og jord', () => ((utenSkygge = null), (bakkeprove.value = 1))],
        ];
        for (const [navn, paa] of proving) {
            si(linjer.join('\n'));
            await pust();
            paa();
            rad(navn, maal()[0]);
        }
    } finally {
        skjul = utenSkygge = null;
        bakkeprove.value = 0;
        g.renderBufferDirect = ekte;
        skaler(1);
    }
    si(linjer.join('\n'));
};
