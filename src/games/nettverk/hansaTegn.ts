// Skip og byer i Hansaen. Hver tegning lages én gang og gjenbrukes som et lite bilde.
import { nyttLerret } from './flate';
import { hus, KARTSKRIFT, SEPIA, taarn } from './hansaKart';
import { SORIKONER } from './verden/sorIkoner';

type C = CanvasRenderingContext2D;

const bilder = new Map<string, HTMLCanvasElement>();
/** Det siste bildet av hver tegning, og størrelsen det har. */
const nyligste = new Map<string, [HTMLCanvasElement, number]>();
/** Så mange millisekunder det er igjen til å lage tegninger i ny størrelse i dette skjermbildet. */
let tidIgjen = Infinity;
/** Det samme for tegninger som aldri er laget. De får litt tid også når kameraet er i fart. */
let tidNye = Infinity;
/** Ble noe tegnet med et gammelt, uskarpt bilde fordi tida var ute? */
let uskarpt = false;
export function nyttSkjermbilde(ms: number, nye = ms) {
    [tidIgjen, tidNye] = [ms, nye];
    uskarpt = false;
}
export const erUskarpt = () => uskarpt;
/** Alt tegnes på nytt neste gang det trengs. */
export function glemBilder() {
    bilder.clear();
    nyligste.clear();
}
/** Så mye større kan et gammelt bilde være og fortsatt brukes. */
const KRYMP = 1.8;
/** Tegner et ferdig bilde med (0, 0) midt i. `s` er halve bredden i kartenheter (`hoy` halve høyden), `px` piksler per enhet. */
export function bilde(c: C, navn: string, s: number, px: number, mal: (c: C) => void, hoy = s) {
    // Skalaen rundes opp i trinn, så zooming ikke lager nye bilder hele tiden
    px = 1.25 ** Math.ceil(Math.log(px) / Math.log(1.25) - 0.01);
    const k = `${navn}|${px.toFixed(3)}`;
    let b = bilder.get(k);
    // Er det mange nye på én gang, som midt i en zoom, brukes det nærmeste så lenge
    const annet = b ? undefined : nyligste.get(navn);
    // Et litt større bilde er like pent når det krympes, så det trengs ikke noe nytt når eleven zoomer ut
    const godt = !!annet && annet[1] > px && annet[1] < px * KRYMP;
    if (annet && (godt || tidIgjen <= 0)) {
        [b, px] = annet;
        uskarpt ||= !godt;
    }
    if (!b && !annet && tidNye <= 0) {
        // Den kommer i et av de neste bildene
        uskarpt = true;
        return;
    }
    const start = b ? 0 : performance.now();
    if (!b) {
        // Vinduet har endret størrelse: de gamle bildene kan gå
        if (bilder.size > 640) glemBilder();
        b = nyttLerret();
        b.width = Math.ceil(s * 2 * px);
        b.height = Math.ceil(hoy * 2 * px);
        const g = b.getContext('2d')!;
        g.setTransform(px, 0, 0, px, b.width / 2, b.height / 2);
        g.lineJoin = g.lineCap = 'round';
        // Det som tegnes inni et bilde som skal gjemmes, må være skarpt
        const [igjen, nye] = [tidIgjen, tidNye];
        tidIgjen = tidNye = Infinity;
        mal(g);
        [tidIgjen, tidNye] = [igjen, nye];
        bilder.set(k, b);
        nyligste.set(navn, [b, px]);
    }
    c.drawImage(b, -b.width / 2 / px, -b.height / 2 / px, b.width / px, b.height / px);
    if (start) {
        // Det meste av arbeidet gjøres først når bildet tas i bruk, så det må også telle
        const brukt = performance.now() - start;
        tidIgjen -= brukt;
        tidNye -= brukt;
    }
}

const strek = (c: C, b: number, f = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};

// --- Skip ----------------------------------------------------------------------------

export type Skipsslag = 'kogge' | 'rover' | 'vakt' | 'konge';

