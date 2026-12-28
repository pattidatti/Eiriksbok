// Tegner Hansa-kapittelet og tar imot drag. Reglene ligger i hansa.ts.
import { createArcadeSynth } from '../../components/microgames/arcade/synth';
import { type Rute } from './felles';
import {
    BYDATA,
    Hansa,
    LANDVEI,
    ROVERE,
    SUND,
    TALL,
    VARENAVN,
    type Kjop,
    type BySt,
    type Vare,
} from './hansa';
import { Effekter, tegnMaaker, tegnRegn, tegnTordensky } from './hansaEffekter';
import { KARTSKRIFT, malHansakart, malSlitasje, SEPIA } from './hansaKart';
import {
    tegnBybilde,
    tegnKjolvann,
    tegnLapp,
    tegnSkilt,
    tegnSkip,
    tegnSkyer,
    type Skipsslag,
} from './hansaTegn';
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
    '#8a9a1c',
    '#3b4a7b',
    '#e2725b',
    '#4fa3d1',
];

export interface RuteHud {
    id: number;
    farge: string;
    skip: number;
    venter: number;
    /** Mange varer venter per skip på ruta. */
    stopp: { id: string; navn: string }[];
}

/** Rutene eleven trykket på, eller rutene til byen. x og y er hjørnet øverst til venstre. */
export interface Panel {
    x: number;
    y: number;
    by: string | null;
    ruter: number[];
}

export interface HansaHud {
    zoom: number;
    aar: number;
    aarDel: number;
    levert: number;
    ledige: number;
    maksRuter: number;
    ruter: RuteHud[];
    /** Rutene eleven trykket på i kartet, og hvor. */
    panel: Panel | null;
    mark: number;
    tjent: number;
    butikk: { id: Kjop; pris: number | null; antall: number }[];
    velgerKontor: boolean;
    /** Kortet øverst når kongen truer med å stenge, eller har stengt, Øresund. */
    sund: {
        stengt: boolean;
        nr: number;
        igjen: number;
        del: number;
        betaler: boolean;
        harRad: boolean;
    } | null;
    /** Kortet øverst når det ligger sjørøvere på kartet. */
    rover: {
        sted: string;
        del: number;
        bytte: number;
        vakt: 'ingen' | 'klar' | 'underveis';
        harRad: boolean;
    } | null;
    /** Kortet øverst når kornet i Danzig slår feil. */
    uaar: {
        her: boolean;
        igjen: number;
        del: number;
        lager: number;
        pris: number | null;
        harRad: boolean;
    } | null;
    /** Hendelsen sluttkortet forteller om. */
    fakta: 'uaar' | 'rovere' | 'sund' | null;
    fanget: number;
    tollBetalt: number;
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

/** Hvor håndtakene stikker ut fra en by, i halve omdreininger, og hvor langt. Aldri oppå boblene. */
const HANDTAK: [number, number][] = [
    [0.05, 50],
    [0.95, 50],
    [-0.17, 54],
    [1.17, 54],
    [0.27, 58],
    [0.73, 58],
    [-0.02, 84],
    [1.02, 84],
    [0.14, 84],
    [0.86, 84],
    [-0.12, 88],
    [1.12, 88],
];

const KJOP: Kjop[] = ['skip', 'rute', 'last', 'seil', 'kontor'];
// Treffområder i piksler på skjermen
const TREFF_BY = 44;
const TREFF_HAANDTAK = 22;
const SLIPP_BY = 85;
const INNOM = 26;
export const PANEL_B = 300;

export class HansaScene extends Lerret {
    readonly spill: Hansa;
    private readonly paaHud: (h: HansaHud) => void;
    readonly lyd = createArcadeSynth();
    private drag: Drag | null = null;
    /** Byen neste trykk skal lage en rute fra. */
    private valgt: Drag | null = null;
    private forValgt: Drag | null = null;
    private trykkPunkt: Punkt = { x: 0, y: 0 };
    private harDratt = false;
    /** Har eleven funnet ut at skip kan settes inn fra kartet? Da slutter spillet å mase. */
    /** Når det sist var varer på hver rute. Stille ruter blekner, så de ikke er i veien. */
    private iBruk = new Map<number, number>();
    private panel: Panel | null = null;
    private fremhevet: number | null = null;
    /** Ruta musa står over. */
    private hover: number | null = null;
    /** Musa står på kortet om en hendelse: vis rutene som er rammet. */
    private visRammet = false;
    private saaSnu = false;
    /** Hvor sjørøverskipet er på skjermen. Det jager skipene i ringen sin. */
    private roverPos: Punkt & { vinkel: number; sted: string } = {
        x: 0,
        y: 0,
        vinkel: 0,
        sted: '',
    };
    /** Byen musa står over, og når den kom dit. */
    private lagerVist = false;
    private hoverBy: { by: string; fra: number } | null = null;
    /** Hvor tydelig hver rute tegnes nå. Glir mot målet, så ingenting blinker. */
    private styrke = new Map<number, number>();
    private over: { by: string; t: number } | null = null;
    private stier = new Map<string, Path2D>();
    private hudTid = 0;
    private banner: { tekst: string; til: number } | null = null;
    private vist = new Map<string, number>();
    private til = new Map<string, number>();
    private forsteLevert = false;
    private readonly fx = new Effekter(this.rolig);
    private sistTegnet = 0;
    /** Når hvert stykke av en rute ble tegnet inn, så streken kan løpe fram mellom byene. */
    private strekFra = new Map<string, number>();
    /** 0 til 1: hvor langt uværet og kongens skip er kommet inn. */
    private uvaer = 0;
    private sperre = 0;

    constructor(
        lerret: HTMLCanvasElement,
        fro: number,
        plan: number,
        paaHud: (h: HansaHud) => void
    ) {
        const spill = new Hansa(fro, plan);
        super(lerret, spill.kart, (c, land, u, dpr) => {
            if (!this.klarSkrift) {
                c.fillStyle = '#6f9f9c';
                c.fillRect(u.x0, u.y0, u.x1 - u.x0, u.y1 - u.y0);
                return;
            }
            malHansakart(c, land, u);
            malSlitasje(c, c.canvas.width, c.canvas.height, dpr);
        });
        this.spill = spill;
        this.paaHud = paaHud;
        this.luftHoyre = 200;
        for (const id of spill.byer.keys()) this.vist.set(id, 1);
        // Skrifta på kartet må være lastet før navnene males. Kommer den sent, males kartet på nytt.
        // Den er liten og følger med siden, så spillet venter heller et øyeblikk enn å male to ganger.
        const fonter = [`20px ${KARTSKRIFT}`, `italic 20px ${KARTSKRIFT}`];
        if (!fonter.every((f) => document.fonts.check(f))) {
            this.klarSkrift = false;
            void Promise.all(fonter.map((f) => document.fonts.load(f, 'Østersjøen'))).then(() => {
                this.klarSkrift = true;
                if (!this.slutt) this.tilpass();
            });
        }
    }

    private slutt = false;
    private klarSkrift = true;
    override dispose() {
        this.slutt = true;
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
        const id = r.stopp[ende ? r.stopp.length - 1 : 0];
        const b = this.spill.kart.by(id);
        // Hver ende i byen får sin egen plass rundt den
        let nr = 0;
        for (const x of this.spill.ruter) {
            if (x === r) break;
            if (x.stopp[0] === id || x.stopp[x.stopp.length - 1] === id) nr++;
        }
        const [v, ut] = HANDTAK[nr % HANDTAK.length];
        const l = ut * Math.max(1, this.perPiksel * 0.8);
        return { x: b.x + Math.cos(Math.PI * v) * l, y: b.y + Math.sin(Math.PI * v) * l };
    }

