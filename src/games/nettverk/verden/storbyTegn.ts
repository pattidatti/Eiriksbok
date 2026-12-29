// Maler storbyene. Kartet males i små biter, så ingenting stopper opp, og blir liggende.
// Når et nytt hus kommer, males bare den lille flekken der det står.
import { type Husstil, mildt, type P } from '../byPlan';
import {
    bakke,
    bro,
    byhus,
    fjell,
    type Flate,
    fyll,
    kurve,
    langs,
    lerret,
    planker,
    saerpreg,
    strek,
    tust,
    vann,
    vei,
} from '../byTegn';
import { aaker, SEPIA, sortre, taarn, tilfeldig, tre } from '../hansaKart';
import { bilde } from '../hansaTegn';
import { tegnSildvare } from '../sildTegn';
import type { SildVare } from '../sild';
import { STORBYER, type Verkslag } from './storby';
import { K, type Storplan, STORPLAN } from './storbyPlan';
import type { Drakt } from './storbyer';

type C = CanvasRenderingContext2D;
type R = () => number;

/** Størrelsen på et vanlig hus. Byggene på tomtene er omtrent tre ganger så brede. */
const HUS = 1.42;

/** Det byen viser fram: hvor langt den er kommet, hvor mye av murene som står, og tomtene som er åpnet. */
export interface Byutseende {
    /** Hvor mange av husene som står, og hvor mange av dem som er av teglstein. Fra 0 til 1. */
    hus: number;
    stein: number;
    tomter: number;
    mur: number;
}
interface Ting {
    y: number;
    /** Der tingen tegnes: venstre, topp, høyre, bunn. */
    r: [number, number, number, number];
    mal: (c: C) => void;
    vis?: (b: Bybilde) => boolean;
}
export interface Hus {
    x: number;
    y: number;
    st: number;
    /** 1, eller -1 når gavlen er på høyre side. */
    snu: number;
}

/** Husene og trærne males i så mange omganger, så ingen av dem stanser spillet. */
const BITER = 24;

/** Feltet byen dekker, og det grovt malte landet rundt. */
export function flater(id: string): { u: Flate; vidde: Flate } {
    const [x0, y0, x1, y1] = STORPLAN[id].felt;
    const V = UTENFOR;
    return {
        u: { x0, y0, x1, y1 },
        vidde: { x0: x0 - V, y0: y0 - V, x1: x1 + V, y1: y1 + V },
    };
}
const UTENFOR = 620;

export class Bybilde {
    readonly l: HTMLCanvasElement;
    /** Den samme byen med snø, skumring og lys i vinduene. */
    readonly vinter: HTMLCanvasElement;
    /** Landet og vannet et stykke utenfor kartet, grovt malt, så kanten ikke synes. */
    readonly utenom: HTMLCanvasElement;
    readonly vidde: Flate;
    /** Teller opp hver gang noe i byen er malt på nytt. */
    utgave = 0;
    readonly id: string;
    /** Piksler for hver enhet i byen. */
    readonly px: number;
    readonly u: Flate;
    /** Husene i den rekkefølgen de kommer. */
    readonly hus: Hus[] = [];
    antall = 0;
    stein = 0;
    tomter = 0;
    mur = 0;
    ferdig = false;
    /** Skalaen på skjermen da byen ble malt. */
    skala = 0;
    /** Der dyrene beiter. */
    dyr: P[] = [];
    /** Rammen rundt husene. */
    private readonly ramme: [number, number, number, number];
    private readonly plan: Storplan;
    private readonly bunn: HTMLCanvasElement;
    private readonly ting: Ting[] = [];
    private readonly jobber: (() => void)[] = [];
    private readonly c: C;
    private readonly v: C;

