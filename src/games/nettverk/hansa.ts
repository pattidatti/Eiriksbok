// Kapittel 1: Hansaen. Eleven BYGGER nettet.
// Fagregelen: hver by lager én ting og mangler andre. Handel er å koble den som mangler noe,
// til den som har det. Bergen har tørrfisk, men får ikke nok korn til å mette byen.
import kartJson from './kart/hansa.json';
import {
    lagRng,
    Sjokart,
    type Hendelse,
    type Kart,
    type Rng,
    type Rute,
    punktPaa,
    type Skip,
    type Vei,
} from './felles';

export type Vare = 'fisk' | 'korn' | 'salt' | 'klede' | 'ull' | 'pels';

export const VARENAVN: Record<Vare, string> = {
    fisk: 'fisk',
    korn: 'korn',
    salt: 'salt',
    klede: 'tøy',
    ull: 'ull',
    pels: 'pels',
};

interface ByData {
    /** null = byen lager ingenting selv, men er et sted å laste om. */
    lager: Vare | null;
    mangler: Vare[];
    /** Året byen blir med. 0 = fra start. */
    aar: number;
    /** Hansaen hadde kontor her: et eget handelssamfunn i en fremmed by. */
    kontor?: boolean;
}

export const BYDATA: Record<string, ByData> = {
    bergen: { lager: 'fisk', mangler: ['korn', 'korn', 'klede'], aar: 0, kontor: true },
    danzig: { lager: 'korn', mangler: ['fisk', 'salt', 'klede'], aar: 0 },
    lubeck: { lager: 'salt', mangler: ['fisk', 'korn', 'pels'], aar: 0 },
    brugge: { lager: 'klede', mangler: ['ull', 'fisk', 'korn', 'pels'], aar: 1, kontor: true },
    skanor: { lager: 'fisk', mangler: ['salt', 'salt', 'korn'], aar: 2 },
    london: { lager: 'ull', mangler: ['fisk', 'pels', 'klede'], aar: 3, kontor: true },
    reval: { lager: 'korn', mangler: ['salt', 'klede'], aar: 4 },
    novgorod: { lager: 'pels', mangler: ['salt', 'klede', 'fisk'], aar: 6, kontor: true },
    // Åpner sammen med den første stengingen av Øresund, ikke et fast år
    hamburg: { lager: null, mangler: [], aar: 99 },
};

/**
 * Hendelsen «Stengt Øresund». Alle sjøveier mellom Østersjøen og Nordsjøen går gjennom sundet.
 * Tidene er i år fra start: 8,1 er 1368, midt i krigen mellom Hansaen og den danske kongen.
 */
export const SUND = {
    x: 715,
    y: 440,
    ost: new Set(['lubeck', 'danzig', 'skanor', 'reval', 'novgorod']),
    toll: 20,
    ganger: [
        { varsel: 3.2, fra: 3.7, til: 4.6 },
        { varsel: 7.6, fra: 8.1, til: 9.3 },
    ],
};

/**
 * Hendelsen «Sjørøvere». De legger seg der eleven har mest trafikk og tar lasten fra skip som
 * seiler forbi. Et vaktskip jager dem, tar tilbake byttet og holder stedet trygt mens det ligger der.
 */
export const ROVERE = {
    steder: ['havGotland', 'havBornholm', 'havNordsjoen', 'havSkagerrak'],
    /** År: nye røvere fra, nye røvere til, og når de siste gir seg. En per plass i planen. */
    perioder: [
        [4.9, 6.5, 7.4],
        [7.6, 8.8, 9.7],
    ],
    /** I «hold ut lenger» kommer de alltid tilbake. */
    sent: 10.4,
    radius: 75,
    bli: 60,
    pause: 6,
    ran: 0.3,
    pris: 90,
    premie: 30,
};

/**
 * Hendelsen «Uår». Kornet i Danzig slår feil. Reval har bare litt igjen, så eleven må kjøpe korn
 * på lager i Lübeck mens det er billig. Mangel gjør kornet dyrt: det er hele fagpoenget.
 */
export const UAAR = {
    ganger: [
        { varsel: 5, fra: 5.6, til: 7.4 },
        { varsel: 7.6, fra: 8.3, til: 9.8 },
    ],
    sekk: 10,
    maksKjop: 3,
    pris: (n: number) => 40 + n * 20,
    reval: 3,
    /** Så mange ganger mer betaler byene for korn. */
    dyr: 2.5,
    /** Så ofte et nytt ønske er korn, i byer som trenger det. */
    onske: 0.9,
};

/**
 * Øresund stenger alltid først. Etter det kommer to hendelser til, og rekkefølgen veksler fra
 * spill til spill, så eleven ikke kan pugge den.
 */
type Slag = 'uaar' | 'rovere' | 'sund';
export const PLANER: [Slag, Slag][] = [
    ['uaar', 'sund'],
    ['rovere', 'uaar'],
    ['uaar', 'rovere'],
    ['rovere', 'sund'],
];

/** Veien over land mellom Lübeck og Hamburg. Kjerrene går av seg selv. */
export const LANDVEI = 90;

export const TALL = {
    fart: 105,
    kai: 0.7,
    /** Hvor mye travlere en annen rute må være før et tomt skip bytter. */
    byttGrense: 1.6,
    last: 4,
    startRuter: 2,
    startSkip: 2,
    /** Så lenge en ny by er rolig, og naboene venter med å be om varen dens uten rute. */
    nyByTid: 40,
    aarLengde: 26,
    maalAar: 10,
    grense: 6,
    kontorGrense: 10,
    kriseTid: 22,
    // Sekunder mellom hver gang en by mangler noe nytt, først og sist
    behovStart: 9,
    behovSlutt: 1.75,
    behovKurve: 1,
    kjerreFart: 22,
    kjerreLast: 3,
    kjerrer: 2,
    /** Så mye av hver vare en by har plass til, uten og med kontor. */
    plass: 2,
    kontorPlass: 5,
    /** Sekunder mellom hver vare byen legger på lager. */
    lagTid: 3,
    startaar: 1360,
};

/** Det som er til salgs i butikken. */
export type Kjop = 'skip' | 'rute' | 'last' | 'seil' | 'kontor';

