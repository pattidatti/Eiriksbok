// «Sild og salt», del 1 av den rolige utgaven av Hansaen. Eleven setter opp produksjonen selv.
// Fagregelen: silda kommer til Øresund bare om høsten, og fersk sild råtner fort. Skal den kunne
// selges, må salt og tønner ligge klare i Skanør FØR silda kommer. Da kan folk spise fisk hele året.
// Ingenting kan tapes. Eleven løser oppdrag i sitt eget tempo.
import kartJson from './kart/sild.json';
import { type Hendelse, type Kart, Sjokart, type Vei } from './felles';

export type SildVare = 'ved' | 'salt' | 'tonner' | 'sild' | 'saltsild';
export const SILDVARER: SildVare[] = ['ved', 'salt', 'tonner', 'sild', 'saltsild'];
export const VARENAVN: Record<SildVare, string> = {
    ved: 'ved',
    salt: 'salt',
    tonner: 'tønner',
    sild: 'fersk sild',
    saltsild: 'saltsild',
};

export type Byggslag = 'hogst' | 'saltverk' | 'bokker' | 'fiske' | 'salteri' | 'lager';
interface Bygg {
    navn: string;
    pris: number;
    inn: SildVare[];
    ut: SildVare | null;
    /** Hvor mye som kommer ut hver gang, og hvor mange sekunder det tar. */
    antall: number;
    tid: number;
    byer: string[];
    tekst: string;
}
export const BYGG: Record<Byggslag, Bygg> = {
    hogst: {
        navn: 'Skogshogst',
        pris: 40,
        inn: [],
        ut: 'ved',
        antall: 1,
        tid: 2.6,
        byer: ['lubeck', 'hamburg'],
        tekst: 'Feller trær til ved og planker.',
    },
    saltverk: {
        navn: 'Saltverk',
        pris: 60,
        inn: ['ved'],
        ut: 'salt',
        antall: 2,
        tid: 4,
        byer: ['luneburg'],
        tekst: 'Koker saltvann fra grunnen til det bare er salt igjen. Det trengs mye ved.',
    },
    bokker: {
        navn: 'Bøkker',
        pris: 50,
        inn: ['ved'],
        ut: 'tonner',
        antall: 1,
        tid: 3.2,
        byer: ['lubeck', 'hamburg', 'skanor'],
        tekst: 'En bøkker lager tønner av tre.',
    },
    fiske: {
        navn: 'Fiskebuer',
        pris: 50,
        inn: [],
        ut: 'sild',
        antall: 1,
        tid: 1,
        byer: ['skanor'],
        tekst: 'Fisker sild. Den kommer bare om høsten.',
    },
    salteri: {
        navn: 'Salteri',
        pris: 70,
        inn: ['sild', 'salt', 'tonner'],
        ut: 'saltsild',
        antall: 1,
        tid: 0.8,
        byer: ['skanor', 'lubeck'],
        tekst: 'Renser silda og legger den i tønner med salt. Da holder den seg lenge.',
    },
    lager: {
        navn: 'Lagerhus',
        pris: 50,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        byer: ['lubeck', 'hamburg', 'luneburg', 'skanor'],
        tekst: 'Gir plass til mer av hver vare.',
    },
};

/** Det folk i byen kjøper, og hva de betaler. `tid` er sekunder mellom hvert kjøp. */
export const MARKED: Record<string, { vare: SildVare; pris: number; tid: number }[]> = {
    lubeck: [
        { vare: 'saltsild', pris: 12, tid: 7 },
        { vare: 'salt', pris: 9, tid: 7 },
        { vare: 'sild', pris: 2, tid: 3 },
    ],
    hamburg: [
        { vare: 'saltsild', pris: 15, tid: 2.4 },
        { vare: 'salt', pris: 10, tid: 8 },
    ],
    luneburg: [{ vare: 'saltsild', pris: 13, tid: 14 }],
    skanor: [],
};

export const TOMTER: Record<string, number> = { lubeck: 4, hamburg: 3, luneburg: 3, skanor: 4 };

