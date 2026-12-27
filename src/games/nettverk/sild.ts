// Reglene i den rolige utgaven av Hansaen. Eleven setter opp produksjonen selv. Hver del
// (kart, byer, oppdrag) er beskrevet i sildDeler.ts.
// Fagregelen i del 1: silda kommer til Øresund bare om høsten, og fersk sild råtner fort. Skal den kunne
// selges, må salt og tønner ligge klare i Skanør FØR silda kommer. Da kan folk spise fisk hele året.
// Ingenting kan tapes. Eleven løser oppdrag i sitt eget tempo.
import { type Hendelse, type Vei } from './felles';
import { type Del, DELER } from './sildDeler';

export type SildVare =
    | 'ved'
    | 'salt'
    | 'tonner'
    | 'sild'
    | 'saltsild'
    | 'korn'
    | 'ol'
    | 'jern'
    | 'redskap'
    | 'torrfisk'
    | 'ull'
    | 'klede';
export const SILDVARER: SildVare[] = [
    'ved',
    'korn',
    'jern',
    'salt',
    'tonner',
    'sild',
    'saltsild',
    'ol',
    'redskap',
    'torrfisk',
    'ull',
    'klede',
];
export const VARENAVN: Record<SildVare, string> = {
    ved: 'ved',
    salt: 'salt',
    tonner: 'tønner',
    sild: 'fersk sild',
    saltsild: 'saltsild',
    korn: 'korn',
    ol: 'øl',
    jern: 'jern',
    redskap: 'redskaper',
    torrfisk: 'tørrfisk',
    ull: 'ull',
    klede: 'klede',
};

export type Byggslag =
    | 'hogst'
    | 'saltverk'
    | 'bokker'
    | 'fiske'
    | 'salteri'
    | 'lager'
    | 'korngard'
    | 'gruve'
    | 'bryggeri'
    | 'smie'
    | 'torrfisk'
    | 'sauegard'
    | 'veveri'
    | 'kontor'
    | 'verft'
    | 'katedral'
    | 'raadhus';
interface Bygg {
    navn: string;
    pris: number;
    inn: SildVare[];
    ut: SildVare | null;
    /** Hvor mye som kommer ut hver gang, og hvor mange sekunder det tar. */
    antall: number;
    tid: number;
    tekst: string;
    /** Når på året arbeidet kan gjøres, fra 0 til 1. */
    sesong?: [number, number];
    /** Kan ikke utvides. */
    fast?: true;
    /** Hvor mange av hver vare som går med hver gang. Vanligvis én. */
    mengde?: number;
}
export const BYGG: Record<Byggslag, Bygg> = {
    hogst: {
        navn: 'Skogshogst',
        pris: 40,
        inn: [],
        ut: 'ved',
        antall: 1,
        tid: 2.6,
        tekst: 'Feller trær til ved og planker.',
    },
    saltverk: {
        navn: 'Saltverk',
        pris: 60,
        inn: ['ved'],
        ut: 'salt',
        antall: 2,
        tid: 4,
        tekst: 'Koker saltvann fra grunnen til det bare er salt igjen. Det trengs mye ved.',
    },
    bokker: {
        navn: 'Bøkker',
        pris: 50,
        inn: ['ved'],
        ut: 'tonner',
        antall: 1,
        tid: 3.2,
        tekst: 'En bøkker lager tønner av tre.',
    },
    fiske: {
        navn: 'Fiskebuer',
        pris: 50,
        inn: [],
        ut: 'sild',
        antall: 1,
        tid: 1,
        tekst: 'Fisker sild. Den kommer bare om høsten.',
        sesong: [0.58, 0.92],
    },
    salteri: {
        navn: 'Salteri',
        pris: 70,
        inn: ['sild', 'salt', 'tonner'],
        ut: 'saltsild',
        antall: 1,
        tid: 0.8,
        tekst: 'Renser silda og legger den i tønner med salt. Da holder den seg lenge.',
    },
    lager: {
        navn: 'Lagerhus',
        pris: 50,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Gir plass til mer av hver vare.',
    },
    korngard: {
        navn: 'Korngård',
        pris: 50,
        inn: [],
        ut: 'korn',
        antall: 1,
        tid: 0.75,
        tekst: 'Dyrker korn på de store slettene rundt byen.',
        sesong: [0.45, 0.75],
    },
    gruve: {
        navn: 'Jerngruve',
        pris: 70,
        inn: ['korn'],
        ut: 'jern',
        antall: 2,
        tid: 4,
        tekst: 'Henter jern ut av fjellet. Gruvefolkene må ha korn å spise.',
    },
    bryggeri: {
        navn: 'Bryggeri',
        pris: 60,
        inn: ['korn', 'tonner'],
        ut: 'ol',
        antall: 2,
        tid: 4,
        tekst: 'Brygger øl av korn. Nesten alle drakk svakt øl til maten.',
    },
    smie: {
        navn: 'Smie',
        pris: 80,
        inn: ['jern', 'ved'],
        ut: 'redskap',
        antall: 1,
        tid: 2.6,
        tekst: 'Smir ploger, økser og spader av jern.',
    },
    torrfisk: {
        navn: 'Tørrfiskbrygge',
        pris: 60,
        inn: ['korn'],
        ut: 'torrfisk',
        antall: 2,
        tid: 3,
        tekst: 'Fiskere fra Nordland kommer med tørket torsk og vil ha korn for den. Tørrfisk kan ligge i årevis.',
    },
    sauegard: {
        navn: 'Sauegård',
        pris: 50,
        inn: [],
        ut: 'ull',
        antall: 1,
        tid: 2.4,
        tekst: 'Klipper sauene. Engelsk ull var regnet som den beste.',
    },
    veveri: {
        navn: 'Veveri',
        pris: 80,
        inn: ['ull'],
        ut: 'klede',
        antall: 1,
        tid: 2.6,
        tekst: 'Vever ull til klede, et tykt og varmt stoff som mange ville ha.',
    },
    kontor: {
        navn: 'Kontor',
        pris: 260,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Her bor og arbeider hansakjøpmennene. De har fått egne rettigheter av kongen eller byen.',
        fast: true,
    },
    verft: {
        navn: 'Skipsverft',
        pris: 120,
        inn: ['ved', 'klede'],
        ut: null,
        antall: 0,
        tid: 12,
        mengde: 3,
        tekst: 'Bygger kogger til den felles flåten. De trenger planker til skroget og klede til seilet.',
        fast: true,
    },
    katedral: {
        navn: 'Katedral',
        pris: 800,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Rike kjøpmenn ga penger til store kirker. Ofte tok det over hundre år å bygge dem.',
    },
    raadhus: {
        navn: 'Rådhus',
        pris: 450,
        inn: [],
        ut: null,
        antall: 0,
        tid: 1,
        tekst: 'Her møtes kjøpmennene som styrer byen. Folk kommer langveisfra for å handle.',
        fast: true,
    },
};

