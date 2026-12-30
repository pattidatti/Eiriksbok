// Den åpne verdenen. Reglene for handelen står i sild.ts. Her er alt som gjør verdenen til en verden:
// eleven finner byene selv, velger sin egen ambisjon, og regissøren (regi.ts) sørger for at to spill ikke blir like.
// Ingen ting kan tapes for godt. Et uhell koster penger, tid eller omdømme.
import { SORBYER } from './sordata';
import { type Person, person } from '../folk';
import {
    BYGG,
    type BySt,
    type Byggslag,
    type Farkost,
    nyBy,
    nyTilstand,
    type Rute,
    Sild,
    type SildVare,
    SILDVARER,
    TALL,
    type Tilstand,
    type Veislag,
} from '../sild';
import { type Bydata, type Farvann, OPPDRAG, type Rammer } from '../oppstart';
import type { Bestilling } from '../folk';
import { AMBISJONER, ambisjon, nyeTilbud } from './ambisjoner';
import { ISVINTER, VERDENSBYER, VERDENSFARVANN, VERDENSKART, VERDENSVEIER } from './data';
import { hendelse, nesteHendelse, sagt } from './regi';
import { faktorene, lonning } from './faktor';
import { nyPest, pesten, pestvirkning } from './pest';
import { nyeRivaler, rivalene } from './rival';
import {
    fraVakter,
    gjennomSundet,
    kongens,
    nySjomakt,
    sjoaar,
    sjosteg,
    sjovirkning,
    stengt,
    SUNDET,
    sundtoll,
    verftTrenger,
    vernet,
} from './sjokrig';
import { nySlekt, slektsaar, slektsvirkning } from './slekt';
import {
    passer,
    stedfaktor,
    STORBYER,
    tomtverdi,
    VERK,
    verkdef,
    type Verkslag,
    VERKSLAG,
} from './storby';
import type { Paagaar, Verdensstat, Virkning } from './tilstand';
import { kast, merke, stokk } from './tilfeldig';

/** Så mange oppdrag er det i starten, før eleven velger selv. */
export const STARTOPPDRAG = OPPDRAG.length;

export const VTALL = {
    /** Prisen når byen aldri får varen, og så mye den faller når folk får alt de vil ha. */
    topp: 1.6,
    fall: 0.88,
    /** Sekunder det tar før prisen har stilt seg inn. */
    treg: 60,
    /** Minst så lenge er det mellom to hendelser, i år, og så mye mer kan det bli. */
    ro: [1.05, 0.9],
    /** Sekunder mellom hver ved arbeiderne på et stort byggverk bruker. */
    verkved: 5,
    /** Omdømmet eleven begynner med, og det som skal til for hver grad. */
    omdomme: 10,
    grader: [
        [0, 'Ukjent kjøpmann'],
        [20, 'Kjent kjøpmann'],
        [40, 'Storkjøpmann'],
        [60, 'Rådmann'],
        [85, 'Hansaens fremste'],
    ] as [number, string][],
};

/** Innholdet i en verden: hva byene kan lage, hva de vil ha, og hvor jorda er ekstra god. */
export interface Innhold {
    byer: Record<string, Bydata>;
    /** Bygget som går ekstra godt i en by. */
    gaver: Record<string, Byggslag>;
}
const verdener = new Map<number, Innhold>();
/** Byene slik de er i denne verdenen. Det samme frøet gir alltid det samme. */
export function innhold(fro: number): Innhold {
    const kjent = verdener.get(fro);
    if (kjent) return kjent;
    const byer: Record<string, Bydata> = {};
    for (const [id, d] of Object.entries(VERDENSBYER)) {
        let n = merke(id) % 9973;
        const tall = () => kast(fro, n++);
        const start = d.start ?? STARTOPPDRAG;
        const slag = [...d.bygg, ...stokk(d.kanskje, tall).slice(0, tall() < 0.4 ? 2 : 1)];
        // I storbyene er rådhuset og kirken store byggverk med sin egen plass
        const stor = STORBYER[id];
        if (stor) slag.push('boder');
        if (!stor?.verk.raadhus) slag.push(d.fremmed ? 'kontor' : 'raadhus');
        if (!stor && !d.innland) slag.push('katedral');
        if (!d.innland) slag.push('verft');
        // I starten åpner byggene ett for ett, i takt med oppdragene
        const naar = (b: Byggslag) =>
            b === 'hogst' && id === 'lubeck'
                ? 0
                : b === 'saltverk'
                  ? 1
                  : (id === 'lubeck' && ['bokker', 'salteri', 'lager'].includes(b)) ||
                      (id === 'skanor' && b !== 'sauegard' && d.bygg.includes(b)) ||
                      (id === 'luneburg' && b === 'lager')
                    ? 2
                    : STARTOPPDRAG;
        byer[id] = {
            fra: d.start === undefined ? 99 : start,
            tomter: stor?.aapner[0] ?? d.tomter,
            bygg: slag.map((b) => [b, naar(b)]),
            marked: [...d.marked, ...stokk(d.ekstra, tall).slice(0, 2)].map<
                Bydata['marked'][number]
            >(([vare, pris, tid]) => ({
                vare,
                // Saltet og silda har faste priser i starten, så alle får den samme begynnelsen
                pris: pris < 4 ? pris : Math.max(3, Math.round(pris * (0.85 + tall() * 0.3) * 0.9)),
                tid,
            })),
            vokser: d.vokser,
        };
        byer[id].marked.push(...(d.sor ?? []).map(([vare, pris, tid]) => ({ vare, pris, tid })));
    }
    // Fem byer i nord og fire i sør er ekstra flinke til én ting. De trekkes hver for seg, så en eldre verden er den samme
    const gaver: Record<string, Byggslag> = {};
    const del = (sor: boolean) => Object.keys(VERDENSBYER).filter((id) => id in SORBYER === sor);
    for (const [ider, antall, fra] of [
        [del(false), 5, 40000],
        [del(true), 9, 45000],
    ] as const) {
        let n = fra;
        for (const id of stokk([...ider], () => kast(fro, n++))) {
            if (Object.keys(gaver).length >= antall) break;
            const slag = byer[id].bygg
                .map(([b]) => b)
                .filter((b) => BYGG[b].ut && !['bokker', 'hogst', 'saltverk'].includes(b));
            const valgt = slag[Math.floor(kast(fro, n++) * slag.length)];
            if (valgt && !Object.values(gaver).includes(valgt)) gaver[id] = valgt;
        }
    }
    const ny = { byer, gaver };
    verdener.set(fro, ny);
    return ny;
}

