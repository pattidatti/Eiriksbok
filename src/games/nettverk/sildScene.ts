// Tegner «Sild og salt» og tar imot trykk. To nivåer: kartet, der eleven drar veier mellom byene,
// og bykartet, der det bygges. Reglene står i sild.ts.
import { createArcadeSynth } from '../../components/microgames/arcade/synth';
import { Effekter } from './hansaEffekter';
import { KARTSKRIFT, malHansakart, malSlitasje } from './hansaKart';
import { tegnBybilde, tegnKjolvann, tegnLapp, tegnSkip } from './hansaTegn';
import { BLEKK, Lerret, type Punkt } from './lerret';
import {
    BYGG,
    type ByggSt,
    type Byggslag,
    type BySt,
    MARKED,
    OPPDRAG,
    type Rute,
    Sild,
    SILDVARER,
    type SildVare,
    sildStjerner,
    TALL,
    type Tilstand,
    VARENAVN,
    type Veislag,
} from './sild';
import { KAI, malBykart, SILDPYNT, tegnBygg, tegnSildvare, TOMTPLASS } from './sildTegn';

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
    host: boolean;
    tilSilda: number;
    mark: number;
    oppdrag: { nr: number; tittel: string; tekst: string; naa: number; maal: number } | null;
    by: {
        id: string;
        navn: string;
        plass: number;
        lager: { vare: SildVare; antall: number; kjoper: number | null; brukes: boolean }[];
        spist: number;
        vokser: number | null;
    } | null;
    tomt: {
        nr: number;
        x: number;
        y: number;
        bygg: { slag: Byggslag; status: string } | null;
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
    } | null;
    melding: string;
    ferdig: { aar: number; stjerner: number; solgt: number; raatnet: number } | null;
}

const TREFF = 74;
const FARGE: Record<Veislag, string> = { land: '#8a5a2c', sjo: '#b3301e' };
const SKUDD = ['#b3301e', '#1f5fa8', '#1d8a4e', '#d18a0e', '#7b3fa0', '#0f8b8d'];

export class SildScene extends Lerret {
    readonly spill: Sild;
    readonly lyd = createArcadeSynth();
    private readonly paaHud: (h: SildHud) => void;
    private readonly lagre: (t: Tilstand) => void;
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

    constructor(
        lerret: HTMLCanvasElement,
        lagret: Tilstand | undefined,
        paaHud: (h: SildHud) => void,
        lagre: (t: Tilstand) => void
    ) {
        const spill = new Sild(lagret);
        super(lerret, spill.kart, (c, land, u, dpr) => {
            malHansakart(c, land, u, SILDPYNT);
            malSlitasje(c, c.canvas.width, c.canvas.height, dpr);
        });
        this.spill = spill;
        this.paaHud = paaHud;
        this.lagre = lagre;
        this.fx = new Effekter(this.rolig);
        this.fxBy = new Effekter(this.rolig);
        // Skrifta må være lastet før navnene males på kartet
        void document.fonts?.load(`30px ${KARTSKRIFT}`).then(() => this.tilpass());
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
                case 'laan':
                    this.si(
                        `Byrådet i Lübeck gir deg ${h.tall} mark, så du kommer i gang igjen.`,
                        7
                    );
                    break;
                case 'oppdrag':
                    this.si(
                        h.tall
                            ? `Oppdrag klart: ${h.tekst}! Du får ${h.tall} mark.`
                            : `Oppdrag klart: ${h.tekst}!`,
                        6
                    );
                    this.lyd.arp(392, [0, 4, 7, 12, 16], 0.1, 0.09);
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
        if (!v.ut) return `Byen har plass til ${this.spill.plass(b.id)} av hver vare.`;
        if (t.del !== null) return 'Arbeider.';
        if (t.slag === 'fiske' && !this.spill.host)
            return 'Venter på silda. Den kommer til høsten.';
        if (t.mangler.length) return `Mangler ${t.mangler.map((x) => VARENAVN[x]).join(' og ')}.`;
        return b.lager[v.ut] >= this.spill.plass(b.id) ? 'Lageret er fullt.' : 'Klar.';
    }

