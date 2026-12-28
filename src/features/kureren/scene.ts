// Tegningen. Leser natta og endrer den aldri.

import { faaFarger } from '../../utils/pikslet';
import type { By, Punkt } from './by';
import { steinMaal, TALL, type Hendelse, type Natt, type Sted, type Vakt } from './sim';
import type { Stil } from './stiler';
import type { Figur, Uro, Utsnitt } from './stiler/felles';

const UNDER: Partial<Record<Sted['slag'], string>> = {
    menneske: 'ser hvem du er',
    gjemme: 'ingen ser deg',
};

export interface Effekt {
    hendelse: Extract<Hendelse, { x: number }>;
    alder: number;
}

const lysflate = (by: By) => {
    const p = new Path2D();
    for (let y = 0; y < by.hoyde; y++)
        for (let x = 0; x < by.bredde; x++)
            if (!by.erHus(x, y) && !by.erSkygge(x, y)) p.rect(x, y, 1, 1);
    return p;
};

const kjegle = (by: By, v: Vakt, lengde: number) => {
    const p = new Path2D();
    p.moveTo(v.x, v.y);
    for (let i = 0; i <= 40; i++) {
        const a = v.vinkel + ((i / 40) * 2 - 1) * TALL.synVinkel;
        const d = by.straale(v, a, lengde);
        p.lineTo(v.x + Math.cos(a) * d, v.y + Math.sin(a) * d);
    }
    p.closePath();
    return p;
};

const skilt = (
    g: CanvasRenderingContext2D,
    by: By,
    stil: Stil,
    m: Sted,
    under: string | null,
    tid: number
) => {
    const farge = stil.farge[m.slag];
    // To ringer, så målet synes på både lys og mørk grunn.
    for (const [strek, bredde] of [
        [stil.farge.kant, 0.22],
        [farge, 0.11],
    ] as const) {
        g.strokeStyle = strek;
        g.lineWidth = bredde;
        g.beginPath();
        g.arc(m.x, m.y, 0.5 + Math.sin(tid * 4) * 0.07, 0, 7);
        g.stroke();
    }
    g.font = '700 0.52px "Schibsted Grotesk Variable", sans-serif';
    const bredde = Math.max(g.measureText(m.navn).width, under ? under.length * 0.21 : 0) + 0.5;
    const hoyde = under ? 1.12 : 0.76;
    const x = Math.min(by.bredde - bredde - 0.1, Math.max(0.1, m.x - bredde / 2));
    const y = m.y < 3 ? m.y + 0.75 : m.y - 0.85 - hoyde;
    g.fillStyle = stil.farge.skilt;
    g.beginPath();
    g.roundRect(x, y, bredde, hoyde, 0.16);
    g.fill();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = farge;
    g.fillText(m.navn, x + bredde / 2, y + 0.4);
    if (under) {
        g.font = '500 0.38px "Schibsted Grotesk Variable", sans-serif';
        g.fillStyle = stil.farge.skiltTekst;
        g.fillText(under, x + bredde / 2, y + 0.84);
    }
};

const uroen = (v: Vakt): Uro =>
    v.tilstand === 'jakter'
        ? 'jakter'
        : v.tilstand !== 'rolig' || v.mistanke > 0.4
          ? 'urolig'
          : 'rolig';

/** Mistanken som en ring, og tegnet over hodet. */
const tegnMistanke = (g: CanvasRenderingContext2D, v: Vakt) => {
    const jakt = v.tilstand === 'jakter';
    const farge = jakt ? '#ff4a3c' : v.mistanke > 0.4 ? '#ff8a3c' : '#ffe28c';
    if (v.mistanke > 0.02 && !jakt) {
        g.strokeStyle = 'rgba(10,13,21,0.85)';
        g.lineWidth = 0.2;
        g.beginPath();
        g.arc(v.x, v.y, 0.7, 0, 7);
        g.stroke();
        g.strokeStyle = farge;
        g.lineWidth = 0.12;
        g.beginPath();
        g.arc(v.x, v.y, 0.7, -Math.PI / 2, -Math.PI / 2 + v.mistanke * Math.PI * 2);
        g.stroke();
    }
    const tegn = jakt ? '!' : v.tilstand === 'rolig' ? '' : '?';
    if (!tegn) return;
    g.font = '900 1.1px "Schibsted Grotesk Variable", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 0.24;
    g.lineJoin = 'round';
    g.strokeStyle = '#0b0e16';
    g.strokeText(tegn, v.x, v.y - 1.3);
    g.fillStyle = farge;
    g.fillText(tegn, v.x, v.y - 1.3);
};

