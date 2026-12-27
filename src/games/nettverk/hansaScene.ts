// Tegner Hansa-kapittelet og tar imot drag. Reglene ligger i hansa.ts.
import { createArcadeSynth } from '../../components/microgames/arcade/synth';
import { STEG, type Rute } from './felles';
import { BYDATA, Hansa, TALL, VARENAVN, type Kjop, type BySt, type Vare } from './hansa';
import { BLEKK, Lerret, type Punkt } from './lerret';
import { tegnVare } from './varer';

export const RUTEFARGER = [
    '#c8402c',
    '#1f6db0',
    '#2f8f57',
    '#d18a0e',
    '#7a4aa8',
    '#0f8f96',
    '#c2478a',
    '#6b5a45',
];

export interface HansaHud {
    aar: number;
    aarDel: number;
    levert: number;
    ledige: number;
    maksRuter: number;
    ruter: { id: number; farge: string; skip: number; ko: number }[];
    mark: number;
    tjent: number;
    butikk: { id: Kjop; pris: number | null; antall: number }[];
    velgerKontor: boolean;
    fase: Hansa['fase'];
    melding: string;
    taptBy: string | null;
    taptVare: string | null;
    levertTil: { by: string; antall: number }[];
}

type Drag =
    | { type: 'ny'; fra: string }
    | { type: 'ende'; rute: number; fra: string }
    | { type: 'midt'; rute: number; etter: number };

const RADIUS = 21;
const HANDTAK = [0.12, 0.88, -0.14, 1.14, 0.3, 0.7, 0, 1];
const KJOP: Kjop[] = ['skip', 'rute', 'last', 'seil', 'kontor'];
const TREFF = 36;

export class HansaScene extends Lerret {
    readonly spill: Hansa;
    private readonly paaHud: (h: HansaHud) => void;
    readonly lyd = createArcadeSynth();
    private drag: Drag | null = null;
    private over: { by: string; t: number } | null = null;
    private stier = new Map<string, Path2D>();
    private hudTid = 0;
    private banner: { tekst: string; til: number } | null = null;
    private vist = new Map<string, number>();
    private til = new Map<string, number>();
    private forsteLevert = false;

    constructor(lerret: HTMLCanvasElement, fro: number, paaHud: (h: HansaHud) => void) {
        const spill = new Hansa(fro);
        super(lerret, spill.kart, {
            sjo: '#b9d5dc',
            sjoKyst: '#a9c9d2',
            land: '#f2e8d0',
            kyst: '#b9a988',
        });
        this.spill = spill;
        this.paaHud = paaHud;
        for (const id of spill.byer.keys()) this.vist.set(id, 1);
    }

    override dispose() {
        super.dispose();
        this.lyd.dispose();
    }

    // --- Drag -----------------------------------------------------------------

    private naermesteBy(p: Punkt, maks: number, ikke: string[] = []): string | null {
        let best: string | null = null;
        let bd = maks;
        for (const id of this.spill.byer.keys()) {
            if (ikke.includes(id)) continue;
            const b = this.spill.kart.by(id);
            const d = Math.hypot(b.x - p.x, b.y - p.y);
            if (d < bd) [best, bd] = [id, d];
        }
        return best;
    }

    private haandtak(r: Rute, ende: 0 | 1): Punkt {
        const by = r.stopp[ende ? r.stopp.length - 1 : 0];
        const b = this.spill.kart.by(by);
        // Håndtakene stikker ut til sidene, så de verken dekker boblene over byen eller navnet under
        const v = Math.PI * HANDTAK[r.id % HANDTAK.length];
        return { x: b.x + Math.cos(v) * 44, y: b.y + Math.sin(v) * 44 };
    }

    protected override trykk(p: Punkt) {
        this.lyd.unlock();
        const g = this.spill;
        if (g.fase !== 'spiller') return;
        if (g.velgerKontor) {
            const by = this.naermesteBy(p, TREFF * 1.4);
            // Et klikk utenfor de gule byene angrer
            if (!by || !g.byggKontor(by)) g.velgerKontor = false;
            return;
        }
        for (const r of [...g.ruter].reverse())
            for (const e of [1, 0] as const) {
                const h = this.haandtak(r, e);
                if (Math.hypot(h.x - p.x, h.y - p.y) < 17) {
                    this.drag = {
                        type: 'ende',
                        rute: r.id,
                        fra: r.stopp[e ? r.stopp.length - 1 : 0],
                    };
                    return;
                }
            }
        const by = this.naermesteBy(p, TREFF);
        if (by) {
            this.drag = { type: 'ny', fra: by };
            this.sprett.set(by, 1);
            this.lyd.tone(330, 340, 0.07, 'triangle', 0.1);
            if (g.ruter.length >= g.maksRuter)
                this.si('Alle rutene er i bruk. Kjøp en ny, eller dra i enden av en du har.', 4);
            return;
        }
        const linje = this.linjeVed(p);
        if (linje) this.drag = { type: 'midt', ...linje };
    }

