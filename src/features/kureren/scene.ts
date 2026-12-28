// Tegningen. Leser natta og endrer den aldri.

import type { By, Punkt } from './by';
import { steinMaal, TALL, type Hendelse, type Natt, type Sted, type Vakt } from './sim';

const FARGER = {
    hus: '#151a26',
    tak: '#1d2433',
    lys: '#8791a6',
    skygge: '#3a4256',
    portrom: '#0d111a',
    kurer: '#f4f6fb',
    aviser: '#ffd76a',
    menneske: '#ffb36b',
    gjemme: '#7fd6c2',
    folge: '#ffb36b',
};
const SKOG = { ...FARGER, hus: '#10201c', tak: '#17302a', lys: '#8b9c93', skygge: '#33473f' };

const STEDFARGE: Record<Sted['slag'], string> = {
    menneske: FARGER.menneske,
    gjemme: FARGER.gjemme,
    ting: FARGER.aviser,
    maal: '#ffffff',
};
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

const bakgrunn = (by: By, px: number) => {
    const farger = by.tema === 'skog' ? SKOG : FARGER;
    const c = document.createElement('canvas');
    c.width = Math.ceil(by.bredde * px);
    c.height = Math.ceil(by.hoyde * px);
    const g = c.getContext('2d')!;
    g.scale(px, px);
    g.fillStyle = farger.hus;
    g.fillRect(0, 0, by.bredde, by.hoyde);
    for (let y = 0; y < by.hoyde; y++)
        for (let x = 0; x < by.bredde; x++) {
            if (by.erHus(x, y)) {
                g.fillStyle = farger.tak;
                g.fillRect(x, y, 1.01, 1.01);
                continue;
            }
            g.fillStyle = by.erPortrom(x, y)
                ? farger.portrom
                : by.erSkygge(x, y)
                  ? farger.skygge
                  : farger.lys;
            g.fillRect(x, y, 1.01, 1.01);
            if (by.erPortrom(x, y)) {
                g.strokeStyle = '#67718a';
                g.lineWidth = 0.05;
                g.setLineDash([0.14, 0.1]);
                g.strokeRect(x + 0.08, y + 0.08, 0.84, 0.84);
                g.setLineDash([]);
            }
        }
    // Kant der hus møter gate, så husene leses som høye.
    g.strokeStyle = '#4b556e';
    g.lineWidth = 0.05;
    g.beginPath();
    for (let y = 0; y < by.hoyde; y++)
        for (let x = 0; x < by.bredde; x++) {
            if (!by.erHus(x, y)) continue;
            const strek = (x1: number, y1: number, x2: number, y2: number) => {
                g.moveTo(x1, y1);
                g.lineTo(x2, y2);
            };
            if (x + 1 < by.bredde && !by.erHus(x + 1, y)) strek(x + 1, y, x + 1, y + 1);
            if (x > 0 && !by.erHus(x - 1, y)) strek(x, y, x, y + 1);
            if (y + 1 < by.hoyde && !by.erHus(x, y + 1)) strek(x, y + 1, x + 1, y + 1);
            if (y > 0 && !by.erHus(x, y - 1)) strek(x, y, x + 1, y);
        }
    g.stroke();
    return c;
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
    p: Punkt,
    tekst: string,
    farge: string,
    under: string | null,
    tid: number
) => {
    const puls = 0.5 + Math.sin(tid * 4) * 0.07;
    g.strokeStyle = farge;
    g.lineWidth = 0.09;
    g.beginPath();
    g.arc(p.x, p.y, puls, 0, 7);
    g.stroke();
    g.font = '700 0.52px "Schibsted Grotesk Variable", sans-serif';
    const bredde = Math.max(g.measureText(tekst).width, under ? under.length * 0.21 : 0) + 0.5;
    const hoyde = under ? 1.12 : 0.76;
    const x = Math.min(by.bredde - bredde - 0.1, Math.max(0.1, p.x - bredde / 2));
    const y = p.y < 3 ? p.y + 0.75 : p.y - 0.75 - hoyde;
    g.fillStyle = 'rgba(10,13,21,0.9)';
    g.beginPath();
    g.roundRect(x, y, bredde, hoyde, 0.16);
    g.fill();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = farge;
    g.fillText(tekst, x + bredde / 2, y + 0.4);
    if (under) {
        g.font = '500 0.38px "Schibsted Grotesk Variable", sans-serif';
        g.fillStyle = '#e3e8f3';
        g.fillText(under, x + bredde / 2, y + 0.84);
    }
};