const nyStat = (fro: number): Verdensstat => ({
    v: 1,
    fro,
    kast: 0,
    priser: {},
    sperret: [],
    speidere: [],
    ambisjon: null,
    tilbud: [],
    evner: {},
    omdomme: VTALL.omdomme,
    hendelse: null,
    neste: 0,
    vaert: [],
    jaget: 0,
    logg: [],
    rivaler: nyeRivaler(),
    faktorer: [],
});

/** Dagen på året en ny verden begynner, fra 0 til 1. */
export const VAAR = 0.17;

export class Verden extends Sild {
    constructor(lagret?: Tilstand, fro = 1) {
        super(lagret ?? { ...nyTilstand(), verden: nyStat(fro) });
        // Verdenen begynner om våren, så det første eleven ser, er en grønn by
        if (!lagret) this.s.tid = TALL.aar * VAAR;
        for (const b of this.byer) this.tilStorby(b);
        // Folk kan ha begynt å kjøpe noe nytt siden sist
        for (const [by, p] of Object.entries(this.v.priser)) {
            const n = this.bydata(by).marked.length;
            while (p.length < n) p.push(1.25);
        }
        this.v.rivaler ??= nyeRivaler();
        this.v.faktorer ??= [];
        this.v.pest ??= nyPest();
        // I en gammel lagring er det for sent til at den første pesten kan komme på dagen
        if (lagret && !this.v.slekt) this.v.pest.neste = Math.max(this.v.pest.neste, this.aar + 2);
        this.v.slekt ??= nySlekt(this);
        this.v.sjo ??= nySjomakt();
        fraVakter(this);
        // Tollen i sundet var en hendelse før. Nå er den en avtale som varer
        const h = this.v.hendelse;
        if (h?.id === 'sundtoll' && h.valg !== undefined) this.v.hendelse = null;
    }
    /** En by fra en eldre lagring får plass til alt det nye, og beholder alt den hadde. */
    private tilStorby(b: BySt) {
        const plan = STORBYER[b.id];
        if (!plan) return;
        b.tomter.forEach((t, i) => {
            const slag = t && VERKSLAG.find((x) => plan.verk[x] && VERK[x].som === t.slag);
            if (!slag) return;
            (b.verk ??= {})[slag] = { trinn: Math.min(t.trinn, VERK[slag].trinn.length) };
            b.tomter[i] = null;
        });
        this.nyeTomter(b);
        // En gammel åker midt i byen flytter ut, og fiskebuene ned til vannet
        b.tomter.forEach((t, i) => {
            if (!t || passer(b.id, i, t.slag)) return;
            const ny = b.tomter.findIndex((x, j) => !x && passer(b.id, j, t.slag));
            if (ny >= 0) [b.tomter[ny], b.tomter[i]] = [t, null];
        });
    }
    protected nyeTomter(b: BySt) {
        const plan = STORBYER[b.id];
        if (!plan) return super.nyeTomter(b);
        while (b.tomter.length < plan.aapner[Math.min(3, b.nivaa)]) b.tomter.push(null);
    }
    get v(): Verdensstat {
        return this.s.verden!;
    }
    /** Et nytt tilfeldig tall fra 0 til 1. */
    tall() {
        return kast(this.v.fro, 90000 + this.v.kast++);
    }

    // --- Det reglene for handelen spør om -------------------------------------------