    private linjeVed(p: Punkt): { rute: number; etter: number } | null {
        for (const r of [...this.spill.ruter].reverse())
            for (let i = 0; i + 1 < r.stopp.length; i++) {
                const v = this.spill.kart.vei(r.stopp[i], r.stopp[i + 1]);
                for (let d = 0; d <= v.lengde; d += 10) {
                    const q = this.skipPunkt(v, d, skyv(r.id));
                    if (Math.hypot(q.x - p.x, q.y - p.y) < 13) return { rute: r.id, etter: i };
                }
            }
        return null;
    }

    /** Dras linja innom en by, kobles den etter et lite øyeblikk. Da kan man dra forbi uten å treffe. */
    private kobleOver(id: string) {
        const g = this.spill;
        const d = this.drag;
        if (!d) return;
        if (d.type === 'ny') {
            if (id === d.fra) return;
            const r = g.koble(d.fra, id);
            this.drag = r ? { type: 'ende', rute: r.id, fra: id } : null;
            if (!r) this.nei();
            else if (!g.skip.some((s) => s.rute === r.id))
                this.si('Ruta mangler skip. Ta et fra en annen rute med minusknappen.', 5);
        } else if (d.type === 'ende') {
            const r = g.ruter.find((x) => x.id === d.rute);
            if (!r) return void (this.drag = null);
            const slutt = r.stopp[r.stopp.length - 1] === d.fra;
            const forrige = slutt ? r.stopp[r.stopp.length - 2] : r.stopp[1];
            if (id === forrige && r.stopp.length > 2) {
                g.kortNed(r.id, slutt ? 'slutt' : 'start');
                d.fra = id;
            } else if (g.koble(d.fra, id, r.id)) d.fra = id;
        } else if (g.settInn(d.rute, d.etter, id)) this.drag = null;
    }

    private nei() {
        this.lyd.tone(180, 120, 0.15, 'square', 0.06);
    }

    protected override slipp(p: Punkt) {
        const by = this.drag ? this.naermesteBy(p, TREFF) : null;
        if (by) this.kobleOver(by);
        this.drag = null;
        this.over = null;
    }

    // --- Tid ------------------------------------------------------------------

    private si(tekst: string, sek: number) {
        this.banner = { tekst, til: this.ur + sek };
    }

    protected steg(dt: number) {
        this.spill.steg(dt);
        if (!this.drag) return;
        const by = this.naermesteBy(this.peker, 30);
        if (!by) this.over = null;
        else if (this.over?.by !== by) this.over = { by, t: 0 };
        else {
            this.over.t += STEG;
            if (this.over.t > 0.1 && this.over.t - STEG <= 0.1) this.kobleOver(by);
        }
    }

