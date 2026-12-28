// Trehusbyen: fargede trehus i snø, sett litt skrått ovenfra. Vinduene er mørke, for byen er mørklagt.

import {
    demp,
    husene,
    oppreist,
    ruter,
    sirkel,
    tilf,
    velg,
    type G,
    type Hus,
    type Stil,
} from './felles';
import type { By } from '../by';

const VEGG = ['#a8322b', '#d79b34', '#e8e2d2', '#3f6f63', '#c0632f', '#5a7fa8'];
const RGB = { rolig: '255,206,90', urolig: '255,140,40', jakter: '255,60,50' };
const FASADE = 0.56;

const hus = (g: G, by: By, h: Hus) => {
    const farge = velg(VEGG, tilf(h.x, h.y, 2));
    const langs = h.b >= h.h;
    const bunn = h.y + h.h;
    const roft = (x: number, y: number, b: number, hh: number, f: string) => {
        g.fillStyle = f;
        g.fillRect(x, y, b, hh);
    };
    if (langs) {
        roft(h.x, h.y, h.b, h.h / 2, '#f3f7ff');
        roft(h.x, h.y + h.h / 2, h.b, h.h / 2, '#b9c8e6');
    } else {
        roft(h.x, h.y, h.b / 2, h.h, '#f3f7ff');
        roft(h.x + h.b / 2, h.y, h.b / 2, h.h, '#b9c8e6');
    }
    g.strokeStyle = 'rgba(70,92,140,0.35)';
    g.lineWidth = 0.05;
    g.beginPath();
    for (let i = 0; i < h.b * h.h * 1.4; i++) {
        const x = h.x + 0.1 + tilf(h.x + i, h.y) * (h.b - 0.5);
        const y = h.y + 0.12 + tilf(h.x, h.y + i, 7) * (h.h - 0.3);
        g.moveTo(x, y);
        g.lineTo(x + 0.3, y);
    }
    g.stroke();
    for (let x = h.x; x < h.x + h.b; x++) {
        if (by.erHus(x, bunn)) continue;
        const y = bunn - FASADE;
        g.fillStyle = farge;
        g.fillRect(x, y, 1.01, FASADE);
        g.strokeStyle = 'rgba(20,16,30,0.28)';
        g.lineWidth = 0.03;
        g.beginPath();
        for (let i = 0.14; i < 1; i += 0.14) {
            g.moveTo(x + i, y);
            g.lineTo(x + i, bunn);
        }
        g.stroke();
        const dor = tilf(x, h.y, 4) > 0.72;
        g.fillStyle = '#f7f3e8';
        if (dor) {
            g.fillRect(x + 0.3, y + 0.1, 0.4, FASADE - 0.1);
            g.fillStyle = '#4a2f24';
            g.fillRect(x + 0.35, y + 0.15, 0.3, FASADE - 0.15);
        } else {
            for (const i of [0.14, 0.58]) {
                g.fillStyle = '#f7f3e8';
                g.fillRect(x + i, y + 0.12, 0.28, 0.3);
                g.fillStyle = '#1a2238';
                g.fillRect(x + i + 0.04, y + 0.16, 0.2, 0.22);
            }
        }
        // Snøkanten på taket over veggen.
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.moveTo(x, y - 0.05);
        for (let i = 0; i <= 4; i++)
            g.lineTo(x + i / 4, y + 0.02 + (i % 2) * 0.05 + tilf(x, y, i) * 0.03);
        g.lineTo(x + 1.01, y - 0.05);
        g.fill();
        g.fillStyle = 'rgba(12,18,40,0.3)';
        g.fillRect(x, bunn - 0.06, 1.01, 0.06);
    }
    g.strokeStyle = '#33426a';
    g.lineWidth = 0.07;
    g.strokeRect(h.x, h.y, h.b, h.h);
    if (h.b * h.h < 4) return;
    const px = h.x + h.b * (0.2 + tilf(h.x, h.y, 5) * 0.5);
    const py = h.y + h.h * 0.18;
    g.fillStyle = '#8b3f36';
    g.fillRect(px, py, 0.32, 0.4);
    g.fillStyle = '#ffffff';
    g.fillRect(px - 0.04, py - 0.06, 0.4, 0.13);
};

const gran = (g: G, x: number, y: number) => {
    const cx = x + 0.5 + (tilf(x, y) - 0.5) * 0.24;
    g.fillStyle = '#5a3b28';
    g.fillRect(cx - 0.06, y + 0.8, 0.12, 0.2);
    for (let i = 0; i < 3; i++) {
        const b = 0.52 - i * 0.12;
        const yy = y + 0.88 - i * 0.3;
        g.fillStyle = ['#1c4a45', '#235a50', '#2c6b5c'][i];
        g.beginPath();
        g.moveTo(cx - b, yy);
        g.lineTo(cx, yy - 0.55);
        g.lineTo(cx + b, yy);
        g.fill();
        g.fillStyle = '#eef5ff';
        g.beginPath();
        g.moveTo(cx - b * 0.62, yy - 0.2);
        g.lineTo(cx, yy - 0.57);
        g.lineTo(cx + b * 0.42, yy - 0.3);
        g.lineTo(cx, yy - 0.26);
        g.fill();
    }
};

