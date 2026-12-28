// Holder styr på hvor hver figur står, og lar stilen tegne den. Terrenget males én
// gang, avdelingene for hvert bilde. Når en avdeling krymper, faller figurer fra.

import { kampklar, type Slag } from './sim';
import { elvLop, gaaLangs, stoy, UT } from './stiler/felles';
import { VIFT } from './stiler/modellbord';
import type { Figur, Stil, Tegnet, Tropp } from './stiler/typer';
import { avstand, BREDDE, HOYDE, KANT, klem } from './terreng';
import type { Enhet, Kart, Punkt, Side } from './typer';

interface Synlig {
    x: number;
    y: number;
    figurer: Figur[];
    /** Der de sist satte spor i gresset, og når. */
    spor: Punkt & { tid: number };
}

export interface Visning {
    valgte: Set<number>;
    oppstilling: boolean;
    soneX: number;
    /** Hvor store soldatene tegnes. 1 er vanlig. */
    storrelse: number;
    /** Kurven eleven tegner, og plassene avdelingene får. */
    tegnet?: Tegnet;
    boks?: [Punkt, Punkt];
    /** Siden som har vunnet og jubler. */
    jubel?: Side;
    /** Punkt eleven nettopp sendte noen til. */
    merke?: Punkt & { alder: number; angrip: boolean };
}

export class Tegner {
    private synlige = new Map<number, Synlig>();
    /** De som falt siden sist, og skal males på marka. */
    private falne: { figur: Figur; e: Enhet }[] = [];
    private skala = 0;
    /** Tida den siste pilskuren landet. */
    private landet = 0;
    private grunn: HTMLCanvasElement;
    private stil: Stil;

    /**
     * `grunn` er terrenget fra stilens malKart. Det ligger i et eget lag under lerretet, så
     * det ikke må tegnes på nytt for hvert bilde. De falne males rett på det.
     */
    constructor(grunn: HTMLCanvasElement, stil: Stil) {
        this.grunn = grunn;
        this.stil = stil;
    }

    /** Nytt slag: figurene skal stå på plass med en gang, ikke gli dit. */
    glem() {
        this.synlige.clear();
        this.landet = 0;
    }

