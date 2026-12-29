// Det eleven ser i et sjøslag. Reglene står i sjoslag.ts, her er bare bildet og fingrene.
// Feltet ses litt skrått ovenfra: det er bredere enn det er dypt. På en telefon som står, ligger elevens skip nederst.
import type { Punkt } from '../lerret';
import {
    malHorisont,
    type Sjofolk,
    SKROG,
    tegnIld,
    tegnKriger,
    tegnKrigsskip,
    tegnVimpel,
} from './kampTegn';
import {
    FELT,
    finn,
    inne,
    lenket,
    rekkevidde,
    type Slag,
    type Slaghendelse,
    type Slagskip,
    slagsteg,
} from './sjoslag';

type C = CanvasRenderingContext2D;
const STEG = 1 / 30;
const mellom = (a: number, b: number) => a + Math.random() * (b - a);
const klemt = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

interface Bit {
    slag: 'draape' | 'flis' | 'roeyk' | 'kalk' | 'gnist';
    x: number;
    y: number;
    vx: number;
    vy: number;
    g: number;
    t: number;
    liv: number;
    r: number;
    v: number;
}
interface Pil {
    a: Punkt;
    b: Punkt;
    t: number;
    varer: number;
    kule: boolean;
}
interface Syn {
    x: number;
    y: number;
    /** Hvilken vei baugen peker på skjermen, og hvor langt skipet er snudd. */
    snu: number;
    vendt: number;
    /** Sekunder siden det gikk ut av slaget. */
    ute: number;
    rist: number;
}

export class Slagbilde {
    readonly s: Slag;
    /** Styrer admiralen for eleven? */
    auto = false;
    /** Skipet eleven har valgt, og det som dras akkurat nå. */
    valgt: number | null = null;
    private grep: { id: number; fra: Punkt; naa: Punkt; dratt: boolean } | null = null;
    /** Sekunder siden bildet kom fram. Slaget begynner først når skiltet er borte. */
    tid = 0;
    /** Sekunder siden slaget ble avgjort. */
    slutt = 0;
    private rest = 0;
    private syn = new Map<number, Syn>();
    private biter: Bit[] = [];
    private piler: Pil[] = [];
    private bak: HTMLCanvasElement | null = null;
    private w = 1;
    private h = 1;
    private dpr = 1;
    private staar = false;
    /** Kameraet går nærmere når flåtene er samlet. */
    private kam = { x: 0, y: 0, z: 1 };
    /** Rammen rundt feltet i piksler, og hvor store skipene er. */
    private felt = { x: 0, y: 0, b: 1, h: 1 };
    private st = 1;
    private readonly folk: [Sjofolk, Sjofolk];
    private readonly rolig: boolean;
    private readonly fro: number;

    constructor(s: Slag, mot: Sjofolk, rolig: boolean) {
        this.s = s;
        this.folk = ['du', mot];
        this.rolig = rolig;
        this.fro = s.fro % 1000;
        // Var slaget i gang da spillet ble lagret, går det rett videre
        if (s.tid > 0) this.tid = 1.2;
    }

    // --- Skjermen --------------------------------------------------------------------------

