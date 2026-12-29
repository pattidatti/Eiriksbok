// De andre elevene: figurene deres, navnet over hodet, og det de roper.

import * as T from 'three';
import { lyd } from '../lyd';
import { klem, vinkel } from '../regler/tall';
import { KRUKKER, type Krukke, type Utstyr } from '../regler/ting';
import { drei, elevUtseende, kle, nyFigur, pynt, type Figur, type Folk } from '../scene/figur';
import type { Spill } from '../spill';
import { FLAGG, lesVend, type Folkdata } from './pakker';

export type Annen = {
    id: number;
    navn: string;
    f: Figur;
    x: number;
    z: number;
    r: number;
    fart: number;
    flagg: number;
    /** Høyden, når eleven ikke står på bakken. */
    y?: number;
    utstyr: Utstyr;
    lapp: HTMLDivElement;
    /** Meter til en venn langt unna, skrevet ved siden av navnet. */
    langt: number;
    boble: number;
    /** Så lenge eleven har stått stille. */
    stille: number;
    /** Navnet står på skjermen nå. */
    framme: boolean;
    /** Står det et hus mellom kameraet og hen? Regnes ut noen ganger i sekundet. */
    skjult: boolean;
    sett: number;
};
const P = new T.Vector3(),
    /** Bobla står i 4,5 sekunder. Når det er så mye igjen, er figuren ferdig med å vinke. */
    VINKET = 2.6;