    protected etterBilde() {
        this.hendelser();
        const g = this.spill;
        if (!this.pause && this.ur > this.lagreTid) {
            this.lagreTid = this.ur + 5;
            this.lagre(g.s);
        }
        if (this.ur < this.hudTid) return;
        this.hudTid = this.ur + 0.12;
        const o = OPPDRAG[g.s.oppdrag];
        const b = this.innMaal && this.by ? g.s.byer[this.by] : null;
        const r = this.ruteId === null ? null : g.s.ruter.find((x) => x.id === this.ruteId);
        const t = b && this.tomt !== null ? b.tomter[this.tomt] : null;
        this.paaHud({
            zoom: this.zoom,
            aar: g.aar,
            dag: g.dag,
            host: g.host,
            tilSilda: Math.ceil(g.tilSilda),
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
                    kjoper: MARKED[b.id].find((m) => m.vare === vare)?.pris ?? null,
                    brukes: g.bruker(b.id, vare),
                })).filter((x) => x.antall > 0 || x.brukes),
                spist: b.spist,
                vokser:
                    MARKED[b.id].some((m) => m.vare === 'saltsild') && b.nivaa < TALL.vokser.length
                        ? TALL.vokser[b.nivaa]
                        : null,
            },
            tomt:
                b && this.tomt !== null
                    ? {
                          nr: this.tomt,
                          ...this.byTilSkjerm(...TOMTPLASS[this.tomt]),
                          bygg: t && { slag: t.slag, status: this.status(b, t) },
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
                  }
                : null,
            melding: this.pause
                ? 'Pause. Du kan fortsatt bygge og handle.'
                : this.banner && this.banner.til > this.ur
                  ? this.banner.tekst
                  : g.hint(),
            ferdig:
                this.visFerdig && g.s.ferdigAar !== null
                    ? {
                          aar: g.s.ferdigAar + 1,
                          stjerner: sildStjerner(g.s.ferdigAar + 1),
                          solgt: g.s.solgt.saltsild,
                          raatnet: g.s.raatnet,
                      }
                    : null,
        });
    }

    // --- Kartet --------------------------------------------------------------------------

    protected tegn() {
        const dt = 1 / 60;
        const for_ = this.inn;
        this.inn = this.rolig
            ? this.innMaal
            : Math.max(0, Math.min(1, this.inn + (this.innMaal ? 1 : -1) * dt * 3.4));
        if (for_ && !this.inn) this.by = null;
        if (this.inn < 1) this.tegnKart(dt);
        if (this.inn > 0 && this.by) this.tegnBykart(dt);
    }

    private tegnKart(dt: number) {
        const { c, spill: g } = this;
        for (const r of g.s.ruter) {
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
                c.translate(p.x, p.y);
                if (r.slag === 'sjo') {
                    c.save();
                    c.rotate(p.vinkel);
                    c.scale(0.8, 0.8);
                    if (!this.rolig) tegnKjolvann(c, this.ur + i);
                    c.restore();
                    const st = 0.86;
                    c.save();
                    c.rotate(this.rolig ? 0 : Math.sin(f.d / 16) * 0.05);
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
        this.tekst(by.navn, by.x, by.y + 45, 31, '#2a1606', 400, '#fffaf0', KARTSKRIFT);
        // Hylla med det byen har på lager, ved siden av byen så veiene får gå fritt
        const varer = SILDVARER.filter((v) => b.lager[v] > 0);
        const side = b.id === 'hamburg' ? -1 : 1;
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
        this.fxBy.tegnUnder(c, dt, m.s);
        this.folk(id);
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
        tegnBygg(c, t.slag, px);
        c.restore();
        if (t.slag === 'saltverk' && t.del !== null && !this.rolig)
            for (const [a, o] of [
                [-4, 0],
                [33, 0.5],
            ])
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
        const c = this.c;
        const b = this.spill.s.byer[id];
        const antall = 5 + b.nivaa * 3 + b.tomter.filter(Boolean).length;
        for (let i = 0; i < antall; i++) {
            const t = ((this.rolig ? 0 : this.ur * (0.016 + (i % 3) * 0.004)) + i * 0.37) % 2;
            const f = t < 1 ? t : 2 - t;
            const opp = i % 3 === 0;
            const x = opp ? 695 + ((i % 2) * 14 - 7) : 380 + f * 900;
            const y = opp ? 250 + f * 420 : 446 + ((i * 7) % 20) - 10;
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
            c.fillStyle = ['#a8412a', '#2f5a68', '#6f8a55', '#c98a2c', '#7a4c6a'][i % 5];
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
    }
}
