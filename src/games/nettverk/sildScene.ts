// Tegner «Sild og salt» og tar imot trykk. To nivåer: kartet, der eleven drar veier mellom byene,
// og bykartet, der det bygges. Reglene står i sild.ts.
import { createArcadeSynth } from '../../components/microgames/arcade/synth';
import { Effekter, tegnMaaker } from './hansaEffekter';
import { KARTSKRIFT, malHansakart, malSlitasje } from './hansaKart';
import { tegnBybilde, tegnKjolvann, tegnLapp, tegnSkip, tegnSkyer } from './hansaTegn';
import { BLEKK, Lerret, type Punkt } from './lerret';
import { Musikk } from './musikk';
import {
    BYGG,
    type ByggSt,
    type Byggslag,
    type BySt,
    type Rute,
    Sild,
    SILDVARER,
    type SildVare,
    TALL,
    type Tilstand,
    VARENAVN,
    type Veislag,
} from './sild';
import { type DelId, DELER } from './sildDeler';
import {
    KAI,
    malBykart,
    malVinter,
    PYNT,
    tegnBygg,
    tegnSildvare,
    TOMTPLASS,
    VINTERFELT,
} from './sildTegn';

export interface Veivalg {
    a: string;
    b: string;
    navn: [string, string];
    valg: { slag: Veislag; pris: number; lengde: number }[];
}
export interface SildHud {
    zoom: number;
    aar: number;
    dag: number;
    neste: { tekst: string; sek: number };
    /** Fargede felter på årslinja, fra 0 til 1. */
    soner: { fra: number; til: number; farge: string }[];
    mark: number;
    oppdrag: { nr: number; tittel: string; tekst: string; naa: number; maal: number } | null;
    by: {
        id: string;
        navn: string;
        plass: number;
        lager: { vare: SildVare; antall: number; kjoper: number | null; brukes: boolean }[];
        mat: SildVare;
        /** Null når det ikke gir mening å spare her. */
        spar: boolean | null;
        spist: number;
        vokser: number | null;
        /** Hvor mange prosent byen tar i toll, og hvor mye som må selges før den gir kontor. */
        toll: number;
        tilKontor: number | null;
    } | null;
    tomt: {
        nr: number;
        x: number;
        y: number;
        bygg: {
            slag: Byggslag;
            status: string;
            trinn: number;
            utvid: number | null;
            riv: number;
            /** Prosent av tida bygget arbeider. Null når det ikke gir mening. */
            flid: number | null;
        } | null;
        valg: Byggslag[];
    } | null;
    vei: Veivalg | null;
    rute: {
        id: number;
        x: number;
        y: number;
        slag: Veislag;
        navn: [string, string];
        antall: number;
        pris: number;
        varer: { vare: SildVare; av: boolean }[];
        /** Hvor fulle de pleier å være, i prosent. */
        fylt: number | null;
    } | null;
    bragder: { tittel: string; tekst: string; klar: boolean }[];
    rapport: string | null;
    melding: string;
    ferdig: { aar: number; stjerner: number; solgt: number } | null;
}

const TREFF = 74;
const FARGE: Record<Veislag, string> = { land: '#8a5a2c', sjo: '#b3301e' };
/** Måker over havet på hvert kart. */
const FLOKKER: Record<DelId, number[][]> = {
    sild: [
        [900, 330, 46, 0.23],
        [300, 330, 64, -0.18],
    ],
    oster: [
        [800, 560, 52, 0.22],
        [180, 420, 64, -0.18],
    ],
    nord: [
        [800, 330, 60, 0.21],
        [560, 520, 50, -0.2],
        [120, 130, 60, 0.17],
    ],
};
const SKUDD = ['#b3301e', '#1f5fa8', '#1d8a4e', '#d18a0e', '#7b3fa0', '#0f8b8d'];

export class SildScene extends Lerret {
    readonly spill: Sild;
    readonly lyd = createArcadeSynth();
    private readonly paaHud: (h: SildHud) => void;
    private readonly lagre: (t: Tilstand) => void;
    readonly musikk = new Musikk();
    private hudTid = 0;
    private lagreTid = 5;
    private drag: { fra: string; start: Punkt; dratt: boolean } | null = null;
    private hoverBy: string | null = null;
    private vei: Veivalg | null = null;
    private ruteId: number | null = null;
    private ruteP: Punkt = { x: 0, y: 0 };
    /** Byen eleven er inne i, eller er på vei ut av. */
    private by: string | null = null;
    private innMaal = 0;
    private inn = 0;
    private tomt: number | null = null;
    private hoverTomt: number | null = null;
    private bykart: { l: HTMLCanvasElement; nokkel: string } | null = null;
    private readonly fx: Effekter;
    private readonly fxBy: Effekter;
    private banner: { tekst: string; til: number } | null = null;
    private stier = new Map<string, Path2D>();
    private byggTid = new Map<string, number>();
    private sistMynt = 0;
    private visFerdig = false;
    private rapport: string | null = null;
    private rapportTid = 0;
    private vinterlag: HTMLCanvasElement | null = null;
    private vinter = 0;
    /** Folk som bærer varer fra byggene og ned til kaia. */
    private baerere: { vare: SildVare; plass: number; d: number }[] = [];

    constructor(
        lerret: HTMLCanvasElement,
        del: DelId,
        lagret: Tilstand | undefined,
        paaHud: (h: SildHud) => void,
        lagre: (t: Tilstand) => void
    ) {
        const spill = new Sild(DELER[del], lagret);
        super(lerret, spill.kart, (c, land, u, dpr) => {
            malHansakart(c, land, u, PYNT[del]);
            malSlitasje(c, c.canvas.width, c.canvas.height, dpr);
        });
        this.spill = spill;
        this.paaHud = paaHud;
        this.lagre = lagre;
        this.fx = new Effekter(this.rolig);
        this.fxBy = new Effekter(this.rolig);
        // Var skrifta for sen til første maling, males kartet én gang til når den er her
        if (!document.fonts?.check(`30px ${KARTSKRIFT}`))
            void document.fonts?.load(`30px ${KARTSKRIFT}`).then(() => this.tilpass());
    }

    override start() {
        super.start();
        // Males med en gang, så spillet ikke hakker når den første vinteren kommer
        this.vinterlag = malVinter(this.landSti, !!this.spill.del.is);
    }

    override dispose() {
        this.lagre(this.spill.s);
        super.dispose();
    }

    // --- Inn og ut av byene ---------------------------------------------------------------

