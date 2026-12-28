// Tegningen. Stein er lys mens stillaset står, og mørkner når det er borte, så kreftene kan lyse.

import type { Brett } from './brett';
import { hull } from './dom';
import { avstand, delOpp, loddrett, paaStreken, underlagPoly } from './geometri';
import { skyv, TALL, type Sim } from './sim';
import { blandet, STIL, tilf, type Flate } from './stil';
import type { Del, Poly, Punkt } from './typer';

let flate: Flate = { b: 0, h: 0, x: 0, y: 0, skala: 1, mork: 0 };
const par = (navn: keyof typeof STIL.par, mork: number) => blandet(...STIL.par[navn], mork);

export interface Kamera {
    skala: number;
    x: number;
    y: number;
}

export type Form = 'staaende' | 'liggende' | 'vid';

/** Plass til knapper og beskjed øverst. */
const TOPP: Record<Form, number> = { staaende: 112, liggende: 60, vid: 70 };

/**
 * På en stående skjerm vises bare høyre halvdel når eleven bygger likt på begge sider.
 * Da blir steinene nesten dobbelt så store.
 */
export const lagKamera = (
    brett: Brett,
    b: number,
    h: number,
    form: Form,
    halv: boolean
): Kamera => {
    const u = halv ? { ...brett.utsnitt, x0: -1.4 } : brett.utsnitt;
    const plass = h - TOPP[form] - 8;
    const skala = Math.max(4, Math.min(b / (u.x1 - u.x0), plass / (u.y1 - u.y0)));
    const luft = plass - skala * (u.y1 - u.y0);
    return {
        skala,
        x: b / 2 - ((u.x0 + u.x1) / 2) * skala,
        y: h - 8 - luft * 0.4 + u.y0 * skala,
    };
};

export const tilSkjerm = (k: Kamera, p: Punkt): Punkt => ({
    x: k.x + p.x * k.skala,
    y: k.y - p.y * k.skala,
});
export const tilVerden = (k: Kamera, p: Punkt): Punkt => ({
    x: (p.x - k.x) / k.skala,
    y: (k.y - p.y) / k.skala,
});

type Lerret = CanvasRenderingContext2D;

const sti = (c: Lerret, k: Kamera, poly: Poly) => {
    c.beginPath();
    poly.forEach((p, i) => {
        const x = k.x + p.x * k.skala;
        const y = k.y - p.y * k.skala;
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
    });
    c.closePath();
};

const linje = (c: Lerret, k: Kamera, p: Punkt[]) => {
    c.beginPath();
    p.forEach((q, i) => {
        const s = tilSkjerm(k, q);
        if (i) c.lineTo(s.x, s.y);
        else c.moveTo(s.x, s.y);
    });
    c.stroke();
};

const landskap = (
    c: Lerret,
    k: Kamera,
    brett: Brett,
    b: number,
    h: number,
    mork: number,
    folk: number,
    hopp?: (i: number) => number
) => {
    flate = { b, h, x: k.x, y: k.y, skala: k.skala, mork };
    c.lineCap = 'butt';
    STIL.himmel(c, flate);
    for (const z of brett.soner) {
        const p = tilSkjerm(k, { x: z.x0, y: z.y1 });
        const q = tilSkjerm(k, { x: z.x1, y: z.y0 });
        if (z.slag === 'rom') {
            c.globalAlpha = 0.72;
            c.fillStyle = par('rom', mork);
            c.fillRect(p.x, p.y, q.x - p.x, q.y - p.y);
            c.globalAlpha = 1;
            // Folk på gulvet viser at rommet skal være fritt. De er ute mens stillaset tas ned.
            if (folk > 0) {
                c.globalAlpha = folk;
                [0.18, 0.3, 0.62, 0.8].forEach((f, i) => {
                    c.fillStyle = par('folk', mork);
                    mann(c, k, { x: z.x0 + (z.x1 - z.x0) * f, y: z.y0 }, STIL.klaer[i], hopp?.(i));
                });
                c.globalAlpha = 1;
            }
        }
    }
    for (const p of brett.bakke) {
        c.fillStyle = par('bakke', mork);
        sti(c, k, p);
        c.fill();
        c.save();
        c.clip();
        STIL.bakke(c, flate);
        c.restore();
    }
};