/** En kogge fra siden, med baugen mot høyre. Vannlinja ligger på y = 8. */
function malKogge(c: C, farge: string, slag: Skipsslag) {
    const rover = slag === 'rover';
    const treLys = rover ? '#6b5140' : '#c98f4e';
    const treMork = rover ? '#2c1d15' : '#6f4119';
    // Speiling og skygge i vannet
    const sk = c.createRadialGradient(2, 11, 2, 2, 11, 27);
    sk.addColorStop(0, 'rgba(10,34,40,.6)');
    sk.addColorStop(1, 'rgba(10,34,40,0)');
    c.save();
    c.scale(1, 0.42);
    c.translate(0, 17);
    c.fillStyle = sk;
    c.fillRect(-32, -20, 68, 60);
    c.restore();
    // Mast og stag
    c.beginPath();
    c.moveTo(-21, -7);
    c.lineTo(0, -37);
    c.lineTo(23, -7);
    strek(c, 0.7, 'rgba(56,34,15,.8)');
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -39);
    strek(c, 2.6);
    strek(c, 1.2, treLys);
    // Vimpel
    c.beginPath();
    c.moveTo(0, -39);
    c.quadraticCurveTo(6, -43, 11, -39);
    c.quadraticCurveTo(14, -37, 18, -40);
    c.quadraticCurveTo(13, -33, 8, -35);
    c.quadraticCurveTo(4, -36, 0, -34);
    c.closePath();
    c.fillStyle = slag === 'vakt' ? '#b3301e' : farge;
    c.fill();
    strek(c, 0.8);
    // Seil fylt av vind
    const seil = new Path2D('M-13,-32 Q1,-35 14,-32 Q22,-20 15,-7 Q2,-3 -12,-7 Q-5,-19 -13,-32 Z');
    c.fillStyle = rover ? '#2b2523' : '#fbf1d6';
    c.fill(seil);
    c.save();
    c.clip(seil);
    if (slag === 'vakt') {
        c.fillStyle = '#b3301e';
        c.fillRect(-20, -20, 50, 20);
    } else if (slag === 'konge') {
        // Dannebrog
        c.fillStyle = '#b3301e';
        c.fillRect(-20, -40, 50, 40);
        c.fillStyle = '#fbf1d6';
        c.fillRect(-1, -40, 5, 40);
        c.fillRect(-20, -22, 50, 5);
    } else {
        c.strokeStyle = farge;
        c.lineWidth = 6.2;
        for (const x of [-9, 2.5, 14]) {
            c.beginPath();
            c.moveTo(x - 2, -36);
            c.quadraticCurveTo(x + 8, -19, x - 1, -2);
            c.stroke();
        }
    }
    const vind = c.createLinearGradient(-14, 0, 20, 0);
    vind.addColorStop(0, 'rgba(60,30,10,.42)');
    vind.addColorStop(0.35, 'rgba(255,250,230,.12)');
    vind.addColorStop(0.62, 'rgba(255,250,230,.42)');
    vind.addColorStop(1, 'rgba(60,30,10,.3)');
    c.fillStyle = vind;
    c.fillRect(-16, -38, 42, 38);
    c.restore();
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.2;
    c.stroke(seil);
    c.beginPath();
    c.moveTo(-15, -32.5);
    c.quadraticCurveTo(0, -35.5, 16, -32.5);
    strek(c, 2.4);
    if (rover) {
        // Bein og hodeskalle
        c.strokeStyle = '#f3e6c6';
        c.lineWidth = 1.7;
        c.beginPath();
        c.moveTo(-3, -13);
        c.lineTo(10, -22);
        c.moveTo(-3, -22);
        c.lineTo(10, -13);
        c.stroke();
        c.beginPath();
        c.arc(3.5, -19, 4, 0, 7);
        c.rect(1.4, -17, 4.2, 4);
        c.fillStyle = '#f3e6c6';
        c.fill();
        c.fillStyle = '#2b2523';
        c.fillRect(1.4, -20, 1.6, 1.8);
        c.fillRect(4.2, -20, 1.6, 1.8);
    }
    // Skrog med bordganger
    const skrog = new Path2D(
        'M-23,-9 L-22,-3 L18,-3 Q23,-6 25,-11 Q26,3 15,9 L-13,9 Q-22,7 -23,-9 Z'
    );
    const tre = c.createLinearGradient(0, -9, 0, 9);
    tre.addColorStop(0, treLys);
    tre.addColorStop(1, treMork);
    c.fillStyle = tre;
    c.fill(skrog);
    c.save();
    c.clip(skrog);
    c.beginPath();
    for (const y of [0.4, 3.4, 6.2]) {
        c.moveTo(-24, y - 1);
        c.quadraticCurveTo(0, y + 1.6, 25, y - 3);
    }
    strek(c, 0.7, 'rgba(40,18,4,.75)');
    c.beginPath();
    c.moveTo(-24, -1.8);
    c.quadraticCurveTo(0, 0, 25, -4.6);
    strek(c, 1.7, farge);
    c.restore();
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.4;
    c.stroke(skrog);
    // Kasteller foran og bak, med tinder
    for (const [x, b] of [
        [-25, 11],
        [16, 9.5],
    ]) {
        c.beginPath();
        c.rect(x, -11.5, b, 4.4);
        for (let i = 0; i < 3; i++) c.rect(x + (i * (b - 2.4)) / 2, -14, 2.4, 2.8);
        c.fillStyle = treLys;
        c.fill();
        strek(c, 0.9);
    }
    // Skum langs vannlinja
    c.beginPath();
    c.moveTo(-26, 9);
    c.quadraticCurveTo(-18, 6.4, -12, 9);
    c.quadraticCurveTo(-5, 6.6, 2, 9);
    c.quadraticCurveTo(10, 6.2, 17, 8.4);
    c.quadraticCurveTo(23, 4, 28, 8);
    strek(c, 2.6, 'rgba(240,249,238,.95)');
    c.beginPath();
    c.moveTo(-24, 12);
    c.quadraticCurveTo(-14, 10, -6, 12);
    c.moveTo(3, 12);
    c.quadraticCurveTo(12, 9.8, 21, 11.6);
    strek(c, 1.2, 'rgba(240,249,238,.6)');
}