export const TREHUS: Stil = {
    id: 'trehus',
    navn: 'Trehusbyen',
    farge: {
        menneske: '#ffb36b',
        gjemme: '#7fe3cf',
        ting: '#ffd76a',
        maal: '#ffffff',
        skilt: 'rgba(20,28,56,0.94)',
        skiltTekst: '#e8eefb',
        kant: '#141c38',
        vei: 'rgba(214,40,70,0.95)',
        sikte: 'rgba(214,40,70,0.95)',
        stein: '30,60,140',
        loeping: '214,60,30',
        ytre: '#1a2444',
    },
    bunn: (g, by, u) => {
        const skog = by.tema === 'skog';
        g.fillStyle = by.tema === 'skog' ? '#4a609a' : '#6f84b4';
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        ruter(u, (x, y) => {
            if (by.erHus(x, y)) return;
            const morkt = by.erSkygge(x, y);
            g.fillStyle = morkt ? '#6077ad' : '#d3e0f5';
            g.fillRect(x, y, 1.01, 1.01);
            g.fillStyle = morkt ? 'rgba(200,218,255,0.2)' : 'rgba(255,255,255,0.8)';
            for (let i = 0; i < 3; i++) {
                g.beginPath();
                g.ellipse(
                    x + 0.2 + tilf(x, y, i) * 0.6,
                    y + 0.15 + tilf(x, y, i + 5) * 0.7,
                    0.18,
                    0.05,
                    0,
                    0,
                    7
                );
                g.fill();
            }
        });
        ruter(u, (x, y) => {
            if (!by.erPortrom(x, y)) return;
            g.fillStyle = '#1a2036';
            g.fillRect(x, y, 1, 1);
            g.strokeStyle = skog ? '#8fd0b0' : '#e3b26b';
            g.lineWidth = 0.1;
            g.strokeRect(x + 0.07, y + 0.07, 0.86, 0.86);
        });
        if (skog)
            ruter(u, (x, y) => {
                if (by.erHus(x, y)) gran(g, x, y);
            });
        else for (const h of husene(by, u)) hus(g, by, h);
        demp(g, by, u, 'rgba(18,27,60,0.58)');
    },
    kjegle: (g, naer, fjern, lys, _v, uro) => {
        const rgb = RGB[uro];
        g.fillStyle = `rgba(${rgb},0.55)`;
        g.strokeStyle = `rgba(${uro === 'rolig' ? '196,120,10' : rgb},0.9)`;
        g.lineWidth = 0.06;
        g.fill(naer);
        g.stroke(naer);
        g.save();
        g.clip(lys);
        g.fillStyle = `rgba(${rgb},0.45)`;
        g.fill(fjern);
        g.stroke(fjern);
        g.restore();
    },
    vakt: (g, f, uro) => {
        oppreist(g, f, {
            kant: '#1a2038',
            frakk: uro === 'jakter' ? '#c4392f' : '#66705f',
            lue: '#454e42',
            hud: '#f2c9a6',
            bein: '#232634',
            merke: `rgb(${RGB[uro]})`,
            hjelm: true,
            storrelse: 1.25,
        });
        const vei = Math.cos(f.vinkel) < -0.2 ? -1 : 1;
        g.fillStyle = '#fff3c4';
        g.strokeStyle = '#1a2038';
        g.lineWidth = 0.05;
        sirkel(g, f.x + vei * 0.34, f.y - 0.12, 0.1);
        g.fill();
        g.stroke();
    },
    kurer: (g, f) =>
        oppreist(g, f, {
            kant: '#10183a',
            frakk: '#2f6bff',
            lue: '#d62846',
            hud: '#f7d0ae',
            bein: '#26305a',
            merke: '#ffffff',
            storrelse: 1.25,
        }),
    folge: (g, f) =>
        oppreist(g, f, {
            kant: '#2a1a12',
            frakk: '#b0683a',
            lue: '#f0dcc0',
            hud: '#f7d0ae',
            bein: '#3a2a22',
            merke: '#ffd08a',
            storrelse: 1.05,
        }),
    over: (g, b, h, tid) => {
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        for (let i = 0; i < 70; i++) {
            const fart = 22 + tilf(i, 1) * 30;
            const x = (tilf(i, 2) * b + Math.sin(tid * 0.7 + i) * 14 + tid * 8) % b;
            const y = (tilf(i, 3) * h + tid * fart) % h;
            const r = 0.8 + tilf(i, 4) * 1.4;
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, 7);
        }
        g.fill();
    },
};
