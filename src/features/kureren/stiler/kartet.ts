// Etterretningskart: papir, blekk og rød blyant, som et hemmelig kart på et kjøkkenbord.

import { husene, ruter, sirkel, tilf, type Figur, type G, type Stil, type Uro } from './felles';

const BLEKK = '#33261a';
const ROD: Record<Uro, string> = { rolig: '178,58,40', urolig: '206,74,20', jakter: '215,20,20' };

/** En strek trukket for hånd: litt skjev, og litt for lang i endene. */
const strek = (g: G, x1: number, y1: number, x2: number, y2: number, n = 0) => {
    const s = (i: number) => (tilf(x1 + x2, y1 + y2, n + i) - 0.5) * 0.08;
    g.moveTo(x1 + s(1), y1 + s(2));
    g.quadraticCurveTo(
        (x1 + x2) / 2 + s(3) * 1.4,
        (y1 + y2) / 2 + s(4) * 1.4,
        x2 + s(5),
        y2 + s(6)
    );
};

const boks = (g: G, x: number, y: number, b: number, h: number, n = 0) => {
    strek(g, x - 0.04, y, x + b + 0.04, y, n);
    strek(g, x + b, y - 0.04, x + b, y + h + 0.04, n + 1);
    strek(g, x + b + 0.04, y + h, x - 0.04, y + h, n + 2);
    strek(g, x, y + h + 0.04, x, y - 0.04, n + 3);
};

