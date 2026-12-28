// Papirklipp: lag på lag med farget papir, med myk skygge under hvert lag.

import { demp, husene, oppreist, ruter, tilf, velg, type G, type Stil, type Uro } from './felles';

const PAPIR = ['#e76f51', '#2a9d8f', '#f4a261', '#264d70', '#d1495b', '#5b8e7d'];
const RGB: Record<Uro, string> = { rolig: '255,221,87', urolig: '255,150,50', jakter: '235,50,60' };

const loeft = (g: G, hoyde: number, tegn: () => void) => {
    // Skyggen regnes i piksler, så den må følge størrelsen på kartet.
    const s = g.getTransform().a;
    g.save();
    g.shadowColor = 'rgba(30,14,50,0.5)';
    g.shadowBlur = hoyde * s;
    g.shadowOffsetX = hoyde * s * 0.5;
    g.shadowOffsetY = hoyde * s * 0.7;
    tegn();
    g.restore();
};

const lysere = (hex: string, k: number) => {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return `rgb(${v.map((n) => Math.round(n + (255 - n) * k)).join(',')})`;
};

export const PAPIRKLIPP: Stil = {
    id: 'papirklipp',
    navn: 'Papirklipp',
    farge: {
        menneske: '#c2410c',
        gjemme: '#0f766e',
        ting: '#8a5a00',
        maal: '#3b1d6e',
        skilt: '#fffaf0',
        skiltTekst: '#4b3a5c',
        kant: '#fffaf0',
        vei: '#c2255c',
        sikte: '#c2255c',
        stein: '90,40,150',
        loeping: '214,60,30',
        ytre: '#3b2a5c',
    },
    bunn: (g, by, u) => {
        const skog = by.tema === 'skog';
        g.fillStyle = '#7b68ae';
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        // Månelyset er et eget ark som ligger oppå det mørke.
        const lys = new Path2D();
        ruter(u, (x, y) => {
            if (!by.erHus(x, y) && !by.erSkygge(x, y)) lys.rect(x, y, 1.005, 1.005);
        });
        g.fillStyle = '#fde9c9';
        g.fill(lys);
        ruter(u, (x, y) => {
            if (by.erHus(x, y)) return;
            for (let i = 0; i < 4; i++) {
                g.fillStyle = i % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(80,40,90,0.07)';
                g.fillRect(x + tilf(x, y, i) * 0.8, y + tilf(x, y, i + 4) * 0.95, 0.2, 0.025);
            }
            if (!by.erPortrom(x, y)) return;
            g.fillStyle = '#2b1b45';
            g.fillRect(x, y, 1, 1);
            loeft(g, 0.08, () => {
                g.strokeStyle = '#ffd166';
                g.lineWidth = 0.1;
                g.strokeRect(x + 0.07, y + 0.07, 0.86, 0.86);
            });
        });
        if (skog)
            ruter(u, (x, y) => {
                if (!by.erHus(x, y)) return;
                const cx = x + 0.5;
                const farger = velg(
                    [
                        ['#1f5f55', '#2f8574', '#58ad8f'],
                        ['#274b6d', '#3a6f95', '#6ba3bf'],
                    ],
                    tilf(x, y)
                );
                [0.95, 0.68, 0.42].forEach((bunn, i) =>
                    loeft(g, 0.07, () => {
                        const b = 0.5 - i * 0.12;
                        g.fillStyle = farger[i];
                        g.beginPath();
                        g.moveTo(cx - b, y + bunn);
                        g.lineTo(cx, y + bunn - 0.55);
                        g.lineTo(cx + b, y + bunn);
                        g.fill();
                    })
                );
            });
        else
            for (const h of husene(by, u)) {
                const farge = velg(PAPIR, tilf(h.x, h.y, 2));
                const lag = Math.min(h.b, h.h) > 1.5 ? 3 : 2;
                g.fillStyle = farge;
                g.fillRect(h.x, h.y, h.b, h.h);
                for (let i = 1; i < lag; i++)
                    loeft(g, 0.07, () => {
                        const d = i * (lag === 3 ? 0.27 : 0.22);
                        g.fillStyle = lysere(farge, i * 0.22);
                        g.beginPath();
                        g.roundRect(h.x + d, h.y + d, h.b - d * 2, h.h - d * 2, 0.08);
                        g.fill();
                    });
                g.strokeStyle = 'rgba(255,255,255,0.45)';
                g.lineWidth = 0.05;
                g.strokeRect(h.x + 0.025, h.y + 0.025, h.b - 0.05, h.h - 0.05);
            }
        demp(g, by, u, 'rgba(43,27,69,0.6)');
    },
    kjegle: (g, naer, fjern, lys, _v, uro) => {
        g.save();
        g.clip(lys);
        g.fillStyle = `rgba(${RGB[uro]},0.62)`;
        g.fill(fjern);
        g.strokeStyle = '#ffffff';
        g.lineWidth = 0.09;
        g.stroke(fjern);
        g.restore();
        g.fillStyle = `rgba(${RGB[uro]},0.74)`;
        g.fill(naer);
        g.strokeStyle = '#ffffff';
        g.lineWidth = 0.09;
        g.stroke(naer);
    },
    vakt: (g, f, uro) =>
        oppreist(g, f, {
            kant: '#fffaf0',
            frakk: uro === 'jakter' ? '#d1202f' : '#2f3b33',
            lue: '#1d2620',
            hud: '#f0c39c',
            bein: '#111814',
            merke: '#ffd166',
            hjelm: true,
            storrelse: 1.25,
        }),
    kurer: (g, f) =>
        oppreist(g, f, {
            kant: '#fffaf0',
            frakk: '#d6336c',
            lue: '#5b1a8a',
            hud: '#f7cfab',
            bein: '#2b1b45',
            merke: '#ffd166',
            storrelse: 1.25,
        }),
    folge: (g, f) =>
        oppreist(g, f, {
            kant: '#fffaf0',
            frakk: '#e08a1e',
            lue: '#7a4a12',
            hud: '#f7cfab',
            bein: '#3a2412',
            merke: '#ffffff',
            storrelse: 1.05,
        }),
};
