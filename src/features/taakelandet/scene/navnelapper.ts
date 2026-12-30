// Navnene over hodet på folk, og over stedene i byen. Alle som skal ha et navn, er med her: folk i byen, folk
// du møter ute, de andre elevene og stedene.
//
// Slik får noen et navn:
//   navngi(figur, { id: 'tora', navn: 'Tora', rolle: 'Fisker' })   så følger lappen figuren når den tegnes
//   s.lapper.fast({ id: 'smie', navn: 'Smia', x, y, z })            noe som står stille
//   s.lapper.vis({ id, navn, x, y, z })                             i hvert bilde, for noe som flytter seg selv
//   s.lapper.merk('smed', 'ny')                                     et merke over hodet: hen har noe nytt til deg

import * as T from 'three';
import { klem } from '../regler/tall';
import type { Hoyder } from '../regler/flater';
import type { Figur } from './figur';

/** `ny`: hen har noe nytt til deg. `klar`: du er ferdig med noe, og kan vise det fram. */
export type Lappmerke = 'ny' | 'klar';
export type Lapp = {
    /** Den samme hele tiden. For mestrene er det rollen: «smed», «kokk». */
    id: string;
    navn: string;
    /** Det hen gjør, i en liten linje under navnet. */
    rolle?: string;
    /** Adressen til et lite bilde foran navnet. */
    ikon?: string;
    /** Der lappen står: rett over hodet. */
    x: number;
    y: number;
    z: number;
    /** Den du skal til nå. Den viker aldri, synes langt unna, og skimtes gjennom vegger. */
    viktig?: boolean;
    merke?: Lappmerke | null;
    /** Så langt unna synes den, i meter. */
    langt?: number;
    /** Kommer du nærmere enn dette, tones den ut. For steder du alt er framme ved. */
    naer?: number;
    /** Det hen sier akkurat nå, i ei boble over navnet. */
    sier?: string;
    /** `venn`: en du går sammen med. `sted`: et hus eller en bod. */
    slag?: 'folk' | 'elev' | 'venn' | 'sted';
};
export type Hvem = Pick<Lapp, 'navn'> & Partial<Lapp>;

const LANGT = 21,
    /** Så langt unna synes et merke, også når navnet er for lite til å leses. */
    MERKELANGT = 40,
    VIKTIGLANGT = 90,
    /** Den du skal til, finner du igjen tvers over torget. */
    MAALLANGT = 60,
    /** Det du står ved. Innenfor dette har de nærmeste alltid navnet sitt. */
    NAER = 12,
    /** Her er du så nær at ingen kan ta feil av hvem navnet hører til. */
    INNTIL = 5,
    /** Så mange bilder går det mellom hver gang vi ser etter om noe står i veien. */
    SJELDEN = 8;

/* ---------- navn på figurer ---------- */
const NAVN = new WeakMap<Figur, Lapp>();
let nr = 0;
/** Gir en figur et navn. Lappen vises når figuren tegnes, og blir borte sammen med den. */
export const navngi = (f: Figur, h: Hvem) => {
    NAVN.set(f, { id: `f${nr++}`, x: 0, y: 0, z: 0, ...h });
    return f;
};
export const navnPaa = (f: Figur) => NAVN.get(f);

/* ---------- plassen på skjermen ---------- */
/** Midten, bunnen, halve bredden og høyden, i piksler. */
export type Boks = [x: number, y: number, b: number, h: number];
const treffer = (a: Boks, b: Boks, luft = 0) =>
    Math.abs(a[0] - b[0]) < a[2] + b[2] + luft &&
    a[1] - a[3] < b[1] + luft &&
    a[1] > b[1] - b[3] - luft;
/** Er stedet i bildet, er hele navnet det også. Går stedet ut av kanten, glir navnet med ut. */
export const holdInne = (x: number, halv: number, b: number) =>
    klem(x, halv + 6, b - halv - 6) + Math.min(0, x) + Math.max(0, x - b);
/**
 * Hvor mange linjer opp lappen må for å stå fritt. `naa` er der den står nå, så den blir der når den kan.
 * -1 når det ikke er plass.
 */
