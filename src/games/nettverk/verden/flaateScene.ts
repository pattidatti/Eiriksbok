// Flåtene på kartet, og veien inn i et sjøslag. Reglene står i sjokrig.ts. Her drar eleven flåten dit den skal være,
// og stedet er ordren. Møtes to fiender, stopper tida, og eleven velger om hun eller han vil lede slaget selv.
import { tegnSkip } from '../hansaTegn';
import { erSmal } from '../klasser';
import type { Punkt } from '../lerret';
import type { Stykke } from '../lydbok';
import type { ByggSt, BySt, Rute, SildVare } from '../sild';
import { VARENAVN } from '../sild';
import { VERDENSFARVANN } from './data';
import type { SjoHud } from './hud';
import { malOrdre, type Sjofolk, SJOFARGE, tegnFlaateflagg, tegnKrigsskip } from './kampTegn';
import { Slagbilde } from './slagbilde';
import {
    aarslonn,
    beOmFred,
    bestillSkip,
    del,
    egne,
    etterSlaget,
    flaate,
    framme,
    hjelpen,
    iHavn,
    kaperpris,
    kjopKaperbrev,
    kjopSkip,
    kjopspris,
    KNEP,
    KONGENS,
    kongens,
    kongenVil,
    led,
    maalVed,
    motstander,
    naermesteHavn,
    plassTil,
    punkt,
    roverflaate,
    seil,
    type Slagsvar,
    snu,
    STAL,
    stengt,
    sti,
    styr,
    styrke,
    SUNDET,
    sundtoll,
    utenfor,
    verftpris,
} from './sjokrig';
import { brukKnep, FELT, folk, kraft, type Ordre, SKIPSTYPER, type Slaghendelse } from './sjoslag';
import { StorbyScene } from './storbyScene';
import type { Flaate, Flaatemaal, Krigsskip, Skipstype } from './tilstand';

const ansikt = (f: { admiral: Flaate['admiral'] }) =>
    `s-${f.admiral.fro}-${f.admiral.k ? 'k' : 'm'}-${f.admiral.seire > 4 ? 'g' : 'v'}`;
const jevnt = (vi: number, de: number) => (vi > de * 1.35 ? 1 : vi < de * 0.8 ? -1 : 0);
/** Ordet som står ved fingeren mens flåten dras. */
const ORDREORD: Record<Flaatemaal['slag'], string> = {
    havn: 'Til havn',
    steng: 'Steng havna',
    jag: 'Angrip',
    rovere: 'Angrip',
    vokt: 'Pass på her',
};

export abstract class FlaateScene extends StorbyScene {
    /** Flåten eleven har trykket på, og den som dras nå. */
    protected flaatevalg: number | null = null;
    private flaatedrag: {
        id: number;
        start: Punkt;
        dratt: boolean;
        maal: Flaatemaal | null;
        sti: number[] | null;
        regnet: Punkt;
    } | null = null;
    private hoverFlaate: number | null = null;
    /** Hvilken vei flåtene vender på skjermen. */
    private vendt = new Map<number, number>();
    private slagbildet: Slagbilde | null = null;
    /** Hvor tydelig slaget er: 0 på kartet, 1 når det fyller skjermen. */
    private slagInn = 0;
    private slagSted: Punkt = { x: 0, y: 0 };
    private slagsvar: Slagsvar | null = null;
    private visSjo = false;

    // --- Fingrene --------------------------------------------------------------------------

