// Tall som spretter opp når noe treffer, og navn over ting. Vanlige tekstbokser som gjenbrukes.

import * as T from 'three';

type Tall = {
    el: HTMLDivElement;
    x: number;
    y: number;
    z: number;
    t: number;
    maks: number;
    dx: number;
    stor: number;
};
const V = new T.Vector3();

export class Tallene {
    private ledige: HTMLDivElement[] = [];
    private aktive: Tall[] = [];
    private til: HTMLElement;
    constructor(til: HTMLElement) {
        this.til = til;
    }
    vis(tekst: string, x: number, y: number, z: number, klasse: string, stor = 1, maks = 0.9) {
        let el = this.ledige.pop();
        if (!el) {
            if (this.aktive.length > 34) return;
            el = document.createElement('div');
            this.til.appendChild(el);
        }
        el.className = `taake-tall ${klasse}`;
        el.textContent = tekst;
        el.style.display = '';
        // Skrevet i en fart: litt på skrå, og blekket spruter hver sin vei.
        el.style.rotate = `${((Math.random() - 0.5) * 18).toFixed(1)}deg`;
        el.style.setProperty('--vei', `${Math.floor(Math.random() * 360)}deg`);
        // Vises først når den har fått plassen sin.
        el.style.opacity = '0';
        this.aktive.push({ el, x, y, z, t: 0, maks, dx: (Math.random() - 0.5) * 1.2, stor });
    }
    oppdater(dt: number, kam: T.PerspectiveCamera, b: number, h: number) {
        this.aktive = this.aktive.filter((a) => {
            a.t += dt / a.maks;
            if (a.t >= 1) {
                a.el.style.display = 'none';
                this.ledige.push(a.el);
                return false;
            }
            V.set(a.x + a.dx * a.t, a.y + 1.5 * Math.sin(a.t * 1.8), a.z).project(kam);
            const inn = V.z < 1;
            const s =
                a.stor *
                (a.t < 0.12 ? 0.4 + (a.t / 0.12) * 0.95 : 1.35 - Math.min(0.35, (a.t - 0.12) * 3));
            a.el.style.transform = `translate(-50%,-50%) translate(${((V.x + 1) / 2) * b}px,${((1 - V.y) / 2) * h}px) scale(${s.toFixed(3)})`;
            a.el.style.opacity = inn ? String(a.t > 0.7 ? (1 - a.t) / 0.3 : 1) : '0';
            return true;
        });
    }
    dispose() {
        for (const e of [...this.ledige, ...this.aktive.map((a) => a.el)]) e.remove();
    }
}
