// Verktøy stilene deler: støy, høydekurver, elveløp, trær og ikoner.

import { IKON } from '../ikonstreker';
import { avstand, BREDDE, erSkog, HOYDE, hoydeI, KANT } from '../terreng';
import type { Ellipse, EnhetType, Kart, Punkt } from '../typer';

export type Ctx = CanvasRenderingContext2D;

export const TAU = Math.PI * 2;

export const stoy = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
};

/** Sinus er for treg for hver piksel, så tallene regnes ut én gang. */
let tabell: Float32Array | undefined;
const lagTabell = () => Float32Array.from({ length: 65536 }, (_, i) => stoy(i & 255, i >> 8));

/** Myk støy, så flatene får flekker og ikke korn. */
export const mykStoy = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const t = (tabell ??= lagTabell());
    const her = (iy & 255) << 8;
    const under = ((iy + 1) & 255) << 8;
    const x0 = ix & 255;
    const x1 = (ix + 1) & 255;
    const a = t[her | x0] * (1 - u) + t[her | x1] * u;
    const b = t[under | x0] * (1 - u) + t[under | x1] * u;
    return a * (1 - v) + b * v;
};

export const nyttLerret = (b: number, h: number): [HTMLCanvasElement, Ctx] => {
    const lerret = document.createElement('canvas');
    lerret.width = Math.max(1, Math.round(b));
    lerret.height = Math.max(1, Math.round(h));
    return [lerret, lerret.getContext('2d')!];
};

/**
 * Så langt males landskapet. Det går forbi kartet på alle kanter, så marka fyller hele
 * skjermen uansett hvilken form den har. `skjerm.ts` gjør det høyere på firkantede skjermer.
 */
export const UT = { x: -280, y: -110, b: 1760, h: 900 };

/** Lerret for hele kartet, der én enhet er én enhet på kartet. */
export const kartLerret = (skala: number): [HTMLCanvasElement, Ctx] => {
    const [lerret, ctx] = nyttLerret(UT.b * skala, UT.h * skala);
    ctx.scale(skala, skala);
    ctx.translate(-UT.x, -UT.y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return [lerret, ctx];
};

type Farge = [number, number, number];

/**
 * Regner ut en flate piksel for piksel. `opplosning` er piksler per kartenhet: myke
 * flater kan regnes grovt og strekkes ut uten at det synes.
 */
export const flate = (
    ctx: Ctx,
    opplosning: number,
    farge: (x: number, y: number, ut: Farge) => void
) => {
    const [lerret, c] = nyttLerret(UT.b * opplosning, UT.h * opplosning);
    const bilde = c.createImageData(lerret.width, lerret.height);
    const ut: Farge = [0, 0, 0];
    for (let py = 0, i = 0; py < lerret.height; py++) {
        for (let px = 0; px < lerret.width; px++, i += 4) {
            farge(UT.x + px / opplosning, UT.y + py / opplosning, ut);
            bilde.data[i] = ut[0];
            bilde.data[i + 1] = ut[1];
            bilde.data[i + 2] = ut[2];
            bilde.data[i + 3] = 255;
        }
    }
    c.putImageData(bilde, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(lerret, UT.x, UT.y, UT.b, UT.h);
};

/** Et lite mønster som gjentar seg: papir, vev, tråd. `farge` gir [r, g, b, a]. */
export const lagFlis = (
    storrelse: number,
    farge: (x: number, y: number) => [number, number, number, number]
) => {
    const [lerret, c] = nyttLerret(storrelse, storrelse);
    const bilde = c.createImageData(storrelse, storrelse);
    for (let y = 0, i = 0; y < storrelse; y++) {
        for (let x = 0; x < storrelse; x++, i += 4) bilde.data.set(farge(x, y), i);
    }
    c.putImageData(bilde, 0, 0);
    return lerret;
};

/** Fyller hele kartet med en flis. `storrelse` er kartenheter per flis-piksel. */
export const fyllFlis = (ctx: Ctx, flis: HTMLCanvasElement, storrelse: number) => {
    ctx.save();
    ctx.scale(storrelse, storrelse);
    ctx.fillStyle = ctx.createPattern(flis, 'repeat')!;
    ctx.fillRect(UT.x / storrelse, UT.y / storrelse, UT.b / storrelse, UT.h / storrelse);
    ctx.restore();
};

/** Myk linje gjennom punktene. */
export const kurve = (ctx: Ctx, p: Punkt[], lukket = false) => {
    if (p.length < 2) return;
    if (lukket) {
        const siste = p[p.length - 1];
        ctx.moveTo((siste.x + p[0].x) / 2, (siste.y + p[0].y) / 2);
        p.forEach((q, i) => {
            const n = p[(i + 1) % p.length];
            ctx.quadraticCurveTo(q.x, q.y, (q.x + n.x) / 2, (q.y + n.y) / 2);
        });
        ctx.closePath();
        return;
    }
    ctx.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length - 1; i++) {
        ctx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
    }
    ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
};

/** Punkter med jevn avstand langs en linje, med retningen linja har der. */
export const gaaLangs = (p: Punkt[], steg: number, start = steg / 2) => {
    const ut: (Punkt & { v: number })[] = [];
    let igjen = start;
    for (let i = 1; i < p.length; i++) {
        const a = p[i - 1];
        const b = p[i];
        const lengde = avstand(a, b);
        const v = Math.atan2(b.y - a.y, b.x - a.x);
        while (igjen < lengde) {
            const t = igjen / lengde;
            ut.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, v });
            igjen += steg;
        }
        igjen -= lengde;
    }
    return ut;
};