    private tilpass(w: number, h: number, dpr: number) {
        if (w === this.w && h === this.h && this.bak) return;
        [this.w, this.h, this.dpr] = [w, h, dpr];
        this.staar = h > w;
        const lav = h / dpr < 480;
        const topp = (this.staar ? 190 : lav ? 130 : 168) * dpr;
        const bunn = (this.staar ? 200 : lav ? 60 : 100) * dpr;
        const side = (this.staar ? 24 : 44) * dpr;
        this.felt = { x: side, y: topp, b: w - side * 2, h: h - topp - bunn };
        const { b, h: hh } = this.felt;
        this.st = this.staar
            ? klemt(Math.min(b / 560, hh / 860) * 1.12, 0.56 * dpr, 1.5 * dpr)
            : klemt(Math.min(b / FELT.b, (hh / FELT.h) * 1.85), 0.5 * dpr, 1.6 * dpr);
        this.malBak();
        this.syn.clear();
        this.kam = { x: 0, y: 0, z: 1 };
    }
    /** Fra slagfeltet til piksler i lerretet. */
    private px(x: number, y: number): Punkt {
        const f = this.felt;
        return this.staar
            ? { x: f.x + (y / FELT.h) * f.b, y: f.y + (1 - x / FELT.b) * f.h }
            : { x: f.x + (x / FELT.b) * f.b, y: f.y + (y / FELT.h) * f.h };
    }
    private fraPx(p: Punkt): Punkt {
        const f = this.felt;
        const [u, v] = [(p.x - f.x) / f.b, (p.y - f.y) / f.h];
        const [x, y] = this.staar ? [1 - v, u] : [u, v];
        return { x: klemt(x, 0.02, 0.98) * FELT.b, y: klemt(y, 0.04, 0.96) * FELT.h };
    }
    /** Fra piksler på skjermen til bildet slik det er før kameraet går nærmere. */
    private bakKam(p: Punkt): Punkt {
        const { x, y, z } = this.kam;
        return { x: (p.x - x) / z, y: (p.y - y) / z };
    }
    private flyttKam(dt: number) {
        const { w, h, st, felt: f, kam } = this;
        let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
        for (const x of this.s.skip) {
            const v = this.syn.get(x.id);
            if (!v || (!inne(x) && v.ute > 1.5)) continue;
            [x0, x1] = [Math.min(x0, v.x - 75 * st), Math.max(x1, v.x + 75 * st)];
            [y0, y1] = [Math.min(y0, v.y - 95 * st), Math.max(y1, v.y + 30 * st)];
        }
        const topp = f.y - 60 * st;
        const plass = f.y + f.h + 24 * st - topp;
        // Mens eleven peker ut et mål, ligger kameraet i ro
        if (this.grep) return;
        const z =
            this.rolig || x1 < x0 || this.tid < 2.1
                ? 1
                : klemt(Math.min((w * 0.94) / (x1 - x0), plass / (y1 - y0)), 1, w < h ? 2.2 : 1.7);
        const k = Math.min(1, dt * 1.1);
        kam.z += (z - kam.z) * k;
        const [mx, my] = z === 1 ? [w / 2, h / 2] : [(x0 + x1) / 2, (y0 + y1) / 2];
        const tx = klemt(w / 2 - mx * kam.z, w - w * kam.z, 0);
        const ty = klemt((z === 1 ? h / 2 : topp + plass / 2) - my * kam.z, h - h * kam.z, 0);
        kam.x = klemt(kam.x + (tx - kam.x) * k, w - w * kam.z, 0);
        kam.y = klemt(kam.y + (ty - kam.y) * k, h - h * kam.z, 0);
    }
    /** Retningen vinden blåser på skjermen. */
    get vind() {
        const a = this.px(0, 0);
        const b = this.px(Math.cos(this.s.vind) * 100, Math.sin(this.s.vind) * 100);
        return Math.atan2(b.y - a.y, b.x - a.x);
    }
    private malBak() {
        const l = (this.bak ??= document.createElement('canvas'));
        const { w, h, dpr } = this;
        [l.width, l.height] = [w, h];
        const c = l.getContext('2d')!;
        const y = this.felt.y - (this.staar || h / dpr < 480 ? 40 : 66) * dpr;
        const himmel = c.createLinearGradient(0, 0, 0, y);
        himmel.addColorStop(0, '#d9c48e');
        himmel.addColorStop(1, '#f7ebc9');
        c.fillStyle = himmel;
        c.fillRect(0, 0, w, y + 2);
        let n = this.fro + 11;
        const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
        // Skyer i blekk
        c.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
            const [x, yy, s] = [r() * w, y * (0.25 + r() * 0.4), (22 + r() * 26) * dpr];
            c.beginPath();
            c.moveTo(x - s * 1.6, yy);
            for (const [a, b] of [
                [-0.9, 0.5],
                [0, 0.8],
                [0.9, 0.5],
            ])
                c.quadraticCurveTo(x + (a - 0.35) * s, yy - b * s, x + (a + 0.6) * s, yy - 2);
            c.closePath();
            c.fillStyle = 'rgba(255,250,232,.75)';
            c.fill();
        }
        malHorisont(c, w, y, dpr * (this.staar ? 0.8 : 1), this.fro);
        const sjo = c.createLinearGradient(0, y, 0, h);
        sjo.addColorStop(0, '#a9cbbd');
        sjo.addColorStop(0.18, '#7db3a9');
        sjo.addColorStop(1, '#33747c');
        c.fillStyle = sjo;
        c.fillRect(0, y, w, h - y);
        c.fillStyle = 'rgba(56,34,15,.4)';
        c.fillRect(0, y - dpr * 0.5, w, dpr * 1.2);
        // Bølgene er tettere og mindre langt unna
        for (let i = 0; i < 420; i++) {
            const u = r() ** 1.5;
            const [x, yy] = [r() * w, y + 5 * dpr + u * (h - y)];
            const s = (4 + u * 17) * dpr;
            c.beginPath();
            c.moveTo(x - s, yy);
            c.quadraticCurveTo(x - s * 0.5, yy - s * 0.32, x, yy);
            c.quadraticCurveTo(x + s * 0.5, yy - s * 0.32, x + s, yy);
            const lys = r() < 0.5;
            c.strokeStyle = lys ? 'rgba(236,248,236,.34)' : 'rgba(18,58,66,.3)';
            c.lineWidth = (0.8 + u * 1.1) * dpr;
            c.stroke();
        }
    }

    // --- Fingrene --------------------------------------------------------------------------

    private naermest(p: Punkt, side: 0 | 1, maks: number) {
        let best: Slagskip | null = null;
        for (const x of this.s.skip) {
            const v = this.syn.get(x.id);
            if (x.side !== side || !inne(x) || !v) continue;
            const l = Math.hypot(v.x - p.x, v.y - 18 * this.st - p.y);
            if (l < maks) [best, maks] = [x, l];
        }
        return best;
    }
    private get rekker() {
        return Math.max(34 * this.dpr, 46 * this.st);
    }
    trykk(q: Punkt) {
        const p = this.bakKam(q);
        if (this.s.ferdig !== undefined || this.auto) return;
        const mitt = this.naermest(p, 0, this.rekker);
        if (mitt) this.grep = { id: mitt.id, fra: p, naa: p, dratt: false };
        else if (this.valgt !== null) {
            this.ordre(this.valgt, p);
            this.valgt = null;
        }
    }
    dra(q: Punkt) {
        const g = this.grep;
        if (!g) return;
        const p = this.bakKam(q);
        g.naa = p;
        if (Math.hypot(p.x - g.fra.x, p.y - g.fra.y) > 14 * this.dpr) g.dratt = true;
    }
    /** Gir sant når et skip fikk en ny ordre. */
    slipp(q: Punkt) {
        const p = this.bakKam(q);
        const g = this.grep;
        this.grep = null;
        if (!g) return false;
        if (!g.dratt) {
            this.valgt = this.valgt === g.id ? null : g.id;
            return false;
        }
        this.valgt = null;
        this.ordre(g.id, p);
        return true;
    }
    pekerPaa(p: Punkt) {
        return !!this.grep || !!this.naermest(this.bakKam(p), 0, this.rekker);
    }
    private ordre(id: number, p: Punkt) {
        const x = finn(this.s, id);
        if (!x || !inne(x)) return;
        const mot = this.naermest(p, 1, this.rekker * 1.3);
        delete x.sted;
        delete x.maal;
        if (mot) x.maal = mot.id;
        else x.sted = this.fraPx(p);
    }

    // --- Tida ------------------------------------------------------------------------------

    /** Lar slaget gå, og gir tilbake det som skjedde. */
    steg(dt: number): Slaghendelse[] {
        this.tid += dt;
        const ut: Slaghendelse[] = [];
        if (this.s.ferdig !== undefined) this.slutt += dt;
        else if (this.tid > 2.1) {
            this.rest += Math.min(dt, 0.1);
            while (this.rest >= STEG) {
                slagsteg(this.s, STEG, ut, [this.auto, true]);
                this.rest -= STEG;
            }
        }
        for (const h of ut) this.vis(h);
        return ut;
    }
    /** Det eleven gjorde utenom tida, som et knep, får også sitt bilde. */
    vis(h: Slaghendelse) {
        if (h.type === 'piler' || h.type === 'kanon') {
            const [a, b] = [this.syn.get(h.fra), this.syn.get(h.til)];
            if (!a || !b) return;
            const s = this.st;
            const n = h.type === 'kanon' ? 2 : 6;
            for (let i = 0; i < n; i++)
                this.piler.push({
                    a: { x: a.x + mellom(-22, 22) * s, y: a.y - mellom(18, 34) * s },
                    b: { x: b.x + mellom(-34, 34) * s, y: b.y + mellom(-30, 10) * s },
                    t: -i * 0.05 - mellom(0, 0.05),
                    varer: 0.42 + h.lengde / 700,
                    kule: h.type === 'kanon',
                });
            if (h.type === 'kanon') this.spre('roeyk', a.x, a.y - 22 * s, 9, 46);
            return;
        }
        if (h.type === 'knep') {
            if (h.knep !== 'kalk') return;
            for (const x of this.s.skip) {
                const v = this.syn.get(x.id);
                if (v && x.blind) this.spre('kalk', v.x, v.y - 30 * this.st, 26, 60);
            }
            return;
        }
        const v = this.syn.get(h.skip);
        if (!v) return;
        if (h.type === 'krok') {
            const m = h.av === undefined ? v : (this.syn.get(h.av) ?? v);
            const [x, y] = [(v.x + m.x) / 2, (v.y + m.y) / 2];
            this.spre('flis', x, y - 10 * this.st, 16, 150);
            this.spre('draape', x, y, 16, 120);
            v.rist = m.rist = 1;
        } else if (h.type === 'sunket') this.spre('draape', v.x, v.y, 34, 170);
        else if (h.type === 'tatt') this.spre('flis', v.x, v.y - 20 * this.st, 12, 110);
    }
    private spre(slag: Bit['slag'], x: number, y: number, n: number, kraft: number) {
        if (this.rolig) n = Math.ceil(n / 5);
        const s = this.st;
        for (let i = 0; i < n && this.biter.length < 260; i++) {
            const a = mellom(0, Math.PI * 2);
            const f = kraft * mellom(0.25, 1) * s;
            const lett = slag === 'roeyk' || slag === 'kalk';
            this.biter.push({
                slag,
                x,
                y,
                vx: Math.cos(a) * f,
                vy: Math.sin(a) * f * 0.6 - (lett ? 0 : kraft * 0.9 * s),
                g: lett ? -14 * s : 420 * s,
                t: 0,
                liv: lett ? mellom(1.2, 2.4) : mellom(0.45, 0.95),
                r: (lett ? mellom(7, 15) : mellom(1.6, 3.4)) * s,
                v: mellom(-9, 9),
            });
        }
    }

    // --- Bildet ----------------------------------------------------------------------------

    /** Hvor skipene er på skjermen. De glir mykt, og de som slåss, ligger side om side. */
    private plasser(dt: number) {
        const { s, st } = this;
        const liste: [Slagskip, Syn][] = [];
        for (const x of s.skip) {
            const m = this.px(x.x, x.y);
            let v = this.syn.get(x.id);
            if (!v) {
                const snu = x.side ? -1 : 1;
                v = { ...m, snu, vendt: snu, ute: 0, rist: 0 };
                this.syn.set(x.id, v);
            }
            const mot = finn(s, x.kamp);
            const mv = mot && this.px(mot.x, mot.y);
            const p = this.px(x.x + Math.cos(x.v) * 10, x.y + Math.sin(x.v) * 10);
            const dx = mv ? mv.x - m.x : (p.x - m.x) * (x.fart > 8 ? 1 : 0);
            if (Math.abs(dx) > 5 * this.dpr * (mv ? 1 : 0.7)) v.snu = Math.sign(dx);
            else if (x.fart <= 8 && !mv && x.ute === undefined) v.snu = x.side ? -1 : 1;
            v.vendt += (v.snu - v.vendt) * Math.min(1, dt * 5);
            v.rist = Math.max(0, v.rist - dt * 2);
            const k = Math.min(1, dt * 9);
            v.x += (m.x - v.x) * k;
            v.y += (m.y - v.y) * k;
            if (x.ute) {
                v.ute += dt;
                if (x.ute !== 'sunket') continue;
            }
            if (v.ute < 3) liste.push([x, v]);
        }
        // Skipene er lange, så de dyttes fra hverandre til skrogene ligger pent ved siden av hverandre
        for (let n = 0; n < 2; n++)
            for (const [a, va] of liste)
                for (const [b, vb] of liste) {
                    if (a.id >= b.id) continue;
                    const [rx, ry] = [(SKROG[a.type].l + SKROG[b.type].l) * 0.92 * st, 38 * st];
                    const [dx, dy] = [(vb.x - va.x) / rx, (vb.y - va.y) / ry];
                    const l = Math.hypot(dx, dy);
                    if (l >= 1) continue;
                    const f = Math.min(1, dt * 9) * (1 - l) * 0.5;
                    const [ux, uy] = l > 0.05 ? [dx / l, dy / l] : [a.side ? -0.6 : 0.6, 0.8];
                    va.x -= ux * f * rx;
                    va.y -= uy * f * ry;
                    vb.x += ux * f * rx;
                    vb.y += uy * f * ry;
                }
        // Ingen dyttes ut av bildet eller opp under skiltet
        const f = this.felt;
        for (const [x, v] of liste) {
            if (!inne(x)) continue;
            if (this.staar) v.x = klemt(v.x, 58 * st, this.w - 58 * st);
            else v.y = klemt(v.y, f.y - 6 * st, f.y + f.h + 12 * st);
        }
    }

    tegn(c: C, w: number, h: number, dpr: number, dt: number, ur: number) {
        this.tilpass(w, h, dpr);
        this.plasser(dt);
        this.flyttKam(dt);
        const { s } = this;
        c.save();
        c.translate(this.kam.x, this.kam.y);
        c.scale(this.kam.z, this.kam.z);
        c.drawImage(this.bak!, 0, 0);
        c.lineCap = c.lineJoin = 'round';
        this.tegnVind(c, ur);
        const alle = s.skip
            .map((x) => [x, this.syn.get(x.id)!] as const)
            .filter(([x, v]) => x.ute !== 'flyktet' || v.ute < 1)
            .sort((a, b) => a[1].y - b[1].y);
        this.tegnGrep(c);
        this.lenker(c, false);
        for (const [x, v] of alle) this.tegnSkipet(c, x, v, ur, dt);
        this.lenker(c, true);
        this.tegnFart(c, dt);
        for (const [x, v] of alle) if (inne(x)) this.tegnMerke(c, x, v);
        // Mot slutten av dagen blir det mørkere. Når natta kommer, er slaget over
        const natt = klemt((s.tid - 62) / 40, 0, 1);
        if (natt) {
            c.fillStyle = `rgba(28,24,62,${natt * 0.5})`;
            c.fillRect(0, 0, w, h);
        }
        c.restore();
    }

    /** Hvite striper som driver med vinden. */
    private tegnVind(c: C, ur: number) {
        if (this.rolig) return;
        const { w, h, dpr } = this;
        const a = this.vind;
        const [dx, dy] = [Math.cos(a), Math.sin(a) * 0.6];
        const y0 = this.felt.y - 26 * dpr;
        c.beginPath();
        for (let i = 0; i < 26; i++) {
            const fart = (46 + (i % 5) * 16) * (0.5 + this.s.styrke) * dpr;
            const x = (((i * 347.3 * dpr + ur * fart * dx) % (w + 80)) + w + 80) % (w + 80);
            const H = h - y0;
            const y = (((i * 211.9 * dpr + ur * fart * dy) % H) + H) % H;
            const l = (14 + (i % 4) * 9) * dpr;
            c.moveTo(x - 40, y0 + y);
            c.quadraticCurveTo(
                x - 40 + dx * l * 0.5,
                y0 + y + dy * l * 0.5 - 3 * dpr,
                x - 40 + dx * l,
                y0 + y + dy * l
            );
        }
        c.strokeStyle = 'rgba(246,252,244,.5)';
        c.lineWidth = 1.8 * dpr;
        c.stroke();
    }

    /** Draget fra et skip til målet, og målene som alt er gitt. */
    private tegnGrep(c: C) {
        const { dpr, st, s } = this;
        const g = this.grep;
        const pil = (a: Punkt, b: Punkt, farge: string, tykk: number) => {
            const v = Math.atan2(b.y - a.y, b.x - a.x);
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(b.x, b.y);
            c.setLineDash([10 * dpr, 9 * dpr]);
            c.strokeStyle = farge;
            c.lineWidth = tykk * dpr;
            c.stroke();
            c.setLineDash([]);
            c.beginPath();
            for (const n of [-1, 1]) {
                c.moveTo(b.x, b.y);
                c.lineTo(
                    b.x - Math.cos(v + n * 0.5) * 14 * dpr,
                    b.y - Math.sin(v + n * 0.5) * 14 * dpr
                );
            }
            c.stroke();
        };
        const ring = (v: Punkt, farge: string, k = 1) => {
            c.beginPath();
            c.ellipse(v.x, v.y + 5 * st, 60 * st * k, 21 * st * k, 0, 0, 7);
            c.strokeStyle = farge;
            c.lineWidth = 3.5 * dpr;
            c.stroke();
        };
        for (const x of s.skip) {
            if (x.side || !inne(x) || x.id === g?.id || x.kamp !== undefined) continue;
            const mot = finn(s, x.maal);
            const til =
                mot && inne(mot) ? this.syn.get(mot.id) : x.sted && this.px(x.sted.x, x.sted.y);
            if (til) pil(this.syn.get(x.id)!, til, 'rgba(255,248,220,.6)', 2.4);
        }
        const id = g?.id ?? this.valgt;
        const x = id === null || id === undefined ? null : finn(s, id);
        if (!x || !inne(x)) return;
        const v = this.syn.get(x.id)!;
        c.fillStyle = 'rgba(255,212,92,.35)';
        c.beginPath();
        c.ellipse(v.x, v.y + 5 * st, 62 * st, 22 * st, 0, 0, 7);
        c.fill();
        ring(v, '#ffd45c');
        // Så langt når pilene
        c.beginPath();
        for (let i = 0; i <= 40; i++) {
            const a = (i / 40) * Math.PI * 2;
            const r = rekkevidde(s, x, { x: x.x + Math.cos(a), y: x.y + Math.sin(a) });
            const p = this.px(x.x + Math.cos(a) * r, x.y + Math.sin(a) * r);
            if (i) c.lineTo(p.x, p.y);
            else c.moveTo(p.x, p.y);
        }
        c.setLineDash([4 * dpr, 8 * dpr]);
        c.strokeStyle = 'rgba(255,250,230,.8)';
        c.lineWidth = 2 * dpr;
        c.stroke();
        c.setLineDash([]);
        if (!g?.dratt) return;
        const mot = this.naermest(g.naa, 1, this.rekker * 1.3);
        const til = mot ? this.syn.get(mot.id)! : g.naa;
        pil(v, til, mot ? '#ffe08a' : '#fffaf0', 4.5);
        if (mot) ring(til, '#e0452c', 1.08);
    }

    /** Jernlenker mellom skipene når de er bundet sammen, og entrehaker mellom dem som slåss. */
    private lenker(c: C, foran: boolean) {
        const { s, st } = this;
        c.lineCap = 'round';
        if (!foran) {
            for (const side of [0, 1] as const) {
                if (s.ordre[side] !== 'lenk') continue;
                const l = s.skip
                    .filter((x) => x.side === side && inne(x) && lenket(s, x))
                    .sort((a, b) => a.y - b.y);
                for (let i = 1; i < l.length; i++) {
                    const [a, b] = [this.syn.get(l[i - 1].id)!, this.syn.get(l[i].id)!];
                    if (Math.hypot(l[i].x - l[i - 1].x, l[i].y - l[i - 1].y) > 90) continue;
                    for (const u of [-0.55, 0.5]) {
                        const [ax, bx] = [
                            a.x + u * SKROG[l[i - 1].type].l * st,
                            b.x + u * SKROG[l[i].type].l * st,
                        ];
                        c.beginPath();
                        c.moveTo(ax, a.y - 8 * st);
                        c.quadraticCurveTo(
                            (ax + bx) / 2,
                            (a.y + b.y) / 2 + 9 * st,
                            bx,
                            b.y - 8 * st
                        );
                        c.strokeStyle = '#1c2022';
                        c.lineWidth = 5.4 * st;
                        c.stroke();
                        c.setLineDash([4 * st, 5 * st]);
                        c.strokeStyle = '#c3ccd0';
                        c.lineWidth = 3 * st;
                        c.stroke();
                        c.setLineDash([]);
                    }
                }
            }
            return;
        }
        for (const x of s.skip) {
            const m = finn(s, x.kamp);
            if (!m || !inne(x) || (m.kamp === x.id && m.id < x.id)) continue;
            const [a, b] = [this.syn.get(x.id)!, this.syn.get(m.id)!];
            const [ha, hb] = [SKROG[x.type].h, SKROG[m.type].h];
            c.beginPath();
            for (const u of [-14, 10]) {
                c.moveTo(a.x + u * st, a.y - ha * st);
                c.quadraticCurveTo(
                    (a.x + b.x) / 2 + u * st,
                    (a.y + b.y) / 2 - 8 * st,
                    b.x + u * st,
                    b.y - hb * st
                );
            }
            c.strokeStyle = 'rgba(38,22,10,.85)';
            c.lineWidth = 2 * st;
            c.stroke();
        }
    }

    private tegnSkipet(c: C, x: Slagskip, v: Syn, ur: number, dt: number) {
        const { st } = this;
        const skarp = st * this.kam.z;
        const d = SKROG[x.type];
        const hvem = this.folk[x.ute === 'tatt' ? (x.side ? 0 : 1) : x.side];
        const eget = this.folk[x.side];
        const slaass = x.kamp !== undefined && inne(x);
        const u = x.ute === 'sunket' ? Math.min(1, v.ute / 3.2) : 0;
        if (u >= 1) return;
        const gynge = this.rolig ? 0 : Math.sin(ur * 1.5 + x.id * 2.1);
        c.save();
        c.translate(v.x, v.y + gynge * 1.6 * st);
        if (x.ute === 'flyktet') c.globalAlpha = Math.max(0, 1 - v.ute);
        // Kjølvannet
        if (x.fart > 12 && inne(x) && !this.rolig) {
            const f = Math.min(1, x.fart / 60);
            const bak = v.vendt < 0 ? 1 : -1;
            c.beginPath();
            for (const n of [-1, 1]) {
                c.moveTo(bak * d.l * 0.7 * st, (6 + n * 2) * st);
                c.quadraticCurveTo(
                    bak * (d.l + 16) * st,
                    (6 + n * 4) * st,
                    bak * (d.l + 24 + 26 * f) * st,
                    (6 + n * 9) * st
                );
            }
            c.strokeStyle = `rgba(240,249,238,${0.7 * f})`;
            c.lineWidth = 2.6 * st;
            c.stroke();
        }
        if (u) {
            // Alt under vannlinja klippes bort, så skipet går ned i sjøen
            c.beginPath();
            c.rect(-110 * st, -160 * st, 220 * st, 170 * st);
            c.clip();
            c.translate(0, u * u * 110 * st);
            c.rotate(u * 0.5 * (x.side ? 1 : -1));
            if (Math.random() < dt * 22)
                this.spre('draape', v.x + mellom(-40, 40) * st, v.y + 6 * st, 2, 60);
        }
        const vend = Math.abs(v.vendt) < 0.16 ? 0.16 * (Math.sign(v.vendt) || 1) : v.vendt;
        c.rotate(gynge * 0.022 + (v.rist && !this.rolig ? Math.sin(ur * 38) * 0.05 * v.rist : 0));
        c.scale(vend * st, st);
        const revet = x.mann < x.maks * 0.5;
        tegnKrigsskip(c, x.type, eget, skarp, 'bak', revet);
        if (x.brann) tegnIld(c, x.type, ur);
        const n =
            x.ute === 'sunket' ? 0 : Math.ceil((Math.max(0, x.mann) / x.maks) * d.folk.length);
        for (let i = Math.max(n, x.ute === 'tatt' ? 3 : 0) - 1; i >= 0; i--) {
            const [px, py] = d.folk[i];
            const hopp = this.rolig
                ? 0
                : slaass
                  ? Math.abs(Math.sin(ur * 8 + i * 1.7 + x.id)) * 3.4
                  : this.slutt && this.s.ferdig === x.side
                    ? Math.abs(Math.sin(ur * 6 + i * 1.3)) * 5
                    : Math.sin(ur * 2 + i * 2.4) * 0.5;
            c.save();
            c.translate(px + (slaass ? Math.sin(ur * 6 + i) * 1.6 : 0), py - hopp);
            tegnKriger(c, hvem, i + x.id, skarp);
            if (slaass) {
                // Et sverd eller et spyd som svinges
                const a = -0.9 + Math.sin(ur * 9 + i * 2) * 0.8;
                c.beginPath();
                c.moveTo(2.6, -5);
                c.lineTo(2.6 + Math.cos(a) * 10, -5 + Math.sin(a) * 10);
                c.strokeStyle = '#38220f';
                c.lineWidth = 2.6;
                c.stroke();
                c.strokeStyle = '#e8eef0';
                c.lineWidth = 1.3;
                c.stroke();
            }
            c.restore();
        }
        tegnKrigsskip(c, x.type, eget, skarp, 'foran');
        if (x.type === 'snekke' && x.fart > 6 && !slaass && inne(x)) {
            // Årene
            c.beginPath();
            const a = this.rolig ? 0 : Math.sin(ur * 5 + x.id) * 5;
            for (let i = 0; i < 6; i++) {
                c.moveTo(-21 + i * 8, -3);
                c.lineTo(-25 + i * 8 + a, 9);
            }
            c.strokeStyle = '#38220f';
            c.lineWidth = 2;
            c.stroke();
        }
        tegnVimpel(c, x.type, hvem, ur + x.id, Math.cos(this.vind) * (vend < 0 ? -1 : 1));
        c.restore();
        if (slaass && Math.random() < dt * 5)
            this.spre('gnist', v.x + mellom(-26, 26) * st, v.y - mellom(12, 34) * st, 3, 70);
        if (x.brann && Math.random() < dt * 9)
            this.spre('roeyk', v.x + mellom(-10, 10) * st, v.y - 60 * st, 1, 16);
        if (x.blind && Math.random() < dt * 7)
            this.spre('kalk', v.x + mellom(-26, 26) * st, v.y - 24 * st, 1, 14);
    }

    /** Hvor mange folk skipet har igjen. */
    private tegnMerke(c: C, x: Slagskip, v: Syn) {
        const { st, dpr } = this;
        const b = Math.max(38 * st, 30 * dpr);
        const h = Math.max(5.5 * st, 4.5 * dpr);
        const y = v.y + 15 * st;
        c.beginPath();
        c.roundRect(v.x - b / 2 - 1.6 * dpr, y - 1.6 * dpr, b + 3.2 * dpr, h + 3.2 * dpr, h);
        c.fillStyle = 'rgba(30,18,8,.85)';
        c.fill();
        const u = klemt(x.mann / x.maks, 0.04, 1);
        c.beginPath();
        c.roundRect(v.x - b / 2, y, b * u, h, h / 2);
        c.fillStyle = x.side ? (this.folk[1] === 'rover' ? '#b9a88c' : '#8db4f0') : '#ff8a5c';
        c.fill();
    }

    private tegnFart(c: C, dt: number) {
        const { st } = this;
        for (const p of this.piler) {
            const foer = p.t;
            p.t += dt;
            if (p.t <= 0) continue;
            const u = Math.min(1, p.t / p.varer);
            const hoyde = Math.min(90 * st, Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y) * 0.32);
            const sted = (n: number) => ({
                x: p.a.x + (p.b.x - p.a.x) * n,
                y: p.a.y + (p.b.y - p.a.y) * n - Math.sin(n * Math.PI) * hoyde,
            });
            if (foer < p.varer && u === 1 && (p.kule || Math.random() < 0.35))
                this.spre(p.kule ? 'flis' : 'draape', p.b.x, p.b.y, p.kule ? 9 : 2, 60);
            const b = sted(u);
            c.globalAlpha = p.t > p.varer ? Math.max(0, 1 - (p.t - p.varer) * 1.6) : 1;
            c.beginPath();
            if (p.kule) {
                if (u < 1) c.arc(b.x, b.y, 4 * st, 0, 7);
                c.fillStyle = '#1c1613';
                c.fill();
                continue;
            }
            const a = sted(Math.max(0, u - 0.12));
            c.moveTo(a.x, a.y);
            c.lineTo(b.x, b.y);
            c.strokeStyle = 'rgba(255,250,232,.9)';
            c.lineWidth = 3.4 * st;
            c.stroke();
            c.strokeStyle = '#38220f';
            c.lineWidth = 1.7 * st;
            c.stroke();
        }
        c.globalAlpha = 1;
        this.piler = this.piler.filter((p) => p.t < p.varer + (p.kule ? 0 : 0.6));
        const [vx, vy] = [Math.cos(this.vind) * 26 * st, Math.sin(this.vind) * 14 * st];
        for (const b of this.biter) {
            b.t += dt;
            b.vy += b.g * dt;
            const lett = b.slag === 'roeyk' || b.slag === 'kalk';
            b.x += (b.vx + (lett ? vx : 0)) * dt;
            b.y += (b.vy + (lett ? vy : 0)) * dt;
            if (lett) b.vx *= 1 - dt * 1.6;
            const igjen = 1 - b.t / b.liv;
            if (igjen <= 0) continue;
            c.beginPath();
            if (b.slag === 'flis') {
                const [a, d] = [Math.cos(b.t * b.v) * b.r * 2.6, Math.sin(b.t * b.v) * b.r * 2.6];
                c.moveTo(b.x - a, b.y - d);
                c.lineTo(b.x + a, b.y + d);
                c.strokeStyle = '#38220f';
                c.lineWidth = b.r * 1.5;
                c.stroke();
                c.strokeStyle = '#d9a765';
                c.lineWidth = b.r * 0.7;
                c.stroke();
                continue;
            }
            c.globalAlpha = lett
                ? igjen * (b.slag === 'kalk' ? 0.62 : 0.4)
                : Math.min(1, igjen * 3);
            c.arc(b.x, b.y, lett ? b.r * (1.7 - igjen * 0.8) : b.r, 0, 7);
            c.fillStyle = {
                draape: '#f2faf2',
                roeyk: '#4a443e',
                kalk: '#fffdf4',
                gnist: '#ffe27a',
            }[b.slag];
            c.fill();
        }
        c.globalAlpha = 1;
        this.biter = this.biter.filter((b) => b.t < b.liv);
    }
}