export const TALL = {
    /** Ett år, i sekunder. */
    aar: 84,
    plass: 12,
    lagerhus: 16,
    /** Så lenge en tønne fersk sild holder seg på land, i snitt. */
    raatner: 16,
    vogn: { last: 5, fart: 32, kai: 1.4, pris: 25 },
    skip: { last: 10, fart: 52, kai: 2, pris: 45 },
    /** Tønner saltsild byen må ha spist før den vokser. */
    vokser: [15, 50],
    /** Så mye fortere et bygg arbeider for hvert trinn, og så mye mer folk betaler i en by med rådhus. */
    trinn: 0.8,
    raadhus: 1.25,
    /** Så stor del av salget fremmede byer tar i toll, vanligvis og i dyre år. */
    toll: [0.5, 0.75],
    /** Så mye må være solgt i en by før hansaen får ha kontor der. */
    kontor: 25,
    /** Farten skipene holder i høststormene. */
    storm: 0.6,
    /** Kongen i del 4. Makta går fra 100 til 0. */
    konge: {
        kogger: 10,
        /** Sekunder en kogge klarer seg på ett korn. */
        mat: 13,
        /** Så mye makt hver kogge tar fra kongen hvert sekund, og så mye han får igjen. */
        press: 0.12,
        vekst: [0.15, 0.28],
        /** Over dette tar kongens skip varer i Øresund. */
        sundet: 50,
    },
};

export type Veislag = 'land' | 'sjo';
export interface Farkost {
    id: number;
    fra: string;
    til: string;
    d: number;
    kai: number;
    last: Partial<Record<SildVare, number>>;
    /** Har kongen vært om bord på denne turen? */
    tatt?: boolean;
}
export interface Kongen {
    makt: number;
    kogger: number;
    /** Hvor mye av neste korn som er spist. */
    spist: number;
    sulten: boolean;
    /** I år: sekunder flåten sultet, og varer kongen tok. */
    sultet: number;
    tok: number;
    fred: boolean;
}
export interface Rute {
    id: number;
    slag: Veislag;
    a: string;
    b: string;
    farkoster: Farkost[];
    /** Varene eleven ikke vil ha med på denne veien. */
    stopp: SildVare[];
    /** Hvor fulle farkostene pleier å være, fra 0 til 1. */
    fylt?: number;
}
export interface ByggSt {
    slag: Byggslag;
    /** 1, 2 eller 3. */
    trinn: number;
    /** 0-1: hvor langt arbeidet er kommet. Null når det venter. */
    del: number | null;
    /** Varene som mangler akkurat nå. */
    mangler: SildVare[];
    /** Sekunder uten arbeid. */
    stille: number;
    /** Hvor mye av tida bygget har arbeidet i det siste, fra 0 til 1. */
    flid?: number;
}
export interface BySt {
    id: string;
    lager: Record<SildVare, number>;
    tomter: (ByggSt | null)[];
    marked: number[];
    solgt: Partial<Record<SildVare, number>>;
    /** Byen fyller kornlageret før noen får bruke av det, helt til havet stenger. */
    spar: boolean;
    spist: number;
    nivaa: number;
    raatt: number;
}
export interface Sesong {
    laget: number;
    raatnet: number;
    /** Sekunder et bygg sto stille fordi varen manglet, eller en by var tom for den. */
    mangel: Partial<Record<string, number>>;
    /** Sparte Stockholm korn da havet stengte? */
    sparte: boolean;
}
/** Alt som må lagres. Ren JSON, så spillet kan fortsette en annen dag. */
export interface Tilstand {
    v: 2;
    startet: boolean;
    tid: number;
    mark: number;
    byer: Record<string, BySt>;
    ruter: Rute[];
    nr: number;
    oppdrag: number;
    /** Laget og solgt i alt, og solgt av hovedvaren i år. */
    laget: Record<SildVare, number>;
    solgt: Record<SildVare, number>;
    iAar: number;
    bestAar: number;
    /** Korn solgt i Stockholm mens havet er stengt. */
    vinter: number;
    bestVinter: number;
    /** Notater fra sesongen, til rapporten etterpå. */
    sesong: Sesong;
    raatnet: number;
    /** Toll betalt i hver by i år. */
    toll: Record<string, number>;
    /** Ekstramålene eleven har nådd. */
    bragder: string[];
    kongen: Kongen;
    /** Sekunder siden noe ble solgt, og hvor mange lån eleven har fått. */
    tomt: number;
    laan: number;
    ferdigAar: number | null;
}

