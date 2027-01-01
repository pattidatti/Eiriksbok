// Navnet og nivået over fiendene i nærheten: «Ulv 4». Livsstripa under tegnes i effekter.ts.

import { SKRIVEREN } from '../regler/trollfolk';
import * as T from 'three';
import { bukken } from '../regler/bukk';
import { ARTER, erLeder, nivaAv, sjefen, type Kryp } from '../regler/kryp';
import { slekten } from '../regler/slekter';
import { hoydenTil } from './monstre';

/** Så mange lapper er det plass til, og så langt unna leser du dem. */
const PLASS = 14,
    NAER = 24,
    /** De som er etter deg, ser du nivået på litt lenger ute. */
    SINT = 32,
    /** Er den så mye sterkere enn deg, står tallet i rødt. */
    FARLIG = 8;
const LEDERNAVN = {
    ulv: 'Alfaulv',
    tusse: 'Tussehøvding',
    edderkopp: 'Edderkoppmor',
    troll: 'Trollhøvding',
    kjempe: '',
    gloso: 'Gammelsugga',
    draug: 'Draugherre',
    ork: 'Orkehøvding',
    gast: 'Storgast',
    orm: 'Storm',
    stein: 'Storstein',
} as const;
const VERVNAVN = { vakt: 'Tussevakt', kaster: 'Steinkaster', skjold: 'Skjoldtusse' } as const;
export const fiendenavn = (k: Pick<Kryp, 'dyr' | 'stor' | 'verv' | 'slekt'>) =>
    k.dyr === 'draug' && (k.stor ?? 1) > SKRIVEREN.stor - 0.02
        ? SKRIVEREN.navn
        : (sjefen(k)?.navn ??
          bukken(k)?.navn ??
          (erLeder(k)
              ? (slekten(k)?.leder ?? LEDERNAVN[k.dyr])
              : k.slekt
                ? slekten(k)!.navn
                : k.verv
                  ? VERVNAVN[k.verv as keyof typeof VERVNAVN]
                  : ARTER[k.dyr].navn));
export const farlig = (k: Pick<Kryp, 'styrke'>, mitt: number) => nivaAv(k) - mitt >= FARLIG;

const V = new T.Vector3();
export class Fiendelapper {
    /** På ryggen til trollungen er det lus, ikke edderkopper. */
    lus = false;
    private el: { d: HTMLDivElement; tekst: string; b: number; h: number }[] = [];
    private til: HTMLElement;
    constructor(til: HTMLElement) {
        this.til = til;
    }
    tegn(
        kryp: Kryp[],
        meg: { x: number; z: number },
        mitt: number,
        hoyde: (k: Kryp) => number,
        kam: T.PerspectiveCamera,
        b: number,
        h: number,
        /** Er det fri sikt dit? I hulene står det vegger mellom. */
        ser?: (ax: number, az: number, bx: number, bz: number) => boolean
    ) {
        const navn = (k: Kryp) => (this.lus && k.dyr === 'edderkopp' ? 'Trollus' : fiendenavn(k)),
            naere = kryp
                .filter(
                    (k) =>
                        k.t !== 'dod' &&
                        !(k.sover && k.dyr === 'stein') &&
                        k.dyr !== 'kjempe' &&
                        k.verv !== 'bruse'
                )
                .map((k) => ({ k, d: Math.hypot(k.x - meg.x, k.z - meg.z) }))
                .filter(
                    ({ k, d }) =>
                        d < (k.sint > 0 || k.t === 'jag' ? SINT : NAER) &&
                        (!ser || d < 3 || ser(k.x, k.z, meg.x, meg.z))
                )
                .sort((p, q) => p.d - q.d)
                .slice(0, PLASS);
        let n = 0;
        // Den nærmeste får plassen sin. De bak flytter opp, så tallene aldri ligger oppå hverandre.
        const tatt: [number, number, number, number][] = [];
        for (const { k, d } of naere) {
            V.set(k.x, hoyde(k) + hoydenTil(k) + 0.12, k.z).project(kam);
            if (V.z > 1 || Math.abs(V.x) > 1.05 || Math.abs(V.y) > 1.05) continue;
            const e = (this.el[n] ??= this.ny()),
                rod = farlig(k, mitt),
                tekst = `${navn(k)}|${nivaAv(k)}|${rod}|${erLeder(k)}`;
            n++;
            if (tekst !== e.tekst) {
                e.tekst = tekst;
                e.d.children[0].textContent = navn(k);
                e.d.children[1].textContent = String(nivaAv(k));
                e.d.className = `taake-fiende ${rod ? 'farlig' : ''} ${erLeder(k) ? 'leder' : ''}`;
                e.d.style.display = '';
                e.b = e.d.offsetWidth;
                e.h = e.d.offsetHeight;
            }
            const s = Math.max(0.72, Math.min(1, 1.12 - d / 60)),
                bred = (e.b * s) / 2 + 3,
                hoy = e.h * s,
                x = ((V.x + 1) / 2) * b;
            let y = ((1 - V.y) / 2) * h;
            for (const t of tatt)
                if (Math.abs(x - t[0]) < bred + t[2] && y > t[1] - t[3] && y - hoy < t[1])
                    y = t[1] - t[3];
            tatt.push([x, y, bred, hoy]);
            tatt.sort((p, q) => q[1] - p[1]);
            e.d.style.display = '';
            e.d.style.opacity = String(Math.min(1, (SINT - d) / 5));
            e.d.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(2)})`;
        }
        for (; n < this.el.length; n++) this.el[n].d.style.display = 'none';
    }
    private ny() {
        const d = document.createElement('div');
        d.append(document.createElement('span'), document.createElement('b'));
        this.til.append(d);
        return { d, tekst: '', b: 0, h: 0 };
    }
    dispose() {
        for (const e of this.el) e.d.remove();
    }
}