    private get flaatest() {
        return Math.max(0.62, this.krymp) * (this.zoomNaa < 0.8 ? 1.12 : 1.04);
    }
    private flaateVed(p: Punkt): Flaate | null {
        if (this.flekk > 0.3) return null;
        const maks = Math.max(36 * this.flaatest, 25 * this.perPiksel);
        let best: Flaate | null = null;
        let naer = maks;
        for (const f of egne(this.spill)) {
            const q = this.flaatested(f);
            const l = Math.hypot(q.x - p.x, q.y - 10 * this.flaatest - p.y);
            if (l < naer) [best, naer] = [f, l];
        }
        return best;
    }
    /** I havn ligger flåten litt til siden for byen, så begge kan trykkes på. */
    private flaatested(f: Flaate): Punkt {
        if (!iHavn(f) || f.maal.slag !== 'havn') return f;
        const b = this.spill.kart.by(f.maal.by);
        const [dx, dy] = [f.x - b.x, f.y - b.y];
        const l = Math.hypot(dx, dy) || 1;
        const ut = Math.max(l, 74 * this.krymp);
        return { x: b.x + (dx / l) * ut, y: b.y + (dy / l) * ut };
    }
    private get fingerluft() {
        return Math.max(46 * this.krymp, 26 * this.perPiksel);
    }
    protected override harTak() {
        return !!this.slagbildet || !!this.flaatedrag || super.harTak();
    }
    protected override kantdrag() {
        return !this.slagbildet && (!!this.flaatedrag?.dratt || super.kantdrag());
    }
    protected override avbrytTrykk() {
        this.flaatedrag = null;
        super.avbrytTrykk();
    }
    private tilPiksler(p: Punkt): Punkt {
        return { x: p.x * this.skala + this.ox, y: p.y * this.skala + this.oy };
    }
    protected override trykk(p: Punkt) {
        if (this.slagbildet) {
            this.slagbildet.trykk(this.tilPiksler(p));
            return;
        }
        const f = this.innMaal ? null : this.flaateVed(p);
        if (f) {
            this.vei = this.funn = null;
            this.ruteId = null;
            this.gaaAv();
            const tom = { maal: null, sti: null, regnet: { x: 1e9, y: 0 } };
            this.flaatedrag = { id: f.id, start: p, dratt: false, ...tom };
            this.hudTid = 0;
            return;
        }
        const valgt = this.flaatevalg;
        if (valgt !== null && !this.innMaal) {
            // Kortet er åpent: neste trykk er stedet flåten skal
            this.trykket = {
                ...this.tilSkjerm(p),
                gjor: () => {
                    this.flaatevalg = null;
                    this.beordre(valgt, p);
                },
            };
            return;
        }
        super.trykk(p);
    }
    protected override dra(p: Punkt) {
        if (this.slagbildet) {
            const q = this.tilPiksler(p);
            this.slagbildet.dra(q);
            this.lerret.style.cursor = this.slagbildet.pekerPaa(q) ? 'grab' : 'default';
            return;
        }
        const d = this.flaatedrag;
        if (d) {
            if (Math.hypot(p.x - d.start.x, p.y - d.start.y) > 12 * this.perPiksel) d.dratt = true;
            if (d.dratt) this.flaatevalg = null;
            // Veien regnes bare ut når målet har flyttet seg litt
            if (d.dratt && Math.hypot(p.x - d.regnet.x, p.y - d.regnet.y) > 9 * this.perPiksel) {
                d.regnet = p;
                const f = flaate(this.spill, d.id);
                d.maal = f ? maalVed(this.spill, p, this.fingerluft) : null;
                d.sti = f && d.maal ? sti(this.spill, f, d.maal, p) : null;
            }
            return;
        }
        const f = this.innMaal || this.drag ? null : this.flaateVed(p);
        this.hoverFlaate = f?.id ?? null;
        if (f) {
            this.hoverBy = null;
            this.hoverRute = this.hoverFunn = this.hoverFarkost = null;
            this.lerret.style.cursor = 'grab';
            return;
        }
        super.dra(p);
    }
    protected override forlot() {
        super.forlot();
        this.hoverFlaate = null;
    }
    protected override slipp(p: Punkt) {
        if (this.slagbildet) {
            if (this.slagbildet.slipp(this.tilPiksler(p))) this.lyd.spill('velg');
            this.hudTid = 0;
            return;
        }
        const d = this.flaatedrag;
        this.flaatedrag = null;
        if (!d) return super.slipp(p);
        this.hudTid = 0;
        if (d.dratt) return this.beordre(d.id, p);
        this.velgFlaate(this.flaatevalg === d.id ? null : d.id);
    }
    /** Stedet er ordren. */
    private beordre(id: number, p: Punkt) {
        const g = this.spill;
        const maal = maalVed(g, p, this.fingerluft);
        if (!maal || !seil(g, id, maal, p)) {
            this.si('Dit kan de ikke seile. Slipp flåten på havet eller i en havn.', 4);
            this.lyd.spill('nei', 0.7);
        }
        this.hudTid = 0;
    }
    velgFlaate(id: number | null) {
        this.flaatevalg = id;
        this.visSjo &&= !erSmal();
        const f = id === null ? null : flaate(this.spill, id);
        if (f) {
            this.lyd.spill('velg');
            const q = this.flaatested(f);
            if (this.innMaal) this.gaaUt();
            else if (!this.paaSkjermen(q, -60)) this.flyTil(Math.max(1, this.zoom), q);
            this.loft(q);
        }
        this.hudTid = 0;
    }

    // --- Knappene --------------------------------------------------------------------------

    sjopanel(vis: boolean) {
        this.visSjo = vis;
        this.lyd.spill('papir', 0.8);
        this.hudTid = 0;
    }
    flaateHjem() {
        const f = this.flaatevalg === null ? null : flaate(this.spill, this.flaatevalg);
        if (!f) return;
        seil(this.spill, f.id, { slag: 'havn', by: naermesteHavn(this.spill, f) });
        this.flaatevalg = null;
        this.hudTid = 0;
    }
    delFlaate() {
        if (this.flaatevalg === null || !del(this.spill, this.flaatevalg)) return this.nei();
        this.lyd.spill('velg');
        this.flaatevalg = null;
        this.si('Nå har du to flåter. Dra dem hver sin vei.', 5);
        this.hudTid = 0;
    }
    kjopKampskip(type: Skipstype) {
        const g = this.spill;
        const w = VERDENSFARVANN.find((x) => g.s.rovere.skip[x.id] > 0);
        if (!kjopSkip(g, type, g.v.sjo!.krig ? undefined : w)) return this.nei();
        this.hudTid = 0;
    }
    /** Den sterkeste flåten som er ledig, seiler mot sjørøverne. */
    sendFlaate(farvann: string) {
        const g = this.spill;
        const f = this.ledigst();
        if (!f || !seil(g, f.id, { slag: 'rovere', farvann })) return this.nei();
        const w = VERDENSFARVANN.find((x) => x.id === farvann)!;
        if (!this.innMaal && !this.paaSkjermen(w, -40)) this.flyTil(1, w);
        this.hudTid = 0;
    }
    private ledigst() {
        return [...egne(this.spill)].sort(
            (a, b) =>
                styrke(b) * (b.maal.slag === 'rovere' || b.maal.slag === 'steng' ? 0.4 : 1) -
                styrke(a) * (a.maal.slag === 'rovere' || a.maal.slag === 'steng' ? 0.4 : 1)
        )[0];
    }
    kaperbrev() {
        if (!kjopKaperbrev(this.spill)) return this.nei();
        this.hudTid = 0;
    }
    fred() {
        beOmFred(this.spill);
        this.visSjo = false;
        this.hudTid = 0;
    }
    bestill(type: Skipstype) {
        if (!this.by || this.tomt === null) return;
        if (!bestillSkip(this.spill, this.by, this.tomt, type)) return this.nei();
        this.hudTid = 0;
    }