/** Prisen etter n kjøp, og hvor mange man kan kjøpe. */
export const BUTIKK: Record<Kjop, { opp: (n: number) => number; maks: number }> = {
    skip: { opp: (n) => 40 + n * 16, maks: 99 },
    rute: { opp: (n) => 60 + n * 25, maks: 2 },
    last: { opp: (n) => 130 * 1.7 ** n, maks: 4 },
    seil: { opp: (n) => 110 * 1.7 ** n, maks: 4 },
    kontor: { opp: (n) => 120 * 1.5 ** n, maks: 4 },
};

/** Det varen er verdt før reisen og mangelen legges til. */
export const VERDI: Record<Vare, number> = {
    fisk: 7,
    korn: 6,
    salt: 6,
    ull: 8,
    klede: 11,
    pels: 14,
};

export interface Pakke {
    id: number;
    vare: Vare;
    /** Byen som mangler varen. */
    maal: string;
    /** Byen pakka ligger i, eller null når den er om bord. */
    by: string | null;
    /** Hvor langt varen har reist fra byen som lagde den. */
    reise: number;
    /** Tatt fra lageret i denne byen. Går pakka tapt på kaia, legges den tilbake. */
    fraLager?: string;
    /** Ingen har bedt om den ennå. Den fyller ledig plass og legges på lager i `maal`. */
    overskudd?: boolean;
}

export interface Onske {
    id: number;
    vare: Vare;
    pakke: Pakke | null;
    alder: number;
}

export interface BySt {
    id: string;
    onsker: Onske[];
    neste: number;
    krise: number;
    kontor: boolean;
    /** Når byen ble med. De tre første har alltid vært der. */
    apnet: number;
    kai: Pakke[];
    /** Varene som ligger klare i byen, både det den lager selv og det skipene har lagt igjen. */
    lager: Map<Vare, number>;
    /** Sekunder til byen har laget en vare til. */
    lagTid: number;
}

export interface HansaSkip extends Skip {
    last: Pakke[];
}

const kart = new Sjokart(kartJson as unknown as Kart);

export class Hansa {
    readonly kart = kart;
    readonly rng: Rng;
    tid = 0;
    aar = 0;
    aarTid = 0;
    byer = new Map<string, BySt>();
    ruter: Rute[] = [];
    skip: HansaSkip[] = [];
    maksRuter = TALL.startRuter;
    ledige = TALL.startSkip;
    last = TALL.last;
    levert = 0;
    /** Pengene eleven har, i mark, og alt som er tjent til nå. */
    mark = 0;
    tjent = 0;
    kjopt: Record<Kjop, number> = { skip: 0, rute: 0, last: 0, seil: 0, kontor: 0 };
    fart = TALL.fart;
    velgerKontor = false;
    fase: 'spiller' | 'vunnet' | 'tapt' = 'spiller';
    videre = false;
    taptBy: string | null = null;
    hendelser: Hendelse[] = [];
    sund: 'apent' | 'varsel' | 'stengt' = 'apent';
    /** Hvor mange ganger kongen har stengt eller truet med det. */
    sundNr = 0;
    /** Sekunder til sundet stenger eller åpner, og hvor lang den ventetida er i alt. */
    sundIgjen = 0;
    sundTotal = 1;
    betalerToll = false;
    tollBetalt = 0;
    landvei: Rute | null = null;
    private landVeier = new Map<string, Vei>();
    private sundAvstand = new Map<string, number>();
    /** Røverne på kartet: hvor de ligger, sekunder til de drar, og verdien av det de har tatt. */
    rover: { sted: string; igjen: number; total: number; bytte: number; vent: number } | null =
        null;
    /** Vaktskipet ligger ved `sted`, eller er på vei fra `sted` til `maal`. */
    vakt: { sted: string; maal: string | null; d: number } | null = null;
    fanget = 0;
    ranet = 0;
    /** Uåret: kommer, eller er her. */
    uaar: { her: boolean; igjen: number; total: number } | null = null;
    kornKjop = 0;
    uaarSett = false;
    readonly plan: [Slag, Slag];
    private roverPause = 0;
    private avstander = new Map<string, number>();
    private nr = 1;
    private planTid = 0;
    /** Hvor lang veien er hjem til målet: om bord på en rute, og på kaia. */
    private omBord = new Map<string, number>();
    private paaKai = new Map<string, number>();

    constructor(fro: number, plan = fro) {
        this.plan = PLANER[plan % PLANER.length];
        this.rng = lagRng(fro);
        for (const [id, d] of Object.entries(BYDATA)) if (d.aar === 0) this.apne(id);
        // Bergen mangler korn fra første bilde. Det er hele opplæringen.
        this.nyttOnske(this.byer.get('bergen')!, 'korn');
        this.nyttOnske(this.byer.get('bergen')!, 'korn');
    }

    /** Presset starter først når eleven har laget den første ruta. */
    get startet() {
        return this.ruter.length > 0 || this.tid > 0;
    }

    grense(b: BySt) {
        return b.kontor ? TALL.kontorGrense : TALL.grense;
    }

    private si(type: string, h: Partial<Hendelse> = {}) {
        this.hendelser.push({ type, ...h });
    }

    private apne(id: string) {
        this.byer.set(id, {
            id,
            onsker: [],
            neste: (this.tid > 0 ? 9 : 4) + this.rng() * 5,
            krise: 0,
            kontor: false,
            apnet: this.tid > 0 ? this.tid : -1000,
            kai: [],
            lager: new Map(),
            lagTid: TALL.lagTid,
        });
        if (this.tid > 0) this.si('nyby', { by: id });
    }

    /** Folk ber ikke om pels samme dag som Novgorod dukker opp: først når noen seiler dit, eller etter en stund. */
    private kjent(b: BySt) {
        return this.tid - b.apnet > TALL.nyByTid || this.ruter.some((r) => r.stopp.includes(b.id));
    }

    /** Byene som blir med neste år, så eleven kan spare og planlegge. */
    get kommer(): string[] {
        return Object.keys(BYDATA).filter((id) => BYDATA[id].aar === this.aar + 1);
    }

