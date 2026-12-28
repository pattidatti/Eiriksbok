// Snakkeboblen over folk i gatene og over skip eleven er med på. Tegnes i skjermens piksler, så teksten alltid kan leses.
import { SKRIFT } from './lerret';

type C = CanvasRenderingContext2D;
const BREDDE = 236;
const LINJE = 21;

function brekk(c: C, tekst: string) {
    const linjer: string[] = [];
    let l = '';
    for (const ord of tekst.split(' ')) {
        const ny = l ? `${l} ${ord}` : ord;
        if (l && c.measureText(ny).width > BREDDE) {
            linjer.push(l);
            l = ord;
        } else l = ny;
    }
    return [...linjer, l];
}

/** Så lenge en replikk må stå for at en rolig leser skal rekke den. */
export const lesetid = (tekst: string) => 2.6 + tekst.length * 0.065;

/**
 * Tegner boblen med spissen på (x, y). `vokst` går fra 0 til 1 mens den kommer fram, og `felt` er det den må
 * holde seg innenfor: venstre, topp og høyre.
 */
export function tegnBoble(
    c: C,
    tekst: string,
    x: number,
    y: number,
    vokst: number,
    felt: [number, number, number],
    dpr: number
) {
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.font = `600 16px ${SKRIFT}`;
    const linjer = brekk(c, tekst);
    const b = Math.max(...linjer.map((l) => c.measureText(l).width)) + 28;
    const h = linjer.length * LINJE + 18;
    const under = y - h - 16 < felt[1];
    const x0 = Math.max(felt[0], Math.min(felt[2] - b, x - b * 0.42));
    const y0 = under ? y + 60 : y - h - 14;
    const kant = under ? y0 : y0 + h;
    const hx = Math.max(x0 + 20, Math.min(x0 + b - 20, x));
    c.translate(hx, kant);
    c.scale(vokst, vokst);
    c.translate(-hx, -kant);
    c.globalAlpha = Math.min(1, vokst * 1.4);
    c.beginPath();
    c.roundRect(x0, y0, b, h, 14);
    const s = under ? -1 : 1;
    c.moveTo(hx - 9, kant - s);
    c.lineTo(hx + (x - hx) * 0.5, kant + s * 13);
    c.lineTo(hx + 9, kant - s);
    c.lineJoin = 'round';
    c.strokeStyle = '#38220f';
    c.lineWidth = 4.5;
    c.stroke();
    c.fillStyle = '#fffaf0';
    c.fill();
    c.fillStyle = '#2a1606';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    linjer.forEach((l, i) => c.fillText(l, x0 + 14, y0 + 10 + LINJE * (i + 0.5)));
    c.restore();
}