export const TALL = {
    startaar: 1360,
    startmark: 200,
    /** Ett år, i sekunder. Silda er her fra august til november. */
    aar: 84,
    host: [0.58, 0.92] as [number, number],
    plass: 12,
    lagerhus: 16,
    /** Så lenge en tønne fersk sild holder seg på land, i snitt. */
    raatner: 16,
    vogn: { last: 5, fart: 32, kai: 1.4, pris: 25 },
    skip: { last: 10, fart: 52, kai: 2, pris: 45 },
    /** Tønner saltsild byen må ha spist før den vokser. */
    vokser: [15, 50],
};

export type Veislag = 'land' | 'sjo';
export interface Farkost {
    id: number;
    fra: string;
    til: string;
    d: number;
    kai: number;
    last: Partial<Record<SildVare, number>>;
}
export interface Rute {
    id: number;
    slag: Veislag;
    a: string;
    b: string;
    farkoster: Farkost[];
}
export interface ByggSt {
    slag: Byggslag;
    /** 0-1: hvor langt arbeidet er kommet. Null når det venter. */
    del: number | null;
    /** Varene som mangler akkurat nå. */
    mangler: SildVare[];
    /** Sekunder uten arbeid. */
    stille: number;
}
export interface BySt {
    id: string;
    lager: Record<SildVare, number>;
    tomter: (ByggSt | null)[];
    marked: number[];
    spist: number;
    nivaa: number;
    raatt: number;
}
/** Alt som må lagres. Ren JSON, så spillet kan fortsette en annen dag. */
export interface Tilstand {
    v: 1;
    tid: number;
    mark: number;
    byer: Record<string, BySt>;
    ruter: Rute[];
    nr: number;
    oppdrag: number;
    /** Laget og solgt i alt, og solgt saltsild i år. */
    laget: Record<SildVare, number>;
    solgt: Record<SildVare, number>;
    iAar: number;
    bestAar: number;
    raatnet: number;
    /** Sekunder siden noe ble solgt, og hvor mange lån eleven har fått. */
    tomt: number;
    laan: number;
    ferdigAar: number | null;
}

export interface Oppdrag {
    tittel: string;
    tekst: string;
    maal: number;
    lonn: number;
    naa: (g: Sild) => number;
}
export const OPPDRAG: Oppdrag[] = [
    {
        tittel: 'Hvitt gull',
        tekst: 'Selg 6 salt i Lübeck',
        maal: 6,
        lonn: 90,
        naa: (g) => g.s.solgt.salt,
    },
    {
        tittel: 'Sild i tønne',
        tekst: 'Lag 8 tønner saltsild',
        maal: 8,
        lonn: 100,
        naa: (g) => g.s.laget.saltsild,
    },
    {
        tittel: 'Fisk hele året',
        tekst: 'Selg 25 tønner saltsild',
        maal: 25,
        lonn: 120,
        naa: (g) => g.s.solgt.saltsild,
    },
    {
        tittel: 'Det store sildeåret',
        tekst: 'Selg 35 tønner saltsild på ett år',
        maal: 35,
        lonn: 0,
        naa: (g) => Math.max(g.s.iAar, g.s.bestAar),
    },
];

const kart = new Sjokart(kartJson as unknown as Kart);
const landveier = new Map<string, Vei>();
/** Veien over land: nesten rett, med en liten sving. */
function landvei(a: string, b: string): Vei {
    const k = `${a}|${b}`;
    const v = landveier.get(k);
    if (v) return v;
    const [p, q] = a < b ? [kart.by(a), kart.by(b)] : [kart.by(b), kart.by(a)];
    const [dx, dy] = [q.x - p.x, q.y - p.y];
    const pkt: number[] = [];
    for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const o = Math.sin(t * Math.PI * 2) * 0.06;
        pkt.push(p.x + dx * t - dy * o, p.y + dy * t + dx * o);
    }
    if (a > b) {
        const s: number[] = [];
        for (let i = pkt.length - 2; i >= 0; i -= 2) s.push(pkt[i], pkt[i + 1]);
        pkt.splice(0, pkt.length, ...s);
    }
    const l = [0];
    for (let i = 2; i < pkt.length; i += 2)
        l.push(l[l.length - 1] + Math.hypot(pkt[i] - pkt[i - 2], pkt[i + 1] - pkt[i - 1]));
    const ny = { p: pkt, l, lengde: l[l.length - 1] };
    landveier.set(k, ny);
    return ny;
}

