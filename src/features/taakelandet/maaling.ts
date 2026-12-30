// Måler hva et bilde koster på akkurat denne maskinen, og hva hver del av verden koster. Brukes fra ?fart:
// trykk på panelet. Vanligvis venter skjermkortet på skjermen, så 60 bilder i sekundet ser likt ut enten
// maskinen har mye eller lite å gå på. Her ber vi om ett punkt av bildet etter hvert bilde. Da må skjermkortet
// bli helt ferdig før vi tar tida, og vi ser hva bildet egentlig kostet.

import type * as T from 'three';
import { bakkeprover } from './scene/land';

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
    ['uten bakken', /bakke/],
    ['uten hus, ting og dyr', /vegg|fast|mobel|dyr/],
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
    si: (tekst: string) => void,
    /** Ting i selve bildet som kan slås av og på: navn, av og på. */
    brytere: [navn: string, av: () => void, paa: () => void][] = [],
    /** Ett steg i spillet, og den som tegner selve bildet. Da kan vi dele opp tida til prosessoren. */
    deler?: { steg: () => void; grafikk: { tegn: (dt: number) => void } }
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
        // Bakken tegnes med dette stoffet i stedet for sitt eget.
        bytt: T.Material | null = null;
    g.renderBufferDirect = function (c, s, geo, m, o, gruppe) {
        if (skjul?.test(stoffnavn(o))) return;
        const far = o.receiveShadow;
        if (far && utenSkygge?.test(stoffnavn(o))) o.receiveShadow = false;
        // Skyggen av bakken tegnes med et annet stoff, og den lar vi være.
        const egne = (o as T.Mesh).material,
            annet =
                bytt &&
                (Array.isArray(egne) ? egne.includes(m) : m === egne) &&
                /bakke/.test(stoffnavn(o));
        ekte.call(this, c, s, geo, annet ? bytt! : m, o, gruppe);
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
        skjul = utenSkygge = bytt = null;
        for (const [, , paa] of brytere) paa();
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
            `${navn.padEnd(32)}${(m > 0 ? 'sparer' : 'koster') + Math.abs(m).toFixed(1).padStart(5)} (±${sprik.toFixed(1)}) pros.${midten(spartJs).toFixed(1).padStart(5)}`
        );
        si(linjer.join('\n') + '\nMåler …');
    };
    const prover = bakkeprover();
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
        if (deler) {
            // Hva bruker prosessoren tida på? Først spillet selv, så det som gjøres klart før bildet
            // tegnes (dyr, folk, gress, ny bakke), og til slutt alle beskjedene til skjermkortet.
            const N = 30,
                { grafikk } = deler,
                ekteTegn = grafikk.tegn,
                info = tegner.info;
            let iBildet = 0,
                fra = performance.now();
            for (let i = 0; i < N; i++) deler.steg();
            const spill = (performance.now() - fra) / N;
            grafikk.tegn = (dt) => {
                const t = performance.now();
                ekteTegn.call(grafikk, dt);
                iBildet += performance.now() - t;
            };
            info.autoReset = false;
            info.reset();
            fra = performance.now();
            for (let i = 0; i < N; i++) {
                tegn();
                gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punkt);
            }
            const kall = info.render.calls / N,
                trekanter = info.render.triangles / N;
            info.autoReset = true;
            grafikk.tegn = ekteTegn;
            let klart = -iBildet;
            fra = performance.now();
            for (let i = 0; i < N; i++) tegn();
            klart = (klart + performance.now() - fra) / N;
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, punkt);
            linjer.push(
                `prosessoren: spillet ${spill.toFixed(1)}, gjøre klart ${Math.max(0, klart).toFixed(1)}, tegne ${(iBildet / N).toFixed(1)}`,
                `${Math.round(kall)} ting tegnes, ${Math.round(trekanter / 1000)} tusen trekanter`
            );
            si(linjer.join('\n') + '\nMåler …');
            await pust();
        }
        await prov('halvparten av pikslene', () => void skaler(Math.SQRT1_2));
        for (const [navn, treff] of DELER) await prov(navn, () => (skjul = treff));
        // Så bakken for seg: hva koster skyggene på den, og hva koster stråene og jorda i fargen?
        for (const [navn, stoff] of prover) await prov(navn, () => (bytt = stoff));
        await prov('bakken uten skygger', () => (utenSkygge = /bakke/));
        await prov('ingenting får skygger', () => (utenSkygge = /./));
        // Til slutt det som gjøres med hele bildet, uansett hva som er i det.
        for (const [navn, slaaAv] of brytere) await prov(navn, slaaAv);
        const [slutt] = maal();
        linjer.push(`ett bilde til slutt: ${slutt.toFixed(1)}`);
    } finally {
        av();
        g.renderBufferDirect = ekte;
        for (const [, stoff] of prover) stoff.dispose();
    }
    si(linjer.join('\n'));
};