    // --- Slaget ----------------------------------------------------------------------------

    /** Hvem flåten møter, sett fra tegningen. */
    private get fienden(): Sjofolk {
        const x = this.spill.v.sjo!.slag;
        return x && 'farvann' in x.mot ? 'rover' : 'kongen';
    }
    slagvalg(hva: 'led' | 'styr' | 'snu') {
        const g = this.spill;
        if (hva === 'snu') {
            snu(g);
            this.lyd.spill('skip', 0.7);
        } else if (hva === 'styr') {
            this.slagsvar = styr(g);
            this.slaglyd();
        } else {
            led(g);
            this.begynnSlag();
            this.lyd.spill('fan_fare', 0.8);
        }
        this.lagre(g.s);
        this.hudTid = 0;
    }
    private begynnSlag() {
        const x = this.spill.v.sjo!.slag!;
        const f = flaate(this.spill, x.du);
        if (!x.felt || !f) return;
        this.avbrytTrykk();
        this.boble = this.banner = null;
        if (this.innMaal) this.gaaUt();
        this.slagSted = { x: f.x, y: f.y };
        this.slagbildet = new Slagbilde(x.felt, this.fienden, this.rolig);
        this.slagInn = this.rolig ? 1 : 0;
        if (!this.rolig) this.flyTil(2.7, this.slagSted);
    }
    slagordre(o: Ordre) {
        const s = this.slagbildet?.s;
        if (!s || s.ferdig !== undefined) return;
        this.slagbildet!.auto = false;
        s.ordre[0] = o;
        // En ny ordre gjelder alle, også de som har fått sitt eget mål
        for (const x of s.skip)
            if (!x.side) {
                delete x.maal;
                delete x.sted;
            }
        this.lyd.spill('velg');
        this.hudTid = 0;
    }
    slagknep() {
        const b = this.slagbildet;
        if (!b) return;
        const ut: Slaghendelse[] = [];
        if (!brukKnep(b.s, 0, ut)) return this.nei();
        this.slaghendelser(ut);
        for (const h of ut) b.vis(h);
        this.hudTid = 0;
    }
    slagauto() {
        if (!this.slagbildet) return;
        this.slagbildet.auto = !this.slagbildet.auto;
        this.lyd.spill('velg');
        this.hudTid = 0;
    }
    lukkSlag() {
        this.slagsvar = null;
        this.lyd.spill('lukk');
        this.lagre(this.spill.s);
        this.hudTid = 0;
    }
    private slaglyd() {
        const s = this.slagsvar;
        if (!s) return;
        this.lyd.spill(s.vant ? 'fan_oppdrag' : s.uavgjort ? 'fan_brev' : 'fan_trist');
        if (s.penger) this.lyd.spill('pung', 0.7);
    }
    private slagtekst: { tekst: string; til: number } | null = null;
    private slaghendelser(ut: Slaghendelse[]) {
        const s = this.slagbildet!.s;
        const naer = (id: number) => {
            const x = s.skip.find((y) => y.id === id);
            return x ? (x.x / FELT.b) * 1.2 - 0.6 : 0;
        };
        const si = (tekst: string) => (this.slagtekst = { tekst, til: this.ur + 3.4 });
        for (const h of ut) {
            if (h.type === 'piler') this.lyd.spill('pil', 0.6, naer(h.fra));
            else if (h.type === 'kanon') this.lyd.spill('riv', 0.8, naer(h.fra));
            else if (h.type === 'krok') this.lyd.spill('bygg', 0.9, naer(h.skip));
            else if (h.type === 'knep') {
                if (h.knep === 'horn') this.lyd.spill('skipsklokke');
                else this.lyd.spill('gufs', 0.9);
                const hvem = h.side ? 'De' : 'Du';
                si(
                    h.knep === 'horn'
                        ? `${hvem} blåste i hornet!`
                        : !h.bra
                          ? 'Vinden snudde det tilbake på dem som kastet!'
                          : h.knep === 'kalk'
                            ? `${hvem} kastet kalk i vinden!`
                            : `${hvem} skjøt ild i seilene!`
                );
            } else if (h.type === 'brann') this.lyd.spill('gufs', 0.7, naer(h.skip));
            else {
                const x = s.skip.find((y) => y.id === h.skip)!;
                const hva = x.side && this.fienden === 'rover' ? 'Et sjørøverskip' : x.navn;
                this.lyd.spill('plask', 0.9, naer(h.skip));
                if (h.type === 'tatt') {
                    si(x.side ? `Dere tok ${hva.replace('Et', 'et')}!` : `De tok ${x.navn}!`);
                    this.lyd.spill(x.side ? 'fan_koblet' : 'fan_trist', 0.6);
                } else si(`${hva} ${h.type === 'sunket' ? 'gikk ned' : 'kom seg unna'}!`);
            }
        }
        if (ut.some((h) => h.type !== 'piler')) this.hudTid = 0;
    }