export const ledigLinje = (q: Boks, brukt: Boks[], naa: number, linjer = 3) => {
    const fri = (n: number, luft: number) =>
        !brukt.some((b) => treffer([q[0], q[1] - n * (q[3] + 3), q[2], q[3]], b, luft));
    // Den flytter seg ned igjen først når det er god plass, så den ikke spretter opp og ned.
    if (fri(0, naa ? 7 : 0)) return 0;
    if (naa > 0 && fri(naa, 0)) return naa;
    for (let n = 1; n < linjer; n++) if (fri(n, 2)) return n;
    return -1;
};

/* ---------- lappene ---------- */
type Vist = {
    el: HTMLDivElement;
    l: Lapp;
    /** Det som står på lappen nå. Er det likt, røres ikke siden. */
    tekst: string;
    merke: Lappmerke | null;
    b: number;
    h: number;
    /** Høyden i landet, jevnet ut, så lappen ikke hopper når figuren gjør det. */
    y: number;
    linje: number;
    /** Hvor mange piksler den er flyttet opp nå. */
    opp: number;
    syn: number;
    skrevet: number;
    framme: boolean;
    skjult: boolean;
    sett: number;
    ramme: number;
};
const P = new T.Vector3();
const lagEl = () => {
    const d = document.createElement('div');
    d.className = 'taake-navn';
    d.style.display = 'none';
    d.append(
        document.createElement('q'),
        document.createElement('i'),
        document.createElement('b'),
        document.createElement('small')
    );
    return d;
};
/** Hvorfor en lapp vises. Lavest går først, og det er bare plass til så mange av hver. */
export const GRUNN = { maal: 0, naer: 1, merke: 2, elev: 3, ser: 4 } as const;
const PLASS = [6, 5, 3, 3, 1];
/**
 * Hvorfor denne lappen skal synes, eller -1. Målet og det du står ved, går først. Så de som har noe til deg, de
 * andre elevene, og til slutt det ene stedet du ser rett på. Resten er bare i veien.
 */
export const grunnen = (
    l: Pick<Lapp, 'slag' | 'viktig' | 'langt' | 'sier'>,
    d: number,
    merke: boolean,
    maal: boolean,
    /** Hvor langt fra midten av bildet, 0-1. */
    skjevt: number,
    framme = false
) => {
    // Litt slark, så ingen blinker når du står akkurat på grensa.
    const slark = framme ? 1.5 : 0,
        langt = (l.langt ?? LANGT) + slark;
    if (l.slag === 'venn' || (l.viktig && d < VIKTIGLANGT) || (l.sier && d < langt))
        return GRUNN.maal;
    if (maal && d < MAALLANGT + slark) return GRUNN.maal;
    if (d < Math.min(langt, NAER + slark)) return GRUNN.naer;
    if (merke && d < MERKELANGT + slark) return GRUNN.merke;
    if (d > langt) return -1;
    if (l.slag === 'elev') return GRUNN.elev;
    return l.slag === 'sted' && skjevt < (framme ? 0.2 : 0.13) ? GRUNN.ser : -1;
};
export class Navnelapper {
    /** Der det står noe på skjermen nå. Det folk sier, legger seg over dette. */
    readonly brukt: Boks[] = [];
    /** Navnene som aldri flytter seg, som den du skal til. Pila legger seg over dem. */
    readonly staar: Boks[] = [];
    /** Der pila mot målet står. Settes av viser.tsx, og navnene holder seg unna. */
    pila: Boks | null = null;
    /** Dit pila går til slutt. Navnet på den som står der, er tydeligst av alle. */
    maal: { x: number; z: number; id?: string } | null = null;
    /** Hodene i bildet nå: et navn skal ikke stå over hodet på feil person. */
    private hoder: { l: Lapp; x: number; y: number; d: number }[] = [];
    private til: HTMLElement;
    private hoyder: Hoyder;
    private vist = new Map<string, Vist>();
    private ledige: HTMLDivElement[] = [];
    private faste = new Map<string, Lapp>();
    private naa: Lapp[] = [];
    private merker = new Map<string, Lappmerke>();
    private ramme = 0;
    private bredde = 0;
    constructor(til: HTMLElement, hoyder: Hoyder) {
        this.til = til;
        this.hoyder = hoyder;
    }
    vis(l: Lapp) {
        this.naa.push(l);
    }
    /** Et sted, eller noen som alltid står der. Samme id skriver over den forrige. */
    fast(l: Lapp) {
        this.faste.set(l.id, l);
    }
    fjern(id: string) {
        this.faste.delete(id);
    }
    merk(id: string, m: Lappmerke | null) {
        if (m) this.merker.set(id, m);
        else this.merker.delete(id);
    }
    /** Figuren tegnes i dette bildet. Har den et navn, skal det stå over hodet. */
    figur(f: Figur) {
        const l = NAVN.get(f);
        if (!l) return;
        l.x = f.x;
        l.z = f.z;
        l.y = f.y + f.hopp + f.stor * (f.gjor === 'sitte' ? 1.75 : 2.25);
        this.naa.push(l);
    }