    private nyttOnske(b: BySt, vare?: Vare) {
        const mulige = BYDATA[b.id].mangler.filter((v) =>
            [...this.byer.values()].some((k) => BYDATA[k.id].lager === v && this.kjent(k))
        );
        const v =
            vare ??
            (this.uaar?.her && mulige.includes('korn') && this.rng() < UAAR.onske
                ? 'korn'
                : mulige[Math.floor(this.rng() * mulige.length)]);
        if (!v) return;
        b.onsker.push({ id: this.nr++, vare: v, pakke: null, alder: 0 });
        this.si('mangler', { by: b.id, vare: v });
    }

    // --- Elevens grep ---------------------------------------------------------

    /** Ny rute, forleng en ende, eller null når det ikke går. */
    koble(a: string, b: string, ruteId?: number): Rute | null {
        if (a === b || !this.byer.has(a) || !this.byer.has(b)) return null;
        if (ruteId !== undefined) {
            const r = this.ruter.find((x) => x.id === ruteId);
            if (!r || r.stopp.includes(b)) return null;
            if (r.stopp[r.stopp.length - 1] === a) r.stopp.push(b);
            else if (r.stopp[0] === a) r.stopp.unshift(b);
            else return null;
            this.endret();
            this.si('koblet', { by: b });
            return r;
        }
        if (this.ruter.length >= this.maksRuter) return null;
        const finnes = this.ruter.some(
            (r) => r.stopp.length === 2 && r.stopp.includes(a) && r.stopp.includes(b)
        );
        if (finnes) return null;
        let id = 0;
        while (this.ruter.some((r) => r.id === id)) id++;
        const r: Rute = { id, stopp: [a, b] };
        this.ruter.push(r);
        this.leggTilSkip(id);
        this.endret();
        this.settUtLedige();
        this.si('koblet', { by: b });
        return r;
    }

    /** Dra en rute innom en by midt på. */
    settInn(ruteId: number, etter: number, by: string): boolean {
        const r = this.ruter.find((x) => x.id === ruteId);
        if (!r || r.stopp.includes(by) || !this.byer.has(by)) return false;
        r.stopp.splice(etter + 1, 0, by);
        this.endret();
        this.si('koblet', { by });
        return true;
    }

    /** Ta bort et stopp i enden. Siste to stopp = hele ruta forsvinner. */
    kortNed(ruteId: number, ende: 'start' | 'slutt') {
        const r = this.ruter.find((x) => x.id === ruteId);
        if (!r) return;
        if (r.stopp.length <= 2) return this.fjernRute(ruteId);
        if (ende === 'start') r.stopp.shift();
        else r.stopp.pop();
        this.endret();
        this.si('kuttet');
    }

    /** Ta en by ut av ruta. Naboene kobles rett sammen. */
    fjernStopp(ruteId: number, by: string) {
        const r = this.ruter.find((x) => x.id === ruteId);
        if (!r || !r.stopp.includes(by)) return;
        if (r.stopp.length <= 2) return this.fjernRute(ruteId);
        r.stopp = r.stopp.filter((x) => x !== by);
        this.endret();
        this.si('kuttet');
    }

    fjernRute(id: number) {
        for (const s of this.skip.filter((x) => x.rute === id)) this.taUtSkip(s);
        this.ruter = this.ruter.filter((r) => r.id !== id);
        this.endret();
        this.si('kuttet');
    }

    // --- Flåten ---------------------------------------------------------------
    // Eleven tegner ruter. Skipene finner selv ut hvor det er mest å gjøre, så en stille rute
    // ikke binder noe og aldri trenger å slettes.

    /** Varer på vei med ruta: på kaia og om bord. 0 = stille. */
    arbeid(ruteId: number): number {
        let n = this.venter(ruteId);
        for (const s of this.skip)
            if (s.rute === ruteId) n += s.last.filter((p) => !p.overskudd).length;
        return n;
    }

    private antallSkip(ruteId: number) {
        return this.skip.reduce((n, s) => n + +(s.rute === ruteId), 0);
    }

    private settUtLedige() {
        while (this.ledige > 0 && this.ruter.length) {
            const trang = (r: Rute) => (this.arbeid(r.id) + 0.5) / (this.antallSkip(r.id) + 0.5);
            const r = this.ruter.reduce((a, b) => (trang(b) > trang(a) ? b : a));
            this.leggTilSkip(r.id);
        }
    }

    /** Nærmeste stopp på ruta skipet kan seile til nå. */
    private naermesteStopp(fra: string, r: Rute): { by: string; d: number } | null {
        let best: { by: string; d: number } | null = null;
        for (const by of r.stopp) {
            const d = by === fra ? 0 : this.kart.vei(fra, by).lengde;
            if (by !== fra && this.sperret(fra, by)) continue;
            if (!best || d < best.d) best = { by, d };
        }
        return best;
    }

    /** Et tomt skip uten noe å hente her ser etter en rute som trenger det mer. */
    private byttRute(s: HansaSkip, r: Rute): Rute {
        if (s.rute === LANDVEI || s.last.some((p) => !p.overskudd)) return r;
        const her = this.byer.get(s.fra)?.kai ?? [];
        if (her.some((p) => this.bord(p.maal, r.id, s.fra) <= this.kai(p.maal, s.fra) + 1))
            return r;
        const naa = this.arbeid(r.id) / this.antallSkip(r.id);
        let best = Math.max(naa * TALL.byttGrense, 0.3);
        let valgt: Rute | null = null;
        for (const x of this.ruter) {
            if (x === r) continue;
            const stopp = this.naermesteStopp(s.fra, x);
            if (!stopp) continue;
            const verdi = this.arbeid(x.id) / (this.antallSkip(x.id) + 1) / (1 + stopp.d / 900);
            if (verdi > best) [best, valgt] = [verdi, x];
        }
        if (!valgt) return r;
        this.settAv(s, s.last.length);
        s.rute = valgt.id;
        return valgt;
    }

    leggTilSkip(ruteId: number): boolean {
        const r = this.ruter.find((x) => x.id === ruteId);
        if (!r || this.ledige < 1) return false;
        this.ledige--;
        const antall = this.skip.filter((s) => s.rute === ruteId).length;
        const start = antall % 2 ? r.stopp.length - 1 : 0;
        this.skip.push({
            id: this.nr++,
            rute: ruteId,
            fra: r.stopp[start],
            til: r.stopp[start],
            d: 0,
            retning: antall % 2 ? -1 : 1,
            kai: 0.25,
            last: [],
        });
        this.si('skip', { by: r.stopp[start] });
        return true;
    }