    get alleByer() {
        return innhold(this.v.fro).byer;
    }
    get gaver() {
        return innhold(this.v.fro).gaver;
    }
    /** Er starten over, så eleven styrer selv? */
    get fri() {
        return this.s.oppdrag >= STARTOPPDRAG;
    }
    private readonly rammene: Rammer = {
        kart: VERDENSKART,
        is: null,
        skipfart: 1.2,
        vognfart: 1,
        last: 1.5,
        tempo: 0.7,
        venstre: ['riga', 'novgorod', 'reval'],
        oppdrag: OPPDRAG,
        dyrere: 1,
    };
    get rammer(): Rammer {
        // Den første byen settes opp før resten av verdenen er klar
        const r = this.rammene;
        r.dyrere = this.dyrere;
        // Det første året er det ingen is, så eleven rekker å komme i gang
        r.is = this.fri ? [0.92, this.hendelsen?.id === 'hard-vinter' ? 0.24 : 0.08] : null;
        return r;
    }
    private storrelse = { k: '', n: 0 };
    /** Hvor mye eleven eier. Jo større handelshus, jo dyrere er det å bygge mer. */
    get eier() {
        const k = `${this.s.nr}|${this.s.ruter.length}|${Math.floor(this.s.tid)}`;
        if (this.storrelse.k !== k) {
            let n = 0;
            for (const b of Object.values(this.s.byer))
                for (const t of b.tomter) if (t) n += t.trinn;
            for (const r of this.s.ruter) n += r.farkoster.length * 0.6;
            this.storrelse = { k, n };
        }
        return this.storrelse.n;
    }
    get dyrere() {
        return Math.round((1 + Math.max(0, this.eier - 8) * 0.09) * 20) / 20;
    }
    protected landevei(a: string, b: string): number | undefined {
        return VERDENSVEIER[a < b ? `${a}|${b}` : `${b}|${a}`];
    }
    innland(by: string) {
        return !!VERDENSBYER[by].innland;
    }
    protected isby(by: string) {
        return (
            !!VERDENSBYER[by].is || (this.hendelsen?.id === 'hard-vinter' && ISVINTER.includes(by))
        );
    }
    get farvannene(): Farvann[] {
        return VERDENSFARVANN;
    }
    protected get harRovere() {
        return Object.keys(this.s.rovere.skip).length > 0;
    }
    get storm() {
        return this.hendelsen?.id === 'stormhost' && this.dag > 0.55 && this.dag < 0.95;
    }
    kjenner(p: Person) {
        return this.fri || (p.fra !== undefined && this.naadd(p.fra));
    }
    get bestilling() {
        const lonn = 1.1 + this.grad * 0.25;
        return { lonn: lonn * this.virker('bestilling'), mer: Math.min(16, this.aar * 2) };
    }
    /** Katedral og boder må ha en by som har vokst litt, og en tomt som passer. */
    kanBygge(by: string, plass?: number) {
        const { nivaa } = this.s.byer[by];
        const kan = super.kanBygge(by).filter((b) => b !== 'katedral' || nivaa > 0);
        if (!STORBYER[by]) return kan;
        return kan.filter(
            (b) =>
                (b !== 'boder' || (nivaa > 0 && this.antall(by, b) < 3)) &&
                (plass === undefined || passer(by, plass, b))
        );
    }
    /** Den beste ledige tomta for et bygg, eller -1. */
    besteTomt(by: string, slag: Byggslag) {
        const b = this.s.byer[by];
        if (!STORBYER[by]) return b.tomter.indexOf(null);
        let [best, n] = [-1, -9];
        b.tomter.forEach((t, i) => {
            if (t || !passer(by, i, slag)) return;
            const v = tomtverdi(b, i, slag);
            if (v > n) [best, n] = [i, v];
        });
        return best;
    }

    // --- De store byggverkene ---------------------------------------------------------

