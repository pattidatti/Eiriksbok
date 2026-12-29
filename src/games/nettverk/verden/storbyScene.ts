// Storbyene på skjermen: en by eleven kan flytte seg rundt i, der husene kommer ett for ett når folk har det godt.
// Kameraet er det samme som på kartet, så det går i ett fra hele Europa og ned til boden på torget.
// Maleriet av byen lages i storbyTegn.ts, kartet over den står i storbyPlan.ts, og reglene i storby.ts.
import { type Byplan, mildt, type P } from '../byPlan';
import { langs } from '../byTegn';
import { tegnMaaker } from '../hansaEffekter';
import { tegnLapp, tegnSkip } from '../hansaTegn';
import { erSmal, erStaaende } from '../klasser';
import type { Punkt } from '../lerret';
import { BYGG, type ByggSt, type BySt, type Farkost, SILDVARER, TALL } from '../sild';
import { BYZOOM, glatt, ROEYK, SildScene, SKUDD } from '../sildScene';
import { tegnBygg, tegnSildvare } from '../sildTegn';
import { type Bymaleri, erBorte, erFjern, glemBymaleri, nyttBymaleri } from './bymaler';
import type { VerdenHud } from './hud';
import { erSyk } from './pest';
import { huset, husPaa } from './rival';
import { bydel, grunner, STORBYER, VERK, verkdef, type Verkslag, VERKSLAG } from './storby';
import { inneI, paaVann, STORPLAN, type Storplan } from './storbyPlan';
import {
    type Byutseende,
    type Hus,
    tegnBod,
    tegnBom,
    tegnDyr,
    tegnFlaate,
    tegnFolk,
    tegnHammer,
    tegnRing,
    tegnStillas,
    tegnVerk,
    TOPP,
    VERKSTED,
} from './storbyTegn';
import type { Verden } from './verden';

/** Størrelsen på byggene på tomtene, mot 2,9 i de vanlige byene. */
const BYGGST = 1.42;
/** Hvor langt ut og inn det går an å zoome i byen, i forhold til vanlig. */
const UT = 0.72;
const INN = 1.9;
/** Så mange kartenheter fra byen skipene og vognene kommer til syne i den. */
const INNSEILING = 170;
/** Så langt byen kan dras før bakken må tegnes på nytt, i piksler på skjermen. */
const KANT = 160;
const KLAER = ['#a8412a', '#2f5a68', '#6f8a55', '#c98a2c', '#7a4c6a'];

/** Rådene som handler om å bygge noe på en tomt. */
const BYGGRAAD = /\bbygg\b|plass til/i;

type Knute = { p: P; mot: number };

export abstract class StorbyScene extends SildScene<Verden> {
    private bybilder = new Map<string, Bymaleri>();
    /** Et hus som nettopp er kommet, og når. */
    private nyeHus: { p: Hus; t: number }[] = [];
    private husTid = 0;
    /** Plassen hvert skip og hver vogn har fått ved kaia og på torget. */
    private plasser = new Map<number, number>();
    private nett = new Map<string, Knute[]>();
    /** Byggverket eleven har trykket på. */
    protected verkvalg: Verkslag | null = null;
    private hoverVerk: Verkslag | null = null;

    // --- Kameraet ------------------------------------------------------------------------