    /** Det et trykk her vil gripe. Byen vinner alltid inne i sirkelen, ellers det nærmeste. */
    private grip(p: Punkt): Drag | null {
        const px = this.perPiksel;
        const by = this.naermesteBy(p, TREFF_BY * px);
        const pos = by ? this.spill.kart.by(by) : null;
        const tilBy = pos ? Math.hypot(pos.x - p.x, pos.y - p.y) : Infinity;
        if (by && tilBy < Math.max(26, 21 * px)) return { type: 'ny', fra: by };
        let best: Drag | null = null;
        let bd = TREFF_HAANDTAK * px;
        for (const r of this.spill.ruter)
            for (const e of [1, 0] as const) {
                const h = this.haandtak(r, e);
                const d = Math.hypot(h.x - p.x, h.y - p.y);
                if (d < bd) {
                    bd = d;
                    best = { type: 'ende', rute: r.id, fra: r.stopp[e ? r.stopp.length - 1 : 0] };
                }
            }
        if (best && bd < tilBy) return best;
        // Midt på en kort rute, som London-Brugge, er linja nærmere enn byene
        const paaLinja = tilBy > 30 * px ? this.linjerVed(p, 9)[0] : undefined;
        if (by && !paaLinja) return { type: 'ny', fra: by };
        const linje = paaLinja ?? this.linjerVed(p)[0];
        return linje ? { type: 'midt', ...linje } : null;
    }

    protected override trykk(p: Punkt) {
        this.lyd.unlock();
        const g = this.spill;
        if (g.fase !== 'spiller') return;
        if (g.velgerKontor) {
            const by = this.naermesteBy(p, TREFF_BY * 1.3 * this.perPiksel);
            // Et klikk utenfor de gule byene angrer
            if (!by || !g.byggKontor(by)) g.velgerKontor = false;
            return;
        }
        this.lukkPanel();
        if (!this.valgt && this.traffRover(p)) return this.jag();
        this.trykkPunkt = p;
        this.harDratt = false;
        this.forValgt = this.valgt;
        this.valgt = null;
        this.drag = this.grip(p);
        if (this.drag?.type !== 'ny') return;
        this.sprett.set(this.drag.fra, 1);
        this.lyd.tone(330, 340, 0.07, 'triangle', 0.1);
    }

    /** Rutene under punktet, den nærmeste først. */
    private linjerVed(p: Punkt, px = 15): { rute: number; etter: number }[] {
        const funn: { rute: number; etter: number; d: number }[] = [];
        for (const r of this.spill.ruter) {
            let best = { rute: r.id, etter: 0, d: px * this.perPiksel };
            const maks = best.d;
            for (let i = 0; i + 1 < r.stopp.length; i++) {
                const v = this.spill.kart.vei(r.stopp[i], r.stopp[i + 1]);
                for (let d = 0; d <= v.lengde; d += 10) {
                    const q = this.skipPunkt(v, d, skyv(r.id));
                    const l = Math.hypot(q.x - p.x, q.y - p.y);
                    if (l < best.d) best = { rute: r.id, etter: i, d: l };
                }
            }
            if (best.d < maks) funn.push(best);
        }
        return funn.sort((x, y) => x.d - y.d).map(({ rute, etter }) => ({ rute, etter }));
    }

    /** Dras linja innom en by, kobles den etter et lite øyeblikk. Da kan man dra forbi uten å treffe. */
    private kobleOver(id: string) {
        const g = this.spill;
        const d = this.drag;
        if (!d) return;
        if (d.type === 'ny') {
            if (id === d.fra) return;
            const navn = (x: string) => g.kart.by(x).navn;
            const finnes = g.ruter.some(
                (r) => r.stopp.length === 2 && r.stopp.includes(id) && r.stopp.includes(d.fra)
            );
            // Er rutene brukt opp, kjøpes en ny i samme drag
            if (
                !finnes &&
                g.ruter.length >= g.maksRuter &&
                !g.kjop('rute') &&
                !this.byttUtStille()
            ) {
                const pris = g.pris('rute');
                this.si(
                    pris === null
                        ? 'Du har så mange ruter som mulig. Dra i en rund ende for å forlenge en rute.'
                        : `En ny rute koster ${pris} mark. Dra i en rund ende for å forlenge en du har.`,
                    5
                );
                this.drag = null;
                return this.nei();
            }
            const r = g.koble(d.fra, id);
            this.drag = r ? { type: 'ende', rute: r.id, fra: id } : null;
            if (!r) {
                this.nei();
                this.si(
                    `Det går alt en rute mellom ${navn(d.fra)} og ${navn(id)}. Trenger den flere skip, kommer de av seg selv.`,
                    5
                );
            }
        } else if (d.type === 'ende') {
            const r = g.ruter.find((x) => x.id === d.rute);
            if (!r) return void (this.drag = null);
            const slutt = r.stopp[r.stopp.length - 1] === d.fra;
            const forrige = slutt ? r.stopp[r.stopp.length - 2] : r.stopp[1];
            if (id === forrige && r.stopp.length > 2) {
                g.kortNed(r.id, slutt ? 'slutt' : 'start');
                d.fra = id;
            } else if (g.koble(d.fra, id, r.id)) d.fra = id;
            else if (id !== d.fra && !this.ledPeker) {
                this.nei();
                this.si(`${g.kart.by(id).navn} er alt med på denne ruta.`, 4);
            }
        } else if (g.settInn(d.rute, d.etter, id)) this.drag = null;
    }

    /** Når butikken er tom for ruter, overtar en ny rute plassen til den som har vært stille lengst. */
    private byttUtStille(): boolean {
        const g = this.spill;
        if (g.pris('rute') !== null) return false;
        const r = g.ruter
            .filter((x) => this.erStille(x.id))
            .sort((a, b) => this.iBruk.get(a.id)! - this.iBruk.get(b.id)!)[0];
        if (!r) return false;
        const navn = (i: number) => g.kart.by(r.stopp[i]).navn;
        this.si(`Byttet ut ruta ${navn(0)} - ${navn(r.stopp.length - 1)}, som ikke var i bruk.`, 5);
        g.fjernRute(r.id);
        this.iBruk.delete(r.id);
        return true;
    }

    private nei() {
        this.lyd.tone(180, 120, 0.15, 'square', 0.06);
    }

    /** Byene draget alt har brukt, og som det derfor ikke skal feste seg til. */
    private brukt(d: Drag): string[] {
        const r = d.type === 'ny' ? null : this.spill.ruter.find((x) => x.id === d.rute);
        if (d.type === 'ny') return [d.fra];
        if (!r) return [];
        if (d.type === 'midt' || r.stopp.length <= 2) return r.stopp;
        // Stoppet før enden er lov: å dra tilbake dit korter ned ruta
        const forrige = r.stopp[0] === d.fra ? r.stopp[1] : r.stopp[r.stopp.length - 2];
        return r.stopp.filter((x) => x !== forrige);
    }

    /** Byen linja fester seg til når eleven slipper her. */
    private maalFor(d: Drag, p: Punkt): string | null {
        const ute = this.brukt(d);
        // Helt inntil en by draget alt har brukt, betyr det at eleven angret
        const naer = this.naermesteBy(p, INNOM * this.perPiksel);
        if (naer && ute.includes(naer)) return null;
        return this.naermesteBy(p, SLIPP_BY * this.perPiksel, ute);
    }