const brikke = (g: G, f: Figur, farge: string, r: number, bokstav: string) => {
    g.fillStyle = 'rgba(60,40,20,0.3)';
    sirkel(g, f.x + 0.07, f.y + 0.1, r);
    g.fill();
    // Spissen viser hvor figuren ser.
    g.fillStyle = farge;
    g.strokeStyle = '#fbf3df';
    g.lineWidth = 0.08;
    g.beginPath();
    g.moveTo(f.x + Math.cos(f.vinkel) * (r + 0.24), f.y + Math.sin(f.vinkel) * (r + 0.24));
    for (const a of [0.75, -0.75])
        g.lineTo(f.x + Math.cos(f.vinkel + a) * r, f.y + Math.sin(f.vinkel + a) * r);
    g.closePath();
    g.stroke();
    g.fill();
    sirkel(g, f.x, f.y, r);
    g.stroke();
    g.fill();
    g.fillStyle = '#fbf3df';
    g.font = `800 ${r * 1.25}px "Schibsted Grotesk Variable", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(bokstav, f.x, f.y + 0.02);
};

export const KARTET: Stil = {
    id: 'kartet',
    navn: 'Hemmelig kart',
    farge: {
        menneske: '#a8440f',
        gjemme: '#0f6b5c',
        ting: '#7a5200',
        maal: '#1c2c66',
        skilt: 'rgba(255,250,235,0.96)',
        skiltTekst: '#4b3a28',
        kant: '#fbf3df',
        vei: 'rgba(28,60,150,0.9)',
        sikte: 'rgba(28,60,150,0.95)',
        stein: '28,60,150',
        loeping: '178,58,40',
        ytre: '#d8c294',
    },
    bunn: (g, by, u) => {
        const skog = by.tema === 'skog';
        g.fillStyle = '#e2cfa2';
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        ruter(u, (x, y) => {
            if (by.erHus(x, y)) return;
            const morkt = by.erSkygge(x, y);
            g.fillStyle = morkt ? '#c3ad7e' : '#fbf2d9';
            g.fillRect(x, y, 1.01, 1.01);
            if (!morkt || by.erPortrom(x, y)) return;
            g.strokeStyle = 'rgba(58,42,26,0.62)';
            g.lineWidth = 0.035;
            g.save();
            g.beginPath();
            g.rect(x, y, 1, 1);
            g.clip();
            g.beginPath();
            for (let i = 0.12; i < 2; i += 0.2) strek(g, x + i, y, x + i - 1, y + 1, i);
            g.stroke();
            g.restore();
        });
        g.lineCap = 'round';
        if (skog)
            ruter(u, (x, y) => {
                if (!by.erHus(x, y)) return;
                g.fillStyle = '#a9b183';
                g.fillRect(x, y, 1.01, 1.01);
                g.strokeStyle = '#31462c';
                g.fillStyle = '#6f8455';
                g.lineWidth = 0.045;
                for (const [i, j] of [
                    [0.28, 0.42],
                    [0.72, 0.62],
                    [0.42, 0.92],
                ]) {
                    const cx = x + i + (tilf(x, y, i) - 0.5) * 0.14;
                    const cy = y + j;
                    g.beginPath();
                    g.moveTo(cx, cy - 0.36);
                    g.lineTo(cx + 0.15, cy);
                    g.lineTo(cx - 0.15, cy);
                    g.closePath();
                    g.fill();
                    g.stroke();
                }
            });
        else
            for (const h of husene(by, u)) {
                g.fillStyle = `hsl(${17 + tilf(h.x, h.y) * 14},${36 + tilf(h.x, h.y, 1) * 14}%,${52 + tilf(h.x, h.y, 2) * 8}%)`;
                g.fillRect(h.x, h.y, h.b, h.h);
                g.strokeStyle = 'rgba(51,38,26,0.55)';
                g.lineWidth = 0.04;
                g.beginPath();
                // Mønet og hjørnene, slik tak ble tegnet på gamle bykart.
                const inn = Math.min(h.b, h.h) / 2;
                const [ax, ay, bx, by2] =
                    h.b >= h.h
                        ? [h.x + inn, h.y + inn, h.x + h.b - inn, h.y + inn]
                        : [h.x + inn, h.y + inn, h.x + inn, h.y + h.h - inn];
                strek(g, ax, ay, bx, by2);
                strek(g, h.x, h.y, ax, ay);
                strek(g, h.x + h.b, h.y, h.b >= h.h ? bx : ax, h.b >= h.h ? by2 : ay);
                strek(g, h.x, h.y + h.h, h.b >= h.h ? ax : bx, h.b >= h.h ? ay : by2);
                strek(g, h.x + h.b, h.y + h.h, bx, by2);
                g.stroke();
                g.strokeStyle = BLEKK;
                g.lineWidth = 0.075;
                g.beginPath();
                boks(g, h.x, h.y, h.b, h.h);
                g.stroke();
            }
        ruter(u, (x, y) => {
            if (!by.erPortrom(x, y)) return;
            g.fillStyle = '#57442f';
            g.fillRect(x, y, 1, 1);
            g.strokeStyle = '#fbf2d9';
            g.lineWidth = 0.06;
            g.setLineDash([0.14, 0.1]);
            g.strokeRect(x + 0.1, y + 0.1, 0.8, 0.8);
            g.setLineDash([]);
        });
        // Flekker og bretter i papiret.
        for (let i = 0; i < 260; i++) {
            g.fillStyle = `rgba(110,76,30,${0.05 + tilf(i, 1) * 0.08})`;
            sirkel(
                g,
                u.x0 + tilf(i, 2) * (u.x1 - u.x0),
                u.y0 + tilf(i, 3) * (u.y1 - u.y0),
                0.03 + tilf(i, 4) ** 6 * 0.9
            );
            g.fill();
        }
        g.fillStyle = 'rgba(226,207,162,0.6)';
        const p = new Path2D();
        p.rect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        p.rect(0, 0, by.bredde, by.hoyde);
        g.fill(p, 'evenodd');
        for (const x of [by.bredde / 3, (by.bredde / 3) * 2]) {
            const brett = g.createLinearGradient(x - 0.25, 0, x + 0.25, 0);
            brett.addColorStop(0, 'rgba(90,60,20,0)');
            brett.addColorStop(0.5, 'rgba(90,60,20,0.28)');
            brett.addColorStop(0.52, 'rgba(255,250,230,0.4)');
            brett.addColorStop(1, 'rgba(255,250,230,0)');
            g.fillStyle = brett;
            g.fillRect(x - 0.25, u.y0, 0.5, u.y1 - u.y0);
        }
    },
    kjegle: (g, naer, fjern, lys, _v, uro) => {
        const rgb = ROD[uro];
        g.fillStyle = `rgba(${rgb},0.36)`;
        g.strokeStyle = `rgba(${rgb},0.95)`;
        g.lineWidth = 0.07;
        g.fill(naer);
        g.stroke(naer);
        g.save();
        g.clip(lys);
        g.fillStyle = `rgba(${rgb},0.24)`;
        g.fill(fjern);
        g.setLineDash([0.25, 0.16]);
        g.stroke(fjern);
        g.setLineDash([]);
        g.restore();
    },
    vakt: (g, f, uro) => brikke(g, f, `rgb(${ROD[uro]})`, 0.36, 'V'),
    kurer: (g, f) => brikke(g, f, '#1c3c96', 0.36, 'K'),
    folge: (g, f) => brikke(g, f, '#0f6b5c', 0.28, 'F'),
};