    protected override plan(id: string): Byplan {
        return STORPLAN[id] ?? super.plan(id);
    }
    protected get storplan(): Storplan | undefined {
        return this.by ? STORPLAN[this.by] : undefined;
    }
    protected override get friBy() {
        return !!this.innMaal && !!this.storplan;
    }
    protected override get merkest() {
        return this.storplan?.merkest ?? super.merkest;
    }
    protected override get folkest() {
        return this.storplan ? 0.62 : 1;
    }
    protected override get zGrense(): [number, number] {
        return this.friBy ? [BYZOOM * UT, BYZOOM * INN] : super.zGrense;
    }
    protected override get dekket() {
        if (!this.storplan) return super.dekket;
        return !this.tur && this.flekk === 1 && this.zoomNaa > BYZOOM * UT * 0.94;
    }
    protected override bySkala(id = this.by ?? 'lubeck') {
        if (!STORPLAN[id]) return super.bySkala(id);
        const { w, h } = this.skjerm;
        const { width } = this.lerret;
        // Byen er like stor på alle skjermer. På en liten skjerm vises bare mindre av den
        const s = Math.max(0.6, Math.min(w / 1180, h / 800)) * (width / w);
        return { s, x: 0, y: 0 };
    }
    protected override bykrymp(st: number) {
        const vanlig = super.bykrymp(st);
        if (!this.storplan || !this.flekk) return vanlig;
        const fast = (this.merkest * this.bySkala().s) / (st * this.grunnskala * BYZOOM);
        return vanlig + (fast - vanlig) * this.flekk;
    }
    /** Fra byens egne enheter til kartet. */
    private tilKartet(x: number, y: number): Punkt {
        const b = this.spill.kart.by(this.by!);
        const [mx, my] = this.plan(this.by!).merke;
        const q = this.lite;
        return { x: b.x + (x - mx) * q, y: b.y + (y - my) * q };
    }
    protected override byTilSkjerm(x: number, y: number): Punkt {
        return this.storplan ? this.tilSkjerm(this.tilKartet(x, y)) : super.byTilSkjerm(x, y);
    }
    protected override klem(ox: number, oy: number, skala: number): Punkt | null {
        const plan = this.storplan;
        if (!plan || !this.innMaal || this.flukt) return null;
        const [x0, y0, x1, y1] = plan.felt;
        const [a, b] = [this.tilKartet(x0 + 70, y0 + 60), this.tilKartet(x1 - 70, y1 - 60)];
        // Kanten av byen kan dras inn til `foer` og `etter`, så ingenting blir liggende bak et kort
        const hold = (o: number, fra: number, til: number, foer: number, etter: number) => {
            const [min, max] = [etter - til * skala, foer - fra * skala];
            return min > max ? (min + max) / 2 : Math.max(min, Math.min(max, o));
        };
        const { width: w, height: h } = this.lerret;
        const k = w / this.skjerm.w;
        const smal = erSmal();
        const [, topp, , bunn] = this.ledigFlate();
        return {
            // På en stor skjerm ligger lista over varene til venstre
            x: hold(ox, a.x, b.x, smal ? 0 : 250 * k, w),
            y: smal
                ? hold(oy, a.y, b.y, (topp + 40) * k, Math.min(bunn + 60, this.skjerm.h) * k)
                : hold(oy, a.y, b.y, 0, h),
        };
    }
    protected override tilByen() {
        const plan = this.storplan;
        if (!plan) return super.tilByen();
        // Alle tomtene eleven har, skal helst synes
        const byen = this.spill.s.byer[this.by!];
        const vis = STORBYER[byen.id].tomter
            .slice(0, byen.tomter.length)
            // I en større by er det gatene og havna eleven kommer for å se
            .filter((t) => !byen.nivaa || t.del !== 'markene')
            .map((t) => t.p);
        const xx = vis.map((p) => p[0]);
        const yy = vis.map((p) => p[1]);
        const [x0, x1] = [Math.min(...xx) - 66, Math.max(...xx) + 66];
        const [y0, y1] = [Math.min(...yy) - 60, Math.max(...yy) + 60];
        const [v, t, hoyre, b] = this.ledigFlate();
        const smal = erSmal();
        const s = this.bySkala().s / (this.lerret.width / this.skjerm.w);
        const passer = Math.min((hoyre - v) / ((x1 - x0) * s), (b - t) / ((y1 - y0) * s));
        const z = BYZOOM * Math.max(smal ? 0.86 : 0.78, Math.min(1, passer));
        // Havna skal også synes når det er plass
        const kai = byen.nivaa ? plan.kaier[0] : undefined;
        const mx = kai ? (Math.min(x0, kai.x) + Math.max(x1, kai.x + kai.b)) / 2 : (x0 + x1) / 2;
        const my = kai ? (Math.min(y0, kai.y - 40) + Math.max(y1, kai.y + 60)) / 2 : (y0 + y1) / 2;
        this.sikt(mx, my, z);
    }
    /** Det kortene ikke dekker: venstre, topp, høyre, bunn i piksler på skjermen. */
    private ledigFlate() {
        const { w, h } = this.skjerm;
        // Kortene til høyre tar litt av plassen på en stor skjerm
        if (!erSmal()) return [262, 74, w - 130, h - 84];
        return erStaaende() ? [0, w < 640 ? 132 : 78, w, h - 290] : [236, 72, w, h - 50];
    }
    /** Lar kameraet gli til et sted i byen, midt i det ledige på skjermen. */
    private sikt(x: number, y: number, z = this.zoom) {
        const [v, t, hoyre, b] = this.ledigFlate();
        const k = this.lerret.width / this.skjerm.w;
        const p = this.tilKartet(x, y);
        const sk = this.grunnskala * z;
        const o = { x: ((v + hoyre) / 2) * k - p.x * sk, y: ((t + b) / 2) * k - p.y * sk };
        // Målet må ligge innenfor kantene, ellers rykker kameraet når det er framme
        const flukt = this.flukt;
        this.flukt = null;
        const fast = this.klem(o.x, o.y, sk) ?? o;
        this.flukt = flukt;
        this.flyTil(z, p, { x: fast.x + p.x * sk, y: fast.y + p.y * sk });
    }
    /** I starten glir kameraet én gang til tomta hånda peker på, hvis den ikke synes. */
    private visTomta(b: BySt) {
        if (this.spill.fri || this.flukt || this.ledPeker || !this.dekket) return;
        const p = this.peketil();
        if (!p || p.by !== b.id || p.til || this.vistTomt === p.tekst) return;
        this.vistTomt = p.tekst;
        if (!BYGGRAAD.test(p.tekst)) return;
        const plass = this.storplan!.tomter[this.raadtomt(b, p.tekst)];
        if (!plass) return;
        const q = this.byTilSkjerm(...plass);
        const [v, t, hoyre, u] = this.ledigFlate();
        if (q.x < v + 30 || q.x > hoyre - 30 || q.y < t + 48 || q.y > u - 26) this.sikt(...plass);
    }
    private vistTomt = '';
    override gaaInn(id: string) {
        this.verkvalg = null;
        super.gaaInn(id);
    }
    override gaaUt(zoom = 1) {
        this.verkvalg = this.hoverVerk = null;
        super.gaaUt(zoom);
    }
    override avbryt() {
        if (this.verkvalg && this.innMaal) {
            this.verkvalg = null;
            this.hudTid = 0;
            return;
        }
        super.avbryt();
    }

    // --- Trykk ---------------------------------------------------------------------------

    protected override tomtVed(p: Punkt): number | null {
        const plan = this.storplan;
        if (!plan) return super.tomtVed(p);
        const q = this.tilBy(p);
        const { width } = this.lerret;
        // Minst 44 piksler å treffe på, også når byen er liten på skjermen
        const halv = (22 * (width / this.skjerm.w)) / (this.lite * this.skala);
        const [bx, by] = [Math.max(60, halv), Math.max(48, halv)];
        let [best, naer]: [number | null, number] = [null, 9];
        for (let i = 0; i < this.spill.s.byer[this.by!].tomter.length; i++) {
            const [x, y] = plan.tomter[i];
            const d = Math.max(Math.abs(q.x - x) / bx, Math.abs(q.y - y) / by);
            if (d < 1 && d < naer) [best, naer] = [i, d];
        }
        return best;
    }
    private verkVed(p: Punkt): Verkslag | null {
        const id = this.by!;
        const q = this.tilBy(p);
        const { verk } = STORBYER[id];
        const g = this.spill;
        return (
            VERKSLAG.find((x) => {
                const v = verk[x];
                if (!v || (g.s.byer[id].nivaa < VERK[x].fra && !g.verktrinn(id, x))) return false;
                const [x0, , x1, y1] = VERKSTED[x];
                const topp = TOPP[x][g.verktrinn(id, x)];
                const [dx, dy] = [q.x - v[0], q.y - v[1]];
                // Selve huset, eller hammeren over det
                return (
                    (dx > x0 && dx < x1 && dy > -topp && dy < y1) ||
                    Math.hypot(dx, dy + topp + 14) < 26
                );
            }) ?? null
        );
    }
    protected override byTrykk(p: Punkt) {
        if (this.storplan) {
            const verk = this.tomtVed(p) === null ? this.verkVed(p) : null;
            const foer = this.verkvalg;
            this.verkvalg = null;
            if (verk) {
                this.tomt = this.boble = null;
                if (verk !== foer) this.verkvalg = verk;
                this.lyd.spill('velg');
                return;
            }
        }
        super.byTrykk(p);
    }
    protected override dra(p: Punkt) {
        this.hoverVerk =
            this.friBy && !this.ledPeker && this.tomtVed(p) === null ? this.verkVed(p) : null;
        super.dra(p);
        if (this.hoverVerk) this.lerret.style.cursor = 'pointer';
        else if (this.friBy && this.lerret.style.cursor === 'default')
            this.lerret.style.cursor = 'grab';
    }
    byggVerk() {
        if (!this.by || !this.verkvalg) return;
        if (!this.spill.byggVerk(this.by, this.verkvalg)) return this.nei();
        this.hudTid = 0;
    }