/** Kartet er minst så stort på skjermen, i piksler per rute. Er det ikke plass, følger kameraet eleven. */
const RUTE = { staaende: 38, liggende: 30 };

export class Scene {
    private bunn: HTMLCanvasElement | null = null;
    private lys: Path2D;
    private by: By;
    private vis?: Punkt[];
    private px = 0;
    private dx = 0;
    private dy = 0;
    private kamera: Punkt | null = null;
    private stil: Stil;
    private utsnitt: Utsnitt = { x0: 0, y0: 0, x1: 0, y1: 0 };
    private noekkel = '';
    private lite: HTMLCanvasElement | null = null;
    /** Forrige sted og hvor langt hver figur har gått. */
    private gange = new Map<string, Figur>();

    constructor(by: By, stil: Stil, vis?: Punkt[]) {
        this.stil = stil;
        this.by = by;
        this.vis = vis;
        this.lys = lysflate(by);
    }

    settStil(stil: Stil) {
        this.stil = stil;
        this.noekkel = '';
    }

    private figur(navn: string, p: Punkt, vinkel?: number): Figur {
        const f = this.gange.get(navn) ?? { x: p.x, y: p.y, vinkel: vinkel ?? 0, skritt: 0 };
        const [dx, dy] = [p.x - f.x, p.y - f.y];
        const lengde = Math.hypot(dx, dy);
        const ny = {
            x: p.x,
            y: p.y,
            vinkel: vinkel ?? (lengde > 0.004 ? Math.atan2(dy, dx) : f.vinkel),
            skritt: f.skritt + (lengde < 1 ? lengde : 0),
        };
        this.gange.set(navn, ny);
        return ny;
    }

    /** Kartet tegnes én gang, og på nytt når skjermen eller stilen skifter. */
    private lagBunn(b: number, h: number, px: number, tetthet: number) {
        const { by } = this;
        const ekstra = (plass: number) => Math.ceil(Math.max(0, plass) / px);
        const u: Utsnitt = {
            x0: -ekstra(this.dx),
            y0: -ekstra(this.dy),
            x1: by.bredde + ekstra(b - this.dx - by.bredde * px),
            y1: by.hoyde + ekstra(h - this.dy - by.hoyde * px),
        };
        // Mens kameraet flytter seg, vokser utsnittet, men det krymper aldri.
        const naa = this.utsnitt;
        const fra = `${this.stil.id} ${px * tetthet} ${b} ${h}`;
        const nok = naa.x0 <= u.x0 && naa.y0 <= u.y0 && naa.x1 >= u.x1 && naa.y1 >= u.y1;
        if (this.bunn && fra === this.noekkel && nok) return this.bunn;
        this.utsnitt = {
            x0: Math.min(u.x0, 0),
            y0: Math.min(u.y0, -4),
            x1: Math.max(u.x1, by.bredde),
            y1: Math.max(u.y1, by.hoyde + 4),
        };
        this.noekkel = fra;
        const c = document.createElement('canvas');
        const s = this.stil.piksler ?? px * tetthet;
        c.width = Math.ceil((this.utsnitt.x1 - this.utsnitt.x0) * s);
        c.height = Math.ceil((this.utsnitt.y1 - this.utsnitt.y0) * s);
        const g = c.getContext('2d')!;
        g.setTransform(s, 0, 0, s, -this.utsnitt.x0 * s, -this.utsnitt.y0 * s);
        this.stil.bunn(g, by, this.utsnitt);
        this.bunn = c;
        return c;
    }

    /** Fra skjermpunkt til kart. */
    tilKart = (x: number, y: number): Punkt => ({
        x: (x - this.dx) / this.px,
        y: (y - this.dy) / this.px,
    });

    /** `over` og `under` er plassen knappene tar. */
    private sikt(b: number, h: number, over: number, under: number, s: Natt['spiller']) {
        const { by } = this;
        const hoyde = h - over - under;
        const passer = Math.min(b / by.bredde, hoyde / by.hoyde);
        const px = Math.min(76, Math.max(passer, b < h ? RUTE.staaende : RUTE.liggende));
        this.kamera ??= { x: s.x + 2.2, y: s.y };
        // Kameraet ser litt foran, så eleven ser hva som venter.
        this.kamera.x += (s.x + Math.cos(s.vinkel) * 2.2 - this.kamera.x) * 0.06;
        this.kamera.y += (s.y + Math.sin(s.vinkel) * 1.5 - this.kamera.y) * 0.06;
        const akse = (plass: number, antall: number, mot: number, fra: number) => {
            const luft = plass - antall * px;
            if (luft >= 0) return fra + luft / 2;
            return fra + Math.min(0, Math.max(luft, plass / 2 - mot * px));
        };
        this.dx = akse(b, by.bredde, this.kamera.x, 0);
        this.dy = akse(hoyde, by.hoyde, this.kamera.y, over);
        return px;
    }

