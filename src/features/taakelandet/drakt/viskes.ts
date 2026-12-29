// Et bilde som viskes ut fra høyre når livet går ned, og kommer tilbake når det går opp.
// Tegner bare mens noe rører på seg.

import { lerret, skarphet, terning, type G } from './lerret';

const rolig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export class Viskes {
    private vist = -1;
    private maal = 1;
    private ramme = 0;
    private sist = 0;
    private g: G;
    private el: HTMLCanvasElement;
    private hel: HTMLCanvasElement;
    private rest: HTMLCanvasElement;
    private mellom: HTMLCanvasElement;
    private uro: number[];
    private pensel: boolean;
    private fra: number;
    constructor(
        el: HTMLCanvasElement,
        hel: HTMLCanvasElement,
        /** Det som står igjen under. */
        rest: HTMLCanvasElement,
        /** Tørr pensel med rufsete ende, i stedet for tåke. */
        pensel: boolean,
        /** Så mye av bredden (0–1) står helt til livet er slutt. */
        fra = 0
    ) {
        this.el = el;
        this.hel = hel;
        this.rest = rest;
        this.pensel = pensel;
        this.fra = fra;
        el.width = hel.width;
        el.height = hel.height;
        this.g = el.getContext('2d')!;
        this.mellom = lerret(hel.width, hel.height, () => {}, 1);
        const r = terning(hel.width + 5);
        this.uro = Array.from({ length: 40 }, () => r() - 0.5);
    }
    sett(andel: number) {
        andel = Math.max(0, Math.min(1, andel));
        if (this.vist < 0 || rolig()) {
            this.vist = this.maal = andel;
            return this.tegn();
        }
        if (andel === this.maal) return;
        this.maal = andel;
        if (this.ramme) return;
        this.sist = 0;
        this.ramme = requestAnimationFrame(this.steg);
    }
    private steg = (naa: number) => {
        const dt = Math.min(0.05, this.sist ? (naa - this.sist) / 1000 : 0.016);
        this.sist = naa;
        const d = this.maal - this.vist;
        this.vist += d * (1 - Math.exp(-dt * (d < 0 ? 8 : 4)));
        const ferdig = Math.abs(d) < 0.002;
        if (ferdig) this.vist = this.maal;
        this.tegn();
        this.ramme = ferdig ? 0 : requestAnimationFrame(this.steg);
    };
    private tegn() {
        const { g, el, hel, uro, vist } = this,
            b = el.width,
            h = el.height,
            s = skarphet();
        g.clearRect(0, 0, b, h);
        g.drawImage(this.rest, 0, 0, b, h);
        if (vist >= 0.999) return void g.drawImage(hel, 0, 0);
        if (vist <= 0) return;
        // En stubb står igjen så lenge det er liv: tomt skal bety slutt.
        const levende = this.maal > 0,
            x = Math.max(levende ? 12 * s : 0, b * (this.fra + (1 - this.fra) * vist));
        if (this.pensel) {
            // Hver bust i penselen slipper på sitt sted.
            const n = Math.max(6, Math.round(h / s / 1.4)),
                rad = h / n;
            for (let i = 0; i < n; i++) {
                const e = Math.min(b, x + (uro[i % 40] + uro[(i >> 1) % 40]) * 9 * s);
                if (e > 1) g.drawImage(hel, 0, i * rad, e, rad, 0, i * rad, e, rad);
            }
            return;
        }
        const m = this.mellom.getContext('2d')!;
        m.globalCompositeOperation = 'copy';
        m.drawImage(hel, 0, 0);
        m.globalCompositeOperation = 'destination-out';
        const bredde = 22 * s,
            q = m.createLinearGradient(x - bredde, 0, x + 6 * s, 0);
        q.addColorStop(0, 'rgba(0,0,0,0)');
        q.addColorStop(1, 'rgba(0,0,0,1)');
        m.fillStyle = q;
        m.fillRect(x - bredde, 0, b, h);
        for (let i = 0; i < 9; i++) {
            const px = x - (0.5 + uro[i]) * bredde,
                py = (0.5 + uro[i + 10]) * h,
                R = (0.7 + uro[i + 20]) * 13 * s,
                k = m.createRadialGradient(px, py, 0, px, py, R);
            k.addColorStop(0, 'rgba(0,0,0,0.75)');
            k.addColorStop(1, 'rgba(0,0,0,0)');
            m.fillStyle = k;
            m.fillRect(px - R, py - R, R * 2, R * 2);
        }
        g.globalAlpha = levende ? 1 : Math.min(1, vist * 12);
        g.drawImage(this.mellom, 0, 0);
        g.globalAlpha = 1;
    }
    slutt() {
        cancelAnimationFrame(this.ramme);
        this.ramme = 0;
    }
}
