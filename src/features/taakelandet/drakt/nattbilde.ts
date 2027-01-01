// Startskjermen: trollet i måneskinn. Bak ryggen hans henger månen, foran ham står den lille med
// fakkelen, og en klatrer er på vei opp i tau. Bildet tegnes én gang. Det som rører seg (øyet,
// ildfluene, tåka og flammen) legges oppå av skjerm/start.tsx, så det går selv om maskinen har det travelt.

import { lerret, pkt, type G, type Punkt } from './lerret';
import { gran, nyPenn, rn } from './penn';
import { lillen, troll } from './troll';

/** Hvor alt står. Brukes både av tegningen og av det som rører seg oppå den. */
export const nattplass = (b: number, h: number) => {
    const hoyt = h > b * 0.95,
        /** Er skjermen omtrent kvadratisk eller høy, må trollet og granene gi plass til de små. */
        bred = b > h * 1.4,
        smal = b < h * 0.6,
        bakke = h * (hoyt ? 0.82 : 0.84),
        t = Math.min(
            h * (hoyt ? 0.52 : 0.64),
            b * (smal ? 0.52 : hoyt ? 0.54 : bred ? 0.46 : 0.42)
        ),
        tx = b * (smal ? 0.4 : hoyt ? 0.4 : bred ? 0.5 : 0.45),
        k = t / 200,
        lx = tx + t * 0.88,
        lh = Math.max(34, t * 0.16);
    return {
        bred,
        bakke,
        t,
        tx,
        k,
        lx,
        lh,
        /** Øyet til trollet. */
        oye: { x: tx + 50 * k, y: bakke + 4 - 152 * k, r: 9 * k },
        /** Flammen på fakkelen. */
        flamme: { x: lx - lh * 0.42, y: bakke - lh * 1.17 },
    };
};

const flate = (g: G, fill: string, p: Punkt[]) => {
    g.fillStyle = fill;
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
};
const lodd = (g: G, y0: number, y1: number, ...farger: string[]) => {
    const s = g.createLinearGradient(0, y0, 0, y1);
    farger.forEach((f, i) => s.addColorStop(i / (farger.length - 1), f));
    return s;
};
/** Et lysskjær. `f` er fargen med gjennomsiktighet, som #rrggbbaa. */
const glod = (g: G, x: number, y: number, r: number, f: string) => {
    const s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, f);
    s.addColorStop(1, f.slice(0, 7) + '00');
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = s;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore();
};
const runding = (g: G, x: number, y: number, r: number, f: string | CanvasGradient) => {
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
};