    antall(by: string, slag: Byggslag) {
        const verk = this.s.byer[by]?.verk;
        const som = verk && VERKSLAG.find((x) => VERK[x].som === slag);
        return super.antall(by, slag) + (som && verk[som]?.trinn ? 1 : 0);
    }
    verktrinn(by: string, slag: Verkslag) {
        return this.s.byer[by]?.verk?.[slag]?.trinn ?? 0;
    }
    /** Byggverket arbeiderne holder på med. Byggmesteren kan bare lede ett om gangen. */
    iArbeid(by: string): Verkslag | undefined {
        const v = this.s.byer[by].verk;
        return v && VERKSLAG.find((x) => v[x]?.del !== undefined);
    }
    /** Prisen for neste trinn, eller null når det er ferdig. */
    verkpris(by: string, slag: Verkslag) {
        const t = VERK[slag].trinn[this.verktrinn(by, slag)];
        if (!t) return null;
        return Math.round((t.pris * this.dyrere * this.virker('bygg')) / 10) * 10;
    }
    /** Er byen stor nok, og har byggmesteren tid? */
    kanVerk(by: string, slag: Verkslag) {
        const b = this.s.byer[by];
        return (
            this.fri &&
            !!STORBYER[by]?.verk[slag] &&
            b.nivaa >= VERK[slag].fra &&
            this.verkpris(by, slag) !== null &&
            !this.iArbeid(by)
        );
    }
    byggVerk(by: string, slag: Verkslag): boolean {
        const pris = this.verkpris(by, slag);
        if (pris === null || !this.kanVerk(by, slag) || this.s.mark < pris) return false;
        this.s.mark -= pris;
        const v = (this.s.byer[by].verk ??= {});
        v[slag] = { trinn: this.verktrinn(by, slag), del: 0 };
        this.si('verk', { by, tekst: slag });
        return true;
    }
    /** Arbeidet går dobbelt så fort når det er ved på lageret til bjelker og stillas. */
    private verkene(dt: number) {
        for (const b of this.byer) {
            const slag = b.verk && this.iArbeid(b.id);
            if (!slag) continue;
            const v = b.verk![slag]!;
            v.ved = (v.ved ?? 0) - dt;
            if (v.ved <= 0) {
                v.ved += VTALL.verkved;
                if (b.lager.ved > 1) {
                    b.lager.ved--;
                    delete v.tom;
                } else v.tom = true;
            }
            const verk = verkdef(b.id, slag);
            const d = verk.trinn[v.trinn];
            v.del! += ((dt / (d.aar * TALL.aar)) * (v.tom ? 1 : 2)) / 2;
            if (v.del! < 1) continue;
            b.verk![slag] = { trinn: v.trinn + 1 };
            this.omdomme(4);
            this.skriv(`${d.navn} i ${this.kart.by(b.id).navn} sto ferdig (${verk.navn}).`);
            this.si('verk-ferdig', { by: b.id, tekst: slag, tall: v.trinn + 1 });
        }
    }
    protected kjopelyst(b: BySt) {
        let n = super.kjopelyst(b) * this.virker('salg');
        if (!STORBYER[b.id]) return n;
        n *= 1 + this.verktrinn(b.id, 'kirke') * 0.1;
        const { tomter } = STORBYER[b.id];
        b.tomter.forEach((t, i) => {
            if (t?.slag === 'boder') n *= tomter[i].del === 'torget' ? 1.16 : 1.08;
        });
        return n;
    }
    protected kaitid(slag: Veislag, by: string) {
        const b = this.s.byer[by];
        if (slag !== 'sjo' || !STORBYER[by]) return 1;
        let n = [1, 0.6, 0.35][this.verktrinn(by, 'kran')];
        const { tomter } = STORBYER[by];
        b.tomter.forEach((t, i) => {
            if (t?.slag === 'lager' && tomter[i].del === 'havna') n *= 0.85;
        });
        return n;
    }
    protected framme(r: Rute, by: string) {
        const n = r.slag === 'land' ? [0, 2, 4, 7][this.verktrinn(by, 'mur')] : 0;
        if (!n) return;
        this.s.mark += n;
        this.si('portpenger', { by, tall: n });
    }
    pris(by: string, pris: number) {
        const n = super.pris(by, pris);
        return this.verktrinn(by, 'raadhus') > 1 ? Math.round(n * 1.08) : n;
    }
    /** Det andre eier, kan ikke rives. */
    riv(by: string, plass: number) {
        return this.s.byer[by].tomter[plass]?.slag !== 'rivalhus' && super.riv(by, plass);
    }
    /** Naboen til smia brenner. Et stort hus mister et trinn, og et lite må bygges opp igjen. */
    brenn(by: string, plass: number) {
        const t = this.s.byer[by].tomter[plass];
        if (!t || t.slag === 'rivalhus') return;
        if (t.trinn > 1) t.trinn--;
        t.del = null;
        this.si('brant', { by, tall: plass });
    }

    // --- Priser og virkninger -------------------------------------------------------