/** Flytter hele linja sideveis. Positivt tall er til høyre for retningen. */
export const vedSiden = (p: Punkt[], d: number): Punkt[] =>
    p.map((q, i) => {
        const a = p[Math.max(0, i - 1)];
        const b = p[Math.min(p.length - 1, i + 1)];
        const l = avstand(a, b) || 1;
        return { x: q.x - ((b.y - a.y) / l) * d, y: q.y + ((b.x - a.x) / l) * d };
    });

/** Runder av hjørnene. Hver runde halverer dem. */
export const glatt = (p: Punkt[], lukket: boolean, runder = 2): Punkt[] => {
    for (let runde = 0; runde < runder; runde++) {
        const ny: Punkt[] = lukket ? [] : [p[0]];
        for (let i = lukket ? 0 : 1; i < p.length; i++) {
            const a = p[(i || p.length) - 1];
            const b = p[i];
            ny.push(
                { x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 },
                { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 }
            );
        }
        if (!lukket) ny.push(p[p.length - 1]);
        p = ny;
    }
    return p;
};

/** Elveløpet, tegnet litt mykere enn i terreng.ts, men på samme sted. */
export const elvLop = (kart: Kart): Punkt[] => {
    if (!kart.elv) return [];
    // Elva renner videre ut av bildet i begge ender.
    const p = kart.elv.punkter;
    const videre = (a: Punkt, b: Punkt): Punkt => {
        const k = 760 / avstand(a, b);
        return { x: a.x + (a.x - b.x) * k, y: a.y + (a.y - b.y) * k };
    };
    const n = p.length;
    return glatt([videre(p[0], p[1]), ...p, videre(p[n - 1], p[n - 2])], false, 3);
};

/** Hvilken vei det går nedover, og hvor bratt det er (meter per enhet). */
export const nedover = (kart: Kart, x: number, y: number) => {
    const dx = hoydeI(kart, x - 3, y) - hoydeI(kart, x + 3, y);
    const dy = hoydeI(kart, x, y - 3) - hoydeI(kart, x, y + 3);
    const l = Math.hypot(dx, dy);
    return { x: l ? dx / l : 0, y: l ? dy / l : 0, bratt: l / 6 };
};

export const inneIKart = (p: Punkt, kant = KANT) =>
    p.x > kant && p.y > kant && p.x < BREDDE - kant && p.y < HOYDE - kant;

/** Et fast tall for hvert kart, så ikke alle kart får de samme tilfeldighetene. */
export const kartFroe = (kart: Kart) =>
    [...kart.id].reduce((sum, t) => (sum * 31 + t.charCodeAt(0)) % 997, 7);

/** Trærne i skogene, bakfra og fram. */
export const plantTraer = (kart: Kart, mellom: number): Punkt[] => {
    const traer: Punkt[] = [];
    const lop = gaaLangs(elvLop(kart), 30);
    // Utenfor kartet vokser det små holt, så øyet ser hvor marka slutter.
    const holt = (p: Punkt) =>
        !inneIKart(p, -34) &&
        mykStoy(p.x / 85 + 7, p.y / 85) > 0.58 &&
        !lop.some((q) => avstand(p, q) < 75);
    const stort = (UT.b * UT.h) / (1760 * 900);
    for (let i = 0; i < 18000 * stort && traer.length < 1100 * stort; i++) {
        const p = { x: UT.x + stoy(i, 17) * UT.b, y: UT.y + stoy(29, i) * UT.h };
        if ((erSkog(kart, p.x, p.y) || holt(p)) && !traer.some((t) => avstand(t, p) < mellom))
            traer.push(p);
    }
    return traer.sort((a, b) => a.y - b.y);
};

/** Tilfeldige, men faste, punkter i hver myr. */
export const iMyr = (kart: Kart, antall: (m: Ellipse) => number, kant = 0.92): Punkt[] =>
    kart.myr
        .flatMap((m) =>
            Array.from({ length: antall(m) }, (_, i) => {
                const v = stoy(i, m.x) * TAU;
                const r = Math.sqrt(stoy(m.y, i)) * kant;
                return { x: m.x + Math.cos(v) * m.rx * r, y: m.y + Math.sin(v) * m.ry * r };
            })
        )
        .sort((a, b) => a.y - b.y);