    protected override steg(dt: number) {
        // Kartet står stille mens det slåss, og til eleven har sett hvordan det gikk
        if (this.slagbildet || this.slagsvar) return;
        super.steg(dt);
    }
    protected override get dekket() {
        return (!!this.slagbildet && this.slagInn === 1) || super.dekket;
    }
    protected override tegn() {
        const b = this.slagbildet;
        // Et slag som var i gang da spillet ble lagret, eller lukket, fortsetter
        if (!b && this.spill.v.sjo!.slag?.felt) this.begynnSlag();
        if (!b) return super.tegn();
        const { dt, c } = this;
        if (!this.pause) {
            const foer = `${b.s.ordre}`;
            const ut = b.steg(dt);
            if (ut.length) this.slaghendelser(ut);
            if (foer !== `${b.s.ordre}`) this.hudTid = 0;
        }
        if (b.s.ferdig !== undefined && b.slutt > 2.2 && !this.slagsvar && this.spill.v.sjo!.slag) {
            this.slagsvar = etterSlaget(this.spill);
            this.slaglyd();
            this.lagre(this.spill.s);
            this.hudTid = 0;
        }
        // Når kortet etterpå er lukket, toner kartet fram igjen
        const ut = b.s.ferdig !== undefined && !this.spill.v.sjo!.slag && !this.slagsvar;
        const inn = !this.flukt || this.zoomNaa > 1.7;
        const n = this.slagInn;
        this.slagInn = Math.max(0, Math.min(1, n + (ut ? -1 : inn ? 1 : 0) * dt * 1.8));
        if (ut && n === 1) this.flyTil(1.15, this.slagSted);
        if (ut && !this.slagInn) {
            this.slagbildet = null;
            return super.tegn();
        }
        const { width: w, height: h } = this.lerret;
        const a = this.slagInn;
        if (a === 1) {
            this.fjernFlytere();
            c.save();
            c.setTransform(1, 0, 0, 1, 0, 0);
            b.tegn(c, w, h, this.dpr, this.pause ? 0 : dt, this.ur);
            c.restore();
            return;
        }
        super.tegn();
        if (!a) return;
        // Slaget åpner seg som en sirkel fra stedet på kartet
        const u = a * a * (3 - 2 * a);
        const m = this.tilPiksler(this.slagSted);
        const [x, y] = [m.x + (w / 2 - m.x) * u, m.y + (h / 2 - m.y) * u];
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.beginPath();
        const r = u * Math.hypot(w, h) * 0.56;
        c.arc(x, y, r, 0, 7);
        c.save();
        c.clip();
        b.tegn(c, w, h, this.dpr, 0, this.ur);
        c.restore();
        c.strokeStyle = '#38220f';
        c.lineWidth = 9 * this.dpr;
        c.stroke();
        c.strokeStyle = '#e0a41f';
        c.lineWidth = 4 * this.dpr;
        c.stroke();
        c.restore();
    }
    override zoomMed(faktor: number, p?: Punkt) {
        if (!this.slagbildet) super.zoomMed(faktor, p);
    }
    protected override klypet(faktor: number, z: number, midt: Punkt) {
        return !!this.slagbildet || super.klypet(faktor, z, midt);
    }
    override avbryt() {
        if (this.slagsvar) return this.lukkSlag();
        if (this.slagbildet || this.spill.v.sjo!.slag) return;
        if (this.flaatevalg !== null) return this.velgFlaate(null);
        if (this.visSjo && erSmal()) return this.sjopanel(false);
        super.avbryt();
    }

    // --- Tegningen -------------------------------------------------------------------------