    // --- Det skjermen viser -----------------------------------------------------------------

    protected override byggvalg(b: BySt, plass: number) {
        const valg = super.byggvalg(b, plass);
        if (!STORBYER[b.id]) return valg;
        return valg.map((v) => ({ ...v, grunner: grunner(b, plass, v.slag) }));
    }
    protected override stedet(b: BySt, plass: number) {
        if (!STORBYER[b.id]) return {};
        const t = b.tomter[plass];
        return {
            bydel: bydel(b.id, STORBYER[b.id].tomter[plass].del),
            grunner: t ? grunner(b, plass, t.slag) : [],
            ingenting: this.ingentingHer(b, plass),
        };
    }
    /** Hvorfor ingen av byggene passer på denne tomta. */
    private ingentingHer(b: BySt, plass: number) {
        const { tomter, mur } = STORBYER[b.id];
        if (tomter[plass].del === 'markene')
            return 'Her er det plass til skog, åker og dyr. Det kan du ikke bygge ennå.';
        const kan = this.spill.kanBygge(b.id);
        if (kan.includes('fiske')) return 'Fiskerne må ligge ved vannet. Prøv en annen tomt.';
        if (kan.some((x) => x !== 'lager'))
            return `Skog og åker må ligge utenfor ${mur ? 'muren' : 'byen'}. Prøv en av tomtene der ute.`;
        return 'Her er det ikke noe å bygge ennå.';
    }
    protected verkhud(): VerdenHud['verk'] {
        const [by, slag] = [this.by, this.verkvalg];
        if (!by || !slag || !this.friBy) return null;
        const g = this.spill;
        const v = g.s.byer[by].verk?.[slag];
        const n = v?.trinn ?? 0;
        const { trinn, navn, tekst } = verkdef(by, slag);
        const [x, y] = STORBYER[by].verk[slag]!;
        const annet = g.iArbeid(by);
        return {
            slag,
            ...this.byTilSkjerm(x, y - 20),
            navn,
            tekst,
            trinn: trinn.map((t) => ({ navn: t.navn, gir: t.gir })),
            naa: n,
            pris: g.verkpris(by, slag),
            aar: trinn[n]?.aar ?? 0,
            del: v?.del ?? null,
            sek: v?.del === undefined ? 0 : this.verkSekunder(slag, v.del, !!v.tom),
            tom: !!v?.tom,
            opptatt: annet && annet !== slag ? verkdef(by, annet).navn : null,
        };
    }

    // --- Byen males ----------------------------------------------------------------------

    /** Hvor langt byen er kommet. Den vokser litt for hver vare folk får, ikke bare i store hopp. */
    private utseende(b: BySt): Byutseende {
        const n = Math.min(3, b.nivaa);
        const behov = this.spill.behov(b.id);
        const mett = behov.length
            ? behov.reduce((s, x) => s + Math.min(1, x.antall / x.maal), 0) / behov.length
            : 0;
        const mellom = (l: number[]) => l[n] + ((l[n + 1] ?? l[n]) - l[n]) * mett * 0.75;
        const bygd = b.tomter.filter(Boolean).length / STORBYER[b.id].tomter.length;
        // Etter pesten står mange hus tomme og blir revet. De bygges opp igjen når folk kommer tilbake
        const { syk, etter } = this.spill.v.pest!;
        const igjen = b.id in syk ? 0.8 : b.id in etter ? 0.72 : 1;
        return {
            hus: Math.min(1, mellom([0.13, 0.36, 0.64, 0.92]) + bygd * 0.08) * igjen,
            stein: mellom([0.04, 0.22, 0.55, 0.88]),
            tomter: b.tomter.length,
            mur: this.spill.verktrinn(b.id, 'mur'),
        };
    }
    private bybildet(id: string) {
        const b = this.spill.s.byer[id];
        // På skjermer med mange punkter holder det med litt grovere bakke
        const skala = this.bySkala(id).s;
        const har = this.bybilder.get(id);
        if (har?.skala === skala && !erBorte(har)) return har;
        const px = Math.min(skala * 1.3, this.lett ? 0.95 : 1.25);
        if (har) glemBymaleri(har);
        const ny = nyttBymaleri(id, px, this.utseende(b));
        ny.skala = skala;
        // Et maleri tar mye plass i minnet, så bare de siste byene blir tatt vare på
        this.bybilder.delete(id);
        this.bybilder.set(id, ny);
        for (const [k, v] of this.bybilder)
            if (this.bybilder.size > 3 && k !== this.by) {
                glemBymaleri(v);
                this.bybilder.delete(k);
            }
        return ny;
    }
    protected override malNeste() {
        const id = this.maleKo[0];
        if (this.maleSmaa.length || !STORPLAN[id] || !this.spill.s.byer[id])
            return super.malNeste();
        const bilde = this.bybildet(id);
        if (bilde.ferdig || bilde.steg()) this.maleKo.shift();
    }
    /** Når kartet ligger stille, males byen midt på skjermen, så den er klar når eleven vil inn. */
    protected override etterBilde() {
        super.etterBilde();
        if (this.innMaal || this.maleKo.length || this.roligSiden < 0.8 || this.zoomNaa < 0.95)
            return;
        const { x, y } = this.fraSkjerm(0.5, 0.5);
        const langt = (b: Punkt) => Math.hypot(b.x - x, b.y - y);
        const by = this.spill.byer
            .filter((b) => STORPLAN[b.id])
            .map((b) => ({ id: b.id, l: langt(this.spill.kart.by(b.id)) }))
            .reduce((a, b) => (b.l < a.l ? b : a));
        if (by.l < 260 && !this.bybilder.get(by.id)?.ferdig) this.maleKo.push(by.id);
    }
    protected override hentBykart(id: string) {
        if (!STORPLAN[id]) return super.hentBykart(id);
        this.bybildet(id);
        return null;
    }
    /** Er byen ikke malt ennå når kameraet er framme, ligger det pergament over til den er klar. */
    protected override tegn() {
        const bilde = this.storplan && this.innMaal ? this.bybildet(this.by!) : null;
        const venter = !!bilde && !bilde.ferdig;
        if (venter) {
            const fra = performance.now();
            while (!bilde.steg() && !erFjern(bilde) && performance.now() - fra < 14);
            if (!bilde.ferdig) this.flekk = 0;
        }
        super.tegn();
        const framme = venter && this.zoomNaa > BYZOOM * 0.4;
        this.sloer += framme ? (this.ur < 0.5 ? 1 : this.dt * 6) : -this.dt * 2.5;
        this.sloer = Math.max(0, Math.min(1, this.sloer));
        if (this.sloer) this.pergament(this.sloer);
    }
    private sloer = 0;
    private get bymalt() {
        return !!this.by && !!this.bybilder.get(this.by)?.ferdig;
    }
    /** Er merket på kartet selve kirken som bygges i byen, blekner det bort på vei inn. */
    protected override merke(b: BySt) {
        const plan = this.by === b.id ? this.storplan : undefined;
        if (!plan?.merkeErKirke || !this.flekk) return super.merke(b);
        if (this.flekk === 1) return;
        const c = this.c;
        c.save();
        c.globalAlpha *= 1 - this.flekk;
        super.merke(b);
        c.restore();
    }