const tegnVakt = (g: CanvasRenderingContext2D, by: By, v: Vakt, lys: Path2D) => {
    const jakt = v.tilstand === 'jakter';
    const urolig = v.tilstand !== 'rolig' || v.mistanke > 0.4;
    const rgb = jakt ? '255,72,60' : urolig ? '255,150,50' : '255,226,140';
    // Nær vakta ser den også i skyggen. Lenger unna ser den bare det månen lyser på.
    g.fillStyle = `rgba(${rgb},0.34)`;
    g.fill(kjegle(by, v, TALL.synSkygge));
    g.save();
    g.clip(lys);
    g.fillStyle = `rgba(${rgb},0.3)`;
    g.fill(kjegle(by, v, TALL.synLys));
    g.restore();
    g.fillStyle = `rgb(${rgb})`;
    g.strokeStyle = '#0b0e16';
    g.lineWidth = 0.08;
    g.beginPath();
    g.arc(v.x, v.y, 0.36, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = '#0b0e16';
    g.beginPath();
    g.arc(v.x + Math.cos(v.vinkel) * 0.2, v.y + Math.sin(v.vinkel) * 0.2, 0.1, 0, 7);
    g.fill();
    if (v.mistanke > 0.02 && !jakt) {
        g.lineWidth = 0.13;
        g.strokeStyle = 'rgba(10,13,21,0.75)';
        g.beginPath();
        g.arc(v.x, v.y, 0.58, 0, 7);
        g.stroke();
        g.strokeStyle = v.mistanke > 0.4 ? '#ff8a3c' : '#ffe28c';
        g.beginPath();
        g.arc(v.x, v.y, 0.58, -Math.PI / 2, -Math.PI / 2 + v.mistanke * Math.PI * 2);
        g.stroke();
    }
    const tegn = jakt ? '!' : v.tilstand === 'rolig' ? '' : '?';
    if (tegn) {
        g.font = '900 1px "Schibsted Grotesk Variable", sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineWidth = 0.2;
        g.strokeStyle = '#0b0e16';
        g.strokeText(tegn, v.x, v.y - 1.05);
        g.fillStyle = `rgb(${rgb})`;
        g.fillText(tegn, v.x, v.y - 1.05);
    }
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

    constructor(by: By, vis?: Punkt[]) {
        this.by = by;
        this.vis = vis;
        this.lys = lysflate(by);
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
        if (px !== this.px || !this.bunn) this.bunn = bakgrunn(by, px * tetthet);
        this.px = px;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = by.tema === 'skog' ? SKOG.tak : FARGER.tak;
        g.fillRect(0, 0, c.width, c.height);
        g.setTransform(px * tetthet, 0, 0, px * tetthet, this.dx * tetthet, this.dy * tetthet);
        g.drawImage(this.bunn, 0, 0, by.bredde, by.hoyde);

        if (this.vis && n.etappe === 0) this.tegnVei(g, this.vis, n.tid);
        for (const v of n.vakter) tegnVakt(g, by, v, this.lys);

        for (const { hendelse: e, alder } of effekter) {
            if (e.type !== 'lyd') continue;
            const del = Math.min(1, alder / 0.6);
            g.strokeStyle = `rgba(${e.stein ? '190,225,255' : '255,190,120'},${0.8 * (1 - del)})`;
            g.lineWidth = 0.08;
            g.beginPath();
            g.arc(e.x, e.y, e.radius * (0.15 + 0.85 * del), 0, 7);
            g.stroke();
        }

        const steder = n.brett.etapper[n.etappe]?.steder ?? [];
        for (const m of steder)
            skilt(
                g,
                by,
                m,
                m.navn,
                STEDFARGE[m.slag],
                steder.length > 1 ? (UNDER[m.slag] ?? null) : null,
                n.tid
            );

        if (n.steiner > 0 && !n.slutt && !jaktes) {
            const m = steinMaal(by, s);
            g.strokeStyle = 'rgba(190,225,255,0.85)';
            g.lineWidth = 0.06;
            g.beginPath();
            g.arc(m.x, m.y, 0.18, 0, 7);
            g.moveTo(m.x - 0.3, m.y);
            g.lineTo(m.x + 0.3, m.y);
            g.moveTo(m.x, m.y - 0.3);
            g.lineTo(m.x, m.y + 0.3);
            g.stroke();
        }
        if (n.folge) {
            g.fillStyle = FARGER.folge;
            g.strokeStyle = '#0b0e16';
            g.lineWidth = 0.07;
            g.beginPath();
            g.arc(n.folge.x, n.folge.y, 0.25, 0, 7);
            g.fill();
            g.stroke();
        }
        this.tegnKurer(g, n);
        this.tegnPiler(g, n, b, h, over, under, tetthet);
        if (jaktes) {
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.strokeStyle = 'rgba(255,60,50,0.55)';
            g.lineWidth = 12 * tetthet;
            g.strokeRect(0, 0, c.width, c.height);
        }
    }

    /** Hånda i de første brettene: en prikket vei og en prikk som går den. */
    private tegnVei(g: CanvasRenderingContext2D, vei: Punkt[], tid: number) {
        g.strokeStyle = 'rgba(255,255,255,0.75)';
        g.lineWidth = 0.1;
        g.setLineDash([0.12, 0.28]);
        g.lineDashOffset = -tid * 1.2;
        g.beginPath();
        vei.forEach((p) => g.lineTo(p.x, p.y));
        g.stroke();
        g.setLineDash([]);
    }

    private tegnKurer(g: CanvasRenderingContext2D, n: Natt) {
        const s = n.spiller;
        g.globalAlpha = this.by.erSkygge(s.x, s.y) ? 0.78 : 1;
        g.fillStyle = FARGER.kurer;
        g.strokeStyle = '#2f6bff';
        g.lineWidth = 0.1;
        g.beginPath();
        g.arc(s.x, s.y, 0.3, 0, 7);
        g.fill();
        g.stroke();
        g.fillStyle = '#2f6bff';
        g.beginPath();
        g.arc(s.x + Math.cos(s.vinkel) * 0.15, s.y + Math.sin(s.vinkel) * 0.15, 0.08, 0, 7);
        g.fill();
        g.globalAlpha = 1;
        if (n.pakke) {
            g.fillStyle = FARGER.aviser;
            g.fillRect(s.x + 0.12, s.y + 0.08, 0.32, 0.24);
        }
        if (n.dorTid > 0) {
            g.strokeStyle = FARGER.aviser;
            g.lineWidth = 0.16;
            g.beginPath();
            g.arc(s.x, s.y, 0.62, -Math.PI / 2, -Math.PI / 2 + n.dorTid * Math.PI * 2);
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
            g.strokeStyle = '#0b0e16';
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
            g.lineWidth = 4;
            g.strokeStyle = '#0b0e16';
            const ty = ky + (Math.abs(Math.sin(a)) > 0.7 ? 0 : 20);
            g.strokeText(navn, tx, ty);
            g.fillStyle = farge;
            g.fillText(navn, tx, ty);
        };
        for (const m of n.brett.etapper[n.etappe]?.steder ?? []) pil(m, STEDFARGE[m.slag], m.navn);
        for (const v of n.vakter) if (v.tilstand === 'jakter') pil(v, '#ff483c', '');
    }
}
