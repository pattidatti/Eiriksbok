// Alt som svarer eleven på selve marka: ord som spretter opp, støv, flagg å hente og
// hånda som viser et grep. Endrer aldri noe i slaget.

import { ENHETER } from './enheter';
import { jevn } from './formasjon';
import { kampklar } from './sim';
import type { Slag } from './sim';
import { avstand, BREDDE, HOYDE, klem } from './terreng';
import type { Hendelse, Punkt } from './typer';
import type { Vurdering } from './vurder';

type Ctx = CanvasRenderingContext2D;

const SKRIFT = "'Schibsted Grotesk Variable', 'Schibsted Grotesk', system-ui, sans-serif";
const BLEKK = '#1c120a';
const GOD = '#ffdf6b';
const ILLE = '#ff8a6b';

/** Kort utrop på marka, og om det er bra for eleven. */
export const utrop = (slag: Slag, h: Hendelse): { tekst: string; bra: boolean } | null => {
    const min = slag.enheter[h.id].side === 0;
    switch (h.slag) {
        case 'flanke':
            return { tekst: 'Fra siden!', bra: !min };
        case 'bak':
            return { tekst: 'Bakfra!', bra: !min };
        case 'flukt':
            return { tekst: min ? 'Vi flykter!' : 'De flykter!', bra: !min };
        case 'spydvegg':
            return { tekst: min ? 'Au! Spyd!' : 'Stoppet!', bra: !min };
        case 'lokket':
            return min ? null : { tekst: 'De bet på!', bra: true };
        case 'sett':
            return { tekst: 'De så deg!', bra: false };
        case 'bakhold':
            return { tekst: 'Bakhold!', bra: min };
        case 'hjelp':
            return { tekst: 'Vi hjelper!', bra: true };
    }
};

/** Det samme, for dem som får skjermen lest opp. */
export const utropMedNavn = (slag: Slag, h: Hendelse) => {
    const e = slag.enheter[h.id];
    const u = utrop(slag, h);
    return u && `${ENHETER[e.type].navn}, ${e.side ? 'fienden' : 'dine'}: ${u.tekst}`;
};

interface Ord extends Punkt {
    tekst: string;
    farge: string;
    alder: number;
    antall: number;
}
interface Korn extends Punkt {
    vx: number;
    vy: number;
    r: number;
    alder: number;
    liv: number;
    farge?: string;
}

export class Effekter {
    private ord: Ord[] = [];
    private korn: Korn[] = [];
    private gnister: (Punkt & { alder: number; v: number })[] = [];
    private rest = 0;
    /** Hvit på snø, gul på tørr jord. */
    stoevfarge = '#dccb9a';

    rop(tekst: string, p: Punkt, bra: boolean, storrelse = 1) {
        const x = Math.max(90, Math.min(BREDDE - 90, p.x));
        // Det samme ropet like ved blir ett rop med tall på, så ordene ikke dekker kampen.
        const likt = this.ord.find(
            (o) => o.tekst === tekst && o.alder < 1.3 && avstand(o, p) < 330 * storrelse
        );
        if (likt) {
            likt.antall++;
            likt.alder = Math.min(likt.alder, 0.12);
            return;
        }
        // Høyst tre rop om gangen. Det eldste må vike.
        const lever = this.ord.filter((o) => o.alder < 1.4);
        if (lever.length > 2) lever[0].alder = 1.4;
        let y = Math.max(64, p.y - 58 * storrelse);
        // To rop skal ikke ligge oppå hverandre. Det nye flytter seg til det er ledig.
        for (let i = 0; i < 6; i++) {
            const over = this.ord.find(
                (o) => Math.abs(o.x - x) < 135 && Math.abs(o.y - o.alder * 12 - y) < 27
            );
            if (!over) break;
            y = over.y - over.alder * 12 + 29;
        }
        this.ord.push({ tekst, farge: bra ? GOD : ILLE, alder: 0, antall: 1, x, y });
    }