    private bySkala() {
        // Panelet til venstre trenger plass, så byen skyves litt mot høyre
        const [w, h] = [this.lerret.width, this.lerret.height];
        const s = Math.min(w / 1180, h / 800);
        return { s, x: w / 2 + 40 * s - 830 * s, y: h * 0.52 - 450 * s };
    }
    /** Fra kartpunkt til bykartet. */
    private tilBy(p: Punkt): Punkt {
        const m = this.bySkala();
        return {
            x: (p.x * this.skala + this.ox - m.x) / m.s,
            y: (p.y * this.skala + this.oy - m.y) / m.s,
        };
    }
    private byTilSkjerm(x: number, y: number): Punkt {
        const m = this.bySkala();
        const k = this.lerret.clientWidth / this.lerret.width;
        return { x: (x * m.s + m.x) * k, y: (y * m.s + m.y) * k };
    }

    gaaInn(id: string) {
        const b = this.spill.kart.by(id);
        this.by = id;
        this.baerere = [];
        this.innMaal = 1;
        this.vei = null;
        this.ruteId = this.tomt = null;
        this.drag = null;
        this.hoverBy = null;
        super.zoomMed(2.6 / this.zoom, {
            x: b.x * this.skala + this.ox,
            y: b.y * this.skala + this.oy,
        });
        this.lyd.tone(330, 494, 0.14, 'triangle', 0.06);
        this.hudTid = 0;
    }

    gaaUt() {
        if (!this.innMaal) return;
        this.innMaal = 0;
        this.tomt = null;
        this.visAlt();
        this.lyd.tone(494, 330, 0.14, 'triangle', 0.05);
        this.hudTid = 0;
    }

    override zoomMed(faktor: number, p?: Punkt) {
        if (this.innMaal) {
            if (faktor < 1) this.gaaUt();
            return;
        }
        super.zoomMed(faktor, p);
        // Zoomer eleven helt inn på en by, går vi inn i den
        if (faktor <= 1 || this.zoom < 1.9) return;
        const q = p ?? { x: this.lerret.width / 2, y: this.lerret.height / 2 };
        const by = this.naermest(
            { x: (q.x - this.ox) / this.skala, y: (q.y - this.oy) / this.skala },
            110
        );
        if (by) this.gaaInn(by);
    }

    // --- Trykk ------------------------------------------------------------------------

    private naermest(p: Punkt, maks: number): string | null {
        let best: string | null = null;
        for (const b of this.spill.kart.byer.values()) {
            const d = Math.hypot(b.x - p.x, b.y - 6 - p.y);
            if (d < maks) [best, maks] = [b.id, d];
        }
        return best;
    }

    private ruteVed(p: Punkt): Rute | null {
        let maks = 16 * this.perPiksel;
        let best: Rute | null = null;
        for (const r of this.spill.s.ruter) {
            const v = this.spill.vei(r.slag, r.a, r.b);
            for (let d = 0; d < v.lengde; d += 8) {
                const q = this.skipPunkt(v, d, 0);
                const l = Math.hypot(q.x - p.x, q.y - p.y);
                if (l < maks) [best, maks] = [r, l];
            }
        }
        return best;
    }

    private tomtVed(p: Punkt): number | null {
        const q = this.tilBy(p);
        const n = this.spill.s.byer[this.by!].tomter.length;
        const i = TOMTPLASS.slice(0, n).findIndex(
            ([x, y]) => Math.abs(q.x - x) < 112 && Math.abs(q.y - y) < 84
        );
        return i < 0 ? null : i;
    }

    protected override harTak() {
        return !!this.drag || !!this.innMaal;
    }
    protected override avbrytTrykk() {
        this.drag = null;
    }
    protected override kantdrag() {
        return !this.innMaal && !!this.drag?.dratt;
    }

    protected override trykk(p: Punkt) {
        this.lyd.unlock();
        this.hudTid = 0;
        if (this.innMaal) {
            const t = this.tomtVed(p);
            this.tomt = t === this.tomt ? null : t;
            if (t !== null) this.lyd.tone(392, 410, 0.06, 'triangle', 0.08);
            return;
        }
        this.vei = null;
        this.ruteId = null;
        const by = this.naermest(p, Math.max(TREFF, 30 * this.perPiksel));
        if (by) {
            this.drag = { fra: by, start: p, dratt: false };
            this.sprett.set(by, 1);
            return;
        }
        const r = this.ruteVed(p);
        if (!r) return;
        this.ruteId = r.id;
        this.ruteP = p;
        this.lyd.tone(440, 460, 0.06, 'triangle', 0.08);
    }

    protected override dra(p: Punkt) {
        if (this.innMaal) {
            this.hoverTomt = this.ledPeker ? null : this.tomtVed(p);
            this.lerret.style.cursor = this.hoverTomt !== null ? 'pointer' : 'default';
            return;
        }
        const d = this.drag;
        if (d && Math.hypot(p.x - d.start.x, p.y - d.start.y) > 14 * this.perPiksel) d.dratt = true;
        this.hoverBy = this.naermest(p, Math.max(TREFF, 30 * this.perPiksel));
        this.lerret.style.cursor = this.hoverBy || this.ruteVed(p) ? 'pointer' : 'default';
    }

    protected override forlot() {
        this.hoverBy = this.hoverTomt = null;
    }

    protected override slipp(p: Punkt) {
        const d = this.drag;
        this.drag = null;
        this.hudTid = 0;
        if (!d || this.innMaal) return;
        if (!d.dratt) return this.gaaInn(d.fra);
        const til = this.naermest(p, TREFF * 1.35);
        if (!til || til === d.fra) return;
        const g = this.spill;
        const navn: [string, string] = [g.kart.by(d.fra).navn, g.kart.by(til).navn];
        const valg = g.veivalg(d.fra, til);
        if (valg.length) {
            this.banner = null;
            this.vei = { a: d.fra, b: til, navn, valg };
            this.lyd.tone(440, 520, 0.08, 'triangle', 0.08);
            return;
        }
        const finnes = g.finnRute('land', d.fra, til) ?? g.finnRute('sjo', d.fra, til);
        if (finnes) {
            this.ruteId = finnes.id;
            this.ruteP = p;
        } else this.si('Lüneburg ligger inne i landet. Kjør varene til Lübeck, og seil derfra.', 5);
    }

    avbryt() {
        if (this.tomt !== null || this.vei || this.ruteId !== null) {
            this.vei = null;
            this.tomt = this.ruteId = null;
        } else this.gaaUt();
        this.hudTid = 0;
    }

    private nei() {
        this.lyd.tone(180, 140, 0.14, 'square', 0.05);
    }

