// Tall om farten, oppå spillet. Vises bare med ?fart i adressen, så vi kan se hva som holder igjen på en ekte
// maskin: skjermkortet, prosessoren eller noe annet.

import { maskin } from './scene/grafikk';
import type { Spill } from './spill';

export class Fartspanel {
    private readonly el = document.createElement('pre');
    private tider: number[] = [];
    private js = 0;
    private fra = 0;
    /** Det siste som ble målt, og linjene som bytter hvert sekund. */
    private maalt = '▶ TRYKK HER for å måle hva bildet koster';
    private linjer = '';
    constructor(til: HTMLElement, maal: (si: (tekst: string) => void) => void) {
        this.el.style.cssText =
            'position:fixed;left:8px;bottom:8px;z-index:99;margin:0;padding:8px 10px;border-radius:6px;' +
            'background:#000b;color:#fff;font:12px/1.5 monospace;max-width:calc(100vw - 16px);overflow:hidden;touch-action:none;pointer-events:auto;white-space:pre-wrap';
        // Fingeren teller med en gang den treffer. Spillet under skal ikke få trykket, og vente på et klikk
        // går ikke: det kommer ikke alltid på en telefon.
        this.el.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            e.preventDefault();
            this.maalt = 'Måler …';
            this.skriv();
            maal((tekst) => {
                this.maalt = tekst;
                this.skriv();
            });
        });
        til.append(this.el);
    }
    private skriv() {
        this.el.textContent = `${this.maalt}\n${this.linjer}`;
    }
    /** `ms` siden forrige bilde, og `js` er tida prosessoren brukte på dette. */
    bilde(s: Spill, ms: number, js: number) {
        this.tider.push(ms);
        this.js += js;
        const naa = performance.now(),
            n = this.tider.length;
        if (naa - this.fra < 1000 || !n) return;
        const l = this.tider.sort((a, b) => a - b),
            snitt = l.reduce((a, b) => a + b) / n,
            { width, height } = s.tegner.domElement;
        this.linjer = [
            `${Math.round(1000 / snitt)} bilder i sekundet, de tregeste ${l[Math.floor(n * 0.97)].toFixed(0)} ms`,
            `skjermkortet ${s.kort.ms ? s.kort.ms.toFixed(1) + ' ms' : 'vet ikke'}, prosessoren ${(this.js / n).toFixed(1)} ms`,
            `${s.bildevalg}, tegnet i ${Math.round(innerWidth * s.skala)} x ${Math.round(innerHeight * s.skala)}, vist i ${width} x ${height}`,
            `skjermen viser ${s.skjermfart.hz} bilder i sekundet, vi sikter på ${s.finvalg.fart || s.skjermfart.hz}`,
            maskin().kort,
        ].join('\n');
        this.skriv();
        this.tider = [];
        this.js = 0;
        this.fra = naa;
    }
    dispose() {
        this.el.remove();
    }
}
