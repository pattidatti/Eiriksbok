// Tegner den åpne verdenen. Alt som er felles med reisen, står i sildScene.ts. Her er bare det nye:
// tåka over det eleven ikke har funnet, skip som leter etter nye byer, og handelsårene når hele Europa vises.
import { Ferdigkart, hentKartbilde } from '../ferdigkart';
import type { Kartmaler } from '../kartmaler';
import { funnPaa } from '../funn';
import { tegnLapp, tegnSkip } from '../hansaTegn';
import { erSmal, erStaaende } from '../klasser';
import type { Punkt } from '../lerret';
import type { Stykke } from '../lydbok';
import { BYGG, type Farkost, type Rute, type SildVare, type Tilstand, VARENAVN } from '../sild';
import type { SildHud } from '../sildScene';
import { AMBISJONER, ambisjon } from './ambisjoner';
import { VERDENSAAR, VERDENSBYER } from './data';
import type { Ambisjonskort, VerdenHud } from './hud';
import {
    aarslonn,
    ansett,
    ansettpris,
    faktor,
    FRA,
    giOrdre,
    kanAnsette,
    med,
    type Ordre,
    region,
    REGIONER,
} from './faktor';
import { type Raadet, raad, tiltakIBiter } from './raad';
import {
    avtale,
    avtalepris,
    forholdet,
    gave,
    gavepris,
    huset,
    husPaa,
    kjoperpris,
    kjopUt,
    krigspris,
    RTALL,
    selgerHer,
    smil,
    startKrig,
    vilAvtale,
} from './rival';
import { erSyk } from './pest';
import { hendelse, sagt } from './regi';
import { alder, ansiktet, giSeg, kanGiSeg, trekk } from './slekt';
import type { Person } from './tilstand';
import { iSetning, STORBYER, verkdef, type Verkslag } from './storby';
import { StorbyScene } from './storbyScene';
import { Verden, VTALL } from './verden';

/** Hele kartet: venstre, topp, høyre og bunn. */
const FELT = [-400, -300, 3100, 2820];
/** Eleven begynner i nord. Resten åpner seg når noen har fortalt om en by der. */
const NORD = [-400, -300, 3100, 1900];
/** Byer sør for denne streken ligger så langt sør at kartet må bli større. */
const SORGRENSE = 1640;
/** Tåka regnes ut i en tidel av størrelsen og strekkes. Den er myk uansett. */
const TAAKE = 10;
/** Under denne zoomen vises handelen som årer og ikke som skip. */
const AARER = [0.7, 0.86];
/** Så lenge byen bruker på å komme ut av tåka. */
const LETTER = 1.6;

export class VerdenScene extends StorbyScene {
    /** Eleven har nådd en ambisjon, og det teller i «Min læring». */
    paaNaadd: (id: string, tittel: string, trinn: number) => void = () => {};

    /** Er det større kartet i bruk? */
    private sorpaa = false;
    private alleSteder: ReturnType<typeof funnPaa> = [];
    private taake: HTMLCanvasElement | null = null;
    private taakeK = '';
    private taakestoy: HTMLCanvasElement | null = null;
    /** Når byene ble funnet, så tåka kan lette sakte. */
    private funnetTid = new Map<string, number>();
    private speidkort: string | null = null;
    private hoverRykte: string | null = null;
    private svarkort: VerdenHud['svar'] = null;
    private naadd: NonNullable<VerdenHud['velg']>['naadd'] = null;
    private visHus = false;
    private byttet = false;
    private prisvare: SildVare | null = null;
    /** Når kortet med de tre ambisjonene kommer. Først får eleven se festen på kartet. */
    private velgFra = 0;
    private raadet: Raadet = { tekst: '' };
    /** Det første rådet venter litt, så spillet åpner uten å hakke. */
    private raadetTid = 0.8;
    private raadbiter: ReturnType<typeof tiltakIBiter> | null = null;
    /** Rådene eleven alt har fått hånda med på. */
    private pekt = new Map<string, number>();

    constructor(
        lerret: HTMLCanvasElement,
        lagret: Tilstand | undefined,
        paaHud: (h: SildHud) => void,
        lagre: (t: Tilstand) => void,
        nytt: { fro: number; hopp: boolean }
    ) {
        super(lerret, lagret, paaHud, lagre, (t) => {
            const g = new Verden(t, nytt.fro);
            if (!t && nytt.hopp) g.hopp();
            return g;
        });
        this.ferdig = new Ferdigkart(() => {
            // Har karttråden svart, trengs ikke det grove kartet
            if (!this.maler?.svar) this.tegnOm();
        });
        this.maler?.send({ slag: 'snoe', bilde: null, felt: this.vinterflate });
        this.alleSteder = this.steder;
        this.nyeSteder();
    }
    /** Snøen er også malt ferdig. */
    protected override nyVinter() {
        void hentKartbilde('vinter').then((b) => {
            this.vinterlag = b;
            if (!this.maler?.svar) this.tegnOm();
        });
        return null;
    }

    // --- Kartet og kameraet ---------------------------------------------------------------

    protected override naerbilde() {
        const { w, h } = this.skjerm;
        const ved = this.spill.kart.by(this.by ?? 'lubeck');
        const s = erSmal()
            ? erStaaende()
                ? 0.65
                : 0.55
            : // Like stort som på reisen, så byene og navnene er lette å lese
              Math.min(w / 1600, (h - 56) / 900);
        return { s, ved, felt: this.sorpaa ? FELT : NORD };
    }
    protected override get tett() {
        return true;
    }
    protected override get faaMerker() {
        return this.spill.byer.length > 5 && this.zoomNaa < 1.35;
    }
    protected override get startaar() {
        return VERDENSAAR;
    }

    // --- Tåka ------------------------------------------------------------------------------