    /** Kongens kjøpmenn, blant de andre skipene på havet. */
    protected override jakten(krymp: number) {
        super.jakten(krymp);
        const { c, spill: g } = this;
        const s = g.v.sjo!;
        const alfa = c.globalAlpha;
        for (const x of s.handel) {
            const v = g.kart.vei(x.a, x.b);
            const p = punkt(v, x.d);
            if (!this.paaSkjermen(p)) continue;
            c.save();
            c.globalAlpha = alfa * Math.min(1, Math.max(0, Math.min(x.d, v.lengde - x.d) / 16));
            c.translate(p.x, p.y);
            const st = krymp * 1.05;
            if (s.krig?.brev) {
                // Med kaperbrev er de lov å ta, og da lyser de
                c.beginPath();
                c.ellipse(0, 8 * st, 34 * st, 13 * st, 0, 0, 7);
                c.fillStyle = `rgba(255,212,92,${this.rolig ? 0.6 : 0.45 + Math.sin(this.ur * 4) * 0.2})`;
                c.fill();
            }
            c.scale(st * (g.kart.by(x.b).x < g.kart.by(x.a).x ? -1 : 1), st);
            if (!this.rolig) c.rotate(Math.sin(x.d / 14) * 0.05);
            tegnSkip(c, '#d9a01c', 'kogge', this.skala * st);
            c.restore();
        }
        c.globalAlpha = alfa;
    }
    private flaatesti(p: number[], farge: string, lys: string) {
        const { c } = this;
        const k = this.krymp;
        c.beginPath();
        for (let i = 0; i < p.length; i += 2) {
            if (i) c.lineTo(p[i], p[i + 1]);
            else c.moveTo(p[0], p[1]);
        }
        c.setLineDash([13 * k, 11 * k]);
        c.lineDashOffset = this.rolig ? 0 : -this.ur * 22 * k;
        c.strokeStyle = lys;
        c.lineWidth = 9 * k;
        c.stroke();
        c.strokeStyle = farge;
        c.lineWidth = 5 * k;
        c.stroke();
        c.setLineDash([]);
    }
    private flaatene() {
        const { c, spill: g } = this;
        const s = g.v.sjo!;
        if (!s.flaater.length) return;
        const alfa = c.globalAlpha;
        c.lineCap = c.lineJoin = 'round';
        // Havnene som er stengt, har en lenke rundt innseilingen
        for (const f of s.flaater) {
            if (f.maal.slag !== 'steng' || !framme(f)) continue;
            this.sperring(f.maal.by, f.eier === 'du' ? 'du' : 'kongen');
        }
        const d = this.flaatedrag;
        for (const f of s.flaater) {
            const mitt = f.eier === 'du';
            const vist = f.id === this.flaatevalg || f.id === this.hoverFlaate;
            if (f.sti.length && d?.id !== f.id && (mitt || f.maal.slag === 'steng')) {
                c.globalAlpha = alfa * (vist ? 1 : 0.55);
                this.flaatesti(
                    [f.x, f.y, ...f.sti],
                    mitt ? SJOFARGE.du : SJOFARGE.kongen,
                    'rgba(255,250,236,.8)'
                );
                c.globalAlpha = alfa;
            }
            if (mitt && f.maal.slag === 'vokt' && framme(f)) {
                // Så langt passer flåten på
                const w = VERDENSFARVANN.find((x) => Math.hypot(x.x - f.x, x.y - f.y) < x.r);
                if (w) {
                    c.beginPath();
                    c.ellipse(w.x, w.y, w.r * 0.9, w.r * 0.62, 0, 0, 7);
                    c.fillStyle = 'rgba(255,250,225,.16)';
                    c.fill();
                    c.setLineDash([4, 13]);
                    c.strokeStyle = 'rgba(255,250,225,.85)';
                    c.lineWidth = 3.4 * this.krymp;
                    c.stroke();
                    c.setLineDash([]);
                }
            }
        }
        for (const f of [...s.flaater].sort((a, b) => a.y - b.y)) this.flaaten(f);
        if (d?.dratt) this.flaatedraget();
        c.globalAlpha = alfa;
    }
    private flaaten(f: Flaate) {
        const { c } = this;
        const hvem: Sjofolk = f.eier === 'du' ? 'du' : 'kongen';
        const p = this.flaatested(f);
        if (!this.paaSkjermen(p, 90)) return;
        const vist = f.id === this.flaatevalg || f.id === this.hoverFlaate;
        const st = this.flaatest * (vist ? 1.12 : 1) * (iHavn(f) && !vist ? 0.86 : 1);
        if (f.sti.length && Math.abs(f.sti[0] - f.x) > 4)
            this.vendt.set(f.id, f.sti[0] < f.x ? -1 : 1);
        const snu = this.vendt.get(f.id) ?? (hvem === 'du' ? 1 : -1);
        const vis = [...f.skip]
            .sort((a, b) => SKIPSTYPER[b.type].mann - SKIPSTYPER[a.type].mann)
            .slice(0, f.skip.length > 5 ? 4 : f.skip.length > 2 ? 3 : f.skip.length);
        c.save();
        c.translate(p.x, p.y);
        c.scale(st, st);
        if (vist || this.flaatedrag?.id === f.id) {
            c.beginPath();
            c.ellipse(0, 4, 48, 21, 0, 0, 7);
            c.fillStyle = 'rgba(255,212,92,.6)';
            c.fill();
        }
        // Det største skipet midt i, og de andre litt bak og ved siden av
        const plass = [
            [0, 0],
            [-25, -9],
            [23, -11],
            [-2, -19],
        ];
        const px = this.skala * st * 0.42;
        for (const i of [3, 2, 1, 0]) {
            const x = vis[i];
            if (!x) continue;
            c.save();
            c.translate(plass[i][0] * snu, plass[i][1] + 6);
            if (!this.rolig) {
                const u = this.ur * 1.5 + f.id + i * 2;
                c.translate(0, Math.sin(u) * 0.9);
                c.rotate(Math.sin(u) * 0.035);
            }
            c.scale(0.42 * snu, 0.42);
            tegnKrigsskip(c, x.type, hvem, px, 'alt', x.hel < 0.45);
            c.restore();
        }
        c.save();
        c.translate(28 * snu, -26);
        tegnFlaateflagg(c, hvem, f.skip.length, vist, this.skala * st);
        c.restore();
        c.restore();
    }
    /** Lenka foran en havn som er stengt, med et flagg for den som holder den. */
    private sperring(by: string, hvem: Sjofolk) {
        const { c, spill: g } = this;
        const b = g.kart.by(by);
        const p = utenfor(g, by);
        const k = Math.max(0.7, this.krymp);
        const a = Math.atan2(p.y - b.y, p.x - b.x);
        c.beginPath();
        c.arc(b.x, b.y, 58 * k, a - 1.15, a + 1.15);
        c.strokeStyle = '#1c2022';
        c.lineWidth = 9 * k;
        c.stroke();
        c.setLineDash([7 * k, 8 * k]);
        c.strokeStyle = hvem === 'du' ? '#ff8a5c' : '#9cc0ff';
        c.lineWidth = 4.6 * k;
        c.stroke();
        c.setLineDash([]);
        c.save();
        c.translate(b.x, b.y - 74 * k);
        c.scale(k, k);
        this.tekstbilde('Stengt', 0, 0, 22, this.skala * k, hvem === 'du' ? '#a01414' : '#16386e');
        c.restore();
    }
    /** Veien flåten vil ta, og ordren den får der fingeren er. */
    private flaatedraget() {
        const d = this.flaatedrag!;
        const f = flaate(this.spill, d.id);
        if (!f) return;
        const { c } = this;
        const p = this.peker;
        const kan = !!d.maal && !!d.sti;
        const angrip = d.maal?.slag === 'jag' || d.maal?.slag === 'rovere';
        const farge = !kan ? '#7a6a58' : angrip ? '#c0281a' : '#17653a';
        if (d.sti) this.flaatesti(d.sti, farge, 'rgba(255,250,236,.95)');
        const k = Math.max(0.7, this.krymp);
        const slutt = d.sti && d.maal!.slag !== 'vokt' ? d.sti.slice(-2) : [p.x, p.y];
        c.save();
        c.translate(slutt[0], slutt[1]);
        c.scale(k, k);
        c.beginPath();
        c.ellipse(0, 0, 40, 40, 0, 0, 7);
        c.fillStyle = 'rgba(255,250,236,.35)';
        c.fill();
        c.strokeStyle = '#fffaf0';
        c.lineWidth = 9;
        c.stroke();
        c.strokeStyle = farge;
        c.lineWidth = 5;
        c.stroke();
        if (kan && d.maal!.slag !== 'havn') {
            c.scale(1.3, 1.3);
            malOrdre(c, angrip ? 'bord' : d.maal!.slag === 'steng' ? 'lenk' : 'skyt', farge);
        }
        c.restore();
        // Teksten ligger over fingeren, så den synes på en telefon
        const st = this.perPiksel;
        c.save();
        c.translate(p.x, p.y - (this.ledPeker ? 66 : 56) * st);
        c.scale(st, st);
        this.tekstbilde(kan ? ORDREORD[d.maal!.slag] : 'Ikke her', 0, 0, 24, this.dpr, farge);
        c.restore();
    }
    protected override tegnMer() {
        super.tegnMer();
        this.flaatene();
    }