    koble(slag: Veislag) {
        if (!this.vei) return;
        if (this.spill.koble(slag, this.vei.a, this.vei.b)) this.vei = null;
        else this.nei();
        this.hudTid = 0;
    }
    bygg(slag: Byggslag) {
        if (!this.by || this.tomt === null) return;
        if (this.spill.bygg(this.by, this.tomt, slag)) this.tomt = null;
        else this.nei();
        this.hudTid = 0;
    }
    utvid() {
        if (!this.by || this.tomt === null) return;
        if (!this.spill.utvid(this.by, this.tomt)) this.nei();
        this.hudTid = 0;
    }
    spar() {
        if (!this.by) return;
        this.spill.spar(this.by);
        this.lyd.tone(440, 554, 0.08, 'triangle', 0.07);
        this.hudTid = 0;
    }
    veksle(v: SildVare) {
        if (this.ruteId === null) return;
        this.spill.veksle(this.ruteId, v);
        this.lyd.tone(494, 440, 0.06, 'triangle', 0.07);
        this.hudTid = 0;
    }
    lukkRapport() {
        this.rapport = null;
        this.hudTid = 0;
    }
    riv() {
        if (!this.by || this.tomt === null) return;
        this.spill.riv(this.by, this.tomt);
        this.hudTid = 0;
    }
    farkost(n: 1 | -1) {
        if (this.ruteId === null) return;
        const ok =
            n > 0 ? this.spill.kjopFarkost(this.ruteId) : this.spill.selgFarkost(this.ruteId);
        if (ok) this.lyd.tone(523, 659, 0.08, 'triangle', 0.08);
        else this.nei();
        this.hudTid = 0;
    }
    spillVidere() {
        this.visFerdig = false;
        this.pause = false;
        this.hudTid = 0;
    }

    protected override nyttUtsnitt() {
        this.stier.clear();
        this.ruteId = null;
        this.hudTid = 0;
    }

    // --- Tiden og det som skjer ----------------------------------------------------------

    private si(tekst: string, sek: number) {
        this.banner = { tekst, til: this.ur + sek };
    }

    protected steg(dt: number) {
        this.spill.steg(dt);
    }

    private hendelser() {
        const g = this.spill;
        for (const h of g.hendelser) {
            const b = h.by ? g.kart.by(h.by) : null;
            const her = !!h.by && h.by === this.by && this.innMaal === 1;
            const plass = h.tall !== undefined ? TOMTPLASS[h.tall] : null;
            switch (h.type) {
                case 'bygd':
                    this.byggTid.set(`${h.by}${h.tall}`, this.ur);
                    if (plass) this.fxBy.nyBy({ x: plass[0], y: plass[1] });
                    this.lyd.noise(0.12, 0.12, 700);
                    this.lyd.arp(262, [0, 4, 7], 0.07, 0.07);
                    break;
                case 'utvidet':
                    this.byggTid.set(`${h.by}${h.tall}ut`, this.ur);
                    if (plass) this.fxBy.nyBy({ x: plass[0], y: plass[1] });
                    this.lyd.arp(330, [0, 4, 7, 12], 0.06, 0.07);
                    break;
                case 'revet':
                    this.lyd.noise(0.2, 0.12, 400);
                    break;
                case 'koblet':
                    this.stier.clear();
                    this.sprett.set(h.by!, 1);
                    this.fx.festet(b!, '#c98a2c');
                    this.lyd.arp(330, [0, 5, 9], 0.06, 0.08);
                    break;
                case 'laget':
                    if (her && plass) {
                        this.byggTid.set(`${h.by}${h.tall}ut`, this.ur);
                        if (this.baerere.length < 9 && !this.rolig)
                            this.baerere.push({
                                vare: h.vare as SildVare,
                                plass: h.tall!,
                                d: 0,
                            });
                        this.lyd.tone(660, 700, 0.04, 'triangle', 0.025);
                    }
                    break;
                case 'solgt':
                    this.sprett.set(h.by!, 0.5);
                    if (her) this.fxBy.mynter({ x: KAI.x, y: 250 }, 3);
                    else if (!this.innMaal) {
                        this.flyt(b!.x + 58, b!.y - 14, `+${h.tall}`, '#1d7a45');
                        this.fx.mynter({ x: b!.x, y: b!.y + 10 }, 2);
                    }
                    if (this.ur - this.sistMynt > 0.25) {
                        this.sistMynt = this.ur;
                        this.lyd.tone(
                            1568,
                            1580,
                            0.05,
                            'triangle',
                            h.vare === 'saltsild' ? 0.04 : 0.02
                        );
                    }
                    break;
                case 'losset':
                    if (!this.innMaal) this.sprett.set(h.by!, 0.35);
                    break;
                case 'raatnet':
                    if (h.tall && !this.innMaal)
                        this.flyt(b!.x + 50, b!.y + 20, `${h.tall} råtnet`, '#a01414');
                    break;
                case 'vokst':
                    this.fx.nyBy(b!);
                    this.bykart = null;
                    this.si(`${b!.navn} vokser fordi folk har mat. Byen har fått en ny tomt.`, 7);
                    this.lyd.arp(392, [0, 4, 7, 12], 0.09, 0.07);
                    break;
                case 'silda-kommer':
                    this.si('Det er høst, og silda er kommet til Skanør!', 5);
                    this.lyd.arp(330, [0, 7, 12], 0.1, 0.07);
                    break;
                case 'silda-drar':
                    this.si('Silda er borte til neste høst. Fyll lagrene til da.', 5);
                    this.lyd.arp(392, [0, -3, -7], 0.12, 0.05);
                    break;
                case 'bragd':
                    this.si(`Ekstramål nådd: ${h.tekst}!`, 6);
                    this.lyd.arp(523, [0, 4, 7, 12], 0.08, 0.08);
                    this.lagre(g.s);
                    break;
                case 'storm':
                    this.si('Høststormene er her. Skipene må seile saktere.', 5);
                    this.lyd.noise(1.2, 0.05, 500);
                    break;
                case 'spaadom':
                    this.si(g.del.spaadom, 9);
                    this.lyd.arp(523, [0, 3, 7], 0.12, 0.05);
                    break;
                case 'kornet':
                    this.si(`Kornet er modent. Nå høstes det rundt ${g.del.kornby}.`, 5);
                    this.lyd.arp(330, [0, 7, 12], 0.1, 0.07);
                    break;
                case 'stenger':
                    this.si('Vinteren er her. Skipene blir i havn til havet åpner igjen.', 6);
                    this.lyd.arp(392, [0, -3, -7], 0.12, 0.05);
                    break;
                case 'aapner':
                    this.si('Våren er her, og skipene kan seile igjen!', 5);
                    this.lyd.arp(330, [0, 4, 7, 12], 0.1, 0.07);
                    break;
                case 'rapport':
                    this.rapport = h.tekst!;
                    this.rapportTid = this.ur + 16;
                    break;
                case 'laan':
                    this.si(`Byrådet gir deg ${h.tall} mark, så du kommer i gang igjen.`, 7);
                    break;
                case 'oppdrag':
                    this.si(
                        h.tall
                            ? `Oppdrag klart: ${h.tekst}! Du får ${h.tall} mark.`
                            : `Oppdrag klart: ${h.tekst}!`,
                        6
                    );
                    this.lyd.arp(392, [0, 4, 7, 12, 16], 0.1, 0.09);
                    for (const x of g.kart.byer.values()) this.fx.festet(x, '#ffc928');
                    if (g.ferdig) {
                        this.visFerdig = true;
                        this.pause = true;
                        this.gaaUt();
                    }
                    this.lagre(g.s);
                    break;
            }
        }
        g.hendelser.length = 0;
    }