    /** Regnes ut på nytt når en ambisjon er nådd, eller en hendelse kommer eller går. */
    private virkninger: Virkning[] | null = null;
    regnPaaNytt() {
        this.virkninger = null;
    }
    /** Alt som virker på reglene nå: ambisjonene eleven har nådd, og hendelsen som er i gang. */
    get virkning(): Virkning[] {
        if (!this.virkninger) {
            const h = this.v.hendelse;
            const alle = Object.entries(this.v.evner).map(([id, n]) => ambisjon(id).evne(n));
            const x = h && hendelse(h.id).virkning?.(h);
            if (x) alle.push(x);
            alle.push(...slektsvirkning(this.v.slekt!), ...pestvirkning(this));
            alle.push(...sjovirkning(this));
            this.virkninger = alle;
        }
        return this.virkninger;
    }
    virker(
        hva:
            | 'skipfart'
            | 'vognfart'
            | 'last'
            | 'bygg'
            | 'farkost'
            | 'vei'
            | 'bestilling'
            | 'toll'
            | 'salg'
            | 'kampskip'
            | 'mannskap'
    ) {
        let n = 1;
        for (const x of this.virkning) n *= x[hva] ?? 1;
        return n;
    }
    /** Prisen på en vare i en by i forhold til vanlig: over 1 når folk mangler den. */
    prisnivaa(by: string, vare: SildVare) {
        const i = this.bydata(by).marked.findIndex((m) => m.vare === vare);
        let n = this.v.priser[by]?.[i] ?? 1.25;
        for (const x of this.virkning)
            if (!x.by || x.by === by) n *= (x.pris?.[vare] ?? 1) * (x.pris?.alt ?? 1);
        return n;
    }
    markedspris(by: string, m: { vare: SildVare; pris: number }) {
        return Math.max(1, m.pris * this.prisnivaa(by, m.vare));
    }
    protected fangst(slag: Byggslag, by: string, plass: number) {
        let n = this.gaver[by] === slag ? 1.5 : 1;
        const b = this.s.byer[by];
        n *= stedfaktor(b, plass, slag) * (1 + this.verktrinn(by, 'hospital') * 0.08);
        for (const x of this.virkning)
            if (!x.by || x.by === by) n *= (x.arbeid?.[slag] ?? 1) * (x.arbeid?.alt ?? 1);
        return n;
    }
    protected fart(slag: Veislag) {
        return super.fart(slag) * this.virker(slag === 'land' ? 'vognfart' : 'skipfart');
    }
    lasterom(slag: Veislag) {
        return Math.round(super.lasterom(slag) * this.virker('last'));
    }
    toll(by: string) {
        const h = this.hendelsen;
        if (h?.id === 'ny-toll' && h.by === by && h.valg !== 0) return 0.35;
        if (!VERDENSBYER[by].fremmed || this.antall(by, 'kontor')) return 0;
        return 0.35 * this.virker('toll');
    }
    byggpris(slag: Byggslag) {
        const k = BYGG[slag].fast || slag === 'katedral' ? 1 : this.dyrere;
        return Math.round((BYGG[slag].pris * k * this.virker('bygg')) / 5) * 5;
    }
    farkostpris(r: Rute) {
        return Math.round((super.farkostpris(r) * this.virker('farkost')) / 5) * 5;
    }
    veivalg(a: string, b: string) {
        const k = this.virker('vei');
        return super
            .veivalg(a, b)
            .map((v) => ({ ...v, pris: Math.round((v.pris * k * (1 + v.lengde / 1500)) / 5) * 5 }));
    }

    protected selges(by: string, v: SildVare) {
        return !this.v.sperret.includes(`${by}|${v}`);
    }
    /** Slår salget av en vare av eller på i en by. */
    sperr(by: string, vare: SildVare) {
        const k = `${by}|${vare}`;
        const l = this.v.sperret;
        this.v.sperret = l.includes(k) ? l.filter((x) => x !== k) : [...l, k];
    }
    erSperret(by: string, vare: SildVare) {
        return this.v.sperret.includes(`${by}|${vare}`);
    }

    /** Prisene stiger sakte mot toppen der folk venter på en vare. */
    private prisene(dt: number) {
        const k = 1 - Math.exp(-dt / VTALL.treg);
        for (const b of this.byer) {
            const m = this.bydata(b.id).marked;
            const p = (this.v.priser[b.id] ??= m.map(() => 1.25));
            for (let i = 0; i < m.length; i++) p[i] += (VTALL.topp - p[i]) * k;
        }
    }
    protected salg(b: BySt, vare: SildVare, grunnpris: number) {
        super.salg(b, vare, grunnpris);
        const m = this.bydata(b.id).marked;
        const i = m.findIndex((x) => x.vare === vare);
        const p = this.v.priser[b.id];
        // En større by svelger mer før prisen faller
        const tid = m[i].tid / this.kjopelyst(b);
        if (p) p[i] = Math.max(0.55, p[i] - (VTALL.fall * tid) / VTALL.treg);
    }

    // --- Tåka -----------------------------------------------------------------------

    /** Byer eleven har hørt om, men ikke funnet. */
    get rykter(): string[] {
        if (!this.fri) return [];
        const n = this.byer.length;
        if (this.hort.n !== n)
            this.hort = {
                n,
                ider: Object.keys(VERDENSBYER).filter((id) => {
                    const d = VERDENSBYER[id];
                    return (
                        !this.s.byer[id] &&
                        n >= (d.etter ?? 0) &&
                        d.nabo.some((x) => x in this.s.byer) &&
                        !!this.speidFra(id)
                    );
                }),
            };
        return this.hort.ider;
    }
    private hort = { n: -1, ider: [] as string[] };
    speider(by: string) {
        return this.v.speidere.find((x) => x.by === by);
    }
    speidpris() {
        const n = this.byer.length - 4;
        return Math.round((60 + n * 45) / 10) * 10;
    }
    /** Byen skipet drar ut fra: den nærmeste eleven kjenner. */
    speidFra(by: string) {
        const til = this.kart.by(by);
        return this.byer
            .map((b) => b.id)
            .filter((id) => !!this.speidvei(id, by))
            .map((id) => {
                const p = this.kart.by(id);
                return { id, l: Math.hypot(p.x - til.x, p.y - til.y) };
            })
            .sort((a, b) => a.l - b.l)[0]?.id;
    }
    /** Drar speideren dit med skip eller vogn? Null når det ikke går noen vei. */
    speidvei(fra: string, by: string): Veislag | null {
        if (!this.innland(by) && !this.innland(fra) && this.kart.har(fra, by)) return 'sjo';
        return this.landevei(fra, by) !== undefined ? 'land' : null;
    }
    /** Hvor lenge skipet er ute. */
    speidtid(by: string, fra: string) {
        return Math.min(20, 3 + this.vei(this.speidvei(fra, by)!, fra, by).lengde / 60);
    }
    speid(by: string): boolean {
        const pris = this.speidpris();
        const fra = this.speidFra(by);
        if (!fra || !this.rykter.includes(by) || this.speider(by) || this.s.mark < pris)
            return false;
        this.s.mark -= pris;
        const tar = this.speidtid(by, fra);
        this.v.speidere.push({ by, fra, ferdig: this.s.tid + tar, tar });
        this.si('speider', { by: fra, tekst: by });
        return true;
    }
    /** Byen kommer på kartet. */
    finnBy(id: string) {
        if (this.s.byer[id]) return;
        this.s.byer[id] = nyBy(id, this.bydata(id));
        this.tilStorby(this.s.byer[id]);
        this.v.speidere = this.v.speidere.filter((x) => x.by !== id);
        this.si('ny-by', { by: id });
        this.skriv(`Du fant veien til ${this.kart.by(id).navn}.`);
    }