    konfetti() {
        const farger = ['#ffdf6b', '#7fb2f2', '#ff8f6e', '#fff6d8', '#9bd66a'];
        for (let i = 0; i < 130; i++) {
            this.korn.push({
                x: Math.random() * BREDDE,
                y: -20 - Math.random() * 180,
                vx: (Math.random() - 0.5) * 60,
                vy: 130 + Math.random() * 130,
                r: 3 + Math.random() * 4,
                alder: 0,
                liv: 4,
                farge: farger[i % farger.length],
            });
        }
    }

    /** `dt` er tida i slaget, så støvet står stille når slaget gjør det. */
    stoev(slag: Slag, dt: number) {
        this.rest += dt;
        while (this.rest > 0.05) {
            this.rest -= 0.05;
            for (const e of slag.enheter) {
                // Stål mot stål, der de fremste står.
                if (e.tilstand === 'kamp' && !e.skjult && Math.random() < 0.16) {
                    const langs = (Math.random() - 0.5) * 50;
                    const [c, s] = [Math.cos(e.retning), Math.sin(e.retning)];
                    this.gnister.push({
                        x: e.x + c * 22 - s * langs,
                        y: e.y + s * 22 + c * langs - 6,
                        alder: 0,
                        v: Math.random() * 3,
                    });
                }
                const mye =
                    e.tilstand === 'kamp'
                        ? 0.3
                        : e.tilstand === 'marsj' || e.tilstand === 'flykter'
                          ? e.type === 'rytter'
                              ? 0.95
                              : 0.13
                          : 0;
                if (e.skjult || Math.random() > mye || this.korn.length > 240) continue;
                this.korn.push({
                    x: e.x + (Math.random() - 0.5) * 36,
                    y: e.y + 10 + (Math.random() - 0.5) * 46,
                    vx: (Math.random() - 0.5) * 16,
                    vy: -5 - Math.random() * 9,
                    r: (e.type === 'rytter' ? 7 : 4) + Math.random() * 6,
                    alder: 0,
                    liv: 0.9 + Math.random() * 0.5,
                });
            }
        }
    }

    tegn(ctx: Ctx, dt: number) {
        this.korn = this.korn.filter((k) => (k.alder += dt) < k.liv);
        for (const k of this.korn) {
            k.x += k.vx * dt;
            k.y += k.vy * dt;
            const t = k.alder / k.liv;
            if (k.farge) {
                ctx.globalAlpha = Math.min(1, (1 - t) * 3);
                ctx.fillStyle = k.farge;
                const b = k.r * Math.abs(Math.cos(k.alder * 5 + k.r));
                ctx.fillRect(k.x - b, k.y - k.r * 0.6, b * 2, k.r * 1.2);
            } else {
                ctx.globalAlpha = 0.2 * (1 - t);
                ctx.fillStyle = this.stoevfarge;
                ctx.beginPath();
                ctx.arc(k.x, k.y, k.r * (0.7 + t), 0, Math.PI * 2);
                ctx.fill();
            }
        }
        this.gnister = this.gnister.filter((g) => (g.alder += dt) < 0.2);
        ctx.fillStyle = '#fff6cf';
        for (const g of this.gnister) {
            const r = Math.sin((g.alder / 0.2) * Math.PI) * 7;
            ctx.globalAlpha = 0.95;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const l = i % 2 ? r * 0.24 : r;
                const v = g.v + (i * Math.PI) / 4;
                ctx.lineTo(g.x + Math.cos(v) * l, g.y + Math.sin(v) * l);
            }
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        this.ord = this.ord.filter((o) => (o.alder += dt) < 1.7);
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        for (const o of this.ord) {
            // Spretter opp, blir stående litt, og glir vekk.
            const inn = Math.min(1, o.alder / 0.18);
            const s = inn < 1 ? 0.4 + inn * 0.8 : 1 + Math.max(0, 0.2 - (o.alder - 0.18) * 1.6);
            ctx.save();
            ctx.globalAlpha = Math.min(1, (1.7 - o.alder) * 3);
            ctx.translate(o.x, o.y - o.alder * 12);
            ctx.scale(s, s);
            ctx.font = `800 25px ${SKRIFT}`;
            ctx.strokeStyle = BLEKK;
            ctx.lineWidth = 7;
            const tekst = o.antall > 1 ? `${o.tekst} ×${o.antall}` : o.tekst;
            ctx.strokeText(tekst, 0, 0);
            ctx.fillStyle = o.farge;
            ctx.fillText(tekst, 0, 0);
            ctx.restore();
        }
    }
}