export function tegnSkip(c: C, farge: string, slag: Skipsslag, px: number) {
    bilde(c, `skip-${slag}-${farge}`, 46, px, (g) => malKogge(g, farge, slag));
}

/** Kjølvann bak skipet. Kalles med baugen dreid mot høyre. */
export function tegnKjolvann(c: C, ur: number, px: number) {
    const n = Math.round(Math.sin(ur * 3) * 2) / 2;
    bilde(
        c,
        `kjolvann-${n}`,
        48,
        px,
        (g) => {
            g.beginPath();
            for (const s of [-1, 1]) {
                g.moveTo(-10, s * 3);
                g.quadraticCurveTo(-30, s * (5 + n), -46, s * 11);
            }
            strek(g, 1.7, 'rgba(238,248,236,.6)');
        },
        14
    );
}

// --- Byer ----------------------------------------------------------------------------

const STEIN = '#9a8f78';
const TEGL = '#a8412a';
const SKIFER = '#4b6470';
const IRR = '#5f9183';

/** Silhuetten av byen bak vareskiltet. Hver by har sitt eget kjennetegn. */
const BYER: Record<string, (c: C) => void> = {
    // Rekka av gavler på Bryggen, under fjellet
    bergen: (c) => {
        ['#a8412a', '#c98a2c', '#8c3a22', '#d8c08a', '#a8412a', '#b5702c'].forEach((t, i) =>
            hus(c, -35 + i * 11.4, 13 - (i % 2), 10, 17 + (i % 3) * 2, t, 2)
        );
    },
    // Kirken med de to spirene
    lubeck: (c) => {
        hus(c, -35, 13, 10, 13, TEGL);
        hus(c, 21, 13, 9, 12, TEGL, 5);
        hus(c, -17, 9, 14, 21, IRR, 19);
        taarn(c, -20, 11, 9, 28, 21, IRR);
        taarn(c, 9, 11, 9, 28, 21, IRR);
    },
    // Klokketårnet over markedsplassen
    brugge: (c) => {
        for (const x of [-35, -24, 14, 25]) hus(c, x, 13, 9.5, 14, x % 2 ? TEGL : '#b5702c', 2);
        hus(c, -14, 11, 12, 17, SKIFER, 15);
        taarn(c, -8, 11, 16, 31, 0.1, SKIFER);
        taarn(c, -5, -20, 10, 12, 12, SKIFER);
    },
    // Tower: firkantet borg med fire tårn
    london: (c) => {
        hus(c, -36, 13, 9, 11, TEGL, 5);
        hus(c, 25, 13, 8, 11, TEGL, 3);
        c.beginPath();
        c.rect(-19, -24, 38, 36);
        for (let i = 0; i < 6; i++) c.rect(-17 + i * 6.2, -27.5, 3.4, 4);
        c.fillStyle = '#ead7aa';
        c.fill();
        strek(c, 1.1);
        for (const x of [-23, 15]) taarn(c, x, 13, 9, 41, 10, SKIFER);
    },
    // Kirken og havna
    danzig: (c) => {
        for (const x of [-35, -24, 24]) hus(c, x, 13, 10, 13, TEGL, 2);
        hus(c, -9, 11, 14, 22, TEGL, 18);
        taarn(c, -15, 12, 13, 37, 9, TEGL);
        taarn(c, 21, 12, 4, 25, 12, IRR);
    },
    // Sildemarkedet: telt og boder ved borgen
    skanor: (c) => {
        taarn(c, -7, 6, 14, 30, 11, TEGL);
        for (const [x, f] of [
            [-34, '#b3301e'],
            [-20, '#2f5a68'],
            [9, '#c98a2c'],
            [22, '#b3301e'],
        ] as const) {
            c.beginPath();
            c.moveTo(x, 13);
            c.lineTo(x + 1.5, 0);
            c.lineTo(x + 7, -11);
            c.lineTo(x + 12.5, 0);
            c.lineTo(x + 14, 13);
            c.closePath();
            c.fillStyle = '#fbf1d6';
            c.fill();
            c.save();
            c.clip();
            c.fillStyle = f;
            c.fillRect(x + 4.6, -14, 4.8, 30);
            c.fillStyle = 'rgba(56,30,10,.25)';
            c.fillRect(x + 7, -14, 9, 30);
            c.restore();
            strek(c, 1);
        }
    },
    // Kirken med den runde åpne gavlen, og lagerhus ved vannet
    stralsund: (c) => {
        for (const [x, f] of [
            [-36, TEGL],
            [-25, '#c98a2c'],
            [24, TEGL],
        ] as const)
            hus(c, x, 13, 9.5, 13, f, 2);
        hus(c, -13, 10, 15, 19, IRR, 17);
        taarn(c, 9, 12, 11, 33, 12, IRR);
        for (const x of [-10, -5.5, -1]) {
            c.beginPath();
            c.arc(x, -6, 1.8, 0, 7);
            c.fillStyle = '#4a2414';
            c.fill();
        }
    },
    // Porten med de to spisse tårnene
    kampen: (c) => {
        for (const x of [-37, 26]) hus(c, x, 13, 10, 12, TEGL, 2);
        hus(c, -23, 12, 11, 14, '#b5702c', 4);
        c.beginPath();
        c.rect(-4, -11, 20, 24);
        c.fillStyle = '#e3c79a';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.moveTo(1, 13);
        c.lineTo(1, 3);
        c.arc(6, 3, 5, Math.PI, 0);
        c.lineTo(11, 13);
        c.fillStyle = '#3a1d0c';
        c.fill();
        taarn(c, -10, 13, 9, 27, 19, SKIFER);
        taarn(c, 14, 13, 9, 27, 19, SKIFER);
    },
    // Bymur med runde tårn
    reval: (c) => {
        taarn(c, -4, 6, 8, 34, 17, IRR);
        hus(c, -14, 6, 9, 16, TEGL, 4);
        hus(c, 6, 6, 9, 14, TEGL, 4);
        c.beginPath();
        c.rect(-31, -5, 62, 18);
        for (let i = 0; i < 10; i++) c.rect(-30 + i * 6.3, -8, 3.3, 3.6);
        c.fillStyle = '#dcc592';
        c.fill();
        strek(c, 1);
        for (const x of [-36, -18, 8, 26]) taarn(c, x, 13, 10, 21, 12, TEGL);
    },
    // Hvite kirker med løkkupler
    novgorod: (c) => {
        const kuppel = (x: number, y: number, b: number, h: number, f: string) => {
            taarn(c, x - b / 2, y, b, h, 0.1, f);
            const t = y - h;
            c.beginPath();
            c.moveTo(x - b * 0.42, t);
            c.bezierCurveTo(x - b * 1.05, t - b * 0.7, x - b * 0.3, t - b, x, t - b * 1.5);
            c.bezierCurveTo(x + b * 0.3, t - b, x + b * 1.05, t - b * 0.7, x + b * 0.42, t);
            c.closePath();
            const g = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0);
            g.addColorStop(0, '#fff0b8');
            g.addColorStop(0.45, f);
            g.addColorStop(1, '#5b3c14');
            c.fillStyle = g;
            c.fill();
            strek(c, 0.9);
        };
        hus(c, -37, 13, 9, 10, '#8c6b35', 4);
        hus(c, 25, 13, 8, 10, '#8c6b35', 3);
        c.beginPath();
        c.rect(-20, -13, 40, 26);
        c.fillStyle = '#fbf1d6';
        c.fill();
        strek(c, 1);
        kuppel(-14, -11, 8, 9, '#7d99a0');
        kuppel(14, -11, 8, 9, '#7d99a0');
        kuppel(0, -11, 11, 14, '#dba534');
    },
    // Kirken og de lange kokehusene der saltet lages
    luneburg: (c) => {
        hus(c, -38, 13, 9, 11, '#8c6b35', 14);
        hus(c, 12, 13, 9, 11, '#8c6b35', 16);
        hus(c, -9, 9, 13, 19, TEGL, 14);
        taarn(c, -15, 11, 9, 32, 18, IRR);
    },
    // Ringmuren med tårn på rekke
    visby: (c) => {
        taarn(c, -39, 13, 9, 25, 0.1, STEIN);
        taarn(c, 29, 13, 9, 25, 0.1, STEIN);
        hus(c, 5, 8, 11, 15, TEGL, 10);
        taarn(c, -15, 10, 11, 30, 13, IRR);
        c.beginPath();
        c.rect(-31, 1, 61, 12);
        c.fillStyle = '#d8c9a4';
        c.fill();
        strek(c, 1.1);
        c.beginPath();
        for (let x = -27; x < 28; x += 8) c.rect(x, -3, 4, 4);
        c.fill();
        strek(c, 0.8);
    },
    // Borgen Tre kronor og husene på holmen
    stockholm: (c) => {
        hus(c, -39, 13, 10, 10, TEGL, 6);
        hus(c, 23, 13, 10, 11, TEGL, 6);
        hus(c, -21, 11, 13, 15, TEGL, 24);
        taarn(c, -5, 11, 12, 37, 11, IRR);
    },
    // Lagerhus der vognene lastes
    hamburg: (c) => {
        hus(c, -34, 13, 12, 14, '#8c6b35', 8);
        hus(c, 14, 13, 12, 14, '#8c6b35', 6);
        hus(c, -10, 10, 12, 18, TEGL, 12);
        taarn(c, -14, 11, 8, 30, 17, IRR);
    },
    // Petrikirken med det høye spiret av tre
    riga: (c) => {
        for (const x of [-36, -25]) hus(c, x, 13, 10, 12, x < -30 ? '#8c6b35' : TEGL, 3);
        hus(c, 24, 13, 9, 11, '#8c6b35', 5);
        hus(c, 2, 10, 13, 17, TEGL, 12);
        taarn(c, -9, 12, 12, 27, 30, IRR);
        taarn(c, -6, -15, 6, 9, 16, IRR);
    },
    // Akershus på berget ved fjorden
    oslo: (c) => {
        c.beginPath();
        c.moveTo(-38, 14);
        c.lineTo(-33, 3);
        c.lineTo(-20, -1);
        c.lineTo(22, -2);
        c.lineTo(33, 4);
        c.lineTo(39, 14);
        c.closePath();
        c.fillStyle = '#8f887c';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.moveTo(-30, 13);
        c.lineTo(-24, 4);
        c.moveTo(-8, 13);
        c.lineTo(-4, 3);
        c.moveTo(16, 13);
        c.lineTo(20, 3);
        strek(c, 0.8, 'rgba(56,34,15,.5)');
        hus(c, -27, 2, 11, 11, STEIN, 13);
        hus(c, 8, 2, 11, 10, STEIN, 8);
        c.beginPath();
        c.rect(-8, -28, 16, 31);
        for (let i = 0; i < 3; i++) c.rect(-8 + i * 6, -31.5, 4, 4);
        c.fillStyle = '#d9cba8';
        c.fill();
        strek(c, 1.1);
        c.fillStyle = 'rgba(56,34,15,.22)';
        c.fillRect(2, -27, 6, 29);
        c.fillStyle = '#4a2414';
        for (const y of [-21, -10]) c.fillRect(-2, y, 2.6, 5);
    },
    // Nidarosdomen: lang kirke av grå stein med tårn i midten
    trondheim: (c) => {
        hus(c, -39, 13, 9, 10, '#8c6b35', 3);
        hus(c, 28, 13, 8, 10, TEGL, 3);
        hus(c, -14, 11, 12, 18, IRR, 27);
        taarn(c, -23, 12, 9, 28, 13, IRR);
        taarn(c, -9, 12, 9, 28, 13, IRR);
        taarn(c, 9, -9, 11, 12, 24, IRR);
        c.beginPath();
        c.arc(-9.5, 0, 3, 0, 7);
        c.fillStyle = '#d8a531';
        c.fill();
        strek(c, 0.9);
    },
    // Borgen til biskop Absalon, med rund mur og vann rundt
    kobenhavn: (c) => {
        c.beginPath();
        c.ellipse(0, 11, 39, 6, 0, 0, 7);
        c.fillStyle = '#7fb0b4';
        c.fill();
        strek(c, 0.9);
        hus(c, -20, 4, 10, 13, TEGL, 8);
        hus(c, 7, 4, 9, 12, TEGL, 7);
        taarn(c, -5, 5, 12, 33, 12, SKIFER);
        c.beginPath();
        c.rect(-29, -4, 58, 14);
        for (let i = 0; i < 9; i++) c.rect(-29 + i * 6.8, -7.4, 3.6, 4);
        c.fillStyle = '#d2937a';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.moveTo(-4, 10);
        c.lineTo(-4, 4);
        c.arc(0, 4, 4, Math.PI, 0);
        c.lineTo(4, 10);
        c.fillStyle = '#3a1d0c';
        c.fill();
    },
    // Botolfkirken og de lave husene med stråtak
    boston: (c) => {
        for (const x of [-37, 24]) hus(c, x, 13, 9, 9, '#b08a48', 6);
        hus(c, -21, 13, 9, 9, '#b08a48', 4);
        hus(c, 0, 10, 12, 16, SKIFER, 12);
        taarn(c, -10, 12, 13, 39, 0.1, STEIN);
        c.beginPath();
        for (const x of [-10, -5, 0]) c.rect(x, -31, 3, 4);
        c.rect(-11, -28, 15, 3);
        c.fillStyle = '#e9d3a3';
        c.fill();
        strek(c, 0.9);
    },
    // Domkirken med koret ferdig, og krana som sto på tårnet i hundrevis av år
    koln: (c) => {
        for (const x of [-38, -28]) hus(c, x, 13, 9, 13, x < -30 ? TEGL : SKIFER, 2);
        hus(c, 28, 13, 8, 12, TEGL, 3);
        c.beginPath();
        c.rect(3, -14, 24, 26);
        c.fillStyle = '#d8c9a4';
        c.fill();
        strek(c, 1);
        c.beginPath();
        c.moveTo(1, -14);
        c.lineTo(7, -30);
        c.lineTo(23, -30);
        c.lineTo(29, -14);
        c.closePath();
        c.fillStyle = SKIFER;
        c.fill();
        strek(c, 1);
        c.fillStyle = '#3e6f8c';
        for (const x of [6, 13, 20]) {
            c.beginPath();
            c.moveTo(x, 8);
            c.lineTo(x, -6);
            c.lineTo(x + 2, -10);
            c.lineTo(x + 4, -6);
            c.lineTo(x + 4, 8);
            c.closePath();
            c.fill();
            strek(c, 0.7);
        }
        taarn(c, 13, -29, 4, 3, 12, SKIFER);
        taarn(c, -16, 12, 14, 30, 0.1, STEIN);
        c.beginPath();
        c.moveTo(-10, -18);
        c.lineTo(-10, -33);
        c.lineTo(-25, -38);
        c.moveTo(-10, -26);
        c.lineTo(-19, -36);
        strek(c, 2.2, '#6b431c');
        c.beginPath();
        c.moveTo(-25, -38);
        c.lineTo(-25, -26);
        strek(c, 0.8);
    },
};