    private status(b: BySt, t: ByggSt): string {
        const v = BYGG[t.slag];
        if (t.slag === 'kontor') return 'Byen tar ikke toll av deg lenger.';
        if (t.slag === 'raadhus') return 'Folk i byen betaler en fjerdedel mer.';
        if (!v.ut) return `Byen har plass til ${this.spill.plass(b.id)} av hver vare.`;
        if (t.del !== null) return 'Arbeider.';
        if (!this.spill.iSesong(t.slag))
            return t.slag === 'fiske'
                ? 'Venter på silda. Den kommer til høsten.'
                : 'Kornet vokser. Det høstes på sensommeren.';
        if (v.inn.some((x) => this.spill.holdes(b.id, x))) return 'Venter. Byen sparer korn.';
        if (t.mangler.length) return `Mangler ${t.mangler.map((x) => VARENAVN[x]).join(' og ')}.`;
        return b.lager[v.ut] >= this.spill.plass(b.id) ? 'Lageret er fullt.' : 'Klar.';
    }

    protected etterBilde() {
        this.hendelser();
        const g = this.spill;
        if (!this.pause) this.musikk.steg(this.ur, this.lyd, this.vinter > 0.5);
        if (!this.pause && this.ur > this.lagreTid) {
            this.lagreTid = this.ur + 5;
            this.lagre(g.s);
        }
        if (this.ur > this.rapportTid) this.rapport = null;
        if (this.ur < this.hudTid) return;
        this.hudTid = this.ur + 0.12;
        const o = g.del.oppdrag[g.s.oppdrag];
        const b = this.innMaal && this.by ? g.s.byer[this.by] : null;
        const r = this.ruteId === null ? null : g.s.ruter.find((x) => x.id === this.ruteId);
        const t = b && this.tomt !== null ? b.tomter[this.tomt] : null;
        this.paaHud({
            zoom: this.zoom,
            aar: g.aar,
            dag: g.dag,
            neste: { tekst: g.neste.tekst, sek: Math.ceil(g.neste.sek) },
            soner: this.soner(),
            mark: g.s.mark,
            oppdrag: o
                ? {
                      nr: g.s.oppdrag + 1,
                      tittel: o.tittel,
                      tekst: o.tekst,
                      naa: Math.min(o.maal, o.naa(g)),
                      maal: o.maal,
                  }
                : null,
            by: b && {
                id: b.id,
                navn: g.kart.by(b.id).navn,
                plass: g.plass(b.id),
                lager: SILDVARER.map((vare) => ({
                    vare,
                    antall: b.lager[vare],
                    kjoper: this.kjopspris(b.id, vare),
                    brukes: g.bruker(b.id, vare),
                })).filter((x) => x.antall > 0 || x.brukes),
                mat: g.del.mat,
                spar: g.del.is && b.id === 'stockholm' ? b.spar : null,
                spist: b.spist,
                toll: Math.round(g.toll(b.id) * 100),
                tilKontor: g.tilKontor(b.id),
                vokser:
                    this.kjopspris(b.id, g.del.mat) !== null && b.nivaa < TALL.vokser.length
                        ? TALL.vokser[b.nivaa]
                        : null,
            },
            tomt:
                b && this.tomt !== null
                    ? {
                          nr: this.tomt,
                          ...this.byTilSkjerm(...TOMTPLASS[this.tomt]),
                          bygg: t && {
                              slag: t.slag,
                              status: this.status(b, t),
                              trinn: t.trinn,
                              utvid: g.utvidpris(t),
                              riv: g.rivpris(t),
                              flid: BYGG[t.slag].ut ? Math.round((t.flid ?? 0) * 100) : null,
                          },
                          valg: g.kanBygge(b.id),
                      }
                    : null,
            vei: this.vei,
            rute: r
                ? {
                      id: r.id,
                      ...this.tilSkjerm(this.ruteP),
                      slag: r.slag,
                      navn: [g.kart.by(r.a).navn, g.kart.by(r.b).navn],
                      antall: r.farkoster.length,
                      pris: g.farkostpris(r),
                      // Bare varene som finnes i spillet nå, ellers blir raden lang
                      varer: SILDVARER.filter(
                          (v) => g.s.laget[v] > 0 && (v !== 'sild' || r.stopp.includes(v))
                      ).map((vare) => ({ vare, av: r.stopp.includes(vare) })),
                      fylt: r.fylt === undefined ? null : Math.round(r.fylt * 100),
                  }
                : null,
            bragder: g.del.bragder.map((x) => ({
                tittel: x.tittel,
                tekst: x.tekst,
                klar: g.s.bragder.includes(x.id),
            })),
            rapport: this.rapport,
            melding: this.pause
                ? 'Pause. Du kan fortsatt bygge og handle.'
                : this.banner && this.banner.til > this.ur
                  ? this.banner.tekst
                  : g.del.hint(g),
            ferdig:
                this.visFerdig && g.s.ferdigAar !== null
                    ? {
                          aar: g.s.ferdigAar + 1,
                          stjerner: g.stjerner,
                          solgt: g.s.solgt[g.del.hovedvare],
                      }
                    : null,
        });
    }

    private kjopspris(by: string, v: SildVare) {
        const m = this.spill.del.byer[by].marked.find((x) => x.vare === v);
        return m ? this.spill.pris(by, m.pris) : null;
    }

    private soner(): SildHud['soner'] {
        const v = this.spill.vinteren;
        const storm = this.spill.del.storm;
        if (storm) {
            const [fra, til] = BYGG.korngard.sesong!;
            return [
                { fra, til, farge: '#e0a41f' },
                { fra: storm[0], til: storm[1], farge: '#4d6b80' },
            ];
        }
        if (!v) {
            const [fra, til] = BYGG.fiske.sesong!;
            return [{ fra, til, farge: '#3b82b8' }];
        }
        const [fra, til] = BYGG.korngard.sesong!;
        return [
            { fra, til, farge: '#e0a41f' },
            { fra: 0, til: v[1], farge: '#8fb9cc' },
            { fra: v[0], til: 1, farge: '#8fb9cc' },
        ];
    }

    // --- Kartet --------------------------------------------------------------------------