/** En ellipse med litt ujevn kant, som punkter til `kurve`. */
export const ujevnEllipse = (
    e: { x: number; y: number; rx: number; ry: number },
    ujevn: number,
    vokst = 0,
    froe = 1
): Punkt[] => {
    const antall = Math.round((e.rx + e.ry) / 7);
    const p = Array.from({ length: antall }, (_, i) => {
        const v = (i / antall) * TAU;
        const d = vokst + (stoy(i, froe + e.x) - 0.5) * 2 * ujevn;
        return { x: e.x + Math.cos(v) * (e.rx + d), y: e.y + Math.sin(v) * (e.ry + d) };
    });
    return glatt(p, true);
};

let ikoner: Record<EnhetType, Path2D> | undefined;

/** Ikonet for avdelingstypen, `b` enheter bredt, med midten i (x, y). */
export const tegnIkon = (
    ctx: Ctx,
    type: EnhetType,
    x: number,
    y: number,
    b: number,
    farge: string,
    strek = 2.6
) => {
    ikoner ??= Object.fromEntries(
        Object.entries(IKON).map(([t, d]) => [t, new Path2D(d)])
    ) as Record<EnhetType, Path2D>;
    ctx.save();
    ctx.translate(x - b / 2, y - b / 2);
    ctx.scale(b / 24, b / 24);
    ctx.strokeStyle = farge;
    ctx.lineWidth = strek;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(ikoner[type]);
    ctx.restore();
};

/** Grønt, gult og rødt på mot-måleren, og hvor langt den er fylt. */
export const motFarge = (mot: number, farger: [string, string, string]) =>
    mot > 60 ? farger[0] : mot > 35 ? farger[1] : farger[2];

/** Halve dybden og bredden av plassen en full avdeling tar. */
export const omkrets = (form: { antall: number; bredde: number; dx: number; dy: number }) => ({
    dybde: (Math.ceil(form.antall / form.bredde) * form.dy) / 2,
    bredde: ((form.bredde - 1) * form.dx) / 2,
});

/** Setter `mal` der avdelingen står, snudd så fram er mot høyre. */
export const iRetning = (ctx: Ctx, x: number, y: number, v: number, mal: () => void) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(v);
    mal();
    ctx.restore();
};

/** Omriss av en pil langs en vei: smal bak, bred foran, med hode. Til `fill`. */
export const pilform = (vei: Punkt[], bak: number, foran: number, hode: number): Punkt[] => {
    const p = gaaLangs(vei, 6, 0);
    const slutt = vei[vei.length - 1];
    const kropp = p.filter((q) => avstand(q, slutt) > hode * 1.3);
    if (kropp.length < 2) return [];
    const n = kropp.length - 1;
    const siste = kropp[n];
    const v = Math.atan2(slutt.y - siste.y, slutt.x - siste.x);
    const side = (q: Punkt & { v: number }, i: number, s: number) => {
        const b = (bak + (foran - bak) * (i / n)) * s;
        const w = i === n ? v : q.v;
        return { x: q.x - Math.sin(w) * b, y: q.y + Math.cos(w) * b };
    };
    const vinge = (s: number) => ({
        x: siste.x - Math.sin(v) * hode * s - Math.cos(v) * hode * 0.25,
        y: siste.y + Math.cos(v) * hode * s - Math.sin(v) * hode * 0.25,
    });
    return [
        ...kropp.map((q, i) => side(q, i, 1)),
        vinge(1),
        slutt,
        vinge(-1),
        ...kropp.map((q, i) => side(q, i, -1)).reverse(),
    ];
};

export const mangekant = (ctx: Ctx, p: Punkt[]) => {
    p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.closePath();
};

/** Punkter fra en flat liste: x, y, x, y ... */
export const punkter = (tall: number[]): Punkt[] => {
    const p: Punkt[] = [];
    for (let i = 0; i < tall.length; i += 2) p.push({ x: tall[i], y: tall[i + 1] });
    return p;
};

/** Omrisset av plassene avdelingene får, med spiss der fronten er. Til `fill` og `stroke`. */
export const planrammer = (ctx: Ctx, plasser: (Punkt & { retning: number })[]) => {
    ctx.beginPath();
    ctx.lineJoin = 'round';
    for (const p of plasser) {
        const c = Math.cos(p.retning);
        const s = Math.sin(p.retning);
        mangekant(
            ctx,
            punkter([-22, -31, 20, -31, 33, 0, 20, 31, -22, 31]).map((q) => ({
                x: p.x + q.x * c - q.y * s,
                y: p.y + q.x * s + q.y * c,
            }))
        );
    }
};