const tomt = (): Record<SildVare, number> => ({
    ved: 0,
    salt: 0,
    tonner: 0,
    sild: 0,
    saltsild: 0,
});

export class Sild {
    readonly kart = kart;
    s: Tilstand;
    hendelser: Hendelse[] = [];

    constructor(lagret?: Tilstand) {
        this.s = lagret ?? {
            v: 1,
            tid: 0,
            mark: TALL.startmark,
            byer: Object.fromEntries(
                Object.entries(TOMTER).map(([id, n]) => [
                    id,
                    {
                        id,
                        lager: tomt(),
                        tomter: Array(n).fill(null),
                        marked: MARKED[id].map((m) => m.tid),
                        spist: 0,
                        nivaa: 0,
                        raatt: 0,
                    },
                ])
            ),
            ruter: [],
            nr: 1,
            oppdrag: 0,
            laget: tomt(),
            solgt: tomt(),
            iAar: 0,
            bestAar: 0,
            raatnet: 0,
            tomt: 0,
            laan: 0,
            ferdigAar: null,
        };
    }

    get byer() {
        return Object.values(this.s.byer);
    }
    get aar() {
        return Math.floor(this.s.tid / TALL.aar);
    }
    /** Hvor langt på året det er, fra 0 til 1. */
    get dag() {
        return (this.s.tid / TALL.aar) % 1;
    }
    get host() {
        return this.dag >= TALL.host[0] && this.dag < TALL.host[1];
    }
    /** Sekunder til silda kommer, eller til den drar igjen. */
    get tilSilda() {
        const d = this.host ? TALL.host[1] - this.dag : (TALL.host[0] - this.dag + 1) % 1;
        return d * TALL.aar;
    }
    get ferdig() {
        return this.s.oppdrag >= OPPDRAG.length;
    }

    private si(type: string, h: Partial<Hendelse> = {}) {
        this.hendelser.push({ type, ...h });
    }

    antall(by: string, slag: Byggslag) {
        return this.s.byer[by].tomter.filter((t) => t?.slag === slag).length;
    }

    plass(by: string) {
        return TALL.plass + this.antall(by, 'lager') * TALL.lagerhus;
    }

    // --- Elevens grep ---------------------------------------------------------

    kanBygge(by: string): Byggslag[] {
        return (Object.keys(BYGG) as Byggslag[]).filter((b) => BYGG[b].byer.includes(by));
    }

    bygg(by: string, plass: number, slag: Byggslag): boolean {
        const b = this.s.byer[by];
        const v = BYGG[slag];
        if (b.tomter[plass] !== null || !v.byer.includes(by) || this.s.mark < v.pris) return false;
        this.s.mark -= v.pris;
        b.tomter[plass] = { slag, del: null, mangler: [], stille: 0 };
        this.si('bygd', { by, tall: plass, tekst: slag });
        return true;
    }

    riv(by: string, plass: number): boolean {
        const t = this.s.byer[by].tomter[plass];
        if (!t) return false;
        this.s.mark += Math.floor(BYGG[t.slag].pris / 2);
        this.s.byer[by].tomter[plass] = null;
        for (const v of SILDVARER)
            this.s.byer[by].lager[v] = Math.min(this.plass(by), this.s.byer[by].lager[v]);
        this.si('revet', { by, tall: plass });
        return true;
    }

    vei(slag: Veislag, a: string, b: string): Vei {
        return slag === 'land' ? landvei(a, b) : kart.vei(a, b);
    }

    /** Hvilke veier som går an mellom to byer, og hva de koster. Første farkost er med. */
    veivalg(a: string, b: string): { slag: Veislag; pris: number; lengde: number }[] {
        if (a === b) return [];
        const over = (id: string) => id === 'skanor';
        const ut: { slag: Veislag; pris: number; lengde: number }[] = [];
        if (!over(a) && !over(b)) {
            const l = landvei(a, b).lengde;
            ut.push({ slag: 'land', pris: Math.round((30 + l * 0.15) / 5) * 5, lengde: l });
        }
        if (a !== 'luneburg' && b !== 'luneburg')
            ut.push({ slag: 'sjo', pris: 60, lengde: kart.vei(a, b).lengde });
        return ut.filter((v) => !this.finnRute(v.slag, a, b));
    }

