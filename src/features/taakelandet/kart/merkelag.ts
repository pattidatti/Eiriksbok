// Det som ligger oppå arket: navnene, stedene, huset ditt, sekken, oppdraget og deg selv.

import { lerret } from '../drakt/lerret';
import { buen, nyPenn, strek } from '../drakt/penn';
import { lillen } from '../drakt/troll';
import { kartmerker, type Kartmerke } from '../kartmerker';
import { maalPaaKartet } from '../maalene';
import { hortOm } from '../regler/prover';
import { LAND, STED, type Land } from '../regler/kart';
import type { Spill } from '../spill';
import { paaArket, type Flate, type Syn } from './ark';
import { BLYANT, MERKEMAAL, merke, type Merke } from './symboler';

const BLEKK = '#2a1c18',
    ROD = '#8f241c',
    PAPIR = '#e2cd9f',
    SKRIFT = "'IM Fell English', serif";
export type Boks = [x0: number, y0: number, x1: number, y1: number];
type Ting = {
    x: number;
    z: number;
    tegn: Merke;
    navn: string;
    under?: string;
    /** Størrelsen på tegningen. En er 48 piksler. */
    s: number;
    /** Lav `pri` får navnet sitt først når det er trangt. Uten tall vises det alltid. */
    pri: number;
    /** Er den utenfor bildet, viser en pil i kanten hvor den er. */
    fast?: boolean;
    rod?: boolean;
    /** Du har hørt om stedet, men aldri sett det. */
    ukjent?: boolean;
};
/** Navnene på landsdelene, med plass, helling og bue. */
const NAVN: [Land, number, number, number, number][] = [
    ['skog', -3850, -480, -0.12, 0.5],
    ['fjell', 250, -2780, 0.03, 0.42],
    ['dal', -250, -780, 0.05, 0.34],
    ['kyst', 120, 2620, -0.05, -0.4],
    ['ild', 4080, 130, 0.1, 0.46],
    ['taake', -5550, -3180, -0.04, 0.3],
    ['taake', 6050, 3120, 0.04, -0.3],
];
/** Skriver bokstav for bokstav langs en slak bue. */
const buetekst = (
    g: CanvasRenderingContext2D,
    t: string,
    x: number,
    y: number,
    st: number,
    vri: number,
    bue: number
) => {
    g.font = `${st}px ${SKRIFT}`;
    const luft = st * 0.32,
        br = [...t].map((c) => g.measureText(c).width + luft),
        hel = br.reduce((a, b) => a + b, 0) - luft;
    let p = -hel / 2;
    g.save();
    g.translate(x, y);
    g.rotate(vri);
    [...t].forEach((c, i) => {
        const m = p + (br[i] - luft) / 2,
            u = m / hel;
        g.save();
        g.translate(m, bue * hel * 0.5 * (u * u * 4 - 1) * 0.5);
        g.rotate(Math.atan(bue * u * 2));
        g.fillText(c, 0, 0);
        g.restore();
        p += br[i];
    });
    g.restore();
    return [x - hel / 2, y - st, x + hel / 2, y + st * 0.8] as Boks;
};
const ledig = (l: Boks[], [a, b, c, d]: Boks) =>
    !l.some((k) => a < k[2] && c > k[0] && b < k[3] && d > k[1]);
/** Hvor mye av en tekst som ligger oppå noe annet. */
const dekket = (l: Boks[], [a, b, c, d]: Boks) =>
    l.reduce(
        (n, k) =>
            n +
            Math.max(0, Math.min(c, k[2]) - Math.max(a, k[0])) *
                Math.max(0, Math.min(d, k[3]) - Math.max(b, k[1])),
        0
    );
/** Et sted i nærheten som ingen har tegnet, med plass til å skrive det. */
const blanktSted = (s: Spill) => {
    const K = s.samfunn.kart,
        { x, z } = s.inngang ?? s.jeg;
    let best = { x, z: z + 900, d: 1e9 };
    for (let v = 0; v < 16; v++) {
        const c = Math.cos((v / 16) * 6.283),
            q = Math.sin((v / 16) * 6.283);
        for (let d = 300; d < 5000; d += 100) {
            const a = x + c * d,
                b = z + q * d;
            let fritt = true;
            for (let i = -5; i <= 5 && fritt; i++)
                for (let j = -2; j <= 2; j++)
                    if (K.harSett(a + i * 100, b + j * 100)) fritt = false;
            if (!fritt) continue;
            // Helst rett under eller over deg, der bildet er bredt nok til hele setningen.
            const vekt = d * (1 + Math.abs(c) * 0.8);
            if (vekt < best.d) best = { x: a, z: b, d: vekt };
            break;
        }
    }
    return best;
};
let meg: HTMLCanvasElement | null = null;
const FIGUR = 30;
const megselv = () =>
    (meg ??= lerret(
        170,
        170,
        (g) => {
            nyPenn(3);
            lillen(g, 85, 104, FIGUR);
        },
        2.4
    ));