export function tegnBybilde(c: C, id: string, px: number) {
    bilde(c, `by-${id}`, 66, px, (g) => {
        g.translate(0, -4);
        g.scale(1.18, 1.18);
        (BYER[id] ?? SORIKONER[id])?.(g);
        medKant(g, px);
    });
}

/** Lys kant og en mørk strek rundt hele tegningen, så den løfter seg fra kartet. */
export function medKant(g: C, px: number) {
    const { width: w, height: h } = g.canvas;
    const kopi = nyttLerret();
    kopi.width = w;
    kopi.height = h;
    const k = kopi.getContext('2d')!;
    k.drawImage(g.canvas, 0, 0);
    const form = (farge: string) => {
        const l = nyttLerret();
        l.width = w;
        l.height = h;
        const f = l.getContext('2d')!;
        f.drawImage(kopi, 0, 0);
        f.globalCompositeOperation = 'source-in';
        f.fillStyle = farge;
        f.fillRect(0, 0, w, h);
        return l;
    };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    for (const [farge, r] of [
        ['#2a1606', 4.4],
        ['#fffaf0', 3.2],
    ] as const) {
        const l = form(farge);
        for (let i = 0; i < 20; i++) {
            const a = (i * Math.PI) / 10;
            g.drawImage(l, Math.cos(a) * r * px, Math.sin(a) * r * px);
        }
    }
    g.drawImage(kopi, 0, 0);
}