    protected tegn() {
        const dt = 1 / 60;
        const for_ = this.inn;
        this.inn = this.rolig
            ? this.innMaal
            : Math.max(0, Math.min(1, this.inn + (this.innMaal ? 1 : -1) * dt * 3.4));
        if (for_ && !this.inn) this.by = null;
        // Snøen kommer og går sakte
        const g = this.spill;
        const kaldt = g.del.is ? g.stengt : g.dag > 0.95 || g.dag < 0.14;
        this.vinter += ((g.s.startet && kaldt ? 1 : 0) - this.vinter) * (this.rolig ? 1 : 0.018);
        if (this.inn < 1) this.tegnKart(dt);
        if (this.inn > 0 && this.by) this.tegnBykart(dt);
        this.vaer();
    }

    /** Snø om vinteren og løv om høsten, helt foran. */
    private vaer() {
        const g = this.spill;
        const loev = !g.s.startet ? 0 : Math.max(0, 1 - Math.abs(g.dag - 0.75) / 0.12);
        const snoe = this.vinter;
        if (g.storm && g.s.startet && !this.rolig) this.regn();
        if (this.rolig || Math.max(loev, snoe) < 0.05) return;
        const c = this.c;
        const { width: w, height: h } = this.lerret;
        const d = this.dpr;
        const antall = Math.round(snoe > 0.05 ? 70 * snoe : 16 * loev);
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (snoe > 0.05) c.beginPath();
        for (let i = 0; i < antall; i++) {
            const fart = 34 + (i % 7) * 9;
            const y = ((i * 97.3 + this.ur * fart) % (h / d + 20)) - 10;
            const x = (i * 211.7 + Math.sin(this.ur * 0.7 + i) * 26 + this.ur * 9) % (w / d);
            if (snoe > 0.05) {
                const r = (1.3 + (i % 3) * 0.7) * d;
                c.moveTo(x * d + r, y * d);
                c.arc(x * d, y * d, r, 0, 7);
            } else {
                c.save();
                c.translate(x * d, y * d);
                c.rotate(this.ur * 1.4 + i);
                c.beginPath();
                c.ellipse(0, 0, 4.6 * d, 2.2 * d, 0, 0, 7);
                c.fillStyle = ['#c9622a', '#d99a2b', '#a8412a'][i % 3];
                c.fill();
                c.restore();
            }
        }
        if (snoe > 0.05) {
            c.fillStyle = 'rgba(255,255,255,.9)';
            c.fill();
        }
        c.restore();
    }

    /** Skrått regn over hele skjermen når det stormer. */
    private regn() {
        const c = this.c;
        const d = this.dpr;
        const { width: w, height: h } = this.lerret;
        const [a, b] = this.spill.del.storm!;
        const midt = 1 - Math.abs((this.spill.dag - (a + b) / 2) / ((b - a) / 2));
        const styrke = Math.min(1, midt * 4);
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = `rgba(24,40,58,${0.17 * styrke})`;
        c.fillRect(0, 0, w, h);
        c.beginPath();
        for (let i = 0; i < 90; i++) {
            const y = ((i * 71.3 + this.ur * (620 + (i % 5) * 60)) % (h / d + 60)) - 30;
            const x = (((i * 173.9 - y * 0.35) % (w / d)) + w / d) % (w / d);
            c.moveTo(x * d, y * d);
            c.lineTo((x - 6) * d, (y + 17) * d);
        }
        c.strokeStyle = `rgba(232,244,250,${0.55 * styrke})`;
        c.lineWidth = 1.3 * d;
        c.stroke();
        c.restore();
    }

    /** Tre stimer med sild som svømmer inn mot Skanør. */
    private stimer() {
        const { c, spill: g } = this;
        if (g.del.id !== 'sild' || !g.host) return;
        const s = g.kart.by('skanor');
        const t = this.rolig ? 1 : this.ur;
        c.fillStyle = 'rgba(16,52,72,.62)';
        c.beginPath();
        for (let n = 0; n < 3; n++) {
            const [mx, my] = [s.x + [52, 128, 60][n], s.y + [74, 60, 122][n]];
            for (let i = 0; i < 13; i++) {
                const v = t * 0.55 + i * 0.21 + n * 2.1;
                const q = 1 + ((i * 5) % 7) * 0.05;
                const [x, y] = [mx + Math.cos(v) * 34 * q, my + Math.sin(v) * 13 * q + (i % 3) * 4];
                const r = Math.atan2(Math.cos(v) * 13, -Math.sin(v) * 34);
                const [a, b] = [Math.cos(r), Math.sin(r)];
                c.moveTo(x + a * 6, y + b * 6);
                c.lineTo(x - b * 2.2, y + a * 2.2);
                c.lineTo(x - a * 5 - b * 0.4, y - b * 5);
                c.lineTo(x - a * 8 - b * 2.4, y - b * 8 + a * 2.4);
                c.lineTo(x - a * 8 + b * 2.4, y - b * 8 - a * 2.4);
                c.lineTo(x - a * 5, y - b * 5);
                c.lineTo(x + b * 2.2, y - a * 2.2);
                c.closePath();
            }
        }
        c.fill();
    }