    constructor(id: string, px: number, ut: Byutseende, flekk: HTMLCanvasElement) {
        [this.id, this.px] = [id, px];
        const plan = (this.plan = STORPLAN[id]);
        const [x0, y0, x1, y1] = plan.felt;
        const f = flater(id);
        [this.u, this.vidde] = [f.u, f.vidde];
        const [xx, yy] = [0, 1].map((i) => plan.by.flat().map((p) => p[i]));
        this.ramme = [Math.min(...xx), Math.min(...yy), Math.max(...xx), Math.max(...yy)];
        this.l = lerret((x1 - x0) * px, (y1 - y0) * px);
        this.bunn = lerret(this.l.width, this.l.height);
        this.c = this.l.getContext('2d')!;
        this.vinter = mildt(plan) ? lerret(1, 1) : lerret(this.l.width, this.l.height);
        this.v = this.vinter.getContext('2d')!;
        const b = this.bunn.getContext('2d')!;
        for (const c of [this.c, b, this.v]) {
            c.setTransform(px, 0, 0, px, -x0 * px, -y0 * px);
            c.lineCap = c.lineJoin = 'round';
        }
        const r = tilfeldig(id.length * 77 + 5);
        const V = UTENFOR;
        this.utenom = lerret((x1 - x0 + V * 2) * 0.3, (y1 - y0 + V * 2) * 0.3);
        this.jobber.push(
            () => {
                const c = this.utenom.getContext('2d')!;
                c.setTransform(0.3, 0, 0, 0.3, (V - x0) * 0.3, (V - y0) * 0.3);
                c.lineCap = c.lineJoin = 'round';
                bakke(c, plan, this.vidde, 41);
                vann(c, plan, this.vidde, tilfeldig(4));
            },
            () => bakke(b, plan, this.u, 41),
            () => this.marker(b, r),
            () => vann(b, plan, this.u, r),
            () => this.gater(b),
            () => this.planlegg(),
            () => {
                Object.assign(this, { ...this.maal(ut), tomter: ut.tomter, mur: ut.mur });
                this.c.save();
                this.c.setTransform(1, 0, 0, 1, 0, 0);
                this.c.drawImage(this.bunn, 0, 0);
                this.c.restore();
            }
        );
        for (let i = 0; i < BITER; i++)
            this.jobber.push(() => {
                const n = Math.ceil(this.ting.length / BITER);
                for (const t of this.ting.slice(i * n, i * n + n))
                    if (!t.vis || t.vis(this)) t.mal(this.c);
            });
        this.jobber.push(() => {
            // Kantene viskes ut, så byen går over i kartet rundt
            this.c.save();
            this.c.setTransform(1, 0, 0, 1, 0, 0);
            this.c.globalCompositeOperation = 'destination-in';
            this.c.drawImage(flekk, 0, 0, this.l.width, this.l.height);
            this.c.restore();
        });
        this.jobber.push(() => {
            this.snoe([x0, y0, x1, y1]);
            // Snøen skal ikke stikke utenfor kantene
            this.v.save();
            this.v.setTransform(1, 0, 0, 1, 0, 0);
            this.v.globalCompositeOperation = 'destination-in';
            this.v.drawImage(flekk, 0, 0, this.l.width, this.l.height);
            this.v.restore();
        });
    }
    /** Maler neste bit. */
    steg() {
        this.jobber.shift()?.();
        this.ferdig = !this.jobber.length;
        return this.ferdig;
    }
    private maal(ut: Byutseende) {
        const antall = Math.round(this.hus.length * Math.min(1, ut.hus));
        return { antall, stein: Math.round(antall * Math.min(1, ut.stein)) };
    }
    /** Lar inntil `n` hus komme eller gå. Stedene som er malt på nytt, legges i `steder`. */
    voks(ut: Byutseende, n: number, steder?: Ting['r'][]) {
        if (!this.ferdig) return null;
        this.steder = steder ?? null;
        const nye: { p: Hus; ny: boolean }[] = [];
        for (let i = 0; i < n; i++) {
            const h = this.ettHus(ut);
            if (!h) break;
            nye.push(h);
        }
        this.steder = null;
        return nye.length ? nye : null;
    }
    private steder: Ting['r'][] | null = null;
    /** Ett hus mer eller mindre, eller ett som blir bygd om i stein. Gir stedet det skjedde. */
    private ettHus(ut: Byutseende): { p: Hus; ny: boolean } | null {
        if (ut.tomter !== this.tomter || ut.mur !== this.mur) {
            const fra = this.tomter;
            [this.tomter, this.mur] = [ut.tomter, ut.mur];
            this.plan.tomter
                .slice(Math.min(fra, ut.tomter), Math.max(fra, ut.tomter))
                .forEach(([x, y]) => this.paaNytt([x - 90, y - 90, x + 90, y + 60]));
            // Muren går rundt hele byen, så den males i biter
            for (const q of langs(this.plan.mur, 90))
                this.paaNytt([q.x - 62, q.y - 90, q.x + 62, q.y + 30]);
        }
        const m = this.maal(ut);
        if (m.antall !== this.antall) {
            const ny = m.antall > this.antall;
            const p = this.hus[ny ? this.antall : this.antall - 1];
            this.antall += ny ? 1 : -1;
            this.malHus(p);
            return { p, ny };
        }
        if (m.stein !== this.stein) {
            const ny = m.stein > this.stein;
            const p = this.hus[ny ? this.stein : this.stein - 1];
            this.stein += ny ? 1 : -1;
            this.malHus(p);
            return { p, ny };
        }
        return null;
    }
    private malHus({ x, y }: Hus) {
        this.paaNytt([x - 31, y - 54, x + 31, y + 9]);
    }
    private paaNytt(r: Ting['r']) {
        const c = this.c;
        const [x0, y0, x1, y1] = r;
        c.save();
        c.beginPath();
        c.rect(x0, y0, x1 - x0, y1 - y0);
        c.clip();
        const u = this.u;
        c.drawImage(this.bunn, u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        for (const t of this.ting)
            if (t.r[0] < x1 && t.r[2] > x0 && t.r[1] < y1 && t.r[3] > y0)
                if (!t.vis || t.vis(this)) t.mal(c);
        c.restore();
        this.snoe(r);
        this.steder?.push(r);
        this.utgave++;
    }
    /** Maler vinteren over en bit av byen. */
    private snoe([x0, y0, x1, y1]: Ting['r']) {
        // I sør blir ikke snøen liggende
        if (mildt(this.plan)) return;
        const c = this.v;
        const [u, b, h] = [this.u, x1 - x0, y1 - y0];
        c.save();
        c.beginPath();
        c.rect(x0, y0, b, h);
        c.clip();
        c.clearRect(x0, y0, b, h);
        c.drawImage(this.l, u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        const flate = (maate: GlobalCompositeOperation, a: number, farge: string) => {
            c.globalCompositeOperation = maate;
            c.globalAlpha = a;
            c.fillStyle = farge;
            c.fillRect(x0, y0, b, h);
        };
        flate('source-atop', 0.2, '#f6fafd');
        // Snøen lyser opp alt som er lyst, men strekene og takene beholder fargen
        flate('soft-light', 0.75, '#f6fafd');
        // Dagene er korte, så det er halvmørkt i gatene og lys i vinduene
        flate('source-atop', 0.13, '#2a4a8c');
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        c.fillStyle = '#ffd35c';
        c.beginPath();
        for (let i = 0; i < this.antall; i += 2) {
            const { x, y, st, snu } = this.hus[i];
            if (x < x0 - 30 || x > x1 + 30 || y < y0 - 10 || y > y1 + 60) continue;
            c.rect(x - 9.8 * st * snu - 1.8, y - 15 * st, 3.6, 5);
            c.rect(x - 1.8 * st * snu - 1.8, y - 15 * st, 3.6, 5);
        }
        c.fill();
        c.restore();
    }

    // --- Bakken ------------------------------------------------------------------------

    private readonly form = (...flater: P[][]) => {
        const s = new Path2D();
        for (const p of flater) kurve(s, p, true);
        return s;
    };
    /** Hvor langt utenfor husene et punkt ligger, omtrent. */
    private utenfor(x: number, y: number) {
        const [x0, y0, x1, y1] = this.ramme;
        return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
    }
    /** Er det skog her? Rundt byene i nord er den tett, og i jordbrukslandet står den i lunder. */
    private skog(x: number, y: number) {
        const { plan } = this;
        if (plan.skog) return plan.skog(x, y);
        if (plan.rundt === 'sand') return false;
        const n = Math.sin(x / 170 + 1.3) * Math.cos(y / 130) + Math.sin((x - y) / 260) * 0.7;
        const ut = this.utenfor(x, y);
        if (plan.rundt === 'aaker' || plan.rundt === 'eng') return ut > 90 && n > 0.75;
        if (plan.rundt === 'oliven') return ut > 60 && n > 0.5;
        if (plan.rundt === 'palmer') return ut > 40 && n > 1;
        return ut > 25 && n > -0.55;
    }
    /** Åkrene rundt byen, og den tråkkete jorda innenfor muren. */
    private marker(c: C, r: R) {
        const by = this.form(...this.plan.by);
        const { x0, y0, x1, y1 } = this.u;
        for (let i = 0; i < 260; i++) {
            const [x, y] = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
            const ute = !c.isPointInPath(by, (x - x0) * this.px, (y - y0) * this.px);
            if (['sand', 'gran', 'fjell', 'palmer'].includes(this.plan.rundt) && i % 5) continue;
            const s = 1.7 + r() * 0.8;
            if (!ute || this.skog(x, y)) continue;
            c.save();
            c.translate(x, y);
            c.scale(s, s);
            c.globalAlpha = 0.85;
            aaker(c, 0, 0, r);
            c.restore();
        }
        c.save();
        c.shadowColor = 'rgba(214,186,132,.9)';
        c.shadowBlur = 40 * this.px;
        c.fillStyle = '#d9c08c';
        c.fill(by);
        c.restore();
        const [hx0, hy0, hx1, hy1] = this.ramme;
        c.save();
        c.clip(by);
        for (let i = 0; i < 700; i++) {
            c.beginPath();
            c.ellipse(
                hx0 + r() * (hx1 - hx0),
                hy0 + r() * (hy1 - hy0),
                5 + r() * 16,
                3 + r() * 6,
                0,
                0,
                7
            );
            c.fillStyle = r() < 0.5 ? 'rgba(150,146,80,.2)' : 'rgba(120,82,36,.1)';
            c.fill();
        }
        c.restore();
    }
    private gater(c: C) {
        const { plan } = this;
        const strok = (mer: number, f: string) => {
            for (const g of plan.gater) {
                c.beginPath();
                vei(c, g.p);
                strek(c, g.b + mer, f);
            }
        };
        strok(5, 'rgba(96,62,26,.5)');
        strok(0, '#dcc08c');
        strok(-8, '#e8d4a6');
        // Torget er brolagt
        const [x, y] = plan.torg;
        c.beginPath();
        c.roundRect(x - 104, y - 46, 208, 84, 26);
        c.fillStyle = '#dccfae';
        c.fill();
        strek(c, 7, 'rgba(120,88,46,.22)');
        strek(c, 1.4, 'rgba(86,58,24,.6)');
        c.save();
        c.clip();
        c.beginPath();
        for (let j = 0; j < 14; j++)
            for (let i = 0; i < 24; i++) {
                const [a, e] = [x - 104 + i * 9 + (j % 2) * 4.5, y - 44 + j * 6.4];
                c.moveTo(a + 3, e);
                c.ellipse(a, e, 3, 2, 0, 0, 7);
            }
        strek(c, 0.7, 'rgba(90,66,34,.32)');
        c.restore();
        bronn(c, x + 78, y + 14);
        for (const q of plan.kaier) planker(c, q);
        const r = tilfeldig(3);
        for (const q of plan.broer ?? [])
            bro(c, q, q.hus ? this.husbilder(plan.ung, plan.tak, 8) : [], r, HUS / 2.25);
    }

    // --- Husene og trærne -----------------------------------------------------------------

    private husbilder(stil: Husstil, tak: string[], n: number) {
        const s = HUS * this.px;
        const r = tilfeldig(stil.length * 13);
        return Array.from({ length: n }, (_, i) => {
            const l = lerret(46 * s, 50 * s);
            const c = l.getContext('2d')!;
            c.setTransform(s, 0, 0, s, 23 * s, 42 * s);
            byhus(c, stil, tak[i % tak.length], r);
            return l;
        });
    }
    private trebilder() {
        const s = this.px;
        return Array.from({ length: 9 }, (_, i) => {
            const l = lerret(30 * s, 40 * s);
            const c = l.getContext('2d')!;
            c.setTransform(s, 0, 0, s, 15 * s, 34 * s);
            c.lineCap = c.lineJoin = 'round';
            const st = 1.15 + (i % 3) * 0.12;
            const r = tilfeldig(i * 7 + 3);
            if (this.plan.rundt === 'palmer') sortre(c, 0, 0, st, i % 4 ? 'palme' : 'oliven', r);
            else if (this.plan.rundt === 'oliven')
                sortre(c, 0, 0, st, i % 3 === 1 ? 'sypress' : 'oliven', r);
            else tre(c, 0, 0, st, i > 5, r);
            return l;
        });
    }
    private planlegg() {
        const { plan, u } = this;
        // Det som er opptatt av vann, gater og tomter, på et lite lerret
        const M = 0.25;
        const [b, h] = [u.x1 - u.x0, u.y1 - u.y0];
        const mask = lerret(b * M, h * M);
        const k = mask.getContext('2d', { willReadFrequently: true })!;
        k.setTransform(M, 0, 0, M, -u.x0 * M, -u.y0 * M);
        k.lineCap = k.lineJoin = 'round';
        const flate = (p: P[], f: string) => {
            k.fillStyle = f;
            k.fill(this.form(p));
        };
        // Blått er byen, rødt er opptatt
        for (const f of plan.by) flate(f, '#00f');
        for (const f of plan.sjo ?? []) flate(f, '#f00');
        for (const f of plan.land ?? []) {
            k.save();
            k.clip(this.form(f));
            flate(f, '#000');
            for (const g of plan.by) flate(g, '#00f');
            k.restore();
        }
        k.fillStyle = k.strokeStyle = '#f00';
        for (const f of [...(plan.sjo ?? []), ...(plan.land ?? [])]) {
            k.lineWidth = 14;
            k.stroke(this.form(f));
        }
        for (const e of plan.elver ?? []) {
            k.beginPath();
            kurve(k, e.p);
            k.lineWidth = e.b + 14;
            k.stroke();
        }
        for (const [x, y] of plan.vogner) k.fillRect(x - 26, y - 18, 52, 26);
        const vann = k.getImageData(0, 0, mask.width, mask.height).data;
        const vaatt = (x: number, y: number) =>
            vann[(Math.round((y - u.y0) * M) * mask.width + Math.round((x - u.x0) * M)) * 4] > 90;
        for (const g of plan.gater) {
            k.beginPath();
            vei(k, g.p);
            k.lineWidth = g.b + 6;
            k.stroke();
        }
        for (const [x, y] of plan.tomter) k.fillRect(x - 58, y - 52, 116, 94);
        for (const q of plan.kaier) k.fillRect(q.x, q.y - 4, q.b, q.h + 8);
        const [tx, ty] = plan.torg;
        k.fillRect(tx - 110, ty - 50, 220, 94);
        for (const [slag, [x, y]] of Object.entries(STORBYER[this.id].verk)) {
            const [x0, y0, x1, y1] = VERKSTED[slag as Verkslag];
            k.fillRect(x + x0, y + y0, x1 - x0, y1 - y0);
        }
        if (!plan.merkeErKirke) k.fillRect(plan.merke[0] - 50, plan.merke[1] - 60, 100, 74);
        if (plan.mur.length) {
            k.beginPath();
            kurve(k, plan.mur);
            k.lineWidth = 26;
            k.stroke();
        }
        // Fjellene i vest, saltberget i Lüneburg, rosene i Visby og båtene på sanda
        const opptatt = k.getImageData(0, 0, mask.width, mask.height).data;
        const fritt = ([x0, y0, x1, y1]: Ting['r']) => {
            for (let y = y0; y <= y1; y += 12)
                for (let x = x0; x <= x1; x += 12) {
                    const [i, j] = [Math.round((x - u.x0) * M), Math.round((y - u.y0) * M)];
                    if (i < 0 || j < 0 || i >= mask.width || j >= mask.height) continue;
                    if (opptatt[(j * mask.width + i) * 4] > 90) return false;
                }
            return true;
        };
        const c = this.c;
        if (plan.rundt === 'fjell')
            for (const [x, y, s] of FJELL) {
                const [a, e] = [x * K, y * K];
                const boks: Ting['r'] = [a - 130 * s, e - 175 * s, a + 130 * s, e + 10];
                if (!fritt([a - 96 * s, e - 90 * s, a + 96 * s, e])) continue;
                k.fillRect(a - 90 * s, e - 70 * s, 180 * s, 70 * s);
                this.ting.push({
                    y: e,
                    r: boks,
                    mal: (m) => fjell(m, a, e, s, tilfeldig(a), true),
                });
            }
        // Krana i Danzig er et av byggverkene
        if (this.id !== 'danzig') {
            let terning = tilfeldig(7);
            for (const { x, y, mal } of saerpreg(c, this.id, () => terning(), [K, 0.72])) {
                const stor = this.id === 'luneburg' && y < 500;
                const [b2, h2] = stor ? [120, 76] : [22, 22];
                if (!fritt([x - b2, y - h2, x + b2, y + 4])) continue;
                k.fillRect(x - b2, y - h2, b2 * 2, h2 + 6);
                this.ting.push({
                    y,
                    r: [x - b2 - 24, y - h2 - 70, x + b2 + 24, y + 30],
                    mal: () => {
                        terning = tilfeldig(x + y);
                        mal();
                    },
                });
            }
        }
        const data = k.getImageData(0, 0, mask.width, mask.height).data;
        const les = (x: number, y: number) => {
            const [i, j] = [Math.round((x - u.x0) * M), Math.round((y - u.y0) * M)];
            if (i < 0 || j < 0 || i >= mask.width || j >= mask.height) return 1;
            const o = (j * mask.width + i) * 4;
            return data[o] > 90 ? 1 : data[o + 2] > 90 ? 2 : 0;
        };
        const ledig = (x: number, y: number, bred: number, hoy: number, sted: 0 | 2) => {
            for (const a of [-bred, 0, bred])
                for (const e of [2, -hoy / 2, -hoy]) if (les(x + a, y + e) !== sted) return false;
            return true;
        };
        const r = tilfeldig(91);
        const satt: P[] = [];
        const naer = (x: number, y: number, dx: number, dy: number) =>
            satt.some(([a, e]) => Math.abs(a - x) < dx && Math.abs(e - y) < dy);

        // Tomtene: tråkket jord
        plan.tomter.forEach(([x, y], i) =>
            this.ting.push({
                y: -9e3,
                r: [x - 60, y - 45, x + 60, y + 48],
                vis: (q) => i < q.tomter,
                mal: (c) => tomt(c, x, y, i),
            })
        );

        // Husene står langs gatene først, og så fylles kvartalene bak
        const hus: { x: number; y: number; n: number; v: number }[] = [];
        const [mx, my] = plan.torg;
        const legg = (x: number, y: number, bak: number) => {
            if (!ledig(x, y, 13, 20, 2) || naer(x, y, 31, 25)) return false;
            satt.push([x, y]);
            const langt = Math.hypot(x - mx, (y - my) * 1.4) / 900;
            hus.push({ x, y, n: langt * 0.9 + bak + r() * 0.5, v: r() });
            return true;
        };
        for (const g of plan.gater)
            for (const q of langs(g.p, 9))
                for (const s of [-1, 1]) {
                    const ned = Math.cos(q.v) * s;
                    const ut = g.b / 2 + 9 + Math.abs(Math.sin(q.v)) * 9;
                    legg(q.x - Math.sin(q.v) * s * ut, q.y + ned * ut + (ned > 0.5 ? 21 : 0), 0);
                }
        const [hx0, hy0, hx1, hy1] = this.ramme;
        for (let i = 0; i < 5200; i++) legg(hx0 + r() * (hx1 - hx0), hy0 + r() * (hy1 - hy0), 0.35);
        hus.sort((a, e) => a.n - e.n);
        const { rik } = plan;
        const tegl = this.husbilder(rik[1] ?? rik[0], plan.tak, 14);
        const teglrod = this.husbilder(rik[0], plan.tak, 10);
        const gamle = this.husbilder(
            plan.ung,
            plan.ung === 'telt' ? plan.tak : ['#8a5a2c', '#7a4c22', '#a07a3c'],
            12
        );
        const [hb, hh] = [46 * HUS, 50 * HUS];
        const traer = this.trebilder();
        hus.forEach(({ x, y, v }, i) => {
            const l = v < 0.4 ? teglrod[(v * 25) | 0] : tegl[((v - 0.4) * 23.3) | 0];
            const g = gamle[(v * 12) | 0];
            // Noen er store og noen små, og noen snur seg den andre veien
            const midt = Math.hypot(x - mx, y - my) < 260;
            const st = 0.86 + ((v * 97) % 1) * 0.3 + (midt ? 0.1 : 0);
            const snu = (v * 53) % 1 < 0.4 ? -1 : 1;
            this.hus.push({ x, y, st, snu });
            this.ting.push({
                y,
                r: [x - 30, y - 52, x + 30, y + 8],
                vis: (q) => i < q.antall,
                mal: (c) => {
                    c.save();
                    c.translate(x, y);
                    c.scale(st * snu, st);
                    c.drawImage(i < this.stein ? l : g, -hb / 2, -42 * HUS, hb, hh);
                    c.restore();
                },
            });
            // Der det ikke står hus ennå, er det av og til et tre i hagen
            const tom = (q: Bybilde) => i >= q.antall;
            if (v < 0.24) this.tre(traer, x, y, (v * 30) | 0, tom);
            else if (v < 0.62)
                this.ting.push({
                    y: y - 6,
                    r: [x - 18, y - 22, x + 18, y + 6],
                    vis: tom,
                    mal: (c) => hage(c, x, y, v),
                });
        });
        // Dyrene står samlet på et jorde, og trærne vokser rundt dem
        this.dyr = plan.dyr ?? [];
        if (!plan.dyr && plan.rundt !== 'sand')
            for (
                let i = 0, d = tilfeldig(this.id.length * 7);
                i < 700 && this.dyr.length < 9;
                i++
            ) {
                const [x, y] = [u.x0 + 120 + d() * (b - 240), u.y0 + 90 + d() * (h - 180)];
                if (
                    this.dyr.length % 3 === 0 &&
                    this.dyr.some((p) => Math.hypot(p[0] - x, p[1] - y) < 330)
                )
                    continue;
                if (!ledig(x - 20, y + 20, 74, 60, 0) || this.skog(x, y)) continue;
                if (naer(x, y, 90, 60) || this.utenfor(x, y) > 190) continue;
                this.dyr.push([x, y], [x + 36, y + 15], [x - 28, y + 24]);
                satt.push([x - 28, y + 24], [x, y], [x + 36, y + 15]);
            }
        const gran = plan.rundt === 'gran' || plan.rundt === 'fjell';
        for (let i = 0; i < 2600; i++) {
            const [x, y, t] = [u.x0 + r() * b, u.y0 + r() * h, r()];
            const skog = this.skog(x, y);
            const by = les(x, y) === 2;
            if (!ledig(x, y, 9, 10, by ? 2 : 0)) continue;
            if (naer(x, y, by ? 24 : skog ? 17 : 70, by ? 20 : skog ? 13 : 46)) continue;
            satt.push([x, y]);
            if (
                !by &&
                (plan.rundt === 'sand' || plan.rundt === 'eng' || plan.rundt === 'palmer') &&
                t > 0.3
            ) {
                const sand = plan.rundt !== 'eng';
                this.ting.push({
                    y,
                    r: [x - 24, y - 22, x + 28, y + 8],
                    mal: (m) => tust(m, x, y, sand, tilfeldig(i)),
                });
                continue;
            }
            this.tre(traer, x, y, gran ? 9 - ((t * t * 9) | 0) : skog ? (t * 9) | 0 : (t * 6) | 0);
        }
        this.muren((x, y) => vaatt(x, y));
        this.ting.sort((a, e) => a.y - e.y);
    }
    private tre(b: HTMLCanvasElement[], x: number, y: number, n: number, vis?: Ting['vis']) {
        this.ting.push({
            y,
            r: [x - 15, y - 34, x + 15, y + 6],
            vis,
            mal: (c) => c.drawImage(b[n % b.length], x - 15, y - 34, 30, 40),
        });
    }
    /** Pæler først, så stein med tårn, og til slutt den store porten. */
    private muren(vaat: (x: number, y: number) => boolean) {
        const { plan } = this;
        if (!plan.mur.length) return;
        const f = FARGER[plan.drakt];
        const [px, py] = plan.port;
        const veier = plan.gater.map((g) => ({ p: langs(g.p, 9), b: g.b / 2 + 5 }));
        const aapen = (x: number, y: number) =>
            (Math.abs(x - px) < 17 && Math.abs(y - py) < 30) ||
            vaat(x, y) ||
            veier.some((g) => g.p.some((q) => Math.hypot(q.x - x, q.y - y) < g.b));
        const pkt = langs(plan.mur, 9).map((q) => ({ ...q, aapen: aapen(q.x, q.y) }));
        for (const { x, y, v, aapen } of pkt) {
            if (aapen) continue;
            // Der muren går rett nedover, ser vi den ovenfra, og da er den bredere
            const bratt = Math.abs(Math.sin(v)) > 0.75;
            this.ting.push(
                {
                    y,
                    r: [x - 6, y - 24, x + 6, y + 4],
                    vis: (b) => b.mur === 1,
                    mal: (c) => paeler(c, x, y),
                },
                {
                    y,
                    r: [x - 6, y - 28, x + 6, y + 4],
                    vis: (b) => b.mur > 1,
                    mal: (c) => murbit(c, x, y, f, bratt),
                }
            );
        }
        for (let i = 8; i < pkt.length - 4; i += 17) {
            const { x, y } = pkt[i];
            if (Math.abs(x - px) < 60 || pkt.slice(i - 1, i + 2).some((q) => q.aapen)) continue;
            this.ting.push({
                y: y + 1,
                r: [x - 14, y - 66, x + 14, y + 6],
                vis: (b) => b.mur > 1,
                mal: (c) => taarn(c, x - 10, y + 3, 20, 38, 20, f.taarn),
            });
        }
        this.ting.push({
            y: py + 2,
            r: [px - 40, py - 100, px + 40, py + 10],
            vis: (b) => b.mur > 2,
            mal: (c) => port(c, px, py, f),
        });
    }
}
/** Fjellene rundt byene på Vestlandet, i enhetene fra byPlan.ts. */
const FJELL = [
    [780, 128, 1.05],
    [560, 138, 1.25],
    [1010, 142, 1.3],
    [1200, 176, 1.05],
    [330, 196, 1.45],
    [130, 300, 1.6],
    [1420, 210, 1.6],
    [380, 50, 1.3],
    [690, 30, 1.4],
    [900, 40, 1.3],
    [1160, 60, 1.5],
];
interface Farger {
    vegg: string;
    lys: string;
    mork: string;
    dyp: string;
    fuge: string;
    tak: string;
    /** Takene på tårnene i muren og på små hus. */
    taarn: string;
}
const FARGER: Record<Drakt, Farger> = {
    tegl: {
        vegg: '#c4573a',
        lys: '#cf6446',
        mork: '#b8523a',
        dyp: '#a94a30',
        fuge: '#9c3f28',
        tak: '#4f9080',
        taarn: '#a8412a',
    },
    stein: {
        vegg: '#bdb199',
        lys: '#d0c5ad',
        mork: '#aea189',
        dyp: '#a3967e',
        fuge: '#8a7d66',
        tak: '#56707c',
        taarn: '#9c4a30',
    },
    hvit: {
        vegg: '#f3ebd6',
        lys: '#fbf6e8',
        mork: '#e6dcc3',
        dyp: '#ddd1b4',
        fuge: '#c9bb99',
        tak: '#5f9183',
        taarn: '#7a5a34',
    },
    sand: {
        vegg: '#e0c48c',
        lys: '#ecd6a4',
        mork: '#d2b47a',
        dyp: '#c8a86c',
        fuge: '#a98a54',
        tak: '#c4623a',
        taarn: '#b8552f',
    },
};

/** Brønnen midt på torget, og kasser og tønner folk har satt fra seg. */
function bronn(c: C, x: number, y: number) {
    c.beginPath();
    c.ellipse(x + 3, y + 5, 17, 7, 0, 0, 7);
    c.fillStyle = 'rgba(46,26,8,.25)';
    c.fill();
    c.beginPath();
    c.ellipse(x, y - 5, 13, 6.5, 0, Math.PI, 0);
    c.lineTo(x + 13, y + 2);
    c.ellipse(x, y + 2, 13, 6.5, 0, 0, Math.PI);
    c.closePath();
    fyll(c, '#b9ad97', 1.4);
    c.beginPath();
    c.ellipse(x, y - 5, 9.5, 4.2, 0, 0, 7);
    fyll(c, '#3f6f7a', 1.1);
    c.beginPath();
    for (const a of [-12, 12]) {
        c.moveTo(x + a, y - 5);
        c.lineTo(x + a, y - 26);
    }
    strek(c, 3.2);
    strek(c, 1.8, '#a5713a');
    c.beginPath();
    c.moveTo(x - 17, y - 24);
    c.lineTo(x, y - 36);
    c.lineTo(x + 17, y - 24);
    c.closePath();
    fyll(c, '#8a5a2c', 1.3);
    for (const [a, b] of [
        [-176, 14],
        [-168, 19],
        [10, -42],
    ]) {
        c.beginPath();
        c.rect(x + a, y + b - 9, 9, 9);
        fyll(c, '#c08a4e', 1);
    }
    for (const [a, b] of [
        [22, -44],
        [-154, 16],
    ]) {
        c.beginPath();
        c.ellipse(x + a, y + b, 4.4, 5.6, 0, 0, 7);
        fyll(c, '#a5713a', 1);
    }
}
function tomt(c: C, x: number, y: number, n: number) {
    const r = tilfeldig(n * 31 + 9);
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.roundRect(-56, -40, 112, 84, 14);
    c.fillStyle = '#d2af74';
    c.fill();
    strek(c, 1.4, 'rgba(86,52,20,.5)');
    for (let i = 0; i < 18; i++) {
        c.beginPath();
        c.ellipse(-46 + r() * 92, -32 + r() * 68, 2 + r() * 4, 1.4, 0, 0, 7);
        c.fillStyle = r() > 0.5 ? 'rgba(110,70,28,.18)' : 'rgba(255,240,200,.3)';
        c.fill();
    }
    c.restore();
}
/** Kål og bønner i små bed, der det ikke er bygd hus ennå. */
function hage(c: C, x: number, y: number, v: number) {
    c.beginPath();
    c.roundRect(x - 15, y - 18, 30, 20, 3);
    fyll(c, v < 0.42 ? '#b3b06a' : '#c2ab6c', 0);
    strek(c, 0.8, 'rgba(86,60,24,.45)');
    c.beginPath();
    for (let i = 0; i < 3; i++) {
        c.moveTo(x - 12, y - 13.5 + i * 5.4);
        c.lineTo(x + 12, y - 13.5 + i * 5.4);
    }
    strek(c, 2.6, 'rgba(110,132,62,.75)');
}
function paeler(c: C, x: number, y: number) {
    for (const a of [-4.5, 0, 4.5]) {
        c.beginPath();
        c.moveTo(x + a - 2.2, y + 2);
        c.lineTo(x + a - 2.2, y - 14);
        c.lineTo(x + a, y - 18);
        c.lineTo(x + a + 2.2, y - 14);
        c.lineTo(x + a + 2.2, y + 2);
        c.closePath();
        fyll(c, a ? '#a5713a' : '#b98148', 0.9);
    }
}
function murbit(c: C, x: number, y: number, f: Farger, bratt: boolean) {
    if (bratt) {
        c.fillStyle = f.vegg;
        c.fillRect(x - 7, y - 19, 14, 21);
        c.fillStyle = 'rgba(255,236,196,.42)';
        c.fillRect(x - 5, y - 19, 10, 12);
        c.beginPath();
        for (const a of [-7, 7]) {
            c.moveTo(x + a, y - 19);
            c.lineTo(x + a, y + 2);
        }
        strek(c, 1.2, 'rgba(50,28,12,.75)');
        for (const a of [-9, 4]) {
            c.beginPath();
            c.rect(x + a, y - 22, 5, 5);
            fyll(c, f.lys, 0.9);
        }
        return;
    }
    c.fillStyle = f.vegg;
    c.fillRect(x - 5, y - 19, 10, 21);
    c.fillStyle = 'rgba(255,236,196,.42)';
    c.fillRect(x - 5, y - 19, 10, 4);
    c.beginPath();
    c.rect(x - 3.6, y - 24, 5, 6);
    fyll(c, f.lys, 1);
    c.beginPath();
    c.moveTo(x - 5, y - 19);
    c.lineTo(x + 5, y - 19);
    c.moveTo(x - 5, y + 2);
    c.lineTo(x + 5, y + 2);
    c.moveTo(x - 5, y - 8);
    c.lineTo(x + 1, y - 8);
    strek(c, 1, 'rgba(70,28,12,.8)');
}
/** Den store byporten. */
function port(c: C, x: number, y: number, f: Farger) {
    c.beginPath();
    c.rect(x - 24, y - 54, 48, 58);
    fyll(c, f.vegg, 1.6);
    c.beginPath();
    c.moveTo(x - 27, y - 54);
    c.quadraticCurveTo(x - 20, y - 84, x, y - 96);
    c.quadraticCurveTo(x + 20, y - 84, x + 27, y - 54);
    c.closePath();
    fyll(c, '#4b6470', 1.6);
    c.beginPath();
    c.moveTo(x - 10, y + 4);
    c.lineTo(x - 10, y - 14);
    c.arc(x, y - 14, 10, Math.PI, 0);
    c.lineTo(x + 10, y + 4);
    fyll(c, '#3a1d0c', 1.2);
    for (const e of [-44, -32])
        for (const a of [-18, -9, 0, 9, 18]) {
            c.beginPath();
            c.arc(x + a, y + e, 2.6, 0, 7);
            fyll(c, '#fbf1d6', 0.8);
        }
}

// --- De store byggverkene --------------------------------------------------------------

/** Plassen hvert byggverk tar, rundt punktet det står på. Der settes det ikke hus. */
export const VERKSTED: Record<Verkslag, [number, number, number, number]> = {
    raadhus: [-88, -64, 88, 14],
    kran: [-30, -40, 30, 10],
    hospital: [-66, -52, 66, 14],
    kirke: [-88, -72, 92, 14],
    mur: [-30, -40, 30, 20],
};

const boks = (c: C, x: number, y: number, b: number, h: number, f: string, s = 1.3) => {
    c.beginPath();
    c.rect(x, y - h, b, h);
    fyll(c, f, s);
};
const tak = (c: C, x: number, y: number, b: number, h: number, f: string, inn = 8) => {
    c.beginPath();
    c.moveTo(x - 3, y);
    c.lineTo(x + inn, y - h);
    c.lineTo(x + b - inn, y - h);
    c.lineTo(x + b + 3, y);
    c.closePath();
    fyll(c, f, 1.3);
    c.beginPath();
    for (let i = 1; i < 4; i++) {
        c.moveTo(x - 3 + (inn + 3) * (i / 4), y - h * (i / 4));
        c.lineTo(x + b + 3 - (inn + 3) * (i / 4), y - h * (i / 4));
    }
    strek(c, 0.6, 'rgba(20,20,20,.28)');
};
/** Et høyt, spisst vindu. */
const vindu = (c: C, x: number, y: number, b: number, h: number, f = '#5f8fa8') => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - h * 0.62);
    c.quadraticCurveTo(x, y - h * 0.86, x + b / 2, y - h);
    c.quadraticCurveTo(x + b, y - h * 0.86, x + b, y - h * 0.62);
    c.lineTo(x + b, y);
    c.closePath();
    fyll(c, f, 1);
};
const trappegavl = (c: C, x: number, y: number, b: number, h: number, f: string, n = 4) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - h * 0.55);
    for (let i = 0; i < n; i++) {
        const yy = y - h * 0.55 - (h * 0.45 * (i + 1)) / n;
        c.lineTo(x + (b / 2 / (n + 0.5)) * i, yy);
        c.lineTo(x + (b / 2 / (n + 0.5)) * (i + 1), yy);
    }
    for (let i = n - 1; i >= 0; i--) {
        const yy = y - h * 0.55 - (h * 0.45 * (i + 1)) / n;
        c.lineTo(x + b - (b / 2 / (n + 0.5)) * (i + 1), yy);
        c.lineTo(x + b - (b / 2 / (n + 0.5)) * i, yy);
    }
    c.lineTo(x + b, y);
    c.closePath();
    fyll(c, f, 1.4);
};
const spir = (c: C, x: number, y: number, b: number, h: number, topp: number, d: Farger) => {
    boks(c, x - b / 2, y, b, h, d.vegg, 1.2);
    c.beginPath();
    c.moveTo(x - b / 2 - 1.5, y - h);
    c.lineTo(x, y - h - topp);
    c.lineTo(x + b / 2 + 1.5, y - h);
    c.closePath();
    fyll(c, d.tak, 1.2);
    c.beginPath();
    c.moveTo(x, y - h - topp);
    c.lineTo(x + b / 2 + 1.5, y - h);
    c.lineTo(x + 0.6, y - h);
    c.closePath();
    c.fillStyle = 'rgba(10,30,30,.28)';
    c.fill();
};
const skygge = (c: C, b: number) => {
    c.beginPath();
    c.ellipse(4, 2, b, 7, 0, 0, 7);
    c.fillStyle = 'rgba(46,26,8,.28)';
    c.fill();
};