/** Rundt skilt i voks og gull der varen ligger. Firkantet når byen har kontor. */
export function tegnSkilt(c: C, kontor: boolean, krise: boolean, px: number) {
    bilde(c, `skilt-${kontor}-${krise}`, 34, px, (g) => {
        const form = (r: number) => {
            g.beginPath();
            if (kontor) g.roundRect(-r, -r, r * 2, r * 2, r * 0.32);
            else g.arc(0, 0, r, 0, 7);
        };
        g.save();
        g.shadowColor = 'rgba(30,14,2,.7)';
        g.shadowBlur = 8 * px;
        g.shadowOffsetY = 3 * px;
        form(23.5);
        g.fillStyle = SEPIA;
        g.fill();
        g.restore();
        const kant = g.createLinearGradient(-18, -18, 18, 18);
        if (krise) {
            kant.addColorStop(0, '#ff8a70');
            kant.addColorStop(1, '#9c1c12');
        } else {
            kant.addColorStop(0, '#ffe9a8');
            kant.addColorStop(0.5, '#cf9a3a');
            kant.addColorStop(1, '#7d4f14');
        }
        form(21.5);
        g.fillStyle = kant;
        g.fill();
        form(17.6);
        const flate = g.createRadialGradient(-5, -7, 2, 0, 0, 20);
        flate.addColorStop(0, '#ffffff');
        flate.addColorStop(1, '#fff6df');
        g.fillStyle = flate;
        g.fill();
        strek(g, 1.8, '#2a1606');
    });
}