    private hendelser() {
        const g = this.spill;
        for (const h of g.hendelser) {
            const b = h.by ? g.kart.by(h.by) : null;
            switch (h.type) {
                case 'levert':
                    this.til.set(h.by!, (this.til.get(h.by!) ?? 0) + 1);
                    this.sprett.set(h.by!, 1);
                    this.flyt(b!.x + 50, b!.y + 6, `+${h.tall}`, '#1d7a45');
                    this.lyd.tone(1568, 1580, 0.05, 'triangle', 0.035, 0.12);
                    this.lyd.tone(
                        523 + (g.levert % 5) * 65,
                        540 + (g.levert % 5) * 65,
                        0.12,
                        'triangle',
                        0.1
                    );
                    this.lyd.tone(
                        784 + (g.levert % 5) * 98,
                        800 + (g.levert % 5) * 98,
                        0.16,
                        'triangle',
                        0.07,
                        0.07
                    );
                    if (!this.forsteLevert) {
                        this.forsteLevert = true;
                        this.si(
                            `${b!.navn} fikk ${VARENAVN[h.vare as Vare]}! Byen betaler for hver last. Bruk pengene i butikken.`,
                            5
                        );
                    }
                    break;
                case 'koblet':
                    this.sprett.set(h.by!, 1);
                    this.lyd.tone(392, 587, 0.1, 'triangle', 0.12);
                    this.lyd.noise(0.08, 0.08, 500);
                    break;
                case 'kuttet':
                    this.lyd.tone(420, 210, 0.12, 'triangle', 0.09);
                    break;
                case 'nyby':
                    this.vist.set(h.by!, 0);
                    this.si(`Ny by: ${b!.navn} lager ${VARENAVN[BYDATA[h.by!].lager]}.`, 6);
                    this.lyd.arp(330, [0, 4, 7], 0.08, 0.05);
                    break;
                case 'krise':
                    this.si(`${b!.navn} mangler for mye! Få skip dit før ringen er full.`, 5);
                    this.lyd.tone(311, 233, 0.3, 'sawtooth', 0.06);
                    break;
                case 'kontor':
                    this.sprett.set(h.by!, 1);
                    this.si(`Hansaen har fått kontor i ${b!.navn}. Byen tåler mer.`, 5);
                    this.lyd.arp(262, [0, 7, 12], 0.09, 0.06);
                    break;
                case 'kjopt':
                    this.lyd.arp(523, [0, 4, 7, 12], 0.05, 0.06);
                    break;
                case 'aar':
                    this.lyd.arp(392, [0, 5, 9], 0.09, 0.05);
                    break;
                case 'vunnet':
                    this.lyd.arp(392, [0, 4, 7, 12, 16], 0.1, 0.07);
                    break;
                case 'tapt':
                    this.lyd.arp(294, [0, -3, -7, -12], 0.16, 0.07);
                    break;
            }
        }
        g.hendelser.length = 0;
    }

    /** Det ene rådet eleven trenger akkurat nå. */
    private melding(): string {
        const g = this.spill;
        if (g.velgerKontor) return 'Klikk på en by med gul ring for å bygge kontoret der.';
        if (!g.ruter.length)
            return 'Bergen mangler korn. Danzig har korn. Dra en rute mellom byene.';
        if (this.banner && this.banner.til > this.ur) return this.banner.tekst;
        if (g.ledige > 0) return 'Du har et ledig skip. Trykk på + ved en rute.';
        if (g.aar < 2 && g.kjopTotalt === 0 && g.harRad('skip'))
            return 'Du har råd til et skip til. Trykk på + ved ruta.';
        if (g.aar < 4)
            for (const b of g.byer.values()) {
                const o = b.onsker.find((x) => g.utenVei(x) && x.alder > 5);
                if (o)
                    return `${g.kart.by(b.id).navn} mangler ${VARENAVN[o.vare]}. Hvilken by har det?`;
            }
        return '';
    }

    protected etterBilde() {
        this.hendelser();
        if (this.ur < this.hudTid) return;
        this.hudTid = this.ur + 0.12;
        const g = this.spill;
        const tapt = g.taptBy ? g.byer.get(g.taptBy)! : null;
        const antall = new Map<Vare, number>();
        for (const o of tapt?.onsker ?? []) antall.set(o.vare, (antall.get(o.vare) ?? 0) + 1);
        const verst = [...antall].sort((a, b) => b[1] - a[1])[0];
        this.paaHud({
            aar: g.aar,
            aarDel: g.aarTid / TALL.aarLengde,
            levert: g.levert,
            ledige: g.ledige,
            maksRuter: g.maksRuter,
            ruter: g.ruter.map((r) => ({
                id: r.id,
                farge: RUTEFARGER[r.id],
                skip: g.skip.filter((s) => s.rute === r.id).length,
                ko: r.stopp.reduce((s, b) => s + g.byer.get(b)!.kai.length, 0),
            })),
            mark: g.mark,
            tjent: g.tjent,
            butikk: KJOP.map((id) => ({ id, pris: g.pris(id), antall: g.kjopt[id] })),
            velgerKontor: g.velgerKontor,
            fase: g.fase,
            melding: this.melding(),
            taptBy: tapt ? g.kart.by(tapt.id).navn : null,
            taptVare: verst ? VARENAVN[verst[0]] : null,
            levertTil: [...this.til]
                .map(([id, n]) => ({ by: g.kart.by(id).navn, antall: n }))
                .sort((a, b) => b.antall - a.antall),
        });
    }

    // --- Tegning --------------------------------------------------------------

    private sti(a: string, b: string, rute: number) {
        const k = `${a}|${b}|${rute}`;
        let p = this.stier.get(k);
        if (!p) this.stier.set(k, (p = this.veiSti(this.spill.kart.vei(a, b), skyv(rute))));
        return p;
    }