    // --- Omdømmet --------------------------------------------------------------------

    /** Graden eleven har, fra 0. */
    get grad() {
        const n = VTALL.grader.findIndex(([x]) => x > this.v.omdomme);
        return (n < 0 ? VTALL.grader.length : n) - 1;
    }
    omdomme(n: number) {
        const for_ = this.grad;
        // En grad eleven har fått, er fast. Et uhell skal svi, ikke ta fra noen det de har bygd opp
        const gulv = VTALL.grader[for_][0];
        this.v.omdomme = Math.max(gulv, Math.min(100, this.v.omdomme + n));
        if (this.grad > for_) {
            this.si('grad', { tekst: VTALL.grader[this.grad][1], tall: this.grad });
            this.skriv(`Folk kalte deg ${VTALL.grader[this.grad][1].toLowerCase()}.`);
        }
    }
    skriv(tekst: string) {
        this.v.logg.push({ aar: this.aar, tekst, leder: this.v.slekt?.tidligere.length ?? 0 });
        // Nok til at hele spillet fra 1340 til 1500 får plass i krøniken
        if (this.v.logg.length > 400) this.v.logg.shift();
    }
    protected blirVenn(id: string) {
        const ny = !this.s.folk.venner.includes(id);
        super.blirVenn(id);
        if (!ny) return;
        this.omdomme(4);
        this.skriv(`${person(id).navn} i ${this.kart.by(person(id).by).navn} ble din venn.`);
    }
    protected holdtLofte() {
        this.omdomme(3);
    }
    /** Kommer varene for sent, faller avtalen bort, og folk husker det. */
    protected forSent(b: Bestilling) {
        this.avbestill(b.hvem);
        this.omdomme(-3);
        this.si('forsent', { by: person(b.hvem).by, tekst: b.hvem });
        return true;
    }

    // --- Ambisjonene -------------------------------------------------------------------

    /** Skal eleven velge en ny ambisjon nå? */
    get velger() {
        return this.fri && !this.v.ambisjon && this.v.tilbud.length > 0;
    }
    velgAmbisjon(id: string): boolean {
        if (!this.v.tilbud.includes(id)) return false;
        const a = ambisjon(id);
        this.v.ambisjon = { id, trinn: this.v.evner[id] ?? 0, fra: a.start?.(this) ?? 0 };
        this.v.tilbud = [];
        this.si('ambisjon', { tekst: a.tittel });
        return true;
    }
    /** Eleven vil heller gjøre noe annet. */
    byttAmbisjon() {
        const id = this.v.ambisjon?.id;
        this.v.ambisjon = null;
        this.v.tilbud = nyeTilbud(this, id);
    }
    get ambisjonNaa() {
        const n = this.v.ambisjon;
        if (!n) return null;
        const a = ambisjon(n.id);
        const maal = a.maal[n.trinn];
        const naa = Math.max(0, Math.min(maal, Math.floor(a.naa(this) - n.fra)));
        return { a, trinn: n.trinn, maal, naa };
    }
    /** Det eleven får for å nå et trinn. */
    ambisjonslonn(trinn: number) {
        return Math.round((this.dyrere * [120, 300, 700][trinn]) / 50) * 50;
    }
    private ambisjonen() {
        const n = this.ambisjonNaa;
        if (!n) {
            if (!this.v.tilbud.length) this.v.tilbud = nyeTilbud(this);
            return;
        }
        if (n.naa < n.maal) return;
        const lonn = this.ambisjonslonn(n.trinn);
        this.v.evner[n.a.id] = n.trinn + 1;
        this.virkninger = null;
        this.v.ambisjon = null;
        this.s.mark += lonn;
        this.v.tilbud = nyeTilbud(this);
        this.omdomme(6 + n.trinn * 3);
        this.skriv(`${n.a.tittel}: ${n.a.tekst(n.maal)}.`);
        this.si('naadd', { tekst: n.a.id, tall: lonn });
    }
    /** Hvor mange ambisjonstrinn eleven har nådd, og hvor mange som finnes. */
    get evnetall() {
        return Object.values(this.v.evner).reduce((n, x) => n + x, 0);
    }
    get evnetallMaks() {
        return AMBISJONER.length * 3;
    }