export class Andre {
    readonly liste = new Map<number, Annen>();
    private s: Spill;
    private el: HTMLElement;
    private min: HTMLDivElement;
    private minTid = 0;
    /** Halve bredden og høyden på det noen sier nå. */
    private maal = new Map<HTMLElement, [tekst: string, b: number, h: number]>();
    constructor(s: Spill, el: HTMLElement) {
        this.s = s;
        this.el = el;
        this.min = this.nyLapp('');
    }
    private nyLapp(navn: string) {
        const d = document.createElement('div');
        d.className = 'taake-lapp';
        d.style.display = 'none';
        d.append(document.createElement('q'), document.createElement('b'));
        d.lastElementChild!.textContent = navn;
        this.el.append(d);
        return d;
    }
    hvem(id: number, navn: string, utseende: number, utstyr: Utstyr, paa = 0) {
        const g = this.liste.get(id);
        if (g) {
            // Samme elev, men med nytt utstyr, eller med masken av eller på.
            Object.assign(g, { navn, utstyr });
            kle(g.f, elevUtseende(utseende));
            g.f.maske = !navn;
            g.f.utstyr = utstyr;
            pynt(g.f, paa);
            this.skrivNavn(g);
            return;
        }
        const f = nyFigur(elevUtseende(utseende));
        f.maske = !navn;
        f.utstyr = utstyr;
        pynt(f, paa);
        f.x = 1e6;
        this.liste.set(id, {
            id,
            navn,
            f,
            x: 0,
            z: 0,
            r: 0,
            fart: 0,
            flagg: 0,
            utstyr,
            lapp: this.nyLapp(navn || 'Ukjent'),
            langt: 0,
            boble: 0,
            stille: 0,
            framme: false,
            skjult: false,
            sett: id % 8,
        });
    }
    private skrivNavn(a: Annen) {
        a.lapp.lastElementChild!.textContent =
            (a.navn || 'Ukjent') + (a.langt ? ` · ${a.langt} m` : '');
    }
    folk(l: Folkdata[]) {
        for (const [id, x, z, r, fart, flagg, y] of l) {
            const a = this.liste.get(id);
            if (!a) continue;
            a.x = x / 10;
            a.z = z / 10;
            a.r = r / 50;
            a.fart = fart / 10;
            if (flagg & FLAGG.rull && !(a.flagg & FLAGG.rull)) a.f.rull = 0.38;
            a.flagg = flagg;
            a.y = y === undefined ? undefined : y / 10;
            if (Math.hypot(a.f.x - a.x, a.f.z - a.z) > 12) {
                a.f.x = a.x;
                a.f.z = a.z;
                a.f.r = a.f.vilR = a.r + lesVend(flagg);
                a.f.y = a.y ?? this.s.gulv(a.x, a.z);
            }
        }
    }
    borte(id: number) {
        const l = this.liste.get(id)?.lapp;
        if (l) this.maal.delete(l);
        l?.remove();
        this.liste.delete(id);
    }
    tom() {
        for (const id of [...this.liste.keys()]) this.borte(id);
    }
    slo(id: number, kombo: number, holder: number) {
        const a = this.liste.get(id);
        if (!a) return;
        a.f.slag = 0;
        a.f.kombo = kombo;
        a.f.holder =
            holder === 1
                ? 'oks'
                : holder === 2
                  ? 'hakke'
                  : a.utstyr.vaapen > 1
                    ? 'sverd'
                    : a.utstyr.vaapen
                      ? 'klubbe'
                      : null;
        if (!holder) {
            const { x, y, z, r } = a.f;
            this.s.effekter.slagbue(x, y + 0.95, z, r, 2.1, kombo, a.utstyr.vaapen);
        }
        if (holder === 1) this.s.samspill.andreHugg(a);
        lyd('sving', 0.4 * this.naerhet(a));
    }
    private naerhet(a: Annen) {
        return klem(1.2 - Math.hypot(a.f.x - this.s.jeg.x, a.f.z - this.s.jeg.z) / 28, 0, 1);
    }
    kastet(id: number, k: Krukke, x: number, z: number, fx: number, fz: number) {
        const a = this.liste.get(id);
        if (!KRUKKER.includes(k)) return;
        if (a) {
            a.f.kast = 0.34;
            a.f.vilR = Math.atan2(x - a.f.x, z - a.f.z);
        }
        this.s.slippKrukke(k, x, z, a?.f.x ?? fx, a?.f.z ?? fz);
    }
    ropte(id: number, t: string) {
        const a = this.liste.get(id);
        if (!a || !t) return;
        a.lapp.firstElementChild!.textContent = t;
        a.boble = 4.5;
        a.f.gjor ??= 'vinke';
        lyd('klikk', this.naerhet(a));
    }
    minBoble(t: string) {
        this.min.firstElementChild!.textContent = t;
        this.minTid = 4.5;
        this.s.jeg.gjor ??= 'vinke';
    }
    steg(dt: number) {
        this.minTid -= dt;
        if (this.minTid < VINKET && this.s.jeg.gjor === 'vinke') this.s.jeg.gjor = null;
        for (const a of this.liste.values()) {
            const { f } = a;
            // Gjett litt fram mellom pakkene, og jevn ut forskjellen.
            a.x += Math.sin(a.r) * a.fart * dt;
            a.z += Math.cos(a.r) * a.fart * dt;
            // Snur noen brått, er gjettingen et par meter feil. Da løper figuren dit, den hopper ikke.
            const feil = Math.hypot(a.x - f.x, a.z - f.z),
                k = Math.min(1, dt * 9, feil > 0.01 ? ((a.fart + 8) * dt) / feil : 1);
            f.x += (a.x - f.x) * k;
            f.z += (a.z - f.z) * k;
            const paa = (n: number) => (a.flagg & n ? 1 : 0),
                sveve = paa(FLAGG.sveve),
                bakken = this.s.gulv(f.x, f.z);
            if (a.y !== undefined && sveve) a.y -= 1.75 * dt;
            f.y += ((a.y ?? bakken) - f.y) * Math.min(1, dt * (a.y === undefined ? 16 : 8));
            if (a.y === undefined && Math.abs(f.y - bakken) > 6) f.y = bakken;
            f.svever += (sveve - f.svever) * Math.min(1, dt * 9);
            f.klatrer += (paa(FLAGG.klatre) - f.klatrer) * Math.min(1, dt * 12);
            f.svommer += (paa(FLAGG.svom) - f.svommer) * Math.min(1, dt * 9);
            // Går du sidelengs eller rygger, er kroppen vendt en annen vei enn den går. Står du stille, snur
            // den seg bare når det er noe å snu seg etter.
            const vend = lesVend(a.flagg),
                bak = Math.abs(vend) > 1.7;
            if (a.fart > 0.3 || f.slag >= 0 || Math.abs(vinkel(f.vilR, a.r)) > 0.3)
                f.vilR = a.r + vend;
            f.fart +=
                (klem(sveve || f.klatrer > 0.5 ? 0 : a.fart / 6, 0, 1.3) - f.fart) *
                Math.min(1, dt * 10);
            if (f.klatrer > 0.5) f.fase += dt * 5;
            f.fase += dt * (6 + 8.2 * f.fart) * (f.fart > 0.05 ? (bak ? -1 : 1) : 0);
            f.rull = Math.max(0, f.rull - dt);
            f.kast = Math.max(0, f.kast - dt);
            f.ned += ((a.flagg & FLAGG.nede ? 1 : 0) - f.ned) * Math.min(1, dt * 6);
            if (f.slag >= 0 && (f.slag += dt / 0.42) >= 1) f.slag = -1;
            a.boble -= dt;
            if (a.boble < VINKET && f.gjor === 'vinke') f.gjor = null;
            this.sitter(a, dt);
            drei(f, dt, 12);
        }
    }
    /** Den som er i ro ved et bål, setter seg, akkurat som du gjør selv. */
    private sitter(a: Annen, dt: number) {
        const { f } = a;
        a.stille = a.fart < 0.2 && f.slag < 0 && !(a.flagg & FLAGG.nede) ? a.stille + dt : 0;
        const vil =
            (a.stille > 1.6 &&
                !!(a.flagg & FLAGG.lys) &&
                this.s.fiender.lys.some((b) => Math.hypot(b.x - f.x, b.z - f.z) < 5.4)) ||
            this.s.kongesal.iSetet(f);
        if (vil) f.gjor ??= 'sitte';
        else if (f.gjor === 'sitte') f.gjor = null;
    }
    /** Et navn skal ikke stå på en husvegg. Hver elev sjekkes hvert åttende bilde, og ikke alle i samme bilde. */
    private bakNoe(a: Annen, kamera: T.PerspectiveCamera) {
        a.sett = (a.sett + 1) % 8;
        if (a.sett) return a.skjult;
        const { hoyder } = this.s,
            q = kamera.position,
            { x, z, y } = a.f,
            topp = y + 1.4,
            d = Math.hypot(x - q.x, z - q.z),
            n = Math.min(60, Math.ceil(d / 0.6));
        a.skjult = false;
        let y0 = q.y;
        for (let i = 1; i < n && !a.skjult; i++) {
            const t = i / n,
                yy = q.y + (topp - q.y) * t;
            a.skjult = hoyder.sperrer(q.x + (x - q.x) * t, yy, q.z + (z - q.z) * t, y0);
            y0 = yy;
        }
        return a.skjult;
    }
    tegn(folk: Folk, kamera: T.PerspectiveCamera, b: number, h: number) {
        const { nett, jeg: j } = this.s,
            alle = [...this.liste.values()].map((a) => ({
                a,
                d: Math.hypot(a.f.x - j.x, a.f.z - j.z),
                venn: !!nett?.iFolge(a.id),
            })),
            // Er det mange rundt deg, er det navnene på de nærmeste du trenger.
            rekke = alle.filter((q) => q.d < 42).length > 9 ? 22 : 42;
        this.brukt.length = 0;
        // Mens du velger klær, er det bare deg det handler om.
        const bok = this.s.tavle.s.flyr === 'bok';
        // Vennene først, så de nærmeste. Den som hadde navnet framme, beholder det litt til, så det ikke blinker.
        const orden = (q: (typeof alle)[number]) => q.d - (q.venn ? 1e4 : 0) - (q.a.framme ? 3 : 0);
        alle.sort((p, q) => orden(p) - orden(q));
        for (const { a, d, venn } of alle) {
            if (d < 170) folk.tegn(a.f);
            // De du går sammen med, ser du navnet på uansett hvor langt unna de er.
            const langt = venn && d > 42 ? Math.round(d / 5) * 5 : 0;
            if (langt !== a.langt) {
                a.langt = langt;
                this.skrivNavn(a);
            }
            a.framme = this.plasser(
                a.lapp,
                a.f.x,
                a.f.y + a.f.hopp + 2.25,
                a.f.z,
                !bok && (venn || (d < rekke && !this.bakNoe(a, kamera))),
                a.boble > 0,
                kamera,
                b,
                h,
                venn
            );
            a.lapp.classList.toggle('venn', venn);
        }
        this.plasser(
            this.min,
            j.x,
            j.y + 2.25,
            j.z,
            this.minTid > 0,
            this.minTid > 0,
            kamera,
            b,
            h,
            true
        );
    }
    /** Der det alt står et navn på skjermen: midten, bunnen og halve bredden. */
    private brukt: [x: number, y: number, bred: number, hoy: number][] = [];
    private plasser(
        el: HTMLDivElement,
        x: number,
        y: number,
        z: number,
        vis: boolean,
        boble: boolean,
        c: T.PerspectiveCamera,
        b: number,
        h: number,
        alltid: boolean
    ) {
        const p = P.set(x, y, z).project(c),
            sx = ((p.x + 1) / 2) * b,
            sy = ((1 - p.y) / 2) * h,
            tekst = (q: Element | null) => (q?.textContent?.length ?? 0) * 4.6 + 8,
            bred = Math.max(
                tekst(el.lastElementChild),
                boble ? tekst(el.firstElementChild) * 1.2 : 0
            ),
            hoy = boble ? 54 : 20,
            // To navn oppå hverandre kan ingen lese. Da viker det som er lengst unna.
            ok =
                vis &&
                p.z < 1 &&
                Math.abs(p.x) < 1.1 &&
                (alltid ||
                    !this.brukt.some(
                        ([u, v, w, l]) => Math.abs(u - sx) < w + bred && sy - hoy < v && sy > v - l
                    ));
        el.style.display = ok ? '' : 'none';
        if (!ok) return false;
        el.classList.toggle('boble', boble);
        let px = sx,
            py = sy;
        if (boble) {
            // Hele setningen skal kunne leses, også når den som sier den, står i kanten. Målene leses
            // bare når teksten er ny.
            const sier = el.textContent!;
            if (this.maal.get(el)?.[0] !== sier)
                this.maal.set(el, [sier, el.offsetWidth / 2, el.offsetHeight]);
            const [, B, H] = this.maal.get(el)!;
            px = klem(px, B + 10, b - B - 10);
            // Øverst til venstre står målet ditt. Det skal ikke dekkes.
            py = klem(py, H + (px - B < 150 ? 108 : 58), h - 10);
        }
        this.brukt.push([px, py, bred, hoy]);
        el.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`;
        return true;
    }
    /** Den nærmeste du kan hilse på. */
    naermest(d: number) {
        let best: Annen | null = null;
        for (const a of this.liste.values()) {
            const q = Math.hypot(a.f.x - this.s.jeg.x, a.f.z - this.s.jeg.z);
            if (q < d) {
                d = q;
                best = a;
            }
        }
        return best;
    }
    dispose() {
        this.tom();
        this.min.remove();
    }
}