    fjernSkip(ruteId: number): boolean {
        const s = this.skip
            .filter((x) => x.rute === ruteId)
            .sort((a, b) => a.last.length - b.last.length)[0];
        if (!s) return false;
        this.taUtSkip(s);
        return true;
    }

    private taUtSkip(s: HansaSkip) {
        for (const p of s.last) this.slipp(p);
        this.skip = this.skip.filter((x) => x !== s);
        this.ledige++;
    }

    /** Pakka gis opp. Ønsket står, og en ny pakke hentes når det finnes en vei. */
    private slipp(p: Pakke) {
        // Varen går tilbake på lager om den ennå ikke er sendt. Under uåret er kornet for dyrt til å miste.
        if (p.fraLager && (p.by === p.fraLager || (p.vare === 'korn' && this.uaar?.her)))
            this.legg(p.fraLager, p.vare, 1);
        const o = this.byer.get(p.maal)?.onsker.find((x) => x.pakke === p);
        if (o) o.pakke = null;
    }

    get kjopTotalt() {
        return Object.values(this.kjopt).reduce((a, b) => a + b, 0);
    }

    /** Prisen nå, eller null når det er utsolgt. */
    pris(k: Kjop): number | null {
        const v = BUTIKK[k];
        const n = this.kjopt[k];
        if (n >= v.maks) return null;
        if (k === 'kontor' && ![...this.byer.keys()].some((id) => this.kanFaKontor(id)))
            return null;
        return Math.round(v.opp(n) / 5) * 5;
    }

    harRad(k: Kjop) {
        const p = this.pris(k);
        return p !== null && this.mark >= p;
    }

    private betal(k: Kjop) {
        this.mark -= this.pris(k)!;
        this.kjopt[k]++;
        this.si('kjopt', { tekst: k });
    }

    kjop(k: Kjop): boolean {
        if (k === 'kontor') {
            // Betales først når byen er valgt. Et klikk til angrer.
            this.velgerKontor = !this.velgerKontor && this.harRad(k);
            return this.velgerKontor;
        }
        if (this.fase !== 'spiller' || !this.harRad(k)) return false;
        this.betal(k);
        if (k === 'skip') {
            this.ledige++;
            this.settUtLedige();
        } else if (k === 'rute') {
            this.maksRuter++;
            this.ledige++;
            this.settUtLedige();
        } else if (k === 'last') this.last += 2;
        else this.fart *= 1.15;
        return true;
    }

    kanFaKontor(id: string) {
        const b = this.byer.get(id);
        return !!b && !!BYDATA[id].kontor && !b.kontor;
    }

    byggKontor(id: string): boolean {
        if (!this.velgerKontor || !this.kanFaKontor(id) || !this.harRad('kontor')) return false;
        this.betal('kontor');
        this.byer.get(id)!.kontor = true;
        this.velgerKontor = false;
        this.si('kontor', { by: id });
        return true;
    }

    spillVidere() {
        if (this.fase !== 'vunnet') return;
        this.fase = 'spiller';
        this.videre = true;
    }

    // --- Øresund ---------------------------------------------------------------

    /** Går sjøveien mellom byene gjennom Øresund? */
    gjennomSundet(a: string, b: string) {
        return SUND.ost.has(a) !== SUND.ost.has(b);
    }

    /** Skipene kommer ikke fram her nå. */
    sperret(a: string, b: string) {
        return this.sund === 'stengt' && !this.betalerToll && this.gjennomSundet(a, b);
    }

    betalToll(ja: boolean) {
        if (this.betalerToll === ja) return;
        this.betalerToll = ja;
        this.endret();
    }

    private sundD(a: string, b: string): number {
        const k = `${a}|${b}`;
        let best = this.sundAvstand.get(k);
        if (best === undefined) {
            const v = this.kart.vei(a, b);
            let naer = Infinity;
            best = 0;
            v.l.forEach((l, i) => {
                const d = Math.hypot(v.p[i * 2] - SUND.x, v.p[i * 2 + 1] - SUND.y);
                if (d < naer) [naer, best] = [d, l];
            });
            this.sundAvstand.set(k, best);
        }
        return best;
    }

    private oppdaterSund() {
        const t = this.aar + this.aarTid / TALL.aarLengde;
        const i = SUND.ganger.findIndex(
            (x, n) => t >= x.varsel && t < x.til && (n === 0 || this.plan[1] === 'sund')
        );
        const naa = i < 0 ? 'apent' : t < SUND.ganger[i].fra ? 'varsel' : 'stengt';
        if (i >= 0) {
            const x = SUND.ganger[i];
            const [fra, til] = naa === 'varsel' ? [x.varsel, x.fra] : [x.fra, x.til];
            this.sundIgjen = (til - t) * TALL.aarLengde;
            this.sundTotal = (til - fra) * TALL.aarLengde;
        }
        if (naa === this.sund) return;
        this.sund = naa;
        if (naa === 'varsel') {
            this.sundNr = i + 1;
            if (!this.byer.has('hamburg')) this.apneHamburg();
        }
        if (naa === 'apent') this.betalerToll = false;
        this.endret();
        this.si(`sund-${naa}`);
    }

    private apneHamburg() {
        this.apne('hamburg');
        this.maksRuter++;
        this.ledige++;
        const [a, b] = [this.kart.by('lubeck'), this.kart.by('hamburg')];
        const lengde = Math.hypot(a.x - b.x, a.y - b.y);
        const vei = (p: number[]): Vei => ({ p, l: [0, lengde], lengde });
        this.landVeier.set('lubeck|hamburg', vei([a.x, a.y, b.x, b.y]));
        this.landVeier.set('hamburg|lubeck', vei([b.x, b.y, a.x, a.y]));
        this.landvei = { id: LANDVEI, stopp: ['lubeck', 'hamburg'] };
        for (let i = 0; i < TALL.kjerrer; i++) {
            const by = this.landvei.stopp[i % 2];
            this.skip.push({
                id: this.nr++,
                rute: LANDVEI,
                fra: by,
                til: by,
                d: 0,
                retning: i % 2 ? -1 : 1,
                kai: TALL.kai,
                last: [],
            });
        }
    }

