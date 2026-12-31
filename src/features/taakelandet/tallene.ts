// Tall som spretter opp når noe treffer, og navn over ting. Vanlige tekstbokser som gjenbrukes.

import * as T from 'three';
import type { Boks } from './scene/navnelapper';

type Tall = {
    el: HTMLDivElement;
    x: number;
    y: number;
    z: number;
    t: number;
    maks: number;
    dx: number;
    stor: number;
    /** Et rop skal finnes: det blir hengende i kanten av skjermen og peker mot den som roper. */
    rop?: boolean;
    /** Den som snakker. Boblen holder seg like langt over hen når hen går. */
    folg?: { x: number; y?: number; z: number };
    /** Noe noen sier. Halve bredden og høyden, så hele setningen holder seg på skjermen. */
    tale?: [b: number, h: number];
};
/** Så langt fra kanten holder det folk sier, seg. Øverst ligger målet og knappene. */
const KANT = 10,
    TOPP = 58,
    BUNN = 150,
    PIL = 62;
const V = new T.Vector3();

export class Tallene {
    private ledige: HTMLDivElement[] = [];
    private aktive: Tall[] = [];
    private til: HTMLElement;
    /** Så stor del av høyden som er dekket øverst og nederst, som av de mørke stripene på båtturen. */
    dekket = 0;
    constructor(til: HTMLElement) {
        this.til = til;
    }
    vis(
        tekst: string,
        x: number,
        y: number,
        z: number,
        klasse: string,
        stor = 1,
        maks = 0.9,
        folg?: Tall['folg']
    ) {
        let el = this.ledige.pop();
        if (!el) {
            if (this.aktive.length > 34) return;
            el = document.createElement('div');
            this.til.appendChild(el);
        }
        el.className = `taake-tall ${klasse}`;
        el.textContent = tekst;
        el.style.display = '';
        const tale = klasse.startsWith('tale');
        // Skrevet i en fart: litt på skrå, og blekket spruter hver sin vei. Det folk sier, skal leses.
        el.style.rotate = tale ? '' : `${((Math.random() - 0.5) * 18).toFixed(1)}deg`;
        el.style.setProperty('--vei', `${Math.floor(Math.random() * 360)}deg`);
        // Vises først når den har fått plassen sin.
        el.style.opacity = '0';
        const ny: Tall = {
            el,
            // Med en å følge er stedet regnet fra hen.
            x: x - (folg?.x ?? 0),
            y: y - (folg?.y ?? 0),
            z: z - (folg?.z ?? 0),
            folg,
            t: 0,
            maks,
            dx: tale ? 0 : (Math.random() - 0.5) * 1.2,
            stor,
            tale: tale ? [el.offsetWidth / 2, el.offsetHeight / 2] : undefined,
            rop: klasse === 'tale rop',
        };
        this.aktive.push(ny);
    }
    /** `navn` er der det alt står et navn. Det noen sier, legger seg over navnet sitt. */
    oppdater(dt: number, kam: T.PerspectiveCamera, b: number, h: number, navn: Boks[] = []) {
        // To som snakker samtidig, får hver sin linje.
        const sagt = navn.map(([x, y, B, H]): Boks => [x, y - H / 2, B, H / 2]);
        this.aktive = this.aktive.filter((a) => {
            a.t += dt / a.maks;
            if (a.t >= 1) {
                a.el.style.display = 'none';
                this.ledige.push(a.el);
                return false;
            }
            V.set(a.x + a.dx * a.t, a.y + (a.tale ? 0 : 1.5 * Math.sin(a.t * 1.8)), a.z);
            if (a.folg) {
                V.x += a.folg.x;
                V.y += a.folg.y ?? 0;
                V.z += a.folg.z;
            }
            V.project(kam);
            // Bak deg er alt speilvendt. Da legger ropet seg nederst, på den sida du skal snu deg mot.
            const bak = V.z > 1;
            if (bak && a.rop) V.set(-V.x * 9, -9, 0);
            const inn = !bak || !!a.rop,
                s = a.tale
                    ? 1
                    : a.stor *
                      (a.t < 0.12
                          ? 0.4 + (a.t / 0.12) * 0.95
                          : 1.35 - Math.min(0.35, (a.t - 0.12) * 3));
            let x = ((V.x + 1) / 2) * b,
                y = ((1 - V.y) / 2) * h;
            if (a.tale) {
                const [B, H] = a.tale;
                const px = x,
                    py = y;
                x = Math.max(B + KANT, Math.min(b - B - KANT, x));
                y = Math.max(H + TOPP, Math.min(h * (1 - this.dekket) - H - KANT, y - H));
                if (a.rop) {
                    // Nederst ligger beltet og knappene.
                    y = Math.min(y, h - H - BUNN);
                    const ute = px < 0 || px > b || py < 0 || py > h;
                    a.el.classList.toggle('ute', ute);
                    if (ute) {
                        // Pila trenger plass mellom teksten og kanten.
                        x = Math.max(B + PIL, Math.min(b - B - PIL, x));
                        a.el.style.setProperty('--b', `${B}px`);
                        a.el.style.setProperty(
                            '--pek',
                            `${Math.atan2(py - y, px - x).toFixed(2)}rad`
                        );
                    }
                }
                for (const [X, Y, sb, sh] of sagt)
                    if (Math.abs(x - X) < B + sb && Math.abs(y - Y) < H + sh + 8)
                        y = Y - H - sh - 8 > H + TOPP ? Y - H - sh - 8 : Y + H + sh + 8;
                if (inn) sagt.push([x, y, B, H]);
            }
            a.el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s.toFixed(3)})`;
            a.el.style.opacity = !inn
                ? '0'
                : a.tale
                  ? String(Math.min(1, (a.t * a.maks) / 0.15, ((1 - a.t) * a.maks) / 0.4))
                  : String(a.t > 0.7 ? (1 - a.t) / 0.3 : 1);
            return true;
        });
    }
    dispose() {
        for (const e of [...this.ledige, ...this.aktive.map((a) => a.el)]) e.remove();
    }
}