/** Vannet ligger foran steinene, så de synker ned i det. */
const vann = (c: Lerret, k: Kamera, brett: Brett, h: number, mork: number) => {
    for (const z of brett.soner) {
        if (z.slag !== 'vann') continue;
        const p = tilSkjerm(k, { x: z.x0, y: z.y1 - 1.1 });
        c.fillStyle = par('vann', mork);
        c.globalAlpha = 0.55;
        c.fillRect(p.x, p.y, (z.x1 - z.x0) * k.skala, h - p.y);
        c.globalAlpha = 1;
    }
};

/** En dukke av tre: rund kropp, rundt hode og lue. `hopp` er hvor høyt den er over bakken, i meter. */
const mann = (c: Lerret, k: Kamera, p: Punkt, klaer: string, hopp = 0) => {
    const s = tilSkjerm(k, { x: p.x, y: p.y + hopp });
    const m = k.skala;
    const hud = c.fillStyle;
    c.lineWidth = Math.max(1, 0.045 * m);
    c.strokeStyle = 'rgba(60,30,14,0.55)';
    c.fillStyle = klaer;
    c.beginPath();
    c.moveTo(s.x - 0.17 * m, s.y - 1.24 * m);
    c.quadraticCurveTo(s.x, s.y - 1.36 * m, s.x + 0.17 * m, s.y - 1.24 * m);
    c.quadraticCurveTo(s.x + 0.33 * m, s.y - 0.5 * m, s.x + 0.29 * m, s.y);
    c.lineTo(s.x - 0.29 * m, s.y);
    c.quadraticCurveTo(s.x - 0.33 * m, s.y - 0.5 * m, s.x - 0.17 * m, s.y - 1.24 * m);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.fillRect(s.x - 0.18 * m, s.y - 0.95 * m, 0.07 * m, 0.75 * m);
    c.fillStyle = hud;
    c.beginPath();
    c.arc(s.x, s.y - 1.45 * m, 0.25 * m, 0, 7);
    c.fill();
    c.stroke();
    c.fillStyle = klaer;
    c.beginPath();
    c.arc(s.x, s.y - 1.5 * m, 0.26 * m, Math.PI, 0);
    c.fill();
    c.stroke();
    c.fillStyle = '#4a2a18';
    for (const x of [-0.08, 0.1]) {
        c.beginPath();
        c.arc(s.x + x * m, s.y - 1.41 * m, 0.032 * m, 0, 7);
        c.fill();
    }
};

/** En lekeokse på hjul. Hjulene triller like langt som oksen går. */
const okse = (c: Lerret, k: Kamera, p: Punkt, helling: number) => {
    const s = tilSkjerm(k, p);
    const m = k.skala;
    const runding = (farge: string, x: number, y: number, b: number, h: number, r: number) => {
        c.fillStyle = farge;
        c.beginPath();
        c.roundRect(x * m, y * m, b * m, h * m, r * m);
        c.fill();
        c.stroke();
    };
    const prikk = (farge: string, x: number, y: number, r: number) => {
        c.fillStyle = farge;
        c.beginPath();
        c.arc(x * m, y * m, r * m, 0, 7);
        c.fill();
    };
    c.save();
    c.translate(s.x, s.y);
    c.rotate(-helling);
    c.strokeStyle = 'rgba(60,30,14,0.7)';
    c.lineWidth = Math.max(1, 0.05 * m);
    // Halen, beina og kroppen.
    c.beginPath();
    c.moveTo(-1.12 * m, -1.15 * m);
    c.quadraticCurveTo(-1.42 * m, -1 * m, -1.32 * m, -0.62 * m);
    c.stroke();
    runding('#a8693c', -1, -0.72, 0.34, 0.5, 0.05);
    runding('#a8693c', 0.24, -0.72, 0.34, 0.5, 0.05);
    runding('#c98550', -1.15, -1.4, 1.9, 0.86, 0.3);
    c.fillStyle = '#f6e3c4';
    c.beginPath();
    c.ellipse(-0.35 * m, -0.92 * m, 0.34 * m, 0.22 * m, 0.2, 0, 7);
    c.fill();
    // Horn, hode og mule.
    c.save();
    c.strokeStyle = '#f6e3c4';
    c.lineWidth = 0.11 * m;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0.72 * m, -1.62 * m);
    c.quadraticCurveTo(0.66 * m, -1.9 * m, 0.86 * m, -1.98 * m);
    c.moveTo(0.98 * m, -1.62 * m);
    c.quadraticCurveTo(1.04 * m, -1.86 * m, 1.22 * m, -1.88 * m);
    c.stroke();
    c.restore();
    runding('#c98550', 0.52, -1.68, 0.68, 0.66, 0.2);
    runding('#f6e3c4', 0.92, -1.34, 0.36, 0.32, 0.13);
    prikk('#3a1f12', 0.86, -1.44, 0.06);
    prikk('#3a1f12', 1.16, -1.22, 0.035);
    // Brettet den står på, og hjulene.
    runding('#3f9ae0', -1.2, -0.3, 1.95, 0.14, 0.06);
    for (const x of [-0.85, 0.4]) {
        c.save();
        c.translate(x * m, -0.18 * m);
        c.rotate(p.x / 0.18);
        c.fillStyle = '#ef5b4c';
        c.beginPath();
        c.arc(0, 0, 0.18 * m, 0, 7);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(-0.12 * m, 0);
        c.lineTo(0.12 * m, 0);
        c.stroke();
        c.restore();
    }
    // Lasset på ryggen.
    for (const [x, y, farge] of [
        [-0.95, -1.84, '#58b368'],
        [-0.45, -1.84, '#a56cd6'],
        [-0.7, -2.28, '#f7c23c'],
    ] as const)
        runding(farge, x, y, 0.48, 0.44, 0.05);
    c.restore();
};