    finnRute(slag: Veislag, a: string, b: string) {
        return this.s.ruter.find(
            (r) => r.slag === slag && ((r.a === a && r.b === b) || (r.a === b && r.b === a))
        );
    }

    koble(slag: Veislag, a: string, b: string): Rute | null {
        const v = this.veivalg(a, b).find((x) => x.slag === slag);
        if (!v || this.s.mark < v.pris) return null;
        this.s.mark -= v.pris;
        const r: Rute = { id: this.s.nr++, slag, a, b, farkoster: [] };
        this.s.ruter.push(r);
        this.nyFarkost(r);
        this.si('koblet', { by: b });
        return r;
    }

    private nyFarkost(r: Rute) {
        const fra = r.farkoster.length % 2 ? r.b : r.a;
        r.farkoster.push({ id: this.s.nr++, fra, til: fra, d: 0, kai: 0.3, last: {} });
    }

    farkostpris(r: Rute) {
        return TALL[r.slag === 'land' ? 'vogn' : 'skip'].pris;
    }

    kjopFarkost(id: number): boolean {
        const r = this.s.ruter.find((x) => x.id === id);
        if (!r || this.s.mark < this.farkostpris(r) || r.farkoster.length >= 6) return false;
        this.s.mark -= this.farkostpris(r);
        this.nyFarkost(r);
        this.si('farkost', { by: r.a });
        return true;
    }

    /** Selger en farkost for halv pris. Den siste kan ikke selges. */
    selgFarkost(id: number): boolean {
        const r = this.s.ruter.find((x) => x.id === id);
        if (!r || r.farkoster.length < 2) return false;
        const f = r.farkoster.pop()!;
        for (const v of SILDVARER) this.legg(f.fra, v, f.last[v] ?? 0);
        this.s.mark += Math.floor(this.farkostpris(r) / 2);
        return true;
    }

    // --- Tiden går ------------------------------------------------------------

    private legg(by: string, v: SildVare, n: number) {
        const l = this.s.byer[by].lager;
        l[v] = Math.min(this.plass(by), l[v] + n);
    }

    steg(dt: number) {
        // Året begynner først når eleven har bygd noe
        if (!this.s.tid && !this.s.ruter.length && !this.byer.some((b) => b.tomter.some(Boolean)))
            return;
        const [aar, host] = [this.aar, this.host];
        this.s.tid += dt;
        if (this.host !== host) this.si(this.host ? 'silda-kommer' : 'silda-drar');
        if (this.aar !== aar) {
            this.s.bestAar = Math.max(this.s.bestAar, this.s.iAar);
            this.s.iAar = 0;
            this.si('aar');
        }
        for (const b of this.byer) {
            for (const [i, t] of b.tomter.entries()) if (t) this.arbeid(b, t, i, dt);
            this.selg(b, dt);
            this.raatne(b, dt);
        }
        for (const r of this.s.ruter) for (const f of r.farkoster) this.kjor(r, f, dt);
        // Ingen skal sitte fast uten penger: går alt i stå, låner byrådet ut litt
        this.s.tomt += dt;
        if (this.s.tomt > 40 && this.s.mark < 60) {
            this.s.tomt = 0;
            this.s.laan++;
            this.s.mark += 60;
            this.si('laan', { tall: 60 });
        }
        const o = OPPDRAG[this.s.oppdrag];
        if (o && o.naa(this) >= o.maal) {
            this.s.oppdrag++;
            this.s.mark += o.lonn;
            if (this.ferdig) this.s.ferdigAar = this.aar;
            this.si('oppdrag', { tekst: o.tittel, tall: o.lonn });
        }
    }