const VERKTEGN: Record<Verkslag, (c: C, trinn: number, f: Farger, plan: Storplan) => void> = {
    kirke: (c, n, f, plan) => {
        if (plan.kuppel) return kuppelkirke(c, n, f, plan.kuppel === 'moske');
        skygge(c, n ? 88 : 34);
        if (!n) {
            // Den gamle, lille trekirken
            boks(c, -20, 2, 42, 16, '#b98148');
            tak(c, -20, -14, 42, 14, '#7a4c22', 5);
            boks(c, -30, 3, 13, 26, '#a5713a');
            c.beginPath();
            c.moveTo(-32, -23);
            c.lineTo(-23.5, -46);
            c.lineTo(-15, -23);
            c.closePath();
            fyll(c, '#6b431c', 1.3);
            vindu(c, -10, -1, 5, 9);
            vindu(c, 6, -1, 5, 9);
            return;
        }
        // Koret mot øst, med små tårn mellom vinduene
        const ost = n > 1 ? 46 : 10;
        boks(c, ost, 4, 40, 44, f.vegg);
        tak(c, ost, -40, 40, 26, f.tak, 12);
        for (let i = 0; i < 3; i++) vindu(c, ost + 4 + i * 12, -2, 8, 32);
        c.beginPath();
        for (const x of [ost + 1, ost + 13.5, ost + 25.5, ost + 39]) {
            c.moveTo(x, 4);
            c.lineTo(x, -40);
        }
        strek(c, 2.4, f.fuge);
        if (n > 1) {
            // Sideskipet foran, og det høye midtskipet bak
            boks(c, -52, -10, 100, 40, f.vegg);
            tak(c, -52, -50, 104, 28, f.tak, 6);
            for (let i = 0; i < 6; i++) vindu(c, -44 + i * 15.5, -32, 8, 15);
            boks(c, -52, 5, 98, 24, f.lys);
            tak(c, -52, -19, 98, 10, f.tak, 4);
            for (let i = 0; i < 6; i++) vindu(c, -45 + i * 15.5, 1, 9, 17);
            // En liten, tynn spiss midt på taket
            spir(c, 14, -76, 5, 8, 22, f);
        } else {
            boks(c, -22, 4, 32, 26, f.lys);
            tak(c, -22, -22, 32, 12, '#a07a3c', 4);
        }
        if (n > 2 && !plan.toTaarn) {
            // Ett kraftig tårn foran
            spir(c, -62, 6, 34, 104, 66, f);
            for (const e of [22, 50, 78])
                for (const x of [-73, -58]) vindu(c, x, 2 - e, 8, 18, '#3a2417');
            vindu(c, -69, 6, 14, 20, '#3a1d0c');
        } else if (n > 2)
            for (const [x, y] of [
                [-46, -2],
                [-66, 6],
            ]) {
                spir(c, x, y, 24, 104, 62, f);
                for (const e of [18, 44, 70, 94]) {
                    vindu(c, x - 8, y - e, 6, 15, '#3a2417');
                    vindu(c, x + 2, y - e, 6, 15, '#3a2417');
                }
            }
        else if (n > 1) {
            boks(c, -74, 6, 26, 40, f.lys);
            vindu(c, -67, 4, 12, 24, '#3a1d0c');
        }
    },
    raadhus: (c, n, f, plan) => {
        skygge(c, n ? 78 : 30);
        if (!n) {
            boks(c, -26, 2, 52, 18, '#e9d6ad');
            tak(c, -26, -16, 52, 16, '#8a5a2c', 8);
            c.beginPath();
            for (const x of [-26, -13, 0, 13, 26]) {
                c.moveTo(x, 2);
                c.lineTo(x, -16);
            }
            strek(c, 1.6, '#5a3516');
            return;
        }
        if (!plan.hoyVegg) {
            // En stor sal med bratt tak, trapp opp til døra og et tårn med klokke
            boks(c, -52, 4, 96, 36, f.lys, 1.5);
            tak(c, -52, -32, 96, 32, f.taarn, 9);
            for (const x of [-46, -14, 18]) {
                trappegavl(c, x, -26, 22, 32, f.vegg, 3);
                vindu(c, x + 8, -34, 6, 11, '#fbf1d6');
            }
            for (let i = 0; i < 6; i++) if (i !== 2) vindu(c, -46 + i * 15, -11, 9, 15, '#fbf1d6');
            c.beginPath();
            for (let i = 0; i < 3; i++) c.rect(-20 - i * 2, 4 - i * 0 + i * 2, 14 + i * 4, 2.4);
            fyll(c, '#d8c7a0', 0.8);
            vindu(c, -18, 4, 10, 22, '#3a1d0c');
            if (n > 1) {
                spir(c, 58, 6, 24, 78, 34, f);
                vindu(c, 53, 4, 10, 18, '#3a1d0c');
                vindu(c, 54, -28, 8, 14, '#fbf1d6');
                c.beginPath();
                c.arc(58, -58, 7.5, 0, 7);
                fyll(c, '#fbf1d6', 1.3);
                c.beginPath();
                c.moveTo(58, -63);
                c.lineTo(58, -58);
                c.lineTo(62, -56);
                strek(c, 1.3);
            }
            return;
        }
        // Den høye veggen med runde hull som vinden blåser gjennom, og tynne tårn
        boks(c, -44, 2, 88, 58, f.dyp, 1.5);
        for (const x of [-26, 0, 26]) {
            c.beginPath();
            c.arc(x, -42, 7, 0, 7);
            fyll(c, '#c9dbe0', 1.3);
        }
        for (let i = 0; i < 6; i++) vindu(c, -38 + i * 13.2, -16, 8, 15, '#fbf1d6');
        for (const x of [-44, -14, 14, 44]) spir(c, x, 2, 7, 64, 22, f);
        // Buegangen foran, der folk handlet
        boks(c, -44, 8, 88, 17, '#e4d3ac', 1.2);
        for (let i = 0; i < 7; i++) {
            c.beginPath();
            c.moveTo(-40 + i * 12.2, 8);
            c.lineTo(-40 + i * 12.2, 0);
            c.arc(-36 + i * 12.2, 0, 4, Math.PI, 0);
            c.lineTo(-32 + i * 12.2, 8);
            fyll(c, '#5a3516', 0.8);
        }
        if (n > 1) {
            boks(c, 44, 8, 36, 34, f.mork, 1.3);
            tak(c, 44, -26, 36, 18, f.tak, 6);
            for (let i = 0; i < 3; i++) vindu(c, 49 + i * 10, -8, 6, 13, '#fbf1d6');
            c.beginPath();
            c.arc(62, 4, 6, Math.PI, 0);
            c.lineTo(68, 8);
            c.lineTo(56, 8);
            c.closePath();
            fyll(c, '#3a1d0c', 1);
        }
    },
    hospital: (c, n, f) => {
        skygge(c, n ? 62 : 22);
        if (!n) {
            // En urtehage
            for (let i = 0; i < 4; i++) {
                c.beginPath();
                c.roundRect(-34 + i * 17, -14, 13, 18, 3);
                fyll(c, i % 2 ? '#8da05a' : '#a9b56a', 1);
            }
            return;
        }
        if (n > 1) {
            boks(c, -20, -8, 82, 26, f.mork);
            tak(c, -20, -34, 82, 26, f.taarn, 6);
        }
        for (const [x, b, h] of [
            [-50, 30, 46],
            [14, 30, 46],
            [-20, 34, 58],
        ])
            trappegavl(c, x, 4, b, h, x === -20 ? f.vegg : f.lys, 3);
        for (const x of [-43, -13, 21]) {
            vindu(c, x, -6, 6, 17, '#fbf1d6');
            vindu(c, x + 10, -6, 6, 17, '#fbf1d6');
        }
        c.beginPath();
        c.moveTo(-7, 4);
        c.lineTo(-7, -2);
        c.arc(-3, -2, 4, Math.PI, 0);
        c.lineTo(1, 4);
        fyll(c, '#3a1d0c', 1);
        if (n > 1) for (const x of [-52, -21, 15, 45]) spir(c, x, 4, 6, 56, 36, f);
    },
    kran: (c, n, f, plan) => {
        skygge(c, n ? 24 : 9);
        if (!n) {
            // Bare en påle med en trinse
            c.beginPath();
            c.moveTo(0, 2);
            c.lineTo(0, -26);
            c.lineTo(15, -32);
            strek(c, 4.4);
            strek(c, 2.6, '#a5713a');
            return;
        }
        const st = n > 1 ? 1.2 : 1;
        c.scale(st, st);
        if (plan.kran === 'port') {
            // Krana i Danzig: to runde tårn av tegl med den høye trekassa imellom
            for (const x of [-30, 12]) boks(c, x, 5, 20, 34, f.vegg, 1.4);
            c.beginPath();
            c.moveTo(-20, 5);
            c.lineTo(-17, -70);
            c.lineTo(34, -76);
            c.lineTo(34, -64);
            c.lineTo(20, -60);
            c.lineTo(20, -26);
            c.lineTo(12, -26);
            c.lineTo(12, 5);
            c.closePath();
            fyll(c, '#7a4c22', 1.5);
            c.beginPath();
            c.moveTo(-19, -69);
            c.lineTo(2, -90);
            c.lineTo(38, -76);
            c.closePath();
            fyll(c, '#8c3a22', 1.5);
            c.beginPath();
            for (let y = -58; y < 0; y += 11) {
                c.moveTo(-17, y);
                c.lineTo(12, y);
            }
            strek(c, 0.7, 'rgba(30,14,4,.55)');
            return;
        }
        if (plan.kran === 'vippe') {
            // En stolpe med skråstag, som den lange armen vipper på
            c.beginPath();
            for (const x of [-15, 15]) {
                c.moveTo(x, 4);
                c.lineTo(0, -40);
            }
            c.moveTo(0, 6);
            c.lineTo(0, -44);
            c.moveTo(-9, -12);
            c.lineTo(9, -12);
            strek(c, 5, SEPIA);
            strek(c, 3, '#a5713a');
            return;
        }
        boks(c, -16, 4, 32, 34, '#a5713a', 1.5);
        c.beginPath();
        for (let x = -11; x < 16; x += 5.4) {
            c.moveTo(x, 4);
            c.lineTo(x, -30);
        }
        strek(c, 0.7, 'rgba(40,20,6,.5)');
        tak(c, -18, -30, 36, 24, f.taarn, 13);
    },
    mur: () => {},
};
/** Et hvelvet tak med lys side og mørk side. */
function kuppel(c: C, x: number, y: number, r: number, f: string, hoy = 1) {
    c.beginPath();
    c.ellipse(x, y, r, r * hoy, 0, Math.PI, 0);
    c.closePath();
    fyll(c, f, 1.6);
    c.save();
    c.clip();
    c.beginPath();
    c.ellipse(x + r * 0.62, y, r * 0.7, r * hoy * 1.1, 0, 0, 7);
    c.fillStyle = 'rgba(40,24,10,.24)';
    c.fill();
    c.restore();
    c.beginPath();
    for (const u of [-0.5, 0, 0.5]) {
        c.moveTo(x + r * u, y);
        c.quadraticCurveTo(x + r * u * 1.1, y - r * hoy * 0.75, x, y - r * hoy);
    }
    strek(c, 0.8, 'rgba(40,24,10,.45)');
}
/** Kirken med kuppel, slik de bygde den i øst, eller en moské med kuppel og firkantet tårn. */
function kuppelkirke(c: C, n: number, f: Farger, moske: boolean) {
    skygge(c, n ? 84 : 32);
    const tak = moske ? '#5f9183' : f.vegg === FARGER.sand.vegg ? '#c4623a' : '#8a9aa0';
    const buer = (x: number, y: number, antall: number, b: number, h: number) => {
        for (let i = 0; i < antall; i++) vindu(c, x + i * b, y, b * 0.6, h, '#4a3320');
    };
    const pynt = (x: number, y: number) => {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y - 11);
        if (!moske) {
            c.moveTo(x - 4, y - 7);
            c.lineTo(x + 4, y - 7);
        }
        strek(c, 2, '#b8860b');
        if (!moske) return;
        c.beginPath();
        c.arc(x, y - 14, 4, 0.6, 4.6);
        strek(c, 1.8, '#d8a531');
    };
    if (!n) {
        boks(c, -26, 4, 52, 22, f.lys);
        kuppel(c, 0, -18, 14, tak, 0.8);
        buer(-20, 0, 4, 12, 11);
        return;
    }
    // Salen
    boks(c, -72, 4, 132, 34, f.vegg);
    c.beginPath();
    c.rect(-75, -34, 138, 6);
    fyll(c, f.lys, 1.4);
    buer(-66, 2, 9, 14.4, 22);
    if (n > 1) {
        boks(c, -36, -32, 62, 20, f.lys);
        buer(-31, -35, 5, 11.6, 11);
        kuppel(c, -5, -52, 30, tak, 0.92);
        pynt(-5, -79);
        for (const x of [-56, 45]) kuppel(c, x, -33, 13, tak, 0.85);
    }
    if (n > 2) {
        // Tårnet ved siden av
        boks(c, 58, 7, 27, 104, f.lys);
        for (const e of [24, 50, 76]) buer(63, 7 - e, 2, 10, 15);
        c.beginPath();
        for (const y of [-14, -40, -66]) c.rect(56, y, 31, 4);
        fyll(c, f.mork, 1.2);
        if (moske) {
            boks(c, 64, -97, 15, 22, f.vegg);
            kuppel(c, 71.5, -119, 8, tak, 1.1);
            pynt(71.5, -127);
        } else {
            c.beginPath();
            c.moveTo(55, -97);
            c.lineTo(71.5, -138);
            c.lineTo(88, -97);
            c.closePath();
            fyll(c, f.taarn, 1.6);
            pynt(71.5, -137);
        }
    }
}
/** Byggverket slik det står nå. */
export function tegnVerk(c: C, by: string, slag: Verkslag, trinn: number, px: number) {
    if (slag === 'mur') return;
    const plan = STORPLAN[by];
    // Byer med like byggverk deler bildene
    const n = `verk-${slag}-${trinn}-${plan.drakt}-${plan.toTaarn}-${plan.kuppel}-${plan.hoyVegg}-${plan.kran}`;
    bilde(c, n, 100, px, (k) => VERKTEGN[slag](k, trinn, FARGER[plan.drakt], plan), 178);
}
/** Høyden på det som står, før det første trinnet er ferdig og etter hvert av dem. */
export const TOPP: Record<Verkslag, number[]> = {
    kirke: [46, 66, 104, 168],
    raadhus: [34, 88, 88],
    hospital: [18, 62, 98],
    kran: [34, 54, 65],
    mur: [12, 24, 30, 30],
};
const HOYDE: Record<Verkslag, number[]> = {
    kirke: [70, 82, 172],
    raadhus: [92, 92],
    hospital: [62, 100],
    kran: [58, 68],
    mur: [30, 30, 30],
};
/** Et byggverk under arbeid: det nye vokser opp bak stillaset. */
export function tegnStillas(
    c: C,
    by: string,
    slag: Verkslag,
    trinn: number,
    del: number,
    px: number
) {
    const h = HOYDE[slag][trinn];
    const b = slag === 'kirke' ? 78 : slag === 'kran' ? 22 : slag === 'mur' ? 34 : 54;
    tegnVerk(c, by, slag, trinn, px);
    const { drakt } = STORPLAN[by];
    if (slag !== 'mur') {
        c.save();
        c.beginPath();
        c.rect(-100, 12 - (h + 14) * del, 200, 200);
        c.clip();
        tegnVerk(c, by, slag, trinn + 1, px);
        c.restore();
    }
    bilde(
        c,
        `stillas-${slag}-${trinn}-${drakt}`,
        100,
        px,
        (k) => {
            k.beginPath();
            const topp = -h * 0.86;
            for (let x = -b; x <= b; x += b / 3) {
                k.moveTo(x, 8);
                k.lineTo(x, topp);
            }
            for (let y = -8; y > topp; y -= 17) {
                k.moveTo(-b - 4, y);
                k.lineTo(b + 4, y);
            }
            strek(k, 2.6, SEPIA);
            strek(k, 1.3, '#c99557');
            // Stein og planker på bakken
            for (let i = 0; i < 6; i++)
                boks(k, b - 6 + (i % 3) * 7, 14 - ((i / 3) | 0) * 5, 7, 5, FARGER[drakt].vegg, 0.8);
        },
        178
    );
}
/** Bommen på krana, som svinger ut over skipet med en tønne. */
export function tegnBom(c: C, by: string, trinn: number, ur: number, laster: boolean) {
    const st = trinn > 1 ? 1.2 : 1;
    const sving = laster ? Math.sin(ur * 0.9) : -0.5;
    const tau = laster ? 20 + 13 * Math.sin(ur * 1.8 + 1) : 10;
    c.save();
    c.scale(st, st);
    if (STORPLAN[by].kran === 'port') {
        // Her henger tauet rett ned fra toppen
        c.beginPath();
        c.moveTo(29, -64);
        c.lineTo(29, -46 + tau);
        strek(c, 1.3);
        c.beginPath();
        c.ellipse(29, -41 + tau, 4.2, 5.4, 0, 0, 7);
        fyll(c, '#c98f4e', 1.2);
        c.restore();
        return;
    }
    c.translate(0, -44);
    const [x, y] = [28 + sving * 12, -12 + sving * 3];
    c.beginPath();
    c.moveTo(-14, 8);
    c.lineTo(x, y);
    strek(c, 5, SEPIA);
    strek(c, 3, '#b98148');
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y + tau);
    strek(c, 1.2);
    c.beginPath();
    c.ellipse(x, y + tau + 5, 4.2, 5.4, 0, 0, 7);
    fyll(c, '#c98f4e', 1.2);
    c.restore();
}