    /** Veien et skip eller en kjerre følger mellom to stopp. */
    veiFor(rute: number, a: string, b: string): Vei {
        return rute === LANDVEI ? this.landVeier.get(`${a}|${b}`)! : this.kart.vei(a, b);
    }

    private get alleRuter(): Rute[] {
        return this.landvei ? [...this.ruter, this.landvei] : this.ruter;
    }

    private finnRute(id: number) {
        return id === LANDVEI ? this.landvei : this.ruter.find((r) => r.id === id);
    }

    /** Neste stopp skipet kan nå. null = ruta er lagt om, 'vent' = sundet er stengt på alle kanter. */
    private neste(r: Rute, s: HansaSkip): { til: string; retning: 1 | -1 } | 'vent' | null {
        const i = r.stopp.indexOf(s.fra);
        if (i < 0) return null;
        for (const ret of [s.retning, -s.retning as 1 | -1]) {
            const til = r.stopp[i + ret];
            if (til && !(r.id !== LANDVEI && this.sperret(s.fra, til)))
                return { til, retning: ret };
        }
        return 'vent';
    }

    /** Skipet slipper ikke gjennom og seiler tilbake. Last som skulle videre, gis opp. */
    private snu(s: HansaSkip, d: number) {
        const lengde = this.kart.vei(s.fra, s.til).lengde;
        [s.fra, s.til] = [s.til, s.fra];
        s.d = lengde - d;
        s.retning = -s.retning as 1 | -1;
        this.sjekkLast(s);
        this.si('snudd', { skip: s.id });
    }

    private sjekkLast(s: HansaSkip) {
        const til = s.kai > 0 ? s.fra : s.til;
        s.last = s.last.filter((p) => {
            const ok = this.bord(p.maal, s.rute, til) < Infinity;
            if (!ok) this.slipp(p);
            return ok;
        });
    }

    // --- Sjørøvere -------------------------------------------------------------

    /** Seiler skip mellom byene så nær stedet at røvere der kan nå dem? */
    passerer(a: string, b: string, sted: string) {
        const k = `${a}|${b}|${sted}`;
        let best = this.avstander.get(k);
        if (best === undefined) {
            const v = this.kart.vei(a, b);
            const s = this.kart.by(sted);
            best = Infinity;
            for (let d = 0; d <= v.lengde; d += 10) {
                const p = punktPaa(v, d);
                best = Math.min(best, Math.hypot(p.x - s.x, p.y - s.y));
            }
            this.avstander.set(k, best);
        }
        return best < ROVERE.radius;
    }

    /** Kjøper vaktskip om eleven ikke har et, og sender det mot røverne. */
    jag(): boolean {
        const r = this.rover;
        if (!r || this.vakt?.maal || this.fase !== 'spiller') return false;
        if (!this.vakt) {
            if (this.mark < ROVERE.pris) return false;
            this.mark -= ROVERE.pris;
            const lengde = (id: string) => this.kart.vei(id, r.sted).lengde;
            const fra = [...this.byer.keys()].reduce((a, b) => (lengde(b) < lengde(a) ? b : a));
            this.vakt = { sted: fra, maal: null, d: 0 };
        }
        this.vakt.maal = r.sted;
        this.vakt.d = 0;
        this.si('jakt');
        return true;
    }

    private oppdaterRovere(dt: number) {
        const v = this.vakt;
        if (v?.maal) {
            v.d += this.fart * 2 * dt;
            if (v.d >= this.kart.vei(v.sted, v.maal).lengde) {
                v.sted = v.maal;
                v.maal = null;
                if (this.rover?.sted === v.sted) {
                    const tall = this.rover.bytte + ROVERE.premie;
                    this.mark += tall;
                    this.tjent += tall;
                    this.fanget++;
                    this.si('fanget', { by: v.sted, tall });
                    this.rover = null;
                    this.roverPause = ROVERE.pause;
                }
            }
        }
        const r = this.rover;
        if (!r) {
            this.roverPause -= dt;
            const t = this.aar + this.aarTid / TALL.aarLengde;
            const periode =
                t >= ROVERE.sent
                    ? [0, 0, Infinity]
                    : ROVERE.perioder.find(
                          ([a, b], i) => this.plan[i] === 'rovere' && t >= a && t < b
                      );
            if (this.roverPause <= 0 && periode)
                this.nyeRovere(Math.min(ROVERE.bli, (periode[2] - t) * TALL.aarLengde));
            return;
        }
        r.igjen -= dt;
        r.vent -= dt;
        // De rekker ikke å stikke av når vaktskipet alt er på vei
        if (r.igjen <= 0 && v?.maal !== r.sted) {
            this.rover = null;
            this.roverPause = ROVERE.pause;
            this.si('rover-borte', { by: r.sted, tall: r.bytte });
            return;
        }
        if (r.vent > 0) return;
        const her = this.kart.by(r.sted);
        for (const s of this.skip) {
            if (s.rute === LANDVEI || s.kai > 0 || !s.last.length) continue;
            if (!this.passerer(s.fra, s.til, r.sted)) continue;
            const q = punktPaa(this.kart.vei(s.fra, s.til), s.d);
            if (Math.hypot(q.x - her.x, q.y - her.y) > ROVERE.radius) continue;
            let tall = 0;
            for (const p of s.last) {
                const by = this.byer.get(p.maal);
                if (p.overskudd) tall += VERDI[p.vare];
                else if (by) tall += this.betaling(by, p);
                this.slipp(p);
            }
            s.last = [];
            r.bytte += tall;
            r.vent = ROVERE.ran;
            this.ranet += tall;
            this.si('ranet', { by: r.sted, skip: s.id, tall });
            return;
        }
    }