    /** Husene kommer ett for ett mens eleven ser på. */
    private byggUt(bilde: Bymaleri, b: BySt) {
        if (this.ur < this.husTid) return;
        const ut = this.utseende(b);
        this.husTid = this.ur + (this.rolig ? 0 : 0.14);
        // Er mye endret siden sist, tas det meste med en gang
        const mye = Math.abs(ut.hus * bilde.hus.length - bilde.antall) > 60 ? 12 : 1;
        const nye = bilde.voks(ut, mye);
        if (!nye) return void (this.husTid = this.ur + 0.8);
        if (this.rolig || mye > 1) return;
        for (const { p, ny } of nye) if (ny) this.nyeHus.push({ p, t: this.ur });
    }

    protected override tegnBykart(dt: number) {
        const plan = this.storplan;
        if (!plan) return super.tegnBykart(dt);
        if (!this.bymalt) return;
        const { c, spill: g } = this;
        const id = this.by!;
        const b = g.s.byer[id];
        const px = this.lite * this.skala;
        const bilde = this.bybildet(id);
        this.byggUt(bilde, b);
        this.visTomta(b);
        // Trinnvis, så bildet kan gjenbrukes mens snøen legger seg
        const vinter = mildt(this.storplan!) ? 0 : Math.round(this.vinter * 20) / 20;
        // Mens zoomen går, er hvert bilde i ny størrelse, og da er det ingenting å ta vare på
        const zoomer = this.skala !== this.sistSkala;
        this.sistSkala = this.skala;
        this.kantIBakken = false;
        if (this.dekket && !zoomer) this.bakkeISkjermen(bilde, vinter);
        this.iByen();
        if (!this.dekket || zoomer) {
            c.imageSmoothingEnabled = !(zoomer && this.lett);
            this.bakken(bilde, vinter);
            c.imageSmoothingEnabled = true;
        }
        if (erSyk(g, id)) {
            // Lyset blir mørkt og kaldt over gatene. Byggene eleven bruker, er like tydelige
            const [x0, y0, x1, y1] = plan.felt;
            c.fillStyle = `rgba(42,28,64,${0.3 * this.flekk})`;
            c.fillRect(x0 - 900, y0 - 900, x1 - x0 + 1800, y1 - y0 + 1800);
        }
        this.fxBy.tegnUnder(c, dt, px);
        this.stoev();
        this.dyrene(bilde.dyr, px);
        this.torget(b, plan, px);
        this.folk(id, dt);
        this.barna(b, plan, px);
        this.tegnBaerere(dt);
        this.havn(id, px);
        c.restore();
    }
    /** Byen i den årstida det er. Vinteren glir inn over sommeren. */
    private bakken(bilde: Bymaleri, vinter: number) {
        const c = this.c;
        const { x0, y0, x1, y1 } = bilde.u;
        if (this.dekket) {
            c.fillStyle = '#c9b680';
            c.save();
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.fillRect(0, 0, c.canvas.width, c.canvas.height);
            c.restore();
            const v = bilde.vidde;
            c.drawImage(bilde.utenom, v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
            if (vinter) {
                c.fillStyle = `rgba(226,234,240,${0.42 * vinter})`;
                c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
            }
        }
        const a = c.globalAlpha;
        const mal = (slag: 'l' | 'vinter') => {
            c.drawImage(bilde[slag], x0, y0, x1 - x0, y1 - y0);
            if (!bilde.flekker?.length) return;
            // Husene som er kommet siden byen ble malt
            const k = (x1 - x0) / (bilde[slag] as ImageBitmap).width;
            for (const f of bilde.flekker) {
                const l = f[slag];
                if (l) c.drawImage(l, x0 + f.x * k, y0 + f.y * k, l.width * k, l.height * k);
            }
        };
        if (vinter < 1) mal('l');
        if (!vinter) return;
        c.globalAlpha = a * vinter;
        mal('vinter');
        c.globalAlpha = a;
    }
    /**
     * Bakken fyller hele skjermen, og er det dyreste som tegnes. Sommeren og vinteren ligger derfor
     * ferdig i riktig størrelse, med god kant rundt skjermen, så byen kan dras uten å males på nytt.
     */
    private bredBakke(bilde: Bymaleri, vinter: 0 | 1) {
        const { width: w, height: h } = this.lerret;
        const kant = Math.round(KANT * this.dpr);
        const f = (this.bred[vinter] ??= {
            l: document.createElement('canvas'),
            k: '',
            ox: 0,
            oy: 0,
        });
        const k = [bilde.id, bilde.utgave, this.skala, w, h].join();
        if (f.k === k && Math.max(Math.abs(this.ox - f.ox), Math.abs(this.oy - f.oy)) <= kant)
            return f;
        [f.k, f.ox, f.oy] = [k, this.ox, this.oy];
        if (f.l.width !== w + kant * 2) f.l.width = w + kant * 2;
        if (f.l.height !== h + kant * 2) f.l.height = h + kant * 2;
        const c = this.c;
        this.c = f.l.getContext('2d', { alpha: false })!;
        this.c.setTransform(this.skala, 0, 0, this.skala, this.ox + kant, this.oy + kant);
        this.iByen();
        this.bakken(bilde, vinter);
        this.c.restore();
        this.c = c;
        return f;
    }
    private bakkeISkjermen(bilde: Bymaleri, vinter: number) {
        const { width: w, height: h } = this.lerret;
        const kant = Math.round(KANT * this.dpr);
        const legg = (c: CanvasRenderingContext2D) => {
            c.save();
            c.setTransform(1, 0, 0, 1, 0, 0);
            for (const v of [0, 1] as const) {
                if (vinter === 1 - v) continue;
                const f = this.bredBakke(bilde, v);
                c.globalAlpha = v ? vinter : 1;
                c.drawImage(
                    f.l,
                    Math.round(this.ox - f.ox - kant),
                    Math.round(this.oy - f.oy - kant)
                );
            }
            c.restore();
        };
        this.kantIBakken = this.iRo();
        if (!this.kantIBakken) return legg(this.c);
        // Helt i ro ligger de mørke kantene ferdig på også
        const c = this.c;
        const f = (this.fast ??= { l: document.createElement('canvas'), k: '' });
        const k = [bilde.id, bilde.utgave, vinter, this.skala, this.ox, this.oy, w, h].join();
        if (f.k !== k) {
            f.k = k;
            if (f.l.width !== w) f.l.width = w;
            if (f.l.height !== h) f.l.height = h;
            this.c = f.l.getContext('2d', { alpha: false })!;
            legg(this.c);
            super.kanter();
            this.c = c;
        }
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(f.l, 0, 0);
        c.restore();
    }
    private bred: { l: HTMLCanvasElement; k: string; ox: number; oy: number }[] = [];
    private fast: { l: HTMLCanvasElement; k: string } | null = null;
    private sistSkala = 0;
    /** Kantene ligger alt i bakken når den er tatt vare på. */
    private kantIBakken = false;
    protected override kanter() {
        if (!this.kantIBakken || !this.dekket) super.kanter();
    }
    /** Støvet når et nytt hus blir satt opp. */
    private stoev() {
        const c = this.c;
        this.nyeHus = this.nyeHus.filter(({ p, t }) => {
            const u = (this.ur - t) / 0.7;
            if (u >= 1) return false;
            c.fillStyle = `rgba(255,248,226,${0.8 * (1 - u)})`;
            for (let k = 0; k < 6; k++) {
                const a = k * 1.05 + p.x;
                c.beginPath();
                c.arc(
                    p.x + Math.cos(a) * (8 + u * 16),
                    p.y - 8 + Math.sin(a) * (5 + u * 9),
                    7 * (1 - u * 0.5),
                    0,
                    7
                );
                c.fill();
            }
            return true;
        });
    }
    private dyrene(dyr: P[], px: number) {
        const c = this.c;
        const sauer = this.by === 'london' || this.by === 'boston' || this.by === 'visby';
        for (const [i, [x, y]] of dyr.entries()) {
            const gaa = this.rolig ? 0 : Math.sin(this.ur * 0.13 + i * 2.1) * 13;
            c.save();
            c.translate(x + gaa, y);
            if (Math.cos(this.ur * 0.13 + i * 2.1) > 0) c.scale(-1, 1);
            tegnDyr(c, sauer || (i > 4 && i < 8) ? 'sau' : 'ku', px);
            c.restore();
        }
    }
    /** Boder på torget, én for hver vare som er til salgs i byen akkurat nå. */
    private torget(b: BySt, plan: Storplan, px: number) {
        const c = this.c;
        const [x, y] = plan.torg;
        const varer = this.spill
            .bydata(b.id)
            .marked.map((m) => m.vare)
            .filter((v) => b.lager[v] > 0);
        varer.slice(0, 8).forEach((v, i) => {
            c.save();
            c.translate(x - 78 + (i % 4) * 40, y - 20 + ((i / 4) | 0) * 38);
            tegnBod(c, v, SILDVARER.indexOf(v), px);
            c.restore();
        });
    }
    private barna(b: BySt, plan: Storplan, px: number) {
        if (this.rolig || this.vinter > 0.6) return;
        const c = this.c;
        const [x, y] = plan.torg;
        for (let i = 0; i < b.nivaa + 1; i++) {
            const a = this.ur * 1.5 + i * 0.7 + Math.sin(this.ur * 0.6 + i) * 0.4;
            c.save();
            c.translate(
                x + 78 + Math.cos(a) * 17,
                y + 16 + Math.sin(a) * 9 - Math.abs(Math.sin(this.ur * 9 + i)) * 2.5
            );
            tegnFolk(c, KLAER[(i + 1) % 5], px, true);
            c.restore();
        }
    }
    protected override person(x: number, y: number, farge: string, i: number) {
        if (!this.storplan) return super.person(x, y, farge, i);
        const c = this.c;
        c.save();
        c.translate(x, y - (this.rolig ? 0 : Math.abs(Math.sin(this.ur * 6 + i)) * 1.4));
        tegnFolk(c, farge, this.lite * this.skala);
        c.restore();
    }
    protected override folketall(b: BySt) {
        // Når pesten er i byen, er gatene nesten tomme
        if (STORPLAN[b.id] && erSyk(this.spill, b.id)) return 4;
        return STORPLAN[b.id]
            ? (this.lett ? 8 : 12) + b.nivaa * (this.lett ? 6 : 10)
            : super.folketall(b);
    }
    protected override torgsted(id: string) {
        const t = super.torgsted(id);
        // Ved siden av bodene, ikke foran dem
        return t && STORPLAN[id] ? { ...t, x: t.x - 122, y: t.y - 8 } : t;
    }
    protected override gangveier(id: string) {
        if (!STORPLAN[id]) return super.gangveier(id);
        let v = this.gang.get(id);
        if (!v) {
            // Bare inne i byen og over broene. Går gata ut av byen, stopper folk der
            const { gater, by, broer = [] } = STORPLAN[id];
            const paaBro = (x: number, y: number) =>
                broer.some(
                    ({ a, b }) =>
                        Math.hypot(a[0] - x, a[1] - y) + Math.hypot(b[0] - x, b[1] - y) <
                        Math.hypot(a[0] - b[0], a[1] - b[1]) + 8
                );
            v = [];
            for (const g of gater) {
                let bit: ReturnType<typeof langs> = [];
                for (const p of [...langs(g.p, 8), null]) {
                    if (p && (inneI(by, p.x, p.y) || paaBro(p.x, p.y))) bit.push(p);
                    else {
                        if (bit.length > 12) v.push(bit);
                        bit = [];
                    }
                }
            }
            this.gang.set(id, v);
        }
        return v;
    }

    // --- Veiene varene bæres ----------------------------------------------------------------

    /** Punktene i gatene, med den korteste veien til havna eller torget fra hvert av dem. */
    private gatenett(id: string, til: 'havn' | 'torg' = 'havn'): Knute[] {
        let n = this.nett.get(id + til);
        if (n) return n;
        const plan = STORPLAN[id];
        const rekker = plan.gater.map((g) => langs(g.p, 15));
        const p = rekker.flat();
        const ved: number[][] = p.map(() => []);
        let fra = 0;
        for (const r of rekker) {
            for (let i = 1; i < r.length; i++) {
                ved[fra + i].push(fra + i - 1);
                ved[fra + i - 1].push(fra + i);
            }
            fra += r.length;
        }
        // Punktene legges i ruter, så hvert punkt bare sammenlignes med dem som ligger nær
        const rute = (x: number, y: number) => `${Math.floor(x / 17)},${Math.floor(y / 17)}`;
        const ruter = new Map<string, number[]>();
        p.forEach((a, i) => {
            const k = rute(a.x, a.y);
            const r = ruter.get(k);
            if (r) r.push(i);
            else ruter.set(k, [i]);
        });
        p.forEach((a, i) => {
            const naer: number[] = [];
            for (const dx of [-17, 0, 17])
                for (const dy of [-17, 0, 17])
                    for (const j of ruter.get(rute(a.x + dx, a.y + dy)) ?? [])
                        if (i !== j && Math.hypot(a.x - p[j].x, a.y - p[j].y) < 17) naer.push(j);
            ved[i].push(...naer.sort((x, y) => x - y));
        });
        const naermest = this.nesteKnute(p, plan[til]);
        const langt = p.map(() => Infinity);
        n = p.map((q) => ({ p: [q.x, q.y] as P, mot: -1 }));
        langt[naermest] = 0;
        const ko = [naermest];
        while (ko.length) {
            const i = ko.shift()!;
            for (const j of ved[i]) {
                const l = langt[i] + Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y);
                if (l >= langt[j] - 0.01) continue;
                langt[j] = l;
                n[j].mot = i;
                ko.push(j);
            }
        }
        this.nett.set(id + til, n);
        return n;
    }
    private nesteKnute(p: { x: number; y: number }[], [x, y]: P) {
        let [best, naer] = [0, Infinity];
        p.forEach((q, i) => {
            const d = Math.hypot(q.x - x, q.y - y);
            if (d < naer) [best, naer] = [i, d];
        });
        return best;
    }
    protected override baeresti(id: string, plass: number): P[] {
        if (!STORPLAN[id]) return super.baeresti(id, plass);
        const n = this.gatenett(id);
        const [x, y] = STORPLAN[id].tomter[plass];
        const sti: P[] = [[x, y + 26]];
        const p = n.map((k) => ({ x: k.p[0], y: k.p[1] }));
        for (let i = this.nesteKnute(p, sti[0]); i >= 0; i = n[i].mot) sti.push(n[i].p);
        return sti;
    }