    tegn(
        c: HTMLCanvasElement,
        n: Natt,
        effekter: Effekt[],
        jaktes: boolean,
        over: number,
        under: number
    ) {
        const { by } = this;
        const g = c.getContext('2d')!;
        const tetthet = Math.min(2, window.devicePixelRatio || 1);
        const b = c.clientWidth;
        const h = c.clientHeight;
        if (b < 10 || h < 10) return;
        if (c.width !== Math.round(b * tetthet) || c.height !== Math.round(h * tetthet)) {
            c.width = Math.round(b * tetthet);
            c.height = Math.round(h * tetthet);
        }
        const s = n.spiller;
        const px = this.sikt(b, h, over, under, s);
        this.px = px;
        const bunn = this.lagBunn(b, h, px, tetthet);
        const { stil } = this;
        const skala = px * tetthet;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = stil.farge.ytre;
        g.fillRect(0, 0, c.width, c.height);
        if (stil.piksler) {
            // Hele rutenettet tegnes lite, og blåses opp uten å bli mykt.
            const p = stil.piksler;
            const lite = (this.lite ??= document.createElement('canvas'));
            lite.width = Math.ceil((b / px) * p) + 1;
            lite.height = Math.ceil((h / px) * p) + 1;
            const l = lite.getContext('2d', { willReadFrequently: true })!;
            const ox = Math.floor((-this.dx / px) * p) / p;
            const oy = Math.floor((-this.dy / px) * p) / p;
            l.setTransform(p, 0, 0, p, -ox * p, -oy * p);
            this.tegnGate(l, bunn, n, effekter, jaktes);
            this.tegnFigurer(l, n);
            faaFarger(l);
            g.setTransform(skala, 0, 0, skala, this.dx * tetthet, this.dy * tetthet);
            g.imageSmoothingEnabled = false;
            g.drawImage(lite, ox, oy, lite.width / p, lite.height / p);
            g.imageSmoothingEnabled = true;
        } else {
            g.setTransform(skala, 0, 0, skala, this.dx * tetthet, this.dy * tetthet);
            this.tegnGate(g, bunn, n, effekter, jaktes);
        }
        const steder = n.brett.etapper[n.etappe]?.steder ?? [];
        for (const m of steder)
            skilt(g, by, stil, m, steder.length > 1 ? (UNDER[m.slag] ?? null) : null, n.tid);

        if (!stil.piksler) this.tegnFigurer(g, n);
        for (const v of n.vakter) tegnMistanke(g, v);
        this.tegnPakke(g, n);
        if (stil.over) {
            g.setTransform(tetthet, 0, 0, tetthet, 0, 0);
            stil.over(g, b, h, performance.now() / 1000);
        }
        this.tegnPiler(g, n, b, h, over, under, tetthet);
        if (jaktes) {
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.strokeStyle = 'rgba(255,60,50,0.55)';
            g.lineWidth = 12 * tetthet;
            g.strokeRect(0, 0, c.width, c.height);
        }
    }

    private tegnGate(
        g: CanvasRenderingContext2D,
        bunn: HTMLCanvasElement,
        n: Natt,
        effekter: Effekt[],
        jaktes: boolean
    ) {
        const { by, stil, utsnitt: u } = this;
        g.drawImage(bunn, u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);

        if (this.vis && n.etappe === 0) this.tegnVei(g, this.vis, n.tid);
        for (const v of n.vakter)
            stil.kjegle(
                g,
                kjegle(by, v, TALL.synSkygge),
                kjegle(by, v, TALL.synLys),
                this.lys,
                v,
                uroen(v)
            );

        for (const { hendelse: e, alder } of effekter) {
            if (e.type !== 'lyd') continue;
            const del = Math.min(1, alder / 0.6);
            g.strokeStyle = `rgba(${e.stein ? stil.farge.stein : stil.farge.loeping},${0.9 * (1 - del)})`;
            g.lineWidth = 0.11;
            g.beginPath();
            g.arc(e.x, e.y, e.radius * (0.15 + 0.85 * del), 0, 7);
            g.stroke();
        }

        if (n.steiner > 0 && !n.slutt && !jaktes) {
            const m = steinMaal(by, n.spiller);
            g.strokeStyle = stil.farge.sikte;
            g.lineWidth = 0.08;
            g.beginPath();
            g.arc(m.x, m.y, 0.18, 0, 7);
            g.moveTo(m.x - 0.3, m.y);
            g.lineTo(m.x + 0.3, m.y);
            g.moveTo(m.x, m.y - 0.3);
            g.lineTo(m.x, m.y + 0.3);
            g.stroke();
        }
    }

