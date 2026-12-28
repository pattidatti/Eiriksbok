// Film noir: svart-hvit film, regn og hardt lys. Bare avisene og faren har farge.

import { ovenfra, ruter, tilf, type Stil } from './felles';
import { MAANENATT } from './maanenatt';

export const NOIR: Stil = {
    id: 'noir',
    navn: 'Svart-hvit film',
    farge: {
        ...MAANENATT.farge,
        menneske: '#ffffff',
        gjemme: '#c9c9c9',
        ting: '#ffd76a',
        skilt: 'rgba(0,0,0,0.94)',
        skiltTekst: '#dddddd',
        kant: '#000000',
        stein: '255,255,255',
        loeping: '255,120,100',
        ytre: '#050505',
    },
    bunn: (g, by, u) => {
        MAANENATT.bunn(g, by, u);
        const alt = [u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0] as const;
        g.globalCompositeOperation = 'color';
        g.fillStyle = '#808080';
        g.fillRect(...alt);
        g.globalCompositeOperation = 'overlay';
        g.fillStyle = 'rgba(128,128,128,0.4)';
        g.fillRect(...alt);
        g.globalCompositeOperation = 'source-over';
        // Våt gate: det lyse blir lysere og får blanke striper, skyggen blir nesten svart.
        ruter(u, (x, y) => {
            if (by.erHus(x, y) || by.erPortrom(x, y)) return;
            if (by.erSkygge(x, y)) {
                g.fillStyle = 'rgba(0,0,0,0.5)';
                g.fillRect(x, y, 1.01, 1.01);
                return;
            }
            g.fillStyle = 'rgba(255,255,255,0.22)';
            g.fillRect(x, y, 1.01, 1.01);
            g.fillStyle = 'rgba(255,255,255,0.35)';
            for (let i = 0; i < 2; i++) {
                g.beginPath();
                g.ellipse(x + tilf(x, y, i), y + tilf(x, y, i + 3), 0.05, 0.3, 0, 0, 7);
                g.fill();
            }
        });
    },
    kjegle: (g, naer, fjern, lys, _v, uro) => {
        const rgb = uro === 'jakter' ? '255,50,40' : '255,255,255';
        g.fillStyle = `rgba(${rgb},${uro === 'rolig' ? 0.5 : 0.7})`;
        g.strokeStyle = `rgb(${rgb})`;
        g.lineWidth = 0.06;
        g.fill(naer);
        g.stroke(naer);
        g.save();
        g.clip(lys);
        g.fill(fjern);
        g.strokeStyle = '#111111';
        g.stroke(fjern);
        g.restore();
    },
    vakt: (g, f, uro) =>
        ovenfra(g, f, {
            kant: '#ffffff',
            frakk: uro === 'jakter' ? '#a11d18' : '#161616',
            lue: '#0a0a0a',
            hud: '#cccccc',
            bein: '#000000',
            merke: '#161616',
            hjelm: true,
            storrelse: 1.25,
        }),
    kurer: (g, f) =>
        ovenfra(g, f, {
            kant: '#000000',
            frakk: '#f4f4f4',
            lue: '#ffffff',
            hud: '#dddddd',
            bein: '#222222',
            merke: '#777777',
            storrelse: 1.3,
        }),
    folge: (g, f) =>
        ovenfra(g, f, {
            kant: '#000000',
            frakk: '#a8a8a8',
            lue: '#d8d8d8',
            hud: '#cccccc',
            bein: '#222222',
            merke: '#555555',
            storrelse: 1.05,
        }),
    over: (g, b, h, tid) => {
        g.strokeStyle = 'rgba(255,255,255,0.2)';
        g.lineWidth = 1;
        g.beginPath();
        for (let i = 0; i < 90; i++) {
            const x = (tilf(i, 1) * (b + 80) + 400 - ((tid * 60) % 400)) % (b + 80);
            const y = (tilf(i, 2) * h + tid * (700 + tilf(i, 3) * 300)) % h;
            g.moveTo(x, y);
            g.lineTo(x - 5, y + 20);
        }
        g.stroke();
        // Korn og riper i filmen.
        const rute = Math.floor(tid * 12);
        for (let i = 0; i < 160; i++) {
            g.fillStyle = i % 2 ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.25)';
            g.fillRect(tilf(i, rute % 97) * b, tilf(i, rute % 89, 4) * h, 1.8, 1.8);
        }
        const v = g.createRadialGradient(
            b / 2,
            h / 2,
            Math.min(b, h) * 0.3,
            b / 2,
            h / 2,
            Math.max(b, h) * 0.68
        );
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, 'rgba(0,0,0,0.75)');
        g.fillStyle = v;
        g.fillRect(0, 0, b, h);
    },
};