    // --- Havna og veiene inn ------------------------------------------------------------------

    /** Hvor langt fra byen farkosten er, og om den er på vei inn. Null når den er ute på kartet. */
    private inne(id: string, f: Farkost, lengde: number) {
        if (f.kai > 0) return f.fra === id ? { u: 1, inn: true } : null;
        if (f.til === id && lengde - f.d < INNSEILING)
            return { u: 1 - (lengde - f.d) / INNSEILING, inn: true };
        if (f.fra === id && f.d < INNSEILING) return { u: 1 - f.d / INNSEILING, inn: false };
        return null;
    }
    /** Veien vognene kommer inn, fra øst eller vest. Finnes den ikke i planen, letes den fram i gatene. */
    private vogvei(id: string, ost: boolean): P[] {
        const plan = STORPLAN[id];
        if (plan.veier) return plan.veier[ost ? 1 : 0];
        const k = `${id}${ost}`;
        let vei = this.veier.get(k);
        if (!vei) {
            const n = this.gatenett(id, 'torg');
            const ute = n.filter((q) => q.mot >= 0 && !inneI(plan.by, ...q.p));
            const side = (q: Knute) => (ost ? q.p[0] : -q.p[0]);
            const start = (ute.length ? ute : n).reduce((a, q) => (side(q) > side(a) ? q : a));
            vei = [];
            for (let i = n.indexOf(start); i >= 0; i = n[i].mot) vei.push(n[i].p);
            vei.reverse();
            this.veier.set(k, vei);
        }
        return vei;
    }
    private veier = new Map<string, P[]>();
    protected override havn(id: string, px: number) {
        const plan = STORPLAN[id];
        if (!plan) return super.havn(id, px);
        const { c, spill: g } = this;
        this.paaKai = [];
        const her = new Set<number>();
        let laster = false;
        for (const r of g.s.ruter) {
            if (r.a !== id && r.b !== id) continue;
            const { lengde } = g.vei(r.slag, r.a, r.b);
            const sjo = r.slag === 'sjo';
            const steder = sjo ? plan.skip : plan.vogner;
            for (const f of r.farkoster) {
                const v = this.inne(id, f, lengde);
                if (!v) continue;
                let n = this.plasser.get(f.id);
                if (n === undefined) {
                    const tatt = new Set(
                        g.s.ruter
                            .filter((x) => (x.slag === 'sjo') === sjo)
                            .flatMap((x) => x.farkoster.map((y) => this.plasser.get(y.id)))
                    );
                    n = steder.findIndex((_, i) => !tatt.has(i));
                    if (n < 0) continue;
                    this.plasser.set(f.id, n);
                }
                her.add(f.id);
                const vei = sjo
                    ? plan.innseiling
                    : [...this.vogvei(id, this.oster(id, r.a === id ? r.b : r.a))].reverse();
                const p = langsMed([...vei, steder[n]], glatt2(v.u));
                const snu = (v.inn ? 1 : -1) * (p.dx < 0 ? -1 : 1);
                const ligger = v.u === 1;
                if (ligger) this.paaKai.push({ x: p.x, y: p.y, id: f.id });
                if (ligger && sjo) laster = true;
                c.save();
                c.globalAlpha = this.flekk * Math.min(1, v.u * 6);
                c.translate(
                    p.x,
                    p.y + (this.rolig || !sjo ? 0 : Math.sin(this.ur * 1.6 + f.id) * 1.6)
                );
                if (sjo) {
                    c.scale(1.2 * (ligger ? -1 : snu), 1.2);
                    tegnSkip(c, SKUDD[f.id % SKUDD.length], 'kogge', px * 1.2);
                } else {
                    c.scale(0.95, 0.95);
                    if (plan.ferge && paaVann(plan, p.x, p.y)) tegnFlaate(c);
                    this.vogn(ligger ? 1 : snu, ligger ? 0 : v.u * 700, px * 0.95);
                }
                c.restore();
            }
        }
        for (const n of this.plasser.keys()) if (!her.has(n)) this.plasser.delete(n);
        this.laster = laster;
    }
    private laster = false;
    /** Ligger byen øst for denne? Da kommer vognene gjennom porten i nord. */
    private oster(id: string, annen: string) {
        const { kart } = this.spill;
        return kart.by(annen).x > kart.by(id).x + 30;
    }