/** En flat pram som frakter vogna over vannet. */
export function tegnFlaate(c: C) {
    c.beginPath();
    c.ellipse(0, 13, 48, 9, 0, 0, 7);
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fill();
    c.beginPath();
    c.moveTo(-44, 3);
    c.lineTo(44, 3);
    c.lineTo(38, 14);
    c.lineTo(-38, 14);
    c.closePath();
    fyll(c, '#a9773a', 1.6);
    c.beginPath();
    c.moveTo(-41, 8);
    c.lineTo(41, 8);
    strek(c, 1, 'rgba(40,20,6,.55)');
}

// --- Livet i byen -------------------------------------------------------------------------

/** En person sett litt ovenfra. Den som bærer noe, har det over hodet. */
export function tegnFolk(c: C, farge: string, px: number, barn = false) {
    const s = barn ? 0.44 : 0.62;
    c.save();
    c.scale(s, s);
    bilde(
        c,
        `folk-${farge}`,
        11,
        px * s,
        (k) => {
            k.translate(0, 12);
            k.beginPath();
            k.ellipse(0, 1, 6, 2.4, 0, 0, 7);
            k.fillStyle = 'rgba(40,20,4,.32)';
            k.fill();
            k.beginPath();
            k.moveTo(-5.5, 0);
            k.quadraticCurveTo(-5, -13, 0, -14);
            k.quadraticCurveTo(5, -13, 5.5, 0);
            k.closePath();
            fyll(k, farge, 1.7);
            k.beginPath();
            k.arc(0, -17, 4.2, 0, 7);
            fyll(k, '#f0cfa0', 1.7);
        },
        24
    );
    c.restore();
}
/** En bod på torget med varen den selger. Vises bare når varen faktisk finnes på lageret. */
export function tegnBod(c: C, vare: SildVare, n: number, px: number) {
    bilde(
        c,
        `bod-${vare}-${n % 3}`,
        20,
        px,
        (k) => {
            const f = ['#b3301e', '#2f6f92', '#c98a2c'][n % 3];
            k.beginPath();
            k.ellipse(1, 9, 14, 3, 0, 0, 7);
            k.fillStyle = 'rgba(46,26,8,.3)';
            k.fill();
            boks(k, -11, 8, 22, 8, '#b98148', 1.1);
            k.beginPath();
            k.moveTo(-11, 0);
            k.lineTo(-11, -10);
            k.moveTo(11, 0);
            k.lineTo(11, -10);
            strek(k, 1.5);
            for (let i = 0; i < 6; i++) {
                k.beginPath();
                k.moveTo(-9 + i * 3, -16);
                k.lineTo(-6 + i * 3, -16);
                k.lineTo(-13 + (i + 1) * 4.33, -8);
                k.lineTo(-13 + i * 4.33, -8);
                k.closePath();
                fyll(k, i % 2 ? '#fff6df' : f, 0.8);
            }
            k.translate(0, 1);
            tegnSildvare(k, vare, 6);
        },
        22
    );
}
/** En ku eller en sau på enga. */
export function tegnDyr(c: C, slag: 'ku' | 'sau', px: number) {
    bilde(c, `dyr-${slag}`, 13, px, (k) => {
        const ku = slag === 'ku';
        k.beginPath();
        k.ellipse(1, 6, 9, 2.2, 0, 0, 7);
        k.fillStyle = 'rgba(46,26,8,.26)';
        k.fill();
        k.beginPath();
        for (const x of [-5, -2.5, 3, 5.5]) {
            k.moveTo(x, 1);
            k.lineTo(x, 6);
        }
        strek(k, 1.6);
        k.beginPath();
        k.ellipse(0, -1, ku ? 8 : 6.6, ku ? 4.4 : 4.8, 0, 0, 7);
        fyll(k, ku ? '#9c5f34' : '#fbf3e0', 1.3);
        if (ku) {
            k.beginPath();
            k.ellipse(1, -1.6, 3, 2, 0.4, 0, 7);
            k.fillStyle = '#f8ecd2';
            k.fill();
        }
        k.beginPath();
        k.ellipse(-8.4, -3, 2.8, 2.3, 0.5, 0, 7);
        fyll(k, ku ? '#8a5028' : '#4a3a2c', 1.1);
    });
}
/** Merket som viser hva bygget lager. */
export function tegnRing(c: C, vare: SildVare, px: number) {
    bilde(c, `tomtring-${vare}`, 18, px, (k) => {
        k.beginPath();
        k.arc(0, 0, 14, 0, 7);
        k.fillStyle = '#fffdf6';
        k.fill();
        strek(k, 5, '#2a1606');
        strek(k, 3, '#e8d3a4');
        tegnSildvare(k, vare, 8.4);
    });
}
/** Hammeren over et byggverk som kan settes i gang. */
export function tegnHammer(c: C, px: number, valgt: boolean) {
    bilde(c, `hammer-${valgt}`, 21, px, (k) => {
        k.beginPath();
        k.arc(0, 0, 17, 0, 7);
        fyll(k, valgt ? '#ffe08a' : '#ffc928', 2.4);
        k.rotate(0.7);
        k.beginPath();
        k.moveTo(0, 10);
        k.lineTo(0, -5);
        strek(k, 4.6);
        strek(k, 2.4, '#b98148');
        k.beginPath();
        k.roundRect(-7.5, -10, 15, 6.5, 1.6);
        fyll(k, '#6f7f88', 1.5);
    });
}
