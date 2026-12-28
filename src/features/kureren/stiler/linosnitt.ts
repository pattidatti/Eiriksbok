// Linosnitt: svart, papir og rødt, som et trykk fra en hemmelig avis.

import { husene, kanter, oppreist, ruter, tilf, type Stil, type Uro } from './felles';

const SVART = '#16120f';
const PAPIR = '#f0e6cf';
const ROD = '#d8351f';

const DRAKT = { kant: PAPIR, hud: PAPIR, bein: SVART };

export const LINOSNITT: Stil = {
    id: 'linosnitt',
    navn: 'Linosnitt',
    farge: {
        menneske: '#ffab4a',
        gjemme: '#f0e6cf',
        ting: '#ffd36b',
        maal: '#ffffff',
        skilt: SVART,
        skiltTekst: PAPIR,
        kant: SVART,
        vei: ROD,
        sikte: ROD,
        stein: '216,53,31',
        loeping: '216,53,31',
        ytre: SVART,
    },
    bunn: (g, by, u) => {
        g.fillStyle = SVART;
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        ruter(u, (x, y) => {
            if (by.erHus(x, y) || by.erPortrom(x, y)) return;
            if (!by.erSkygge(x, y)) {
                g.fillStyle = PAPIR;
                g.fillRect(x - 0.005, y - 0.005, 1.015, 1.015);
                // Små merker etter kniven.
                g.fillStyle = SVART;
                for (let i = 0; i < 3; i++)
                    if (tilf(x, y, i) > 0.55)
                        g.fillRect(
                            x + tilf(x, y, i + 4) * 0.8,
                            y + tilf(x, y, i + 8) * 0.9,
                            0.14,
                            0.03
                        );
                return;
            }
            // Skygge: papirstriper skåret ut av det svarte.
            g.fillStyle = PAPIR;
            for (let r = 0; r < 5; r++) {
                const start = tilf(x, y, r) * 0.12;
                const yy = y + 0.1 + r * 0.2;
                g.beginPath();
                g.moveTo(x + start, yy);
                g.lineTo(x + 0.5, yy - 0.035);
                g.lineTo(x + 1 - tilf(x, y, r + 5) * 0.12, yy);
                g.lineTo(x + 0.5, yy + 0.035);
                g.fill();
            }
        });
        const skog = by.tema === 'skog';
        g.strokeStyle = PAPIR;
        g.lineCap = 'round';
        if (skog)
            ruter(u, (x, y) => {
                if (!by.erHus(x, y)) return;
                const cx = x + 0.5 + (tilf(x, y) - 0.5) * 0.3;
                g.lineWidth = 0.05;
                g.beginPath();
                for (let r = 0; r < 4; r++) {
                    const b = 0.1 + r * 0.1;
                    const yy = y + 0.22 + r * 0.2;
                    g.moveTo(cx - b, yy + 0.08);
                    g.lineTo(cx, yy - 0.05);
                    g.lineTo(cx + b, yy + 0.08);
                }
                g.stroke();
            });
        else
            for (const h of husene(by, u)) {
                g.lineWidth = 0.045;
                g.strokeRect(h.x + 0.12, h.y + 0.12, h.b - 0.24, h.h - 0.24);
                g.beginPath();
                const langs = h.b >= h.h;
                if (langs) {
                    g.moveTo(h.x + 0.12, h.y + h.h / 2);
                    g.lineTo(h.x + h.b - 0.12, h.y + h.h / 2);
                } else {
                    g.moveTo(h.x + h.b / 2, h.y + 0.12);
                    g.lineTo(h.x + h.b / 2, h.y + h.h - 0.12);
                }
                // Bare den sida av taket som månen treffer, er skåret.
                const n = Math.floor((langs ? h.b : h.h) / 0.24);
                for (let i = 1; i < n; i++) {
                    const s = i * 0.24 + 0.1;
                    const l = 0.55 + tilf(h.x + i, h.y) * 0.35;
                    if (langs) {
                        g.moveTo(h.x + s, h.y + 0.2);
                        g.lineTo(h.x + s, h.y + 0.12 + (h.h / 2 - 0.12) * l);
                    } else {
                        g.moveTo(h.x + 0.2, h.y + s);
                        g.lineTo(h.x + 0.12 + (h.b / 2 - 0.12) * l, h.y + s);
                    }
                }
                g.stroke();
            }
        g.strokeStyle = SVART;
        g.lineWidth = 0.1;
        g.stroke(kanter(by, u));
        ruter(u, (x, y) => {
            if (!by.erPortrom(x, y)) return;
            g.strokeStyle = PAPIR;
            g.lineWidth = 0.09;
            g.strokeRect(x + 0.12, y + 0.12, 0.76, 0.76);
        });
        g.fillStyle = 'rgba(22,18,15,0.6)';
        const p = new Path2D();
        p.rect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        p.rect(0, 0, by.bredde, by.hoyde);
        g.fill(p, 'evenodd');
    },
    kjegle: (g, naer, fjern, lys, _v, uro: Uro) => {
        g.fillStyle = `rgba(216,53,31,${uro === 'rolig' ? 0.62 : 0.85})`;
        g.fill(naer);
        g.save();
        g.clip(lys);
        g.fillStyle = `rgba(216,53,31,${uro === 'rolig' ? 0.45 : 0.7})`;
        g.fill(fjern);
        g.restore();
    },
    vakt: (g, f) =>
        oppreist(g, f, {
            ...DRAKT,
            frakk: ROD,
            lue: SVART,
            merke: SVART,
            hjelm: true,
            strek: 0.05,
            storrelse: 1.2,
        }),
    kurer: (g, f) =>
        oppreist(g, f, {
            ...DRAKT,
            kant: SVART,
            frakk: PAPIR,
            lue: SVART,
            merke: SVART,
            storrelse: 1.2,
        }),
    folge: (g, f) =>
        oppreist(g, f, { ...DRAKT, kant: SVART, frakk: PAPIR, lue: SVART, merke: SVART }),
};