    private tegnKart(dt: number) {
        const { c, spill: g } = this;
        if (this.vinter > 0.02) {
            this.vinterlag ??= malVinter(this.landSti, !!g.del.is);
            const f = VINTERFELT;
            c.globalAlpha = this.vinter;
            c.drawImage(this.vinterlag, f.x, f.y, f.b, f.h);
            c.globalAlpha = 1;
        }
        this.stimer();
        // Når eleven peker på en by, trer veiene som ikke går dit, tilbake
        const peker = this.drag?.dratt || this.vei ? null : this.hoverBy;
        const demp = (r: Rute) =>
            peker && r.a !== peker && r.b !== peker && this.ruteId !== r.id ? 0.28 : 1;
        for (const r of g.s.ruter) {
            c.globalAlpha = demp(r);
            const k = `${r.id}`;
            const v = g.vei(r.slag, r.a, r.b);
            const sti = this.stier.get(k) ?? this.veiSti(v, 0);
            this.stier.set(k, sti);
            const valgt = this.ruteId === r.id;
            const lag: [number, string][] =
                r.slag === 'land'
                    ? [
                          [15, '#4a2c12'],
                          [11, valgt ? '#ffe08a' : '#e8cf9c'],
                      ]
                    : [
                          [8, 'rgba(255,250,236,.92)'],
                          [4.6, valgt ? '#e9ae34' : FARGE.sjo],
                      ];
            for (const [b, f] of lag) {
                c.strokeStyle = f;
                c.lineWidth = b;
                c.stroke(sti);
            }
            if (r.slag === 'land') {
                c.setLineDash([9, 9]);
                c.strokeStyle = 'rgba(96,60,24,.45)';
                c.lineWidth = 2;
                c.stroke(sti);
                c.setLineDash([]);
            }
        }
        c.globalAlpha = 1;
        this.fx.tegnUnder(c, dt, this.skala);
        this.tegnDrag();
        for (const b of [...g.byer].sort((x, y) => g.kart.by(x.id).y - g.kart.by(y.id).y))
            this.tegnBy(b);
        // Farkostene
        for (const r of g.s.ruter)
            for (const [i, f] of r.farkoster.entries()) {
                if (f.kai > 0) continue;
                const p = this.skipPunkt(g.vei(r.slag, f.fra, f.til), f.d, 0);
                const snu = g.kart.by(f.til).x < g.kart.by(f.fra).x ? -1 : 1;
                const varer = SILDVARER.flatMap((v) => Array<SildVare>(f.last[v] ?? 0).fill(v));
                c.save();
                c.globalAlpha = demp(r);
                c.translate(p.x, p.y);
                if (r.slag === 'sjo') {
                    c.save();
                    c.rotate(p.vinkel);
                    c.scale(0.8, 0.8);
                    if (!this.rolig) tegnKjolvann(c, this.ur + i);
                    c.restore();
                    const st = 0.86;
                    c.save();
                    c.rotate(this.rolig ? 0 : Math.sin(f.d / 16) * (g.storm ? 0.17 : 0.05));
                    c.scale(snu * st, st);
                    tegnSkip(c, SKUDD[i % SKUDD.length], 'kogge', this.skala * st);
                    c.restore();
                } else this.vogn(snu);
                // Lasten vises samlet, ett ikon for hver slags vare
                const slag = [...new Set(varer)];
                slag.forEach((v, n) => {
                    c.save();
                    c.translate((n - (slag.length - 1) / 2) * 17, r.slag === 'sjo' ? 1 : -13);
                    tegnSildvare(c, v, 7.5);
                    c.restore();
                });
                c.restore();
            }
        this.fx.tegnOver(c, dt);
        if (!this.rolig && !g.storm) tegnMaaker(c, this.ur, FLOKKER[g.del.id]);
        tegnSkyer(c, this.rolig ? 0 : this.ur);
    }