    private arbeid(b: BySt, t: ByggSt, plass: number, dt: number) {
        const v = BYGG[t.slag];
        if (!v.ut) return;
        if (t.del === null) {
            t.mangler = v.inn.filter((x) => b.lager[x] < 1);
            const fullt = b.lager[v.ut] >= this.plass(b.id);
            if (t.mangler.length || fullt || (t.slag === 'fiske' && !this.host)) {
                t.stille += dt;
                return;
            }
            for (const x of v.inn) b.lager[x]--;
            t.del = 0;
            t.stille = 0;
        }
        t.del += dt / v.tid;
        if (t.del < 1) return;
        t.del = null;
        this.legg(b.id, v.ut, v.antall);
        this.s.laget[v.ut] += v.antall;
        this.si('laget', { by: b.id, vare: v.ut, tall: plass });
    }

    /** Prisen folk betaler. En by som har vokst, kjøper oftere. */
    private selg(b: BySt, dt: number) {
        MARKED[b.id].forEach((m, i) => {
            b.marked[i] -= dt * (1 + b.nivaa * 0.35);
            if (b.marked[i] > 0) return;
            // Litt salt holdes av til videre handel
            if (b.lager[m.vare] < (m.vare === 'salt' ? 3 : 1)) return void (b.marked[i] = 0);
            b.marked[i] = m.tid;
            b.lager[m.vare]--;
            this.s.mark += m.pris;
            this.s.tomt = 0;
            this.s.solgt[m.vare]++;
            this.si('solgt', { by: b.id, vare: m.vare, tall: m.pris });
            if (m.vare !== 'saltsild') return;
            this.s.iAar++;
            b.spist++;
            if (b.nivaa < TALL.vokser.length && b.spist >= TALL.vokser[b.nivaa]) {
                b.nivaa++;
                b.tomter.push(null);
                this.si('vokst', { by: b.id });
            }
        });
    }

    private raatne(b: BySt, dt: number) {
        if (!b.lager.sild) return void (b.raatt = 0);
        b.raatt += (b.lager.sild * dt) / TALL.raatner;
        if (b.raatt < 1) return;
        b.raatt -= 1;
        b.lager.sild--;
        this.s.raatnet++;
        this.si('raatnet', { by: b.id });
    }

    // --- Farkostene finner selv ut hva de skal ta med -----------------------------

    private verksted(by: string, v: SildVare) {
        return this.s.byer[by].tomter.some((t) => t && BYGG[t.slag].inn.includes(v));
    }
    /** Har byen bruk for varen selv? */
    bruker(by: string, v: SildVare) {
        return MARKED[by].some((m) => m.vare === v) || this.verksted(by, v);
    }

    /** Antall strekk fra `by` til nærmeste by som bruker varen, uten å reise innom `uten`. */
    private strekk(by: string, v: SildVare, uten: string): number {
        const ko: [string, number][] = [[by, 0]];
        const sett = new Set([by, uten]);
        while (ko.length) {
            const [x, n] = ko.shift()!;
            if (this.bruker(x, v)) return n;
            for (const r of this.s.ruter) {
                const y = r.a === x ? r.b : r.b === x ? r.a : null;
                if (y && !sett.has(y)) {
                    sett.add(y);
                    ko.push([y, n + 1]);
                }
            }
        }
        return Infinity;
    }

    private paaVei(by: string, v: SildVare) {
        let n = 0;
        for (const r of this.s.ruter)
            for (const f of r.farkoster) if (f.til === by && f.kai <= 0) n += f.last[v] ?? 0;
        return n;
    }

    /** Hvor mye av varen som bør reise fra a til b nå. */
    private overskudd(a: string, b: string, v: SildVare): number {
        const her = Math.floor(this.s.byer[a].lager[v]);
        if (!her) return 0;
        const plassB = this.plass(b);
        const der = this.s.byer[b].lager[v] + this.paaVei(b, v);
        const ledig = Math.floor(plassB - der);
        const til = this.strekk(b, v, a);
        if (til === Infinity || ledig < 1) return 0;
        if (this.bruker(a, v)) {
            if (v === 'sild') return 0;
            // Verkstedene går foran torget: salt til silda er mer verdt enn salt til suppa
            if (this.verksted(b, v) && !this.verksted(a, v))
                return Math.max(0, Math.min(her - 2, ledig));
            // Ellers får den som har minst
            const jevnt = Math.floor((her / this.plass(a) - der / plassB - 0.1) * this.plass(a));
            return Math.max(0, Math.min(jevnt, her - 2, ledig));
        }
        return Math.min(her, ledig);
    }

