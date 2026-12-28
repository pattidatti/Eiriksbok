// Tegneserie: tykk svart strek, flate farger og prikker i skyggen.

import { demp, husene, kanter, oppreist, ruter, tilf, velg, type Stil, type Uro } from './felles';

const TAK = ['#e4572e', '#f3a712', '#29a3a3', '#a8c256', '#e07a9b'];
const FARGE: Record<Uro, string> = {
    rolig: 'rgba(255,225,40,0.72)',
    urolig: 'rgba(255,150,30,0.8)',
    jakter: 'rgba(255,50,40,0.8)',
};
const SVART = '#0c0c14';

export const TEGNESERIE: Stil = {
    id: 'tegneserie',
    navn: 'Tegneserie',
    farge: {
        menneske: '#d9320a',
        gjemme: '#00706b',
        ting: '#8a5200',
        maal: '#1b2fbf',
        skilt: '#ffffff',
        skiltTekst: SVART,
        kant: SVART,
        vei: '#e0119d',
        sikte: '#e0119d',
        stein: '12,12,20',
        loeping: '217,50,10',
        ytre: '#173a7a',
    },
    bunn: (g, by, u) => {
        g.fillStyle = '#2f6bd0';
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        ruter(u, (x, y) => {
            if (by.erHus(x, y)) return;
            const morkt = by.erSkygge(x, y);
            g.fillStyle = morkt ? '#6ea8f0' : '#e9f6ff';
            g.fillRect(x, y, 1.01, 1.01);
            if (morkt) {
                g.fillStyle = '#1f4fb0';
                g.beginPath();
                for (let r = 0; r < 4; r++)
                    for (let k = 0; k < 4; k++) {
                        const px = x + k * 0.25 + (r % 2) * 0.125 + 0.06;
                        const py = y + r * 0.25 + 0.12;
                        g.moveTo(px + 0.085, py);
                        g.arc(px, py, 0.085, 0, 7);
                    }
                g.fill();
            } else if (tilf(x, y) > 0.7) {
                g.strokeStyle = 'rgba(12,12,20,0.55)';
                g.lineWidth = 0.05;
                g.beginPath();
                g.moveTo(x + 0.2, y + 0.4);
                g.lineTo(x + 0.6, y + 0.4);
                g.moveTo(x + 0.45, y + 0.6);
                g.lineTo(x + 0.75, y + 0.6);
                g.stroke();
            }
        });
        g.lineJoin = 'round';
        if (by.tema === 'skog')
            ruter(u, (x, y) => {
                if (!by.erHus(x, y)) return;
                g.fillStyle = '#17794a';
                g.fillRect(x, y, 1.01, 1.01);
                g.strokeStyle = SVART;
                g.lineWidth = 0.08;
                g.fillStyle = '#34b862';
                for (const [bunn, b] of [
                    [0.95, 0.42],
                    [0.6, 0.3],
                ]) {
                    g.beginPath();
                    g.moveTo(x + 0.5 - b, y + bunn);
                    g.lineTo(x + 0.5, y + bunn - 0.56);
                    g.lineTo(x + 0.5 + b, y + bunn);
                    g.closePath();
                    g.fill();
                    g.stroke();
                }
            });
        else
            for (const h of husene(by, u)) {
                const langs = h.b >= h.h;
                g.fillStyle = velg(TAK, tilf(h.x, h.y, 2));
                g.fillRect(h.x, h.y, h.b, h.h);
                g.fillStyle = 'rgba(12,12,40,0.32)';
                if (langs) g.fillRect(h.x, h.y + h.h / 2, h.b, h.h / 2);
                else g.fillRect(h.x + h.b / 2, h.y, h.b / 2, h.h);
                g.strokeStyle = SVART;
                g.lineWidth = 0.05;
                g.beginPath();
                for (let i = 0; i < h.b * h.h; i++) {
                    const x = h.x + 0.15 + tilf(h.x + i, h.y) * (h.b - 0.5);
                    const y = h.y + 0.2 + tilf(h.x, h.y + i, 8) * (h.h - 0.4);
                    g.moveTo(x, y);
                    g.arc(x + 0.1, y, 0.1, Math.PI, 0, true);
                }
                g.stroke();
                g.lineWidth = 0.09;
                g.beginPath();
                if (langs) {
                    g.moveTo(h.x, h.y + h.h / 2);
                    g.lineTo(h.x + h.b, h.y + h.h / 2);
                } else {
                    g.moveTo(h.x + h.b / 2, h.y);
                    g.lineTo(h.x + h.b / 2, h.y + h.h);
                }
                g.rect(h.x, h.y, h.b, h.h);
                g.stroke();
            }
        g.strokeStyle = SVART;
        g.lineCap = 'round';
        g.lineWidth = 0.17;
        g.stroke(kanter(by, u));
        ruter(u, (x, y) => {
            if (!by.erPortrom(x, y)) return;
            g.fillStyle = SVART;
            g.fillRect(x, y, 1, 1);
            g.strokeStyle = '#ffffff';
            g.lineWidth = 0.08;
            g.strokeRect(x + 0.14, y + 0.14, 0.72, 0.72);
        });
        demp(g, by, u, 'rgba(16,32,84,0.62)');
    },
    kjegle: (g, naer, fjern, lys, _v, uro) => {
        g.strokeStyle = SVART;
        g.lineWidth = 0.09;
        g.fillStyle = FARGE[uro];
        g.save();
        g.clip(lys);
        g.globalAlpha = 0.75;
        g.fill(fjern);
        g.globalAlpha = 1;
        g.stroke(fjern);
        g.restore();
        g.fill(naer);
        g.stroke(naer);
    },
    vakt: (g, f, uro) =>
        oppreist(g, f, {
            kant: SVART,
            frakk: uro === 'jakter' ? '#ff3b30' : '#7d8c5c',
            lue: '#4f5c3a',
            hud: '#ffc99b',
            bein: '#23262f',
            merke: '#ffe128',
            hjelm: true,
            storrelse: 1.3,
            strek: 0.13,
        }),
    kurer: (g, f) =>
        oppreist(g, f, {
            kant: SVART,
            frakk: '#e0119d',
            lue: '#ffffff',
            hud: '#ffd2ab',
            bein: '#1b2fbf',
            merke: '#ffffff',
            storrelse: 1.3,
            strek: 0.13,
        }),
    folge: (g, f) =>
        oppreist(g, f, {
            kant: SVART,
            frakk: '#ff9f1c',
            lue: '#6b3fa0',
            hud: '#ffd2ab',
            bein: '#3a2412',
            merke: '#ffffff',
            storrelse: 1.1,
            strek: 0.13,
        }),
};