    /** Røverne velger blant stedene der eleven har skip. Mest trafikk frister mest. */
    private nyeRovere(bli: number) {
        const vekt = ROVERE.steder.map((sted) =>
            this.vakt?.sted === sted || this.vakt?.maal === sted
                ? 0
                : this.skip.filter((s) => {
                      const r = this.ruter.find((x) => x.id === s.rute);
                      return r?.stopp.some(
                          (b, i) => i > 0 && this.passerer(r.stopp[i - 1], b, sted)
                      );
                  }).length ** 2
        );
        let x = this.rng() * vekt.reduce((a, b) => a + b, 0);
        if (x === 0) return;
        const i = vekt.findIndex((v) => (x -= v) < 0);
        this.rover = {
            sted: ROVERE.steder[Math.max(0, i)],
            igjen: bli,
            total: bli,
            bytte: 0,
            vent: 1.5,
        };
        this.si('rovere', { by: this.rover.sted });
    }

    // --- Uår ------------------------------------------------------------------

    /** Prisen på neste last korn til lageret, eller null når det ikke går an å kjøpe. */
    get kornPris(): number | null {
        if (!this.uaar || this.uaar.her || this.kornKjop >= UAAR.maksKjop) return null;
        return UAAR.pris(this.kornKjop);
    }

    kjopKorn(): boolean {
        const pris = this.kornPris;
        if (pris === null || this.mark < pris || this.fase !== 'spiller') return false;
        this.mark -= pris;
        this.kornKjop++;
        this.legg('lubeck', 'korn', UAAR.sekk);
        this.si('korn-kjopt', { by: 'lubeck', tall: UAAR.sekk });
        return true;
    }

    /** Kan byen lage varen nå? Under uåret vokser det ikke korn noe sted. */
    private lagerSelv(by: string, vare: Vare) {
        return BYDATA[by].lager === vare && !(vare === 'korn' && this.uaar?.her);
    }

    /** Kan byen sende varen nå? Enten lager den varen selv, eller så ligger det noe på lager. */
    har(by: string, vare: Vare) {
        return this.lagerSelv(by, vare) || this.paaLager(by, vare) > 0;
    }

    // --- Lager og overskudd ----------------------------------------------------
    // Bestillinger går alltid først. Er det ledig plass om bord, tar skipet med overskudd til en by
    // som bruker varen, eller til et knutepunkt der andre ruter kan hente den.

    paaLager(by: string, vare: Vare) {
        return this.byer.get(by)?.lager.get(vare) ?? 0;
    }

    plass(b: BySt) {
        return b.kontor ? TALL.kontorPlass : TALL.plass;
    }

    /** Korn eleven har å gå på i uåret. Det som ligger i Danzig, blir ødelagt. */
    get kornLager() {
        let n = 0;
        for (const b of this.byer.values()) if (b.id !== 'danzig') n += this.paaLager(b.id, 'korn');
        return n;
    }

    private legg(by: string, vare: Vare, antall: number) {
        const l = this.byer.get(by)!.lager;
        l.set(vare, Math.max(0, (l.get(vare) ?? 0) + antall));
    }

    private lagVarer(b: BySt, dt: number) {
        const v = BYDATA[b.id].lager;
        if (!v || !this.lagerSelv(b.id, v) || this.paaLager(b.id, v) >= this.plass(b)) return;
        b.lagTid -= dt;
        if (b.lagTid > 0) return;
        b.lagTid = TALL.lagTid;
        this.legg(b.id, v, 1);
    }

    /** Legger overskudd fra skipet på lager her. Er lageret fullt, må det som er til overs, kastes. */
    private settAv(s: HansaSkip, antall: number) {
        const by = this.byer.get(s.fra)!;
        for (const p of s.last.filter((x) => x.overskudd).slice(0, Math.max(0, antall))) {
            s.last = s.last.filter((x) => x !== p);
            if (this.paaLager(by.id, p.vare) < this.plass(by)) this.legg(by.id, p.vare, 1);
        }
    }

    /** Lengden fra den nærmeste byen som lager varen. */
    private fraKilde(by: string, vare: Vare) {
        let best = Infinity;
        for (const k of this.byer.keys())
            if (BYDATA[k].lager === vare)
                best = Math.min(best, k === by ? 0 : this.kart.vei(k, by).lengde);
        return best;
    }

    /** Har byen bruk for overskudd av varen, selv eller for å sende det videre med en annen rute? */
    private nyttig(by: string, vare: Vare, rute: number) {
        if (BYDATA[by].lager === vare) return false;
        if (BYDATA[by].mangler.includes(vare)) return true;
        return this.ruter.some(
            (r) =>
                r.id !== rute &&
                r.stopp.includes(by) &&
                r.stopp.some((x) => x !== by && BYDATA[x].mangler.includes(vare))
        );
    }

    /** Fyller ledig plass om bord med overskudd til byene skipet er på vei mot. */
    private taOverskudd(s: HansaSkip, r: Rute) {
        const her = this.byer.get(s.fra)!;
        const i = r.stopp.indexOf(s.fra);
        for (const [vare, antall] of her.lager) {
            if (vare === 'korn' && this.uaar?.her) continue;
            // Byen beholder litt av det den bruker selv
            let ledig = antall - (BYDATA[s.fra].mangler.includes(vare) ? 2 : 0);
            const avstand = this.fraKilde(s.fra, vare);
            for (let j = i + s.retning; r.stopp[j]; j += s.retning) {
                if (this.sperret(r.stopp[j - s.retning], r.stopp[j])) break;
                const til = this.byer.get(r.stopp[j])!;
                // Bare utover fra der varen lages, så den ikke seiler fram og tilbake
                if (!this.nyttig(til.id, vare, r.id) || this.fraKilde(til.id, vare) <= avstand)
                    continue;
                let venter = this.paaLager(til.id, vare);
                for (const x of this.skip)
                    venter += x.last.filter(
                        (p) => p.overskudd && p.maal === til.id && p.vare === vare
                    ).length;
                while (ledig > 0 && venter < this.plass(til) && s.last.length < this.last) {
                    s.last.push({
                        id: this.nr++,
                        vare,
                        maal: til.id,
                        by: null,
                        reise: 0,
                        overskudd: true,
                    });
                    this.legg(her.id, vare, -1);
                    ledig--;
                    venter++;
                }
            }
        }
    }

