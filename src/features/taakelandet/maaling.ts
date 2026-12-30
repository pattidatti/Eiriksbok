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
    ['uten trær', /lov/],
    ['uten planter og busker', /bilde/],
    ['uten bakken', /bakke/],
    ['uten hus, ting og dyr', /vegg|fast|mobel|dyr/],
    ['uten vann', /vann|foss/],
];
/** Så mange bilder tar vi tida på hver gang, etter to som ikke teller. */
const BILDER = 6,
    /** Så mange ganger bytter vi fram og tilbake mellom vanlig bilde og bildet vi prøver. */
    RUNDER = 5;
const midten = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];

/**
 * `tegn` tegner ett bilde. `skaler` ganger skarpheten og svarer med hvor mange piksler bildet da har.
 * `si` får teksten etter hvert som den blir til.
 *
 * En telefon blir varm og sakker ned mens vi måler. Derfor sammenligner vi aldri to tall som er tatt
 * langt fra hverandre i tid. Hver ting vi prøver, måles flere ganger med et vanlig bilde rett før og rett
 * etter, og svaret er forskjellen mellom dem. Tallet i parentes er hvor mye rundene spriker: er det like
 * stort som forskjellen, sier raden ingenting.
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
        linjer = ['Måling: hva hver del koster, i millisekunder per bilde'],
        pust = () => new Promise((r) => setTimeout(r, 30));
    let skjul: RegExp | null = null,
        // Disse tegnes uten å spørre skyggekartet.
        utenSkygge: RegExp | null = null,
        // Disse tegnes som streker mellom hjørnene. Da regner skjermkortet ut alle hjørnene som før,
        // men fyller nesten ingen piksler. Det som spares, er det flatene koster.
        streker: RegExp | null = null;
    g.renderBufferDirect = function (c, s, geo, m, o, gruppe) {
        if (skjul?.test(stoffnavn(o))) return;
        const far = o.receiveShadow;
        if (far && utenSkygge?.test(stoffnavn(o))) o.receiveShadow = false;
        const strek = !!streker?.test(stoffnavn(o)) && 'wireframe' in m,
            stoff = m as T.MeshLambertMaterial;
        if (strek) stoff.wireframe = true;
        ekte.call(this, c, s, geo, m, o, gruppe);
        if (strek) stoff.wireframe = false;
        o.receiveShadow = far;
    };
    /** Tida for ett bilde, og hvor mye av den som er prosessoren. */
    const maal = () => {
        let alt = 0,
            js = 0;
        for (let i = -2; i < BILDER; i++) {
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
    const av = () => {
        skjul = utenSkygge = streker = null;
        bakkeprove.value = 0;
        skaler(1);
    };
    /** Hvor mye bildet sparer med `paa`, målt mot vanlige bilder rett før og rett etter. */
    const prov = async (navn: string, paa: () => void) => {
        const spart: number[] = [],
            spartJs: number[] = [];
        let [for_, forJs] = maal();
        for (let r = 0; r < RUNDER; r++) {
            paa();
            const [med, medJs] = maal();
            av();
            const [etter, etterJs] = maal();
            spart.push((for_ + etter) / 2 - med);
            spartJs.push((forJs + etterJs) / 2 - medJs);
            for_ = etter;
            forJs = etterJs;
            await pust();
        }
        const m = midten(spart),
            sprik = (Math.max(...spart) - Math.min(...spart)) / 2;
        // Det siste tallet er den delen av forskjellen som ligger i prosessoren.
        linjer.push(
            `${navn.padEnd(25)}${(m > 0 ? 'sparer' : 'koster') + Math.abs(m).toFixed(1).padStart(5)} (±${sprik.toFixed(1)}) pros.${midten(spartJs).toFixed(1).padStart(5)}`
        );
        si(linjer.join('\n') + '\nMåler …');
    };
    try {
        si('Måler …');
        await pust();
        const piksler = skaler(1);
        // Først noen bilder som ikke teller, så telefonen har kommet opp i fart.
        maal();
        maal();
        const [alt, js] = maal();
        linjer.push(
            `ett bilde: ${alt.toFixed(1)}, prosessoren ${js.toFixed(1)} av dem, ${(piksler / 1e6).toFixed(2)} mill. piksler`
        );
        await prov('halvparten av pikslene', () => void skaler(Math.SQRT1_2));
        for (const [navn, treff] of DELER) await prov(navn, () => (skjul = treff));
        // Så bakken for seg: hva koster skyggene på den, og hva koster stråene og jorda i fargen?
        // Bare hjørnene, ikke flatene: da ser vi om det er pikslene eller hjørnene som koster.
        await prov('bakken bare hjørner', () => (streker = /bakke/));
        await prov('trær bare hjørner', () => (streker = /lov/));
        await prov('gress bare hjørner', () => (streker = /gress|smaa/));
        await prov('bakken uten skygger', () => (utenSkygge = /bakke/));
        await prov('ingenting får skygger', () => (utenSkygge = /./));
        await prov('bakken uten strå og jord', () => (bakkeprove.value = 1));
        const [slutt] = maal();
        linjer.push(`ett bilde til slutt: ${slutt.toFixed(1)}`);
    } finally {
        av();
        g.renderBufferDirect = ekte;
    }
    si(linjer.join('\n'));
};