/** Fargede papirbiter som drysser når bygget står. */
const konfetti = (c: Lerret, b: number, h: number, tid: number) => {
    const farger = STIL.klaer;
    for (let i = 0; i < 90; i++) {
        const t = tid - tilf(i, 1) * 0.9;
        if (t < 0) continue;
        const y = -20 + t * (h * 0.32 + tilf(i, 2) * h * 0.25);
        if (y > h) continue;
        c.save();
        c.translate(tilf(i, 3) * b + Math.sin(t * 3 + i) * 16, y);
        c.rotate(t * (2 + tilf(i, 4) * 5));
        c.scale(1, Math.cos(t * 6 + i));
        c.fillStyle = farger[i % farger.length];
        c.fillRect(-5, -3.5, 10, 7);
        c.restore();
    }
};

/** Kilen mellom to buer som møtes på toppen. Bare til pynt: fugen i sim.ts bærer kraften. */
const kiler = (deler: Del[], steiner: (id: number) => Poly[]): Poly[] => {
    const ut: Poly[] = [];
    const ender = deler
        .filter((d) => !loddrett(d))
        .flatMap((d) => {
            const s = steiner(d.id);
            const forst = s[0];
            const sist = s[s.length - 1];
            return [
                { id: d.id, under: forst[0], over: forst[3] },
                { id: d.id, under: sist[1], over: sist[2] },
            ];
        });
    ender.forEach((e, i) => {
        for (const f of ender.slice(i + 1)) {
            if (e.id === f.id || avstand(e.under, f.under) > 0.2) continue;
            const l = avstand(e.over, f.over);
            if (l > 0.03 && l < 1.2) ut.push([e.under, e.over, f.over, f.under]);
        }
    });
    return ut;
};