    protected tegn() {
        const c = this.c;
        const g = this.spill;
        for (const r of g.ruter) {
            for (let i = 0; i + 1 < r.stopp.length; i++) {
                const p = this.sti(r.stopp[i], r.stopp[i + 1], r.id);
                c.strokeStyle = '#fffdf6';
                c.lineWidth = 11;
                c.stroke(p);
                c.strokeStyle = RUTEFARGER[r.id];
                c.lineWidth = 7;
                c.stroke(p);
            }
            for (const e of [0, 1] as const) {
                const b = g.kart.by(r.stopp[e ? r.stopp.length - 1 : 0]);
                const h = this.haandtak(r, e);
                const naer = Math.hypot(h.x - this.peker.x, h.y - this.peker.y) < 17;
                c.strokeStyle = RUTEFARGER[r.id];
                c.lineWidth = 6;
                c.beginPath();
                c.moveTo(b.x, b.y);
                c.lineTo(h.x, h.y);
                c.stroke();
                c.beginPath();
                c.arc(h.x, h.y, naer ? 11 : 8, 0, 7);
                c.fillStyle = '#fffdf6';
                c.fill();
                c.lineWidth = 5;
                c.stroke();
            }
        }
        this.tegnDrag();
        for (const s of g.skip) {
            const r = g.ruter.find((x) => x.id === s.rute);
            if (!r) continue;
            const iKai = s.kai > 0;
            const v = iKai && s.fra === s.til ? null : g.kart.vei(s.fra, s.til);
            const b = g.kart.by(s.fra);
            const p =
                v && !iKai
                    ? this.skipPunkt(v, s.d, skyv(s.rute))
                    : { x: b.x + 4, y: b.y + 4, vinkel: 0 };
            if (iKai) continue; // ved kai er skipet inne i byen
            c.save();
            c.translate(p.x, p.y);
            c.rotate(p.vinkel);
            const l = 29 + g.last * 2.4;
            this.skrog(l, 19, RUTEFARGER[s.rute], '#fffdf6');
            s.last.forEach((pk, n) => {
                c.save();
                c.translate(-l / 2 + 8 + Math.floor(n / 2) * 8, n % 2 ? 4 : -4);
                c.rotate(-p.vinkel);
                tegnVare(c, pk.vare, 4.6);
                c.restore();
            });
            c.restore();
        }
        for (const b of g.byer.values()) this.tegnBy(b);
        if (!g.ruter.length) this.tegnHaand();
    }

    private tegnDrag() {
        const d = this.drag;
        if (!d || !this.ledPeker) return;
        const g = this.spill;
        const c = this.c;
        const rute = d.type === 'ny' ? this.nesteId() : d.rute;
        c.strokeStyle = RUTEFARGER[rute % RUTEFARGER.length];
        c.lineWidth = 7;
        c.globalAlpha = 0.55;
        c.setLineDash([4, 13]);
        if (d.type === 'midt') {
            const r = g.ruter.find((x) => x.id === d.rute);
            if (r)
                for (const id of [r.stopp[d.etter], r.stopp[d.etter + 1]]) {
                    if (!id) continue;
                    const b = g.kart.by(id);
                    c.beginPath();
                    c.moveTo(b.x, b.y);
                    c.lineTo(this.peker.x, this.peker.y);
                    c.stroke();
                }
        } else {
            const brukt =
                d.type === 'ende' ? (g.ruter.find((x) => x.id === d.rute)?.stopp ?? []) : [d.fra];
            const naer = this.naermesteBy(this.peker, 110, brukt);
            const b = g.kart.by(d.fra);
            // Nær en by viser vi den ekte sjøveien skipet kommer til å ta
            if (naer) c.stroke(this.sti(d.fra, naer, rute));
            else {
                c.beginPath();
                c.moveTo(b.x, b.y);
                c.lineTo(this.peker.x, this.peker.y);
                c.stroke();
            }
        }
        c.setLineDash([]);
        c.globalAlpha = 1;
    }

    private nesteId() {
        let id = 0;
        while (this.spill.ruter.some((r) => r.id === id)) id++;
        return id;
    }