    // --- Det som skjer ---------------------------------------------------------------------

    /** Beskjedene og lydene fra havet. Gir sant når hendelsen er tatt hånd om. */
    protected sjohendelse(h: {
        type: string;
        by?: string;
        tekst?: string;
        tall?: number;
        skip?: number;
    }): boolean {
        const g = this.spill;
        const navn = (id: string) => g.kart.by(id).navn;
        const f = h.skip === undefined ? undefined : flaate(g, h.skip);
        switch (h.type) {
            case 'krig':
                this.avbrytTrykk();
                if (this.innMaal) this.gaaUt();
                else this.flyTil(Math.max(1, Math.min(1.3, this.zoom)), { x: 1330, y: 900 });
                this.visSjo = !erSmal();
                this.si(
                    `Krig! Kongens flåte ligger i Øresund. Byene har lånt deg ${hjelpen(g)} skip. Dra flåten dit du vil.`,
                    11
                );
                this.lyd.spill('fan_fare');
                this.lagre(g.s);
                return true;
            case 'kampskip':
                this.si(`${h.tekst} ligger klar ved ${navn(h.by!)}. Dra flåten dit den trengs.`, 6);
                this.lyd.spill('skip');
                this.lagre(g.s);
                return true;
            case 'kjolstrekt':
                this.lyd.spill('bygg');
                return true;
            case 'stabel':
                this.si(`${h.tekst} glir ut av verftet i ${navn(h.by!)}!`, 6);
                this.lyd.spill('plask');
                this.lyd.spill('fan_koblet', 0.8);
                if (this.innMaal && this.by === h.by) {
                    const p = this.plan(h.by!).tomter[h.tall!];
                    if (p) this.fxBy.sprut({ x: p[0], y: p[1] + 20 }, 24);
                } else this.fx.festet(g.kart.by(h.by!), SJOFARGE.du);
                this.lagre(g.s);
                return true;
            case 'seiler': {
                if (!f) return true;
                const m = f.maal;
                const hvem = f.admiral.navn;
                const hvor =
                    m.slag === 'havn'
                        ? `seiler til ${navn(m.by)}`
                        : m.slag === 'steng'
                          ? `skal stenge ${navn(m.by)}`
                          : m.slag === 'jag'
                            ? 'jager kongens skip'
                            : m.slag === 'rovere'
                              ? `seiler mot sjørøverne ved ${VERDENSFARVANN.find((w) => w.id === m.farvann)!.navn}`
                              : 'skal passe på havet der';
                this.si(`${hvem} ${hvor}.`, 4);
                this.lyd.spill('skip', 0.8);
                return true;
            }
            case 'framme':
                if (h.tekst === 'steng' && f?.maal.slag === 'steng') {
                    this.si(`${navn(f.maal.by)} er stengt! Ingen skip slipper inn eller ut.`, 6);
                    this.lyd.spill('fan_koblet');
                } else if (h.tekst === 'havn') this.lyd.spill('skipsklokke', 0.4);
                return true;
            case 'samlet':
                this.lyd.spill('velg', 0.6);
                return true;
            case 'kaperbrev':
                this.si('Nå kan flåtene dine ta kongens handelsskip. De lyser på kartet.', 7);
                this.lyd.spill('papir');
                return true;
            case 'fred':
                this.si('Det er fred! Skipene dine seiler fritt gjennom Øresund.', 7);
                this.lyd.spill('fan_oppdrag');
                this.lagre(g.s);
                return true;
            case 'kapret': {
                const [x, y] = h.tekst!.split('|').map(Number);
                if (this.innMaal) return true;
                if (f) this.fx.skudd(f, { x, y });
                this.flyt(x, y - 30, `+${h.tall}`, '#1d7a45');
                this.lyd.spill('pil', 0.6, this.side({ x, y }));
                this.lyd.spill('pung', 0.5);
                return true;
            }
            case 'kongen-kommer':
                this.si('Kongens flåte er på vei for å stenge Lübeck!', 7);
                this.lyd.spill('fan_fare', 0.8);
                return true;
            case 'kongen-bryter-ut':
                this.si('Kongen prøver å bryte seg ut av København!', 6);
                this.lyd.spill('fan_fare', 0.8);
                return true;
            case 'moete': {
                this.flaatedrag = null;
                this.flaatevalg = null;
                if (f && !this.innMaal) this.flyTil(Math.max(1.3, Math.min(1.8, this.zoom)), f);
                this.lyd.spill('fan_fare', 0.9);
                this.lagre(g.s);
                return true;
            }
            case 'flaate-uten-lonn':
                this.si('Det var ikke penger til sjøfolkene. Mange har gått hjem.', 7);
                this.lyd.spill('fan_trist');
                return true;
            case 'borgpenger':
                this.si(`Borgene ved Øresund ga deg ${h.tall} mark i år.`, 5);
                this.lyd.spill('pung', 0.7);
                return true;
            case 'kongeskip':
            case 'slag-vunnet':
            case 'slag-tapt':
            case 'jaget':
                return true;
        }
        return false;
    }
    protected override stans(r: Rute) {
        return super.stans(r) && (this.spill.sperret(r) ? 'krig' : 'is');
    }
    protected override status(b: BySt, t: ByggSt): string {
        if (t.slag !== 'verft') return super.status(b, t);
        if (!t.skip) return 'Beddingen er tom.';
        const hva = SKIPSTYPER[t.skip].navn.toLowerCase();
        if (t.del !== null) return `Bygger en ${hva}: ${Math.round(t.del * 100)} %`;
        return t.mangler.length
            ? `Venter på ${t.mangler.map((x) => VARENAVN[x]).join(' og ')} til en ${hva}.`
            : `Gjør klart til en ${hva}.`;
    }
    protected override stemning(): [Stykke[], number] {
        const s = this.spill.v.sjo!;
        if (this.slagbildet || s.slag)
            return [[this.slagbildet && this.fienden === 'rover' ? 'rovere' : 'kongen'], 1];
        if (s.krig && !this.innMaal) return [['kongen'], 0.55];
        return super.stemning();
    }

