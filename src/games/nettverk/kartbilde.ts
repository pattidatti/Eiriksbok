// Det store kartet og snøen, slik de males ferdig av scripts/nettverk-kartbilder.mjs. Spillet bruker bildene, så
// ingenting her sendes til elevene.
import { nyttLerret } from './flate';
import type { vinterfelt } from './ferdigkart';
import { HVAL, SJOORM } from './funn';
import { type Kartpynt, tilfeldig } from './hansaKart';
import verdenKart from './kart/verden.json';
import verdenNatur from './kart/verden-natur.json';

export { KARTSKRIFT, malHansakart, malSlitasje } from './hansaKart';

type C = CanvasRenderingContext2D;
const strek = (c: C, sti: Path2D, b: number, f: string) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke(sti);
};

/** Navnene og pynten på kartet. */
export const PYNT: Kartpynt = {
    natur: verdenNatur,
    byer: verdenKart.byer,
    navn: [
        ['ENGLAND', 175, 1130, 34, -1.2, 9],
        ['SKOTTLAND', 170, 700, 30, -1.0, 7],
        ['NORGE', 1020, 300, 40, -0.5, 14],
        ['SVERIGE', 1390, 560, 38, -1.1, 14],
        ['DANMARK', 1060, 930, 24, -1.45, 6],
        ['DET TYSK-ROMERSKE RIKET', 1262, 1392, 34, -0.03, 9],
        ['FRANKRIKE', 470, 1690, 36, -0.08, 14],
        ['KASTILIA', -80, 2090, 28, -0.3, 7],
        ['ARAGÓN', 130, 1985, 22, -0.1, 4],
        ['UNGARN', 1800, 1700, 34, 0.02, 12],
        ['BYSANTS', 2280, 2110, 30, 0.1, 9],
        ['EGYPT', 2880, 2790, 26, 0, 9],
        ['AFRIKA', 300, 2560, 44, -0.04, 22],
        ['Atlanterhavet', -170, 1700, 44, -0.9, 5, true],
        ['Middelhavet', 1560, 2520, 54, 0.05, 12, true],
        ['Svartehavet', 2790, 1860, 32, -0.1, 4, true],
        ['POLEN', 1690, 1250, 38, 0.02, 14],
        ['LITAUEN', 2060, 980, 38, -0.1, 14],
        ['FINLAND', 2030, 260, 36, -0.12, 14],
        ['RUSSLAND', 2500, 640, 38, 0.05, 14],
        ['Nordsjøen', 610, 800, 58, -0.4, 6, true],
        ['Østersjøen', 1790, 800, 34, -0.9, 4, true],
        ['Norskehavet', 640, 200, 44, -0.3, 5, true],
    ],
    skilt: { x: 2420, y: 1330, tittel: 'DEN ÅPNE VERDENEN', under: 'Hansaens hav og land' },
    kompass: { x: 520, y: 560 },
    sjoorm: SJOORM,
    hval: HVAL,
    sor: -500,
    luft: 1.45,
    sno: 560,
    varmt: [1760, 2400],
    linjer: [
        [1900, 100],
        [1620, 900],
    ],
};

/** Havet øst for denne streken fryser om vinteren. */
const IS_FRA = 1650;

/** Snø på land og, i nord, is på havet. `F` er feltet snøen dekker. */
export function malVinter(land: Path2D, F: ReturnType<typeof vinterfelt>): HTMLCanvasElement {
    const k = Math.min(0.7, 1900 / F.b);
    // Store kart har flere flak og fnugg
    const mer = (F.b * F.h) / (2200 * 1200);
    const l = nyttLerret();
    l.width = F.b * k;
    l.height = F.h * k;
    const c = l.getContext('2d')!;
    c.setTransform(k, 0, 0, k, -F.x * k, -F.y * k);
    c.lineJoin = 'round';
    const r = tilfeldig(12);
    // Bare havet i øst fryser
    c.save();
    c.beginPath();
    // Svartehavet og Middelhavet fryser ikke
    c.rect(IS_FRA, F.y, F.b, Math.min(F.h, 1500 - F.y));
    c.clip();
    for (const [b, a] of [
        [96, 0.16],
        [60, 0.22],
        [30, 0.4],
    ])
        strek(c, land, b, `rgba(238,247,250,${a})`);
    // Isflak
    for (let i = 0; i < 900 * mer; i++) {
        const x = IS_FRA + 14 + r() * (F.x + F.b - 100 - IS_FRA);
        const y = F.y + 50 + r() * (F.h - 100);
        const [a, d] = [(x - F.x) * k, (y - F.y) * k];
        if (c.isPointInPath(land, a, d)) continue;
        const s = 7 + r() * 17;
        const n = 5 + ((r() * 3) | 0);
        c.beginPath();
        for (let j = 0; j < n; j++) {
            const v = (j / n) * Math.PI * 2 + r() * 0.5;
            const q = s * (0.7 + r() * 0.4);
            c.lineTo(x + Math.cos(v) * q, y + Math.sin(v) * q * 0.62);
        }
        c.closePath();
        c.fillStyle = 'rgba(246,251,252,.82)';
        c.fill();
        c.strokeStyle = 'rgba(70,110,125,.5)';
        c.lineWidth = 1.2;
        c.stroke();
    }
    c.restore();
    // Isen begynner mykt i vest, ikke med en rett kant
    const mykt = c.createLinearGradient(IS_FRA, 0, IS_FRA + 90, 0);
    mykt.addColorStop(0, '#000');
    mykt.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = mykt;
    c.fillRect(IS_FRA - 2, F.y, 92, F.h);
    c.globalCompositeOperation = 'source-over';
    c.save();
    c.clip(land);
    c.fillStyle = 'rgba(250,252,253,.6)';
    c.fillRect(F.x, F.y, F.b, F.h);
    for (let i = 0; i < 1500 * mer; i++) {
        c.beginPath();
        const x = F.x + 50 + r() * (F.b - 100);
        c.ellipse(x, F.y + 50 + r() * (F.h - 100), 12 + r() * 34, 5 + r() * 12, 0, 0, 7);
        c.fillStyle = 'rgba(255,255,255,.13)';
        c.fill();
    }
    c.restore();
    // Snøen tar slutt et stykke nord for Middelhavet
    const mildt = c.createLinearGradient(0, F.y + F.h - 420, 0, F.y + F.h - 160);
    mildt.addColorStop(0, 'rgba(0,0,0,0)');
    mildt.addColorStop(1, '#000');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = mildt;
    c.fillRect(F.x, F.y + F.h - 420, F.b, 420);
    // På en telefon synes landet lenger ned enn snøen rekker, så den tynnes ut mot kanten
    const slutt = F.y + F.h;
    const ned = c.createLinearGradient(0, slutt - 120, 0, slutt);
    ned.addColorStop(0, 'rgba(0,0,0,0)');
    ned.addColorStop(1, '#000');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = ned;
    c.fillRect(F.x, slutt - 120, F.b, 130);
    return l;
}