    private tegnBy(b: BySt) {
        const c = this.c;
        const g = this.spill;
        const by = g.kart.by(b.id);
        const v = Math.min(1, (this.vist.get(b.id) ?? 1) + 0.04);
        this.vist.set(b.id, v);
        const sp = this.sprett.get(b.id) ?? 0;
        const st = v * (1 + (this.rolig ? 0 : Math.sin(sp * Math.PI) * 0.22));
        c.save();
        c.translate(by.x, by.y);
        c.scale(st, st);
        const krise = b.onsker.length > g.grense(b);
        if (g.velgerKontor && g.kanFaKontor(b.id)) {
            c.beginPath();
            c.arc(0, 0, 32 + Math.sin(this.ur * 6) * 3, 0, 7);
            c.strokeStyle = '#ffc928';
            c.lineWidth = 7;
            c.stroke();
        }
        if (b.krise > 0) {
            c.beginPath();
            c.arc(0, 0, 32, 0, 7);
            c.strokeStyle = 'rgba(180,30,30,.22)';
            c.lineWidth = 9;
            c.stroke();
            c.beginPath();
            c.arc(0, 0, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, b.krise));
            c.strokeStyle = '#c81e1e';
            c.stroke();
        }
        c.beginPath();
        if (b.kontor) c.roundRect(-RADIUS - 2, -RADIUS - 2, RADIUS * 2 + 4, RADIUS * 2 + 4, 8);
        else c.arc(0, 0, RADIUS, 0, 7);
        c.fillStyle = '#fffdf6';
        c.fill();
        c.strokeStyle = krise ? '#c81e1e' : BLEKK;
        c.lineWidth = 4.5;
        c.stroke();
        tegnVare(c, BYDATA[b.id].lager, 13);
        c.restore();

        this.tekst(by.navn, by.x, by.y + (by.over ? 38 : 38), 19);

        // Det byen mangler, i bobler over byen. Stiplet rød = ingen rute kommer fram.
        const n = b.onsker.length;
        const perRad = 6;
        b.onsker.forEach((o, i) => {
            const rad = Math.floor(i / perRad);
            const iRad = Math.min(perRad, n - rad * perRad);
            const x = by.x + ((i % perRad) - (iRad - 1) / 2) * 27;
            const y =
                by.y -
                46 -
                rad * 27 +
                (krise && !this.rolig ? Math.sin(this.ur * 18 + i) * 1.5 : 0);
            const f = this.rolig ? 1 : Math.min(1, 0.4 + o.alder * 4 + (g.aar === 0 ? 1 : 0));
            const ute = g.utenVei(o);
            c.save();
            c.translate(x, y);
            c.scale(f, f);
            c.beginPath();
            c.arc(0, 0, 12, 0, 7);
            c.fillStyle = ute ? '#ffe3dc' : '#fffdf6';
            c.fill();
            c.strokeStyle = ute ? '#c81e1e' : '#8d8778';
            c.lineWidth = ute ? 2.6 : 1.6;
            if (ute) c.setLineDash([4, 3.4]);
            c.stroke();
            c.setLineDash([]);
            tegnVare(c, o.vare, 7.4);
            c.restore();
        });
    }

    /** Pluss på en rute: bruk et ledig skip, eller kjøp et rett til ruta. */
    skipTil(rute: number) {
        const g = this.spill;
        this.lyd.unlock();
        if (g.ledige < 1 && !g.kjop('skip')) return this.nei();
        g.leggTilSkip(rute);
    }

    kjop(k: Kjop) {
        this.lyd.unlock();
        if (!this.spill.kjop(k) && k !== 'kontor') this.nei();
    }

    /** Første bilde: en hånd som viser draget fra Danzig til Bergen. */
    private tegnHaand() {
        const c = this.c;
        const g = this.spill;
        if (this.drag) return;
        const v = g.kart.vei('danzig', 'bergen');
        const t = this.rolig ? 0.5 : (this.ur % 3) / 2.4;
        c.globalAlpha = 0.35;
        c.strokeStyle = RUTEFARGER[0];
        c.lineWidth = 7;
        c.setLineDash([4, 13]);
        c.stroke(this.sti('danzig', 'bergen', 0));
        c.setLineDash([]);
        c.globalAlpha = 1;
        if (t > 1) return;
        const e = t * t * (3 - 2 * t);
        const p = this.skipPunkt(v, v.lengde * e, 0);
        c.beginPath();
        c.arc(p.x, p.y, 15, 0, 7);
        c.fillStyle = 'rgba(42,40,51,.85)';
        c.fill();
        c.strokeStyle = '#fffdf6';
        c.lineWidth = 4;
        c.stroke();
    }
}

const skyv = (rute: number) => (rute - 1) * 7;