export const nattbilde = (g: G, b: number, h: number) => {
    nyPenn(7);
    const { bred, bakke, t, tx, k, lx, lh, oye } = nattplass(b, h);
    const rygg = (y: number, hoyde: number, farge: string) => {
        const topper = Array.from({ length: 7 }, (_, i): Punkt => [
                (i - 0.5) * (b / 5),
                y - rn(0.15, 1) * hoyde,
            ]),
            p: Punkt[] = [[-200, h]];
        for (let i = 0; i < topper.length - 1; i++) {
            const [a, c] = topper[i],
                [d, e] = topper[i + 1];
            for (let n = 0; n < 10; n++)
                p.push([a + ((d - a) * n) / 10, c + ((e - c) * n) / 10 + rn(-7, 7)]);
        }
        p.push([b + 200, y], [b + 200, h]);
        flate(g, farge, p);
    };
    const skog = (bunn: number, hoyde: number, farge: string, tett: number, spred: number) => {
        for (let x = -20; x < b + 20; x += tett)
            gran(
                g,
                x + rn(-tett, tett) * 0.5,
                bunn + rn(-spred, spred),
                hoyde * rn(0.55, 1.15),
                farge,
                0.9
            );
    };
    const dis = (y: number, hoyde: number, rgb: string, a: number) => {
        for (let i = 0; i < 22; i++) {
            const x = rn(-0.1, 1.1) * b,
                yy = y + rn(-hoyde, hoyde) * 0.4,
                r = rn(0.1, 0.26) * b;
            g.save();
            g.translate(x, yy);
            g.scale(1, (hoyde / r) * rn(0.5, 0.9));
            const s = g.createRadialGradient(0, 0, 0, 0, 0, r);
            s.addColorStop(0, `rgba(${rgb},${a})`);
            s.addColorStop(1, `rgba(${rgb},0)`);
            g.fillStyle = s;
            g.fillRect(-r, -r, 2 * r, 2 * r);
            g.restore();
        }
    };

    // Himmelen, stjernene og månen.
    g.fillStyle = lodd(g, 0, bakke, '#070d1f', '#122845', '#2b5766', '#8fae98');
    g.fillRect(0, 0, b, h);
    for (let i = 0; i < 260; i++)
        runding(g, rn(0, b), rn(0, h * 0.5), rn(0.4, 1.4), `rgba(255,244,214,${rn(0.15, 0.9)})`);
    // Sammenlagt er det mye himmel, så der står månen stor og høyt oppe.
    const smal = b < h * 0.6,
        mx = smal ? b * 0.62 : tx - 20 * k,
        my = smal ? h * 0.36 : bakke - 178 * k,
        mr = smal ? b * 0.26 : t * 0.34;
    glod(g, mx, my, mr * 3, '#bfe0c055');
    runding(g, mx, my, mr, lodd(g, my - mr, my + mr, '#fff8dc', '#e9e2b4'));
    for (const [a, c, r] of [
        [-0.35, -0.2, 0.18],
        [0.25, 0.1, 0.12],
        [-0.05, 0.4, 0.09],
        [0.3, -0.45, 0.07],
    ])
        runding(g, mx + a * mr, my + c * mr, r * mr, '#d8d2a455');

    // Åsene og skogen, mørkere jo nærmere de er.
    rygg(bakke - h * 0.17, h * 0.22, '#2d5663');
    dis(bakke - h * 0.17, h * 0.1, '170,205,185', 0.22);
    rygg(bakke - h * 0.08, h * 0.16, '#1d3c4e');
    skog(bakke - h * 0.07, h * 0.13, '#17323f', b / 70, h * 0.03);
    dis(bakke - h * 0.06, h * 0.09, '150,190,180', 0.25);
    skog(bakke - h * 0.01, h * 0.17, '#0f222e', b / 34, h * 0.02);
    dis(bakke - h * 0.01, h * 0.06, '150,190,180', 0.2);
    g.fillStyle = lodd(g, bakke - 6, h, '#101c22', '#05090d');
    g.fillRect(0, bakke - 2, b, h);

    // Trollet tegnes for seg, så det kan mørknes og få måneskinn i kanten.
    const q = g.getTransform().a,
        bilde = lerret(
            b,
            h,
            (c) => {
                nyPenn(23);
                troll(c, tx, bakke + 4, t);
            },
            q
        ),
        kant = lerret(
            b,
            h,
            (c) => {
                c.drawImage(bilde, 0, 0, b, h);
                c.globalCompositeOperation = 'source-in';
                c.fillStyle = '#cfe8c8';
                c.fillRect(0, 0, b, h);
                c.globalCompositeOperation = 'destination-out';
                c.drawImage(bilde, -3.5, 3.5, b, h);
            },
            q
        ),
        tg = bilde.getContext('2d')!;
    tg.globalCompositeOperation = 'source-atop';
    tg.fillStyle = lodd(tg, bakke - t, bakke, '#0b122080', '#05080fc0');
    tg.fillRect(0, 0, b, h);
    g.drawImage(bilde, 0, 0, b, h);
    g.save();
    g.shadowColor = '#cfe8c8';
    g.shadowBlur = 10;
    g.drawImage(kant, 0, 0, b, h);
    g.restore();

    // Øyet lyser gjennom mørket.
    glod(g, oye.x, oye.y, 46 * k, '#ffa62e99');
    g.fillStyle = '#ffd36a';
    g.beginPath();
    g.ellipse(oye.x, oye.y, oye.r, 6 * k, 0.15, 0, 7);
    g.fill();
    g.fillStyle = '#1b100c';
    g.beginPath();
    g.ellipse(oye.x + 3 * k, oye.y + k, 2.2 * k, 4.6 * k, 0, 0, 7);
    g.fill();
    runding(g, oye.x + 0.5 * k, oye.y - 2 * k, 1.3 * k, '#fff6d8');

    // Klatreren henger bak på ryggen. Er skjermen smal, har hen kommet lenger opp.
    const opp = Math.max(-168, (40 - tx) / k),
        opphoyde = -74 - (opp + 168) * 0.5;
    klatrer(g, tx + opp * k, bakke + opphoyde * k, Math.max(26, t * 0.085), [
        tx + (opp + 56) * k,
        bakke + (opphoyde - 60) * k,
    ]);

    // Den lille og lyset fra fakkelen.
    glod(g, lx - lh * 0.4, bakke - lh * 1.1, t * 0.75, '#ff9a3a66');
    g.save();
    g.translate(lx, bakke + 4);
    g.scale(1, 0.16);
    glod(g, 0, 0, t * 0.6, '#ffab4acc');
    g.restore();
    lillen(g, lx, bakke + 5, lh);

    // Granene helt foran rammer inn bildet. De må ikke skjule klatreren eller den lille.
    const foran = bred
        ? [
              [0, 1.02],
              [0.07, 0.68],
              [0.13, 0.4],
              [1, 0.9],
              [0.94, 0.55],
          ]
        : [
              [-0.02, 0.62],
              [1.03, 0.5],
          ];
    for (const [u, hoyde] of foran)
        gran(g, u * b, h * 0.99, h * hoyde * (bred ? 0.8 : 0.55), '#03070b', 1);
    const s = g.createRadialGradient(
        b / 2,
        h * 0.48,
        Math.min(b, h) * 0.35,
        b / 2,
        h / 2,
        Math.hypot(b, h) * 0.62
    );
    s.addColorStop(0, '#05081000');
    s.addColorStop(1, '#05081099');
    g.fillStyle = s;
    g.fillRect(0, 0, b, h);
};

/** Den lille klatreren i tau. */
const klatrer = (g: G, x: number, y: number, s: number, feste: Punkt) => {
    g.strokeStyle = '#e8c98a';
    g.lineWidth = s * 0.06;
    g.beginPath();
    g.moveTo(...feste);
    g.quadraticCurveTo(x + s * 0.35, (y + feste[1]) / 2, x, y);
    g.stroke();
    g.save();
    g.translate(x, y);
    g.scale(s / 24, s / 24);
    const lem = (p: string, w: number, f: string) => {
        g.strokeStyle = f;
        g.lineWidth = w;
        g.beginPath();
        pkt(p).forEach(([a, c], i) => (i ? g.lineTo(a, c) : g.moveTo(a, c)));
        g.stroke();
    };
    lem('0,0 -6,-5', 3, '#b4402f');
    lem('0,2 -7,5 -6,11', 3, '#2a1c18');
    lem('1,2 6,6 4,12', 3, '#2a1c18');
    lem('0,-6 0,3', 6.5, '#b4402f');
    lem('1,-5 7,-9 8,-15', 3, '#b4402f');
    runding(g, 0, -11, 4, '#f0c9a0');
    g.restore();
};
