// Månenatt: blått månelys, takstein og varme lykter.

import { demp, husene, kanter, ovenfra, ruter, sirkel, tilf, type G, type Stil } from './felles';

const RGB = { rolig: '255,214,120', urolig: '255,150,50', jakter: '255,72,60' };

const tak = (g: G, x: number, y: number, b: number, h: number) => {
    const langs = b >= h;
    const tone = tilf(x, y, 3) * 10;
    const flate = (lys: number, fx: number, fy: number, fb: number, fh: number) => {
        g.fillStyle = `hsl(${222 + tone},${24 + tone}%,${lys}%)`;
        g.fillRect(fx, fy, fb, fh);
    };
    if (langs) {
        flate(29, x, y, b, h / 2);
        flate(16, x, y + h / 2, b, h / 2);
    } else {
        flate(27, x, y, b / 2, h);
        flate(17, x + b / 2, y, b / 2, h);
    }
    // Rader med takstein.
    g.strokeStyle = 'rgba(8,12,26,0.4)';
    g.lineWidth = 0.035;
    g.beginPath();
    const [lengde, bredde] = langs ? [b, h] : [h, b];
    for (let r = 0.22; r < bredde; r += 0.22) {
        if (langs) {
            g.moveTo(x, y + r);
            g.lineTo(x + b, y + r);
        } else {
            g.moveTo(x + r, y);
            g.lineTo(x + r, y + h);
        }
        for (let s = tilf(r, y, x) * 0.3; s < lengde; s += 0.3) {
            if (langs) {
                g.moveTo(x + s, y + r - 0.22);
                g.lineTo(x + s, y + r);
            } else {
                g.moveTo(x + r - 0.22, y + s);
                g.lineTo(x + r, y + s);
            }
        }
    }
    g.stroke();
    // Mønet fanger månelyset.
    g.strokeStyle = 'rgba(178,203,255,0.55)';
    g.lineWidth = 0.07;
    g.beginPath();
    if (langs) {
        g.moveTo(x + 0.06, y + h / 2);
        g.lineTo(x + b - 0.06, y + h / 2);
    } else {
        g.moveTo(x + b / 2, y + 0.06);
        g.lineTo(x + b / 2, y + h - 0.06);
    }
    g.stroke();
    g.strokeStyle = 'rgba(5,8,18,0.8)';
    g.lineWidth = 0.06;
    g.strokeRect(x, y, b, h);
    if (b * h < 3) return;
    const px = x + b * (0.25 + tilf(x, y, 5) * 0.5);
    const py = y + h * (0.2 + tilf(x, y, 6) * 0.4);
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.fillRect(px + 0.1, py + 0.1, 0.4, 0.36);
    g.fillStyle = '#5a4550';
    g.fillRect(px, py, 0.34, 0.3);
    g.fillStyle = '#120f18';
    g.fillRect(px + 0.08, py + 0.07, 0.18, 0.16);
};

const gran = (g: G, x: number, y: number) => {
    const cx = x + 0.5 + (tilf(x, y) - 0.5) * 0.2;
    const cy = y + 0.5 + (tilf(x, y, 1) - 0.5) * 0.2;
    [0.68, 0.48, 0.27].forEach((r, i) => {
        g.fillStyle = ['#0d2029', '#17343c', '#2b5157'][i];
        g.beginPath();
        for (let k = 0; k < 18; k++) {
            const a = (k / 18) * Math.PI * 2 + tilf(x, y, i);
            const l = k % 2 ? r : r * 0.72;
            g.lineTo(cx + Math.cos(a) * l - i * 0.05, cy + Math.sin(a) * l - i * 0.05);
        }
        g.fill();
    });
};

