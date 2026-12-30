// Det som ligger oppå arket: navnene, stedene, huset ditt, sekken, oppdraget og deg selv.

import { lerret } from '../drakt/lerret';
import { buen, nyPenn, strek } from '../drakt/penn';
import { lillen } from '../drakt/troll';
import { kartmerker, type Kartmerke } from '../kartmerker';
import { maalPaaKartet } from '../maalene';
import { hortOm } from '../regler/prover';
import { BASER } from '../regler/baser';
import { LAND, STED, leirplass, type Land } from '../regler/kart';
import { nivaene } from '../regler/nivaer';
import { OYA, OYNAVN } from '../regler/oya';
import type { Spill } from '../spill';
import { tegnSkilt } from '../drakt/skilttegn';
import { bystedene, type Bystedet } from '../finnfram';
import { BYRADIUS } from '../regler/kart';
import { paaArket, type Flate, type Syn } from './ark';
import { PLAN, STEDENE, STEDNAVN } from './byplan';
import {
    bokstavene,
    landeplass,
    ledig,
    spre,
    stedsplass,
    type Boks,
    type Brikke,
} from './navneplass';
import { BLYANT, MERKEMAAL, merke, type Merke } from './symboler';

const BLEKK = '#2a1c18',
    ROD = '#8f241c',
    PAPIR = '#e2cd9f',
    SKRIFT = "'IM Fell English', serif";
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
    /** Så mye av hver kant som er dekket av lista: venstre, høyre og bunn. */
    dekke = { v: 0, h: 0, b: 0 };
    /** Stedene i byen, der de står på skjermen nå. */
    steder: (Brikke & { q: Bystedet })[] = [];
    private byen: Bystedet[];
    constructor(s: Spill) {
        this.s = s;
        this.blankt = blanktSted(s);
        this.byen = bystedene(s);
    }
    private ting(m: number): Ting[] {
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
            // Helt nær er byen en plantegning.
            if (!q.i && m < STEDENE) continue;
            const sett = s.sp.steder.includes(q.i) || K.harSett(q.x, q.z);
            // Landet er stort. Et sted kommer på kartet når du har vært der, eller når en mester har nevnt det.
            if (!sett && !hortOm(s.sp, q.i)) continue;
            ut.push(
                sett || q.i === 0
                    ? {
                          x: q.x,
                          z: q.z,
                          navn: q.navn,
                          tegn: q.i === 0 ? 'by' : 'landsby',
                          under: q.i ? `Nivå ${BASER[q.i].fra} til ${BASER[q.i].til}` : undefined,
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
        // Leirene monstrene har slått ved veien inn til en base du kjenner.
        for (const q of STED)
            if (q.i && w.stengt[q.i] && (s.sp.steder.includes(q.i) || K.harSett(q.x, q.z)))
                ut.push({
                    ...leirplass(q.i),
                    navn: 'Monsterleir',
                    tegn: 'leir',
                    rod: true,
                    s: 0.75,
                    pri: 4,
                });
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
                // På bykartet er seglet nok. Der står navnene på butikkene tett.
                navn:
                    der || (m < STEDENE && Math.hypot(maal.x, maal.z) < BYRADIUS) ? '' : maal.navn,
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
        if (S.merke && !(S.merke.id && m < STEDENE))
            ut.push({ ...S.merke, navn: '', tegn: 'flagg', s: 0.8, pri: 0.3, fast: true });
        return ut;
    }
    /** Stedene som trenger luft rundt seg i landskapet. */
    opptatt(v: Syn, b: number, h: number) {
        const [X, Y] = paaArket(v, b, h);
        return this.ting(v.m)
            .map((q): [number, number, number] => [X(q.x), Y(q.z), (q.ukjent ? 20 : 34) * q.s])
            .concat(v.m < PLAN.fra ? [[X(0), Y(0), (BYRADIUS + 12) / v.m]] : [])
            .filter(([x, y, r]) => x > -r - 26 && y > -r - 26 && x < b + r + 26 && y < h + r + 26);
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
            alle = this.ting(v.m).sort((p, q) => q.pri - p.pri || p.z - q.z),
            liten = Math.max(0.72, Math.min(1.12, 1.02 * (5 / v.m) ** 0.2)),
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
        this.landene(g, X, Y, v.m, alle, liten, store);
        bokser.push(...store.slice(this.faste.length));
        this.stedene(g, X, Y, v.m, smal, bokser);
        /* stedene, de viktigste oppå */
        const navn: [Ting, number, number, Boks | null][] = [],
            kanten: [Ting, number, number][] = [],
            { dekke } = this,
            [B, H, bunn] = MERKEMAAL;
        for (const q of alle) {
            const x = X(q.x),
                y = Y(q.z);
            if (
                q.fast &&
                (x < 8 + dekke.v || y < 40 || x > b - 8 - dekke.h || y > h - 6 - dekke.b)
            ) {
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
    /** Navnene på landsdelene. De flytter seg litt, så de ikke havner oppå et sted. */
    private landene(
        g: CanvasRenderingContext2D,
        X: (x: number) => number,
        Y: (z: number) => number,
        m: number,
        ting: Ting[],
        liten: number,
        store: Boks[]
    ) {
        const st = Math.max(17, Math.min(50, 205 / m ** 0.86)),
            // Bare det som ligger fast i landet. Da står navnet i ro når du drar i kartet.
            opptatt = ting
                .filter((q) => !q.ukjent && q.tegn !== 'maal' && q.tegn !== 'flagg')
                .map((q): Boks => {
                    const x = X(q.x),
                        y = Y(q.z),
                        k = q.s * liten,
                        // Navnet på stedet står under tegningen.
                        b = q.navn && q.pri < 6 ? Math.max(20 * k, q.navn.length * 4.2) : 20 * k;
                    return [x - b, y - 38 * k, x + b, y + (q.navn && q.pri < 6 ? 24 : 4)];
                });
        const skriv = (
            navn: string,
            x: number,
            y: number,
            st: number,
            vri: number,
            bue: number,
            kjent: boolean
        ) => {
            const tekst = [...navn];
            // Helt inne i byen er det ikke noe igjen av landet å sette navn på.
            g.globalAlpha =
                (kjent ? 0.72 : 0.5) *
                Math.min(1, Math.max(0.35, m / 4)) *
                Math.max(0, Math.min(1, (m - STEDENE) / 0.5));
            if (!g.globalAlpha) return;
            g.font = `${st}px ${SKRIFT}`;
            g.fillStyle = kjent ? BLEKK : BLYANT;
            const br = bokstavene(
                    tekst.map((c) => g.measureText(c).width),
                    st,
                    vri,
                    bue
                ),
                bokser = br.map((q): Boks => [
                    x + q.x - q.b / 2 - 3,
                    y + q.y - st * 0.42,
                    x + q.x + q.b / 2 + 3,
                    y + q.y + st * 0.42,
                ]),
                [dx, dy] = landeplass(bokser, opptatt, st);
            br.forEach((q, i) => {
                g.save();
                g.translate(x + dx + q.x, y + dy + q.y);
                g.rotate(q.r);
                g.fillText(tekst[i], 0, 0);
                g.restore();
            });
            store.push(...bokser.map(([a, b, c, d]): Boks => [a + dx, b + dy, c + dx, d + dy]));
        };
        for (const [l, x, z, vri, bue] of NAVN)
            skriv(
                LAND[l].navn,
                X(x),
                Y(z),
                st,
                vri,
                bue,
                l === 'dal' || this.s.sp.steder.some((i) => STED[i].land === l)
            );
        // Nivået på fiendene i landet, i liten skrift under navnet.
        for (const [l, x, z] of NAVN)
            skriv(
                nivaene(l),
                X(x),
                Y(z) + st * 0.95,
                st * 0.42,
                0,
                0,
                l === 'dal' || this.s.sp.steder.some((i) => STED[i].land === l)
            );
        // Øya der alle begynner, har et lite navn i havet under seg.
        skriv(OYNAVN, X(OYA.x), Y(OYA.z + OYA.r) + st * 0.5, st * 0.6, 0, -0.2, true);
        g.globalAlpha = 1;
    }
    /** Alle stedene i byen, med bildet fra skiltet og navnet under. De skyves fra hverandre når det er trangt. */
    private stedene(
        g: CanvasRenderingContext2D,
        X: (x: number) => number,
        Y: (z: number) => number,
        m: number,
        smal: boolean,
        bokser: Boks[]
    ) {
        this.steder = [];
        if (m >= STEDENE) return;
        const R = smal ? 14 : 18,
            st = smal ? 14 : 16,
            medNavn = m < STEDNAVN,
            valgt = this.s.samfunn.merke?.id;
        g.font = `${st}px ${SKRIFT}`;
        this.steder = spre(
            this.byen.map((q) => ({
                q,
                x: X(q.skiltet.x),
                y: Y(q.skiltet.z),
                b: medNavn ? Math.max(R, g.measureText(q.navn).width / 2) + 2 : R + 1,
                h: medNavn ? R + st / 2 + 1 : R + 1,
            })),
            [-1e6, -1e6, 1e6, 1e6]
        );
        for (const { q, x, y, h } of this.steder) {
            const px = X(q.skiltet.x),
                py = Y(q.skiltet.z),
                cy = y - h + R + 1;
            if (Math.hypot(px - x, py - cy) < R + 2) continue;
            // Står bildet et stykke fra stedet, viser en strek hvor det hører til.
            g.strokeStyle = g.fillStyle = BLEKK;
            g.lineWidth = 1.4;
            g.beginPath();
            g.moveTo(x, cy);
            g.lineTo(px, py);
            g.stroke();
            g.beginPath();
            g.arc(px, py, 2.6, 0, 7);
            g.fill();
        }
        for (const { q, x, y, b, h } of this.steder) {
            const cy = y - h + R + 1;
            if (valgt === q.id) {
                g.strokeStyle = ROD;
                g.lineWidth = 3.5;
                g.beginPath();
                g.arc(x, cy, R + 3, 0, 7);
                g.stroke();
            }
            tegnSkilt(g, q.skilt, q.farge, x, cy, R);
            bokser.push([x - b, y - h, x + b, y + h]);
            if (!medNavn) continue;
            g.lineWidth = 4;
            g.strokeStyle = PAPIR;
            g.strokeText(q.navn, x, y + h - st / 2);
            g.fillStyle = valgt === q.id ? ROD : BLEKK;
            g.fillText(q.navn, x, y + h - st / 2);
            this.tekster.push([x - b, y + h - st, x + b, y + h]);
        }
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
            her = stedsplass(
                { x, y, b, h, st, s: q.s, pri: q.pri },
                bokser.filter((k) => k !== egen),
                bred
            );
        if (!her) return;
        const midt = her[1] + st / 2;
        bokser.push(her);
        this.tekster.push(her);
        const skriv = (t: string, yy: number, f: string) => {
            g.lineWidth = 4;
            g.strokeStyle = `${PAPIR}d9`;
            g.strokeText(t, her[0] + b + 3, yy);
            g.fillStyle = f;
            g.fillText(t, her[0] + b + 3, yy);
        };
        skriv(q.navn, midt, q.rod ? ROD : BLEKK);
        if (under) {
            g.font = liten;
            skriv(under, midt + st * 0.5 + 7, q.rod ? ROD : BLEKK);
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
            { dekke } = this,
            // Midten av den delen av arket som ikke er dekket av lista.
            mx = (dekke.v + b - dekke.h) / 2,
            my = (h - dekke.b) / 2,
            v = Math.atan2(y - my, x - mx),
            R = 21,
            // Ut til kanten i den retningen, men aldri under knappene.
            k = Math.min(
                ((b - dekke.v - dekke.h) / 2 - 34) / Math.max(0.001, Math.abs(Math.cos(v))),
                (my - (Math.sin(v) < 0 ? 34 : 46)) / Math.max(0.001, Math.abs(Math.sin(v)))
            );
        let px = mx + Math.cos(v) * k,
            py = my + Math.sin(v) * k;
        if (px > b - 84) py = Math.max(96, Math.min(h - dekke.b - 268, py));
        if (px < 210) py = Math.max(100, py);
        for (const f of this.felt)
            if (Math.hypot(f.x - px, f.y - py) < 56) py = f.y + (py < my ? 58 : -58);
        px = Math.max(30 + dekke.v, Math.min(b - 30 - dekke.h, px));
        // Ikke oppå et av stedene i byen. Da går den litt til siden langs kanten.
        const fri = [0, 45, -45, 90, -90, 135, -135, 190, -190, 250, -250].find(
            (d) =>
                px + d > 30 + dekke.v &&
                px + d < b - 60 - dekke.h &&
                !this.steder.some(
                    (q) => Math.abs(q.x - px - d) < q.b + R + 6 && Math.abs(q.y - py) < q.h + R + 14
                )
        );
        px += fri ?? 0;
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