const landveier = new Map<string, Vei>();
/** Veien over land: nesten rett, med en liten sving. */
function landvei(del: Del, a: string, b: string): Vei {
    const kart = del.kart;
    const bue = del.land[a < b ? `${a}|${b}` : `${b}|${a}`] ?? 0;
    const k = `${del.id}|${a}|${b}`;
    const v = landveier.get(k);
    if (v) return v;
    const [p, q] = a < b ? [kart.by(a), kart.by(b)] : [kart.by(b), kart.by(a)];
    const [dx, dy] = [q.x - p.x, q.y - p.y];
    const pkt: number[] = [];
    for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const o = Math.sin(t * Math.PI * 2) * (bue ? 0.02 : 0.06);
        pkt.push(p.x + dx * t - dy * o, p.y + dy * t + dx * o + bue * 4 * t * (1 - t));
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

const tomt = () => Object.fromEntries(SILDVARER.map((v) => [v, 0])) as Record<SildVare, number>;
const nyKonge = (): Kongen => ({
    makt: 100,
    kogger: 0,
    spist: 0,
    sulten: false,
    sultet: 0,
    tok: 0,
    fred: false,
});
const nySesong = (): Sesong => ({ laget: 0, raatnet: 0, mangel: {}, sparte: false });
const mellom = (d: number, [a, b]: [number, number]) => (a < b ? d >= a && d < b : d >= a || d < b);

export class Sild {
    readonly del: Del;
    readonly kart: Del['kart'];
    s: Tilstand;
    hendelser: Hendelse[] = [];

    constructor(del: Del = DELER.sild, lagret?: Tilstand) {
        this.del = del;
        this.kart = del.kart;
        this.s = lagret ?? {
            v: 2,
            startet: false,
            tid: del.startdag * TALL.aar,
            mark: del.startmark,
            byer: Object.fromEntries(
                Object.entries(del.byer).map(([id, b]) => [
                    id,
                    {
                        id,
                        lager: tomt(),
                        tomter: Array(b.tomter).fill(null),
                        marked: b.marked.map((m) => m.tid),
                        solgt: {},
                        spar: false,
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
            vinter: 0,
            bestVinter: 0,
            sesong: nySesong(),
            raatnet: 0,
            toll: {},
            bragder: [],
            kongen: nyKonge(),
            tomt: 0,
            laan: 0,
            ferdigAar: null,
        };
        // Spill som ble lagret før det kom nye varer, mangler dem
        this.s.toll ??= {};
        this.s.bragder ??= [];
        this.s.kongen ??= nyKonge();
        this.s.laget = { ...tomt(), ...this.s.laget };
        this.s.solgt = { ...tomt(), ...this.s.solgt };
        for (const b of this.byer) b.lager = { ...tomt(), ...b.lager };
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
    /** Er sesongen for fiske eller innhøsting i gang? */
    iSesong(slag: Byggslag) {
        const s = BYGG[slag].sesong;
        return !s || mellom(this.dag, s);
    }
    get host() {
        return this.iSesong('fiske');
    }
    /** Hvert tredje år er uvanlig: mye sild i del 1, lang vinter i del 2. */
    uvanlig(aar: number) {
        return aar >= 2 && aar % 3 === 2;
    }
    /** Når isen går. En lang vinter varer lenger utpå våren. */
    get vinteren(): [number, number] | null {
        const is = this.del.is;
        return is && [is[0], is[1] + (this.uvanlig(this.aar) ? 0.09 : 0)];
    }
    get stengt() {
        return !!this.vinteren && mellom(this.dag, this.vinteren);
    }
    /** Høststormene på Nordsjøen. Da går skipene saktere. */
    get storm() {
        return !!this.del.storm && mellom(this.dag, this.del.storm);
    }
    /** Byen kongen holder stengt til det blir fred. */
    lukket(by: string) {
        return this.del.kongen?.by === by && !this.s.kongen.fred;
    }
    /** Stopper kongen skipene i Øresund? */
    get sundetStengt() {
        return !!this.del.kongen && this.s.kongen.makt >= TALL.konge.sundet;
    }
    /** Hvor stor del av salget byen tar i toll. */
    toll(by: string) {
        if (!this.del.toll.includes(by) || this.antall(by, 'kontor')) return 0;
        return TALL.toll[this.uvanlig(this.aar) ? 1 : 0];
    }
    /** Alt som er solgt i byen til nå. */
    handel(by: string) {
        return Object.values(this.s.byer[by].solgt).reduce((n, x) => n + x, 0);
    }
    /** Det neste som skjer i året, til linja øverst. */
    get neste(): { tekst: string; sek: number } {
        const til = (d: number) => ((d - this.dag + 1) % 1) * TALL.aar;
        const v = this.vinteren;
        if (this.del.storm) {
            const [a, b] = BYGG.korngard.sesong!;
            const [c, d] = this.del.storm;
            if (this.storm) return { tekst: 'Stormen gir seg om', sek: til(d) };
            if (this.dag >= d || this.dag < a) return { tekst: 'Kornet er modent om', sek: til(a) };
            if (this.dag < b) return { tekst: 'Kornet er høstet om', sek: til(b) };
            return { tekst: 'Stormene kommer om', sek: til(c) };
        }
        if (this.del.kongen) {
            const [a, b] = BYGG.korngard.sesong!;
            return this.iSesong('korngard')
                ? { tekst: 'Kornet er høstet om', sek: til(b) }
                : { tekst: 'Kornet er modent om', sek: til(a) };
        }
        if (!v) {
            const [a, b] = BYGG.fiske.sesong!;
            return this.host
                ? { tekst: 'Silda drar om', sek: til(b) }
                : { tekst: 'Silda kommer om', sek: til(a) };
        }
        const [a, b] = BYGG.korngard.sesong!;
        if (this.stengt) return { tekst: 'Havet åpner om', sek: til(v[1]) };
        if (this.dag < a) return { tekst: 'Kornet er modent om', sek: til(a) };
        if (this.dag < b) return { tekst: 'Kornet er høstet om', sek: til(b) };
        return { tekst: 'Havet stenger om', sek: til(v[0]) };
    }
    solgtI(by: string, v: SildVare) {
        return this.s.byer[by].solgt[v] ?? 0;
    }
    get ferdig() {
        return this.s.oppdrag >= this.del.oppdrag.length;
    }

    private si(type: string, h: Partial<Hendelse> = {}) {
        this.hendelser.push({ type, ...h });
    }

    antall(by: string, slag: Byggslag) {
        return this.s.byer[by].tomter.filter((t) => t?.slag === slag).length;
    }

    plass(by: string) {
        let n = TALL.plass;
        for (const t of this.s.byer[by].tomter)
            if (t?.slag === 'lager') n += TALL.lagerhus * t.trinn;
        return n;
    }

    // --- Elevens grep ---------------------------------------------------------

    kanBygge(by: string): Byggslag[] {
        // Ett rådhus holder, og det kommer først når det trengs til et oppdrag
        return this.del.byer[by].bygg.filter((b) => {
            if (b === 'katedral') return this.ferdig && !this.antall(by, b);
            if (!BYGG[b].fast) return true;
            if (this.antall(by, b)) return false;
            if (b === 'verft') return this.s.oppdrag >= 1 && !this.s.kongen.fred;
            return b === 'kontor' ? this.handel(by) >= TALL.kontor : this.s.oppdrag >= 3;
        });
    }
    /** Hvor mye som gjenstår å selge før byen kan få kontor. Null når det ikke gjelder. */
    tilKontor(by: string): number | null {
        const n = TALL.kontor - this.handel(by);
        return this.del.byer[by].bygg.includes('kontor') && n > 0 ? n : null;
    }

    bygg(by: string, plass: number, slag: Byggslag): boolean {
        const b = this.s.byer[by];
        const v = BYGG[slag];
        if (b.tomter[plass] !== null || !this.kanBygge(by).includes(slag) || this.s.mark < v.pris)
            return false;
        this.s.mark -= v.pris;
        b.tomter[plass] = { slag, trinn: 1, del: null, mangler: [], stille: 0 };
        this.si('bygd', { by, tall: plass, tekst: slag });
        return true;
    }

    /** Prisen for å utvide et bygg ett trinn, eller null når det ikke går. */
    utvidpris(t: ByggSt) {
        const v = BYGG[t.slag];
        return v.fast || t.trinn >= 3 ? null : Math.round((v.pris * 1.4 * t.trinn) / 5) * 5;
    }
    utvid(by: string, plass: number): boolean {
        const t = this.s.byer[by].tomter[plass];
        const pris = t && this.utvidpris(t);
        if (!t || !pris || this.s.mark < pris) return false;
        this.s.mark -= pris;
        t.trinn++;
        this.si('utvidet', { by, tall: plass });
        return true;
    }

    riv(by: string, plass: number): boolean {
        const t = this.s.byer[by].tomter[plass];
        if (!t) return false;
        this.s.mark += this.rivpris(t);
        this.s.byer[by].tomter[plass] = null;
        for (const v of SILDVARER)
            this.s.byer[by].lager[v] = Math.min(this.plass(by), this.s.byer[by].lager[v]);
        this.si('revet', { by, tall: plass });
        return true;
    }

    rivpris(t: ByggSt) {
        return Math.floor((BYGG[t.slag].pris * t.trinn) / 2);
    }

    vei(slag: Veislag, a: string, b: string): Vei {
        return slag === 'land' ? landvei(this.del, a, b) : this.kart.vei(a, b);
    }

    /** Hvilke veier som går an mellom to byer, og hva de koster. Første farkost er med. */
    veivalg(a: string, b: string): { slag: Veislag; pris: number; lengde: number }[] {
        if (a === b || this.lukket(a) || this.lukket(b)) return [];
        const ut: { slag: Veislag; pris: number; lengde: number }[] = [];
        if ((a < b ? `${a}|${b}` : `${b}|${a}`) in this.del.land) {
            const l = landvei(this.del, a, b).lengde;
            ut.push({ slag: 'land', pris: Math.round((30 + l * 0.15) / 5) * 5, lengde: l });
        }
        if (!this.del.innland.includes(a) && !this.del.innland.includes(b))
            ut.push({ slag: 'sjo', pris: 60, lengde: this.kart.vei(a, b).lengde });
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
        const r: Rute = { id: this.s.nr++, slag, a, b, farkoster: [], stopp: [] };
        this.s.ruter.push(r);
        this.nyFarkost(r);
        this.si('koblet', { by: b });
        return r;
    }

    private nyFarkost(r: Rute) {
        const fra = r.farkoster.length % 2 ? r.b : r.a;
        r.farkoster.push({ id: this.s.nr++, fra, til: fra, d: 0, kai: 0.3, last: {} });
    }

    /** Slår en vare av eller på for en vei. */
    veksle(id: number, v: SildVare) {
        const r = this.s.ruter.find((x) => x.id === id);
        if (r) r.stopp = r.stopp.includes(v) ? r.stopp.filter((x) => x !== v) : [...r.stopp, v];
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

    /** Spar korn til vinteren, eller slutt å spare. */
    spar(by: string) {
        const b = this.s.byer[by];
        b.spar = !b.spar;
    }
    /** Holdes varen av til vinteren akkurat nå? Når lageret er fullt, går resten til folk. */
    holdes(by: string, v: SildVare) {
        const b = this.s.byer[by];
        return v === 'korn' && b.spar && !this.stengt && b.lager.korn < this.plass(by) - 1;
    }

    // --- Tiden går ------------------------------------------------------------

    private legg(by: string, v: SildVare, n: number) {
        const l = this.s.byer[by].lager;
        l[v] = Math.min(this.plass(by), l[v] + n);
    }

    steg(dt: number) {
        // Året begynner først når eleven har bygd noe
        if (!this.s.startet) {
            if (!this.s.ruter.length && !this.byer.some((b) => b.tomter.some(Boolean))) return;
            this.s.startet = true;
        }
        const [aar, dag, host, stengt] = [this.aar, this.dag, this.host, this.stengt];
        const korn = this.iSesong('korngard');
        this.s.tid += dt;
        this.sesongen(dag, host, stengt, korn);
        if (this.aar !== aar) {
            this.s.bestAar = Math.max(this.s.bestAar, this.s.iAar);
            this.s.iAar = 0;
            this.si('aar');
            if (this.del.kongen) this.krigsrapport();
            else this.tollrapport();
            this.s.toll = {};
        }
        for (const b of this.byer) {
            for (const [i, t] of b.tomter.entries()) if (t) this.arbeid(b, t, i, dt);
            this.selg(b, dt);
            this.raatne(b, dt);
        }
        for (const r of this.s.ruter) for (const f of r.farkoster) this.kjor(r, f, dt);
        if (this.del.kongen) this.krig(dt);
        // Ingen skal sitte fast uten penger: går alt i stå, låner byrådet ut litt
        this.s.tomt += dt;
        if (this.s.tomt > 40 && this.s.mark < 60) {
            this.s.tomt = 0;
            this.s.laan++;
            this.s.mark += 60;
            this.si('laan', { tall: 60 });
        }
        const o = this.del.oppdrag[this.s.oppdrag];
        if (o && o.naa(this) >= o.maal) {
            this.s.oppdrag++;
            this.s.mark += o.lonn;
            if (this.ferdig) this.s.ferdigAar = this.aar;
            this.si('oppdrag', { tekst: o.tittel, tall: o.lonn });
        }
        for (const x of this.del.bragder)
            if (!this.s.bragder.includes(x.id) && x.naa(this)) {
                this.s.bragder.push(x.id);
                this.si('bragd', { tekst: x.tittel });
            }
    }

    /** Flåten spiser korn, og kongen mister makt så lenge den er mett. */
    private krig(dt: number) {
        const k = this.s.kongen;
        const t = TALL.konge;
        if (k.fred || !k.kogger) return;
        const lager = this.s.byer[this.del.kongen!.havn].lager;
        k.spist += (k.kogger * dt) / t.mat;
        const sulten = k.sulten;
        if (k.spist >= 1) {
            if (lager.korn >= 1) {
                lager.korn--;
                k.spist--;
                k.sulten = false;
            } else {
                k.spist = 1;
                k.sulten = true;
            }
        }
        if (k.sulten) k.sultet += dt;
        if (k.sulten !== sulten) this.si(k.sulten ? 'sulten' : 'mett');
        const stengt = this.sundetStengt;
        const vekst = t.vekst[this.uvanlig(this.aar) ? 1 : 0];
        k.makt = Math.min(100, k.makt + (vekst - (k.sulten ? 0 : k.kogger * t.press)) * dt);
        if (stengt && !this.sundetStengt) this.si('sundet');
        if (k.makt > 0) return;
        k.makt = 0;
        k.fred = true;
        this.si('fred');
    }

    private krigsrapport() {
        const k = this.s.kongen;
        if (!k.fred && (k.tok || k.sultet > 3)) {
            const tok = k.tok ? `Kongen tok ${k.tok} varer fra skipene dine i fjor.` : '';
            const sult =
                k.sultet > 3
                    ? `Flåten manglet korn i ${Math.round(k.sultet)} sekunder. Send mer korn til Stralsund.`
                    : k.kogger
                      ? 'Flåten hadde mat hele året.'
                      : 'En felles flåte kan stoppe ham.';
            this.si('rapport', { tekst: `${tok} ${sult}`.trim() });
        }
        k.tok = k.sultet = 0;
    }

    private tollrapport() {
        const [verst] = Object.entries(this.s.toll).sort((a, b) => b[1] - a[1]);
        if (!verst) return;
        const sum = Object.values(this.s.toll).reduce((n, x) => n + x, 0);
        const navn = this.kart.by(verst[0]).navn;
        const igjen = this.tilKontor(verst[0]);
        const raad = this.antall(verst[0], 'kontor')
            ? 'Nå har du kontor der og slipper toll.'
            : igjen
              ? `Selg ${igjen} varer til i ${navn}, så får du bygge kontor der.`
              : `Bygg et kontor i ${navn}, så slipper du tollen der.`;
        this.si('rapport', {
            tekst: `Du betalte ${sum} mark i toll i fjor. Mest gikk til ${navn}. ${raad}`,
        });
    }

    /** Skiftene i året: beskjeder, spådommer og rapporten når sesongen er over. */
    private sesongen(dag: number, host: boolean, stengt: boolean, korn: boolean) {
        const s = this.s;
        const forbi = (d: number) => dag < d && this.dag >= d;
        if (this.del.kongen) {
            if (forbi(0.08) && this.uvanlig(this.aar) && s.kongen.kogger && !s.kongen.fred)
                this.si('spaadom');
            if (this.iSesong('korngard') && !korn) this.si('kornet');
            return;
        }
        if (this.del.storm) {
            if (forbi(0.08) && this.uvanlig(this.aar)) this.si('spaadom');
            if (this.iSesong('korngard') && !korn) this.si('kornet');
            if (forbi(this.del.storm[0])) this.si('storm');
            return;
        }
        if (!this.del.is) {
            if (forbi(0.08) && this.uvanlig(this.aar)) this.si('spaadom');
            if (this.host === host) return;
            if (this.host) {
                s.sesong = nySesong();
                this.si('silda-kommer');
            } else {
                this.si('silda-drar');
                if (this.antall('skanor', 'fiske'))
                    this.si('rapport', { tekst: this.sildrapport() });
            }
            return;
        }
        if (forbi(0.5) && this.uvanlig(this.aar + 1)) this.si('spaadom');
        if (this.iSesong('korngard') && !korn) this.si('kornet');
        if (this.stengt === stengt) return;
        if (this.stengt) {
            s.sesong = nySesong();
            s.sesong.sparte = s.byer.stockholm.spar;
            s.vinter = 0;
            this.si('stenger');
        } else {
            s.bestVinter = Math.max(s.bestVinter, s.vinter);
            this.si('aapner');
            if (s.byer.stockholm.solgt.korn) this.si('rapport', { tekst: this.vinterrapport() });
        }
    }

    private sildrapport() {
        const { laget, raatnet, mangel } = this.s.sesong;
        const verst = (['salt', 'tonner', 'sild'] as const)
            .map((v) => ({ v, t: mangel[v] ?? 0 }))
            .sort((a, b) => b.t - a.t)[0];
        const start = `Du saltet ${laget} tønner sild, og ${raatnet} sild råtnet.`;
        if (!this.antall('skanor', 'salteri'))
            return `${start} Et salteri i Skanør kan redde mer av silda.`;
        if (verst.t < 4) return `${start} Alt gikk rundt. Godt planlagt!`;
        if (verst.v === 'sild')
            return `${start} Salteriet kunne tatt mer. Bygg eller utvid fiskebuene.`;
        return `${start} Salteriet sto stille i ${Math.round(verst.t)} sekunder fordi det manglet ${VARENAVN[verst.v]}.`;
    }

    private vinterrapport() {
        const tom = this.s.sesong.mangel.stockholm ?? 0;
        const start = `Du solgte ${this.s.vinter} korn i Stockholm mens havet var stengt.`;
        if (tom < 4) return `${start} Byen hadde mat hele vinteren!`;
        const raad = !this.s.sesong.sparte
            ? 'Trykk på «Spar til vinteren» i Stockholm neste gang.'
            : this.antall('stockholm', 'lager')
              ? 'Flere skip eller et større lagerhus hjelper.'
              : 'Et lagerhus i Stockholm hjelper.';
        return `${start} Så var det tomt i ${Math.round(tom)} sekunder. ${raad}`;
    }

    private arbeid(b: BySt, t: ByggSt, plass: number, dt: number) {
        const v = BYGG[t.slag];
        const verft = t.slag === 'verft';
        const kongen = this.s.kongen;
        if (!v.ut && !verft) return;
        const mengde = v.mengde ?? 1;
        if (this.iSesong(t.slag))
            t.flid =
                (t.flid ?? 0) + ((t.del === null ? 0 : 1) - (t.flid ?? 0)) * Math.min(1, dt / 15);
        if (t.del === null) {
            t.mangler = v.inn.filter((x) => b.lager[x] < mengde);
            const fullt = v.ut
                ? b.lager[v.ut] >= this.plass(b.id)
                : kongen.fred || kongen.kogger >= TALL.konge.kogger;
            if (verft && fullt) t.mangler = [];
            const holdes = v.inn.some((x) => this.holdes(b.id, x));
            if (holdes) t.mangler = t.mangler.filter((x) => x !== 'korn');
            if (holdes || t.mangler.length || fullt || !this.iSesong(t.slag)) {
                t.stille += dt;
                const m = this.s.sesong.mangel;
                if (t.slag === 'salteri' && this.host && t.mangler.length) {
                    // Bare den varen det virkelig står på: mangler silda også, er det den
                    const v = t.mangler.find((x) => x === 'sild') ?? t.mangler[0];
                    m[v] = (m[v] ?? 0) + dt;
                }
                return;
            }
            for (const x of v.inn) b.lager[x] -= mengde;
            t.del = 0;
            t.stille = 0;
        }
        t.del += (dt / v.tid) * (1 + (t.trinn - 1) * TALL.trinn) * this.fangst(t.slag);
        if (t.del < 1) return;
        t.del = null;
        if (!v.ut) {
            kongen.kogger++;
            this.si('kogge', { by: b.id, tall: plass });
            return;
        }
        this.legg(b.id, v.ut, v.antall);
        this.s.laget[v.ut] += v.antall;
        if (v.ut === 'saltsild') this.s.sesong.laget++;
        this.si('laget', { by: b.id, vare: v.ut, tall: plass });
    }

    /** I et godt sildeår biter silda mye bedre. */
    private fangst(slag: Byggslag) {
        return slag === 'fiske' && this.uvanlig(this.aar) ? 1.6 : 1;
    }

    /** Det du sitter igjen med: mer når byen har rådhus, mindre når den tar toll. */
    pris(by: string, pris: number) {
        const full = Math.round(pris * (this.antall(by, 'raadhus') ? TALL.raadhus : 1));
        return full - Math.round(full * this.toll(by));
    }

    /** Folk kjøper. En by som har vokst, kjøper oftere. */
    private selg(b: BySt, dt: number) {
        this.del.byer[b.id].marked.forEach((m, i) => {
            b.marked[i] -= dt * (1 + b.nivaa * 0.35);
            if (b.marked[i] > 0) return;
            if (m.vare === 'korn' && b.id === 'stockholm' && this.stengt && b.lager.korn < 1) {
                const t = this.s.sesong.mangel;
                t[b.id] = (t[b.id] ?? 0) + dt;
            }
            if (this.holdes(b.id, m.vare)) return void (b.marked[i] = 0);
            // Litt salt holdes av til videre handel
            if (b.lager[m.vare] < (m.vare === 'salt' ? 3 : 1)) return void (b.marked[i] = 0);
            b.marked[i] = m.tid;
            b.lager[m.vare]--;
            const pris = this.pris(b.id, m.pris);
            this.s.mark += pris;
            const toll = Math.round(m.pris * this.toll(b.id));
            if (toll) this.s.toll[b.id] = (this.s.toll[b.id] ?? 0) + toll;
            this.s.tomt = 0;
            this.s.solgt[m.vare]++;
            this.si('solgt', { by: b.id, vare: m.vare, tall: pris });
            b.solgt[m.vare] = (b.solgt[m.vare] ?? 0) + 1;
            if (m.vare === 'korn' && b.id === 'stockholm' && this.stengt) this.s.vinter++;
            if (this.del.hovedby ? b.id === this.del.hovedby : m.vare === this.del.hovedvare)
                this.s.iAar++;
            if (m.vare !== this.del.mat) return;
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
        this.s.sesong.raatnet++;
        this.si('raatnet', { by: b.id });
    }

    // --- Farkostene finner selv ut hva de skal ta med -----------------------------

    private verksted(by: string, v: SildVare) {
        return this.s.byer[by].tomter.some((t) => t && BYGG[t.slag].inn.includes(v));
    }
    /** Har byen bruk for varen selv? */
    bruker(by: string, v: SildVare) {
        const flaate = this.del.kongen?.havn === by && !this.s.kongen.fred && this.s.oppdrag > 0;
        if (v === 'korn' && flaate) return true;
        return this.del.byer[by].marked.some((m) => m.vare === v) || this.verksted(by, v);
    }

    /** Antall strekk fra `by` til nærmeste by som bruker varen, uten å reise innom `uten`. */
    private strekk(by: string, v: SildVare, uten: string): number {
        const ko: [string, number][] = [[by, 0]];
        const sett = new Set([by, uten]);
        while (ko.length) {
            const [x, n] = ko.shift()!;
            if (this.bruker(x, v)) return n;
            for (const r of this.s.ruter) {
                if (r.stopp.includes(v)) continue;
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
            if (v === 'sild' || (v === 'korn' && this.s.byer[a].spar)) return 0;
            // Verkstedene går foran torget: salt til silda er mer verdt enn salt til suppa
            if (this.verksted(b, v) && !this.verksted(a, v))
                return Math.max(0, Math.min(her - 2, ledig));
            // Ellers får den som har minst
            const jevnt = Math.floor((her / this.plass(a) - der / plassB - 0.1) * this.plass(a));
            return Math.max(0, Math.min(jevnt, her - 2, ledig));
        }
        return Math.min(her, ledig);
    }

    /** Kongens skip tar halve lasten når skipene skal gjennom Øresund. */
    private stopp(r: Rute, f: Farkost) {
        const k = this.del.kongen;
        if (!k || f.tatt || r.slag !== 'sjo' || !this.sundetStengt) return;
        if ((f.fra === k.vest) === (f.til === k.vest) || f.d < this.sundpunkt(f.fra, f.til)) return;
        f.tatt = true;
        let n = 0;
        for (const v of SILDVARER) {
            const tar = Math.ceil((f.last[v] ?? 0) / 2);
            f.last[v] = (f.last[v] ?? 0) - tar;
            n += tar;
        }
        if (!n) return;
        this.s.kongen.tok += n;
        this.si('tatt', { tall: n, skip: f.id });
    }
    private sund = new Map<string, number>();
    /** Hvor langt ute på ruta skipet er når det passerer kongens borg. */
    private sundpunkt(a: string, b: string) {
        const k = `${a}|${b}`;
        const d = this.sund.get(k);
        if (d !== undefined) return d;
        const v = this.kart.vei(a, b);
        const s = this.kart.by(this.del.kongen!.by);
        let best = 0;
        let naer = Infinity;
        for (let i = 0; i < v.l.length; i++) {
            const l = Math.hypot(v.p[i * 2] - s.x, v.p[i * 2 + 1] - s.y);
            if (l < naer) [naer, best] = [l, v.l[i]];
        }
        this.sund.set(k, best);
        return best;
    }

    private kjor(r: Rute, f: Farkost, dt: number) {
        const t = TALL[r.slag === 'land' ? 'vogn' : 'skip'];
        if (f.kai > 0) {
            // Om vinteren blir skipene liggende i havn
            if (r.slag === 'sjo' && this.stengt) return;
            f.kai -= dt;
            if (f.kai > 0) return;
            const til = f.fra === r.a ? r.b : r.a;
            f.last = {};
            let plass = t.last;
            const mulig = SILDVARER.filter((v) => !r.stopp.includes(v)).map((v) => ({
                v,
                n: this.overskudd(f.fra, til, v),
            }));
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
            r.fylt = (r.fylt ?? 0.5) * 0.75 + (1 - plass / t.last) * 0.25;
            f.til = til;
            f.d = 0;
            f.tatt = false;
            return;
        }
        f.d +=
            t.fart *
            (r.slag === 'sjo' ? (this.del.skipfart ?? 1) : 1) *
            dt *
            (r.slag === 'sjo' && this.storm ? TALL.storm : 1);
        this.stopp(r, f);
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
                this.s.sesong.raatnet += tapt;
                this.si('raatnet', { by: f.fra, tall: tapt });
            }
            this.legg(f.fra, v, x);
            n += x;
        }
        f.last = {};
        if (n) this.si('losset', { by: f.fra, tall: n });
    }

    get stjerner() {
        const aar = (this.s.ferdigAar ?? 99) + 1;
        const [tre, to] = this.del.stjerner;
        return aar <= tre ? 3 : aar <= to ? 2 : 1;
    }
}