    protected override dra(p: Punkt) {
        const t = this.trykkPunkt;
        if (this.ledPeker && Math.hypot(p.x - t.x, p.y - t.y) > 12 * this.perPiksel)
            this.harDratt = true;
        if (!this.ledPeker && !this.valgt && this.traffRover(p)) {
            this.hover = this.hoverBy = null;
            this.lerret.style.cursor = 'pointer';
            return;
        }
        const over = this.valgt ?? this.grip(p);
        this.hover = !this.ledPeker && over?.type === 'midt' ? over.rute : null;
        const by = !this.ledPeker && over?.type === 'ny' ? over.fra : null;
        if (by !== (this.hoverBy?.by ?? null)) this.hoverBy = by ? { by, fra: this.ur } : null;
        this.lerret.style.cursor = over ? 'pointer' : 'default';
    }

    protected override harTak() {
        return !!this.drag || !!this.valgt || this.spill.velgerKontor;
    }

    protected override avbrytTrykk() {
        this.drag = this.valgt = null;
        this.over = null;
    }

    protected override nyttUtsnitt() {
        // Panelet hører til et sted på kartet, så det lukkes når kartet flytter seg
        if (this.panel) this.lukkPanel();
        this.hudTid = 0;
    }

    /** Røde merker i kanten når en by som ikke synes, er i ferd med å gi opp. */
    private tegnUtenfor() {
        if (this.zoom <= 1) return;
        const { c, spill: g } = this;
        const e = this.perPiksel;
        const a = this.fraSkjerm(0, 0);
        const d = this.fraSkjerm(1, 1);
        for (const b of g.byer.values()) {
            if (b.krise <= 0) continue;
            const by = g.kart.by(b.id);
            if (by.x > a.x && by.x < d.x && by.y > a.y && by.y < d.y) continue;
            const x = Math.max(a.x + 80 * e, Math.min(d.x - 80 * e, by.x));
            const y = Math.max(
                a.y + 110 * e,
                Math.min(d.y - (x < a.x + 150 * e ? 230 : 60) * e, by.y)
            );
            c.save();
            c.translate(x, y);
            c.scale(e, e);
            c.save();
            c.rotate(Math.atan2(by.y - y, by.x - x));
            c.beginPath();
            c.moveTo(34, 0);
            c.lineTo(18, -13);
            c.lineTo(18, 13);
            c.closePath();
            c.fillStyle = '#c81e1e';
            c.fill();
            c.restore();
            c.beginPath();
            c.arc(0, 0, 20, 0, 7);
            c.fillStyle = '#c81e1e';
            c.fill();
            c.strokeStyle = '#fffaf0';
            c.lineWidth = 3;
            c.stroke();
            this.tekst('!', 0, 1, 26, '#fffaf0', 800, '#c81e1e');
            this.tekst(by.navn, 0, 34, 17, '#a01414', 800);
            c.restore();
        }
    }

    protected override forlot() {
        this.hover = null;
        this.hoverBy = null;
    }

    protected override slipp(p: Punkt) {
        const d = this.drag;
        const for_ = this.forValgt;
        this.forValgt = null;
        this.over = null;
        if (this.harDratt) {
            const by = d ? this.maalFor(d, p) : null;
            if (by) this.kobleOver(by);
            this.drag = null;
            return;
        }
        this.drag = null;
        // Bare et trykk. Er en by valgt, kobler et trykk på en annen by.
        if (for_?.type === 'ny' && d?.type === 'ny') {
            if (d.fra === for_.fra) return;
            this.drag = for_;
            this.kobleOver(d.fra);
            this.drag = null;
            return;
        }
        if (d?.type === 'midt') {
            this.aapnePanel(
                p,
                this.linjerVed(p).map((x) => x.rute)
            );
            this.hudTid = 0;
            this.lyd.tone(440, 460, 0.06, 'triangle', 0.08);
            return;
        }
        if (d?.type === 'ende') {
            const ved = this.linjerVed(p).map((x) => x.rute);
            return this.aapnePanel(p, [...new Set([d.rute, ...ved])]);
        }
        if (d) {
            // En by med ruter viser rutene sine. Ellers ville et trykk til på en annen by bygd en rute i vanvare.
            if (d.type === 'ny' && this.ruterTil(d.fra).length) return this.visBy(d.fra);
            this.valgt = d;
            if (this.spill.aar < 3) this.si('Trykk på byen ruta skal gå til.', 4);
        }
    }

    // --- Tid ------------------------------------------------------------------

    private si(tekst: string, sek: number) {
        this.banner = { tekst, til: this.ur + sek };
    }

    protected steg(dt: number) {
        this.spill.steg(dt);
    }

    /** Stans over en by for å ta den med på veien. Å dra rett forbi kobler ikke. Virker også på pause. */
    private innom() {
        if (!this.drag || !this.harDratt) return;
        const by = this.naermesteBy(this.peker, INNOM * this.perPiksel);
        if (!by) this.over = null;
        else if (this.over?.by !== by) this.over = { by, t: this.ur };
        else if (this.over.t >= 0 && this.ur - this.over.t > 0.22) {
            this.over.t = -1;
            this.kobleOver(by);
        }
    }