    /** Hvor klart det er på et punkt: 1 er helt fritt, 0 er tåke. */
    private klart(p: Punkt) {
        let best = 1e9;
        for (const b of this.spill.byer) {
            const q = this.spill.kart.by(b.id);
            best = Math.min(best, Math.hypot(q.x - p.x, q.y - p.y));
        }
        return Math.max(0, Math.min(1, (400 - best) / 130));
    }
    /** Bare stedene eleven kan se, går an å finne. Noen ligger langt fra alt, og følger den nærmeste byen. */
    private nyeSteder() {
        const { kart, byer } = this.spill;
        const kjent = new Set(byer.map((b) => b.id));
        this.avsides = this.alleSteder.filter((s) => {
            if (this.klart(s) > 0.5) return false;
            const avstand = (id: string) => Math.hypot(kart.by(id).x - s.x, kart.by(id).y - s.y);
            const [naermest] = Object.keys(this.spill.alleByer).sort(
                (a, b) => avstand(a) - avstand(b)
            );
            return kjent.has(naermest);
        });
        this.steder = this.alleSteder.filter(
            (s) => this.klart(s) > 0.5 || this.avsides.includes(s)
        );
    }
    private avsides: ReturnType<typeof funnPaa> = [];

    private malTaake() {
        const [x0, y0, x1, y1] = FELT;
        const [w, h] = [(x1 - x0) / TAAKE, (y1 - y0) / TAAKE];
        if (!this.taakestoy) {
            // Tørt pergament med skyer av blekk, malt én gang
            const l = (this.taakestoy = document.createElement('canvas'));
            [l.width, l.height] = [w, h];
            const k = l.getContext('2d')!;
            k.fillStyle = 'rgb(222,199,150)';
            k.fillRect(0, 0, w, h);
            let n = 7;
            const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
            for (let i = 0; i < 420; i++) {
                const [x, y, s] = [r() * w, r() * h, 6 + r() * 26];
                const g = k.createRadialGradient(x, y, 0, x, y, s);
                const f = r() < 0.55 ? '240,222,182' : '190,160,108';
                g.addColorStop(0, `rgba(${f},.3)`);
                g.addColorStop(1, `rgba(${f},0)`);
                k.fillStyle = g;
                k.fillRect(x - s, y - s, s * 2, s * 2);
            }
        }
        const l = (this.taake ??= document.createElement('canvas'));
        [l.width, l.height] = [w, h];
        const k = l.getContext('2d')!;
        k.globalAlpha = 0.95;
        k.drawImage(this.taakestoy, 0, 0);
        k.globalAlpha = 1;
        k.globalCompositeOperation = 'destination-out';
        const hull = (p: Punkt, r: number, a = 1) => {
            const [x, y, s] = [(p.x - x0) / TAAKE, (p.y - y0) / TAAKE, r / TAAKE];
            const g = k.createRadialGradient(x, y, s * 0.55, x, y, s);
            g.addColorStop(0, `rgba(0,0,0,${a})`);
            g.addColorStop(0.5, `rgba(0,0,0,${a * 0.62})`);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            k.fillStyle = g;
            k.fillRect(x - s, y - s, s * 2, s * 2);
        };
        const { kart, s } = this.spill;
        for (const b of this.spill.byer) {
            const u = Math.min(1, (this.ur - (this.funnetTid.get(b.id) ?? -9)) / LETTER);
            hull(kart.by(b.id), 440 * (1 - (1 - u) ** 3) + 1);
        }
        // Der skipene seiler, er havet kjent
        for (const r of s.ruter) {
            const langs = this.langsVei(this.spill.vei(r.slag, r.a, r.b));
            for (let i = 0; i < langs.length; i += 11) hull(langs[i], 190);
        }
        for (const p of this.avsides) hull(p, 260);
        // Et rykte gir et lite glimt, så eleven ser om det er land eller hav
        for (const id of this.spill.rykter) hull(kart.by(id), 210, 0.42);
        k.globalCompositeOperation = 'source-over';
    }
    /** Hører eleven om en by langt i sør, blir kartet større. */
    private storreKart() {
        if (!this.sorpaa) {
            const { byer, rykter, kart } = this.spill;
            if (![...byer.map((b) => b.id), ...rykter].some((id) => kart.by(id).y > SORGRENSE))
                return;
            this.sorpaa = true;
            this.settFelt(FELT);
        }
    }
    protected override etterBilde() {
        super.etterBilde();
        this.storreKart();
    }
    protected override ingenVei(a: string, b: string) {
        const g = this.spill;
        const inne = [a, b].find((x) => g.innland(x));
        this.si(
            inne
                ? `${g.kart.by(inne).navn} ligger inne i landet. Dra veien fra en by i nærheten.`
                : 'Det er for langt for ett skip. Legg ruta innom en by på veien.',
            5
        );
    }
    /** Hvor tett tåka er, fra 1 til 0. Når alle byene er funnet, letter resten av den også. */
    private get taaketetthet() {
        if (this.spill.byer.length < Object.keys(this.spill.alleByer).length) return 1;
        const sist = Math.max(-9, ...this.funnetTid.values());
        return Math.max(0, Math.min(1, 1 - (this.ur - sist - LETTER) / 4));
    }
    private get taakenokkel() {
        const tett = this.taaketetthet;
        const letter =
            (tett > 0 && tett < 1) ||
            [...this.funnetTid.values()].some((t) => this.ur - t < LETTER + 0.1);
        const { byer, rykter, s } = this.spill;
        return `${byer.length}|${rykter.length}|${s.ruter.length}|${letter ? this.ur : 0}|${tett > 0}`;
    }
    protected override bunntekst() {
        const { snoe, nokkel } = super.bunntekst();
        return { snoe, taake: this.taaketetthet, nokkel: `${nokkel}|${this.taakenokkel}` };
    }
    /** Maler tåka på nytt hvis noe er endret. */
    private friskTaake() {
        const k = this.taakenokkel;
        if (this.taakeK === k) return;
        this.taakeK = k;
        this.malTaake();
    }
    protected override foerBestilling(m: Kartmaler) {
        if (!this.taaketetthet || this.sendtTaake === this.taakenokkel) return;
        this.friskTaake();
        this.sendtTaake = this.taakeK;
        const [x, y, x1, y1] = FELT;
        const { width, height } = this.taake!;
        const l = new OffscreenCanvas(width, height);
        l.getContext('2d')!.drawImage(this.taake!, 0, 0);
        const felt = { x, y, b: x1 - x, h: y1 - y };
        m.send({ slag: 'taake', bilde: l.transferToImageBitmap(), felt });
    }
    private sendtTaake = '';
    protected override tegnBunn() {
        super.tegnBunn();
        const tett = this.taaketetthet;
        if (this.flekk >= 1 || !tett) return;
        this.friskTaake();
        const c = this.c;
        c.save();
        c.globalAlpha *= tett;
        c.imageSmoothingQuality = 'medium';
        const [x0, y0, x1, y1] = FELT;
        c.drawImage(this.taake!, x0, y0, x1 - x0, y1 - y0);
        c.restore();
    }