    private oppdaterUaar() {
        const t = this.aar + this.aarTid / TALL.aarLengde;
        const x = UAAR.ganger.find((u, i) => this.plan[i] === 'uaar' && t >= u.varsel && t < u.til);
        if (!x) {
            if (!this.uaar) return;
            this.uaar = null;
            // Det det ikke er plass til lenger, er ikke verdt stort når det nye kornet kommer
            let rest = 0;
            for (const b of this.byer.values()) {
                const over = Math.max(0, this.paaLager(b.id, 'korn') - this.plass(b));
                this.legg(b.id, 'korn', -over);
                rest += over;
            }
            this.mark += rest * 2;
            this.si('uaar-slutt', { tall: rest });
            return;
        }
        const her = t >= x.fra;
        const [fra, til] = her ? [x.fra, x.til] : [x.varsel, x.fra];
        if (!this.uaar) {
            this.uaarSett = true;
            this.kornKjop = 0;
            this.si('uaar-varsel');
        } else if (her && !this.uaar.her) {
            this.byer.get('danzig')!.lager.set('korn', 0);
            this.byer.get('reval')?.lager.set('korn', UAAR.reval);
            this.si('uaar-her');
        }
        this.uaar = {
            her,
            igjen: (til - t) * TALL.aarLengde,
            total: (til - fra) * TALL.aarLengde,
        };
    }

    // --- Tiden går ------------------------------------------------------------

    steg(dt: number) {
        if (this.fase !== 'spiller' || !this.startet) return;
        this.tid += dt;
        if (this.ledige > 0) this.settUtLedige();
        for (const s of [...this.skip]) this.flytt(s, dt);
        this.planTid -= dt;
        if (this.planTid <= 0) this.planlegg();

        // De første leveransene er fredet: året begynner når eleven har fått det til én gang
        if (this.levert < 2 && this.aar === 0) return;
        this.aarTid += dt;
        this.oppdaterSund();
        this.oppdaterRovere(dt);
        this.oppdaterUaar();
        const p = (this.aar + this.aarTid / TALL.aarLengde) / TALL.maalAar;
        // Etter år ti fortsetter det å øke, så «hold ut lenger» alltid tar slutt en gang
        const takt = Math.max(
            1.4,
            TALL.behovStart + (TALL.behovSlutt - TALL.behovStart) * p ** TALL.behovKurve
        );
        for (const b of this.byer.values()) {
            this.lagVarer(b, dt);
            b.neste -= dt;
            if (b.neste <= 0) {
                const ny = Math.max(0, 1 - (this.tid - b.apnet) / TALL.nyByTid);
                b.neste = takt * (1 + 1.5 * ny) * (0.75 + this.rng() * 0.5);
                if (b.onsker.length < this.grense(b) + 3) this.nyttOnske(b);
            }
            for (const o of b.onsker) o.alder += dt;
            const for_ = b.krise;
            if (b.onsker.length > this.grense(b)) b.krise += dt / TALL.kriseTid;
            else b.krise = Math.max(0, b.krise - dt / 8);
            if (for_ === 0 && b.krise > 0) this.si('krise', { by: b.id });
            if (b.krise >= 1) {
                this.fase = 'tapt';
                this.taptBy = b.id;
                this.si('tapt', { by: b.id });
                return;
            }
        }
        if (this.aarTid >= TALL.aarLengde) this.nyttAar();
    }

    private nyttAar() {
        this.aar++;
        this.aarTid = 0;
        for (const [id, d] of Object.entries(BYDATA))
            if (d.aar === this.aar) {
                this.apne(id);
                // Ruter skal ikke være flaskehalsen: hver ny by gir en rute med skip
                this.maksRuter++;
                this.ledige++;
            }
        if (this.aar === TALL.maalAar && !this.videre) {
            this.fase = 'vunnet';
            this.si('vunnet');
            return;
        }
        this.si('aar');
    }

    private flytt(s: HansaSkip, dt: number) {
        let r = this.finnRute(s.rute);
        if (!r) return;
        if (s.kai > 0) {
            s.kai -= dt;
            if (s.kai > 0) return;
            r = this.byttRute(s, r);
            const n = this.neste(r, s);
            if (n === 'vent') {
                s.til = s.fra;
                s.kai = TALL.kai;
                return;
            }
            if (!n) {
                // Skipet ligger utenfor ruta si: seil tomt til nærmeste stopp
                for (const p of s.last) this.slipp(p);
                s.last = [];
                const stopp = this.naermesteStopp(s.fra, r);
                if (!stopp) {
                    s.til = s.fra;
                    s.kai = TALL.kai;
                    return;
                }
                s.til = stopp.by;
                s.d = 0;
                s.retning = r.stopp[0] === stopp.by ? 1 : -1;
                return;
            }
            s.retning = n.retning;
            this.lastOm(s, n.til);
            s.til = n.til;
            s.d = 0;
            return;
        }
        const for_ = s.d;
        const land = s.rute === LANDVEI;
        s.d += (land ? TALL.kjerreFart : this.fart) * dt;
        if (!land && this.sund === 'stengt' && this.gjennomSundet(s.fra, s.til)) {
            const port = this.sundD(s.fra, s.til);
            if (for_ < port && s.d >= port) {
                if (!this.betalerToll || this.mark < SUND.toll) return this.snu(s, for_);
                this.mark -= SUND.toll;
                this.tollBetalt += SUND.toll;
                this.si('toll', { tall: SUND.toll });
            }
        }
        if (s.d < this.veiFor(s.rute, s.fra, s.til).lengde) return;
        s.fra = s.til;
        s.d = 0;
        s.kai = TALL.kai;
        this.loss(s);
    }

    private loss(s: HansaSkip) {
        const by = this.byer.get(s.fra)!;
        const igjen: Pakke[] = [];
        for (const p of s.last) {
            if (p.maal === by.id && p.overskudd) {
                this.legg(by.id, p.vare, 1);
                this.si('lagret', { by: by.id, vare: p.vare });
            } else if (p.maal === by.id) {
                this.lever(by, p);
            } else if (
                !p.overskudd &&
                this.kai(p.maal, by.id) < this.bord(p.maal, s.rute, by.id) - 1
            ) {
                p.by = by.id;
                by.kai.push(p);
            } else igjen.push(p);
        }
        s.last = igjen;
    }