    private kjor(r: Rute, f: Farkost, dt: number) {
        const t = TALL[r.slag === 'land' ? 'vogn' : 'skip'];
        if (f.kai > 0) {
            f.kai -= dt;
            if (f.kai > 0) return;
            const til = f.fra === r.a ? r.b : r.a;
            f.last = {};
            let plass = t.last;
            const mulig = SILDVARER.map((v) => ({ v, n: this.overskudd(f.fra, til, v) }));
            // Én av hver etter tur, så en vare ikke fyller hele skipet
            for (let tok = true; tok && plass > 0;) {
                tok = false;
                for (const m of mulig) {
                    if (m.n < 1 || plass < 1) continue;
                    m.n--;
                    plass--;
                    tok = true;
                    f.last[m.v] = (f.last[m.v] ?? 0) + 1;
                    this.s.byer[f.fra].lager[m.v]--;
                }
            }
            f.til = til;
            f.d = 0;
            return;
        }
        f.d += t.fart * dt;
        if (f.d < this.vei(r.slag, f.fra, f.til).lengde) return;
        f.fra = f.til;
        f.d = 0;
        f.kai = t.kai;
        let n = 0;
        for (const v of SILDVARER) {
            let x = f.last[v] ?? 0;
            if (v === 'sild' && x) {
                // Halvparten av den ferske silda er råtten når skipet kommer fram
                const tapt = Math.ceil(x / 2);
                x -= tapt;
                this.s.raatnet += tapt;
                this.si('raatnet', { by: f.fra, tall: tapt });
            }
            this.legg(f.fra, v, x);
            n += x;
        }
        f.last = {};
        if (n) this.si('losset', { by: f.fra, tall: n });
    }

    /** Neste fornuftige grep, til hjelpeteksten nederst. */
    hint(): string {
        const s = this.s;
        const har = (slag: Byggslag) => this.byer.some((b) => this.antall(b.id, slag) > 0);
        const vei = (a: string, b: string) =>
            !!(this.finnRute('land', a, b) || this.finnRute('sjo', a, b));
        if (s.oppdrag === 0) {
            if (!har('hogst')) return 'Lübeck har skog. Trykk på byen og bygg skogshogst.';
            if (!har('saltverk')) return 'Lüneburg har saltvann i grunnen. Bygg et saltverk der.';
            if (!vei('lubeck', 'luneburg'))
                return 'Saltverket trenger ved fra Lübeck. Dra en vei mellom byene.';
            return 'Vogna tar ved den ene veien og salt den andre.';
        }
        if (s.oppdrag === 1) {
            if (!har('fiske')) return 'Silda svømmer inn til Skanør hver høst. Bygg fiskebuer der.';
            if (!har('salteri')) return 'Fersk sild råtner fort. Bygg et salteri i Skanør.';
            if (!har('bokker')) return 'Silda skal ligge i tønner. Bygg en bøkker.';
            if (!vei('lubeck', 'skanor')) return 'Dra en sjøvei fra Lübeck til Skanør.';
            if (!this.host)
                return 'Få salt og tønner på lager i Skanør før silda kommer til høsten.';
            return 'Silda er her! Nå trengs både salt og tønner i Skanør.';
        }
        if (s.oppdrag === 2) {
            if (!s.ruter.some((r) => r.a === 'hamburg' || r.b === 'hamburg'))
                return 'Hamburg kjøper også saltsild, og betaler mer. Koble den til.';
            return 'Fyll Skanør med salt og tønner før høsten, så blir det mer saltsild.';
        }
        if (s.oppdrag === 3 && !this.host && this.s.byer.skanor.lager.salt < 10)
            return 'Lite salt i Skanør. Flere vogner fra Lüneburg eller et saltverk til kan hjelpe.';
        return '';
    }
}

/** Færre år gir flere stjerner. */
export const sildStjerner = (aar: number) => (aar <= 6 ? 3 : aar <= 9 ? 2 : 1);