    private hendelser() {
        const g = this.spill;
        for (const h of g.hendelser) {
            const b = h.by ? g.kart.by(h.by) : null;
            switch (h.type) {
                case 'lagret':
                    this.sprett.set(h.by!, 0.4);
                    if (!this.lagerVist) {
                        this.lagerVist = true;
                        this.si(
                            `Skipet hadde plass til overs, så ${b!.navn} fikk ${VARENAVN[h.vare as Vare]} på lager.`,
                            7
                        );
                    }
                    break;
                case 'levert':
                    this.til.set(h.by!, (this.til.get(h.by!) ?? 0) + 1);
                    this.sprett.set(h.by!, 1);
                    this.flyt(b!.x + 50, b!.y + 6, `+${h.tall}`, '#1d7a45');
                    this.fx.mynter({ x: b!.x, y: b!.y + 14 }, 4);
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
                    this.fx.festet(b!, '#fdf1cf');
                    this.lyd.tone(392, 587, 0.1, 'triangle', 0.12);
                    this.lyd.noise(0.08, 0.08, 500);
                    break;
                case 'skip':
                    if (g.aar > 0) this.flyt(b!.x - 40, b!.y - 6, '+1 skip', '#2a2833');
                    break;
                case 'kuttet':
                    this.lyd.tone(420, 210, 0.12, 'triangle', 0.09);
                    break;
                case 'nyby':
                    this.vist.set(h.by!, 0);
                    this.fx.nyBy(b!);
                    {
                        const lager = BYDATA[h.by!].lager;
                        this.si(
                            lager
                                ? `Ny by: ${b!.navn} lager ${VARENAVN[lager]}. Du får en rute og et skip.`
                                : `Ny by: ${b!.navn}. Kjerrer tar varene til og fra Lübeck. Du får en rute og et skip.`,
                            8
                        );
                    }
                    this.lyd.arp(330, [0, 4, 7], 0.08, 0.05);
                    break;
                case 'toll':
                    this.flyt(SUND.x + 30, SUND.y, `-${h.tall}`, '#b41e1e');
                    this.fx.mynter(SUND, 3);
                    this.lyd.tone(260, 220, 0.08, 'triangle', 0.05);
                    break;
                case 'snudd':
                    {
                        const p = this.skipSted(h.skip);
                        if (p) this.fx.sprut(p, 6);
                    }
                    this.lyd.tone(200, 140, 0.12, 'triangle', 0.05);
                    if (!this.saaSnu && !g.betalerToll) {
                        this.saaSnu = true;
                        this.si('Skipene slipper ikke gjennom Øresund og må snu.', 5);
                    }
                    break;
                case 'uaar-varsel':
                    this.lyd.arp(262, [0, -2, -5], 0.16, 0.07);
                    break;
                case 'korn-kjopt':
                    this.sprett.set(h.by!, 1);
                    this.flyt(b!.x + 40, b!.y - 30, `+${h.tall} korn`, '#1d7a45');
                    this.fx.korn(b!, 12);
                    this.lyd.arp(392, [0, 4], 0.07, 0.08);
                    this.lyd.noise(0.14, 0.1, 900);
                    break;
                case 'uaar-her':
                    this.si('Danzig har ikke korn i år. Det lille som finnes, er dyrt.', 6);
                    this.lyd.arp(220, [0, -3, -7], 0.18, 0.08);
                    break;
                case 'uaar-slutt':
                    this.fx.korn(g.kart.by('danzig'), 18);
                    this.fx.nyBy(g.kart.by('danzig'));
                    this.si(
                        h.tall
                            ? `Nytt korn i Danzig! Du solgte ${h.tall} korn du hadde igjen, billig.`
                            : 'Nytt korn i Danzig! Uåret er over.',
                        6
                    );
                    this.lyd.arp(392, [0, 4, 7, 12], 0.09, 0.06);
                    break;
                case 'rovere':
                    this.lyd.arp(220, [0, 1, 0, -4], 0.12, 0.08);
                    break;
                case 'ranet':
                    {
                        const p = this.skipSted(h.skip);
                        if (p) this.fx.ran(this.roverPos, p);
                    }
                    this.flyt(this.roverPos.x + 24, this.roverPos.y - 26, `-${h.tall}`, '#b41e1e');
                    this.lyd.tone(240, 90, 0.18, 'sawtooth', 0.06);
                    this.lyd.noise(0.1, 0.12, 700);
                    break;
                case 'jakt':
                    this.lyd.arp(294, [0, 7], 0.12, 0.08);
                    break;
                case 'fanget':
                    this.fx.senk(this.roverPos, this.roverSnu);
                    this.flyt(b!.x + 20, b!.y - 40, `+${h.tall}`, '#1d7a45');
                    this.si(`Sjørøverne er jaget bort! Du fikk ${h.tall} mark.`, 5);
                    this.lyd.noise(0.2, 0.16, 400);
                    this.lyd.arp(392, [0, 4, 7, 12], 0.08, 0.08);
                    break;
                case 'rover-borte':
                    this.fx.seilBort(this.roverPos, this.roverSnu);
                    this.si('Sjørøverne dro av gårde med byttet.', 5);
                    break;
                case 'sund-varsel':
                    this.lyd.arp(294, [0, 3, 0], 0.14, 0.07);
                    break;
                case 'sund-stengt':
                    for (const s of [-1, 1])
                        this.fx.sprut(
                            { x: SUND.x + (s < 0 ? -42 : -8), y: SUND.y + (s < 0 ? 12 : -42) },
                            8
                        );
                    this.lyd.arp(233, [0, -4, -7], 0.16, 0.08);
                    this.lyd.noise(0.25, 0.1, 300);
                    break;
                case 'sund-apent':
                    this.si('Øresund er åpent igjen!', 6);
                    this.lyd.arp(392, [0, 4, 7, 12], 0.09, 0.06);
                    break;
                case 'krise':
                    this.si(`${b!.navn} mangler for mye! Få skip dit før ringen er full.`, 5);
                    this.lyd.tone(311, 233, 0.3, 'sawtooth', 0.06);
                    break;
                case 'kontor':
                    this.sprett.set(h.by!, 1);
                    this.fx.nyBy(b!);
                    this.si(
                        `Hansaen har fått kontor i ${b!.navn}. Byen tåler mer og har større lager.`,
                        5
                    );
                    this.lyd.arp(262, [0, 7, 12], 0.09, 0.06);
                    break;
                case 'kjopt':
                    // Alle skipene blir bedre, så det glimter i alle sammen
                    if (h.tekst === 'last' || h.tekst === 'seil')
                        for (const s of g.skip) {
                            const p = this.skipSted(s.id);
                            if (p) this.fx.glimt(p);
                        }
                    this.lyd.arp(523, [0, 4, 7, 12], 0.05, 0.06);
                    break;
                case 'aar':
                    this.lyd.arp(392, [0, 5, 9], 0.09, 0.05);
                    if (g.kommer.length === 1 && !(this.banner && this.banner.til > this.ur)) {
                        const id = g.kommer[0];
                        this.si(
                            `Neste år vil ${g.kart.by(id).navn} handle med ${VARENAVN[BYDATA[id].lager!]}.`,
                            6
                        );
                    }
                    break;
                case 'vunnet':
                    for (const x of g.byer.keys()) this.fx.mynter(g.kart.by(x), 9);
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
        if (this.pause) return 'Pause. Du kan fortsatt bygge og handle.';
        if (g.velgerKontor) return 'Klikk på en by med gul ring for å bygge kontoret der.';
        if (!g.ruter.length)
            return 'Bergen mangler korn. Danzig har korn. Dra en rute mellom byene.';
        if (this.banner && this.banner.til > this.ur) return this.banner.tekst;
        if (g.aar < 2 && g.kjopTotalt === 0 && g.harRad('skip'))
            return 'Du har råd til et skip til. Skipene seiler selv dit det er varer.';
        if (g.aar < 4 && g.sund !== 'stengt')
            for (const b of g.byer.values()) {
                const o = b.onsker.find((x) => g.utenVei(x) && x.alder > 5);
                if (o)
                    return `${g.kart.by(b.id).navn} mangler ${VARENAVN[o.vare]}. Hvilken by har det?`;
            }
        return '';
    }

    private ruteHud(r: Rute): RuteHud {
        const g = this.spill;
        const skip = g.skip.filter((s) => s.rute === r.id).length;
        const venter = g.venter(r.id);
        return {
            id: r.id,
            farge: RUTEFARGER[r.id],
            skip,
            venter,
            stopp: r.stopp.map((id) => ({ id, navn: g.kart.by(id).navn })),
        };
    }

    /** Ruta eller rutene som skal lyse mens resten dempes. */
    fremhev(id: number | null) {
        this.fremhevet = id;
    }

    lukkPanel() {
        this.panel = null;
        this.fremhevet = null;
        this.hudTid = 0;
    }

    /** Panelet legger seg der det dekker færrest byer, nær stedet eleven trykket. */
    private aapnePanel(p: Punkt, ruter: number[], by: string | null = null) {
        if (!ruter.length) return this.lukkPanel();
        // Den som trenger skip mest, står øverst
        const nod = (id: number) => {
            const h = this.ruteHud(this.spill.ruter.find((r) => r.id === id)!);
            return h.venter / (h.skip + 0.1);
        };
        ruter = [...ruter].sort((a, b) => nod(b) - nod(a)).slice(0, 6);
        const { clientWidth: w, clientHeight: h } = this.lerret;
        const b = PANEL_B;
        const l = ruter.length * 54 + (by ? 72 : 46) + (ruter.length === 1 ? 84 : 0);
        const q = this.tilSkjerm(p);
        const byer = [...this.spill.byer.keys()].map((id) =>
            this.tilSkjerm(this.spill.kart.by(id))
        );
        if (this.spill.sund !== 'apent') byer.push(this.tilSkjerm(SUND));
        if (this.spill.rover) byer.push(this.tilSkjerm(this.spill.kart.by(this.spill.rover.sted)));
        let best = { x: 12, y: 68, kost: Infinity };
        for (const x of [q.x + 60, q.x - b - 60, q.x - b / 2, 12, w - this.luftHoyre - b - 20])
            for (const y of [q.y + 50, q.y - l - 50, q.y - l / 2, 68, h - l - 72]) {
                const px = Math.max(12, Math.min(w - this.luftHoyre - b - 20, x));
                const py = Math.max(68, Math.min(h - l - 68, y));
                const dekket = byer.filter(
                    (c) => c.x > px - 40 && c.x < px + b + 40 && c.y > py - 40 && c.y < py + l + 60
                ).length;
                const kost = dekket * 1000 + Math.hypot(px + b / 2 - q.x, py + l / 2 - q.y);
                if (kost < best.kost) best = { x: px, y: py, kost };
            }
        this.panel = { x: best.x, y: best.y, by, ruter };
        this.hudTid = 0;
    }

    /** Åpner panelet for én rute. Trykk en gang til lukker. */
    visRute(id: number) {
        const r = this.spill.ruter.find((x) => x.id === id);
        if (!r || (this.panel?.ruter.length === 1 && this.panel.ruter[0] === id))
            return this.lukkPanel();
        const i = Math.floor((r.stopp.length - 1) / 2);
        const v = this.spill.kart.vei(r.stopp[i], r.stopp[i + 1]);
        this.aapnePanel(this.skipPunkt(v, v.lengde / 2, skyv(id)), [id]);
        this.valgt = null;
    }

    /** Alle rutene som er innom byen. */
    private visBy(id: string) {
        this.aapnePanel(this.spill.kart.by(id), this.ruterTil(id), id);
    }

    /** Neste trykk på en by lager en rute herfra. */
    nyRuteFra(by: string) {
        this.lukkPanel();
        this.valgt = { type: 'ny', fra: by };
        this.si('Trykk på byen ruta skal gå til.', 4);
    }

    /** Escape: slipp alt eleven holder på med. */
    avbryt() {
        this.lukkPanel();
        this.valgt = this.drag = null;
        this.spill.velgerKontor = false;
    }

    private ruterTil(by: string) {
        return this.spill.ruter.filter((r) => r.stopp.includes(by)).map((r) => r.id);
    }

    fjernStopp(rute: number, by: string) {
        this.spill.fjernStopp(rute, by);
        this.hudTid = 0;
    }

    fremhevRammet(ja: boolean) {
        this.visRammet = ja;
    }

    betalToll(ja: boolean) {
        this.lyd.unlock();
        this.spill.betalToll(ja);
        this.lyd.arp(ja ? 330 : 440, [0, ja ? 5 : -5], 0.08, 0.06);
        this.hudTid = 0;
    }

    private stedsnavn(sted: string) {
        const navn = this.spill.kart.by(sted).navn;
        return `${sted === 'havNordsjoen' || sted === 'havSkagerrak' ? 'i' : 'ved'} ${navn}`;
    }

    kjopKorn() {
        this.lyd.unlock();
        if (!this.spill.kjopKorn()) this.nei();
        this.hudTid = 0;
    }

    /** Kjøper eller sender vaktskipet mot sjørøverne. */
    jag() {
        this.lyd.unlock();
        const g = this.spill;
        this.hudTid = 0;
        if (g.jag() || !g.rover) return;
        this.nei();
        this.si(
            g.vakt ? 'Vaktskipet er alt på vei.' : `Et vaktskip koster ${ROVERE.pris} mark.`,
            4
        );
    }

    private traffRover(p: Punkt) {
        const r = this.spill.rover;
        if (!r) return false;
        const maks = Math.max(34, 26 * this.perPiksel);
        const b = this.spill.kart.by(r.sted);
        return [this.roverPos, b].some((q) => Math.hypot(q.x - p.x, q.y - p.y) < maks);
    }

    /** Går ruta gjennom sundet, eller forbi sjørøverne? */
    private rammet(r: Rute) {
        const g = this.spill;
        return r.stopp.some((b, i) => {
            const a = r.stopp[i - 1];
            if (!a) return false;
            // Uåret: rutene som er innom korn på lager
            if (g.uaar) return a === 'lubeck' || b === 'lubeck';
            return g.rover ? g.passerer(a, b, g.rover.sted) : g.gjennomSundet(a, b);
        });
    }

    /** Rutene eleven ser på akkurat nå, og hvor svake de andre skal være. */
    private fokus(): { ruter: number[]; svak: number } | null {
        if (this.fremhevet !== null) return { ruter: [this.fremhevet], svak: 0.14 };
        if (this.visRammet)
            return {
                ruter: this.spill.ruter.filter((r) => this.rammet(r)).map((r) => r.id),
                svak: 0.14,
            };
        if (this.drag) {
            const d = this.drag;
            return d.type === 'ny' || !this.harDratt ? null : { ruter: [d.rute], svak: 0.35 };
        }
        const hb = this.hoverBy;
        if (hb && this.ur - hb.fra > 0.06) {
            const ruter = this.ruterTil(hb.by);
            if (ruter.length) return { ruter, svak: 0.14 };
        }
        if (this.panel) return { ruter: this.panel.ruter, svak: 0.14 };
        if (this.hover !== null) return { ruter: [this.hover], svak: 0.45 };
        return null;
    }

    private erStille(id: number) {
        return this.ur - (this.iBruk.get(id) ?? this.ur) > 5;
    }

    private oppdaterStyrke() {
        const f = this.fokus();
        for (const r of this.spill.ruter) {
            const last = this.spill.skip.some((s) => s.rute === r.id && s.last.length);
            if (last || this.spill.venter(r.id) > 0 || !this.iBruk.has(r.id))
                this.iBruk.set(r.id, this.ur);
            const stille = this.erStille(r.id) ? 0.3 : 1;
            const maal = !f ? stille : f.ruter.includes(r.id) ? 1 : f.svak * stille;
            const naa = this.styrke.get(r.id) ?? 1;
            this.styrke.set(r.id, this.rolig ? maal : naa + (maal - naa) * 0.22);
        }
        return f;
    }

    protected etterBilde() {
        if (this.panel) {
            this.panel.ruter = this.panel.ruter.filter((id) =>
                this.spill.ruter.some((r) => r.id === id)
            );
            if (!this.panel.ruter.length) this.lukkPanel();
        }
        this.innom();
        this.hendelser();
        if (this.ur < this.hudTid) return;
        this.hudTid = this.ur + 0.12;
        const g = this.spill;
        const tapt = g.taptBy ? g.byer.get(g.taptBy)! : null;
        const antall = new Map<Vare, number>();
        for (const o of tapt?.onsker ?? []) antall.set(o.vare, (antall.get(o.vare) ?? 0) + 1);
        const verst = [...antall].sort((a, b) => b[1] - a[1])[0];
        this.paaHud({
            zoom: this.zoom,
            aar: g.aar,
            aarDel: g.aarTid / TALL.aarLengde,
            levert: g.levert,
            ledige: g.ledige,
            maksRuter: g.maksRuter,
            ruter: g.ruter.map((r) => this.ruteHud(r)),
            panel: this.panel && { ...this.panel },
            mark: g.mark,
            tjent: g.tjent,
            butikk: KJOP.map((id) => ({ id, pris: g.pris(id), antall: g.kjopt[id] })),
            velgerKontor: g.velgerKontor,
            sund:
                g.sund === 'apent'
                    ? null
                    : {
                          stengt: g.sund === 'stengt',
                          nr: g.sundNr,
                          igjen: Math.ceil(g.sundIgjen),
                          del: g.sundIgjen / g.sundTotal,
                          betaler: g.betalerToll,
                          harRad: g.mark >= SUND.toll,
                      },
            rover: g.rover && {
                sted: this.stedsnavn(g.rover.sted),
                del: Math.max(0, g.rover.igjen / g.rover.total),
                bytte: g.rover.bytte,
                vakt: !g.vakt ? 'ingen' : g.vakt.maal ? 'underveis' : 'klar',
                harRad: g.mark >= ROVERE.pris,
            },
            uaar: g.uaar && {
                her: g.uaar.her,
                igjen: Math.ceil(g.uaar.igjen),
                del: g.uaar.igjen / g.uaar.total,
                lager: g.kornLager,
                pris: g.kornPris,
                harRad: g.kornPris !== null && g.mark >= g.kornPris,
            },
            fakta:
                g.uaarSett && g.plan[0] === 'uaar'
                    ? 'uaar'
                    : g.ranet + g.fanget > 0
                      ? 'rovere'
                      : g.sundNr > 0
                        ? 'sund'
                        : null,
            fanget: g.fanget,
            tollBetalt: g.tollBetalt,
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
        const dt = Math.min(0.1, this.ur - this.sistTegnet);
        this.sistTegnet = this.ur;
        const mot = (v: number, til: number) =>
            this.rolig ? til : v + Math.max(-dt / 1.3, Math.min(dt / 1.3, til - v));
        this.uvaer = mot(this.uvaer, g.uaar ? (g.uaar.her ? 1 : 0.45) : 0);
        this.sperre = mot(this.sperre, g.sund === 'stengt' && !g.betalerToll ? 1 : 0);
        tegnSkyer(c, this.rolig ? 0 : this.ur);
        this.tegnLandvei();
        const fokus = this.oppdaterStyrke();
        // De dempede rutene først, så den eleven ser på, ligger øverst
        const ruter = [...g.ruter].sort(
            (x, y) => +!!fokus?.ruter.includes(x.id) - +!!fokus?.ruter.includes(y.id)
        );
        const synlige = new Set<string>();
        for (const r of ruter) {
            const tykk = fokus?.ruter.includes(r.id) ? 3 : this.erStille(r.id) ? -3 : 0;
            c.globalAlpha = this.styrke.get(r.id) ?? 1;
            for (let i = 0; i + 1 < r.stopp.length; i++) {
                const nokkel = `${r.id}|${[r.stopp[i], r.stopp[i + 1]].sort().join('|')}`;
                synlige.add(nokkel);
                if (!this.strekFra.has(nokkel)) this.strekFra.set(nokkel, this.ur);
                const p = this.sti(r.stopp[i], r.stopp[i + 1], r.id);
                // Stiplet når skipene ikke kommer fram
                const ny = (this.ur - this.strekFra.get(nokkel)!) / 0.5;
                if (g.sperret(r.stopp[i], r.stopp[i + 1])) c.setLineDash([2, 17]);
                else if (ny < 1 && !this.rolig) {
                    // Pennen trekker streken fram til byen
                    const l = g.kart.vei(r.stopp[i], r.stopp[i + 1]).lengde * 1.05;
                    c.setLineDash([l * (1 - (1 - ny) ** 2), l * 2]);
                }
                c.strokeStyle = SEPIA;
                c.lineWidth = 10.5 + tykk;
                c.stroke(p);
                c.strokeStyle = '#fdf1cf';
                c.lineWidth = 8.6 + tykk;
                c.stroke(p);
                c.strokeStyle = RUTEFARGER[r.id];
                c.lineWidth = 5.8 + tykk;
                c.stroke(p);
                c.setLineDash([]);
            }
            for (const e of [0, 1] as const) {
                const b = g.kart.by(r.stopp[e ? r.stopp.length - 1 : 0]);
                const h = this.haandtak(r, e);
                const naer =
                    Math.hypot(h.x - this.peker.x, h.y - this.peker.y) <
                    TREFF_HAANDTAK * this.perPiksel;
                c.beginPath();
                c.moveTo(b.x, b.y);
                c.lineTo(h.x, h.y);
                c.strokeStyle = SEPIA;
                c.lineWidth = 8;
                c.stroke();
                c.strokeStyle = RUTEFARGER[r.id];
                c.lineWidth = 5;
                c.stroke();
                c.beginPath();
                c.arc(h.x, h.y, naer ? 13 : 9, 0, 7);
                c.fillStyle = '#fdf3d6';
                c.fill();
                c.strokeStyle = SEPIA;
                c.lineWidth = 7;
                c.stroke();
                c.strokeStyle = RUTEFARGER[r.id];
                c.lineWidth = 4.4;
                c.stroke();
            }
        }
        for (const k of this.strekFra.keys()) if (!synlige.has(k)) this.strekFra.delete(k);
        c.globalAlpha = 1;
        this.fx.tegnUnder(c, dt, this.skala);
        this.tegnDrag();
        const seil: { y: number; mal: () => void }[] = [];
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
            const snu = g.kart.by(s.til).x < g.kart.by(s.fra).x ? -1 : 1;
            seil.push({
                y: p.y,
                mal: () => {
                    c.globalAlpha = this.styrke.get(s.rute) ?? 1;
                    this.seilskip(
                        p,
                        snu,
                        RUTEFARGER[s.rute],
                        'kogge',
                        0.54 + Math.min(g.last, 14) * 0.011,
                        s.d / 40,
                        s.last.map((x) => x.vare)
                    );
                },
            });
        }
        // Skip lenger sør ligger foran
        seil.sort((a, b) => a.y - b.y);
        for (const s of seil) s.mal();
        c.globalAlpha = 1;
        this.tegnRovere();
        this.tegnVakt();
        this.tegnSund();
        const danzig = g.kart.by('danzig');
        if (this.uvaer > 0) tegnRegn(c, danzig.x + 44, danzig.y, this.ur, this.uvaer, this.rolig);
        if (this.uvaer > 0)
            tegnTordensky(
                c,
                danzig.x + 58 + (1 - this.uvaer) * 60,
                danzig.y,
                this.rolig ? 0 : this.ur,
                Math.min(1, this.uvaer * 1.6) * 0.94
            );
        for (const id of g.kommer) this.tegnKommer(id);
        for (const b of g.byer.values()) this.tegnBy(b);
        if (!this.rolig) tegnMaaker(c, this.ur);
        this.fx.tegnOver(c, dt);
        this.tegnUtenfor();
        this.tegnMaal();
        if (!g.ruter.length) this.tegnHaand();
    }

    /** Hvor et skip er på kartet, eller null når det ligger ved kai eller er en kjerre. */
    private skipSted(id: number | undefined): Punkt | null {
        const g = this.spill;
        const s = g.skip.find((x) => x.id === id);
        if (!s || s.rute === LANDVEI || s.kai > 0 || s.fra === s.til) return null;
        return this.skipPunkt(g.kart.vei(s.fra, s.til), s.d, skyv(s.rute));
    }

    /** Et seilskip fra siden med kjølvann, som vugger på bølgene. Varene ligger på dekk. */
    private seilskip(
        p: Punkt & { vinkel: number },
        snu: number,
        farge: string,
        slag: Skipsslag,
        st: number,
        fase: number,
        varer: Vare[] = []
    ) {
        const c = this.c;
        c.save();
        c.translate(p.x, p.y);
        c.save();
        c.rotate(p.vinkel);
        c.scale(st, st);
        tegnKjolvann(c, this.rolig ? 0 : this.ur + fase, this.skala);
        c.restore();
        const vugg = this.rolig ? 0 : Math.sin(this.ur * 2.1 + fase);
        c.translate(0, -2 + vugg * 0.7);
        c.scale(st, st);
        c.save();
        c.scale(snu, 1);
        c.rotate(vugg * 0.045);
        tegnSkip(c, farge, slag, this.skala * st);
        c.restore();
        const bredde = Math.min(11, 38 / Math.max(1, varer.length));
        varer.forEach((v, i) => {
            c.save();
            c.translate((i - (varer.length - 1) / 2) * bredde, -5.5 - (i % 2) * 2);
            tegnVare(c, v, 7.4);
            c.restore();
        });
        c.restore();
    }

    /** En kjerre sett fra siden, med midten i 0,0. */
    private kjerre(st: number) {
        const c = this.c;
        c.save();
        c.scale(st, st);
        c.strokeStyle = BLEKK;
        c.lineWidth = 2;
        c.fillStyle = '#b9854a';
        c.beginPath();
        c.roundRect(-10, -7, 20, 9, 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#fffdf6';
        for (const x of [-5.5, 5.5]) {
            c.beginPath();
            c.arc(x, 4.5, 4, 0, 7);
            c.fill();
            c.stroke();
        }
        c.restore();
    }

    private tegnLandvei() {
        const g = this.spill;
        if (!g.landvei) return;
        const c = this.c;
        const [a, b] = g.landvei.stopp.map((id) => g.kart.by(id));
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.strokeStyle = '#8a6a43';
        c.lineWidth = 11;
        c.stroke();
        c.strokeStyle = '#e3cda4';
        c.lineWidth = 7;
        c.stroke();
        for (const s of g.skip) {
            if (s.rute !== LANDVEI || s.kai > 0) continue;
            const v = g.veiFor(LANDVEI, s.fra, s.til);
            const t = s.d / v.lengde;
            c.save();
            c.translate(v.p[0] + (v.p[2] - v.p[0]) * t, v.p[1] + (v.p[3] - v.p[1]) * t - 5);
            this.kjerre(1);
            s.last.forEach((p, i) => {
                c.save();
                c.translate((i - (s.last.length - 1) / 2) * 7, -9);
                tegnVare(c, p.vare, 4.6);
                c.restore();
            });
            c.restore();
        }
    }

    /** Svart skip med årer som jager skipene i ringen sin, og tar igjen det første det når. */
    private tegnRovere() {
        const g = this.spill;
        const r = g.rover;
        if (!r) return;
        const c = this.c;
        const b = g.kart.by(r.sted);
        const pos = this.roverPos;
        if (pos.sted !== r.sted) Object.assign(pos, { x: b.x, y: b.y, sted: r.sted });
        let maal: Punkt = this.rolig
            ? b
            : { x: b.x + Math.cos(this.ur * 0.9) * 30, y: b.y + Math.sin(this.ur * 0.9) * 22 };
        let naer = ROVERE.radius * 1.35;
        for (const s of g.skip) {
            if (s.rute === LANDVEI || s.kai > 0 || !s.last.length) continue;
            const q = this.skipPunkt(g.kart.vei(s.fra, s.til), s.d, skyv(s.rute));
            const d = Math.hypot(q.x - b.x, q.y - b.y);
            if (d < naer) [naer, maal] = [d, q];
        }
        // Vaktskipet nærmer seg: de skyter på det og prøver å komme unna
        const v = g.vakt?.maal
            ? this.skipPunkt(g.kart.vei(g.vakt.sted, g.vakt.maal), g.vakt.d, 0)
            : null;
        if (v && !this.rolig) {
            const [dx, dy] = [b.x - v.x, b.y - v.y];
            const l = Math.hypot(dx, dy) || 1;
            if (l < 170) {
                maal = { x: b.x + (dx / l) * 52, y: b.y + (dy / l) * 40 };
                if (!this.pause && this.ur > this.nesteSkudd) {
                    this.nesteSkudd = this.ur + 0.55;
                    this.fx.skudd(pos, v);
                    this.fx.skudd(v, pos);
                    this.lyd.noise(0.06, 0.05, 1800);
                }
            }
        }
        if (!this.pause) {
            const dx = maal.x - pos.x;
            const dy = maal.y - pos.y;
            pos.x += dx * 0.09;
            pos.y += dy * 0.09;
            if (Math.hypot(dx, dy) > 3) {
                const snu = Math.atan2(dy, dx) - pos.vinkel;
                pos.vinkel += Math.atan2(Math.sin(snu), Math.cos(snu)) * 0.12;
            }
        }
        const puls = this.rolig ? 0.5 : (Math.sin(this.ur * 5) + 1) / 2;
        c.save();
        c.beginPath();
        c.arc(b.x, b.y, ROVERE.radius, 0, 7);
        c.fillStyle = `rgba(180,30,30,${0.12 + puls * 0.08})`;
        c.fill();
        c.setLineDash([9, 9]);
        c.lineDashOffset = this.rolig ? 0 : -this.ur * 14;
        c.strokeStyle = '#b41e1e';
        c.lineWidth = 3;
        c.stroke();
        c.setLineDash([]);
        c.restore();
        // Snur bare når det tydelig seiler andre veien, så seilet ikke blafrer fram og tilbake
        const retning = Math.cos(pos.vinkel);
        if (Math.abs(retning) > 0.25) this.roverSnu = retning < 0 ? -1 : 1;
        this.seilskip(pos, this.roverSnu, '#b41e1e', 'rover', 0.98, 0);
        if (r.bytte)
            this.tekst(`Bytte: ${r.bytte}`, b.x, b.y + ROVERE.radius + 16, 19, '#b41e1e', 800);
    }

    private roverSnu = 1;
    private nesteSkudd = 0;

    /** Vaktskipet: hvitt og rødt som hansaflaggene, og større enn handelsskipene. */
    private tegnVakt() {
        const g = this.spill;
        const v = g.vakt;
        if (!v) return;
        const b = g.kart.by(v.sted);
        const p = v.maal
            ? this.skipPunkt(g.kart.vei(v.sted, v.maal), v.d, 0)
            : { x: b.x, y: b.y + (this.rolig ? 0 : Math.sin(this.ur * 1.6) * 3), vinkel: 0 };
        const mot = v.maal ? g.kart.by(v.maal).x : b.x + 1;
        this.seilskip(p, mot < b.x ? -1 : 1, '#b3301e', 'vakt', 0.98, 2);
    }

    /** Bommen over Øresund: blinker som varsel, rød når den er nede, grønn når eleven betaler. */
    private tegnSund() {
        const g = this.spill;
        const c = this.c;
        // Kongens skip legger seg på tvers i sundet, og viker når det åpner eller eleven betaler
        if (this.sperre > 0) {
            const t = 1 - (1 - this.sperre) ** 2;
            for (const s of [-1, 1]) {
                c.globalAlpha = Math.min(1, this.sperre * 2);
                this.seilskip(
                    {
                        x: SUND.x + (s < 0 ? -42 : -8) + s * (1 - t) * 50,
                        y: SUND.y + (s < 0 ? 12 : -42) - s * (1 - t) * 34,
                        vinkel: s < 0 ? 0 : Math.PI,
                    },
                    -s,
                    '#b3301e',
                    'konge',
                    0.74,
                    s
                );
            }
            c.globalAlpha = 1;
        }
        if (g.sund === 'apent') return;
        const puls = this.rolig ? 0.5 : (Math.sin(this.ur * 5) + 1) / 2;
        const farge = g.sund === 'varsel' ? '#d18a0e' : g.betalerToll ? '#1d7a45' : '#b41e1e';
        c.save();
        c.translate(SUND.x, SUND.y);
        c.beginPath();
        c.arc(0, 0, 32 + puls * 7, 0, 7);
        c.globalAlpha = 0.28;
        c.fillStyle = farge;
        c.fill();
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(0, 0, 20, 0, 7);
        c.fillStyle = farge;
        c.fill();
        c.strokeStyle = '#fffdf6';
        c.lineWidth = 4;
        c.stroke();
        if (g.sund === 'stengt' && !g.betalerToll) {
            c.fillStyle = '#fffdf6';
            c.beginPath();
            c.roundRect(-12, -4, 24, 8, 2);
            c.fill();
        } else {
            // Kongens krone
            c.fillStyle = '#fffdf6';
            c.beginPath();
            c.moveTo(-10, 7);
            c.lineTo(-11, -6);
            c.lineTo(-5, 0);
            c.lineTo(0, -9);
            c.lineTo(5, 0);
            c.lineTo(11, -6);
            c.lineTo(10, 7);
            c.closePath();
            c.fill();
        }
        c.restore();
    }

    private tegnDrag() {
        const d = this.drag ?? this.valgt;
        if (!d) return;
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
            const naer = this.maalFor(d, this.peker);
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

    /** Ring rundt byen linja vil feste seg til, og prisen når draget kjøper en ny rute. */
    private tegnMaal() {
        const d = this.drag ?? this.valgt;
        if (!d) return;
        const g = this.spill;
        const c = this.c;
        const id = this.maalFor(d, this.peker);
        const farge = RUTEFARGER[(d.type === 'ny' ? this.nesteId() : d.rute) % RUTEFARGER.length];
        for (const x of [d.type === 'midt' ? null : d.fra, id]) {
            if (!x) continue;
            const b = g.kart.by(x);
            c.beginPath();
            c.arc(b.x, b.y, 33, 0, 7);
            c.strokeStyle = farge;
            c.lineWidth = 6;
            c.stroke();
        }
        if (d.type !== 'ny' || !id || g.ruter.length < g.maksRuter) return;
        const pris = g.pris('rute');
        if (pris === null) return;
        const b = g.kart.by(id);
        this.tekst(
            `Ny rute: ${pris}`,
            b.x,
            b.y + 64,
            21,
            g.harRad('rute') ? '#1d7a45' : '#c81e1e',
            800
        );
    }

    /** En by som blir med neste år: svak, så eleven kan planlegge. */
    private tegnKommer(id: string) {
        const c = this.c;
        const by = this.spill.kart.by(id);
        c.save();
        c.globalAlpha = 0.55;
        c.translate(by.x, by.y);
        tegnBybilde(c, id, this.skala);
        c.translate(0, 5);
        tegnSkilt(c, false, false, this.skala);
        tegnVare(c, BYDATA[id].lager!, 13.5);
        c.restore();
        this.bynavn(by.navn, by.x, by.y + 41, 24);
        this.tekst(`${TALL.startaar + BYDATA[id].aar}`, by.x, by.y + 61, 16, SEPIA, 800, '#fbf0d0');
    }

    private bynavn(t: string, x: number, y: number, str: number) {
        this.tekst(t, x, y, str, '#2a1606', 400, '#fffaf0', KARTSKRIFT);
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
        tegnBybilde(c, b.id, this.skala);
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
        c.translate(0, 5);
        tegnSkilt(c, b.kontor, krise, this.skala);
        const lager = BYDATA[b.id].lager;
        const tomt = lager === 'korn' && !!g.uaar?.her && !g.har(b.id, 'korn');
        if (tomt) c.globalAlpha *= 0.3;
        if (lager) tegnVare(c, lager, 13.5);
        else this.kjerre(1.2);
        if (tomt) {
            c.globalAlpha = 1;
            c.beginPath();
            c.moveTo(-13, 13);
            c.lineTo(13, -13);
            c.strokeStyle = '#c81e1e';
            c.lineWidth = 5;
            c.stroke();
        }
        c.restore();
        const korn = g.paaLager(b.id, 'korn');
        const visKorn = !!g.uaar && b.id !== 'danzig' && (korn > 0 || b.id === 'lubeck');
        if (visKorn) this.tegnLager(by.x, by.y + 68, korn);
        this.tegnHylle(b, by.x, by.y + (visKorn ? 97 : 69), visKorn);

        this.bynavn(by.navn, by.x, by.y + 41, 26);

        // Det byen mangler, i bobler over byen. Like varer deler én boble med et tall.
        // Stiplet rød = ingen rute kommer fram.
        const grupper = new Map<string, { vare: Vare; ute: boolean; antall: number; ny: number }>();
        for (const o of b.onsker) {
            const ute = g.utenVei(o);
            const k = o.vare + ute;
            const x = grupper.get(k) ?? { vare: o.vare, ute, antall: 0, ny: Infinity };
            x.antall++;
            x.ny = Math.min(x.ny, o.alder);
            grupper.set(k, x);
        }
        const alle = [...grupper.values()].sort((x, y) => x.vare.localeCompare(y.vare));
        const bredde = (x: { antall: number }) => (x.antall > 1 ? 54 : 34);
        let x0 = by.x - alle.reduce((sum, x) => sum + bredde(x) + 5, -5) / 2;
        alle.forEach((x, i) => {
            const br = bredde(x);
            const y = by.y - 76 + (krise && !this.rolig ? Math.sin(this.ur * 18 + i) * 1.5 : 0);
            const f = this.rolig ? 1 : 1 + 0.25 * Math.max(0, 1 - x.ny * 4) * +(g.aar > 0);
            c.save();
            c.translate(x0 + br / 2, y);
            x0 += br + 5;
            c.scale(f, f);
            tegnLapp(c, br, x.ute, i === (alle.length - 1) >> 1, this.skala);
            c.translate(-br / 2 + 17, 0);
            tegnVare(c, x.vare, 11.2);
            c.restore();
            if (x.antall > 1)
                this.tekst(`${x.antall}`, x0 - 5 - 15, y + 1, 23, x.ute ? '#b41e1e' : BLEKK, 800);
        });
    }

    /** Kasser under byen: varene skipene har lagt igjen her. Tallene kommer når eleven peker på byen. */
    private tegnHylle(b: BySt, x: number, y: number, utenKorn: boolean) {
        const egen = BYDATA[b.id].lager;
        const varer = [...b.lager].filter(
            ([v, n]) => n > 0 && v !== egen && !(utenKorn && v === 'korn')
        );
        if (!varer.length) return;
        const c = this.c;
        const stor = this.hoverBy?.by === b.id;
        const br = stor ? 58 : 32;
        c.save();
        // Hamburg ligger tett på, så Lübeck får kassene sine mot høyre
        c.translate(b.id === 'lubeck' ? x - 18 : x - (varer.length * br) / 2, y);
        for (const [v, n] of varer) {
            // Er det mer enn én, stikker en kasse til fram bak
            for (let i = stor ? 0 : Math.min(2, n - 1); i >= 0; i--) {
                c.beginPath();
                c.roundRect(1.5 + i * 2.5, -13 - i * 3, br - 5, 26, 3.5);
                c.fillStyle = i ? '#a9773c' : '#e9c586';
                c.fill();
                c.strokeStyle = '#2a1606';
                c.lineWidth = 2;
                c.stroke();
            }
            c.save();
            c.translate(stor ? 16 : br / 2 - 1, 0);
            tegnVare(c, v, 10);
            c.restore();
            if (stor) this.tekst(`${n}`, 39, 1, 21, BLEKK, 800, '#fff3d6');
            c.translate(br, 0);
        }
        c.restore();
    }

    /** Skilt under byen: så mye korn er igjen på lager. */
    private tegnLager(x: number, y: number, antall: number) {
        const c = this.c;
        c.beginPath();
        c.roundRect(x - 27, y - 13, 54, 26, 13);
        c.fillStyle = antall ? '#ffc928' : '#e6dfcc';
        c.fill();
        c.strokeStyle = BLEKK;
        c.lineWidth = 2.5;
        c.stroke();
        c.save();
        c.translate(x - 12, y);
        tegnVare(c, 'korn', 8);
        c.restore();
        this.tekst(`${antall}`, x + 10, y, 19, BLEKK, 800);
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

// 0, 6, -6, 12, -12 ... så tolv ruter ligger tett rundt den ekte sjøveien
const skyv = (rute: number) => Math.ceil(rute / 2) * 6 * (rute % 2 ? 1 : -1);