    /** `ctx` skal være skalert slik at én enhet er én enhet på kartet. */
    tegn(ctx: CanvasRenderingContext2D, slag: Slag, v: Visning, dt: number, klokke: number) {
        const { stil } = this;
        // Mens kartet zoomer, strekkes de gamle figurene. De males på nytt når det står stille.
        const skala = ctx.getTransform().a;
        if (skala === this.skala || !this.skala) stil.stempler.settSkala(skala);
        this.skala = skala;
        ctx.clearRect(UT.x, UT.y, UT.b, UT.h);
        this.glitre(ctx, slag.kart, klokke);
        if (v.oppstilling) stil.tegnSone(ctx, v.soneX);

        const synlige = slag.enheter.filter(
            (e) => e.tilstand !== 'borte' && !(e.side === 1 && e.skjult)
        );
        // Bakfra og fram, så de stående figurene overlapper riktig.
        synlige.sort((a, b) => a.y - b.y);
        const tropper = synlige.map((e) => this.flytt(e, v, dt, klokke, slag.tid));
        for (const { e, valgt } of tropper) {
            if (!valgt || e.side !== 0 || e.ordre.slag === 'staa') continue;
            const maal = e.ordre.slag === 'angrip' ? slag.enheter[e.ordre.id] : e.ordre;
            stil.tegnOrdre(ctx, [e, ...e.sti.slice(0, -1), maal], e.ordre.slag);
        }
        const str = v.storrelse;
        /** Tegner større eller mindre uten at midten flytter seg. */
        const skalert = (c: CanvasRenderingContext2D, x: number, y: number, tegn: () => void) => {
            if (str === 1) return tegn();
            c.save();
            c.translate(x, y);
            c.scale(str, str);
            c.translate(-x, -y);
            tegn();
            c.restore();
        };
        for (const f of this.falne) {
            const c = this.grunn.getContext('2d')!;
            skalert(c, f.e.x, f.e.y, () => stil.malFallen(c, f.figur, f.e));
        }
        this.falne = [];
        for (const t of tropper) skalert(ctx, t.x, t.y, () => stil.tegnUnder(ctx, t));
        for (const t of tropper) {
            // De som flykter, blir borte i det fjerne og ikke midt på gresset.
            if (t.flykter) ctx.globalAlpha = klem((Math.min(t.x, BREDDE - t.x) - KANT) / 90, 0, 1);
            skalert(ctx, t.x, t.y, () => stil.tegnFolk(ctx, t));
            ctx.globalAlpha = 1;
        }
        this.plantPiler(slag);
        this.tegnPiler(ctx, slag);
        for (const { e, x: midt, y, fx, valgt } of tropper) {
            if (!kampklar(e)) continue;
            // I nærkamp holdes fana litt bak, så den ikke dekker motstanderens.
            const x = e.tilstand === 'kamp' ? midt - fx * 11 : midt;
            const vift = Math.floor(klokke * (e.tilstand === 'klar' ? 7 : 11) + e.id * 3) % VIFT;
            const blink = e.mot < 40 && Math.sin(klokke * 9) > 0;
            skalert(ctx, x, y, () =>
                stil.tegnMerke(ctx, { e, valgt, x, y: Math.max(20, y - 31), blink, vift })
            );
        }

        if (v.tegnet) stil.tegnPlan(ctx, v.tegnet);
        if (v.boks) {
            const [a, b] = v.boks;
            ctx.fillStyle = stil.boks.fyll;
            ctx.strokeStyle = stil.boks.strek;
            ctx.lineWidth = 2;
            ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
            ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
        }
        if (v.merke && v.merke.alder < 0.6) {
            const t = v.merke.alder / 0.6;
            ctx.globalAlpha = 1 - t;
            ctx.strokeStyle = stil.ring[v.merke.angrip ? 'angrip' : 'gaa'];
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(v.merke.x, v.merke.y, 8 + t * 24, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
    }

    private lop?: { kart: Kart; punkter: (Punkt & { v: number })[] };

    /** Sola blinker i elva, og glimtene driver med strømmen. */
    private glitre(ctx: CanvasRenderingContext2D, kart: Kart, klokke: number) {
        if (!kart.elv) return;
        if (this.lop?.kart !== kart) this.lop = { kart, punkter: gaaLangs(elvLop(kart), 6) };
        const p = this.lop.punkter;
        const { bredde } = kart.elv;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#eafaf4';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 70; i++) {
            const fase = (klokke * 0.35 + stoy(i, 3)) % 1;
            const q = p[Math.floor(stoy(i, 11) * (p.length - 12) + fase * 8)];
            if (!q || kart.broer.some((b) => avstand(b, q) < b.lengde / 2)) continue;
            const d = (stoy(5, i) - 0.5) * bredde * 0.7;
            const l = 3 + stoy(i, 8) * 6;
            const [x, y] = [q.x - Math.sin(q.v) * d, q.y + Math.cos(q.v) * d];
            ctx.globalAlpha = Math.sin(fase * Math.PI) * 0.5;
            ctx.beginPath();
            ctx.moveTo(x - Math.cos(q.v) * l, y - Math.sin(q.v) * l);
            ctx.lineTo(x + Math.cos(q.v) * l, y + Math.sin(q.v) * l);
            ctx.stroke();
        }
        ctx.restore();
    }

    /** Fører figurene mykt mot plassen sin i rekka. */
    private flytt(e: Enhet, v: Visning, dt: number, klokke: number, tid: number): Tropp {
        const form = this.stil.form[e.type];
        let s = this.synlige.get(e.id);
        const valgt = v.valgte.has(e.id);
        const jubel = v.jubel === e.side && kampklar(e);
        const antall = Math.max(1, Math.round((form.antall * e.styrke) / 100));
        const flykter = e.tilstand === 'flykter';
        const fx = Math.cos(e.retning);
        const fy = Math.sin(e.retning);
        const plass = (i: number): Punkt => {
            const rad = Math.floor(i / form.bredde);
            const rader = Math.ceil(antall / form.bredde);
            const iRad = Math.min(form.bredde, antall - rad * form.bredde);
            let hopp = 0;
            let langs = ((i % form.bredde) - (iRad - 1) / 2) * form.dx;
            let fram = ((rader - 1) / 2 - rad) * form.dy;
            if (e.type === 'bue' && rad % 2) langs += form.dx / 2;
            // Rytterne rir i kile, med de ivrigste først.
            if (e.type === 'rytter') fram -= Math.abs(langs) * 0.35 - 3;
            const n = stoy(i + 1, e.id + 1);
            if (flykter) {
                langs += (n - 0.5) * 46;
                fram += (stoy(e.id, i) - 0.5) * 50;
            } else {
                langs += (n - 0.5) * 1.6;
                if (e.tilstand === 'kamp') {
                    // De fremste hugger, resten presser på.
                    fram += rad === 0 ? 4 + Math.sin(klokke * 9 + n * 40) * 3 : 2 * n;
                } else if (e.tilstand === 'marsj')
                    hopp = Math.abs(Math.sin(klokke * 8 + n * 6)) * (e.type === 'rytter' ? 4 : 1.6);
            }
            if (jubel) hopp = Math.abs(Math.sin(klokke * 6 + n * 7)) * 9;
            return { x: e.x + fx * fram - fy * langs, y: e.y + fy * fram + fx * langs - hopp };
        };
        if (!s) {
            s = { x: e.x, y: e.y, figurer: [], spor: { x: e.x, y: e.y, tid } };
            for (let i = 0; i < antall; i++) s.figurer.push({ ...plass(i), n: i });
            this.synlige.set(e.id, s);
        }
        while (s.figurer.length > antall) {
            // Den som faller, blir liggende igjen på marka.
            const f = s.figurer.splice(Math.floor(stoy(tid, e.id) * s.figurer.length), 1)[0];
            this.falne.push({ figur: f, e });
        }
        const k = 1 - Math.exp(-dt * (flykter ? 3 : 9));
        s.x += (e.x - s.x) * k;
        s.y += (e.y - s.y) * k;
        s.figurer.forEach((p, i) => {
            const m = plass(i);
            p.x += (m.x - p.x) * k;
            p.y += (m.y - p.y) * k;
        });
        this.traakk(s, e, tid);
        const gaar = e.tilstand === 'marsj' || flykter;
        const steg = gaar ? Math.floor(klokke * (flykter ? 11 : 7)) : 0;
        const { x, y, figurer } = s;
        return { e, form, valgt, jubel, flykter, fx, fy, x, y, figurer, steg };
    }

    /** Mange føtter sliter ned gresset, mest der det blir kamp. */
    private traakk(s: Synlig, e: Enhet, tid: number) {
        const kamp = e.tilstand === 'kamp';
        if (kamp ? tid - s.spor.tid < 0.8 : avstand(s, s.spor) < 13) return;
        s.spor = { x: s.x, y: s.y, tid };
        const c = this.grunn.getContext('2d')!;
        c.fillStyle = kamp ? 'rgba(74, 52, 26, 0.075)' : 'rgba(66, 52, 24, 0.085)';
        for (const f of s.figurer) {
            const r = (kamp ? 6 : e.type === 'rytter' ? 4 : 2.8) * (0.7 + stoy(f.n, tid) * 0.6);
            const [dx, dy] = [(stoy(tid, f.n) - 0.5) * 9, (stoy(f.n + 7, tid) - 0.5) * 9];
            c.beginPath();
            c.ellipse(f.x + dx, f.y + dy, r * 1.25, r * 0.8, 0, 0, Math.PI * 2);
            c.fill();
        }
    }

    /** Noen av pilene bommer og blir stående i marka. */
    private plantPiler(slag: Slag) {
        const c = this.grunn.getContext('2d')!;
        for (const p of slag.pilskurer) {
            if (p.tid <= this.landet || slag.tid - p.tid < 0.85) continue;
            this.landet = p.tid;
            const v = Math.atan2(p.til.y - p.fra.y, p.til.x - p.fra.x);
            for (let i = 0; i < 4; i++) {
                const x = p.til.x + (stoy(i, p.tid) - 0.5) * 74;
                const y = p.til.y + (stoy(p.tid, i) - 0.5) * 66;
                const skraa = v + (stoy(i + 9, p.tid) - 0.5) * 0.5;
                const [bx, by] = [x - Math.cos(skraa) * 9, y - Math.sin(skraa) * 5 - 8];
                c.lineCap = 'round';
                c.strokeStyle = 'rgba(20, 16, 8, 0.7)';
                c.lineWidth = 2.6;
                c.beginPath();
                c.moveTo(x, y);
                c.lineTo(bx, by);
                c.stroke();
                c.strokeStyle = '#e9d9ae';
                c.lineWidth = 1.2;
                c.stroke();
                c.fillStyle = '#fffaf0';
                c.fillRect(bx - 1.6, by - 1.6, 3.2, 3.2);
            }
        }
    }

    private tegnPiler(ctx: CanvasRenderingContext2D, slag: Slag) {
        ctx.strokeStyle = this.stil.pil.farge;
        ctx.lineWidth = this.stil.pil.bredde;
        ctx.beginPath();
        for (const p of slag.pilskurer) {
            const t = (slag.tid - p.tid) / 0.85;
            if (t < 0 || t >= 1) continue;
            for (let i = 0; i < 12; i++) {
                const n = stoy(i, p.tid) - 0.5;
                const m = stoy(p.tid, i) - 0.5;
                const punkt = (tt: number): Punkt => ({
                    x: p.fra.x + (p.til.x - p.fra.x) * tt + n * 44,
                    // Buen er bare for øyet: pilene stiger og faller.
                    y: p.fra.y + (p.til.y - p.fra.y) * tt + m * 40 - Math.sin(tt * Math.PI) * 34,
                });
                const a = punkt(t);
                const b = punkt(Math.min(1, t + 0.05));
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
            }
        }
        ctx.stroke();
    }
}

/** `minst` er den minste avstanden en finger trenger, i kartenheter. */
export const treffer = (
    slag: Slag,
    p: Punkt,
    side: Side,
    storrelse = 1,
    minst = 0
): Enhet | undefined => {
    let best: Enhet | undefined;
    for (const e of slag.enheter) {
        if (e.side !== side || !kampklar(e) || (side === 1 && e.skjult)) continue;
        // Flagget ligger litt over avdelingen og skal også kunne trykkes på.
        const d = Math.min(avstand(e, p), avstand({ x: e.x, y: e.y - 33 * storrelse }, p) + 8);
        if (d < Math.max(32 * storrelse, minst) && (!best || d < avstand(best, p))) best = e;
    }
    return best;
};

/** Vasker bort alt som er malt på marka i løpet av slaget. */
export const rensTerreng = (grunn: HTMLCanvasElement, kart: Kart) =>
    grunn.getContext('2d')!.drawImage(malte.get(kart)!, UT.x, UT.y, UT.b, UT.h);

/** Terrenget tar en halv sekund å male. De siste få spares, så et nytt forsøk starter straks. */
const malte = new Map<Kart, HTMLCanvasElement>();
let malteForm = UT.b / UT.h;
export const hentTerreng = (stil: Stil, kart: Kart): HTMLCanvasElement => {
    // Folden er åpnet eller lukket siden sist, så alt må males i ny form.
    if (malteForm !== UT.b / UT.h) malte.clear();
    malteForm = UT.b / UT.h;
    // Tette skjermer viser fine streker. Der males terrenget i høyere oppløsning.
    const tett = window.devicePixelRatio > 1.5 && UT.h < 1000;
    const mal = malte.get(kart) ?? stil.malKart(kart, tett ? 1.8 : 1.25);
    malte.delete(kart);
    malte.set(kart, mal);
    if (malte.size > 3) malte.delete(malte.keys().next().value!);
    const kopi = document.createElement('canvas');
    kopi.width = mal.width;
    kopi.height = mal.height;
    const ctx = kopi.getContext('2d')!;
    ctx.drawImage(mal, 0, 0);
    // De falne males i kartenheter.
    ctx.scale(mal.width / UT.b, mal.height / UT.h);
    ctx.translate(-UT.x, -UT.y);
    Object.assign(kopi.style, {
        position: 'absolute',
        left: `${(UT.x / BREDDE) * 100}%`,
        top: `${(UT.y / HOYDE) * 100}%`,
        width: `${(UT.b / BREDDE) * 100}%`,
        height: `${(UT.h / HOYDE) * 100}%`,
    });
    return kopi;
};