    // --- Byggene og de store byggverkene ----------------------------------------------------

    protected override tegnTomter(dt: number) {
        const plan = this.storplan;
        if (!plan) return super.tegnTomter(dt);
        if (!this.bymalt) return;
        const c = this.c;
        const id = this.by!;
        const b = this.spill.s.byer[id];
        const px = this.lite * this.skala;
        this.iByen();
        // Bare det som synes på skjermen blir tegnet
        const { width: w, height: h } = this.lerret;
        const m = c.getTransform();
        const synes = ([x, y]: P) => {
            const [sx, sy] = [x * m.a + m.e, y * m.d + m.f];
            return sx > -90 * m.a && sx < w + 90 * m.a && sy > -90 * m.d && sy < h + 120 * m.d;
        };
        const ting: { y: number; mal: () => void }[] = [];
        b.tomter.forEach((t, i) => {
            const p = plan.tomter[i];
            if (synes(p)) ting.push({ y: p[1] + 24, mal: () => this.tegnTomt(b, t, i, px) });
        });
        for (const slag of VERKSLAG) {
            const p = STORBYER[id].verk[slag];
            if (p) ting.push({ y: p[1], mal: () => this.verket(b, slag, p, px) });
        }
        ting.sort((x, y) => x.y - y.y);
        for (const t of ting) t.mal();
        this.pipene(id);
        this.paaTorget(id, px);
        for (const slag of VERKSLAG) this.verkmerke(b, slag, px);
        if (plan.innseiling.length && !this.rolig && !this.spill.storm && this.vinter < 0.5)
            // Måkene kretser over skipene
            tegnMaaker(c, this.ur, [
                [plan.skip[0][0], plan.skip[0][1], 130, 0.2],
                [...plan.skip[plan.skip.length - 1], 110, 0.17],
            ]);
        this.fxBy.tegnOver(c, dt);
        c.restore();
    }
    private verket(b: BySt, slag: Verkslag, [x, y]: P, px: number) {
        const c = this.c;
        const g = this.spill;
        const v = b.verk?.[slag];
        const trinn = v?.trinn ?? 0;
        const valgt = this.verkvalg === slag;
        c.save();
        c.translate(x, y);
        if (slag !== 'mur' && (valgt || this.hoverVerk === slag)) {
            const [x0, , x1] = VERKSTED[slag];
            c.beginPath();
            c.ellipse((x0 + x1) / 2, 2, (x1 - x0) / 2 + 6, 21, 0, 0, 7);
            c.fillStyle = valgt ? 'rgba(255,201,40,.75)' : 'rgba(255,244,200,.7)';
            c.fill();
        }
        if (v?.del !== undefined) tegnStillas(c, b.id, slag, trinn, v.del, px);
        else tegnVerk(c, b.id, slag, trinn, px);
        if (slag === 'kran' && trinn) tegnBom(c, b.id, trinn, this.ur, this.laster && !this.rolig);
        c.restore();
        if (v?.del === undefined) return;
        // Arbeidere som går fram og tilbake foran stillaset
        for (let i = 0; i < 4; i++) {
            const u = this.rolig ? i * 16 : Math.sin(this.ur * (0.5 + i * 0.13) + i * 1.9) * 38;
            this.person(x + u, y + 11 + (i % 2) * 4, '#8c6b35', i);
        }
        if (g.s.tid && !this.pause && Math.random() < 0.02) this.lyd.spill('laget', 0.12);
    }
    /** Hammeren som viser at noe stort kan bygges, eller hvor langt arbeidet er kommet. */
    private verkmerke(b: BySt, slag: Verkslag, px: number) {
        const p = STORBYER[b.id].verk[slag];
        if (!p) return;
        const c = this.c;
        const g = this.spill;
        const del = b.verk?.[slag]?.del;
        const kan = g.kanVerk(b.id, slag);
        if (!kan && del === undefined) return;
        const raad = del !== undefined || g.s.mark >= g.verkpris(b.id, slag)!;
        const gynge = this.rolig || !raad || del !== undefined ? 0 : Math.sin(this.ur * 2.4) * 2.5;
        const topp = TOPP[slag][b.verk?.[slag]?.trinn ?? 0] + 14;
        c.save();
        c.translate(p[0], p[1] - topp + (del === undefined ? gynge : 0));
        c.globalAlpha *= raad ? 1 : 0.62;
        tegnHammer(c, px, this.verkvalg === slag || this.hoverVerk === slag);
        if (del !== undefined) {
            c.beginPath();
            c.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * del);
            c.strokeStyle = '#1d8a4e';
            c.lineWidth = 5;
            c.stroke();
        }
        c.restore();
    }
    /** Røyk fra pipene i husene. Mer når det er kaldt. */
    private pipene(id: string) {
        if (this.rolig || this.lett) return;
        const bilde = this.bybildet(id);
        const c = this.c;
        const n = Math.min(14, bilde.antall / 9);
        for (let i = 0; i < n; i++) {
            const { x, y } = bilde.hus[(i * 9) % bilde.antall];
            for (let k = 0; k < 2; k++) {
                const f = (this.ur * 0.22 + k / 2 + i * 0.37) % 1;
                c.beginPath();
                c.arc(x + 4 + f * 9, y - 32 - f * 26, 2.4 + f * 5, 0, 7);
                c.fillStyle = `rgba(255,252,244,${(0.3 + this.vinter * 0.35) * (1 - f)})`;
                c.fill();
            }
        }
    }

    /** Tomta hånda skal peke på: den beste for det rådet handler om. */
    private raadtomt(b: BySt, tekst: string) {
        const g = this.spill;
        const kan = g.kanBygge(b.id);
        const slag =
            kan.find((x) => tekst.toLowerCase().includes(BYGG[x].navn.toLowerCase())) ??
            kan.find((x) => g.besteTomt(b.id, x) >= 0 && !g.antall(b.id, x));
        return slag ? g.besteTomt(b.id, slag) : b.tomter.indexOf(null);
    }
    protected override tegnTomt(b: BySt, t: ByggSt | null, i: number, px: number) {
        if (!STORPLAN[b.id]) return super.tegnTomt(b, t, i, px);
        const c = this.c;
        const [x, y] = STORPLAN[b.id].tomter[i];
        const valgt = this.tomt === i;
        const hover = this.hoverTomt === i;
        c.save();
        c.translate(x, y);
        if (valgt || hover) {
            c.beginPath();
            c.roundRect(-57, -41, 114, 86, 14);
            c.strokeStyle = valgt ? '#ffc928' : 'rgba(255,244,200,.95)';
            c.lineWidth = 5;
            c.stroke();
        }
        if (!t) {
            const s = hover ? 1.14 : 1;
            c.scale(s, s);
            c.beginPath();
            c.arc(0, 2, 16, 0, 7);
            c.fillStyle = '#fffaf0';
            c.fill();
            c.strokeStyle = '#6b431c';
            c.lineWidth = 2.4;
            c.stroke();
            c.beginPath();
            c.moveTo(-7.5, 2);
            c.lineTo(7.5, 2);
            c.moveTo(0, -5.5);
            c.lineTo(0, 9.5);
            c.lineWidth = 4;
            c.stroke();
            const p = this.verkvalg ? null : this.peketil();
            if (p?.by === b.id && !p.til && BYGGRAAD.test(p.tekst))
                if (this.raadtomt(b, p.tekst) === i) this.haand(4, 8, 1.1);
            c.restore();
            return;
        }
        const alder = this.ur - (this.byggTid.get(`${b.id}${i}`) ?? -9);
        const jobber = t.del !== null && !this.pause;
        const fall = this.rolig ? 1 : Math.min(1, alder / 0.35);
        const pust = jobber && !this.rolig ? Math.sin(this.ur * 7 + i) * 0.012 : 0;
        const st = 1 + (t.trinn - 1) * 0.09;
        c.save();
        c.translate(0, -(1 - fall) * 50 + 9);
        c.globalAlpha *= 0.25 + 0.75 * fall;
        c.scale((1 - pust) * st, (1 + pust) * st);
        tegnBygg(c, t.slag, px, BYGGST, t.trinn);
        c.restore();
        if (t.slag === 'rivalhus') {
            this.vimpel(b.id, i, px);
            return c.restore();
        }
        for (let k = 1; k < t.trinn; k++) this.flagg(-50 + (k - 1) * 13, 0, 0.6);
        const royk = ROEYK[t.slag];
        if (royk && jobber && !this.rolig)
            for (const [a, o] of royk)
                for (let k = 0; k < 3; k++) {
                    const f = (this.ur * 0.45 + k / 3 + o) % 1;
                    c.beginPath();
                    c.arc(a / 2 + Math.sin(f * 5 + k) * 4 + f * 9, -27 - f * 36, 4 + f * 9, 0, 7);
                    c.fillStyle = `rgba(255,252,244,${0.6 * (1 - f)})`;
                    c.fill();
                }
        const { ut } = BYGG[t.slag];
        if (ut) {
            const ny = this.ur - (this.byggTid.get(`${b.id}${i}ut`) ?? -9);
            const s = this.rolig ? 1 : 1 + 0.3 * Math.max(0, 1 - ny * 4);
            c.save();
            c.translate(43, 27);
            c.scale(s, s);
            tegnRing(c, ut, px);
            if (t.del !== null) {
                c.beginPath();
                c.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * t.del);
                c.strokeStyle = '#e39a1c';
                c.lineWidth = 3;
                c.stroke();
            }
            c.restore();
        }
        if (t.del === null && t.stille > 0.8)
            t.mangler.forEach((v, n) => {
                c.save();
                c.translate((n - (t.mangler.length - 1) / 2) * 31, -50);
                c.scale(0.8, 0.8);
                tegnLapp(c, 34, false, n === (t.mangler.length - 1) >> 1, px * 0.8);
                tegnSildvare(c, v, 11.5);
                c.restore();
            });
        c.restore();
    }
    /** Flagget til handelshuset som eier huset, og varen de selger der. */
    private vimpel(by: string, plass: number, px: number) {
        const x = husPaa(this.spill, by, plass);
        if (!x) return;
        const c = this.c;
        const { farge } = huset(x.r.id);
        const vei = this.rolig ? 0 : Math.sin(this.ur * 2.6 + plass);
        c.beginPath();
        c.moveTo(0, -30);
        c.lineTo(0, -58);
        c.strokeStyle = '#4a2c12';
        c.lineWidth = 2.6;
        c.stroke();
        c.beginPath();
        c.moveTo(0, -58);
        c.quadraticCurveTo(12, -62 + vei * 3, 27, -56 + vei * 2);
        c.lineTo(20, -50 + vei * 2);
        c.lineTo(27, -43 + vei * 2);
        c.quadraticCurveTo(12, -48 + vei * 3, 0, -43);
        c.closePath();
        c.fillStyle = farge;
        c.fill();
        c.lineWidth = 1.6;
        c.stroke();
        c.save();
        c.translate(43, 27);
        c.globalAlpha *= x.h.ro ? 0.45 : 1;
        tegnRing(c, x.h.vare, px);
        c.restore();
        if (!x.h.krig) return;
        c.save();
        c.translate(0, -76 + vei * 1.5);
        tegnLapp(c, 30, true, true, px);
        this.tekst('!', 0, 1, 24, '#a01414', 800);
        c.restore();
    }
    /** Sekunder igjen av et trinn som bygges, til skjermen. */
    protected verkSekunder(slag: Verkslag, del: number, tom: boolean) {
        const n = this.spill.verktrinn(this.by!, slag);
        const aar = VERK[slag].trinn[n].aar * (1 - del) * (tom ? 2 : 1);
        return Math.ceil((aar * TALL.aar) / this.tempo);
    }
}

const glatt2 = (u: number) => glatt(0.5 + u / 2) * 2 - 1;
/** Et punkt langs en strek, der `u` går fra 0 til 1, og hvilken vei den går der. */
function langsMed(p: P[], u: number) {
    let l = 0;
    const biter = p.slice(1).map((q, i) => {
        const d = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]);
        l += d;
        return d;
    });
    let rest = l * Math.max(0, Math.min(1, u));
    for (const [i, d] of biter.entries()) {
        if (rest > d && i < biter.length - 1) {
            rest -= d;
            continue;
        }
        const [a, b] = [p[i], p[i + 1]];
        const v = Math.min(1, rest / (d || 1));
        return { x: a[0] + (b[0] - a[0]) * v, y: a[1] + (b[1] - a[1]) * v, dx: b[0] - a[0] };
    }
    return { x: p[0][0], y: p[0][1], dx: 1 };
}