    // --- Hendelsene --------------------------------------------------------------------

    /** Hendelsen som virker nå. Det gjør den fra eleven har svart. */
    get hendelsen() {
        const h = this.v.hendelse;
        return h?.valg === undefined ? null : h;
    }
    /** Kortet eleven må svare på. Tida står stille så lenge. */
    get kort() {
        const h = this.v.hendelse;
        return h && h.valg === undefined ? h : null;
    }
    valgpris(koster?: number) {
        return koster ? Math.round((koster * this.dyrere) / 10) * 10 : 0;
    }
    svar(nr: number): string | null {
        const h = this.kort;
        const valg = h && hendelse(h.id).valg[nr];
        if (!h || !valg) return null;
        const pris = this.valgpris(valg.koster);
        if (this.s.mark < pris || (valg.kan && !valg.kan(this, h))) return null;
        this.s.mark -= pris;
        h.valg = nr;
        this.virkninger = null;
        valg.gjor?.(this, h);
        this.skriv(hendelse(h.id).logg(this, h));
        this.si('svart', { tekst: h.id, by: h.by });
        return sagt(valg.svar, h);
    }
    private ferdig(h: Paagaar) {
        hendelse(h.id).etter?.(this, h);
        this.v.vaert.push(h.id);
        this.v.hendelse = this.v.utsatt ?? null;
        delete this.v.utsatt;
        this.virkninger = null;
        this.si('over', { tekst: h.id, by: h.by });
    }
    /** Regissøren: én hendelse om gangen, og minst et år mellom dem. */
    private regi() {
        const { v, s } = this;
        const h = v.hendelse;
        // Slutten på krigen om Øresund venter ikke på tur, bare på at kortet før er borte
        const utfall = v.sjo!.utfall;
        if (utfall && (!h || h.valg !== undefined)) {
            // Holdt noe annet på, fortsetter det etterpå
            if (h) v.utsatt = h;
            const id = utfall === 'vunnet' ? 'sund-vunnet' : 'sund-tapt';
            v.hendelse = { id, farvann: SUNDET.id, fra: s.tid, til: s.tid + 1 };
            v.neste = Math.max(v.neste, s.tid + TALL.aar * VTALL.ro[0]);
            this.si('hendelse', { tekst: id });
            return;
        }
        if (h) {
            if (h.valg === undefined) return;
            const slutt = hendelse(h.id).slutt?.(this, h);
            if (s.tid < h.til && !slutt) return;
            this.ferdig(h);
            return;
        }
        if (!v.neste) v.neste = s.tid + TALL.aar * (0.7 + this.tall() * 0.6);
        // Ingen store nyheter mens eleven er i ferd med å velge eller holder på med et brev
        if (s.tid < v.neste || this.velger || this.leser) return;
        const ny = nesteHendelse(this);
        if (!ny) return;
        v.hendelse = ny;
        v.neste = s.tid + TALL.aar * (VTALL.ro[0] + this.tall() * VTALL.ro[1]);
        this.si('hendelse', { tekst: ny.id, by: ny.by });
    }
    /** Går denne sjøveien gjennom farvannet? */
    krysser(r: Rute, w: Farvann) {
        return r.slag === 'sjo' && this.naermest(r.a, r.b, w).naer < w.r;
    }
    /** Sjørøverne kommer til ett farvann, eller til flere. */
    slippRovere(farvann: string | Record<string, number>, antall = 0) {
        const hvor = typeof farvann === 'string' ? { [farvann]: antall } : farvann;
        this.roverneKommer((id) => hvor[id] ?? 0);
    }
    /** Sjørøverne er borte. */
    ingenRovere() {
        Object.assign(this.s.rovere, { skip: {}, ny: {}, ro: {}, gjem: {}, fredTil: 0, gratis: 0 });
    }
    protected vernet(farvann: string) {
        return vernet(
            this,
            this.farvannene.find((w) => w.id === farvann)!
        );
    }
    /** Et skip blir liggende når havna er stengt av is eller av en flåte. */
    frosset(r: Rute) {
        return super.frosset(r) || (r.slag === 'sjo' && this.sperret(r));
    }
    /** Er en av byene på veien stengt av en flåte? */
    sperret(r: Rute) {
        return !!this.v.sjo?.krig && (stengt(this, r.a) || stengt(this, r.b));
    }
    /** Kongen tar penger av skipene som går gjennom Øresund, eller tar lasten når det er krig. */
    protected stopp(r: Rute, f: Farkost) {
        if (f.tatt || r.slag !== 'sjo') return;
        const { sund, krig } = this.v.sjo!;
        if ((!krig && sund.hvem !== 'kongen') || !gjennomSundet(f.fra, f.til)) return;
        const { d } = this.naermest(f.fra, f.til, SUNDET);
        if (f.d < d) return;
        f.tatt = true;
        if (krig) {
            const her = kongens(this).some(
                (k) => Math.hypot(k.x - SUNDET.x, k.y - SUNDET.y) < SUNDET.r
            );
            const n = her ? this.halver(f) : 0;
            if (n) this.si('kongen-tok', { tall: n, skip: f.id });
            return;
        }
        if (sund.vilkaar === 'smugling') {
            // Om natta går det bra, som oftest
            if (this.tall() > 0.3) return;
            const n = this.halver(f);
            if (n) this.si('kongen-tok', { tall: n, skip: f.id });
            return;
        }
        const n = Object.values(f.last).reduce((a, b) => a + b, 0);
        if (!n) return;
        const tar = Math.min(this.s.mark, n * sundtoll(this));
        this.s.mark -= tar;
        this.si('sundtoll', { tall: tar, skip: f.id });
    }
    protected verksted(by: string, v: SildVare) {
        return super.verksted(by, v) || verftTrenger(this, by, v) > 0;
    }
    protected savner(by: string, v: SildVare) {
        const n = super.savner(by, v);
        const verft = verftTrenger(this, by, v);
        return verft ? Math.max(n, verft - this.s.byer[by].lager[v]) : n;
    }