    // --- Speiderne ------------------------------------------------------------------------

    private spoerst() {
        return Math.min(1.5, Math.max(0.78, this.krymp) * (this.zoomNaa < 1 ? 1.12 : 0.92));
    }
    protected override kartVed(p: Punkt, peker = false): (() => void) | null {
        this.hoverRykte = null;
        if (this.flekk > 0.3) return null;
        const maks = Math.max(26 * this.perPiksel, 40 * this.spoerst());
        const id = this.spill.rykter.find((x) => {
            const b = this.spill.kart.by(x);
            return Math.hypot(b.x - p.x, b.y - 6 - p.y) < maks;
        });
        if (id) {
            if (peker) this.hoverRykte = id;
            return () => this.visSpeid(id);
        }
        return super.kartVed(p, peker);
    }
    protected override forlot() {
        super.forlot();
        this.hoverRykte = null;
    }
    protected override trykk(p: Punkt) {
        this.speidkort = null;
        super.trykk(p);
    }
    protected override slipp(p: Punkt) {
        const d = this.drag;
        // Drar eleven en vei mot et spørsmålstegn, er det skipet som skal lete
        if (d?.dratt && !this.innMaal) {
            const id = this.spill.rykter.find((x) => {
                const b = this.spill.kart.by(x);
                return Math.hypot(b.x - p.x, b.y - p.y) < 70 * this.spoerst();
            });
            if (id) {
                this.drag = null;
                return this.visSpeid(id);
            }
        }
        super.slipp(p);
    }
    private visSpeid(id: string) {
        this.gaaAv();
        this.vei = null;
        this.ruteId = null;
        this.funn = null;
        this.speidkort = id;
        this.loft(this.spill.kart.by(id));
        this.lyd.spill('papir', 0.8);
        this.hudTid = 0;
    }
    speid() {
        const id = this.speidkort;
        if (!id) return;
        if (!this.spill.speid(id)) return this.nei();
        this.speidkort = null;
        this.hudTid = 0;
    }
    /** Alt som ligger oppå tåka: spørsmålstegnene, skipene som leter, og merket for hendelsen. */
    protected override tegnMer() {
        const { c, spill: g } = this;
        const alfa = c.globalAlpha;
        for (const x of g.v.speidere) {
            const slag = g.speidvei(x.fra, x.by)!;
            const land = slag === 'land';
            const v = g.vei(slag, x.fra, x.by);
            const u = Math.max(0, Math.min(1, 1 - (x.ferdig - g.s.tid) / x.tar));
            const d = v.lengde * u;
            const p = this.skipPunkt(v, d, 0);
            // Sporet det har gått
            c.beginPath();
            for (let i = 0; i < d; i += 12) {
                const q = this.skipPunkt(v, i, 0);
                if (i) c.lineTo(q.x, q.y);
                else c.moveTo(q.x, q.y);
            }
            c.setLineDash([2, 11]);
            c.strokeStyle = '#5a2c12';
            c.lineWidth = 4 * this.krymp;
            c.stroke();
            c.setLineDash([]);
            c.save();
            c.translate(p.x, p.y);
            const st = this.farkostst * 1.25;
            c.scale(st, st);
            const snu = g.kart.by(x.by).x < g.kart.by(x.fra).x ? -1 : 1;
            if (land) this.vogn(snu, d, this.skala * st);
            else {
                c.rotate(this.rolig ? 0 : Math.sin(this.ur * 2) * 0.06);
                c.scale(snu, 1);
                tegnSkip(c, '#e0a41f', 'kogge', this.skala * st);
            }
            c.restore();
        }
        for (const id of g.rykter) {
            const b = g.kart.by(id);
            const ute = g.speider(id);
            const hover = this.hoverRykte === id || this.speidkort === id;
            const st = this.spoerst() * (hover ? 1.14 : 1);
            const gynge = this.rolig || ute ? 0 : Math.sin(this.ur * 1.6 + b.x) * 3;
            c.save();
            c.translate(b.x, b.y - 6 + gynge);
            c.scale(st, st);
            c.beginPath();
            c.arc(0, 0, 25, 0, 7);
            c.fillStyle = hover ? '#ffe08a' : '#fff3d6';
            c.fill();
            c.lineWidth = 3.4;
            c.strokeStyle = '#4a2c12';
            c.stroke();
            if (ute) {
                // Ringen fylles mens skipet er på vei
                const u = Math.max(0, Math.min(1, 1 - (ute.ferdig - g.s.tid) / ute.tar));
                c.beginPath();
                c.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2);
                c.lineWidth = 6;
                c.strokeStyle = '#e0a41f';
                c.stroke();
            }
            this.tekst('?', 0, 2, 34, '#7a3412', 800, '#fff3d6');
            c.restore();
        }
        this.sykebyer();
        this.hendelsesmerke();
        c.globalAlpha = alfa;
    }
    /** Mørk dis over byene som har pest, og et svart flagg. */
    private sykebyer() {
        const { c, spill: g } = this;
        for (const id of Object.keys(g.v.pest!.syk)) {
            if (this.by === id && this.innMaal) continue;
            const b = g.kart.by(id);
            const st = Math.max(0.7, this.krymp);
            c.save();
            c.translate(b.x, b.y);
            c.scale(st, st);
            const pust = this.rolig ? 0 : Math.sin(this.ur * 0.8 + b.x) * 4;
            const dis = c.createRadialGradient(0, -8, 8, 0, -8, 62 + pust);
            dis.addColorStop(0, 'rgba(38,24,48,.55)');
            dis.addColorStop(0.55, 'rgba(38,24,48,.3)');
            dis.addColorStop(1, 'rgba(38,24,48,0)');
            c.fillStyle = dis;
            c.fillRect(-70, -78, 140, 140);
            const vei = this.rolig ? 0 : Math.sin(this.ur * 2.2 + b.y);
            c.beginPath();
            c.moveTo(-24, -14);
            c.lineTo(-24, -52);
            c.strokeStyle = '#2a1a12';
            c.lineWidth = 3;
            c.lineCap = 'round';
            c.stroke();
            c.beginPath();
            c.moveTo(-24, -52);
            c.quadraticCurveTo(-13, -56 + vei * 2, -2, -50 + vei * 2);
            c.lineTo(-2, -35 + vei * 2);
            c.quadraticCurveTo(-13, -41 + vei * 2, -24, -37);
            c.closePath();
            c.fillStyle = '#241726';
            c.fill();
            c.strokeStyle = '#fff3d6';
            c.lineWidth = 1.6;
            c.stroke();
            c.restore();
        }
    }
    /** Et skilt over stedet der hendelsen virker. */
    private hendelsesmerke() {
        const h = this.spill.hendelsen;
        if (!h) return;
        const w = h.farvann && this.spill.farvannene.find((x) => x.id === h.farvann);
        const p = h.by ? this.spill.kart.by(h.by) : w;
        if (!p || (h.by && this.by === h.by)) return;
        const c = this.c;
        const st = Math.max(0.7, this.krymp) * (h.by ? 0.8 : 0.9);
        c.save();
        c.translate(p.x + (h.by ? 34 * st : 0), p.y - (h.by ? 62 : 70) * st);
        c.scale(st, st);
        c.translate(0, this.rolig ? 0 : -Math.abs(Math.sin(this.ur * 2.2)) * 5);
        tegnLapp(c, 34, hendelse(h.id).slag === 'ond', true, this.skala * st);
        this.tekst('!', 0, 1, 27, hendelse(h.id).slag === 'ond' ? '#a01414' : '#17653a', 800);
        c.restore();
    }

    // --- Handelsårene ----------------------------------------------------------------------

    /** Hvor mye av skipene som vises. Lengst ute er det bare årer. */
    private get naert() {
        return Math.max(0, Math.min(1, (this.zoomNaa - AARER[0]) / (AARER[1] - AARER[0])));
    }
    protected override synlige(r: Rute): Farkost[] {
        if (!this.naert) return [];
        const pekt = r.id === this.ruteId || r.id === this.hoverRute;
        const by = this.hoverBy && (r.a === this.hoverBy || r.b === this.hoverBy);
        const maks = pekt || by ? 6 : this.spill.s.ruter.length > 14 ? 1 : 2;
        if (r.farkoster.length <= maks) return r.farkoster;
        // De som er underveis, og alltid de samme, så ingen blir borte midt på havet
        const ute = r.farkoster.slice(0, maks);
        const med = this.tur && r.farkoster.find((f) => f.id === this.tur!.id);
        return med && !ute.includes(med) ? [...ute, med] : ute;
    }
    protected override farkostene(alfa: number) {
        const u = this.naert;
        if (u < 1) this.aarene(alfa * (1 - u));
        if (u > 0) {
            this.rivalskip(alfa * u);
            super.farkostene(alfa * u);
        }
    }
    /** Skipene til de andre handelshusene, med seil i deres farge. De er mindre og svakere enn elevens egne. */
    private rivalskip(alfa: number) {
        const { c, spill: g } = this;
        const st = this.farkostst * 0.82;
        for (const r of g.v.rivaler!.hus) {
            const { farge } = huset(r.id);
            for (const s of r.skip) {
                const v = g.vei('sjo', s.a, s.b);
                const ut = s.d <= v.lengde;
                const d = ut ? s.d : v.lengde * 2 - s.d;
                const p = this.skipPunkt(v, d, 13);
                if (!this.paaSkjermen(p)) continue;
                const [fra, til] = ut ? [s.a, s.b] : [s.b, s.a];
                const snu = g.kart.by(til).x < g.kart.by(fra).x ? -1 : 1;
                c.save();
                c.globalAlpha =
                    alfa * 0.85 * Math.min(1, Math.max(0, Math.min(d, v.lengde - d) / 16));
                c.translate(p.x, p.y);
                c.scale(st * snu, st);
                if (!this.rolig) c.rotate(Math.sin(d / 16) * 0.05);
                tegnSkip(c, farge, 'kogge', this.skala * st);
                c.restore();
            }
        }
    }
    private aarene(alfa: number) {
        const { c } = this;
        const naa = this.rolig ? 0 : this.ur;
        c.save();
        c.lineCap = 'round';
        const k = this.krymp;
        for (const r of this.spill.s.ruter) {
            const sti = this.stier.get(`${r.id}`);
            if (!sti) continue;
            const flom = Math.min(1, ((r.fylt ?? 0) * r.farkoster.length) / 4);
            c.globalAlpha = alfa * this.demp(r);
            c.strokeStyle = r.slag === 'land' ? '#7a4c1c' : '#7a1d10';
            c.lineWidth = (4 + flom * 9) * k;
            c.stroke(sti);
            // Lyset som går langs åra, viser hvor mye som fraktes
            c.setLineDash([(5 + flom * 9) * k, (26 - flom * 10) * k]);
            c.lineDashOffset = -naa * (r.slag === 'land' ? 15 : 26);
            c.strokeStyle = '#ffe9a8';
            c.lineWidth = (2 + flom * 5) * k;
            c.stroke(sti);
            c.setLineDash([]);
        }
        c.restore();
    }

    // --- Rådene ----------------------------------------------------------------------------

    protected override get raad() {
        if (!this.spill.fri) return super.raad;
        if (this.ur >= this.raadetTid) {
            // Å finne det beste rådet tar tid i en stor verden, så det regnes ut litt i hvert bilde
            const g = this.spill;
            this.raadbiter ??= tiltakIBiter(g);
            const fra = performance.now();
            while (performance.now() - fra < 2) {
                const b = this.raadbiter.next();
                if (!b.done) continue;
                this.raadet = raad(g, b.value);
                this.raadetTid = this.ur + 2.5;
                this.raadbiter = null;
                break;
            }
        }
        const { tekst, ved } = this.raadet;
        return { tekst, by: ved?.[0], til: ved?.[1] };
    }
    protected override peketil() {
        const p = super.peketil();
        if (!p || !this.spill.fri) return p;
        // Når eleven har lært hvordan det gjøres, holder det med ord
        const slag = p.til ? 'vei' : this.spill.s.byer[p.by] ? 'by' : 'speid';
        if ((this.pekt.get(slag) ?? 0) > 2 || this.speidkort) return null;
        return p;
    }
    protected override tips() {
        // Først når eleven har fått satt i gang noe selv
        if (this.spill.ambisjonNaa && this.ur > 60) super.tips();
    }
    protected override pekPaaKart() {
        // Etter starten bestemmer eleven hvor kameraet er. Rådet peker, men flytter ikke kartet
        if (this.spill.fri) this.vistRaad = this.peketil()?.tekst ?? this.vistRaad;
        super.pekPaaKart();
    }
    /** Eleven har gjort det hånda viste. */
    private laert(slag: string) {
        this.pekt.set(slag, (this.pekt.get(slag) ?? 0) + 1);
    }

    // --- Det som skjer ---------------------------------------------------------------------

    protected override steg(dt: number) {
        // Tida står mens eleven leser
        if (this.svarkort || this.visHus) return;
        super.steg(dt);
    }
    protected override voksTekst(by: string, nivaa: number, tomt: boolean) {
        const plan = STORBYER[by];
        if (!plan) return super.voksTekst(by, nivaa, tomt);
        const n = plan.aapner[nivaa] - plan.aapner[nivaa - 1];
        return `${this.spill.kart.by(by).navn} vokser! Nå kan du bygge ${plan.nytt[nivaa - 1]}. Du fikk ${n} nye tomter.`;
    }
    protected override nyByTekst(by: string) {
        const g = this.spill;
        if (!g.fri) return super.nyByTekst(by);
        const [a, b] = [...g.bydata(by).marked].sort((x, y) => y.pris - x.pris);
        const lager = g
            .bydata(by)
            .bygg.map(([x]) => BYGG[x].ut)
            .find((v) => v && !g.kanLages(v));
        const navn = g.kart.by(by).navn;
        return lager
            ? `Du fant ${navn}! Der kan du lage ${VARENAVN[lager]}. Dra en vei dit.`
            : `Du fant ${navn}! Der vil folk ha ${VARENAVN[a.vare]}${b ? ` og ${VARENAVN[b.vare]}` : ''}. Dra en vei dit.`;
    }
    protected override hendelser() {
        const g = this.spill;
        const tatt = new Set<unknown>();
        for (const h of g.hendelser) {
            const b = h.by ? g.kart.by(h.by) : null;
            const side = b ? this.side(b) : 0;
            switch (h.type) {
                case 'ny-by':
                    if (!g.fri) break;
                    this.funnetTid.set(h.by!, this.ur + (this.innMaal ? 1.6 : 0));
                    if (this.speidkort === h.by) this.speidkort = null;
                    this.nyeSteder();
                    this.lyd.spill('fan_kapittel', 0.7);
                    this.lagre(g.s);
                    break;
                case 'koblet':
                    this.nyeSteder();
                    if (g.fri) this.laert('vei');
                    break;
                case 'bygd':
                    if (g.fri) this.laert('by');
                    break;
                case 'speider':
                    this.laert('speid');
                    this.banner = null;
                    this.lyd.spill(g.innland(h.tekst!) ? 'vogn' : 'skip', 0.9, side);
                    this.si('De er på vei! Følg med på ringen rundt spørsmålstegnet.', 5);
                    break;
                case 'grad':
                    this.si(`Folk snakker om deg. Nå kaller de deg ${h.tekst!.toLowerCase()}!`, 7);
                    this.lyd.spill('fan_vekst', 0.8);
                    break;
                case 'verk':
                    this.verkvalg = null;
                    this.lyd.spill('bygg', 1, side);
                    this.si(
                        `Arbeiderne er i gang med ${iSetning(verkdef(h.by!, h.tekst as Verkslag).navn)}. Med ved på lageret går det dobbelt så fort.`,
                        7
                    );
                    break;
                case 'verk-ferdig': {
                    const verk = verkdef(h.by!, h.tekst as Verkslag);
                    const trinn = verk.trinn[h.tall! - 1];
                    const [x, y] = STORBYER[h.by!].verk[h.tekst as Verkslag]!;
                    this.fxBy.festet({ x, y: y - 40 }, '#ffc928');
                    if (!this.innMaal) this.fx.festet(b!, '#ffc928');
                    this.si(`${trinn.navn} i ${b!.navn} er ferdig! ${trinn.gir}.`, 8);
                    this.lyd.spill('fan_vekst');
                    this.lagre(g.s);
                    break;
                }
                case 'portpenger':
                    if (this.innMaal && this.by === h.by) {
                        const [x, y] = this.plan(h.by!).merke;
                        this.fxBy.mynter({ x, y: y - 20 }, 2);
                    }
                    break;
                case 'brant':
                    this.lyd.spill('riv', 1, side);
                    break;
                case 'forsent':
                    this.si(
                        `${b!.navn} fikk ikke varene i tide. Folk stoler litt mindre på deg.`,
                        6
                    );
                    this.lyd.spill('fan_trist', 0.7);
                    break;
                case 'ambisjon':
                    this.naadd = null;
                    this.lyd.spill('fan_klar', 0.9);
                    this.si(`Lykke til! Målet ditt står øverst til høyre.`, 5);
                    this.lagre(g.s);
                    break;
                case 'naadd': {
                    const a = ambisjon(h.tekst!);
                    const trinn = g.v.evner[a.id] - 1;
                    this.naadd = {
                        ...this.kortet(a.id, trinn),
                        lonn: h.tall!,
                        evnenaa: a.evnetekst,
                    };
                    this.velgFra = this.ur + (this.rolig ? 0.3 : 2);
                    this.lyd.spill('fan_kapittel');
                    this.lyd.spill('pung', 0.8);
                    for (const x of g.byer) this.fx.festet(g.kart.by(x.id), '#ffc928');
                    this.paaNaadd(a.id, a.tittel, trinn + 1);
                    this.lagre(g.s);
                    break;
                }
                case 'oppdrag':
                    if (g.fri) this.velgFra = this.ur + 2.4;
                    break;
                case 'hendelse': {
                    this.avbrytAlt();
                    const slag = hendelse(h.tekst!).slag;
                    this.lyd.spill(slag === 'ond' ? 'fan_fare' : 'fan_brev');
                    this.lagre(g.s);
                    break;
                }
                case 'over':
                    if (hendelse(h.tekst!).slag !== 'god')
                        this.si(`${hendelse(h.tekst!).merke}: Nå er det over.`, 5);
                    break;
                case 'rival-hus':
                    if (h.tekst && g.v.hendelse?.hus !== h.tekst)
                        this.si(`${huset(h.tekst).navn} har åpnet et hus i ${b!.navn}.`, 5);
                    break;
                case 'rival-ute':
                    this.si(`${huset(h.tekst!).navn} har gitt opp og reist hjem.`, 6);
                    break;
                case 'krig-vunnet':
                    this.si(
                        `${huset(h.tekst!).navn} klarte ikke de lave prisene. ${b!.navn} er din!`,
                        7
                    );
                    this.lyd.spill('fan_oppdrag');
                    this.fx.festet(b!, '#ffc928');
                    this.lagre(g.s);
                    break;
                case 'krig-tapt':
                    this.si(`${huset(h.tekst!).navn} holdt ut i ${b!.navn}. De blir værende.`, 7);
                    this.lyd.spill('fan_trist');
                    break;
                case 'kjopt-ut':
                    this.si(`Du kjøpte huset i ${b!.navn}. Nå er tomta ledig.`, 5);
                    this.lyd.spill('fan_koblet');
                    this.lagre(g.s);
                    break;
                case 'priskrig':
                    this.si('Nå selger dere begge så billig dere kan. Hvem gir opp først?', 6);
                    this.lyd.spill('fan_fare');
                    break;
                case 'avtale':
                    this.si(`I tre år selger de ingenting i ${b!.navn}.`, 5);
                    this.lyd.spill('papir');
                    break;
                case 'gave':
                    this.si(`${huset(h.tekst!).leder} takker for gaven.`, 4);
                    this.lyd.spill('papir');
                    break;
                case 'ansatt':
                    this.si(`${region(h.tekst!).hvem} er i gang.`, 4);
                    this.lyd.spill('fan_koblet');
                    this.lagre(g.s);
                    break;
                case 'syk':
                    if (g.v.pest!.hatt.length > 1)
                        this.si(`Pesten har nådd ${b!.navn}. Folk holder seg inne.`, 5);
                    this.lyd.spill('fan_trist', 0.6, side);
                    this.lagre(g.s);
                    break;
                case 'frisk':
                    this.si(`${b!.navn} er kvitt pesten. Men mange hus står tomme.`, 5);
                    break;
                case 'pest-over':
                    this.si('Pesten er over. Folk åpner dørene og går ut i sola igjen.', 7);
                    this.lyd.spill('fan_kapittel', 0.7);
                    this.lagre(g.s);
                    break;
                case 'fodt':
                    this.si(
                        `Et barn er født i handelshuset! ${h.tekst} skriker så hele kaia hører det.`,
                        6
                    );
                    this.lyd.spill('fan_brev');
                    break;
                case 'uten-lonn':
                    this.si(
                        `Det var ikke nok penger til lønn. ${region(h.tekst!).hvem} tar fri.`,
                        7
                    );
                    this.lyd.spill('fan_trist');
                    break;
                case 'faktor': {
                    if (!b || this.innMaal) break;
                    const [hvem, slag] = h.tekst!.split('|');
                    const hva =
                        slag === 'skip' ? 'ny farkost' : slag === 'voks' ? 'byen vokser' : 'bygger';
                    this.flyt(b.x, b.y - 40, `${region(hvem).hvem}: ${hva}`, '#17653a');
                    break;
                }
                case 'sundtoll': {
                    const p = this.skipSted(h.skip!);
                    if (p && !this.innMaal) this.flyt(p.x, p.y - 34, `Toll ${h.tall}`, '#a01414');
                    break;
                }
                // Reisen sier dette på en annen måte, for der er det bare sjørøvere ett sted
                case 'sjorovere':
                    this.lagre(g.s);
                    tatt.add(h);
                    break;
                case 'frisjo':
                case 'fritt':
                    if (h.type === 'frisjo') {
                        this.si('Sjørøverne er jaget bort. Havet er fritt igjen!', 7);
                        this.lyd.spill('fan_oppdrag');
                    }
                    tatt.add(h);
                    break;
            }
        }
        if (tatt.size) g.hendelser = g.hendelser.filter((h) => !tatt.has(h));
        super.hendelser();
    }
    private avbrytAlt() {
        this.vei = null;
        this.ruteId = this.tomt = null;
        this.funn = this.drag = null;
        this.speidkort = null;
        this.prisvare = null;
    }
    override avbryt() {
        if (this.visHus) return this.hus(false);
        if (this.svarkort) return this.lukkSvarkort();
        if (this.prisvare || this.speidkort) {
            this.prisvare = this.speidkort = null;
            this.hudTid = 0;
            return;
        }
        super.avbryt();
    }

    // --- Kortene ---------------------------------------------------------------------------

    velgAmbisjon(id: string) {
        if (this.spill.velgAmbisjon(id)) this.hudTid = 0;
    }
    byttAmbisjon() {
        this.spill.byttAmbisjon();
        this.byttet = true;
        this.naadd = null;
        this.velgFra = 0;
        this.visHus = false;
        this.lyd.spill('papir');
        this.hudTid = 0;
    }
    svarHendelse(nr: number) {
        const h = this.spill.kort;
        const tekst = this.spill.svar(nr);
        if (!h || tekst === null) return this.nei();
        const d = hendelse(h.id);
        this.svarkort = {
            tittel: sagt(d.tittel, h),
            bilde: sagt(d.bilde, h),
            tekst,
            fakta: d.fakta,
        };
        this.lyd.spill('papir');
        this.lagre(this.spill.s);
        this.hudTid = 0;
    }
    lukkSvarkort() {
        this.svarkort = null;
        this.lyd.spill('lukk');
        this.hudTid = 0;
    }
    /** Siden om handelshuset. Tida står mens den er åpen. */
    hus(vis: boolean) {
        this.visHus = vis;
        this.lyd.spill('papir');
        this.hudTid = 0;
    }
    /** Huset til et annet handelshus på tomta eleven har trykket på. */
    private get rivalhuset() {
        return this.by && this.tomt !== null ? husPaa(this.spill, this.by, this.tomt) : null;
    }
    rivalvalg(hva: 'kjop' | 'krig' | 'avtale') {
        const x = this.rivalhuset;
        if (!x) return;
        const { by, plass } = x.h;
        const gikk = (hva === 'kjop' ? kjopUt : hva === 'krig' ? startKrig : avtale)(
            this.spill,
            by,
            plass
        );
        if (!gikk) return this.nei();
        if (hva === 'kjop') this.tomt = null;
        this.hudTid = 0;
    }
    /** Lederen gir nøklene videre. Kortet med arvingene kommer med en gang. */
    giSeg() {
        if (!giSeg(this.spill)) return this.nei();
        this.hus(false);
    }
    gave(id: string) {
        if (!gave(this.spill, id)) return this.nei();
        this.hudTid = 0;
    }
    ansett(id: string) {
        if (!ansett(this.spill, id)) return this.nei();
        this.hudTid = 0;
    }
    ordre(id: string, o: Ordre) {
        giOrdre(this.spill, id, o);
        this.lyd.spill('velg', 0.8);
        this.hudTid = 0;
    }
    visPris(vare: SildVare | null) {
        this.prisvare = this.prisvare === vare ? null : vare;
        this.lyd.spill('velg', 0.7);
        this.hudTid = 0;
    }
    sperr(vare: SildVare) {
        if (this.by) this.spill.sperr(this.by, vare);
        this.lyd.spill('velg', 0.8);
        this.hudTid = 0;
    }
    override gaaUt(zoom = 1) {
        this.prisvare = null;
        super.gaaUt(zoom);
    }
    override gaaInn(id: string) {
        this.speidkort = null;
        super.gaaInn(id);
        if (erSyk(this.spill, id)) this.si('Pesten er i byen. Folk holder seg inne.', 5);
    }

    // --- Det skjermen viser ----------------------------------------------------------------

    private kortet(id: string, trinn: number): Ambisjonskort {
        const a = ambisjon(id);
        return {
            id,
            tittel: a.tittel,
            bilde: a.bilde,
            tekst: a.tekst(a.maal[trinn]),
            evne: a.evnetekst,
            trinn,
            lonn: this.spill.ambisjonslonn(trinn),
        };
    }
    private pil(by: string, vare: SildVare) {
        const n = this.spill.prisnivaa(by, vare);
        return n > 1.3 ? 1 : n < 0.85 ? -1 : 0;
    }
    protected override handel(by: string, vare: SildVare) {
        if (!this.spill.bydata(by).marked.some((m) => m.vare === vare)) return {};
        return { pil: this.pil(by, vare), sperret: this.spill.erSperret(by, vare) };
    }
    protected override verdenHud(): VerdenHud {
        const g = this.spill;
        const n = g.ambisjonNaa;
        const { kort, hendelsen: h } = g;
        const sted = (x: { by?: string; farvann?: string }) =>
            x.by
                ? g.kart.by(x.by).navn
                : (g.farvannene.find((w) => w.id === x.farvann)?.navn ?? '');
        const neste = VTALL.grader[g.grad + 1];
        const id = this.speidkort;
        return {
            ambisjon: n && { ...this.kortet(n.a.id, n.trinn), naa: n.naa, maal: n.maal },
            velg:
                g.velger && this.ur >= this.velgFra
                    ? {
                          tilbud: g.v.tilbud.map((x) => this.kortet(x, g.v.evner[x] ?? 0)),
                          naadd: this.naadd,
                          forste: !g.evnetall && !this.byttet,
                      }
                    : null,
            kort: kort && {
                id: kort.id,
                tittel: sagt(hendelse(kort.id).tittel, kort),
                bilde: sagt(hendelse(kort.id).bilde, kort),
                slag: hendelse(kort.id).slag,
                tekst: hendelse(kort.id).tekst(g, kort),
                valg: hendelse(kort.id).valg.map((x) => {
                    const pris = g.valgpris(x.koster);
                    return {
                        knapp: sagt(x.knapp, kort),
                        hjelp: typeof x.hjelp === 'string' ? x.hjelp : x.hjelp(g, kort),
                        pris,
                        ansikt: x.ansikt?.(g, kort),
                        kan: g.s.mark >= pris && (!x.kan || x.kan(g, kort)),
                    };
                }),
            },
            svar: this.svarkort,
            hendelse: h && {
                merke: hendelse(h.id).merke,
                slag: hendelse(h.id).slag,
                igjen: Math.max(0, Math.min(1, (h.til - g.s.tid) / (h.til - h.fra))),
                sted:
                    h.id === 'pesten' && Object.keys(g.v.pest!.syk).length > 1
                        ? `${Object.keys(g.v.pest!.syk).length} byer`
                        : sted(h),
            },
            speid: id ? this.speidhud(id) : null,
            verk: this.verkhud(),
            ...this.rivalhud(),
            slekt: this.slektshud(),
            byer: [g.byer.length, Object.keys(VERDENSBYER).length],
            omdomme: Math.round(g.v.omdomme),
            grad: VTALL.grader[g.grad][1],
            neste: neste ? [neste[1], neste[0]] : null,
            evner: AMBISJONER.filter((a) => g.v.evner[a.id]).map((a) => ({
                tittel: a.tittel,
                bilde: a.bilde,
                trinn: g.v.evner[a.id],
                tekst: a.evnetekst,
            })),
            evnetall: [g.evnetall, g.evnetallMaks],
            logg: g.v.logg,
            hus: this.visHus,
            pris: this.prishud(),
        };
    }
    private slektning = (p: Person) => ({
        navn: p.navn,
        ansikt: ansiktet(this.spill, p),
        alder: alder(this.spill, p),
        lynne: p.lynne ? trekk(p.lynne).navn : null,
        evne: p.lynne ? trekk(p.lynne).evne : null,
    });
    private slektshud(): VerdenHud['slekt'] {
        const g = this.spill;
        const s = g.v.slekt!;
        return {
            navn: s.etternavn,
            leder: this.slektning(s.leder),
            fra: VERDENSAAR + s.fra,
            aar: g.aar - s.fra,
            make: s.make && this.slektning(s.make),
            barn: this.visHus ? s.barn.map(this.slektning) : [],
            tidligere: s.tidligere.map((p) => ({
                navn: p.navn,
                ansikt: `s-${p.fro}-${p.k ? 'k' : 'm'}-g`,
                fra: VERDENSAAR + p.fra,
                til: VERDENSAAR + p.til,
                byer: p.byer,
                bygg: p.bygg,
            })),
            kanGi: kanGiSeg(g),
        };
    }
    private rivalhud(): Pick<VerdenHud, 'rival' | 'rivaler' | 'regioner' | 'ledig'> {
        const g = this.spill;
        const x = this.rivalhuset;
        const igjen = (til: number | undefined, tar: number) =>
            til ? Math.max(0, Math.min(1, (til - g.s.tid) / tar)) : null;
        const hvem = (r: { id: string; forhold: number }) => {
            const { id, navn, leder, farge, lynne } = huset(r.id);
            return {
                id,
                navn,
                leder,
                farge,
                lynne,
                forhold: forholdet(r.forhold),
                smil: smil(r.forhold),
            };
        };
        return {
            rival: x && {
                ...hvem(x.r),
                ...this.byTilSkjerm(...this.plan(x.h.by).tomter[x.h.plass]),
                by: g.kart.by(x.h.by).navn,
                vare: x.h.vare,
                krig: igjen(x.h.krig, RTALL.krig),
                ro: igjen(x.h.ro, RTALL.avtale),
                kjop: kjoperpris(g, x.r, x.h),
                krigpris: krigspris(g, x.h),
                avtale: avtalepris(g, x.r),
                vil: vilAvtale(x.r),
            },
            rivaler: !this.visHus
                ? []
                : g.v.rivaler!.hus.map((r) => ({
                      ...hvem(r),
                      varme: (Math.max(-100, r.forhold) + 100) / 160,
                      hus: r.hus.map((h) => ({ by: g.kart.by(h.by).navn, vare: h.vare })),
                      gave: r.forhold >= 60 ? null : gavepris(g),
                  })),
            regioner: !this.visHus
                ? []
                : REGIONER.filter((r) => r.byer.some((b) => b in g.s.byer)).map(
                      ({ byer: _, ...r }) => {
                          const f = faktor(g, r.id);
                          return {
                              ...r,
                              med: [Math.min(FRA, med(g, r.id)), FRA],
                              kan: kanAnsette(g, r.id),
                              pris: ansettpris(g),
                              lonn: aarslonn(g),
                              ordre: f?.ordre ?? null,
                              gjort: f?.gjort ?? 0,
                              brukt: Math.round(f?.brukt ?? 0),
                          };
                      }
                  ),
            ledig: REGIONER.find((r) => kanAnsette(g, r.id))?.hvem ?? null,
        };
    }
    private speidhud(id: string): VerdenHud['speid'] {
        const g = this.spill;
        const ute = g.speider(id);
        const fra = ute?.fra ?? g.speidFra(id);
        if (!fra) return null;
        const land = g.speidvei(fra, id) === 'land';
        return {
            by: id,
            ...this.tilSkjerm(g.kart.by(id)),
            rykte: VERDENSBYER[id].rykte,
            fra: g.kart.by(fra).navn,
            land,
            pris: g.speidpris(),
            tar: Math.ceil(g.speidtid(id, fra) / this.tempo),
            igjen: ute ? Math.max(0, Math.ceil((ute.ferdig - g.s.tid) / this.tempo)) : null,
        };
    }
    private selger(by: string, vare: SildVare) {
        const r = selgerHer(this.spill, by, vare);
        return r && { navn: huset(r.id).navn, farge: huset(r.id).farge };
    }
    private prishud(): VerdenHud['pris'] {
        const vare = this.prisvare;
        if (!vare) return null;
        const g = this.spill;
        return {
            vare,
            byer: g.byer
                .filter((b) => g.bydata(b.id).marked.some((m) => m.vare === vare))
                .map((b) => ({
                    navn: g.kart.by(b.id).navn,
                    pris: this.kjopspris(b.id, vare)!,
                    pil: this.pil(b.id, vare),
                    rival: this.selger(b.id, vare),
                }))
                .sort((a, b) => b.pris - a.pris),
        };
    }
    protected override roverHud(): SildHud['rovere'] {
        const h = super.roverHud();
        // Bare farvannene der det faktisk ligger sjørøvere
        return h && { ...h, farvann: h.farvann.filter((w) => w.skip > 0) };
    }
    protected override soner(): SildHud['soner'] {
        const g = this.spill;
        if (!g.fri) return super.soner();
        const ut: SildHud['soner'] = [];
        for (const [slag, farge] of [
            ['fiske', '#3b82b8'],
            ['korngard', '#e0a41f'],
        ] as const)
            if (g.byer.some((b) => g.antall(b.id, slag) > 0)) {
                const [fra, til] = BYGG[slag].sesong!;
                ut.push({ fra, til, farge });
            }
        const v = g.vinteren;
        if (v)
            ut.push(
                { fra: 0, til: v[1], farge: '#cfe3ea' },
                { fra: v[0], til: 1, farge: '#cfe3ea' }
            );
        return ut;
    }
    protected override stemning(): [Stykke[], number] {
        const g = this.spill;
        if (this.ur < this.velgFra && this.naadd) return [['fest'], 1];
        if (!g.fri || this.innMaal) return super.stemning();
        const styrke = Math.min(1, 0.2 + g.s.ruter.length / 24 + g.byer.length / 40);
        const skip = Object.values(g.s.rovere.skip).reduce((a, n) => a + n, 0);
        if (skip) return [['rovere'], Math.min(1, 0.3 + skip * 0.12)];
        if (g.storm) return [['storm'], 0.35 + styrke * 0.5];
        if (this.vinter > 0.5) return [['vinter'], styrke * 0.8];
        // Musikken følger hvor på kartet eleven er
        const x = this.fraSkjerm(0.5, 0.5).x;
        if (this.zoom < 0.8) return [['reisen', 'havet', 'ost'], styrke];
        if (x > 1750) return [['ost', 'havet', 'reisen'], styrke];
        if (x < 900) return [['havet', 'reisen', 'hverdag'], styrke];
        return [['reisen', 'hverdag', 'havet'], styrke];
    }
}