    // --- Det skjermen viser ------------------------------------------------------------------

    private gjor(f: Flaate): string {
        const g = this.spill;
        const m = f.maal;
        const ved = framme(f);
        const navn = (id: string) => g.kart.by(id).navn;
        if (m.slag === 'havn') return ved ? `Ligger i ${navn(m.by)}` : `På vei til ${navn(m.by)}`;
        if (m.slag === 'steng') return ved ? `Stenger ${navn(m.by)}` : `Skal stenge ${navn(m.by)}`;
        if (m.slag === 'jag') return 'Jager kongens skip';
        if (m.slag === 'rovere') return 'På vei mot sjørøverne';
        if (!ved) return 'På vei';
        const w = [SUNDET, ...VERDENSFARVANN].find((x) => Math.hypot(x.x - f.x, x.y - f.y) < x.r);
        return w ? `Passer på ved ${w.navn}` : 'Venter på havet';
    }
    private skipene = (l: Krigsskip[]) =>
        l.map((x) => ({
            id: x.id,
            navn: x.navn,
            type: x.type,
            hel: x.hel,
            laant: !!x.laant,
        }));
    protected sjohud(): SjoHud {
        const g = this.spill;
        const s = g.v.sjo!;
        const vi = egne(g);
        const sterkest = Math.max(0, ...vi.map(styrke));
        const [konge] = kongens(g);
        const valgt = this.flaatevalg === null ? null : flaate(g, this.flaatevalg);
        const verft = this.verfthud();
        const igjen = (s.sund.til - g.s.tid) / 84;
        const sund = s.krig
            ? null
            : s.sund.hvem === 'kongen'
              ? sundtoll(g)
                  ? `Kongen tar ${sundtoll(g)} mark i toll for hver vare gjennom Øresund.`
                  : 'Kongen tror han tar toll i Øresund. Du seiler forbi om natta.'
              : s.sund.hvem === 'deg' && igjen > 0
                ? `Borgene ved Øresund er dine i ${Math.ceil(igjen)} år til.`
                : s.sund.vilkaar && igjen > 0
                  ? `Øresund er åpent i ${Math.ceil(igjen)} år til.`
                  : null;
        const trusler = Object.entries(g.s.rovere.skip)
            .filter(([, n]) => n > 0)
            .map(([id, n]) => ({
                id,
                navn: VERDENSFARVANN.find((w) => w.id === id)!.navn,
                skip: n,
                jevnt: jevnt(sterkest, kraft(roverflaate(g, id))),
                paaVei: vi.some((f) => f.maal.slag === 'rovere' && f.maal.farvann === id),
            }));
        return {
            finnes:
                !!trusler.length ||
                !!s.krig ||
                !!vi.length ||
                s.kriger > 0 ||
                !!sund ||
                g.byer.some((b) => g.antall(b.id, 'verft') > 0),
            aapen: this.visSjo,
            krig: s.krig
                ? {
                      stilling: Math.round(s.krig.stilling),
                      brev: !!s.krig.brev,
                      kaperpris: kaperpris(g),
                      vilHaFred: kongenVil(g),
                      kongen: !konge
                          ? 'Kongen har ingen skip på havet nå.'
                          : `${konge.skip.length} skip. ${
                                iHavn(konge)
                                    ? 'De ligger i København.'
                                    : konge.maal.slag === 'steng'
                                      ? framme(konge)
                                          ? 'De stenger Lübeck!'
                                          : 'De er på vei til Lübeck!'
                                      : konge.maal.slag === 'jag'
                                        ? 'De er ute etter deg!'
                                        : 'De holder Øresund.'
                            }`,
                      jevnt: konge ? jevnt(sterkest, styrke(konge)) : 1,
                      stengt: stengt(g, KONGENS),
                  }
                : null,
            sund,
            trusler,
            betalt: Math.max(0, Math.ceil((g.s.rovere.fredTil - g.s.tid) / this.tempo)),
            flaater: vi.map((f) => ({
                id: f.id,
                admiral: f.admiral.navn,
                ansikt: ansikt(f),
                skip: this.skipene(f.skip),
                gjor: this.gjor(f),
            })),
            kjop: (['snekke', 'kogge'] as const).map((type) => ({
                type,
                navn: SKIPSTYPER[type].navn,
                pris: kjopspris(g, type),
            })),
            plass: plassTil(g),
            lonn: aarslonn(g),
            valgt: valgt
                ? {
                      id: valgt.id,
                      ...this.tilSkjerm(this.flaatested(valgt)),
                      admiral: valgt.admiral.navn,
                      ansikt: ansikt(valgt),
                      seire: valgt.admiral.seire,
                      knep: KNEP[valgt.admiral.knep],
                      skip: this.skipene(valgt.skip),
                      gjor: this.gjor(valgt),
                      hjemme: iHavn(valgt),
                      kanDele: valgt.skip.length > 1 && vi.length < STAL.maksFlaater,
                      lonn: aarslonn(g),
                  }
                : null,
            verft,
            moete: this.moetehud(),
            slag: this.slaghud(),
            resultat: this.slagsvar,
        };
    }
    private verfthud(): SjoHud['verft'] {
        const g = this.spill;
        const t =
            this.innMaal && this.by && this.tomt !== null
                ? g.s.byer[this.by].tomter[this.tomt]
                : null;
        if (t?.slag !== 'verft') return null;
        return {
            bygger: t.skip ? { type: t.skip, del: t.del } : null,
            valg: (Object.keys(STAL.verft) as Skipstype[]).map((type) => {
                const d = STAL.verft[type];
                const varer = Object.entries(d.varer) as [SildVare, number][];
                const mangler = varer.find(([v]) => !g.kanLages(v));
                return {
                    type,
                    navn: SKIPSTYPER[type].navn,
                    tekst: SKIPSTYPER[type].tekst,
                    pris: verftpris(g, type),
                    varer: varer.map(([vare, antall]) => ({
                        vare,
                        antall: Math.min(antall, g.s.byer[this.by!].lager[vare]),
                        maal: antall,
                    })),
                    hindring:
                        t.trinn < d.trinn
                            ? 'Utvid verftet først'
                            : mangler
                              ? `Du mangler ${VARENAVN[mangler[0]]}`
                              : !plassTil(g)
                                ? 'Flåtene er fulle'
                                : null,
                };
            }),
        };
    }
    private moetehud(): SjoHud['moete'] {
        const g = this.spill;
        const x = g.v.sjo!.slag;
        const f = x && flaate(g, x.du);
        const mot = motstander(g);
        if (!x || x.felt || !f || !mot || this.slagsvar) return null;
        return {
            sted: mot.sted,
            mot: mot.navn,
            admiral: f.admiral.navn,
            ansikt: ansikt(f),
            rover: !mot.admiral,
            vi: this.skipene(f.skip),
            de: this.skipene(mot.skip),
            jevnt: jevnt(styrke(f), kraft(mot.skip)),
            forste: !g.v.sjo!.seire && !g.v.sjo!.tap,
        };
    }
    private slaghud(): SjoHud['slag'] {
        const b = this.slagbildet;
        const g = this.spill;
        const f = b && g.v.sjo!.slag && flaate(g, g.v.sjo!.slag.du);
        if (!b || !f) return b ? this.sistSlag : null;
        const { s } = b;
        const antall = (side: 0 | 1) => s.skip.filter((x) => x.side === side && !x.ute).length;
        const maks = Math.max(
            ...([0, 1] as const).map((n) =>
                s.skip.reduce((m, x) => m + (x.side === n ? x.maks : 0), 0)
            )
        );
        const mot = motstander(g)!;
        return (this.sistSlag = {
            sted: mot.sted,
            mot: mot.navn,
            rover: !mot.admiral,
            ansikt: ansikt(f),
            admiral: f.admiral.navn,
            ordre: s.ordre,
            folk: [folk(s, 0) / maks, folk(s, 1) / maks],
            skip: [antall(0), antall(1)],
            vind: b.vind,
            styrke: s.styrke,
            knep: s.knep[0] && { slag: s.knep[0], navn: KNEP[s.knep[0]].navn },
            auto: b.auto,
            tid: b.tid,
            ferdig: s.ferdig ?? null,
            tekst: this.slagtekst && this.slagtekst.til > this.ur ? this.slagtekst.tekst : null,
            ny: g.v.sjo!.seire + g.v.sjo!.tap < 3,
        });
    }
    private sistSlag: SjoHud['slag'] = null;
}
