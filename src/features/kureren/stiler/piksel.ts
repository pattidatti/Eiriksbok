// Piksel: som et gammelt spill. Alt tegnes lite og blåses opp, og fargene gjøres færre.

import { demp, husene, oppreist, ruter, tilf, type G, type Stil } from './felles';

const RGB = { rolig: '255,228,110', urolig: '255,150,50', jakter: '255,64,56' };
const E = 1 / 16;

const prikk = (g: G, x: number, y: number, b: number, h: number, farge: string) => {
    g.fillStyle = farge;
    g.fillRect(x, y, b * E, h * E);
};

export const PIKSEL: Stil = {
    id: 'piksel',
    navn: 'Piksel',
    piksler: 16,
    farge: {
        menneske: '#ffb36b',
        gjemme: '#7fe3cf',
        ting: '#ffd76a',
        maal: '#ffffff',
        skilt: '#1a1430',
        skiltTekst: '#e8e0ff',
        kant: '#1a1430',
        vei: '#ffffff',
        sikte: '#ffffff',
        stein: '255,255,255',
        loeping: '255,150,80',
        ytre: '#1a1430',
    },
    bunn: (g, by, u) => {
        const skog = by.tema === 'skog';
        g.fillStyle = skog ? '#1c3b34' : '#4a4468';
        g.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
        ruter(u, (x, y) => {
            if (by.erHus(x, y)) return;
            const m = by.erSkygge(x, y);
            g.fillStyle = skog ? (m ? '#24594a' : '#7fb069') : m ? '#4a4468' : '#a9a3bd';
            g.fillRect(x, y, 1, 1);
            const merke = skog ? (m ? '#35735c' : '#a5cc82') : m ? '#5b5580' : '#c9c4d8';
            for (let i = 0; i < 7; i++)
                prikk(
                    g,
                    x + Math.floor(tilf(x, y, i) * 14) * E,
                    y + Math.floor(tilf(x, y, i + 8) * 15) * E,
                    skog ? 1 : 3,
                    skog ? 2 : 1,
                    merke
                );
            if (!by.erPortrom(x, y)) return;
            prikk(g, x, y, 16, 16, skog ? '#c98b4a' : '#d9924a');
            prikk(g, x + 2 * E, y + 2 * E, 12, 14, '#120d22');
        });
        if (skog)
            ruter(u, (x, y) => {
                if (!by.erHus(x, y)) return;
                prikk(g, x + 6 * E, y + 12 * E, 4, 4, '#6b4226');
                [
                    [1, 9, 14],
                    [2, 6, 12],
                    [4, 3, 8],
                    [6, 0, 4],
                ].forEach(([dx, dy, b]) => {
                    prikk(g, x + dx * E, y + dy * E, b, 4, '#1d5c3a');
                    prikk(g, x + dx * E, y + dy * E, b / 2, 2, '#3f9a55');
                });
            });
        else
            for (const h of husene(by, u)) {
                const [lys, mork, veg] = [
                    ['#d0633f', '#a8452f', '#e8cf9a'],
                    ['#5f7fc4', '#435d9c', '#dcdce8'],
                    ['#5aa06a', '#3f7a50', '#e0c08a'],
                    ['#b8629a', '#8d4578', '#e8d2dc'],
                ][Math.floor(tilf(h.x, h.y, 2) * 4)];
                for (let r = 0; r < h.h * 4; r++) {
                    prikk(g, h.x, h.y + r * 0.25, h.b * 16, 4, r < h.h * 2 ? lys : mork);
                    for (let k = 0; k < h.b * 4; k++)
                        prikk(
                            g,
                            h.x + k * 0.25 + (r % 2) * 2 * E,
                            h.y + r * 0.25 + 3 * E,
                            3,
                            1,
                            mork
                        );
                }
                for (let x = h.x; x < h.x + h.b; x++) {
                    if (by.erHus(x, h.y + h.h)) continue;
                    const y = h.y + h.h - 8 * E;
                    prikk(g, x, y, 16, 8, veg);
                    prikk(g, x, y, 16, 1, '#2a1c38');
                    prikk(g, x + 3 * E, y + 2 * E, 4, 4, '#2a2450');
                    prikk(g, x + 9 * E, y + 2 * E, 4, 4, '#2a2450');
                    prikk(g, x, y + 7 * E, 16, 1, '#8a6a4a');
                }
                g.strokeStyle = '#2a1c38';
                g.lineWidth = E;
                g.strokeRect(h.x + E / 2, h.y + E / 2, h.b - E, h.h - E);
            }
        demp(g, by, u, 'rgba(26,20,48,0.62)');
    },
    kjegle: (g, naer, fjern, lys, _v, uro) => {
        g.fillStyle = `rgba(${RGB[uro]},0.62)`;
        g.fill(naer);
        g.save();
        g.clip(lys);
        g.fillStyle = `rgba(${RGB[uro]},0.42)`;
        g.fill(fjern);
        g.restore();
    },
    vakt: (g, f, uro) =>
        oppreist(g, f, {
            kant: '#1a1430',
            frakk: uro === 'jakter' ? '#e03a30' : '#6c8050',
            lue: '#46583a',
            hud: '#f2bd8c',
            bein: '#241c38',
            merke: '#ffe46e',
            hjelm: true,
            storrelse: 1.3,
            strek: 0.14,
        }),
    kurer: (g, f) =>
        oppreist(g, f, {
            kant: '#1a1430',
            frakk: '#3f7cff',
            lue: '#ff4060',
            hud: '#ffd0a0',
            bein: '#241c58',
            merke: '#ffffff',
            storrelse: 1.3,
            strek: 0.14,
        }),
    folge: (g, f) =>
        oppreist(g, f, {
            kant: '#1a1430',
            frakk: '#e08a3a',
            lue: '#ffe0a8',
            hud: '#ffd0a0',
            bein: '#4a2c18',
            merke: '#ffffff',
            storrelse: 1.1,
            strek: 0.14,
        }),
};