    private tegnFigurer(g: CanvasRenderingContext2D, n: Natt) {
        const { stil } = this;
        n.vakter.forEach((v, i) => stil.vakt(g, this.figur(`vakt${i}`, v, v.vinkel), uroen(v)));
        if (n.folge) stil.folge(g, this.figur('folge', n.folge));
        const s = n.spiller;
        g.globalAlpha = this.by.erSkygge(s.x, s.y) ? 0.88 : 1;
        stil.kurer(g, this.figur('kurer', s, s.vinkel));
        g.globalAlpha = 1;
    }

    /** Hånda i de første brettene: en prikket vei og en prikk som går den. */
    private tegnVei(g: CanvasRenderingContext2D, vei: Punkt[], tid: number) {
        g.strokeStyle = this.stil.farge.vei;
        g.lineWidth = 0.12;
        g.setLineDash([0.12, 0.28]);
        g.lineDashOffset = -tid * 1.2;
        g.beginPath();
        vei.forEach((p) => g.lineTo(p.x, p.y));
        g.stroke();
        g.setLineDash([]);
    }

    private tegnPakke(g: CanvasRenderingContext2D, n: Natt) {
        const s = n.spiller;
        if (n.pakke) {
            g.fillStyle = '#ffd76a';
            g.strokeStyle = '#1a1408';
            g.lineWidth = 0.05;
            g.fillRect(s.x + 0.14, s.y + 0.06, 0.32, 0.24);
            g.strokeRect(s.x + 0.14, s.y + 0.06, 0.32, 0.24);
        }
        if (n.dorTid > 0) {
            g.strokeStyle = '#ffd76a';
            g.lineWidth = 0.18;
            g.beginPath();
            g.arc(s.x, s.y, 0.72, -Math.PI / 2, -Math.PI / 2 + n.dorTid * Math.PI * 2);
            g.stroke();
        }
    }

    /** Piler langs kanten mot mål og urolige vakter som er utenfor skjermen. */
    private tegnPiler(
        g: CanvasRenderingContext2D,
        n: Natt,
        b: number,
        h: number,
        over: number,
        under: number,
        tetthet: number
    ) {
        g.setTransform(tetthet, 0, 0, tetthet, 0, 0);
        const pil = (p: Punkt, farge: string, navn: string) => {
            const x = p.x * this.px + this.dx;
            const y = p.y * this.px + this.dy;
            if (x > 4 && x < b - 4 && y > over && y < h - under) return;
            const kx = Math.min(b - 22, Math.max(22, x));
            const ky = Math.min(h - under - 18, Math.max(over + 18, y));
            const a = Math.atan2(y - ky, x - kx);
            g.save();
            g.translate(kx, ky);
            g.rotate(a);
            g.fillStyle = farge;
            g.strokeStyle = this.stil.farge.kant;
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(16, 0);
            g.lineTo(-8, -12);
            g.lineTo(-8, 12);
            g.closePath();
            g.stroke();
            g.fill();
            g.restore();
            if (!navn) return;
            g.font = '700 14px "Schibsted Grotesk Variable", sans-serif';
            g.textBaseline = 'middle';
            g.textAlign = kx > b / 2 ? 'right' : 'left';
            const tx = kx + (kx > b / 2 ? -16 : 16);
            const ty = ky + (Math.abs(Math.sin(a)) > 0.7 ? 0 : 26);
            const bredde = g.measureText(navn).width + 12;
            g.fillStyle = this.stil.farge.skilt;
            g.beginPath();
            g.roundRect(kx > b / 2 ? tx - bredde + 6 : tx - 6, ty - 11, bredde, 22, 5);
            g.fill();
            g.fillStyle = farge;
            g.fillText(navn, tx, ty);
        };
        for (const m of n.brett.etapper[n.etappe]?.steder ?? [])
            pil(m, this.stil.farge[m.slag], m.navn);
        for (const v of n.vakter) if (v.tilstand === 'jakter') pil(v, '#ff483c', '');
    }
}