const vektTekst = (c: Lerret, k: Kamera, p: Punkt, vekt: number) => {
    const s = tilSkjerm(k, p);
    const m = k.skala;
    const h = 1.15 * m;
    c.fillStyle = '#fff';
    c.font = `700 ${Math.max(12, 0.42 * m)}px "Schibsted Grotesk Variable", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`${Math.round(vekt / 10)} tonn`, s.x, s.y - h / 2);
};

/** Den tunge steinen i tauet sitt. */
const blokk = (c: Lerret, k: Kamera, p: Punkt, tau: boolean, vekt: number) => {
    const s = tilSkjerm(k, p);
    const m = k.skala;
    const b = 1.9 * m;
    const h = 1.15 * m;
    if (tau) {
        c.strokeStyle = STIL.farge.tre;
        c.lineWidth = Math.max(2, 0.07 * m);
        c.beginPath();
        c.moveTo(s.x, -10);
        c.lineTo(s.x, s.y - h - 0.5 * m);
        c.lineTo(s.x - b * 0.35, s.y - h);
        c.moveTo(s.x, s.y - h - 0.5 * m);
        c.lineTo(s.x + b * 0.35, s.y - h);
        c.stroke();
    }
    c.fillStyle = STIL.farge.blokk;
    c.strokeStyle = STIL.farge.strek;
    c.lineWidth = 2.5;
    c.beginPath();
    c.roundRect(s.x - b / 2, s.y - h, b, h, 0.08 * m);
    c.fill();
    c.stroke();
    vektTekst(c, k, p, vekt);
};

export interface ByggBilde {
    /** Delen som nettopp ble lagt, og sekunder siden. Steinene spretter på plass én etter én. */
    lagt?: { id: number; alder: number } | null;
    brett: Brett;
    deler: Del[];
    valgt: number | null;
    /** Vis håndtak på endene av den valgte delen. */
    ender: boolean;
    /** Delen som blir dratt akkurat nå, og punktet hånda har festet i. */
    utkast: number | null;
    feste: Punkt | null;
    ulovlig: Set<number>;
    /** Der det sviktet sist. */
    merke: { sted: Punkt; pil?: Punkt } | null;
    /** Hånda som viser grepet. */
    hint: { fra: Punkt; til: Punkt } | null;
    /** Bare høyre side synes, og den andre blir lik. */
    halv: boolean;
    tid: number;
}

const stillas = (c: Lerret, k: Kamera, brett: Brett, deler: Del[], fall: number) => {
    // Stolper fra undersiden av hver liggende del og ned til bakken.
    c.save();
    c.globalAlpha *= 1 - fall;
    c.translate(0, fall * 60);
    c.strokeStyle = STIL.farge.tre;
    c.lineWidth = Math.max(2, 0.09 * k.skala);
    for (const d of deler) {
        if (loddrett(d)) continue;
        const bredde = Math.abs(d.b.x - d.a.x);
        const antall = Math.max(1, Math.round(bredde / 1.6));
        const punkter = Array.from(
            { length: antall },
            (_, i) => paaStreken(d, (i + 0.5) / antall).p
        );
        for (const p of punkter) {
            const bunn = underlagPoly(brett.bakke, p.x) ?? 0;
            linje(c, k, [p, { x: p.x, y: Math.min(p.y, bunn) }]);
        }
        c.lineWidth *= 0.7;
        for (let i = 1; i < punkter.length; i++) {
            const p = punkter[i - 1];
            const q = punkter[i];
            const y = Math.min(p.y, q.y) - 0.5;
            if (y > 0.4)
                linje(c, k, [
                    { x: p.x, y },
                    { x: q.x, y },
                ]);
        }
        c.lineWidth /= 0.7;
        // Bordet steinene ligger på.
        linje(
            c,
            k,
            Array.from({ length: 21 }, (_, i) => paaStreken(d, i / 20).p)
        );
    }
    c.restore();
};

const ring = (c: Lerret, k: Kamera, sted: Punkt, pil: Punkt | undefined, tid: number) => {
    const s = tilSkjerm(k, sted);
    const r = 24 + Math.sin(tid * 4) * 3;
    c.strokeStyle = STIL.farge.strekk;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(s.x, s.y, r, 0, 7);
    c.stroke();
    if (!pil) return;
    const x = s.x + pil.x * (r + 8);
    const l = pil.x * 46;
    c.beginPath();
    c.moveTo(x, s.y);
    c.lineTo(x + l, s.y);
    c.moveTo(x + l - pil.x * 13, s.y - 11);
    c.lineTo(x + l, s.y);
    c.lineTo(x + l - pil.x * 13, s.y + 11);
    c.stroke();
};

const haandtak = (c: Lerret, s: Punkt, r: number) => {
    c.fillStyle = '#fff';
    c.strokeStyle = STIL.farge.valgt;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(s.x, s.y, r, 0, 7);
    c.fill();
    c.stroke();
};

/** Midten av den valgte delen, der eleven drar for å bøye den. */
export const midtpunkt = (d: Del): Punkt => {
    const { p, normal } = paaStreken(d, 0.5);
    const loft = loddrett(d) ? 0 : d.t / 2;
    return { x: p.x + normal.x * loft, y: p.y + normal.y * loft };
};

const haand = (c: Lerret, s: Punkt, trykk: number) => {
    c.save();
    c.translate(s.x, s.y);
    c.fillStyle = 'rgba(47,111,237,0.25)';
    c.beginPath();
    c.arc(0, 0, 12 + trykk * 10, 0, 7);
    c.fill();
    // Pekefinger, knyttet hånd og tommel. Fingertuppen er i (0, 0).
    c.rotate(-0.3);
    c.fillStyle = '#fff';
    c.strokeStyle = STIL.farge.strek;
    c.lineWidth = 2.5;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-6, 5);
    c.arc(0, 4, 6, Math.PI, 0);
    c.lineTo(6, 21);
    c.arc(11, 22, 5, Math.PI, 0);
    c.arc(21, 24, 5, Math.PI, 0);
    c.arc(30, 27, 4.5, Math.PI, 0);
    c.lineTo(34, 40);
    c.quadraticCurveTo(33, 54, 20, 55);
    c.lineTo(8, 55);
    c.quadraticCurveTo(1, 54, -3, 47);
    c.lineTo(-13, 34);
    c.quadraticCurveTo(-15, 27, -6, 31);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
};

export const tegnBygg = (c: Lerret, k: Kamera, b: number, h: number, o: ByggBilde) => {
    landskap(c, k, o.brett, b, h, 0, 1);
    stillas(c, k, o.brett, o.deler, 0);
    vann(c, k, o.brett, h, 0);
    if (o.brett.dekk) {
        const { x0, x1, y } = o.brett.dekk;
        const steiner = o.deler.flatMap((d) => delOpp(d).steiner);
        const apne = hull(steiner, o.brett);
        if (apne.length) {
            // Stiplet strek der taket mangler.
            const s = tilSkjerm(k, { x: x0, y: y + 0.3 });
            const e = tilSkjerm(k, { x: x1, y: y + 0.3 });
            c.strokeStyle = STIL.farge.valgt;
            c.globalAlpha = 0.55;
            c.lineWidth = 3;
            c.setLineDash([10, 8]);
            c.beginPath();
            c.moveTo(s.x, s.y);
            c.lineTo(e.x, e.y);
            c.stroke();
            c.setLineDash([]);
            c.globalAlpha = 1;
        }
    }
    for (const p of kiler(o.deler, (id) => delOpp(o.deler.find((d) => d.id === id)!).steiner)) {
        sti(c, k, p);
        c.fillStyle = par('vegg', 0);
        c.fill();
    }
    for (const d of o.deler) {
        const gal = o.ulovlig.has(d.id);
        const valgt = o.valgt === d.id || o.utkast === d.id;
        const kant = gal ? STIL.farge.strekk : valgt ? STIL.farge.valgt : null;
        const lagt = o.lagt && (o.lagt.id === d.id || o.lagt.id === d.tvilling) ? o.lagt : null;
        delOpp(d).steiner.forEach((s, i) => {
            // Hver stein faller det siste stykket og spretter så vidt.
            const t = lagt ? Math.min(1, Math.max(0, (lagt.alder - i * 0.022) / 0.2)) : 1;
            const loft = (1 - t) * (1 - t) * 0.5 + Math.sin(t * Math.PI) * 0.05 * (t < 1 ? 1 : 0);
            STIL.stein(
                c,
                s.map((q) => tilSkjerm(k, { x: q.x, y: q.y + loft })),
                {
                    nr: d.id * 17 + i,
                    fyll: gal ? STIL.farge.gal : par(d.fast ? 'vegg' : 'stein', 0),
                    kant,
                    vegg: !!d.fast,
                },
                flate
            );
        });
    }
    c.fillStyle = STIL.farge.valgt;
    for (const f of o.brett.fester) {
        const s = tilSkjerm(k, f);
        c.beginPath();
        c.arc(s.x, s.y, 7, 0, 7);
        c.fill();
    }
    if (o.halv) {
        const x = tilSkjerm(k, { x: 0, y: 0 }).x;
        c.strokeStyle = STIL.farge.valgt;
        c.globalAlpha = 0.4;
        c.lineWidth = 2;
        c.setLineDash([3, 7]);
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 1;
    }
    for (const l of o.brett.laster ?? []) {
        if (l.slag === 'blokk') blokk(c, k, { x: l.x!, y: l.y! }, true, l.vekt);
    }
    if (o.merke) ring(c, k, o.merke.sted, o.merke.pil, o.tid);
    const v = o.deler.find((d) => d.id === o.valgt);
    if (v && o.utkast === null) {
        if (!v.fast) {
            if (o.ender) for (const p of [v.a, v.b]) haandtak(c, tilSkjerm(k, p), 11);
            if (!loddrett(v)) {
                const s = tilSkjerm(k, midtpunkt(v));
                haandtak(c, s, 17);
                c.beginPath();
                for (const r of [-1, 1]) {
                    c.moveTo(s.x - 5, s.y + r * 3);
                    c.lineTo(s.x, s.y + r * 9);
                    c.lineTo(s.x + 5, s.y + r * 3);
                }
                c.stroke();
            }
        }
    }
    if (o.feste) {
        const s = tilSkjerm(k, o.feste);
        c.strokeStyle = STIL.farge.valgt;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(s.x, s.y, 13, 0, 7);
        c.stroke();
    }
    if (o.hint) {
        const f = (o.tid % 2.4) / 2.4;
        const g = Math.min(1, Math.max(0, (f - 0.15) / 0.6));
        const e = g * g * (3 - 2 * g);
        const fra = tilSkjerm(k, o.hint.fra);
        const til = tilSkjerm(k, o.hint.til);
        const naa = { x: fra.x + (til.x - fra.x) * e, y: fra.y + (til.y - fra.y) * e };
        c.strokeStyle = STIL.farge.valgt;
        c.globalAlpha = 0.5;
        c.lineWidth = 6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(fra.x, fra.y);
        c.lineTo(naa.x, naa.y);
        c.stroke();
        c.globalAlpha = f > 0.88 ? (1 - f) / 0.12 : 1;
        haand(c, naa, f > 0.1 && f < 0.8 ? 0 : 1);
        c.globalAlpha = 1;
    }
};

/** Kraftlinja: der trykket går gjennom hver fuge. Holder den seg inne i steinen, står det. */
const kraftlinjer = (s: Sim) => {
    const ut: { p: Punkt; n: number }[][] = [];
    for (const d of s.deler) {
        const snitt = new Map<number, { x: number; y: number; n: number }>();
        const siste = s.klosser.reduce((m, k) => (k.del === d.id ? Math.max(m, k.nr) : m), 0);
        for (const f of s.fuger) {
            if (f.slag === 'side' || f.slutt) continue;
            // Det som hviler på toppen av en vegg, hører med i linja til veggen også.
            const b = s.klosser[f.b];
            const oppaa =
                f.slag === 'ende' &&
                loddrett(d) &&
                b.del === d.id &&
                (b.nr === 0 || b.nr === siste);
            if (f.del !== d.id && !oppaa) continue;
            const nr = f.del === d.id ? f.nr : b.nr === 0 ? 0 : siste + 1;
            const k = s.klosser[f.a];
            const naa = snitt.get(nr) ?? { x: 0, y: 0, n: 0 };
            for (const j of f.fjaerer) {
                const n = Math.max(0, j.kraft);
                naa.x += n * (k.x + k.cos * j.ax - k.sin * j.ay);
                naa.y += n * (k.y + k.sin * j.ax + k.cos * j.ay);
                naa.n += n;
            }
            snitt.set(nr, naa);
        }
        let rekke: { p: Punkt; n: number }[] = [];
        for (const nr of [...snitt.keys()].sort((a, b) => a - b)) {
            const v = snitt.get(nr)!;
            if (v.n < 1) {
                ut.push(rekke);
                rekke = [];
            } else rekke.push({ p: { x: v.x / v.n, y: v.y / v.n }, n: v.n });
        }
        ut.push(rekke);
    }
    return ut.filter((r) => r.length > 1);
};

export interface Stov {
    x: number;
    y: number;
    vx: number;
    vy: number;
    liv: number;
    r: number;
}

export interface KjorBilde {
    brett: Brett;
    sim: Sim;
    stov: Stov[];
    /** Det står, og folk kan gå inn igjen. */
    klart: boolean;
    /** Sekunder siden det ble klart. Uten tall er det ingen fest. */
    fest?: number;
    merke: { sted: Punkt; pil?: Punkt } | null;
    tid: number;
}

export const tegnKjor = (c: Lerret, k: Kamera, b: number, h: number, o: KjorBilde) => {
    const { sim: s, brett } = o;
    const mork = Math.min(1, s.tid / 0.8);
    const { fest } = o;
    const hopp = (i: number) =>
        fest === undefined || fest > 3.2 ? 0 : Math.abs(Math.sin(fest * 7 + i * 1.3)) * 0.32;
    landskap(c, k, brett, b, h, mork, o.klart ? 1 : 1 - mork, hopp);
    if (s.tid < 1) stillas(c, k, brett, s.deler, s.tid);

    const last = new Map<number, number>();
    for (const f of s.fuger) {
        if (f.slutt) continue;
        let n = 0;
        let flate = 0;
        for (const j of f.fjaerer) {
            n += Math.max(0, j.kraft);
            flate += j.flate;
        }
        for (const i of [f.a, f.b]) last.set(i, Math.max(last.get(i) ?? 0, n / flate));
    }
    const fast = new Set(s.deler.filter((d) => d.fast).map((d) => d.id));
    const polyer = (id: number) => s.klosser.filter((q) => q.del === id).map((q) => q.poly);
    for (const p of kiler(s.deler, polyer)) {
        sti(c, k, p);
        c.fillStyle = par('vegg', mork);
        c.fill();
    }
    s.klosser.forEach((kloss, i) => {
        if (kloss.del < 0) return;
        const vegg = fast.has(kloss.del);
        const grunn = par(vegg ? 'vegg' : 'stein', mork);
        // Jo mer steinen klemmes, jo varmere blir den.
        const varm = mork < 1 ? 0 : Math.min(0.5, (last.get(i) ?? 0) / 1000);
        STIL.stein(
            c,
            kloss.poly.map((q) => tilSkjerm(k, q)),
            {
                nr: kloss.del * 17 + kloss.nr,
                fyll: blandet(grunn, STIL.farge.varm, varm),
                kant: null,
                vegg,
            },
            flate
        );
    });

    // Strekk: røde streker i fugene som blir dratt fra hverandre, og sprekker der de har røket.
    c.lineCap = 'round';
    for (const f of s.fuger) {
        if (f.slutt || f.slag === 'side') continue;
        const a = s.klosser[f.a];
        for (const j of f.fjaerer) {
            const drag = j.hel ? (j.apen * TALL.stivhet) / TALL.strekk : 0;
            const sprukket = !j.hel && j.apen > 0.004;
            if (drag < 0.12 && !sprukket) continue;
            const p = tilSkjerm(k, {
                x: a.x + a.cos * j.ax - a.sin * j.ay,
                y: a.y + a.sin * j.ax + a.cos * j.ay,
            });
            c.fillStyle = STIL.farge.strekk;
            c.globalAlpha = sprukket ? 1 : Math.min(1, drag) * 0.85;
            c.beginPath();
            c.arc(p.x, p.y, (sprukket ? 0.09 : 0.05 + 0.09 * drag) * k.skala, 0, 7);
            c.fill();
        }
    }
    c.globalAlpha = 1;

    const linjer = kraftlinjer(s);
    c.strokeStyle = STIL.farge.trykk;
    c.globalCompositeOperation = STIL.glod;
    c.lineJoin = 'round';
    for (const r of linjer) {
        // Gløden er én sammenhengende strek, så den ikke klumper seg i hver fuge.
        const snitt = r.reduce((sum, v) => sum + tykk(k, v.n), 0) / r.length;
        for (const [bredde, styrke] of [
            [4, 0.12],
            [2.2, 0.2],
        ]) {
            c.globalAlpha = styrke;
            c.lineWidth = bredde * snitt;
            linje(
                c,
                k,
                r.map((v) => v.p)
            );
        }
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    // En mørk kant bak, så linja er tydelig oppå fargede klosser.
    c.strokeStyle = 'rgba(30,16,30,0.6)';
    for (const r of linjer) stripe(c, k, r, 4);
    c.strokeStyle = STIL.farge.trykk;
    for (const r of linjer) stripe(c, k, r);
    // Skyvet som går over fra en vegg til en pilar ved siden av.
    for (const f of s.fuger) {
        if (f.slag !== 'side' || f.slutt) continue;
        const a = s.klosser[f.a];
        const p = { x: 0, y: 0 };
        let n = 0;
        for (const j of f.fjaerer) {
            const kraft = Math.max(0, j.kraft);
            p.x += kraft * (a.x + a.cos * j.ax - a.sin * j.ay);
            p.y += kraft * (a.y + a.sin * j.ax + a.cos * j.ay);
            n += kraft;
        }
        if (n < 2 || a.del < 0) continue;
        const nx = (a.cos * f.nx - a.sin * f.ny) * 0.35;
        const ny = (a.sin * f.nx + a.cos * f.ny) * 0.35;
        stripe(c, k, [
            { p: { x: p.x / n - nx, y: p.y / n - ny }, n },
            { p: { x: p.x / n + nx, y: p.y / n + ny }, n },
        ]);
    }

    // Pilene viser hvor hardt buen skyver til sidene.
    if (s.ras === null) {
        for (const v of skyv(s)) {
            const kn = Math.abs(v.kraft);
            const vei = Math.sign(v.kraft);
            // Bare skyv utover fra midten av brettet. Støttene skyver innover.
            if (kn < 4 || vei !== Math.sign(v.sted.x)) continue;
            const q = tilSkjerm(k, v.sted);
            if (q.x < 0 || q.x > b) continue;
            const l = Math.min(1.5, 0.3 + kn / 60) * k.skala;
            const b0 = Math.max(4, 0.13 * k.skala);
            // Hele pila skal synes, også når foten står ytterst på skjermen.
            const plass = b / 2 - l - b0 * 3 - 4;
            const ut = q.x + vei * 0.55 * k.skala;
            const x = Math.max(b / 2 - plass, Math.min(b / 2 + plass, ut));
            c.fillStyle = STIL.farge.skyv;
            c.beginPath();
            c.moveTo(x, q.y - b0);
            c.lineTo(x + vei * l, q.y - b0);
            c.lineTo(x + vei * l, q.y - b0 * 2.4);
            c.lineTo(x + vei * (l + b0 * 3), q.y);
            c.lineTo(x + vei * l, q.y + b0 * 2.4);
            c.lineTo(x + vei * l, q.y + b0);
            c.lineTo(x, q.y + b0);
            c.closePath();
            c.fill();
        }
    }

    for (const l of s.laster) {
        if (l.slag === 'blokk') {
            const tau = l.tilstand === 'venter' || l.tilstand === 'gaar';
            blokk(c, k, l, tau, l.vekt);
            continue;
        }
        if (l.tilstand === 'venter' && s.ras !== null) continue;
        c.fillStyle = par('folk', 1);
        if (l.slag === 'mann') mann(c, k, l, STIL.klaer[0], hopp(0));
        else okse(c, k, l, l.tilstand === 'falt' ? -Math.min(1.2, l.vy * -0.12) : 0);
    }

    c.fillStyle = STIL.farge.stov;
    for (const p of o.stov) {
        const q = tilSkjerm(k, p);
        c.globalAlpha = Math.min(0.4, p.liv * 0.5);
        c.beginPath();
        c.arc(q.x, q.y, p.r * k.skala, 0, 7);
        c.fill();
    }
    c.globalAlpha = 1;
    vann(c, k, brett, h, mork);
    if (s.ferdig && s.ras !== null) {
        // Omrisset av det som sto der, så merket ikke henger i løse lufta.
        c.strokeStyle = '#9aa3af';
        c.lineWidth = 1.5;
        c.setLineDash([4, 5]);
        for (const d of s.deler) {
            const { snitt } = delOpp(d);
            sti(c, k, [...snitt.map((v) => v.under), ...snitt.map((v) => v.over).reverse()]);
            c.stroke();
        }
        c.setLineDash([]);
    }
    if (o.merke) ring(c, k, o.merke.sted, o.merke.pil, o.tid);
    if (fest !== undefined) konfetti(c, b, h, fest);
};

const tykk = (k: Kamera, n: number) => Math.max(2, Math.sqrt(n) * 0.014 * k.skala);

const stripe = (c: Lerret, k: Kamera, r: { p: Punkt; n: number }[], kant = 0) => {
    for (let i = 1; i < r.length; i++) {
        c.lineWidth = tykk(k, (r[i].n + r[i - 1].n) / 2) + kant;
        linje(c, k, [r[i - 1].p, r[i].p]);
    }
};

export const steinTekst = (n: number) => n.toFixed(1).replace('.', ',');

/** Forstørret utsnitt over fingeren, så den ikke skjuler det eleven bygger. */
export const lupe = (c: Lerret, tetthet: number, b: number, finger: Punkt, punkt: Punkt) => {
    const r = 58;
    const forst = 1.7;
    const over = finger.y - 118;
    // Under knappene og beskjeden øverst, ellers ved siden av fingeren.
    const topp = r + 58;
    const x =
        over > topp
            ? Math.min(b - r - 6, Math.max(r + 6, finger.x))
            : finger.x + (finger.x > b / 2 ? -118 : 118);
    const y = Math.max(over, topp);
    const s = r / forst;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.clip();
    c.drawImage(
        c.canvas,
        (punkt.x - s) * tetthet,
        (punkt.y - s) * tetthet,
        2 * s * tetthet,
        2 * s * tetthet,
        x - r,
        y - r,
        2 * r,
        2 * r
    );
    c.restore();
    c.strokeStyle = STIL.farge.strek;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.stroke();
};