    private lever(by: BySt, p: Pakke) {
        const mark = this.betaling(by, p);
        by.onsker = by.onsker.filter((o) => o.pakke !== p);
        this.levert++;
        this.mark += mark;
        this.tjent += mark;
        this.si('levert', { by: by.id, vare: p.vare, tall: mark });
    }

    /** Jo mer byen mangler varen, og jo lenger den har reist, jo bedre betaler byen. */
    private betaling(by: BySt, p: Pakke) {
        const mangler = by.onsker.filter((o) => o.vare === p.vare).length;
        const knapt = 1 + 0.15 * Math.min(4, mangler - 1);
        const dyr = p.vare === 'korn' && this.uaar?.her ? UAAR.dyr : 1;
        return Math.round((VERDI[p.vare] + p.reise / 130) * knapt * dyr);
    }

    private lastOm(s: HansaSkip, til: string) {
        const by = this.byer.get(s.fra)!;
        const mine = by.kai.filter((p) => {
            const naa = this.bord(p.maal, s.rute, by.id);
            return (
                naa < Infinity &&
                this.bord(p.maal, s.rute, til) < naa &&
                naa <= this.kai(p.maal, by.id) + 1
            );
        });
        const plass = s.rute === LANDVEI ? TALL.kjerreLast : this.last;
        // En bestilling er viktigere enn overskudd
        this.settAv(s, mine.length + s.last.length - plass);
        for (const p of mine.slice(0, Math.max(0, plass - s.last.length))) {
            by.kai = by.kai.filter((x) => x !== p);
            p.by = null;
            s.last.push(p);
            this.si('lastet', { by: by.id, vare: p.vare });
        }
        const r = this.ruter.find((x) => x.id === s.rute);
        if (r) this.taOverskudd(s, r);
    }

    private bord(maal: string, rute: number, by: string) {
        return this.omBord.get(`${maal}|${rute}|${by}`) ?? Infinity;
    }
    private kai(maal: string, by: string) {
        return this.paaKai.get(`${maal}|${by}`) ?? Infinity;
    }

    private endret() {
        const BYTTE = 260; // det koster tid å laste om
        const ruter = this.alleRuter;
        this.omBord.clear();
        this.paaKai.clear();
        for (const maal of this.byer.keys()) {
            this.paaKai.set(`${maal}|${maal}`, 0);
            for (let runde = 0; runde < 12; runde++) {
                let nytt = false;
                for (const r of ruter)
                    for (let i = 0; i < r.stopp.length; i++) {
                        const by = r.stopp[i];
                        let best = by === maal ? 0 : this.kai(maal, by) + BYTTE;
                        for (const j of [i - 1, i + 1])
                            if (r.stopp[j] && !(r.id !== LANDVEI && this.sperret(by, r.stopp[j])))
                                best = Math.min(
                                    best,
                                    this.bord(maal, r.id, r.stopp[j]) +
                                        this.veiFor(r.id, by, r.stopp[j]).lengde
                                );
                        if (best < this.bord(maal, r.id, by) - 0.01) {
                            this.omBord.set(`${maal}|${r.id}|${by}`, best);
                            nytt = true;
                        }
                        if (best < this.kai(maal, by) - 0.01) {
                            this.paaKai.set(`${maal}|${by}`, best);
                            nytt = true;
                        }
                    }
                if (!nytt) break;
            }
        }
        // Last som ikke lenger kommer fram, gis opp
        for (const s of this.skip) this.sjekkLast(s);
        for (const b of this.byer.values())
            b.kai = b.kai.filter((p) => {
                const ok = this.kai(p.maal, b.id) < Infinity;
                if (!ok) this.slipp(p);
                return ok;
            });
        this.planlegg();
    }

    /** Gi hvert ønske en pakke: fra byens eget lager, ellers fra den nærmeste byen som har varen. */
    private planlegg() {
        this.planTid = 0.4;
        for (const b of this.byer.values())
            for (const o of b.onsker) {
                // Kom det noe på lager mens bestillingen ennå sto på kaia et annet sted, brukes det
                const p = o.pakke;
                if (p?.by && p.by !== b.id && this.paaLager(b.id, o.vare) > 0) {
                    const k = this.byer.get(p.by)!;
                    k.kai = k.kai.filter((x) => x !== p);
                    this.slipp(p);
                }
                if (o.pakke) continue;
                let best = Infinity;
                let fra: BySt | null = null;
                for (const k of this.byer.values()) {
                    if (!this.har(k.id, o.vare)) continue;
                    // Et lager som ikke fylles av byen selv, holder av en vare til egne folk
                    const spar = BYDATA[k.id].mangler.includes(o.vare) && !this.uaar?.her ? 1 : 0;
                    if (
                        k !== b &&
                        !this.lagerSelv(k.id, o.vare) &&
                        this.paaLager(k.id, o.vare) <= spar
                    )
                        continue;
                    // En full kai teller som lengre vei, så lasten fordeler seg
                    const v = this.kai(b.id, k.id) + k.kai.length * 60;
                    if (v < best) {
                        best = v;
                        fra = k;
                    }
                }
                if (!fra) continue;
                o.pakke = {
                    id: this.nr++,
                    vare: o.vare,
                    maal: b.id,
                    by: fra.id,
                    reise: Math.min(3000, this.fraKilde(b.id, o.vare)),
                };
                if (this.paaLager(fra.id, o.vare) > 0) {
                    o.pakke.fraLager = fra.id;
                    this.legg(fra.id, o.vare, -1);
                }
                if (fra === b) this.lever(b, o.pakke);
                else fra.kai.push(o.pakke);
            }
    }

    /** Varene som står på kaia og skal med denne ruta. Viser hvor det trengs flere skip. */
    venter(ruteId: number): number {
        const r = this.ruter.find((x) => x.id === ruteId);
        if (!r) return 0;
        let n = 0;
        for (const id of r.stopp)
            for (const p of this.byer.get(id)?.kai ?? [])
                if (this.bord(p.maal, ruteId, id) <= this.kai(p.maal, id) + 1) n++;
        return n;
    }

    /** Når noen lager varen byen mangler, men ingen rute kommer fram. */
    utenVei(o: Onske) {
        // Et helt nytt ønske har ikke rukket å få en pakke ennå
        return o.pakke === null && o.alder > 0.5;
    }
}