    // --- Tida ----------------------------------------------------------------------------

    steg(dt: number) {
        // Kortene stanser tida, så ingen mister noe mens de leser
        if (this.kort || this.velger || this.v.sjo!.slag) return;
        const jaget = this.s.rovere.jaget;
        super.steg(dt);
        if (!this.s.startet) return;
        this.v.jaget += this.s.rovere.jaget - jaget;
        this.prisene(dt);
        this.verkene(dt);
        rivalene(this, dt);
        sjosteg(this, dt);
        for (const x of this.v.speidere.filter((x) => this.s.tid >= x.ferdig)) this.finnBy(x.by);
        if (Math.floor(this.s.tid * 2) === Math.floor((this.s.tid - dt) * 2) || !this.fri) return;
        this.ambisjonen();
        if (this.velger) return;
        this.regi();
        faktorene(this);
        pesten(this);
    }
    protected nyttAar() {
        const renter = this.v.evner.bankhuset;
        if (renter) {
            const n = Math.round(Math.min(2000, this.s.mark * 0.02 * renter));
            this.s.mark += n;
        }
        lonning(this);
        sjoaar(this);
        if (this.fri) slektsaar(this);
    }
    protected tollrapport() {
        if (this.fri) super.tollrapport();
    }
    /** Selger en farkost gir ikke penger tilbake to ganger, og beskjedene i året er få. */
    protected sesongen(host: boolean, stengt: boolean) {
        const s = this.s;
        if (this.host !== host && 'skanor' in s.byer && this.antall('skanor', 'fiske')) {
            this.si(this.host ? 'silda-kommer' : 'silda-drar');
        }
        if (this.stengt === stengt || !this.s.ruter.some((r) => this.isby(r.a) || this.isby(r.b)))
            return;
        this.si(this.stengt ? 'stenger' : 'aapner');
    }
    get neste(): { tekst: string; sek: number } {
        const til = (d: number) => ((d - this.dag + 1) % 1) * TALL.aar;
        const steg: [number, string][] = [];
        if (this.byer.some((b) => this.antall(b.id, 'fiske')))
            steg.push(
                [BYGG.fiske.sesong![0], 'Silda kommer om'],
                [BYGG.fiske.sesong![1], 'Silda drar om']
            );
        if (this.byer.some((b) => this.antall(b.id, 'korngard')))
            steg.push([BYGG.korngard.sesong![0], 'Kornet er modent om']);
        const { is } = this.rammer;
        if (is && this.s.ruter.some((r) => r.slag === 'sjo' && (this.isby(r.a) || this.isby(r.b))))
            steg.push([is[0], 'Havet fryser om'], [is[1], 'Isen går om']);
        steg.push([0, 'Nytt år om']);
        const [d, tekst] = steg.sort((a, b) => til(a[0]) - til(b[0]))[0];
        return { tekst, sek: til(d) };
    }

    /** Hopper over starten: byene og byggene fra de fem første oppdragene er på plass. */
    hopp() {
        const s = this.s;
        if (s.startet || s.oppdrag) return;
        s.oppdrag = STARTOPPDRAG;
        this.v.hoppet = true;
        this.nyeByer();
        const sett = (by: string, slag: Byggslag[]) =>
            slag.forEach((x) => {
                s.byer[by].tomter[this.besteTomt(by, x)] = {
                    slag: x,
                    trinn: 1,
                    del: null,
                    mangler: [],
                    stille: 0,
                };
            });
        sett('lubeck', ['hogst', 'bokker', 'lager']);
        sett('luneburg', ['saltverk']);
        sett('skanor', ['fiske', 'salteri']);
        s.mark = 1e6;
        this.koble('land', 'lubeck', 'luneburg');
        this.koble('sjo', 'lubeck', 'skanor');
        this.koble('land', 'lubeck', 'hamburg');
        s.mark = 500;
        s.startet = true;
        s.tid = TALL.aar * (1 + VAAR);
        s.byer.lubeck.nivaa = 1;
        this.nyeTomter(s.byer.lubeck);
        this.hendelser = [];
    }

    /** Hvor mange ulike varer som er solgt i år. */
    get slagIAar() {
        return SILDVARER.filter((v) => (this.s.iAar[v] ?? 0) > 0).length;
    }
}