/** Hvordan går det om de angriper her? Grønt, rødt eller grått over fienden. */
export const tegnVarsel = (ctx: Ctx, p: Punkt, v: Vurdering, storrelse = 1) => {
    ctx.save();
    ctx.font = `800 23px ${SKRIFT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const b = ctx.measureText(v.tekst).width / 2 + 16;
    ctx.translate(
        Math.max(b, Math.min(BREDDE - b, p.x)),
        p.y > 130 ? p.y - 76 * storrelse : p.y + 66 * storrelse
    );
    ctx.fillStyle = v.bra === null ? '#f3e0b2' : v.bra ? '#a5dc6f' : '#ff8f73';
    ctx.strokeStyle = BLEKK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-b, -19, b * 2, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BLEKK;
    ctx.fillText(v.tekst, 0, 1);
    ctx.restore();
};

/** Røde vinkler foran fiender som marsjerer, så eleven ser hvor de er på vei. */
export const tegnHensikt = (ctx: Ctx, slag: Slag, klokke: number, storrelse = 1) => {
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const e of slag.enheter) {
        if (e.side !== 1 || e.skjult || !kampklar(e) || e.tilstand !== 'marsj') continue;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.retning);
        ctx.scale(storrelse, storrelse);
        for (let i = 0; i < 3; i++) {
            const fase = (klokke * 1.3 + i / 3) % 1;
            const x = 34 + fase * 40;
            ctx.globalAlpha = Math.sin(fase * Math.PI) * 0.75;
            ctx.beginPath();
            ctx.moveTo(x - 6, -9);
            ctx.lineTo(x, 0);
            ctx.lineTo(x - 6, 9);
            ctx.strokeStyle = BLEKK;
            ctx.lineWidth = 6;
            ctx.stroke();
            ctx.strokeStyle = ILLE;
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        ctx.restore();
    }
    ctx.restore();
};

/** En rød pil ved kanten av skjermen, mot en kamp eleven ikke ser. Alt er i piksler på skjermen. */
export const tegnUtenfor = (
    ctx: Ctx,
    p: Punkt,
    flate: { b: number; h: number },
    klokke: number
) => {
    if (p.x > 0 && p.y > 0 && p.x < flate.b && p.y < flate.h) return;
    // Innenfor knappene langs sidene
    const x = klem(p.x, 84, flate.b - 84);
    const y = klem(p.y, 70, flate.h - 34);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(p.y - y, p.x - x));
    ctx.translate(Math.sin(klokke * 6) * 4, 0);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, -15);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-10, 15);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = BLEKK;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#ff7b63';
    ctx.fill();
    ctx.restore();
};

export const tegnFlagg = (ctx: Ctx, p: Punkt, tatt: boolean, klokke: number) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (!tatt) {
        const r = 34 + Math.sin(klokke * 4) * 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.62, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 223, 107, 0.24)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(28, 18, 10, 0.6)';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = GOD;
        ctx.lineWidth = 3;
        ctx.stroke();
    }
    ctx.globalAlpha = tatt ? 0.45 : 1;
    ctx.fillStyle = 'rgba(8, 10, 10, 0.4)';
    ctx.beginPath();
    ctx.ellipse(8, 3, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = BLEKK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -58);
    ctx.stroke();
    ctx.strokeStyle = '#d2a13a';
    ctx.lineWidth = 3;
    ctx.stroke();
    const v = Math.sin(klokke * 5) * 3;
    ctx.beginPath();
    ctx.moveTo(2, -57);
    ctx.quadraticCurveTo(16, -62 - v, 36, -52 + v);
    ctx.lineTo(28, -42 + v);
    ctx.lineTo(36, -30 + v);
    ctx.quadraticCurveTo(16, -38 - v, 2, -32);
    ctx.closePath();
    ctx.strokeStyle = BLEKK;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = tatt ? '#9bd66a' : GOD;
    ctx.fill();
    ctx.restore();
};

const HAAND =
    'M0 0 C-3 -1 -6 1 -5 5 L2 25 C-3 22 -9 22 -10 26 C-10 29 -5 31 0 36 C5 42 9 46 17 46 L28 42 C33 39 33 32 31 25 L28 17 C27 14 23 14 22 17 C21 13 16 13 15 17 C14 13 10 13 9 16 L4 3 C3 1 2 0 0 0 Z';

/** En myk kurve gjennom alle punktene (Catmull-Rom). */
export const myk = (p: Punkt[]): Punkt[] =>
    p.slice(1).flatMap((c, i) => {
        const b = p[i];
        const a = p[i - 1] ?? b;
        const d = p[i + 2] ?? c;
        const mellom = (k: 'x' | 'y', t: number) =>
            0.5 *
            (2 * b[k] +
                (c[k] - a[k]) * t +
                (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
                (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
        return Array.from({ length: i ? 10 : 11 }, (_, j) => {
            const t = (j + (i ? 1 : 0)) / 10;
            return { x: mellom('x', t), y: mellom('y', t) };
        });
    });

/** Hånda drar langs veien, slipper, og begynner på nytt. */
export const tegnHaand = (ctx: Ctx, vei: Punkt[], klokke: number) => {
    const p = jevn(myk(vei), 6);
    const gang = 1.1 + p.length * 0.014;
    const t = klokke % (gang + 0.9);
    const andel = Math.min(1, Math.max(0, (t - 0.35) / gang));
    const jamn = andel * andel * (3 - 2 * andel);
    const n = Math.max(1, Math.round(jamn * (p.length - 1)));
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    // Hele veien ligger svakt der, og lyser opp der hånda har dratt.
    const strek = (til: number, farge: string, bredde: number, prikket: boolean) => {
        ctx.setLineDash(prikket ? [1, 13] : []);
        ctx.strokeStyle = farge;
        ctx.lineWidth = bredde;
        ctx.beginPath();
        for (let i = 0; i <= til; i++)
            if (i) ctx.lineTo(p[i].x, p[i].y);
            else ctx.moveTo(p[i].x, p[i].y);
        ctx.stroke();
    };
    strek(p.length - 1, 'rgba(28, 18, 10, 0.75)', 9, true);
    strek(p.length - 1, '#fff6d8', 5, true);
    if (andel > 0) {
        strek(n, BLEKK, 9, false);
        strek(n, GOD, 5, false);
    }
    ctx.setLineDash([]);
    const h = p[andel > 0 ? n : 0];
    const nede = t > 0.25 && t < gang + 0.45;
    if (nede) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 15, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.translate(h.x, Math.min(HOYDE - 50, h.y + (nede ? 0 : 9)));
    ctx.scale(1.25, 1.25);
    const haand = new Path2D(HAAND);
    ctx.save();
    ctx.translate(4, 5);
    ctx.fillStyle = 'rgba(8, 10, 10, 0.35)';
    ctx.fill(haand);
    ctx.restore();
    ctx.strokeStyle = BLEKK;
    ctx.lineWidth = 4;
    ctx.stroke(haand);
    ctx.fillStyle = '#ffffff';
    ctx.fill(haand);
    ctx.restore();
};