    private skriv(v: Vist, l: Lapp, merke: Lappmerke | null, maal: boolean) {
        const slag = l.slag ?? 'folk',
            sier = l.sier ?? '',
            tekst = [l.navn, l.rolle, l.ikon, slag, merke, sier, l.viktig || maal ? 1 : 0].join(
                '|'
            );
        v.l = l;
        if (tekst === v.tekst) return;
        v.tekst = tekst;
        v.merke = merke;
        const [q, i, b, s] = v.el.children as unknown as HTMLElement[];
        q.textContent = sier;
        q.hidden = !sier;
        i.className = merke ?? '';
        i.hidden = !merke;
        b.textContent = l.navn;
        b.hidden = !l.navn;
        b.style.backgroundImage = l.ikon ? `url("${l.ikon}")` : '';
        s.textContent = l.rolle ?? '';
        s.hidden = !l.rolle;
        v.el.className = `taake-navn ${slag}${l.ikon ? ' bilde' : ''}${l.viktig || maal ? ' viktig' : ''}`;
        // Målene leses bare når teksten er ny.
        v.el.style.display = '';
        v.b = v.el.offsetWidth / 2;
        v.h = v.el.offsetHeight;
        if (v.syn <= 0) v.el.style.display = 'none';
    }
    private ny(l: Lapp): Vist {
        const el = this.ledige.pop() ?? lagEl();
        if (!el.parentNode) this.til.append(el);
        const v: Vist = {
            el,
            l,
            tekst: '',
            merke: null,
            b: 0,
            h: 0,
            y: l.y,
            linje: 0,
            opp: 0,
            syn: 0,
            skrevet: 0,
            framme: false,
            skjult: true,
            // Ikke alle i samme bilde.
            sett: 0,
            ramme: 0,
        };
        this.vist.set(l.id, v);
        return v;
    }
    /** Et navn skal ikke stå på en husvegg. */
    private bakNoe(v: Vist, q: T.Vector3) {
        if (v.sett-- > 0) return v.skjult;
        v.sett = SJELDEN + (this.vist.size % 3);
        const { x, z } = v.l,
            // Midt på hodet, eller midt på skiltet.
            topp = v.y - 0.7,
            d = Math.hypot(x - q.x, z - q.z),
            n = Math.min(90, Math.ceil(d / 0.6));
        v.skjult = false;
        let x0 = q.x,
            y0 = q.y,
            z0 = q.z;
        for (let i = 1; i < n && !v.skjult; i++) {
            const t = i / n,
                x1 = q.x + (x - q.x) * t,
                y1 = q.y + (topp - q.y) * t,
                z1 = q.z + (z - q.z) * t;
            v.skjult =
                this.hoyder.sperrer(x1, y1, z1, y0, topp + 0.4, 0.45) ||
                this.hoyder.gjennomTak(x0, y0, z0, x1, y1, z1);
            x0 = x1;
            y0 = y1;
            z0 = z1;
        }
        return v.skjult;
    }
    /**
     * Kalles én gang i hvert bilde, når alt annet er tegnet. `stille` er når ingen navn skal synes, og `ute`
     * er når du ikke er nede i ei hule.
     */
    tegn(
        dt: number,
        kamera: T.PerspectiveCamera,
        jeg: { x: number; z: number },
        b: number,
        h: number,
        stille = false,
        ute = true
    ) {
        this.ramme++;
        this.brukt.length = this.staar.length = 0;
        if (this.pila) this.brukt.push(this.pila);
        if (b !== this.bredde) {
            // Skrifta følger bredden på skjermen. Da må alt måles på nytt.
            this.bredde = b;
            for (const v of this.vist.values()) v.tekst = '';
        }
        const c = kamera.position,
            alle: { v: Vist; d: number; o: number; g: number; fra: number }[] = [],
            naa = stille ? [] : this.naa,
            maal = stille ? null : this.finnMaal(ute);
        this.hoder.length = 0;
        const ta = (l: Lapp) => {
            const d = Math.hypot(l.x - jeg.x, l.z - jeg.z);
            if (d > VIKTIGLANGT && l.slag !== 'venn') return;
            P.set(l.x, l.y, l.z).project(kamera);
            const foran = P.z < 1,
                fast = l.slag === 'sted';
            if (foran && !fast && Math.abs(P.x) < 1.1)
                this.hoder.push({
                    l,
                    x: ((P.x + 1) / 2) * b,
                    y: ((1 - P.y) / 2) * h,
                    d: Math.hypot(l.x - c.x, l.z - c.z),
                });
            let v = this.vist.get(l.id);
            const merke = this.merker.get(l.id) ?? l.merke ?? null,
                g = grunnen(
                    l,
                    d,
                    !!merke,
                    l === maal,
                    foran ? Math.abs(P.x) : 1,
                    v?.framme && v.syn > 0
                );
            if (g < 0 || (l.naer && d < l.naer)) return;
            v ??= this.ny(l);
            v.ramme = this.ramme;
            this.skriv(v, l, merke, l === maal);
            const fra = [VIKTIGLANGT, NAER, MERKELANGT, l.langt ?? LANGT, l.langt ?? LANGT][g];
            // Den som kan hjelpe deg med noe, går foran en som bare går forbi.
            alle.push({ v, d, o: g * 1e3 + d - (v.framme ? 1.5 : 0) - (l.rolle ? 4 : 0), g, fra });
        };
        for (const l of naa) ta(l);
        if (!stille && ute) for (const l of this.faste.values()) ta(l);
        this.naa.length = 0;
        alle.sort((p, q) => p.o - q.o);
        const n = PLASS.map(() => 0);
        for (const { v, d, g, fra } of alle) {
            const { l } = v,
                venn = l.slag === 'venn',
                fast = venn || !!l.viktig || l === maal;
            v.y = Math.abs(l.y - v.y) > 3 ? l.y : v.y + (l.y - v.y) * Math.min(1, dt * 7);
            P.set(l.x, v.y, l.z).project(kamera);
            const inne = P.z < 1 && Math.abs(P.x) < 1.08 && Math.abs(P.y) < 1.15;
            v.framme = false;
            if (!inne) {
                // Kommer du tilbake, skal den være der med en gang.
                v.sett = 0;
                this.sett(v, 0);
                continue;
            }
            const plass = n[g] < PLASS[g] || fast;
            // Bare de du går sammen med, ser du navnet på gjennom vegger. Ellers viser pila hvor du skal.
            if (
                plass &&
                (venn || (!this.bakNoe(v, c) && (d < INNTIL || !this.feilHode(l, v, b, h))))
            ) {
                const x = ((P.x + 1) / 2) * b,
                    y = ((1 - P.y) / 2) * h,
                    q: Boks = [holdInne(x, v.b, b), y, v.b, v.h];
                if (l.sier) {
                    // Hele setningen skal kunne leses, også når den som sier den, står i kanten.
                    q[0] = klem(x, v.b + 10, b - v.b - 10);
                    // Øverst til venstre står målet ditt. Det skal ikke dekkes.
                    q[1] = klem(y, v.h + (q[0] - v.b < 150 ? 108 : 58), h - 10);
                }
                const linje = fast
                    ? 0
                    : ledigLinje(q, this.brukt, v.linje, l.slag === 'sted' || d < INNTIL ? 3 : 2);
                if (linje >= 0) {
                    v.framme = true;
                    n[g]++;
                    v.linje = linje;
                    const opp = linje * (v.h + 3);
                    v.opp = v.syn <= 0 ? opp : v.opp + (opp - v.opp) * Math.min(1, dt * 9);
                    this.brukt.push([q[0], q[1] - opp, q[2], q[3]]);
                    if (fast) this.staar.push(q);
                    v.el.style.transform = `translate3d(${q[0].toFixed(1)}px, ${(q[1] - v.opp).toFixed(1)}px, 0) translate(-50%, -100%)`;
                    // De lengst unna er svakere, så du ser hvem som er nær.
                    const ut = klem((fra + 1.5 - d) / (fra * 0.22), 0, 1),
                        inn = l.naer ? klem((d - l.naer) / 2.5, 0, 1) : 1,
                        vil = fast ? 1 : Math.min(ut, inn) * [1, 1, 0.85, 0.7, 0.6][g];
                    this.sett(v, v.syn + (vil - v.syn) * Math.min(1, dt * 9));
                    continue;
                }
            }
            this.flytt(v, b, h);
            this.sett(v, v.syn - dt * 5);
        }
        for (const [id, v] of this.vist) {
            if (v.ramme === this.ramme) continue;
            v.framme = false;
            this.flytt(v, b, h, kamera);
            this.sett(v, stille ? 0 : v.syn - dt * 5);
            if (v.syn > 0) continue;
            this.vist.delete(id);
            this.ledige.push(v.el);
        }
    }
    /** Den som står der pila ender. Er det både en person og et skilt der, er det personen. */
    private finnMaal(ute: boolean) {
        const m = this.maal;
        if (!m) return null;
        const valgt = m.id && this.faste.get(`sted:${m.id}`);
        if (valgt) return ute ? valgt : null;
        let best: Lapp | null = null,
            kort = 4.5;
        const se = (l: Lapp, tillegg: number) => {
            const d = Math.hypot(l.x - m.x, l.z - m.z) + tillegg;
            if (d >= kort) return;
            kort = d;
            best = l;
        };
        // De som bare går forbi, har ingen rolle.
        for (const l of this.naa) if (l.rolle && l.slag !== 'elev') se(l, 0);
        if (ute) for (const l of this.faste.values()) se(l, 1.5);
        return best as Lapp | null;
    }
    /** Står det en annen foran, så navnet ville sett ut som det var hens? `P` er der lappen skal stå. */
    private feilHode(l: Lapp, v: Vist, b: number, h: number) {
        if (l.slag === 'sted') return false;
        const x = ((P.x + 1) / 2) * b,
            y = ((1 - P.y) / 2) * h,
            meg = this.hoder.find((q) => q.l === l);
        return (
            !!meg &&
            this.hoder.some(
                (q) =>
                    q.l !== l &&
                    q.d < meg.d - 0.8 &&
                    Math.abs(q.x - x) < Math.min(v.b, 34) &&
                    q.y > y - 14 &&
                    q.y < y + 64
            )
        );
    }
    /** En som tones ut, blir stående over hodet sitt så lenge. */
    private flytt(v: Vist, b: number, h: number, kamera?: T.PerspectiveCamera) {
        if (v.syn <= 0) return;
        if (kamera) P.set(v.l.x, v.y, v.l.z).project(kamera);
        if (P.z > 1) return this.sett(v, 0);
        v.el.style.transform = `translate3d(${holdInne(((P.x + 1) / 2) * b, v.b, b).toFixed(1)}px, ${(((1 - P.y) / 2) * h - v.opp).toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
    private sett(v: Vist, syn: number) {
        v.syn = syn < 0.02 ? 0 : Math.min(1, syn);
        // Tjue trinn er nok. Da skrives det bare når noe er endret.
        const trinn = Math.ceil(v.syn * 20) / 20;
        if (trinn === v.skrevet) return;
        if (!v.skrevet) v.el.style.display = '';
        v.el.style.opacity = String(trinn);
        if (!trinn) v.el.style.display = 'none';
        v.skrevet = trinn;
    }
    /** Hva som står på skjermen nå. Til prøvene. */
    get framme() {
        return [...this.vist.values()].filter((v) => v.framme).map((v) => v.l);
    }
    dispose() {
        for (const v of this.vist.values()) v.el.remove();
        for (const e of this.ledige) e.remove();
        this.vist.clear();
    }
}