const avstand = (d: number) =>
    d < 950
        ? `${Math.max(10, Math.round(d / 10) * 10)} m`
        : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
export type Trykkfelt = { x: number; y: number; til: { x: number; z: number } };
export class Merkelag {
    private s: Spill;
    private merker: Kartmerke[] = [];
    private tid = -1e9;
    private blankt: { x: number; z: number };
    felt: Trykkfelt[] = [];
    /** Tittelen, knappene og andre ting som ligger oppå arket. Her skal det ikke stå noe. */
    faste: Boks[] = [];
    /** Der navnene står nå. */
    tekster: Boks[] = [];
    constructor(s: Spill) {
        this.s = s;
        this.blankt = blanktSted(s);
    }
    private ting(): Ting[] {
        const { s } = this,
            S = s.samfunn,
            { w, kart: K } = S,
            ut: Ting[] = [];
        if (performance.now() - this.tid > 900) {
            this.tid = performance.now();
            this.merker = kartmerker(s);
        }
        // Alle oppdragene du har tatt, og det historien vil akkurat nå.
        const maalene = S.mine.flatMap(({ o }) => {
                const p = S.oppdragssted(o);
                return p ? [{ x: p.x, z: p.z, navn: o.tekst }] : [];
            }),
            naa = maalPaaKartet(s);
        if (naa && !maalene.some((q) => Math.hypot(q.x - naa.x, q.z - naa.z) < 30))
            maalene.push(naa);
        for (const q of STED) {
            const sett = s.sp.steder.includes(q.i) || K.harSett(q.x, q.z);
            // Landet er stort. Et sted kommer på kartet når du har vært der, eller når en mester har nevnt det.
            if (!sett && !hortOm(s.sp, q.i)) continue;
            ut.push(
                sett || q.i === 0
                    ? {
                          x: q.x,
                          z: q.z,
                          navn: q.navn,
                          tegn:
                              q.i === 0
                                  ? 'by'
                                  : w.stengt[q.i]
                                    ? 'stengt'
                                    : w.hus[q.i] >= 2
                                      ? 'landsby'
                                      : 'hus',
                          under: w.stengt[q.i] ? 'Stengt av monstre' : undefined,
                          rod: !!w.stengt[q.i],
                          s: q.i ? 0.95 : 1.25,
                          pri: q.i ? 3 : 1,
                      }
                    : {
                          x: q.x,
                          z: q.z,
                          navn: s.sp.gjort[`hort:${q.i}`] ? q.navn : '',
                          tegn: 'hus',
                          s: 0.8,
                          pri: 5,
                          ukjent: true,
                      }
            );
        }
        for (const q of this.merker)
            ut.push({
                x: q.x,
                z: q.z,
                navn: q.navn,
                tegn: q.tegn,
                under: q.tatt ? 'Monstrene har tatt den' : undefined,
                rod: q.tatt,
                s: q.slag === 'funn' ? 0.66 : 0.85,
                pri: q.maal ? 2 : q.slag === 'funn' ? 6 : 4,
                fast: q.slag === 'lys',
            });
        for (const q of s.nett?.teiger.values() ?? [])
            if (K.harSett(q.x, q.z))
                ut.push({ x: q.x, z: q.z, navn: q.navn, tegn: 'nabo', s: 0.66, pri: 7 });
        for (const q of s.nett?.prikker ?? [])
            ut.push({ x: q.x, z: q.z, navn: q.navn, tegn: 'venn', s: 0.7, pri: 2.5 });
        if (s.sp.teig)
            ut.push({
                x: s.sp.teig.x,
                z: s.sp.teig.z,
                navn: s.sp.teig.navn,
                tegn: 'mitt',
                s: 1,
                pri: 0.6,
                fast: true,
            });
        for (const maal of maalene) {
            // Har stedet et navn fra før, er seglet nok. To skrifter oppå hverandre kan ingen lese.
            const der = ut.find(
                (q) => q.navn && q.tegn !== 'maal' && Math.hypot(q.x - maal.x, q.z - maal.z) < 60
            );
            if (der) der.pri = Math.min(der.pri, 0.9);
            ut.push({
                x: maal.x,
                z: maal.z,
                navn: der ? '' : maal.navn,
                tegn: 'maal',
                s: 0.74,
                pri: 0.4,
                fast: true,
                rod: true,
            });
        }
        // Ligger sekken i ei hule, står den ved åpningen.
        for (const h of s.haugene) {
            if (!h.mistet) continue;
            const q = h.hule ? s.hulested(h.hule) : h;
            ut.push({
                x: q.x,
                z: q.z,
                navn: 'Sekken din',
                tegn: 'sekk',
                s: 0.8,
                pri: 0.5,
                fast: true,
                rod: true,
            });
        }
        if (S.merke) ut.push({ ...S.merke, navn: '', tegn: 'flagg', s: 0.8, pri: 0.3, fast: true });
        return ut;
    }
    /** Stedene som trenger luft rundt seg i landskapet. */
    opptatt(v: Syn, b: number, h: number) {
        const [X, Y] = paaArket(v, b, h);
        return this.ting()
            .map((q): [number, number, number] => [X(q.x), Y(q.z), (q.ukjent ? 20 : 34) * q.s])
            .filter(([x, y]) => x > -60 && y > -60 && x < b + 60 && y < h + 60);
    }
    tegn({ g, b, h, px }: Flate, v: Syn, naa: number, smal: boolean) {
        const { s } = this,
            [X, Y] = paaArket(v, b, h),
            jeg = s.inngang ?? s.jeg,
            // Du skal alltid synes, så ingen navn står oppå deg.
            bokser: Boks[] = [
                ...this.faste,
                [X(jeg.x) - 17, Y(jeg.z) - 40, X(jeg.x) + 17, Y(jeg.z) + 6],
            ],
            store: Boks[] = [...this.faste];
        // Langt unna er det bare navnene det er plass til.
        const kort = smal || v.m > 8;
        this.felt = [];
        this.tekster = [];
        g.setTransform(px, 0, 0, px, 0, 0);
        g.clearRect(0, 0, b, h);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        /* landsdelene */
        const nst = Math.max(17, Math.min(50, 205 / v.m ** 0.86));
        for (const [l, x, z, vri, bue] of NAVN) {
            const kjent = l === 'dal' || s.sp.steder.some((i) => STED[i].land === l);
            g.globalAlpha = (kjent ? 0.72 : 0.5) * Math.min(1, Math.max(0.35, v.m / 4));
            g.fillStyle = kjent ? BLEKK : BLYANT;
            g.strokeStyle = PAPIR;
            store.push(buetekst(g, LAND[l].navn, X(x), Y(z), nst, vri, bue));
        }
        g.globalAlpha = 1;
        /* stedene, de viktigste oppå */
        const alle = this.ting().sort((p, q) => q.pri - p.pri || p.z - q.z),
            navn: [Ting, number, number, Boks | null][] = [],
            kanten: [Ting, number, number][] = [],
            [B, H, bunn] = MERKEMAAL,
            liten = Math.max(0.72, Math.min(1.12, 1.02 * (5 / v.m) ** 0.2));
        for (const q of alle) {
            const x = X(q.x),
                y = Y(q.z);
            if (q.fast && (x < 8 || y < 40 || x > b - 8 || y > h - 6)) {
                kanten.push([q, x, y]);
                continue;
            }
            if (x < -60 || y < -60 || x > b + 60 || y > h + 60) continue;
            if (q.ukjent) {
                g.globalAlpha = 0.75;
                g.font = `${Math.round(27 * liten)}px ${SKRIFT}`;
                g.fillStyle = BLYANT;
                g.fillText('?', x, y);
                g.globalAlpha = 1;
                if (q.navn) navn.push([q, x, y + 6, null]);
                continue;
            }
            const k = q.s * liten;
            if (q.tegn === 'maal') {
                // Seglet henger over stedet, så du ser begge.
                g.drawImage(merke(q.tegn), x + 9 * k, y - 48 * k, B * k * 0.8, H * k * 0.8);
                navn.push([q, x, y, null]);
                continue;
            }
            g.drawImage(merke(q.tegn), x - (B / 2) * k, y - bunn * k, B * k, H * k);
            const boks: Boks = [x - 20 * k, y - 36 * k, x + 20 * k, y + 2];
            bokser.push(boks);
            if (q.navn && (q.pri < 6 || v.m < 3.2)) navn.push([q, x, y, boks]);
        }
        for (const [q, x, y] of kanten) bokser.push(this.utenfor(g, q, x, y, b, h));
        this.deg(g, X, Y, naa);
        for (const [q, x, y, egen] of navn.reverse())
            this.navnet(g, q, x, y, bokser, egen, kort, b);
        /* det ingen har tegnet, der det er plass til å skrive det */
        const tomt = 'Ingen har tegnet dette ennå',
            bx = X(this.blankt.x),
            by = Y(this.blankt.z);
        g.fillStyle = BLYANT;
        g.font = `${smal ? 19 : 23}px ${SKRIFT}`;
        const halv = g.measureText(tomt).width / 2,
            // Setningen viker for knappene, så lenge den er på arket.
            tx = bx > 0 && bx < b ? Math.max(halv + 10, Math.min(b - 62 - halv, bx)) : bx,
            fri = [0, 44, -44, 88, -88].find((d) =>
                ledig([...store, ...bokser], [tx - halv, by + d - 20, tx + halv, by + d + 20])
            );
        if (fri === undefined) return;
        g.save();
        g.globalAlpha = 0.85 * Math.max(0, Math.min(1, (13 - v.m) / 3));
        g.translate(tx, by + fri);
        g.rotate(-0.05);
        g.fillText(tomt, 0, 0);
        g.restore();
    }
    private navnet(
        g: CanvasRenderingContext2D,
        q: Ting,
        x: number,
        y: number,
        bokser: Boks[],
        egen: Boks | null,
        kort: boolean,
        bred: number
    ) {
        if (!q.navn) return;
        const st = q.pri <= 1 ? 20 : q.pri < 5 ? 17 : 15,
            liten = `700 13px 'Alegreya Sans', sans-serif`,
            under = kort ? undefined : q.under;
        g.font = liten;
        const ub = under ? g.measureText(under).width / 2 : 0;
        g.font = `${st}px ${SKRIFT}`;
        const b = Math.max(ub, g.measureText(q.navn).width / 2),
            h = under ? st + 15 : st,
            // Teksten skal ikke gå ut av arket.
            midt = Math.max(b + 6, Math.min(bred - b - 6, x)),
            ned = y + st * 0.62 + 3,
            opp = y - 50 * q.s - 4 - (h - st),
            // Under stedet først, så over, så til siden. Er alt opptatt, litt lenger unna.
            plasser: [number, number][] = [
                [midt, ned],
                [midt, opp],
                [x + b + 24, y - 14],
                [x - b - 24, y - 14],
                [midt, ned + 21],
                [midt, opp - 21],
                [x + b + 26, y + 12],
                [x - b - 26, y + 12],
                [midt, ned + 42],
                [midt, opp - 42],
            ],
            andre = bokser.filter((k) => k !== egen),
            boksen = ([a, c]: [number, number]): Boks => [
                a - b - 3,
                c - st / 2,
                a + b + 3,
                c - st / 2 + h,
            ],
            paaArk = plasser.filter(([a, c]) => a - b > 2 && a + b < bred - 2 && c - st / 2 > 2);
        let p = paaArk.slice(0, q.pri < 5 ? 10 : 4).find((k) => ledig(andre, boksen(k)));
        // Det du leter etter, må ha navnet sitt. Da står det der det dekker minst.
        if (!p && q.pri < 1 && paaArk.length)
            p = paaArk
                .map((k) => [dekket(andre, boksen(k)), k] as const)
                .reduce((a, k) => (k[0] < a[0] ? k : a))[1];
        if (!p) return;
        const her = boksen(p);
        bokser.push(her);
        this.tekster.push(her);
        const skriv = (t: string, yy: number, f: string) => {
            g.lineWidth = 4;
            g.strokeStyle = `${PAPIR}d9`;
            g.strokeText(t, her[0] + b + 3, yy);
            g.fillStyle = f;
            g.fillText(t, her[0] + b + 3, yy);
        };
        skriv(q.navn, p[1], q.rod ? ROD : BLEKK);
        if (under) {
            g.font = liten;
            skriv(under, p[1] + st * 0.5 + 7, ROD);
        }
    }
    /** Er tingen utenfor bildet, står den i kanten med en pil og hvor langt det er. */
    private utenfor(
        g: CanvasRenderingContext2D,
        q: Ting,
        x: number,
        y: number,
        b: number,
        h: number
    ): Boks {
        const { x: hx, z: hz } = this.s.inngang ?? this.s.jeg,
            v = Math.atan2(y - h / 2, x - b / 2),
            R = 21,
            // Ut til kanten i den retningen, men aldri under knappene.
            k = Math.min(
                (b / 2 - 34) / Math.max(0.001, Math.abs(Math.cos(v))),
                (h / 2 - (Math.sin(v) < 0 ? 34 : 46)) / Math.max(0.001, Math.abs(Math.sin(v)))
            );
        let px = b / 2 + Math.cos(v) * k,
            py = h / 2 + Math.sin(v) * k;
        if (px > b - 84) py = Math.max(96, Math.min(h - 218, py));
        if (px < 210) py = Math.max(100, py);
        for (const f of this.felt)
            if (Math.hypot(f.x - px, f.y - py) < 56) py = f.y + (py < h / 2 ? 58 : -58);
        px = Math.max(30, Math.min(b - 30, px));
        this.felt.push({ x: px, y: py, til: { x: q.x, z: q.z } });
        g.fillStyle = '#ead9b0f2';
        g.strokeStyle = q.rod ? ROD : BLEKK;
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(px, py, R, 0, 7);
        g.fill();
        g.stroke();
        g.save();
        g.translate(px, py);
        g.rotate(v);
        g.fillStyle = q.rod ? ROD : BLEKK;
        g.beginPath();
        g.moveTo(R + 9, 0);
        g.lineTo(R + 1, -5.5);
        g.lineTo(R + 1, 5.5);
        g.fill();
        g.restore();
        g.drawImage(merke(q.tegn), px - 15, py - 16, 30, 30);
        g.font = `800 14px 'Alegreya Sans', sans-serif`;
        g.lineWidth = 4;
        g.strokeStyle = PAPIR;
        g.fillStyle = q.rod ? ROD : BLEKK;
        const t = avstand(Math.hypot(q.x - hx, q.z - hz)),
            ty = py + R + 10;
        g.strokeText(t, px, ty);
        g.fillText(t, px, ty);
        return [px - R - 8, py - R - 8, px + R + 8, ty + 8];
    }
    /** Du er den lille med fakkelen. Den røde pila viser hvilken vei du ser. */
    private deg(
        g: CanvasRenderingContext2D,
        X: (x: number) => number,
        Y: (z: number) => number,
        naa: number
    ) {
        const { s } = this,
            { x, z } = s.inngang ?? s.jeg,
            px = X(x),
            py = Y(z),
            c = megselv();
        g.globalAlpha = 0.85 + Math.sin(naa / 210) * 0.1;
        g.drawImage(c, px - 85, py - 98, 170, 170);
        g.globalAlpha = 1;
        g.save();
        g.translate(px, py - 6);
        g.rotate(Math.PI - s.jeg.r);
        g.fillStyle = ROD;
        g.strokeStyle = PAPIR;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(0, -34);
        g.lineTo(7.5, -22);
        g.lineTo(0, -25);
        g.lineTo(-7.5, -22);
        g.closePath();
        g.stroke();
        g.fill();
        g.restore();
    }
}
/** Rosa som viser hvor nord er. */
export const rose = (g: CanvasRenderingContext2D, b: number, h: number) => {
    nyPenn(12);
    const x = b / 2,
        y = h / 2 + 7,
        R = Math.min(b, h) * 0.36;
    for (const r of [R * 0.62, R * 0.7])
        strek(g, buen(x, y, 0, 6.35, r, r, 40), 1, BLEKK, { skj: 0.3 });
    for (let i = 0; i < 8; i++) {
        const v = (i / 8) * 6.283 - Math.PI / 2,
            l = i % 2 ? R * 0.62 : R,
            c = Math.cos(v),
            q = Math.sin(v),
            w = R * 0.15;
        g.fillStyle = i ? BLEKK : ROD;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(v + 0.785) * w, y + Math.sin(v + 0.785) * w);
        g.lineTo(x + c * l, y + q * l);
        g.fill();
        strek(
            g,
            [
                [x, y],
                [x + Math.cos(v - 0.785) * w, y + Math.sin(v - 0.785) * w],
                [x + c * l, y + q * l],
            ],
            1,
            BLEKK,
            { skj: 0.2 }
        );
    }
    g.font = `17px ${SKRIFT}`;
    g.textAlign = 'center';
    g.fillStyle = ROD;
    g.fillText('N', x, y - R - 5);
};