/** Hvit snakkeboble til varene byen mangler. `hale` peker ned mot byen. */
export function tegnLapp(c: C, bredde: number, ute: boolean, hale: boolean, px: number) {
    bilde(c, `lapp-${bredde}-${ute}-${hale}`, 40, px, (g) => {
        const b = bredde / 2;
        g.beginPath();
        g.roundRect(-b, -16.5, bredde, 33, 9);
        if (hale) {
            g.moveTo(-6, 15.5);
            g.lineTo(0, 24);
            g.lineTo(6, 15.5);
        }
        g.save();
        g.shadowColor = 'rgba(20,8,0,.65)';
        g.shadowBlur = 6 * px;
        g.shadowOffsetY = 2.5 * px;
        g.strokeStyle = ute ? '#c81e1e' : '#2a1606';
        g.lineWidth = ute ? 7 : 5;
        g.stroke();
        g.restore();
        g.fillStyle = ute ? '#ffe1d8' : '#ffffff';
        g.fill();
        if (ute) {
            g.beginPath();
            g.roundRect(-b + 1.8, -14.7, bredde - 3.6, 29.4, 7);
            g.setLineDash([4, 3.4]);
            strek(g, 1.6, '#c81e1e');
        }
    });
}

/** Skygger av skyer som driver over kartet. Ett bilde, tegnet tre ganger. */
export function tegnSkyer(c: C, ur: number) {
    for (const [x, y, s, fart] of [
        [100, 120, 1.25, 9],
        [900, 420, 1, 7],
        [1500, 60, 1.5, 8],
    ]) {
        c.save();
        c.translate(((x + ur * fart + 500) % 2700) - 500, y);
        c.scale(s, s);
        bilde(c, 'sky', 230, 0.35, (g) => {
            for (const [a, b, r] of [
                [-90, 10, 95],
                [0, -20, 125],
                [95, 15, 100],
                [20, 50, 95],
            ]) {
                const k = g.createRadialGradient(a, b, 0, a, b, r);
                k.addColorStop(0, 'rgba(12,30,36,.1)');
                k.addColorStop(1, 'rgba(12,30,36,0)');
                g.fillStyle = k;
                g.fillRect(-230, -230, 460, 460);
            }
        });
        c.restore();
    }
}

export const byskrift = (str: number) => `${str}px ${KARTSKRIFT}`;