    private vogn(snu: number) {
        const c = this.c;
        c.save();
        c.scale(snu * 1.25, 1.25);
        // Hesten
        c.fillStyle = '#7a4c22';
        c.strokeStyle = BLEKK;
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(20, -4, 7, 4, 0, 0, 7);
        c.moveTo(26, -5);
        c.lineTo(31, -11);
        c.lineTo(34, -8);
        c.lineTo(28, -2);
        c.fill();
        c.stroke();
        c.beginPath();
        const g = this.rolig ? 0 : Math.sin(this.ur * 9) * 2;
        c.moveTo(16, -1);
        c.lineTo(15 + g, 6);
        c.moveTo(24, -1);
        c.lineTo(25 - g, 6);
        c.moveTo(13, -3);
        c.lineTo(8, -2);
        c.stroke();
        c.fillStyle = '#b9854a';
        c.beginPath();
        c.roundRect(-13, -8, 23, 9, 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#fffdf6';
        for (const x of [-7, 5]) {
            c.beginPath();
            c.arc(x, 3.5, 4.2, 0, 7);
            c.fill();
            c.stroke();
        }
        c.restore();
    }

    private tegnDrag() {
        const d = this.drag;
        const v = this.vei;
        const c = this.c;
        const g = this.spill;
        if (v) {
            // De mulige veiene stiples til eleven har valgt
            c.setLineDash([12, 12]);
            for (const x of v.valg) {
                c.strokeStyle = 'rgba(255,250,236,.95)';
                c.lineWidth = 10;
                const sti = this.veiSti(g.vei(x.slag, v.a, v.b), 0);
                c.stroke(sti);
                c.strokeStyle = FARGE[x.slag];
                c.lineWidth = 6;
                c.stroke(sti);
            }
            c.setLineDash([]);
        }
        if (!d?.dratt) return;
        const a = g.kart.by(d.fra);
        const til = this.hoverBy && this.hoverBy !== d.fra ? g.kart.by(this.hoverBy) : null;
        const p = til ?? this.peker;
        for (const [b, f] of [
            [11, '#fffaf0'],
            [7, '#c98a2c'],
        ] as const) {
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(p.x, p.y);
            c.setLineDash([4, 14]);
            c.strokeStyle = f;
            c.lineWidth = b;
            c.stroke();
        }
        c.setLineDash([]);
    }

    private tegnBy(b: BySt) {
        const { c, spill: g } = this;
        const by = g.kart.by(b.id);
        const sp = this.sprett.get(b.id) ?? 0;
        const st =
            (1.42 + b.nivaa * 0.1) *
            (1 + (this.rolig ? 0 : Math.sin(sp * Math.PI) * 0.1)) *
            (this.hoverBy === b.id ? 1.05 : 1);
        c.save();
        c.translate(by.x, by.y);
        if (this.hoverBy === b.id || this.drag?.fra === b.id) {
            c.beginPath();
            c.ellipse(0, 12, 72, 30, 0, 0, 7);
            c.fillStyle = 'rgba(255,212,92,.55)';
            c.fill();
        }
        c.scale(st, st);
        tegnBybilde(c, b.id, this.skala * st);
        c.restore();
        if (g.antall(b.id, 'raadhus') || g.antall(b.id, 'kontor'))
            this.flagg(by.x - 62, by.y - 6, 1.3);
        // Skip som ligger inne til isen går
        if (g.stengt) {
            let n = 0;
            for (const r of g.s.ruter)
                for (const f of r.farkoster)
                    if (r.slag === 'sjo' && f.kai > 0 && f.fra === b.id && n < 3) {
                        c.save();
                        c.translate(by.x - 84 - n * 30, by.y + 26 + (n % 2) * 14);
                        c.scale(0.7, 0.7);
                        tegnSkip(c, SKUDD[n++ % SKUDD.length], 'kogge', this.skala * 0.7);
                        c.restore();
                    }
        }
        this.tekst(by.navn, by.x, by.y + 45, 31, '#2a1606', 400, '#fffaf0', KARTSKRIFT);
        const toll = g.toll(b.id);
        if (toll) {
            c.beginPath();
            c.roundRect(by.x - 52, by.y + 63, 104, 25, 12);
            c.fillStyle = toll > TALL.toll[0] ? '#a01414' : '#5a3516';
            c.fill();
            this.tekst(
                `toll ${Math.round(toll * 100)} %`,
                by.x,
                by.y + 77,
                17,
                '#fff8e4',
                800,
                '#3a1d0c'
            );
        }
        // Hylla med det byen har på lager, ved siden av byen så veiene får gå fritt
        const varer = SILDVARER.filter((v) => b.lager[v] > 0);
        const side = g.del.venstre.includes(b.id) ? -1 : 1;
        varer.forEach((v, i) => {
            const x = by.x + side * (106 + (i % 2) * 52);
            const y = by.y + 4 + (i >> 1) * 30;
            c.beginPath();
            c.roundRect(x - 24, y - 13, 48, 26, 5);
            c.fillStyle = b.lager[v] >= g.plass(b.id) ? '#f2b84a' : '#efd19a';
            c.fill();
            c.strokeStyle = '#2a1606';
            c.lineWidth = 2;
            c.stroke();
            c.save();
            c.translate(x - 11, y);
            tegnSildvare(c, v, 8.5);
            c.restore();
            this.tekst(`${b.lager[v]}`, x + 11, y + 1, 18, BLEKK, 800, '#fff3d6');
        });
        // Det byggene venter på, i hvite bobler over byen
        const mangler = new Set<SildVare>();
        for (const t of b.tomter)
            if (t && t.del === null && t.stille > 1.5 && (t.slag !== 'salteri' || g.host))
                for (const v of t.mangler) mangler.add(v);
        const liste = [...mangler];
        liste.forEach((v, i) => {
            c.save();
            c.translate(by.x + side * (100 + i * 38), by.y - 32);
            tegnLapp(c, 34, false, false, this.skala);
            tegnSildvare(c, v, 11);
            c.restore();
        });
        if (b.id === 'skanor' && g.host && !liste.length) {
            c.save();
            const h = this.rolig ? 0 : Math.abs(Math.sin(this.ur * 3)) * 9;
            c.translate(by.x - 74, by.y - 4 - h);
            c.rotate(-0.4);
            tegnSildvare(c, 'sild', 14);
            c.restore();
        }
    }

    // --- Bykartet ------------------------------------------------------------------------

    private hentBykart(id: string) {
        const { width: w, height: h } = this.lerret;
        const n = this.spill.s.byer[id].tomter.length;
        const nokkel = `${id}|${n}|${w}x${h}`;
        if (this.bykart?.nokkel === nokkel) return this.bykart.l;
        const l = document.createElement('canvas');
        l.width = w;
        l.height = h;
        const c = l.getContext('2d', { alpha: false })!;
        const m = this.bySkala();
        c.setTransform(m.s, 0, 0, m.s, m.x, m.y);
        const u = { x0: -m.x / m.s, y0: -m.y / m.s, x1: (w - m.x) / m.s, y1: (h - m.y) / m.s };
        malBykart(c, id, n, u, m.s);
        malSlitasje(c, w, h, this.dpr);
        this.bykart = { l, nokkel };
        return l;
    }

    private tegnBykart(dt: number) {
        const { c, spill: g } = this;
        const id = this.by!;
        const b = g.s.byer[id];
        const kart = this.hentBykart(id);
        const m = this.bySkala();
        const e = this.inn < 0.5 ? 2 * this.inn ** 2 : 1 - (2 - 2 * this.inn) ** 2 / 2;
        const { width: w, height: h } = this.lerret;
        c.save();
        c.globalAlpha = Math.min(1, e * 1.6);
        // Byen vokser fram fra midten mens kartet zoomer inn
        const z = 0.55 + 0.45 * e;
        c.setTransform(z, 0, 0, z, (w / 2) * (1 - z), (h / 2) * (1 - z));
        if (z < 1) {
            c.beginPath();
            c.roundRect(0, 0, w, h, 60 * (1 - e));
            c.clip();
        }
        c.drawImage(kart, 0, 0);
        c.transform(m.s, 0, 0, m.s, m.x, m.y);
        if (this.vinter > 0.02) {
            c.fillStyle = `rgba(246,250,253,${0.42 * this.vinter})`;
            c.fillRect(-1200, -900, 4400, 3000);
        }
        this.fxBy.tegnUnder(c, dt, m.s);
        this.folk(id);
        this.tegnBaerere(id, dt);
        this.havn(id, m.s);
        const rekke = b.tomter
            .map((t, i) => ({ t, i }))
            .sort((x, y) => TOMTPLASS[x.i][1] - TOMTPLASS[y.i][1]);
        for (const { t, i } of rekke) this.tegnTomt(b, t, i, m.s);
        this.fxBy.tegnOver(c, dt);
        c.restore();
        // Flytende tekst og annet etterpå skal ha kartets skala
        c.setTransform(this.skala, 0, 0, this.skala, this.ox, this.oy);
    }

    private tegnTomt(b: BySt, t: ByggSt | null, i: number, px: number) {
        const c = this.c;
        const [x, y] = TOMTPLASS[i];
        const valgt = this.tomt === i;
        const hover = this.hoverTomt === i;
        c.save();
        c.translate(x, y);
        if (valgt || hover) {
            c.beginPath();
            c.roundRect(-104, -63, 208, 135, 19);
            c.strokeStyle = valgt ? '#ffc928' : 'rgba(255,244,200,.95)';
            c.lineWidth = 7;
            c.stroke();
        }
        if (!t) {
            const s = hover ? 1.12 : 1;
            c.scale(s, s);
            c.beginPath();
            c.arc(0, 4, 27, 0, 7);
            c.fillStyle = '#fffaf0';
            c.fill();
            c.strokeStyle = '#6b431c';
            c.lineWidth = 3;
            c.stroke();
            c.beginPath();
            c.moveTo(-12, 4);
            c.lineTo(12, 4);
            c.moveTo(0, -8);
            c.lineTo(0, 16);
            c.lineWidth = 6;
            c.stroke();
            c.restore();
            return;
        }
        const alder = this.ur - (this.byggTid.get(`${b.id}${i}`) ?? -9);
        const v = BYGG[t.slag];
        const jobber = t.del !== null && !this.pause;
        // Nybygg faller på plass, og byggene puster litt mens de arbeider
        const fall = this.rolig ? 1 : Math.min(1, alder / 0.35);
        const pust = jobber && !this.rolig ? Math.sin(this.ur * 7 + i) * 0.012 : 0;
        c.save();
        c.translate(0, -(1 - fall) * 90 + 10);
        c.globalAlpha *= 0.25 + 0.75 * fall;
        c.scale(1 - pust, 1 + pust);
        const st = 1 + (t.trinn - 1) * 0.07;
        c.scale(st, st);
        tegnBygg(c, t.slag, px);
        c.restore();
        // Ett flagg for hvert trinn bygget er utvidet
        for (let k = 1; k < t.trinn; k++) this.flagg(-92 + (k - 1) * 22, -8, 1);
        const royk = ROEYK[t.slag];
        if (royk && t.del !== null && !this.rolig)
            for (const [a, o] of royk)
                for (let k = 0; k < 3; k++) {
                    const f = (this.ur * 0.45 + k / 3 + o) % 1;
                    c.beginPath();
                    c.arc(a + Math.sin(f * 5 + k) * 7 + f * 16, -56 - f * 62, 7 + f * 15, 0, 7);
                    c.fillStyle = `rgba(255,252,244,${0.6 * (1 - f)})`;
                    c.fill();
                }
        // Skiltet med det som lages, og en ring som viser hvor langt arbeidet er kommet
        if (v.ut) {
            const ny = this.ur - (this.byggTid.get(`${b.id}${i}ut`) ?? -9);
            const s = this.rolig ? 1 : 1 + 0.3 * Math.max(0, 1 - ny * 4);
            c.save();
            c.translate(80, 50);
            c.scale(s, s);
            c.beginPath();
            c.arc(0, 0, 25, 0, 7);
            c.fillStyle = '#fffdf6';
            c.fill();
            c.strokeStyle = '#2a1606';
            c.lineWidth = 9;
            c.stroke();
            c.strokeStyle = '#e8d3a4';
            c.lineWidth = 5;
            c.stroke();
            if (t.del !== null) {
                c.beginPath();
                c.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * t.del);
                c.strokeStyle = '#e39a1c';
                c.stroke();
            }
            tegnSildvare(c, v.ut, 14);
            c.restore();
        }
        if (t.del === null && t.stille > 0.8)
            t.mangler.forEach((x, n) => {
                c.save();
                c.translate((n - (t.mangler.length - 1) / 2) * 50, -78);
                c.scale(1.28, 1.28);
                tegnLapp(c, 34, false, n === (t.mangler.length - 1) >> 1, px * 1.28);
                tegnSildvare(c, x, 11.5);
                c.restore();
            });
        c.restore();
    }

