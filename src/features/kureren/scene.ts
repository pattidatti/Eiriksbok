// Tegningen. Leser natta og endrer den aldri.

import {
    BREDDE,
    erHus,
    erPortrom,
    erSkygge,
    HJEM,
    HOYDE,
    STEDER,
    straale,
    TRYKKERI,
    type Punkt,
} from './kart';
import { steinMaal, TALL, type Hendelse, type Natt, type Vakt } from './sim';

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
};

export interface Effekt {
    hendelse: Extract<Hendelse, { x: number }>;
    alder: number;
}

const lysflate = () => {
    const p = new Path2D();
    for (let y = 0; y < HOYDE; y++)
        for (let x = 0; x < BREDDE; x++) if (!erHus(x, y) && !erSkygge(x, y)) p.rect(x, y, 1, 1);
    return p;
};

const bakgrunn = (px: number) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(BREDDE * px);
    c.height = Math.ceil(HOYDE * px);
    const g = c.getContext('2d')!;
    g.scale(px, px);
    g.fillStyle = FARGER.hus;
    g.fillRect(0, 0, BREDDE, HOYDE);
    for (let y = 0; y < HOYDE; y++)
        for (let x = 0; x < BREDDE; x++) {
            if (erHus(x, y)) {
                g.fillStyle = FARGER.tak;
                g.fillRect(x, y, 1.01, 1.01);
                continue;
            }
            g.fillStyle = erPortrom(x, y)
                ? FARGER.portrom
                : erSkygge(x, y)
                  ? FARGER.skygge
                  : FARGER.lys;
            g.fillRect(x, y, 1.01, 1.01);
            if (erPortrom(x, y)) {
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
    for (let y = 0; y < HOYDE; y++)
        for (let x = 0; x < BREDDE; x++) {
            if (!erHus(x, y)) continue;
            const strek = (x1: number, y1: number, x2: number, y2: number) => {
                g.moveTo(x1, y1);
                g.lineTo(x2, y2);
            };
            if (x + 1 < BREDDE && !erHus(x + 1, y)) strek(x + 1, y, x + 1, y + 1);
            if (x > 0 && !erHus(x - 1, y)) strek(x, y, x, y + 1);
            if (y + 1 < HOYDE && !erHus(x, y + 1)) strek(x, y + 1, x + 1, y + 1);
            if (y > 0 && !erHus(x, y - 1)) strek(x, y, x + 1, y);
        }
    g.stroke();
    return c;
};

const kjegle = (v: Vakt, lengde: number) => {
    const p = new Path2D();
    p.moveTo(v.x, v.y);
    for (let i = 0; i <= 40; i++) {
        const a = v.vinkel + ((i / 40) * 2 - 1) * TALL.synVinkel;
        const d = straale(v, a, lengde);
        p.lineTo(v.x + Math.cos(a) * d, v.y + Math.sin(a) * d);
    }
    p.closePath();
    return p;
};

const skilt = (
    g: CanvasRenderingContext2D,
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
    const x = Math.min(BREDDE - bredde - 0.1, Math.max(0.1, p.x - bredde / 2));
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

const tegnVakt = (g: CanvasRenderingContext2D, v: Vakt, lys: Path2D) => {
    const jakt = v.tilstand === 'jakter';
    const urolig = v.tilstand !== 'rolig' || v.mistanke > 0.4;
    const rgb = jakt ? '255,72,60' : urolig ? '255,150,50' : '255,226,140';
    // Nær vakta ser den også i skyggen. Lenger unna ser den bare det månen lyser på.
    g.fillStyle = `rgba(${rgb},0.34)`;
    g.fill(kjegle(v, TALL.synSkygge));
    g.save();
    g.clip(lys);
    g.fillStyle = `rgba(${rgb},0.3)`;
    g.fill(kjegle(v, TALL.synLys));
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

export class Scene {
    private bunn: HTMLCanvasElement | null = null;
    private lys = lysflate();
    private px = 0;
    private dx = 0;
    private dy = 0;

    /** Fra skjermpunkt til kart. */
    tilKart = (x: number, y: number): Punkt => ({
        x: (x - this.dx) / this.px,
        y: (y - this.dy) / this.px,
    });

    tegn(c: HTMLCanvasElement, n: Natt, effekter: Effekt[], jaktes: boolean) {
        const g = c.getContext('2d')!;
        const tetthet = Math.min(2, window.devicePixelRatio || 1);
        const b = c.clientWidth;
        const h = c.clientHeight;
        if (c.width !== Math.round(b * tetthet) || c.height !== Math.round(h * tetthet)) {
            c.width = Math.round(b * tetthet);
            c.height = Math.round(h * tetthet);
        }
        const px = Math.min(b / BREDDE, h / HOYDE);
        if (px <= 0) return;
        if (px !== this.px || !this.bunn) this.bunn = bakgrunn(px * tetthet);
        this.px = px;
        this.dx = (b - px * BREDDE) / 2;
        this.dy = (h - px * HOYDE) / 2;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = FARGER.tak;
        g.fillRect(0, 0, c.width, c.height);
        g.setTransform(px * tetthet, 0, 0, px * tetthet, this.dx * tetthet, this.dy * tetthet);
        g.drawImage(this.bunn, 0, 0, BREDDE, HOYDE);

        for (const v of n.vakter) tegnVakt(g, v, this.lys);

        for (const { hendelse: e, alder } of effekter) {
            if (e.type !== 'lyd') continue;
            const del = Math.min(1, alder / 0.6);
            g.strokeStyle = `rgba(${e.stein ? '190,225,255' : '255,190,120'},${0.8 * (1 - del)})`;
            g.lineWidth = 0.08;
            g.beginPath();
            g.arc(e.x, e.y, e.radius * (0.15 + 0.85 * del), 0, 7);
            g.stroke();
        }

        if (!n.pakke) skilt(g, TRYKKERI, 'Trykkeri', FARGER.aviser, null, n.tid);
        else
            for (const s of STEDER)
                skilt(
                    g,
                    s,
                    s.navn,
                    s.serDeg ? FARGER.menneske : FARGER.gjemme,
                    s.serDeg ? 'ser hvem du er' : 'ingen ser deg',
                    n.tid
                );
        g.font = '600 0.42px "Schibsted Grotesk Variable", sans-serif';
        g.textAlign = 'center';
        g.fillStyle = '#c4ccdd';
        g.fillText('Hjemme', HJEM.x + 0.95, HOYDE - 0.45);

        const s = n.spiller;
        if (n.steiner > 0 && !n.slutt && !jaktes) {
            const m = steinMaal(s);
            g.strokeStyle = 'rgba(190,225,255,0.75)';
            g.lineWidth = 0.06;
            g.beginPath();
            g.arc(m.x, m.y, 0.16, 0, 7);
            g.stroke();
        }
        const skjult = erSkygge(s.x, s.y);
        g.globalAlpha = skjult ? 0.72 : 1;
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
        if (jaktes) {
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.strokeStyle = 'rgba(255,60,50,0.55)';
            g.lineWidth = 14 * tetthet;
            g.strokeRect(0, 0, c.width, c.height);
        }
    }
}