export const MAANENATT: Stil = {
    id: 'maanenatt',
    navn: 'Månenatt',
    farge: {
        menneske: '#ffb36b',
        gjemme: '#7fe3cf',
        ting: '#ffd76a',
        maal: '#ffffff',
        skilt: 'rgba(8,12,26,0.92)',
        skiltTekst: '#e3e8f3',
        kant: '#070a16',
        vei: 'rgba(255,255,255,0.85)',
        sikte: 'rgba(200,228,255,0.9)',
        stein: '190,225,255',
        loeping: '255,190,120',
        ytre: '#0a1020',
    },
    bunn: (g, by, u) => {
        const skog = by.tema === 'skog';
        g.fillStyle = skog ? '#0c1a22' : '#141b30';
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        ruter(u, (x, y) => {
            if (by.erHus(x, y)) return;
            const morkt = by.erSkygge(x, y);
            g.fillStyle = skog ? (morkt ? '#223c42' : '#7f9da0') : morkt ? '#2a3553' : '#7386ab';
            g.fillRect(x, y, 1.01, 1.01);
            if (skog) {
                for (let i = 0; i < 7; i++) {
                    g.fillStyle = morkt ? 'rgba(120,170,165,0.18)' : 'rgba(235,250,245,0.3)';
                    g.fillRect(x + tilf(x, y, i) * 0.9, y + tilf(x, y, i + 9) * 0.9, 0.06, 0.12);
                }
                return;
            }
            // Brostein.
            for (let r = 0; r < 4; r++)
                for (let k = 0; k < 4; k++) {
                    const l = tilf(x * 4 + k, y * 4 + r);
                    g.fillStyle = morkt
                        ? `rgba(110,130,185,${0.08 + l * 0.14})`
                        : `rgba(225,236,255,${0.12 + l * 0.3})`;
                    g.beginPath();
                    g.roundRect(
                        x + k * 0.25 + 0.02 + (r % 2) * 0.04,
                        y + r * 0.25 + 0.02,
                        0.2,
                        0.2,
                        0.06
                    );
                    g.fill();
                }
        });
        ruter(u, (x, y) => {
            if (!by.erPortrom(x, y)) return;
            g.fillStyle = '#070b16';
            g.fillRect(x, y, 1, 1);
            g.strokeStyle = skog ? '#5d8a7a' : '#a07a52';
            g.lineWidth = 0.09;
            g.strokeRect(x + 0.06, y + 0.06, 0.88, 0.88);
        });
        if (skog)
            ruter(u, (x, y) => {
                if (by.erHus(x, y)) gran(g, x, y);
            });
        else {
            for (const h of husene(by, u)) tak(g, h.x, h.y, h.b, h.h);
            g.strokeStyle = 'rgba(150,178,235,0.75)';
            g.lineWidth = 0.05;
            g.stroke(kanter(by, u));
        }
        demp(g, by, u, 'rgba(6,9,20,0.62)');
    },
    kjegle: (g, naer, fjern, lys, v, uro) => {
        const rgb = RGB[uro];
        const glod = g.createRadialGradient(v.x, v.y, 0.2, v.x, v.y, 7.5);
        glod.addColorStop(0, `rgba(${rgb},0.75)`);
        glod.addColorStop(0.5, `rgba(${rgb},0.42)`);
        glod.addColorStop(1, `rgba(${rgb},0.3)`);
        g.fillStyle = glod;
        g.fill(naer);
        g.strokeStyle = `rgba(${rgb},0.8)`;
        g.lineWidth = 0.05;
        g.stroke(naer);
        g.save();
        g.clip(lys);
        g.fill(fjern);
        g.stroke(fjern);
        g.restore();
    },
    vakt: (g, f, uro) => {
        ovenfra(g, f, {
            kant: '#0a0e1c',
            frakk: uro === 'jakter' ? '#b8433a' : '#77836f',
            lue: '#8d9a86',
            hud: '#e8c3a0',
            bein: '#14161f',
            merke: `rgb(${RGB[uro]})`,
            hjelm: true,
            storrelse: 1.2,
        });
        // Lykta i hånda.
        const x = f.x + Math.cos(f.vinkel + 0.7) * 0.42;
        const y = f.y + Math.sin(f.vinkel + 0.7) * 0.42;
        g.fillStyle = `rgb(${RGB[uro]})`;
        sirkel(g, x, y, 0.11);
        g.fill();
    },
    kurer: (g, f) => {
        const glod = g.createRadialGradient(f.x, f.y, 0.2, f.x, f.y, 0.95);
        glod.addColorStop(0, 'rgba(150,190,255,0.75)');
        glod.addColorStop(1, 'rgba(150,190,255,0)');
        g.fillStyle = glod;
        sirkel(g, f.x, f.y, 0.95);
        g.fill();
        ovenfra(g, f, {
            kant: '#0a1233',
            frakk: '#2f6bff',
            lue: '#f1c94f',
            hud: '#f0c8a4',
            bein: '#1b2440',
            merke: '#ffffff',
            storrelse: 1.3,
        });
    },
    folge: (g, f) =>
        ovenfra(g, f, {
            kant: '#241208',
            frakk: '#e08a4c',
            lue: '#ffcf9c',
            hud: '#f0c8a4',
            bein: '#33231b',
            merke: '#ffe2bd',
            storrelse: 1.1,
        }),
    over: (g, b, h) => {
        const v = g.createRadialGradient(
            b / 2,
            h / 2,
            Math.min(b, h) * 0.35,
            b / 2,
            h / 2,
            Math.max(b, h) * 0.72
        );
        v.addColorStop(0, 'rgba(4,7,18,0)');
        v.addColorStop(1, 'rgba(4,7,18,0.55)');
        g.fillStyle = v;
        g.fillRect(0, 0, b, h);
    },
};