    /** Skip og vogner som ligger i byen nå. */
    private havn(id: string, px: number) {
        const c = this.c;
        let n = 0;
        let m = 0;
        for (const r of this.spill.s.ruter)
            for (const [i, f] of r.farkoster.entries()) {
                if (f.kai <= 0 || f.fra !== id) continue;
                c.save();
                if (r.slag === 'sjo') {
                    c.translate(
                        860 + n++ * 170,
                        KAI.y + 50 + (this.rolig ? 0 : Math.sin(this.ur * 1.6 + i) * 3)
                    );
                    c.scale(2.6, 2.6);
                    tegnSkip(c, SKUDD[i % SKUDD.length], 'kogge', px * 2.6);
                } else {
                    c.translate(340 - m++ * 110, 444);
                    c.scale(2, 2);
                    this.vogn(1);
                }
                c.restore();
            }
    }

    /** Folk som går i gatene. Flere når byen har vokst. */
    private folk(id: string) {
        const b = this.spill.s.byer[id];
        const antall = 5 + b.nivaa * 3 + b.tomter.filter(Boolean).length;
        for (let i = 0; i < antall; i++) {
            const t = ((this.rolig ? 0 : this.ur * (0.016 + (i % 3) * 0.004)) + i * 0.37) % 2;
            const f = t < 1 ? t : 2 - t;
            const opp = i % 3 === 0;
            const x = opp ? 695 + ((i % 2) * 14 - 7) : 380 + f * 900;
            const y = opp ? 250 + f * 420 : 446 + ((i * 7) % 20) - 10;
            this.person(x, y, ['#a8412a', '#2f5a68', '#6f8a55', '#c98a2c', '#7a4c6a'][i % 5], i);
        }
    }

    private person(x: number, y: number, farge: string, i: number) {
        const c = this.c;
        const hopp = this.rolig ? 0 : Math.abs(Math.sin(this.ur * 6 + i)) * 2;
        c.beginPath();
        c.ellipse(x, y + 1, 6, 2.4, 0, 0, 7);
        c.fillStyle = 'rgba(40,20,4,.3)';
        c.fill();
        c.beginPath();
        c.moveTo(x - 5.5, y - hopp);
        c.quadraticCurveTo(x - 5, y - 13 - hopp, x, y - 14 - hopp);
        c.quadraticCurveTo(x + 5, y - 13 - hopp, x + 5.5, y - hopp);
        c.closePath();
        c.fillStyle = farge;
        c.fill();
        c.strokeStyle = '#2a1606';
        c.lineWidth = 1.6;
        c.stroke();
        c.beginPath();
        c.arc(x, y - 17 - hopp, 4, 0, 7);
        c.fillStyle = '#f0cfa0';
        c.fill();
        c.stroke();
    }

    /** Fra bygget, bort til gata og ned til kaia. */
    private tegnBaerere(id: string, dt: number) {
        const c = this.c;
        const ned = id === 'luneburg' ? 900 : 706;
        this.baerere = this.baerere.filter((b, i) => {
            if (!this.pause) b.d += dt * 150 * this.fart;
            const [tx, ty] = TOMTPLASS[b.plass];
            const gate = tx > 1000 ? 965 : 695;
            const start = tx + Math.sign(gate - tx) * 84;
            const bort = Math.abs(gate - start);
            const [x, y] =
                b.d < bort
                    ? [start + Math.sign(gate - tx) * b.d, ty + 56]
                    : [gate, ty + 56 + b.d - bort];
            if (y > (tx > 1000 ? 650 : ned)) return false;
            this.person(x, y, '#8c6b35', i + 0.5);
            c.save();
            c.translate(x, y - 31);
            tegnSildvare(c, b.vare, 10);
            c.restore();
            return true;
        });
    }

    private flagg(x: number, y: number, s: number) {
        const c = this.c;
        const v = this.rolig ? 0 : Math.sin(this.ur * 4 + x) * 2;
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        c.beginPath();
        c.moveTo(0, 8);
        c.lineTo(0, -34);
        c.strokeStyle = '#4a2c12';
        c.lineWidth = 2.6;
        c.stroke();
        c.beginPath();
        c.moveTo(1, -34);
        c.quadraticCurveTo(9, -36 + v, 18, -32 - v);
        c.lineTo(18, -20 - v);
        c.quadraticCurveTo(9, -24 + v, 1, -21);
        c.closePath();
        c.fillStyle = '#fffaf0';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#b3301e';
        c.fillRect(0, -28, 20, 14);
        c.restore();
        c.lineWidth = 1.5;
        c.stroke();
        c.restore();
    }
}

/** Hvor røyken kommer ut av byggene, og hvor forskjøvet pipene er. */
const ROEYK: Partial<Record<Byggslag, [number, number][]>> = {
    saltverk: [
        [-4, 0],
        [33, 0.5],
    ],
    bryggeri: [
        [-2, 0],
        [52, 0.4],
    ],
    smie: [[7, 0]],
};
