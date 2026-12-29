// Tegner reisen gjennom Hansaen og tar imot trykk. To nivåer: kartet, der eleven drar veier mellom byene,
// og bykartet, der det bygges. Reglene står i sild.ts.
import { erSmal, erStaaende } from './klasser';
import { Effekter, tegnMaaker } from './hansaEffekter';
import { KARTSKRIFT, malHansakart, malSlitasje } from './hansaKart';
import {
    bilde,
    glemBilder,
    tegnBybilde,
    tegnKjolvann,
    tegnLapp,
    tegnSkip,
    tegnSkyer,
} from './hansaTegn';
import type { Vei } from './felles';
import { BLEKK, Lerret, type Punkt } from './lerret';
import { lagKartmaler } from './kartmaler';
import { Lydbok, type Stykke } from './lydbok';
import {
    BYGG,
    type ByggSt,
    type Byggslag,
    type BySt,
    type Farkost,
    type Rute,
    Sild,
    SILDVARER,
    type SildVare,
    TALL,
    type Tilstand,
    VARENAVN,
    type Veislag,
} from './sild';
import { type DelId, KONGEN, STARTAAR } from './sildDeler';
import {
    malFlekk,
    IS_FRA,
    malVinter,
    malVogn,
    MERKE_ST,
    PYNT,
    tegnBygg,
    tegnSildvare,
    tegnVaremerke,
    vinterfelt,
} from './sildTegn';
import { brevtekst, person } from './folk';
import { tegnAnsikt } from './folkTegn';
import { BYPLAN, type Byplan, type P } from './byPlan';
import { langs, malBykart } from './byTegn';
import { lesetid, tegnBoble } from './boble';
import { funnPaa } from './funn';
import { MALT, tegnFunn } from './funnTegn';
import type { VerdenHud } from './verden/hud';
import type { Grunn } from './verden/storby';
import { BYSNAKK, farkostnavn, gatesnakk, mannskap } from './snakk';

export interface Veivalg {
    a: string;
    b: string;
    navn: [string, string];
    valg: { slag: Veislag; pris: number; lengde: number; tid?: number; last?: number }[];
}
export interface SildHud {
    zoom: number;
    /** Hele kartet vises på en liten skjerm. */
    oversikt: boolean;
    /** Det som bare finnes i den åpne verdenen. */
    verden?: VerdenHud;
    kapittel: number;
    /** Kameraet er på vei til et nytt kapittel, og alt annet skjules. */
    bytter: boolean;
    /** Navnet på kapittelet, like etter at det har begynt. */
    tittel: string | null;
    aar: number;
    /** Året som står på skjermen. */
    aarstall: number;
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
        lager: {
            vare: SildVare;
            antall: number;
            kjoper: number | null;
            brukes: boolean;
            /** Er prisen høyere (1) eller lavere (-1) enn vanlig? */
            pil?: number;
            /** Eleven vil ikke selge varen i denne byen. */
            sperret?: boolean;
        }[];
        /** Legger folk korn på lager til vinteren akkurat nå? */
        sparer: boolean;
        /** Det folk trenger før byen kan vokse. Tom når den er ferdig utvokst. */
        behov: { vare: SildVare; antall: number; maal: number }[];
        /** Trenger byen noe som ikke kan lages ennå? */
        senere: boolean;
        nivaa: number;
        klar: boolean;
        vokspris: number;
        /** Hvor mange prosent byen tar i toll, og hvor mye som må selges før den gir kontor. */
        toll: number;
        tilKontor: number | null;
        /** Den eleven kjenner i byen. */
        venn: string | null;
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
        valg: { slag: Byggslag; pris: number; grunner?: Grunn[] }[];
        /** Bydelen tomta ligger i, og det stedet gjør med bygget som står der. */
        bydel?: string;
        /** Det som sies når ingenting kan bygges på tomta nå. */
        ingenting?: string;
        grunner?: Grunn[];
    } | null;
    /** Byen eleven slapp på, og byen veien kommer fra, på skjermen. */
    vei: (Veivalg & { x: number; y: number; fra: { x: number; y: number } }) | null;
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
        /** Vaktskipet på veien, og farvannene med sjørøvere den går gjennom. */
        vakt: boolean;
        vaktpris: number;
        farlig: string[];
    } | null;
    /** Alle veiene i en tabell. Null når den er lukket. */
    veier: Veirad[] | null;
    antallVeier: number;
    /** Sjørøverne i del 5, farvann for farvann. Null når de ikke er kommet, eller er borte. */
    rovere: {
        /** `vei` er veien et nytt vaktskip vil passe på, eller null når ingen vei trenger det. */
        farvann: { id: string; navn: string; skip: number; vei: string | null }[];
        maks: number;
        vaktpris: number;
        vakter: number;
        /** Sekunder de fortsatt lar eleven være. */
        betalt: number;
    } | null;
    /** Striden i del 4: makta til kongen og flåten som presser ham. */
    kongen: {
        makt: number;
        grense: number;
        kogger: number;
        maks: number;
        korn: number;
        /** Går makta opp (1), ned (-1) eller står den stille? */
        retning: number;
        sulten: boolean;
        fred: boolean;
    } | null;
    bragder: { tittel: string; tekst: string; klar: boolean }[];
    folk: {
        brev: {
            hvem: string;
            valg: boolean;
            vare?: SildVare;
            antall?: number;
            lonn?: number;
            aapent: boolean;
            tekst: string;
        } | null;
        /** Det personen sier etterpå, med det eleven fikk. */
        svar: { hvem: string; tekst: string; lonn: number; venn: boolean } | null;
        best: { hvem: string; vare: SildVare; maal: number; naa: number; sek: number }[];
        venner: string[];
        bok: boolean;
    };
    /** Stedet eleven nettopp trykket på, og alle som er funnet til nå. */
    funn: { id: string; ny: boolean; x: number; y: number } | null;
    funnet: string[];
    /** Hvor mange steder det er å finne på dette kartet, og hvor mange av dem eleven har funnet. */
    funnHer: [number, number];
    /** Skipet eller vogna eleven er med på. */
    tur: {
        slag: Veislag;
        navn: string;
        fra: string;
        til: string;
        last: { vare: SildVare; antall: number }[];
        /** Ligger ved kai. */
        inne: boolean;
        /** Ligger i havn til isen går. */
        frosset: boolean;
        /** Eleven går i land når de er framme. */
        iLand: boolean;
    } | null;
    /** Det boblen på kartet sier, for den som bruker skjermleser. */
    sagt: string;
    /** Navnene på byene som er på kartet. */
    bynavn: Record<string, string>;
    rapport: string | null;
    melding: string;
    ferdig: { aar: number; stjerner: number; solgt: number; siste: boolean } | null;
    /** Hele reisen til nå, til det siste kortet. */
    stjerner: number[];
}

export interface Veirad {
    id: number;
    slag: Veislag;
    navn: [string, string];
    antall: number;
    pris: number;
    fylt: number | null;
    /** Det farkostene har om bord akkurat nå. */
    last: { vare: SildVare; antall: number }[];
    varer: { vare: SildVare; av: boolean }[];
    /** Sekunder mellom byene. */
    tid: number;
    vakt: boolean;
    farlig: string[];
    /** Ligger skipene i havn til isen går? */
    frosset: boolean;
}

const TREFF = 74;
/** Sekunder uten at eleven gjør noe, før hånda viser hvor rådet gjelder. */
const PEK_VENT = 3;
/** Så langt inn må kameraet for å fylle skjermen med én by. */
export const BYZOOM = 9;
/** Hvor mye større enn skjermen bykartet er, så de myke kantene havner utenfor. */
const RAND = 1.3;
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
        [480, 480, 60, 0.21],
        [330, 330, 50, -0.2],
        [1080, 470, 46, 0.17],
    ],
    konge: [
        [480, 480, 54, 0.22],
        [330, 330, 62, -0.18],
    ],
    pels: [
        [300, 480, 54, 0.22],
        [1010, 330, 50, -0.18],
    ],
    verden: [
        [800, 900, 70, 0.21],
        [1560, 960, 56, -0.2],
        [700, 520, 64, 0.17],
    ],
};
export const SKUDD = ['#b3301e', '#1f5fa8', '#1d8a4e', '#d18a0e', '#7b3fa0', '#0f8b8d'];

export class SildScene<G extends Sild = Sild> extends Lerret {
    readonly spill: G;
    readonly lyd = new Lydbok();
    protected readonly paaHud: (h: SildHud) => void;
    protected readonly lagre: (t: Tilstand) => void;
    protected hudTid = 0;
    protected lagreTid = 5;
    protected drag: { fra: string; start: Punkt; dratt: boolean } | null = null;
    protected klyptUt = false;
    protected hoverBy: string | null = null;
    protected vei: Veivalg | null = null;
    protected ruteId: number | null = null;
    protected ruteP: Punkt = { x: 0, y: 0 };
    /** Byen eleven er inne i, eller er på vei ut av. */
    protected by: string | null = null;
    protected innMaal = 0;
    /** Hvor tydelig bykartet er: 0 på det store kartet, 1 inne i byen. */
    protected flekk = 0;
    protected tomt: number | null = null;
    protected hoverTomt: number | null = null;
    /** Når hånda får vise seg, og rådet den hører til. */
    protected pekTid = PEK_VENT;
    protected pekRaad = '';
    /** Rådet kameraet sist flyttet seg for, på en liten skjerm. */
    protected vistRaad = '';
    protected sistSett: Punkt | null = null;
    protected bykart = new Map<string, { l: HTMLCanvasElement; nokkel: string }>();
    protected skygge: HTMLCanvasElement | null = null;
    protected snoflekk: HTMLCanvasElement | null = null;
    protected readonly fx: Effekter;
    protected readonly fxBy: Effekter;
    protected banner: { tekst: string; til: number } | null = null;
    protected stier = new Map<string, Path2D>();
    protected byggTid = new Map<string, number>();
    protected sistMynt = 0;
    protected visFerdig = false;
    protected varFerdig = false;
    protected ferdigOm = 0;
    protected brevAapent = false;
    protected svar: SildHud['folk']['svar'] = null;
    protected visBok = false;
    protected rapport: string | null = null;
    protected rapportTid = 0;
    protected vinterlag: CanvasImageSource | null = null;
    protected vinter = 0;
    /** Folk som bærer varer fra byggene og ned til kaia. */
    protected baerere: { vare: SildVare; sti: P[]; d: number }[] = [];
    /** Neste kapittel begynner når kameraet er framme i Lübeck. */
    protected bytter = false;
    protected tittelTil = 0;
    /** Bykart som skal males i en ledig stund, så zoomen inn går uten hakk. */
    protected maleKo: string[] = [];
    protected maleSmaa: (() => void)[] = [];
    /** Byen eleven har pekt på, og siden når. */
    protected pektPaa: { by: string | null; fra: number } = { by: null, fra: 0 };
    protected utOm = 0;
    /** Bykartet slik det var før byen vokste. */
    protected forrige: { l: HTMLCanvasElement; t: number; id: string } | null = null;
    /** Det som er å finne på dette kartet, kortet som er åpent, og når det sist ble funnet noe. */
    protected steder: ReturnType<typeof funnPaa>;
    protected funn: { id: string; ny: boolean } | null = null;
    protected funnTid = new Map<string, number>();
    protected hoverFunn: string | null = null;
    /** Et trykk som ikke tar tak i noe, så eleven også kan flytte kartet derfra. */
    protected trykket: { x: number; y: number; gjor: () => void } | null = null;
    /** Skipet eller vogna eleven er med på. */
    protected tur: { id: number; iLand: boolean; prat: number; neste: number } | null = null;
    protected hoverFarkost: number | null = null;
    protected boble: {
        tekst: string;
        fra: number;
        til: number;
        i?: number;
        ved: () => Punkt;
    } | null = null;
    /** Folk, skip og vogner i byen slik de ble tegnet sist, så de kan trykkes på. */
    protected gatefolk: Punkt[] = [];
    protected paaKai: { x: number; y: number; id: number }[] = [];
    /** Hvor mye tid folk har brukt på å stå og prate, så de går videre fra samme sted. */
    protected stoppet = new Map<number, number>();
    protected brevSted: (Punkt & { r: number }) | null = null;
    protected prat = 0;
    protected tipset = false;
    /** Når byen dukket opp på kartet. */
    protected nyBy = new Map<string, number>();

    constructor(
        lerret: HTMLCanvasElement,
        lagret: Tilstand | undefined,
        paaHud: (h: SildHud) => void,
        lagre: (t: Tilstand) => void,
        nytt: (lagret?: Tilstand) => G = (t) => new Sild(t) as G
    ) {
        const spill = nytt(lagret);
        super(lerret, spill.kart, (c, land, u, dpr) => {
            malHansakart(c, land, u, PYNT[spill.del.id]);
            // Kartet over verdenen males i biter, så rammen må tegnes for seg
            malSlitasje(c, c.canvas.width, c.canvas.height, dpr, spill.del.id === 'verden');
        });
        this.spill = spill;
        this.maler = lagKartmaler();
        this.steder = funnPaa(spill.del.id);
        this.varFerdig = spill.ferdig;
        this.paaHud = paaHud;
        this.lagre = lagre;
        this.fx = new Effekter(this.rolig);
        this.fxBy = new Effekter(this.rolig);
        // Var skrifta for sen til første maling, males kartet og navnene én gang til når den er her
        if (!document.fonts?.check(`30px ${KARTSKRIFT}`))
            void document.fonts?.load(`30px ${KARTSKRIFT}`).then(() => {
                glemBilder();
                if (this.ferdig) this.tegnOm();
                else this.tilpass();
            });
    }

    override start() {
        super.start();
        // Er det alt vinter når spillet åpner, ligger snøen der
        this.vinter = this.kaldt ? 1 : 0;
        // Males med en gang, så spillet ikke hakker når den første vinteren kommer
        this.settVinter();
        this.varmOpp();
        if (this.spill.s.startet) return;
        // En ny reise begynner inne i Lübeck
        this.by = 'lubeck';
        this.innMaal = this.flekk = 1;
        this.tilByen();
        this.land();
        this.tittelTil = this.ur + 5;
    }

    /** Videre til neste kapittel: kameraet flyr inn i Lübeck, kartet byttes, og så flyr det ut igjen. */
    neste() {
        this.visFerdig = false;
        this.bytter = true;
        this.gaaInn('lubeck');
    }
    protected nyttKapittel() {
        this.bytter = false;
        const g = this.spill;
        g.nesteKapittel();
        this.stier.clear();
        this.salg.clear();
        this.steder = funnPaa(g.del.id);
        this.byttKart(g.kart);
        this.settVinter();
        this.varmOpp();
        this.tilByen();
        this.land();
        this.pause = false;
        this.tittelTil = this.ur + 6.5;
        // På en liten skjerm vises hele det nye kartet først, og så glir kameraet inn når rådet kommer
        this.gaaUt(this.zMin);
        this.lyd.spill('fan_kapittel');
        this.lagre(g.s);
    }

    protected get vinterflate() {
        const { bredde, hoyde } = this.spill.kart.kart;
        return vinterfelt(bredde, hoyde);
    }
    private settVinter() {
        const l = (this.vinterlag = this.nyVinter());
        const m = this.maler;
        if (!m || !(l instanceof HTMLCanvasElement)) return;
        const felt = this.vinterflate;
        void createImageBitmap(l).then((bilde) => {
            if (this.vinterlag === l) m.send({ slag: 'snoe', bilde, felt });
            else bilde.close();
        });
    }
    protected nyVinter(): CanvasImageSource | null {
        return malVinter(this.landSti, IS_FRA[this.spill.del.id], this.vinterflate);
    }
    protected varmOpp() {
        // Resten males når eleven peker på dem, så en liten maskin ikke må ha elleve store bilder i minnet
        this.maleKo = ['lubeck'];
        this.malNeste();
    }
    /** Maler ett bykart på forhånd, med bildene av byen og byggene som hører til. */
    protected malNeste() {
        // Litt i hvert bilde, så ingenting stopper opp mens det males
        const smaa = this.maleSmaa.shift();
        if (smaa) return smaa();
        const id = this.maleKo.shift();
        if (!id || !this.spill.s.byer[id]) return;
        const c = document.createElement('canvas').getContext('2d')!;
        const px = this.bySkala(id).s;
        this.hentBykart(id);
        this.maleSmaa.push(() => tegnBybilde(c, id, px * this.merkest));
        for (const [x] of this.spill.bydata(id).bygg)
            if (x !== 'katedral') this.maleSmaa.push(() => tegnBygg(c, x, px));
    }

    override dispose() {
        this.lagre(this.spill.s);
        super.dispose();
        this.lyd.dispose();
    }

    // --- Inn og ut av byene ---------------------------------------------------------------
    // Bykartet ligger inne i det store kartet, bare mye mindre. Kameraet zoomer helt inn til det.

    /** Vannet, gatene og tomtene i byen. Storbyene i den åpne verdenen har sine egne. */
    protected plan(id: string): Byplan {
        return BYPLAN[id];
    }
    /** Hvor stor kirken eller borgen byen er kjent for, er inne i byen. */
    protected get merkest() {
        return MERKE_ST;
    }
    /** Er byen så stor at eleven kan flytte seg rundt i den? */
    protected get friBy() {
        return false;
    }
    /** Størrelsen på folk i gatene. */
    protected get folkest() {
        return 1;
    }
    /** Der bykartet ligger på skjermen når kameraet er framme. */
    protected bySkala(id = this.by ?? 'lubeck') {
        if (erSmal()) {
            // Alle seks tomtene får plass i det som er igjen av skjermen når kortene har fått sitt
            const k = this.lerret.width / this.skjerm.w;
            const [w, h] = [this.skjerm.w, this.skjerm.h];
            const [x0, y0, y1] = erStaaende()
                ? [0, w < 640 ? 132 : 78, h - 290]
                : [236, 72, h - 58];
            const s = Math.min((w - x0) / 1010, (y1 - y0) / 620) * k;
            const xx = this.plan(id).tomter.map((p) => p[0]);
            const yy = this.plan(id).tomter.map((p) => p[1]);
            const midt = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
            return {
                s,
                x: ((x0 + w) / 2) * k - midt(xx) * s,
                y: ((y0 + y1) / 2) * k - (midt(yy) - 20) * s,
            };
        }
        // Panelet til venstre trenger plass, så byen skyves litt mot høyre
        const [w, h] = [this.lerret.width, this.lerret.height];
        const s = Math.min(w / 1180, h / 800);
        return { s, x: w / 2 + 40 * s - 830 * s, y: h * 0.497 - 450 * s };
    }
    /** Hvor mange kartenheter én enhet i bykartet er. */
    protected get lite() {
        return this.bySkala().s / (BYZOOM * this.grunnskala);
    }
    /** Fra kartpunkt til bykartet. */
    protected tilBy(p: Punkt): Punkt {
        const b = this.spill.kart.by(this.by!);
        const q = this.lite;
        const [mx, my] = this.plan(this.by!).merke;
        return { x: mx + (p.x - b.x) / q, y: my + (p.y - b.y) / q };
    }
    protected byTilSkjerm(x: number, y: number): Punkt {
        const m = this.bySkala();
        const k = this.skjerm.w / this.lerret.width;
        return { x: (x * m.s + m.x) * k, y: (y * m.s + m.y) * k };
    }
    /**
     * Byene vokser saktere enn kartet når det zoomes, og treffer akkurat størrelsen de har i bykartet.
     * Gir faktoren alt som hører til en by, skal ganges med.
     */
    protected bykrymp(st: number) {
        // Når hele kartet vises på en liten skjerm, må byene bli mindre også
        if (this.zoomNaa < 1) return this.luft * this.zoomNaa ** -0.4;
        const u = Math.log(this.zoomNaa) / Math.log(BYZOOM);
        const slutt = (this.merkest * this.bySkala().s) / (st * this.grunnskala);
        return (slutt ** u * this.luft ** (1 - u)) / this.zoomNaa;
    }
    /** Byene med navn og merker er små når hele kartet vises, så det blir luft rundt dem. */
    protected get luft() {
        return this.tett ? 0.78 : 0.88;
    }
    /** Skip og vogner følger byene, ellers ser de store ut ved siden av dem. */
    protected get farkostst() {
        return this.krymp * (this.tett ? 0.54 : 0.66);
    }
    /** Veier, skip og vogner blir også litt mindre på kartet når det zoomes. */
    protected get krymp() {
        return this.zoomNaa ** -0.55;
    }

    protected override get flytst() {
        return this.krymp;
    }

    gaaInn(id: string) {
        // Eleven har gjort det beskjeden ba om
        this.banner = this.boble = this.funn = this.tur = null;
        if (this.by !== id) {
            this.flekk = 0;
            this.baerere = [];
        }
        this.by = id;
        this.innMaal = 1;
        this.vei = null;
        this.ruteId = this.tomt = null;
        this.drag = null;
        this.hoverBy = null;
        this.tilByen();
        this.lyd.spill('inn', 0.6);
        this.hudTid = 0;
    }
    protected tilByen() {
        const m = this.bySkala();
        const [x, y] = this.plan(this.by!).merke;
        this.flyTil(BYZOOM, this.spill.kart.by(this.by!), {
            x: m.x + x * m.s,
            y: m.y + y * m.s,
        });
    }

    /** Ut på kartet igjen. Med hjulet stopper vi på veien, så eleven kan zoome videre ut selv. */
    gaaUt(zoom = 1) {
        if (!this.innMaal || this.bytter) return;
        this.innMaal = 0;
        this.boble = null;
        this.tomt = this.hoverTomt = null;
        const { byer, kart } = this.spill;
        const by = kart.by(this.by!);
        if (zoom === 1 && byer.length === 2) {
            // Helt i starten er det bare to byer. Da vises de tett på, ikke midt i et stort, tomt kart
            const [a, b] = byer.map((x) => kart.by(x.id));
            const { width: w, height: h } = this.lerret;
            this.flyTil(
                1.45,
                { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
                { x: w * 0.47, y: h * 0.45 }
            );
        } else this.flyTil(zoom, by);
        this.lyd.spill('ut', 0.55);
        this.hudTid = 0;
    }

    override zoomMed(faktor: number, p?: Punkt) {
        if (this.innMaal) {
            if (faktor < 0.05) this.gaaUt();
            else if (this.friBy && (faktor > 1 || !this.flukt)) {
                // Langt nok ut, og eleven er tilbake på kartet
                if (this.zoom * faktor < this.zGrense[0]) this.gaaUt(1.7);
                else if (!this.flukt) super.zoomMed(faktor, p);
            } else if (faktor < 1) this.gaaUt(1.7);
            return;
        }
        if (this.tur) {
            // Om bord blir eleven med videre, bare nærmere eller lenger unna
            if (faktor > 0.05) return this.zoomFolge(faktor);
            this.gaaAv();
        }
        // Zoomer eleven helt inn på en by, går vi inn i den
        if (faktor > 1 && this.zoom * faktor >= 2.1) {
            // Snur eleven på vei ut, går vi tilbake til den samme byen
            const by = this.by ?? this.byUnder(p);
            if (by) return this.gaaInn(by);
        }
        super.zoomMed(faktor, p);
    }
    protected byUnder(p?: Punkt) {
        const q = p ?? { x: this.lerret.width / 2, y: this.lerret.height / 2 };
        return this.naermest(
            { x: (q.x - this.ox) / this.skala, y: (q.y - this.oy) / this.skala },
            110
        );
    }

    protected override klypet(faktor: number, z: number, midt: Punkt) {
        // Er vi på vei ut, gjelder ikke resten av bevegelsen før fingrene løftes
        if (this.klyptUt) return true;
        if (this.innMaal) {
            if (this.friBy && faktor * this.klypFra >= this.zGrense[0]) return !!this.flukt;
            if (faktor < 0.85) {
                this.klyptUt = true;
                this.gaaUt(1.7);
            }
            return true;
        }
        if (faktor <= 1.05 || z < 2.1) return false;
        const by = this.byUnder(midt);
        if (by) this.gaaInn(by);
        return !!by;
    }

    protected override tilpass(rolig = false) {
        super.tilpass(rolig);
        if (!this.innMaal || this.zoomNaa !== 1) return;
        // Vinduet er endret mens eleven er i byen: bli der
        this.tilByen();
        this.land();
    }
    /** Hele hansaen blir for liten på en telefon. Da vises en del av kartet, og eleven kan flytte seg. */
    protected override naerbilde() {
        if (!erSmal()) return null;
        return { s: erStaaende() ? 0.65 : 0.55, ved: this.spill.kart.by(this.by ?? 'lubeck') };
    }
    protected override get dekket() {
        return !this.tur && this.flekk === 1 && this.zoomNaa > BYZOOM * 0.94;
    }

    // --- Trykk ------------------------------------------------------------------------

    protected naermest(p: Punkt, maks: number): string | null {
        let best: string | null = null;
        for (const { id } of this.spill.byer) {
            const b = this.spill.kart.by(id);
            // På et stort utsnitt er byene mindre på kartet, og treffområdet følger med
            const d = Math.hypot(b.x - p.x, b.y - 6 - p.y) / Math.max(0.6, this.krymp);
            if (d < maks) [best, maks] = [b.id, d];
        }
        return best;
    }

    /** Punkter langs veiene, til å se om eleven peker på en av dem. */
    protected langs = new WeakMap<Vei, Punkt[]>();
    protected langsVei(v: Vei) {
        let langs = this.langs.get(v);
        if (!langs) {
            langs = [];
            for (let d = 0; d < v.lengde; d += 8) langs.push(this.skipPunkt(v, d, 0));
            this.langs.set(v, langs);
        }
        return langs;
    }
    protected hoverRute: number | null = null;
    protected ruteVed(p: Punkt): Rute | null {
        let maks = 22 * this.perPiksel;
        let best: Rute | null = null;
        for (const r of this.spill.s.ruter) {
            const v = this.spill.vei(r.slag, r.a, r.b);
            for (const q of this.langsVei(v)) {
                const l = Math.hypot(q.x - p.x, q.y - p.y);
                if (l < maks) [best, maks] = [r, l];
            }
        }
        return best;
    }

    /**
     * Det eleven peker på: en by eller en vei. Ligger to byer tett, er veien mellom dem bare til å treffe
     * om den vinner over byen når den er nærmest.
     */
    protected treff(p: Punkt): { by: string | null; rute: Rute | null } {
        const by = this.naermest(p, Math.max(TREFF, 30 * this.perPiksel));
        const rute = this.ruteVed(p);
        if (by && rute && this.naermest(p, 38)) return { by, rute: null };
        return rute ? { by: null, rute } : { by, rute: null };
    }

    protected tomtVed(p: Punkt): number | null {
        const q = this.tilBy(p);
        const n = this.spill.s.byer[this.by!].tomter.length;
        const i = this.plan(this.by!)
            .tomter.slice(0, n)
            .findIndex(([x, y]) => Math.abs(q.x - x) < 112 && Math.abs(q.y - y) < 84);
        return i < 0 ? null : i;
    }

    protected override harTak() {
        return !!this.drag || (!!this.innMaal && !this.friBy);
    }
    protected override avbrytTrykk() {
        this.klyptUt = false;
        this.drag = this.trykket = null;
        this.gaaAv();
    }
    protected override kantdrag() {
        return !this.innMaal && !!this.drag?.dratt;
    }

    protected override trykk(p: Punkt) {
        this.hudTid = 0;
        this.pekTid = this.ur + PEK_VENT;
        this.funn = null;
        if (this.innMaal) {
            if (!this.friBy) return this.byTrykk(p);
            // Kan eleven flytte seg i byen, gjelder trykket først når fingeren løftes
            this.trykket = { ...this.tilSkjerm(p), gjor: () => this.byTrykk(p) };
            return;
        }
        this.vei = null;
        this.ruteId = null;
        const gjor = this.kartVed(p);
        if (gjor) {
            this.trykket = { ...this.tilSkjerm(p), gjor };
            return;
        }
        this.gaaAv();
        const { by, rute: r } = this.treff(p);
        if (by) {
            this.drag = { fra: by, start: p, dratt: false };
            this.sprett.set(by, 1);
            return;
        }
        if (!r) return;
        this.ruteId = r.id;
        this.ruteP = p;
        this.loft(p);
        this.lyd.spill('velg', 0.8);
    }

    /** Et trykk inne i byen: noen i gata, et skip eller en tomt. */
    protected byTrykk(p: Punkt) {
        const gjor = this.gateVed(p);
        if (gjor) {
            this.tomt = null;
            return gjor();
        }
        this.boble = null;
        const t = this.tomtVed(p);
        this.tomt = t === this.tomt ? null : t;
        if (t !== null) this.lyd.spill('velg');
    }

    protected override dra(p: Punkt) {
        if (this.innMaal) {
            const gate = !this.ledPeker && !!this.gateVed(p);
            this.hoverTomt = this.ledPeker || gate ? null : this.tomtVed(p);
            this.lerret.style.cursor = gate || this.hoverTomt !== null ? 'pointer' : 'default';
            return;
        }
        const d = this.drag;
        if (d && Math.hypot(p.x - d.start.x, p.y - d.start.y) > 14 * this.perPiksel) d.dratt = true;
        this.hoverFunn = this.hoverFarkost = this.hoverRute = null;
        if (!d && this.kartVed(p, true)) {
            this.hoverBy = null;
            this.lerret.style.cursor = 'pointer';
            return;
        }
        const t = this.treff(p);
        this.hoverBy = d ? this.naermest(p, TREFF * 1.35) : t.by;
        this.hoverRute = d ? null : (t.rute?.id ?? null);
        this.lerret.style.cursor = this.hoverBy || t.rute ? 'pointer' : 'default';
    }

    protected override forlot() {
        this.hoverBy = this.hoverTomt = this.hoverFunn = this.hoverFarkost = null;
        this.hoverRute = null;
    }

    protected override slipp(p: Punkt) {
        const d = this.drag;
        this.drag = null;
        this.hudTid = 0;
        const t = this.trykket;
        this.trykket = null;
        if (t) {
            // Bare et trykk. Er kartet flyttet i mellomtida, var det det eleven ville
            const q = this.tilSkjerm(p);
            if (Math.hypot(q.x - t.x, q.y - t.y) < 10) t.gjor();
            else this.gaaAv();
            return;
        }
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
            const [a, b] = [g.kart.by(d.fra), g.kart.by(til)];
            this.loft({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
            this.lyd.spill('papir', 0.8);
            return;
        }
        const finnes = g.finnRute('land', d.fra, til) ?? g.finnRute('sjo', d.fra, til);
        if (finnes) {
            this.ruteId = finnes.id;
            this.ruteP = p;
        } else if (!g.byer.some((b) => b.id === til)) return;
        else if (g.lukket(d.fra) || g.lukket(til))
            this.si('Kongen har stengt Skanør. Byen åpner når det blir fred.', 5);
        else this.ingenVei(d.fra, til);
    }

    protected ingenVei(_a: string, _b: string) {
        this.si('Lüneburg ligger inne i landet. Kjør varene til Lübeck, og seil derfra.', 5);
    }

    /** Hele kartet på en liten skjerm, og tilbake til der eleven var. */
    oversikt() {
        const ute = this.zoom < 0.95;
        if (!ute) this.sistSett = this.fraSkjerm(0.5, 0.5);
        if (ute) this.flyTil(1, this.sistSett ?? this.spill.kart.by('lubeck'));
        else this.visAlt();
        this.hudTid = 0;
    }

    /** Kortene ligger nederst på en telefon. Ligger det de gjelder der også, glir kartet opp. */
    protected loft(p: Punkt) {
        if (!erSmal() || !erStaaende()) return;
        const [w, h] = [this.lerret.width, this.lerret.height];
        const q = { x: p.x * this.skala + this.ox, y: p.y * this.skala + this.oy };
        if (q.y > h * 0.45)
            this.flyTil(this.zoom, p, {
                x: Math.max(w * 0.2, Math.min(w * 0.8, q.x)),
                y: h * 0.33,
            });
    }

    avbryt() {
        if (this.visBok) return this.bok(false);
        if (this.visVeier) return this.veiliste(false);
        if (this.brevAapent) {
            // Brevet blir liggende til eleven svarer
            return this.aapneBrev(false);
        }
        if (this.funn) this.funn = null;
        else if (this.tur) this.gaaAv();
        else if (this.tomt !== null || this.vei || this.ruteId !== null) {
            this.vei = null;
            this.tomt = this.ruteId = null;
        } else if (this.innMaal) this.gaaUt();
        else this.visAlt();
        this.hudTid = 0;
    }

    // --- Se seg om ---------------------------------------------------------------------
    // Alt som ikke må til for å vinne: steder å finne, folk å snakke med, og skip å bli med.

    /** Et brev, et skip eller et sted på kartet der eleven peker. */
    protected kartVed(p: Punkt, peker = false): (() => void) | null {
        if (this.flekk > 0.3) return null;
        const px = this.perPiksel;
        const b = this.brevSted;
        if (b && Math.hypot(b.x - p.x, b.y - p.y) < Math.max(b.r, 18 * px))
            return () => this.aapneBrev();
        const by = this.naermest(p, 40);
        if (by) return null;
        let naer = Math.max(12 * px, 22 * this.farkostst);
        let skip: number | null = null;
        for (const r of this.spill.s.ruter)
            for (const f of this.synlige(r)) {
                if (f.kai > 0) continue;
                const q = this.skipPunkt(this.spill.vei(r.slag, f.fra, f.til), f.d, 0);
                const l = Math.hypot(q.x - p.x, q.y - 6 - p.y);
                if (l < naer) [skip, naer] = [f.id, l];
            }
        if (skip !== null) {
            if (peker) this.hoverFarkost = skip;
            return () => this.bliMed(skip);
        }
        const maks = Math.max(19 * px, 30 * this.funnst);
        const s = this.steder.find((x) => Math.hypot(x.x - p.x, x.y - p.y) < maks);
        if (!s) return null;
        if (peker) this.hoverFunn = s.id;
        return () => this.finn(s.id);
    }
    /** Folk, skip ved kaia eller kjennemerket i byen der eleven peker. */
    protected gateVed(p: Punkt): (() => void) | null {
        if (this.flekk < 0.9) return null;
        const id = this.by!;
        const q = this.tilBy(p);
        const plan = this.plan(id);
        const torg = this.torgsted(id);
        if (torg && Math.hypot(q.x - torg.x, q.y - torg.y + 26) < 48) {
            if (this.spill.s.folk.brev?.hvem === torg.hvem) return () => this.aapneBrev();
            return () => this.siBy(torg.hvem, { x: torg.x, y: torg.y - 50 });
        }
        const [i, naer] = this.gatefolk.reduce(
            ([a, l], v, n) => {
                const d = Math.hypot(v.x - q.x, v.y - 10 - q.y);
                return d < l ? [n, d] : [a, l];
            },
            [-1, 24]
        );
        // Midt på en tomt er det tomta som gjelder
        const midt = plan.tomter.some(([x, y]) => Math.abs(q.x - x) < 84 && Math.abs(q.y - y) < 52);
        if (i >= 0 && naer < 24 && !midt)
            return () =>
                this.siBy(i, () => ({ x: this.gatefolk[i].x, y: this.gatefolk[i].y - 26 }));
        const skip = this.paaKai.find((v) => Math.hypot(v.x - q.x, v.y - 14 - q.y) < 56);
        if (skip) return () => this.bliMed(skip.id);
        const [mx, my] = plan.merke;
        if (Math.abs(q.x - mx) < 88 && q.y > my - 92 && q.y < my + 38)
            return () => this.siNoe(BYSNAKK[id].merke, () => ({ x: mx, y: my - 74 }));
        return null;
    }
    protected siBy(hvem: number | string, ved: Punkt | (() => Punkt)) {
        const tekst = gatesnakk(this.spill, this.by!, this.prat++);
        this.siNoe(
            tekst,
            typeof ved === 'function' ? ved : () => ved,
            typeof hvem === 'number' ? hvem : undefined
        );
    }
    protected siNoe(tekst: string, ved: () => Punkt, i?: number) {
        this.boble = { tekst, fra: this.ur, til: this.ur + lesetid(tekst), ved, i };
        this.lyd.spill('velg', 0.7);
    }
    protected get funnst() {
        return this.krymp * (this.tett ? 0.68 : 0.82);
    }

    protected finn(id: string) {
        const ny = this.spill.finn(id);
        this.gaaAv();
        this.funn = { id, ny };
        this.hudTid = 0;
        const s = this.steder.find((x) => x.id === id)!;
        this.loft(s);
        if (!ny) return this.lyd.spill('papir', 0.8);
        this.funnTid.set(id, this.ur);
        this.fx.nyBy(s);
        this.fx.mynter(s, 6);
        this.lyd.spill('fan_venn', 0.9);
        this.lyd.spill('pung', 0.5);
        this.lagre(this.spill.s);
    }
    lukkFunn() {
        this.funn = null;
        this.hudTid = 0;
    }
    /** Fra boka og rett til stedet på kartet. */
    visFunn(id: string) {
        const s = this.steder.find((x) => x.id === id);
        this.bok(false);
        if (!s) return;
        if (this.innMaal) this.gaaUt();
        this.gaaAv();
        this.flyTil(1.6, s, { x: this.lerret.width * 0.42, y: this.lerret.height * 0.52 });
        this.funn = { id, ny: false };
    }
    /** Er stedet på kartet eleven ser nå? */
    paaDetteKartet(id: string) {
        return this.steder.some((x) => x.id === id);
    }

    protected finnFarkost(id: number): { r: Rute; f: Farkost } | null {
        for (const r of this.spill.s.ruter)
            for (const f of r.farkoster) if (f.id === id) return { r, f };
        return null;
    }
    protected farkoststed(id: number): Punkt | null {
        const v = this.finnFarkost(id);
        if (!v) return null;
        const { r, f } = v;
        // Ved kai ligger skipet i byen det kom til
        if (f.kai > 0) return this.spill.kart.by(f.fra);
        return this.skipPunkt(this.spill.vei(r.slag, f.fra, f.til), f.d, 0);
    }
    /** Kameraet følger skipet eller vogna, fra by til by, til eleven går av. */
    bliMed(id: number) {
        const v = this.finnFarkost(id);
        if (!v) return;
        if (this.innMaal) {
            this.innMaal = 0;
            this.tomt = this.hoverTomt = null;
        }
        this.boble = this.funn = this.banner = null;
        this.tur = { id, iLand: false, prat: 0, neste: this.ur + 1.4 };
        this.folgMed(() => this.farkoststed(id), erSmal() ? 1.35 : 2);
        this.lyd.spill(v.r.slag === 'sjo' ? 'skip' : 'vogn', 0.8);
        this.hudTid = 0;
    }
    gaaAv() {
        if (!this.tur) return;
        this.tur = this.boble = null;
        this.slippFolge();
        this.hudTid = 0;
    }
    iLand() {
        if (!this.tur) return;
        this.tur.iLand = !this.tur.iLand;
        this.lyd.spill('velg');
        this.hudTid = 0;
    }
    /** Fra skipet til kortet for veien det går på. */
    turensVei() {
        const v = this.tur && this.finnFarkost(this.tur.id);
        const p = this.tur && this.farkoststed(this.tur.id);
        if (!v || !p) return;
        this.gaaAv();
        this.ruteId = v.r.id;
        this.ruteP = p;
        this.loft(p);
        this.hudTid = 0;
    }
    /** Mannskapet prater, og eleven går i land når de er framme. */
    protected underveis() {
        const t = this.tur;
        if (!t) return;
        const v = this.finnFarkost(t.id);
        if (!v) return this.gaaAv();
        if (v.f.kai > 0) {
            if (t.iLand) this.gaaInn(v.f.fra);
            return;
        }
        if (this.ur < t.neste || this.pause) return;
        const tekst = mannskap(this.spill, v.r, v.f, t.prat++);
        const varer = lesetid(tekst);
        t.neste = this.ur + varer + 5;
        this.boble = {
            tekst,
            fra: this.ur,
            til: this.ur + varer,
            ved: () => {
                const p = this.farkoststed(t.id) ?? { x: 0, y: 0 };
                return { x: p.x, y: p.y - 30 * this.farkostst };
            },
        };
    }
    protected turHud(): SildHud['tur'] {
        const v = this.tur && this.finnFarkost(this.tur.id);
        if (!v) return null;
        const { r, f } = v;
        const { kart } = this.spill;
        return {
            slag: r.slag,
            navn: farkostnavn(r, f),
            fra: kart.by(f.fra).navn,
            til: kart.by(f.til).navn,
            last: SILDVARER.filter((x) => f.last[x]).map((vare) => ({
                vare,
                antall: f.last[vare]!,
            })),
            inne: f.kai > 0,
            frosset: f.kai > 0 && this.spill.frosset(r),
            iLand: this.tur!.iLand,
        };
    }

    /** Stedene på kartet. De som ikke er funnet, er tegnet i blyant, og glimter en gang iblant. */
    protected tegnSteder() {
        const { c } = this;
        const kjente = this.spill.s.funn;
        const st = this.funnst;
        for (const s of this.steder) {
            const kjent = kjente.includes(s.id);
            const hover = this.hoverFunn === s.id;
            const alder = this.rolig ? 9 : (this.ur - (this.funnTid.get(s.id) ?? -9)) / 0.6;
            const sprett = alder < 1 ? 1 + Math.sin(alder * Math.PI) * 0.35 : 1;
            const k = st * sprett * (hover ? 1.12 : 1);
            c.save();
            c.translate(s.x, s.y);
            if (!MALT.includes(s.id)) {
                c.save();
                c.scale(k, k);
                if (!kjent && !hover) c.globalAlpha = 0.9;
                tegnFunn(c, s.id, kjent, this.skala * st);
                c.restore();
            }
            c.restore();
        }
    }
    /** Et lite glimt ved det som ikke er funnet, ett sted om gangen. */
    protected glimt() {
        if (this.rolig) return;
        const { c } = this;
        const st = this.funnst;
        for (const [n, s] of this.steder.entries()) {
            const f = ((this.ur + n * 2.3) % (this.steder.length * 2.3)) / 1.3;
            if (f >= 1 || this.spill.s.funn.includes(s.id)) continue;
            c.save();
            c.translate(s.x, s.y);
            {
                const r = Math.sin(f * Math.PI) * 13 * st;
                c.translate(16 * st, -20 * st);
                c.rotate(f * 0.9);
                c.beginPath();
                for (let i = 0; i < 8; i++) {
                    const a = (i * Math.PI) / 4;
                    const q = i % 2 ? r * 0.26 : r;
                    c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
                }
                c.closePath();
                c.strokeStyle = 'rgba(90,50,10,.75)';
                c.lineWidth = 2.4 * st;
                c.stroke();
                c.fillStyle = '#fff3b0';
                c.fill();
            }
            c.restore();
        }
    }
    /** Boblen med det noen sier. */
    protected tegnBoblen() {
        const b = this.boble;
        if (!b) return;
        if (this.ur > b.til) {
            this.boble = null;
            return;
        }
        const p = b.ved();
        const iBy = !!this.innMaal;
        if (iBy && !this.dekket) return;
        const q = iBy ? this.byTilSkjerm(p.x, p.y) : this.tilSkjerm(p);
        const u = this.rolig ? 1 : Math.min(1, (this.ur - b.fra) / 0.18, (b.til - this.ur) / 0.12);
        const smal = erSmal();
        const { w } = this.skjerm;
        const topp = smal && erStaaende() && w < 640 ? 146 : 74;
        const venstre = !iBy || (smal && erStaaende()) ? 8 : smal ? 240 : 262;
        tegnBoble(this.c, b.tekst, q.x, q.y, 0.7 + 0.3 * u, [venstre, topp, w - 8], this.dpr);
    }

    protected nei() {
        this.lyd.spill('nei', 0.9);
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
    veksle(v: SildVare, id = this.ruteId) {
        if (id === null) return;
        this.spill.veksle(id, v);
        this.lyd.spill('velg', 0.8);
        this.hudTid = 0;
    }
    voks() {
        if (!this.by) return;
        if (!this.spill.voks(this.by)) this.nei();
        this.hudTid = 0;
    }
    lukkRapport() {
        this.rapport = null;
        this.hudTid = 0;
    }
    // --- Folk som skriver ---------------------------------------------------------------

    aapneBrev(aapent = true) {
        this.brevAapent = aapent;
        this.spill.leser = aapent;
        this.lyd.spill(aapent ? 'papir' : 'lukk');
        this.hudTid = 0;
    }
    lukkSvar() {
        this.svar = null;
        this.hudTid = 0;
    }
    lov() {
        if (!this.spill.lov()) return this.nei();
        this.brevAapent = this.spill.leser = false;
        this.lyd.spill('fan_klar', 0.7);
        this.lagre(this.spill.s);
        this.hudTid = 0;
    }
    avslaa() {
        this.spill.avslaa();
        this.brevAapent = this.spill.leser = false;
        this.lyd.spill('lukk');
        this.hudTid = 0;
    }
    velg(nr: 0 | 1) {
        const hvem = this.spill.s.folk.brev?.hvem;
        if (!hvem || !this.spill.velg(nr)) return this.nei();
        const s = person(hvem).valg!.svar[nr];
        this.brevAapent = this.spill.leser = false;
        this.svar = { hvem, tekst: s.svar, lonn: 0, venn: !!s.venn };
        this.lyd.spill(s.venn ? 'fan_venn' : 'papir', 0.8);
        this.lagre(this.spill.s);
        this.hudTid = 0;
    }
    avbestill(hvem: string) {
        this.spill.avbestill(hvem);
        this.lyd.spill('lukk');
        this.hudTid = 0;
    }
    /** Spillet står stille mens eleven blar i venneboka. */
    bok(vis: boolean) {
        if (vis) this.stoFor = this.pause;
        this.visBok = vis;
        this.pause = vis || this.stoFor;
        this.lyd.spill('papir');
        this.hudTid = 0;
    }
    protected stoFor = false;
    /** Tabellen over alle veiene. Spillet står stille mens den er åpen. */
    veiliste(vis: boolean) {
        if (vis === this.visVeier) return;
        if (vis) {
            this.stoFor = this.pause;
            this.ruteId = null;
        }
        this.visVeier = vis;
        this.pause = vis || this.stoFor;
        this.lyd.spill('papir');
        this.hudTid = 0;
    }
    protected visVeier = false;
    /** Fra tabellen og til veien på kartet, med kortet oppe. */
    visVei(id: number) {
        const r = this.spill.s.ruter.find((x) => x.id === id);
        this.veiliste(false);
        if (!r) return;
        if (this.innMaal) this.gaaUt();
        this.gaaAv();
        const v = this.spill.vei(r.slag, r.a, r.b);
        const p = this.skipPunkt(v, v.lengde / 2, 0);
        this.flyTil(1.35, p, { x: this.lerret.width * 0.45, y: this.lerret.height * 0.45 });
        // Kortet kommer når kameraet er framme
        this.visVeiId = id;
    }
    protected visVeiId: number | null = null;

    riv() {
        if (!this.by || this.tomt === null) return;
        this.spill.riv(this.by, this.tomt);
        this.hudTid = 0;
    }
    farkost(n: 1 | -1, id = this.ruteId) {
        if (id === null) return;
        const ok = n > 0 ? this.spill.kjopFarkost(id) : this.spill.selgFarkost(id);
        if (ok) this.farkostlyd(n, id);
        else this.nei();
        this.hudTid = 0;
    }
    vakt(id = this.ruteId) {
        if (id === null || !this.spill.kjopVakt(id)) this.nei();
        this.hudTid = 0;
    }
    /** Et vaktskip til farvannet. Det går på veien som trenger det mest. */
    sendVakt(farvann: string) {
        const r = this.spill.vaktvei(farvann);
        const { kart } = this.spill;
        if (r && this.spill.kjopVakt(r.id))
            this.si(`Vaktskipet passer på veien ${kart.by(r.a).navn} - ${kart.by(r.b).navn}.`, 5);
        else this.nei();
        this.hudTid = 0;
    }
    spillVidere() {
        this.visFerdig = false;
        this.pause = false;
        this.hudTid = 0;
    }

    protected override nyttUtsnitt() {
        // Kameraet flytter seg hele tida når eleven er med på et skip
        if (this.tur) return;
        this.stier.clear();
        this.ruteId = null;
        this.hudTid = 0;
    }

    protected override get tempo() {
        return this.spill.del.tempo;
    }

    // --- Tiden og det som skjer ----------------------------------------------------------

    protected si(tekst: string, sek: number) {
        this.banner = { tekst, til: this.ur + sek };
    }

    protected steg(dt: number) {
        this.spill.steg(dt);
    }

    protected nyByTekst(by: string) {
        return NYBY[by] ?? `${this.spill.kart.by(by).navn} er kommet på kartet!`;
    }

    /** Det hver by har solgt for siden sist det ble vist på kartet. */
    protected salg = new Map<string, { sum: number; fra: number }>();
    protected visSalg() {
        const vent = this.tett ? 3.2 : 0;
        for (const [id, s] of this.salg) {
            if (this.innMaal) this.salg.delete(id);
            else if (this.ur >= s.fra + vent) {
                this.salg.delete(id);
                const b = this.spill.kart.by(id);
                const k = this.krymp;
                this.flyt(b.x + 52 * k, b.y + 16 * k, `+${s.sum}`, '#1d7a45');
                if (!this.tett) this.fx.mynter({ x: b.x, y: b.y + 10 }, 2);
            }
        }
    }

    protected hendelser() {
        const g = this.spill;
        for (const h of g.hendelser) {
            const b = h.by ? g.kart.by(h.by) : null;
            const her = !!h.by && h.by === this.by && this.innMaal === 1;
            const tomter = h.by ? this.plan(h.by)?.tomter : null;
            // Lyden kommer fra der det skjer, og er svakere når eleven er inne i en annen by
            const side = b && !her ? this.side(b) : 0;
            const stille = this.innMaal && !her ? 0.3 : 1;
            const plass = h.tall !== undefined && tomter ? tomter[h.tall] : null;
            switch (h.type) {
                case 'bygd':
                    this.banner = null;
                    this.byggTid.set(`${h.by}${h.tall}`, this.ur);
                    if (plass) this.fxBy.nyBy({ x: plass[0], y: plass[1] });
                    this.lyd.spill('bygg', stille, side);
                    break;
                case 'utvidet':
                    this.byggTid.set(`${h.by}${h.tall}ut`, this.ur);
                    if (plass) this.fxBy.nyBy({ x: plass[0], y: plass[1] });
                    this.lyd.spill('utvid', stille, side);
                    break;
                case 'revet':
                    this.lyd.spill('riv', stille, side);
                    break;
                case 'koblet':
                    this.stier.clear();
                    this.sprett.set(h.by!, 1);
                    this.fx.festet(b!, '#c98a2c');
                    this.lyd.spill('fan_koblet', 0.9);
                    this.lyd.spill(h.tekst === 'land' ? 'vogn' : 'skip', 0.9, side);
                    break;
                case 'laget':
                    if (her && plass) {
                        this.byggTid.set(`${h.by}${h.tall}ut`, this.ur);
                        if (this.baerere.length < 9 && !this.rolig)
                            this.baerere.push({
                                vare: h.vare as SildVare,
                                sti: this.baeresti(h.by!, h.tall!),
                                d: 0,
                            });
                        this.lyd.spill('laget', 0.3);
                    }
                    break;
                case 'solgt':
                    if (!this.tett || her) this.sprett.set(h.by!, 0.5);
                    if (her) {
                        const [x, y] = this.plan(h.by!).torg;
                        this.fxBy.mynter({ x, y }, 3);
                    } else if (!this.innMaal) {
                        // Med mange byer samles salget opp, så det ikke blinker overalt hele tida
                        const s = this.salg.get(h.by!) ?? { sum: 0, fra: this.ur };
                        s.sum += h.tall!;
                        this.salg.set(h.by!, s);
                    }
                    if (this.ur - this.sistMynt > 0.25) {
                        this.sistMynt = this.ur;
                        this.lyd.mynt((h.vare === 'saltsild' ? 0.5 : 0.28) * stille, side);
                    }
                    break;
                case 'losset':
                    if (!this.innMaal && !this.tett) this.sprett.set(h.by!, 0.35);
                    // Tønner mot brygga, men bare når eleven er nær nok til å se det
                    if (her || this.zoom > 1.6) this.lyd.spill('last', her ? 0.4 : 0.25, side);
                    break;
                case 'raatnet':
                    if (h.tall && !this.innMaal)
                        this.flyt(
                            b!.x + 50 * this.krymp,
                            b!.y + 20 * this.krymp,
                            `${h.tall} råtnet`,
                            '#a01414'
                        );
                    break;
                case 'ny-by':
                    if (g.s.tid - g.s.kapTid > 1) this.maleKo.push(h.by!);
                    if (h.by === 'lubeck') break;
                    if (g.s.tid - g.s.kapTid < 1) {
                        // Nytt kapittel: byene spretter fram én og én mens kameraet glir ut
                        this.nyBy.set(h.by!, this.ur + 1.3 + this.nyBy.size * 0.25);
                        break;
                    }
                    this.nyBy.set(h.by!, this.ur + (this.innMaal ? 1.6 : 0));
                    this.si(this.nyByTekst(h.by!), 9);
                    // Inne i en by får eleven se festen først, så glir kameraet ut til den nye byen
                    if (this.innMaal) this.utOm = this.ur + 1.5;
                    else {
                        this.fx.festet(b!, '#ffc928');
                        // Kommer byen utenfor det eleven ser, glir kameraet ut
                        if (this.zoom > 1 || this.zMin < 1) this.flyTil(1, b!);
                    }
                    break;
                case 'klar':
                    this.sprett.set(h.by!, 1);
                    this.si(`Folk i ${b!.navn} har fått det de trenger. Nå kan byen vokse!`, 6);
                    this.lyd.spill('fan_klar');
                    break;
                case 'vokst': {
                    this.fx.nyBy(b!);
                    const plan = this.plan(h.by!);
                    const ny = g.s.byer[h.by!].tomter.length - 1;
                    const tomt = g.s.byer[h.by!].tomter[ny] === null && h.tall! < 3;
                    if (her) {
                        for (const [x, y] of [plan.merke, plan.torg]) this.fxBy.nyBy({ x, y });
                        this.fxBy.festet({ x: plan.merke[0], y: plan.merke[1] }, '#ffc928');
                    }
                    this.si(this.voksTekst(h.by!, h.tall!, tomt), 7);
                    this.lyd.spill('fan_vekst');
                    this.lagre(g.s);
                    break;
                }
                case 'brev':
                    this.sprett.set(h.by!, 1);
                    this.lyd.spill('fan_brev');
                    if (!g.s.folk.venner.length && !g.s.folk.levert)
                        this.si('Du har fått brev! Trykk på ansiktet for å lese det.', 8);
                    break;
                case 'overlevert':
                    // Tonen stiger etter som bestillingen fylles
                    this.sistGitt = this.ur;
                    this.lyd.mynt(0.5 + 0.4 * h.tall!, side);
                    break;
                case 'levert':
                    this.svar = {
                        hvem: h.tekst!,
                        tekst: person(h.tekst!).takk,
                        lonn: h.tall!,
                        venn: false,
                    };
                    if (!this.innMaal) {
                        this.fx.festet(b!, '#ffc928');
                        this.fx.mynter({ x: b!.x, y: b!.y }, 14);
                    }
                    this.lyd.spill('fan_levert');
                    this.lyd.spill('pung', 0.7);
                    this.lagre(g.s);
                    break;
                case 'venn':
                    // Kommer rett etter leveringen, så det står på det samme kortet
                    if (this.svar?.hvem === h.tekst) this.svar = { ...this.svar!, venn: true };
                    this.lyd.spill('fan_venn', 0.8);
                    break;
                case 'kongen':
                    this.lyd.spill('fan_fare');
                    break;
                case 'silda-kommer':
                    this.si('Det er høst, og silda er kommet til Skanør!', 5);
                    this.lyd.spill('fan_host');
                    break;
                case 'silda-drar':
                    this.si('Silda er borte til neste høst. Fyll lagrene til da.', 5);
                    this.lyd.spill('fan_trist', 0.7);
                    break;
                case 'bragd':
                    this.si(`Ekstramål nådd: ${h.tekst}!`, 6);
                    this.lyd.spill('fan_bragd');
                    this.lagre(g.s);
                    break;
                case 'storm':
                    this.si('Høststormene er her. Skipene må seile saktere.', 5);
                    this.lyd.spill('gufs');
                    break;
                case 'spaadom':
                    this.si(g.del.spaadom, 9);
                    this.lyd.spill('papir');
                    break;
                case 'kornet':
                    this.si(`Kornet er modent. Nå høstes det rundt ${g.del.kornby}.`, 5);
                    this.lyd.spill('fan_host');
                    break;
                case 'sparer':
                    this.si('Høst: Nå sparer folk i Stockholm korn til vinteren.', 6);
                    break;
                case 'stenger':
                    this.si(
                        'Vinteren er her. Havet i øst fryser, så skipene der blir i havn til våren.',
                        6
                    );
                    this.lyd.spill('fan_frost');
                    this.lyd.spill('gufs', 0.6);
                    break;
                case 'aapner':
                    this.si('Våren er her, og skipene kan seile igjen!', 5);
                    this.lyd.spill('fan_vaar');
                    break;
                case 'rapport':
                    this.rapport = h.tekst!;
                    this.rapportTid = this.ur + 16;
                    break;
                case 'kogge': {
                    if (plass) this.fxBy.nyBy({ x: plass[0], y: plass[1] });
                    const n = g.s.kongen.kogger;
                    this.si(
                        n === 1
                            ? 'Den første koggen er ferdig! Den seiler til flåten utenfor Stralsund.'
                            : `Kogge nummer ${n} er med i flåten!`,
                        5
                    );
                    this.lyd.spill('skip');
                    this.lyd.spill('fan_koblet', 0.8);
                    break;
                }
                case 'tatt': {
                    const p = this.skipSted(h.skip!);
                    if (p && !this.innMaal) {
                        this.fx.skudd(this.kongeskip(0), p);
                        this.flyt(p.x, p.y - 34, `Kongen tok ${h.tall}`, '#a01414');
                        this.lyd.spill('pil', 0.8, this.side(p));
                    }
                    break;
                }
                case 'sjorovere':
                    this.si(
                        'Sjørøvere! De ligger på lur i Østersjøen. Send vaktskip fra lista til venstre.',
                        10
                    );
                    this.lyd.spill('fan_fare');
                    this.lagre(g.s);
                    break;
                case 'vakt':
                    this.fx.festet(b!, '#b3301e');
                    this.lyd.spill('skip', 0.9, side);
                    break;
                case 'ranet': {
                    const p = this.skipSted(h.skip!);
                    if (p && !this.innMaal) {
                        this.fx.skudd(this.roverskip(h.tekst!, 0), p);
                        this.flyt(p.x, p.y - 34, `Ranet for ${h.tall}`, '#a01414');
                        this.lyd.spill('pil', 0.8, this.side(p));
                    }
                    break;
                }
                case 'jaget': {
                    const r = g.s.ruter.find((x) => x.id === h.skip);
                    if (!r?.vakt || this.innMaal) break;
                    const p = this.vaktsted(r)!;
                    const q = this.roverskip(h.tekst!, 0);
                    this.fx.skudd(p, q);
                    this.fx.senk(q, q.x < p.x ? 1 : -1);
                    this.flyt(q.x, q.y - 30, `+${h.tall}`, '#1d7a45');
                    this.lyd.spill('pil', 0.7, this.side(p));
                    this.lyd.spill('plask', 0.8, this.side(q));
                    break;
                }
                case 'fritt': {
                    const w = this.spill.farvannene.find((x) => x.id === h.tekst)!;
                    if (g.roverne)
                        this.si(
                            `Havet ved ${w.navn} er fritt! Sjørøverne tør ikke komme dit mer.`,
                            7
                        );
                    this.fx.festet(w, '#ffc928');
                    this.lyd.spill('fan_klar');
                    break;
                }
                case 'frisjo':
                    this.si('Alle sjørøverne er jaget bort. Nå er hele Østersjøen fri!', 8);
                    this.lyd.spill('fan_oppdrag');
                    break;
                case 'sulten':
                    this.si('Flåten er tom for korn! Kongen får tilbake makt til den får mat.', 7);
                    this.lyd.spill('fan_trist');
                    break;
                case 'mett':
                    this.si('Flåten har fått mat igjen.', 4);
                    break;
                case 'sundet':
                    this.si('Kongens skip trekker seg tilbake. Øresund er fritt!', 7);
                    this.lyd.spill('fan_oppdrag');
                    break;
                case 'fred':
                    this.fx.festet(g.kart.by(KONGEN.by), '#ffc928');
                    this.lyd.spill('fan_kapittel');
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
                    this.lyd.spill('fan_oppdrag');
                    for (const x of g.byer) this.fx.festet(g.kart.by(x.id), '#ffc928');
                    if (this.by && this.innMaal) {
                        const [x, y] = this.plan(this.by).merke;
                        this.fxBy.festet({ x, y }, '#ffc928');
                    }
                    this.lagre(g.s);
                    break;
            }
        }
        g.hendelser.length = 0;
    }

    protected voksTekst(by: string, nivaa: number, tomt: boolean) {
        const { navn } = this.spill.kart.by(by);
        return nivaa > 2
            ? `${navn} er blitt en storby! Flere skal handle hos deg nå.`
            : `${navn} vokser! ${tomt ? 'Du har fått en ny tomt, og flere' : 'Flere'} folk handler i byen.`;
    }
    protected status(b: BySt, t: ByggSt): string {
        const v = BYGG[t.slag];
        if (t.slag === 'boder') return 'Folk i byen handler oftere.';
        if (t.slag === 'kontor') return 'Byen tar ikke toll av deg lenger.';
        if (t.slag === 'raadhus') return 'Folk i byen betaler en fjerdedel mer.';
        if (t.slag === 'katedral')
            return t.trinn > 2
                ? 'Katedralen er ferdig. Den synes langt ute på havet.'
                : `Trinn ${t.trinn} av 3. Betal mer for å bygge videre.`;
        if (t.slag === 'verft') {
            if (this.spill.roverne) return 'Lager vaktskip mot sjørøverne. Derfor er de billigere.';
            if (this.spill.s.kongen.fred) return 'Det er fred, og byene trenger ikke flere kogger.';
            if (t.del !== null) return 'Bygger en kogge.';
            if (t.mangler.length)
                return `Trenger 3 ved og 3 klede. Mangler ${t.mangler.map((x) => VARENAVN[x]).join(' og ')}.`;
            return 'Flåten er full.';
        }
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

    /** Én gang: eleven får vite at det er mer å finne på kartet. */
    protected tips() {
        const g = this.spill;
        if (this.tipset || g.s.funn.length) return;
        if (g.s.kap === 0 && g.s.oppdrag < 3) return;
        if (this.innMaal || this.flukt || this.banner || this.tur || this.bytter) return;
        if (this.ur < this.tittelTil + 3 || g.s.tid - g.s.kapTid < 20) return;
        this.tipset = true;
        this.si('Så du det glimtet på kartet? Trykk på tegningen, og se hva det er.', 9);
    }

    protected side(p: Punkt) {
        return ((p.x * this.skala + this.ox) / this.lerret.width) * 1.4 - 0.7;
    }
    protected farkostlyd(n: number, id: number) {
        const land = this.spill.s.ruter.find((r) => r.id === id)?.slag === 'land';
        this.lyd.spill(n < 0 ? 'pung' : land ? 'vogn' : 'skip', 0.8);
    }
    /** Musikken og lydene rundt eleven følger stedet, årstida og det som skjer i kapittelet. */
    protected lytt() {
        const g = this.spill;
        const by = this.flekk;
        const naer = Math.min(1, Math.max(0, (this.zoom - 1) / 2));
        const uro = this.pause ? 0.5 : 1;
        this.lyd.sted({
            hav: (1 - by * 0.75) * (g.storm ? 0.1 : 0.2) * uro,
            by: (by * 0.3 + (1 - by) * naer * 0.08) * (1 - this.vinter * 0.5) * uro,
            vind: this.vinter * 0.17 * uro,
            storm: g.storm ? (1 - by * 0.7) * 0.26 * uro : 0,
        });
        const [stykker, styrke] = this.stemning();
        const fest = stykker[0] === 'fest';
        this.lyd.musikk(stykker, styrke, !fest && (this.pause || this.brevAapent));
    }
    /** Hvilke stykker som passer nå, og hvor mye orkester de skal ha. */
    protected stemning(): [Stykke[], number] {
        const g = this.spill;
        const { ruter, kongen, byer } = g.s;
        if (this.visFerdig || this.ferdigOm) return [['fest'], 1];
        const by = this.innMaal && this.by ? byer[this.by] : null;
        if (by) {
            // En liten by har en lutt på torget. Orkesteret vokser med byen
            const bygd = by.tomter.filter(Boolean).length / by.tomter.length;
            const styrke = Math.min(1, by.nivaa * 0.22 + bygd * 0.35) * (1 - this.vinter * 0.4);
            return [this.vinter > 0.5 ? ['vinter'] : [by.nivaa > 2 ? 'storby' : 'byen'], styrke];
        }
        // Jo større handelen er, og jo mer av kartet eleven ser, jo flere spiller med
        const naer = Math.min(1, Math.max(0, this.zoom - 1));
        const rike = Math.min(1, ruter.length / 12);
        const styrke = Math.min(1, 0.1 + rike * 0.55 + (1 - naer) * 0.3);
        const id = g.del.id;
        if (id === 'konge' && !kongen.fred)
            return [['kongen'], Math.min(1, 0.35 + (kongen.makt / 100) * 0.65)];
        if (id === 'pels' && g.roverne) {
            const skip = Object.values(g.s.rovere.skip).reduce((a, n) => a + n, 0);
            return [['rovere'], Math.min(1, 0.3 + skip * 0.12)];
        }
        if (g.storm) return [['storm'], 0.35 + styrke * 0.5];
        if (this.vinter > 0.5) return [['vinter'], styrke * 0.8];
        if (id === 'pels') return [['ost', 'havet', 'reisen'], styrke];
        if (id === 'nord' || id === 'konge') return [['havet', 'reisen', 'hverdag'], styrke];
        return [['reisen', 'hverdag', 'havet'], styrke];
    }

    /** Sekunder siden kameraet stanset. */
    protected roligSiden = 0;
    protected etterBilde() {
        this.hendelser();
        this.visSalg();
        this.underveis();
        this.tips();
        if (this.bytter && this.dekket && this.zoomNaa === BYZOOM) this.nyttKapittel();
        if (this.utOm && this.ur > this.utOm) {
            this.utOm = 0;
            this.gaaUt();
        }
        const g = this.spill;
        this.roligSiden = this.iRo() && !this.drag ? this.roligSiden + this.dt : 0;
        // Bykartet males først når musa har hvilt på byen litt, ikke når den bare farer forbi
        const { hoverBy } = this;
        if (this.pektPaa.by !== hoverBy) this.pektPaa = { by: hoverBy, fra: this.ur };
        if (hoverBy && this.ur - this.pektPaa.fra > 0.25)
            if (!this.bykart.has(hoverBy) && !this.maleKo.includes(hoverBy))
                this.maleKo.push(hoverBy);
        if ((this.maleKo.length || this.maleSmaa.length) && this.roligSiden > 0.5) this.malNeste();
        // Kapittelet er løst: først fyrverkeriet, så sluttkortet
        if (g.ferdig !== this.varFerdig) {
            this.varFerdig = g.ferdig;
            if (g.ferdig) {
                this.ferdigOm = this.ur + (this.rolig ? 0.3 : 1.9);
                this.tittelTil = 0;
                this.gaaUt();
            }
        }
        if (this.ferdigOm && this.ur > this.ferdigOm) {
            this.ferdigOm = 0;
            this.visFerdig = this.pause = true;
        }
        if (this.visVeiId !== null && !this.flukt && !this.innMaal) {
            const r = g.s.ruter.find((x) => x.id === this.visVeiId);
            this.visVeiId = null;
            if (r) {
                const v = g.vei(r.slag, r.a, r.b);
                this.ruteId = r.id;
                this.ruteP = this.skipPunkt(v, v.lengde / 2, 0);
            }
        }
        this.lytt();
        if (!this.pause && this.ur > this.lagreTid) {
            this.lagreTid = this.ur + 5;
            this.lagre(g.s);
        }
        if (this.ur > this.rapportTid) this.rapport = null;
        if (this.ur < this.hudTid) return;
        // Panelene er det dyreste nettleseren gjør. Kort som følger kartet, må likevel henge med
        const ro = this.iRo();
        const flytter = !ro && (this.tomt ?? this.ruteId ?? this.vei ?? this.funn) !== null;
        // Ellers venter de til kameraet står stille igjen, men aldri lenge
        if (!ro && !flytter && this.hudTid && this.ur - this.hudTid < 0.8) return;
        this.hudTid = this.ur + (flytter ? 0.08 : this.lett ? 0.4 : 0.25);
        const o = g.del.oppdrag[g.s.oppdrag];
        const b = this.innMaal && this.by ? g.s.byer[this.by] : null;
        const r = this.ruteId === null ? null : g.s.ruter.find((x) => x.id === this.ruteId);
        const t = b && this.tomt !== null ? b.tomter[this.tomt] : null;
        this.paaHud({
            zoom: this.innMaal ? 1 : this.zoom,
            oversikt: this.zoom < 0.95,
            kapittel: g.del.nr,
            bytter: this.bytter,
            tittel: this.ur < this.tittelTil ? g.del.tittel : null,
            stjerner: g.s.stjerner,
            aar: g.aar,
            aarstall: this.startaar + g.aar,
            dag: g.dag,
            neste: { tekst: g.neste.tekst, sek: Math.ceil(g.neste.sek / g.del.tempo) },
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
                venn: g.s.folk.venner.find((v) => person(v).by === b.id) ?? null,
                lager: SILDVARER.map((vare) => ({
                    vare,
                    antall: b.lager[vare],
                    kjoper: this.kjopspris(b.id, vare),
                    brukes: g.bruker(b.id, vare),
                    ...this.handel(b.id, vare),
                })).filter((x) => x.antall > 0 || (x.brukes && g.kanLages(x.vare))),
                sparer: g.sparer(b.id),
                behov: g.behovNaa(b.id),
                senere: g.behovNaa(b.id).length < g.behov(b.id).length,
                nivaa: b.nivaa,
                klar: g.klar(b.id),
                vokspris: g.vokspris(b.id),
                toll: Math.round(g.toll(b.id) * 100),
                tilKontor: g.tilKontor(b.id),
            },
            tomt:
                b && this.tomt !== null
                    ? {
                          nr: this.tomt,
                          ...this.byTilSkjerm(...this.plan(b.id).tomter[this.tomt]),
                          bygg: t && {
                              slag: t.slag,
                              status: this.status(b, t),
                              trinn: t.trinn,
                              utvid: g.utvidpris(t),
                              riv: g.rivpris(t),
                              flid: BYGG[t.slag].ut ? Math.round((t.flid ?? 0) * 100) : null,
                          },
                          valg: this.byggvalg(b, this.tomt),
                          ...this.stedet(b, this.tomt),
                      }
                    : null,
            vei: this.vei && {
                ...this.vei,
                valg: this.vei.valg.map((x) => ({
                    ...x,
                    tid: Math.round(g.turtid(x.slag, x.lengde)),
                    last: g.lasterom(x.slag),
                })),
                ...this.tilSkjerm(g.kart.by(this.vei.b)),
                fra: this.tilSkjerm(g.kart.by(this.vei.a)),
            },
            rute: r
                ? {
                      id: r.id,
                      ...this.tilSkjerm(this.ruteP),
                      slag: r.slag,
                      navn: [g.kart.by(r.a).navn, g.kart.by(r.b).navn],
                      antall: r.farkoster.length,
                      pris: g.farkostpris(r),
                      varer: this.varer(r),
                      fylt: r.fylt === undefined ? null : Math.round(r.fylt * 100),
                      vakt: !!r.vakt && g.roverne,
                      vaktpris: g.vaktpris(),
                      farlig: g
                          .farlig(r)
                          .map((id) => this.spill.farvannene.find((x) => x.id === id)!.navn),
                  }
                : null,
            kongen: this.kongeHud(),
            rovere: this.roverHud(),
            veier: this.visVeier ? this.veirader() : null,
            antallVeier: g.s.ruter.length,
            bragder: g.bragderNaa.map((x) => ({
                tittel: x.tittel,
                tekst: x.tekst,
                klar: g.s.bragder.includes(x.id),
            })),
            folk: {
                brev: g.s.folk.brev && {
                    ...g.s.folk.brev,
                    aapent: this.brevAapent,
                    tekst: brevtekst(g, g.s.folk.brev),
                },
                svar: this.svar,
                best: g.s.folk.best.map((x) => ({
                    hvem: x.hvem,
                    vare: x.vare,
                    maal: x.maal,
                    naa: x.naa,
                    sek: Math.max(0, Math.ceil((x.frist - g.s.tid) / g.del.tempo)),
                })),
                venner: g.s.folk.venner,
                bok: this.visBok,
            },
            funn: this.funn && {
                ...this.funn,
                ...this.tilSkjerm(this.steder.find((x) => x.id === this.funn!.id)!),
            },
            funnet: g.s.funn,
            funnHer: [
                this.steder.filter((x) => g.s.funn.includes(x.id)).length,
                this.steder.length,
            ],
            tur: this.turHud(),
            verden: this.verdenHud(),
            sagt: this.boble?.tekst ?? '',
            bynavn: Object.fromEntries(g.byer.map((x) => [x.id, g.kart.by(x.id).navn])),
            rapport: this.rapport,
            melding: this.pause
                ? 'Pause. Du kan fortsatt bygge og handle.'
                : this.banner && this.banner.til > this.ur
                  ? this.banner.tekst
                  : this.tur
                    ? ''
                    : this.raad.tekst,
            ferdig: this.visFerdig
                ? {
                      aar: g.kapAar,
                      stjerner: g.s.stjerner[g.s.kap] ?? 1,
                      solgt: SILDVARER.reduce((n, v) => n + g.s.solgt[v], 0),
                      siste: g.sisteDel,
                  }
                : null,
        });
    }

    /** Det som kan bygges på en tomt, og det som er spesielt med stedet. */
    protected byggvalg(b: BySt, plass: number): NonNullable<SildHud['tomt']>['valg'] {
        const g = this.spill;
        return g.kanBygge(b.id, plass).map((slag) => ({ slag, pris: g.byggpris(slag) }));
    }
    protected stedet(_b: BySt, _plass: number): Partial<NonNullable<SildHud['tomt']>> {
        return {};
    }
    /** Året spillet begynner. */
    protected get startaar() {
        return STARTAAR;
    }
    protected verdenHud(): VerdenHud | undefined {
        return undefined;
    }
    /** Mer om salget av en vare i en by. */
    protected handel(_by: string, _v: SildVare): { pil?: number; sperret?: boolean } {
        return {};
    }

    protected kongeHud(): SildHud['kongen'] {
        const g = this.spill;
        if (g.del.id !== 'konge') return null;
        const k = g.s.kongen;
        const press = k.sulten ? 0 : k.kogger * TALL.konge.press;
        const vekst = TALL.konge.vekst[g.uvanlig(g.aar) ? 1 : 0];
        return {
            makt: Math.ceil(k.makt),
            grense: TALL.konge.sundet,
            kogger: k.kogger,
            maks: TALL.konge.kogger,
            korn: g.s.byer[KONGEN.havn].lager.korn,
            retning: press > vekst ? -1 : k.makt < 100 ? 1 : 0,
            sulten: k.sulten,
            fred: k.fred,
        };
    }

    protected roverHud(): SildHud['rovere'] {
        const g = this.spill;
        if (!g.roverne) return null;
        const v = g.s.rovere;
        return {
            farvann: g.farvannene.map((w) => {
                const r = g.vaktvei(w.id);
                return {
                    id: w.id,
                    navn: w.navn,
                    skip: v.skip[w.id],
                    vei: r && [r.a, r.b].map((b) => g.kart.by(b).navn).join(' - '),
                };
            }),
            vaktpris: g.vaktpris(),
            maks: TALL.rovere.skip,
            vakter: g.s.ruter.filter((r) => r.vakt).length,
            betalt: Math.max(0, Math.ceil((v.fredTil - g.s.tid) / g.del.tempo)),
        };
    }

    protected varer(r: Rute) {
        // Bare varene som finnes i spillet nå, ellers blir raden lang
        return SILDVARER.filter(
            (v) => this.spill.s.laget[v] > 0 && (v !== 'sild' || r.stopp.includes(v))
        ).map((vare) => ({ vare, av: r.stopp.includes(vare) }));
    }
    protected veirader(): Veirad[] {
        const g = this.spill;
        return g.s.ruter.map((r) => ({
            id: r.id,
            slag: r.slag,
            navn: [g.kart.by(r.a).navn, g.kart.by(r.b).navn],
            antall: r.farkoster.length,
            pris: g.farkostpris(r),
            fylt: r.fylt === undefined ? null : Math.round(r.fylt * 100),
            last: SILDVARER.map((vare) => ({
                vare,
                antall: r.farkoster.reduce((n, f) => n + (f.last[vare] ?? 0), 0),
            })).filter((x) => x.antall),
            varer: this.varer(r),
            tid: g.turtid(r.slag, g.vei(r.slag, r.a, r.b).lengde),
            vakt: !!r.vakt && g.roverne,
            farlig: g.farlig(r).map((id) => this.spill.farvannene.find((x) => x.id === id)!.navn),
            frosset: g.frosset(r),
        }));
    }

    protected kjopspris(by: string, v: SildVare) {
        const g = this.spill;
        const m = g.bydata(by).marked.find((x) => x.vare === v && x.kap <= g.s.kap);
        return m ? g.pris(by, g.markedspris(by, m)) : null;
    }

    protected soner(): SildHud['soner'] {
        const v = this.spill.vinteren;
        const storm = this.spill.del.storm;
        if (storm) {
            const [fra, til] = BYGG.korngard.sesong!;
            return [
                { fra, til, farge: '#e0a41f' },
                { fra: storm[0], til: storm[1], farge: '#4d6b80' },
                { fra: 0, til: v![1], farge: '#8fb9cc' },
                { fra: v![0], til: 1, farge: '#8fb9cc' },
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

    /** Skal det ligge snø nå? */
    private get kaldt() {
        const g = this.spill;
        return g.s.startet && (g.del.is ? g.stengt : g.dag > 0.95 || g.dag < 0.14);
    }
    protected tegn() {
        const { dt } = this;
        const z = this.zoomNaa;
        const maal = this.by ? glatt(Math.log(z / 2) / Math.log(2.1)) : 0;
        const steg = this.rolig ? 1 : dt * 5;
        this.flekk += Math.max(-steg, Math.min(steg, maal - this.flekk));
        if (!this.innMaal && !this.flekk) this.by = null;
        // Snøen kommer og går sakte
        const g = this.spill;
        this.vinter +=
            ((this.kaldt ? 1 : 0) - this.vinter) * (this.rolig ? 1 : 1 - 0.982 ** (dt * 60));
        if (this.dekket) {
            this.tegnBykart(dt);
            this.merke(g.s.byer[this.by!]);
            this.tegnTomter(dt);
        } else this.tegnKart(dt);
        this.kanter();
        this.vaer();
        this.tegnBoblen();
    }

    /** Kantene av skjermen blir litt mørkere inne i byen. */
    protected kanter() {
        const a = glatt((this.zoomNaa - 5.5) / (BYZOOM - 5.5)) * this.flekk;
        if (!a) return;
        const { width: w, height: h } = this.lerret;
        if (this.skygge?.width !== w || this.skygge.height !== h) {
            // Like stor som skjermen, for da er den billig å legge over
            const l = (this.skygge = document.createElement('canvas'));
            [l.width, l.height] = [w, h];
            const k = l.getContext('2d')!;
            k.scale(w / 128, h / 72);
            const g = k.createRadialGradient(64, 36, 34, 64, 36, 80);
            g.addColorStop(0, 'rgba(60,30,6,0)');
            g.addColorStop(1, 'rgba(50,24,4,.5)');
            k.fillStyle = g;
            k.fillRect(0, 0, 128, 72);
        }
        const c = this.c;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = a;
        c.drawImage(this.skygge, 0, 0);
        c.restore();
    }

    /** Snø om vinteren og løv om høsten, helt foran. */
    protected vaer() {
        const g = this.spill;
        const loev = !g.s.startet ? 0 : Math.max(0, 1 - Math.abs(g.dag - 0.75) / 0.12);
        const snoe = this.vinter;
        if (g.storm && g.s.startet && !this.rolig) this.regn();
        if (this.rolig || Math.max(loev, snoe) < 0.05) return;
        const c = this.c;
        const { width: w, height: h } = this.lerret;
        if (loev > 0.05) {
            // Lavt og varmt høstlys
            c.save();
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.fillStyle = `rgba(206,112,24,${0.085 * loev})`;
            c.fillRect(0, 0, w, h);
            c.restore();
        }
        const d = this.dpr;
        const antall = Math.round((snoe > 0.05 ? 70 * snoe : 16 * loev) * (this.lett ? 0.4 : 1));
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
    protected regn() {
        const c = this.c;
        const d = this.dpr;
        const { width: w, height: h } = this.lerret;
        const [a, b] = this.spill.del.storm ?? [0.55, 0.95];
        const midt = 1 - Math.abs((this.spill.dag - (a + b) / 2) / ((b - a) / 2));
        const styrke = Math.min(1, midt * 4);
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = `rgba(24,40,58,${0.17 * styrke})`;
        c.fillRect(0, 0, w, h);
        c.beginPath();
        for (let i = 0; i < (this.lett ? 40 : 90); i++) {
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

    /** Farkosten med dette nummeret, der den er nå. */
    protected skipSted(id: number): Punkt | null {
        for (const r of this.spill.s.ruter)
            for (const f of r.farkoster)
                if (f.id === id)
                    // Ved kai er `til` den samme byen til farkosten har fått last
                    return f.fra === f.til
                        ? this.spill.kart.by(f.fra)
                        : this.skipPunkt(this.spill.vei(r.slag, f.fra, f.til), f.d, 0);
        return null;
    }
    /** Kongens skip går fram og tilbake i Øresund, utenfor borgen i Skanør. */
    protected kongeskip(i: number): Punkt {
        const s = this.spill.kart.by('skanor');
        const v = (this.rolig ? 1 : this.ur * 0.22) + i * 2.1;
        return { x: s.x - 80 + Math.cos(v) * 17 - i * 6, y: s.y - 6 + Math.sin(v) * 52 };
    }
    /** Kongens skip i sundet og flåten til byene. Begge syns så lenge striden varer. */
    protected strid(krymp: number) {
        const { c, spill: g } = this;
        const k = g.s.kongen;
        if (!g.krigen) return;
        const ett = (p: Punkt, slag: 'konge' | 'vakt', snu: number, i: number) => {
            c.save();
            c.translate(p.x, p.y);
            const st = krymp;
            c.rotate(this.rolig ? 0 : Math.sin(this.ur * 1.7 + i) * 0.05);
            c.scale(snu * st, st);
            tegnSkip(c, '#b3301e', slag, this.skala * st);
            c.restore();
        };
        // Jo mindre makt, jo færre skip har kongen
        const antall = Math.ceil(k.makt / 34);
        for (let i = 0; i < antall; i++) {
            const p = this.kongeskip(i);
            const v = (this.rolig ? 1 : this.ur * 0.22) + i * 2.1;
            ett(p, 'konge', Math.sin(v) > 0 ? -1 : 1, i);
        }
        // Flåten ligger samlet på havet mellom Stralsund og Skanør
        const h = g.kart.by(KONGEN.havn);
        const s = g.kart.by(KONGEN.by);
        const midt = { x: h.x + 105, y: h.y + (s.y - h.y) * 0.4 };
        const plasser = this.plasserPaaSjoen('flåte', midt, TALL.konge.kogger, 27, 62);
        const flaate = plasser.slice(0, k.kogger).sort((a, b) => a.y - b.y);
        flaate.forEach((p, i) => ett(p, 'vakt', -1, i + 5));
        if (flaate.length && k.sulten) {
            c.save();
            c.translate(flaate[0].x, flaate[0].y - 34 * krymp);
            c.scale(0.75, 0.75);
            tegnLapp(c, 34, false, true, this.skala);
            tegnSildvare(c, 'korn', 11);
            c.restore();
        }
    }

    /** Sjørøverne kretser sakte rundt i farvannet sitt. */
    protected roverskip(id: string, i: number): Punkt {
        const w = this.spill.farvannene.find((x) => x.id === id)!;
        const v = (this.rolig ? 1 : this.ur * 0.16) + i * 2.2 + w.x;
        return { x: w.x + Math.cos(v) * 34, y: w.y + Math.sin(v) * 15 };
    }
    /** Vaktskipet på veien, eller null når det ligger i havn til isen går. */
    protected vaktsted(r: Rute): (Punkt & { vinkel: number }) | null {
        const w = r.vakt;
        if (!w || (this.spill.frosset(r) && !w.d)) return null;
        return this.skipPunkt(this.spill.vei('sjo', w.fra, w.fra === r.a ? r.b : r.a), w.d, 0);
    }
    /** Sjørøverne og vaktskipene. Bare noen av skipene syns, så havet ikke blir fullt. */
    protected jakten(krymp: number) {
        const { c, spill: g } = this;
        if (!Object.keys(g.s.rovere.skip).length) return;
        const ett = (p: Punkt, slag: 'rover' | 'vakt', snu: number, st: number, i: number) => {
            c.save();
            c.translate(p.x, p.y);
            c.rotate(this.rolig ? 0 : Math.sin(this.ur * 1.7 + i) * 0.05);
            c.scale(snu * st, st);
            tegnSkip(c, slag === 'rover' ? '#3a3f45' : '#b3301e', slag, this.skala * st);
            c.restore();
        };
        for (const w of g.farvannene) {
            const n = Math.ceil((g.s.rovere.skip[w.id] ?? 0) / 2);
            for (let i = 0; i < n; i++) {
                const p = this.roverskip(w.id, i);
                ett(p, 'rover', p.y > w.y ? -1 : 1, krymp, i);
            }
        }
        const alfa = c.globalAlpha;
        for (const r of g.s.ruter) {
            const p = this.vaktsted(r);
            if (!p) continue;
            c.globalAlpha = alfa * this.demp(r);
            ett(p, 'vakt', Math.cos(p.vinkel) < 0 ? -1 : 1, krymp, r.id);
        }
        c.globalAlpha = alfa;
    }

    /** Tre stimer med sild som svømmer inn mot Skanør. */
    protected stimer() {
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

    /** Når eleven peker på en by, trer veiene som ikke går dit, tilbake. */
    protected demp(r: Rute) {
        const by = this.drag?.dratt || this.vei ? null : this.hoverBy;
        return by && r.a !== by && r.b !== by && this.ruteId !== r.id ? 0.28 : 1;
    }

    // Kartet, snøen, stedene og veiene ligger stille. De tegnes bare på nytt når noe av det endrer seg.
    /** Snøen legger seg i trinn, så laget ikke må tegnes på nytt hvert bilde. */
    protected get snoetrinn() {
        // Mens kartet er i bevegelse, ligger snøen som den er
        if (this.iRo()) this.sistSnoe = Math.round(this.vinter * 7) / 7;
        return this.sistSnoe;
    }
    private sistSnoe = 0;
    protected override lagNokkel() {
        const by = this.drag?.dratt || this.vei ? null : this.hoverBy;
        const nytt = [...this.funnTid.values()].some((t) => this.ur - t < 0.8);
        const s = this.spill.s;
        return [
            this.spill.del.id,
            s.ruter.map((r) => r.id).join(),
            this.ruteId,
            this.hoverRute,
            by,
            this.hoverFunn,
            s.funn.length,
            this.flekk < 1,
            nytt ? this.ur : 0,
        ].join('|');
    }
    protected override bunntekst() {
        const snoe = this.snoetrinn;
        return { snoe, taake: 0, nokkel: `${snoe}` };
    }
    protected override tegnBunn() {
        const { c } = this;
        if (!this.snoetrinn || !this.vinterlag) return;
        const f = this.vinterflate;
        c.globalAlpha = this.snoetrinn;
        c.drawImage(this.vinterlag, f.x, f.y, f.b, f.h);
        c.globalAlpha = 1;
    }
    protected override tegnLag() {
        const { c, krymp, spill: g } = this;
        if (this.flekk < 1) this.tegnSteder();
        for (const r of g.s.ruter) {
            c.globalAlpha = this.demp(r);
            const k = `${r.id}`;
            const v = g.vei(r.slag, r.a, r.b);
            const sti = this.stier.get(k) ?? this.veiSti(v, 0);
            this.stier.set(k, sti);
            const valgt = this.ruteId === r.id || this.hoverRute === r.id;
            const lag: [number, string][] =
                r.slag === 'land'
                    ? [
                          [12, '#4a2c12'],
                          [8.6, valgt ? '#ffe08a' : '#e8cf9c'],
                      ]
                    : [
                          [7, 'rgba(255,250,236,.92)'],
                          [3.8, valgt ? '#e9ae34' : FARGE.sjo],
                      ];
            for (const [b, f] of lag) {
                c.strokeStyle = f;
                c.lineWidth = b * krymp;
                c.stroke(sti);
            }
            if (r.slag === 'land') {
                c.setLineDash([9 * krymp, 9 * krymp]);
                c.strokeStyle = 'rgba(96,60,24,.45)';
                c.lineWidth = 2 * krymp;
                c.stroke(sti);
                c.setLineDash([]);
            }
        }
        c.globalAlpha = 1;
    }

    /** Skipene og vognene som vises på veien. */
    protected synlige(r: Rute): Farkost[] {
        return r.farkoster;
    }
    /** Mer på kartet, over byene, men under navnene. */
    protected tegnMer() {}

    /** Er det hav på punktet, med litt klaring til land og til byene? */
    protected paaSjoen(p: Punkt, luft: number) {
        this.maaler ??= document.createElement('canvas').getContext('2d')!;
        for (let i = 0; i < 9; i++) {
            const v = (i * Math.PI) / 4;
            const r = i < 8 ? luft : 0;
            if (
                this.maaler.isPointInPath(
                    this.landSti,
                    p.x + Math.cos(v) * r,
                    p.y + Math.sin(v) * r
                )
            )
                return false;
        }
        return true;
    }
    protected maaler: CanvasRenderingContext2D | null = null;
    protected sjoplass = new Map<string, Punkt[]>();
    /** Ledige plasser på havet nærmest `midt`, med `luft` mellom skipene og minst `fri` til byene. */
    protected plasserPaaSjoen(
        navn: string,
        midt: Punkt,
        antall: number,
        luft: number,
        fri: number
    ) {
        const { kart, del } = this.spill;
        const k = `${del.id}|${navn}`;
        let ut = this.sjoplass.get(k);
        if (ut) return ut;
        const byer = kart.kart.byer;
        const alle: (Punkt & { l: number })[] = [];
        const lei =
            navn === 'flåte'
                ? ['lubeck', 'skanor', 'visby'].flatMap((b) =>
                      this.langsVei(this.spill.vei('sjo', b, 'danzig'))
                  )
                : [];
        for (let y = -7; y <= 7; y++)
            for (let x = -7; x <= 7; x++) {
                const p = {
                    x: midt.x + (x + (y & 1) / 2) * luft,
                    y: midt.y + y * luft * 0.75,
                };
                const l = Math.hypot(p.x - midt.x, p.y - midt.y);
                // Navnet står under byen, så der må det være ekstra plass
                const by = byer.some((b) => Math.hypot(b.x - p.x, (b.y + 8 - p.y) * 1.2) < fri);
                // Handelsveien østover skal gå fri
                const ivei = lei.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < luft * 0.9);
                if (l < 170 && !by && !ivei) alle.push({ ...p, l });
            }
        ut = [];
        // De nærmeste først. Å sjekke kysten er det dyre, så det stopper når det er nok
        for (const p of alle.sort((a, b) => a.l - b.l)) {
            if (ut.length === antall) break;
            if (this.paaSjoen(p, luft * 0.42)) ut.push(p);
        }
        this.sjoplass.set(k, ut);
        return ut;
    }

    /** Skip som ligger i isen utenfor byen til våren. */
    protected innefrosne() {
        const { c, spill: g } = this;
        if (!g.stengt) return;
        const antall = new Map<string, number>();
        for (const r of g.s.ruter)
            if (g.frosset(r))
                for (const f of r.farkoster)
                    if (f.kai > 0) antall.set(f.fra, (antall.get(f.fra) ?? 0) + 1);
        const st = this.farkostst * 0.9;
        const fra = performance.now();
        for (const [id, n] of antall) {
            // Å finne ledig plass på havet tar tid første gang, så byene får sin i hvert sitt bilde
            if (!this.sjoplass.has(`${g.del.id}|${id}`) && performance.now() - fra > 4) continue;
            this.plasserPaaSjoen(id, g.kart.by(id), 3, 26, 52)
                .slice(0, n)
                .forEach((p, i) => {
                    c.save();
                    c.translate(p.x, p.y);
                    c.scale(i % 2 ? -st : st, st);
                    tegnSkip(c, SKUDD[i % SKUDD.length], 'kogge', this.skala * st);
                    c.restore();
                });
        }
    }

    /** Synes punktet på skjermen, med litt slakk? */
    protected paaSkjermen(p: Punkt, slakk = 60) {
        const x = p.x * this.skala + this.ox;
        const y = p.y * this.skala + this.oy;
        const s = slakk * this.dpr;
        return x > -s && y > -s && x < this.lerret.width + s && y < this.lerret.height + s;
    }

    /** Skipene og vognene. De er små og går inn bak byene, så byene og navnene alltid er lette å se. */
    protected farkostene(alfa: number) {
        const { c, farkostst, spill: g } = this;
        const naerme = !this.tett || this.zoomNaa > 1.35;
        for (const r of g.s.ruter) {
            const demp = this.demp(r) * alfa;
            // Alt lasten består av, vises når eleven peker på veien eller en av byene
            const alt =
                naerme ||
                this.ruteId === r.id ||
                this.hoverRute === r.id ||
                r.a === this.hoverBy ||
                r.b === this.hoverBy;
            for (const [i, f] of this.synlige(r).entries()) {
                if (f.kai > 0) continue;
                const v = g.vei(r.slag, f.fra, f.til);
                const p = this.skipPunkt(v, f.d, 0);
                if (!this.paaSkjermen(p)) continue;
                const snu = g.kart.by(f.til).x < g.kart.by(f.fra).x ? -1 : 1;
                const med = f.id === this.tur?.id;
                c.save();
                // De toner fram fra kaia og forsvinner inn igjen
                c.globalAlpha = med
                    ? alfa
                    : demp * Math.min(1, Math.max(0, Math.min(f.d, v.lengde - f.d) / 16));
                c.translate(p.x, p.y);
                const st = farkostst * (f.id === this.hoverFarkost || med ? 1.2 : 1);
                c.scale(st, st);
                const px = this.skala * farkostst;
                if (r.slag === 'sjo') {
                    if (!this.rolig && !this.lett) {
                        c.save();
                        c.rotate(p.vinkel);
                        c.scale(0.8, 0.8);
                        tegnKjolvann(c, this.ur + i, px);
                        c.restore();
                    }
                    c.save();
                    c.rotate(this.rolig ? 0 : Math.sin(f.d / 16) * (g.storm ? 0.17 : 0.05));
                    c.scale(snu, 1);
                    tegnSkip(c, SKUDD[i % SKUDD.length], 'kogge', px);
                    c.restore();
                } else this.vogn(snu, f.d, px);
                // Lasten vises samlet, ett ikon for hver slags vare. Den det er mest av, kommer først
                const slag = SILDVARER.filter((x) => f.last[x]).sort(
                    (a, b) => f.last[b]! - f.last[a]!
                );
                if (!alt) slag.length = Math.min(slag.length, 1);
                slag.forEach((x, n) => {
                    c.save();
                    c.translate((n - (slag.length - 1) / 2) * 19, r.slag === 'sjo' ? 1 : -13);
                    tegnVaremerke(c, x, 9, px);
                    c.restore();
                });
                c.restore();
            }
        }
    }

    protected tegnKart(dt: number) {
        const { c, spill: g } = this;
        this.stimer();
        if (this.flekk < 1) this.glimt();
        c.globalAlpha = 1;
        this.fx.tegnUnder(c, dt, this.skala);
        this.tegnDrag();
        if (this.flekk < 1) {
            // Alt som flytter seg, går inn bak byene
            c.save();
            c.globalAlpha = 1 - this.flekk;
            this.innefrosne();
            this.strid(this.farkostst);
            this.jakten(this.farkostst);
            this.farkostene(1 - this.flekk);
            c.restore();
        }
        // Bykartet legger seg over kart og veier, men under selve byen
        if (this.flekk && this.by) this.tegnBykart(dt);
        const skilt = 1 - glatt((this.zoomNaa - 2.4) / 2.2);
        const byer = g.byer
            .filter((x) => (this.nyBy.get(x.id) ?? 0) <= this.ur)
            .sort((x, y) => g.kart.by(x.id).y - g.kart.by(y.id).y);
        for (const b of byer) this.merke(b);
        if (this.flekk && this.by) this.tegnTomter(dt);
        const paaKartet = 1 - this.flekk;
        if (!paaKartet) return;
        c.save();
        c.globalAlpha = paaKartet;
        this.brevSted = null;
        this.tegnMer();
        // Navnene ligger øverst, så skipene aldri dekker dem. Byen eleven peker på, kommer helt fremst.
        if (skilt)
            for (const b of [...byer].sort(
                (x, y) => +(x.id === this.hoverBy) - +(y.id === this.hoverBy)
            )) {
                c.save();
                c.globalAlpha = skilt;
                this.byskilt(b);
                c.restore();
            }
        this.pekPaaKart();
        this.fx.tegnOver(c, dt);
        if (!this.rolig && !g.storm && this.zoomNaa < 3.2)
            tegnMaaker(c, this.ur, FLOKKER[g.del.id]);
        if (!this.lett) tegnSkyer(c, this.rolig ? 0 : this.ur);
        c.restore();
    }

    /** Rådet nå, med stedene det gjelder. */
    protected get raad(): { tekst: string; by?: string; til?: string } {
        if (this.ur < this.raadTid && this.hudTid) return this.raadNaa;
        this.raadTid = this.ur + 0.25;
        const r = this.spill.del.hint(this.spill);
        return (this.raadNaa =
            typeof r === 'string' ? { tekst: r } : { tekst: r[0], by: r[1], til: r[2] });
    }
    protected raadNaa: { tekst: string; by?: string; til?: string } = { tekst: '' };
    protected raadTid = 0;
    /** Hvor hånda skal peke. Null når eleven er i gang med noe, eller nettopp har gjort noe. */
    protected peketil() {
        const r = this.raad;
        if (r.tekst !== this.pekRaad) {
            this.pekRaad = r.tekst;
            this.pekTid = Math.max(this.pekTid, this.ur + PEK_VENT);
        }
        const opptatt =
            this.tur ||
            this.funn ||
            this.drag ||
            this.vei ||
            this.ruteId !== null ||
            this.tomt !== null ||
            this.brevAapent;
        if (!r.by || opptatt || this.visFerdig || this.ur < this.pekTid) return null;
        return { ...r, by: r.by };
    }
    /** Hånda på kartet: den peker på en by eller en vei, eller drar en ny vei. */
    protected pekPaaKart() {
        const p = this.peketil();
        if (!p || this.innMaal || this.flukt) return;
        const g = this.spill;
        const a = g.kart.by(p.by);
        // Ligger stedet utenfor en liten skjerm, glir kameraet dit én gang for hvert råd
        if (this.zMin < 1 && this.vistRaad !== p.tekst && !this.ledPeker) {
            this.vistRaad = p.tekst;
            const b = g.kart.by(p.til ?? p.by);
            const [w, h] = [this.lerret.width, this.lerret.height];
            const ute = [a, b].some((v) => {
                const x = (v.x * this.skala + this.ox) / w;
                const y = (v.y * this.skala + this.oy) / h;
                return x < 0.08 || x > 0.88 || y < 0.17 || y > 0.8;
            });
            if (ute || this.zoomNaa < 0.95) {
                const s = this.grunnskala;
                const z = Math.min(
                    1,
                    (w * 0.62) / (Math.abs(a.x - b.x) * s + 1),
                    (h * 0.5) / (Math.abs(a.y - b.y) * s + 1)
                );
                return this.flyTil(Math.max(this.zMin, z), {
                    x: (a.x + b.x) / 2,
                    y: (a.y + b.y) / 2,
                });
            }
        }
        const st = this.krymp * 1.15;
        if (!p.til) return this.haand(a.x + 32, a.y - 4, st, true, -1.25);
        const r = g.finnRute('sjo', p.by, p.til) ?? g.finnRute('land', p.by, p.til);
        const valg = g.veivalg(p.by, p.til)[0];
        const slag = r?.slag ?? valg?.slag;
        if (!slag) return;
        const v = g.vei(slag, p.by, p.til);
        if (r) {
            const q = this.skipPunkt(v, v.lengde * 0.5, 0);
            return this.haand(q.x, q.y, st);
        }
        const c = this.c;
        const b = g.kart.by(p.til);
        // Tar tak i den ene byen, drar bort til den andre og slipper
        const u = this.rolig ? 1 : ((this.ur - this.pekTid) % 2.6) / 1.7;
        const k = Math.min(1, u);
        const f = k * k * (3 - 2 * k);
        const q = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
        c.save();
        c.globalAlpha *= u > 1.25 ? Math.max(0, 1 - (u - 1.25) * 4) : 1;
        c.setLineDash([4, 14]);
        c.lineCap = 'round';
        for (const [w, farge] of [
            [11, '#fffaf0'],
            [7, '#c98a2c'],
        ] as const) {
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(q.x, q.y);
            c.strokeStyle = farge;
            c.lineWidth = w * this.krymp;
            c.stroke();
        }
        c.setLineDash([]);
        this.haand(q.x, q.y, st, false);
        c.restore();
    }
    /** En hånd med pekefingeren på (x, y). Ved en by kommer den fra siden, så navnet synes. */
    protected haand(x: number, y: number, st: number, dytt = true, vri = -0.35) {
        const c = this.c;
        const h = this.rolig || !dytt ? 0 : (Math.sin(this.ur * 5) + 1) * 4;
        c.save();
        c.translate(x, y);
        c.scale(st, st);
        c.rotate(vri);
        c.translate(0, h);
        c.beginPath();
        c.moveTo(-5, 5);
        c.quadraticCurveTo(-5, -1, 0, -1);
        c.quadraticCurveTo(5, -1, 5, 5);
        c.lineTo(5, 19);
        c.quadraticCurveTo(10, 15, 14, 20);
        c.quadraticCurveTo(19, 17, 22, 23);
        c.quadraticCurveTo(28, 21, 28, 28);
        c.lineTo(27, 38);
        c.quadraticCurveTo(25, 47, 16, 48);
        c.lineTo(5, 48);
        c.quadraticCurveTo(-1, 47, -5, 39);
        c.lineTo(-14, 28);
        c.quadraticCurveTo(-14, 21, -5, 27);
        c.closePath();
        c.shadowColor = 'rgba(42,22,6,.4)';
        c.shadowBlur = 6 * this.dpr;
        c.shadowOffsetY = 2 * this.dpr;
        c.fillStyle = '#fffdf6';
        c.fill();
        c.shadowColor = 'transparent';
        c.strokeStyle = '#2a1606';
        c.lineWidth = 3;
        c.lineJoin = 'round';
        c.stroke();
        c.beginPath();
        c.moveTo(14, 20);
        c.lineTo(14, 28);
        c.moveTo(22, 23);
        c.lineTo(22, 30);
        c.lineWidth = 2;
        c.stroke();
        c.restore();
    }

    protected vogn(snu: number, d: number, px: number) {
        const c = this.c;
        c.save();
        c.scale(snu * 1.15, 1.15);
        // Fire stillinger er nok til at hesten trasker
        const trinn = this.rolig ? 0 : Math.floor(d / 5) % 4;
        bilde(c, `vogn-${trinn}`, 38, px * 1.15, (k) => malVogn(k, [0, 2, 0, -2][trinn]), 16);
        c.restore();
    }
    protected tegnDrag() {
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

    /** På det store kartet i vest ligger byene tettere, så der er de mindre. */
    protected get tett() {
        return this.spill.s.kap > 1;
    }
    /** Vises det byene mangler bare når eleven peker på dem? */
    protected get faaMerker() {
        return false;
    }
    protected bystr(b: BySt) {
        return (this.tett ? 0.94 : 1.18) + b.nivaa * 0.06;
    }
    /** Alt som hører til en by, tegnes rundt den i samme størrelse på skjermen uansett zoom. */
    protected vedBy(b: BySt) {
        const by = this.spill.kart.by(b.id);
        const k = this.bykrymp(this.bystr(b));
        this.c.translate(by.x * (1 - k), by.y * (1 - k));
        this.c.scale(k, k);
        return { by, k };
    }

    /** Selve byen: kirken eller borgen den er kjent for. Den samme på kartet og inne i byen. */
    protected merke(b: BySt) {
        const { c, spill: g } = this;
        c.save();
        const { by, k } = this.vedBy(b);
        const inne = this.by === b.id;
        const hover = this.hoverBy === b.id && !this.innMaal;
        const sp = inne ? 0 : (this.sprett.get(b.id) ?? 0);
        const st = this.bystr(b);
        const puls =
            (1 + (this.rolig ? 0 : Math.sin(sp * Math.PI) * 0.1)) * (hover ? 1.05 : 1) * st;
        c.save();
        c.translate(by.x, by.y);
        if ((hover || this.drag?.fra === b.id) && !this.innMaal) {
            c.beginPath();
            c.ellipse(0, 12, 62 * st, 26 * st, 0, 0, 7);
            c.fillStyle = 'rgba(255,212,92,.55)';
            c.fill();
        }
        const alder = this.rolig ? 9 : (this.ur - (this.nyBy.get(b.id) ?? -9)) / 0.7;
        if (alder < 1) {
            // Byen spretter opp av kartet
            const u = 1 - (1 - alder) ** 3;
            const v = u * (1 + Math.sin(alder * Math.PI) * 0.25);
            c.scale(v, v);
        }
        c.scale(puls, puls);
        // Under innflygingen brukes bildet for bykartet, så det ikke må tegnes et nytt på veien
        tegnBybilde(c, b.id, inne ? this.bySkala().s * this.merkest : this.skala * k * st);
        c.restore();
        if (g.antall(b.id, 'raadhus') || g.antall(b.id, 'kontor'))
            this.flagg(by.x - 62, by.y - 6, 1.3);
        c.restore();
    }

    protected skriftKlar = false;
    /** Navnet på byen, som et ferdig bilde. Kanten rundt bokstavene er dyr å tegne hvert bilde. */
    protected bynavn(navn: string, x: number, y: number, px: number) {
        const { c } = this;
        this.skriftKlar ||= document.fonts?.check(`31px ${KARTSKRIFT}`) ?? true;
        if (!this.skriftKlar)
            return this.tekst(navn, x, y, 31, '#2a1606', 400, '#fffaf0', KARTSKRIFT);
        c.save();
        c.translate(x, y);
        const mal = (k: CanvasRenderingContext2D) => {
            this.c = k;
            this.tekst(navn, 0, 0, 31, '#2a1606', 400, '#fffaf0', KARTSKRIFT);
            this.c = c;
        };
        bilde(c, `navn-${navn}`, navn.length * 10 + 14, px, mal, 24);
        c.restore();
    }
    /** Navnet, hylla og boblene ved byen. */
    protected byskilt(b: BySt) {
        const { c, spill: g } = this;
        // Skiltene og hylla går høyst 190 kartenheter ut fra byen
        if (!this.paaSkjermen(g.kart.by(b.id), (190 * this.skala) / this.dpr)) return;
        const { by, k } = this.vedBy(b);
        const px = this.skala * k;
        this.bynavn(by.navn, by.x, by.y + 42, this.skala * k);
        if (g.lukket(b.id)) {
            c.beginPath();
            c.roundRect(by.x - 84, by.y + 60, 168, 25, 12);
            c.fillStyle = '#a01414';
            c.fill();
            this.tekst('stengt av kongen', by.x, by.y + 74, 17, '#fff8e4', 800, '#3a1d0c');
        }
        const toll = g.toll(b.id);
        if (toll) {
            const t = `toll ${Math.round(toll * 100)} %`;
            const hoy = toll > TALL.toll[0];
            const mal = (k: CanvasRenderingContext2D) => {
                k.beginPath();
                k.roundRect(-52, -14, 104, 25, 12);
                k.fillStyle = hoy ? '#a01414' : '#5a3516';
                k.fill();
                this.c = k;
                this.tekst(t, 0, 0, 17, '#fff8e4', 800, '#3a1d0c');
                this.c = c;
            };
            c.save();
            c.translate(by.x, by.y + 74);
            bilde(c, `${t}-${hoy}`, 56, px, mal, 18);
            c.restore();
        }
        if (g.klar(b.id) && !g.lukket(b.id)) {
            // En gullmynt med pil: her kan byen vokse
            const h = this.rolig ? 0 : Math.abs(Math.sin(this.ur * 2.6)) * 8;
            const [x, y] = [by.x + 56, by.y - 52 - h];
            c.beginPath();
            c.arc(x, y, 19, 0, 7);
            c.fillStyle = '#ffc928';
            c.fill();
            c.strokeStyle = '#2a1606';
            c.lineWidth = 3;
            c.stroke();
            c.beginPath();
            c.moveTo(x, y + 9);
            c.lineTo(x, y - 9);
            c.moveTo(x - 8, y - 1.5);
            c.lineTo(x, y - 9.5);
            c.lineTo(x + 8, y - 1.5);
            c.lineWidth = 4.5;
            c.stroke();
        }
        this.besok(b.id, by, k);
        // Hylla med det byen har på lager, ved siden av byen så veiene får gå fritt
        // Er det mange byer på kartet, vises hylla når eleven peker på byen eller zoomer inn
        const hylle = !this.tett || this.hoverBy === b.id || !!this.drag || this.zoomNaa > 1.35;
        const varer = hylle ? SILDVARER.filter((v) => b.lager[v] > 0) : [];
        const side = g.del.venstre.includes(b.id) ? -1 : 1;
        varer.forEach((v, i) => {
            const x = by.x + side * (106 + (i % 2) * 52);
            const y = by.y + 4 + (i >> 1) * 30;
            const full = b.lager[v] >= g.plass(b.id);
            c.save();
            c.translate(x, y);
            // Brettet med varen er et ferdig bilde. Bare tallet skrives hver gang
            const brett = (l: CanvasRenderingContext2D) => {
                l.beginPath();
                l.roundRect(-24, -13, 48, 26, 5);
                l.fillStyle = full ? '#f2b84a' : '#efd19a';
                l.fill();
                l.strokeStyle = '#2a1606';
                l.lineWidth = 2;
                l.stroke();
                l.translate(-11, 0);
                tegnSildvare(l, v, 8.5);
            };
            bilde(c, `brett-${v}-${full}`, 27, px, brett, 16);
            c.restore();
            this.tekstbilde(`${b.lager[v]}`, x + 11, y + 1, 18, px, BLEKK, '#fff3d6');
        });
        // Det byggene venter på, i hvite bobler over byen
        const mangler = new Set<SildVare>();
        for (const t of b.tomter)
            if (t && t.del === null && t.stille > 1.5 && (t.slag !== 'salteri' || g.host))
                for (const v of t.mangler) if (g.kanLages(v)) mangler.add(v);
        const liste = hylle || !this.faaMerker ? [...mangler] : [];
        liste.forEach((v, i) => {
            c.save();
            c.translate(by.x + side * (100 + i * 38), by.y - 32);
            tegnLapp(c, 34, false, false, px);
            tegnVaremerke(c, v, 11, px);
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

    /** Ansiktet til den som har skrevet eller venter på varer, med en ring som fylles. */
    protected besok(id: string, by: Punkt, k: number) {
        const { best, hvem } = this.gjest(id);
        if (!hvem) return;
        // På det tette kartet ligger vekstmynten til Hamburg rett til venstre for Lübeck
        const over = this.tett && id === 'lubeck';
        const h = this.rolig || best ? 0 : Math.abs(Math.sin(this.ur * 2.4)) * 7;
        const [dx, dy] = [over ? -8 : -60, over ? -84 : -46];
        if (!best) this.brevSted = { x: by.x + dx * k, y: by.y + dy * k, r: 28 * k };
        this.portrett(by.x + dx, by.y + dy - h, hvem, best, 0.5, k * this.skala);
    }
    /** Den som har skrevet eller venter på varer i byen. */
    protected gjest(id: string) {
        const f = this.spill.s.folk;
        const best = f.best.find((x) => person(x.hvem).by === id);
        const brev = f.brev && person(f.brev.hvem).by === id ? f.brev.hvem : null;
        return { best, hvem: best?.hvem ?? brev };
    }
    /** Inne i byen står personen på torget. En venn blir stående der. */
    protected torgsted(id: string) {
        const venn = this.spill.s.folk.venner.find((v) => person(v).by === id);
        const hvem = this.gjest(id).hvem ?? venn;
        if (!hvem) return null;
        const { torg, merke } = this.plan(id);
        // Ligger torget ved kjennemerket, står personen ved siden av det
        const ved = Math.hypot(torg[0] - merke[0], torg[1] - merke[1]) < 100;
        const [x, y] = [torg[0] + (ved ? 105 : 0), torg[1] + (ved ? 22 : 0)];
        return { x, y, hvem };
    }
    protected paaTorget(id: string, px: number) {
        const { best, hvem } = this.gjest(id);
        const sted = this.torgsted(id);
        if (!sted) return;
        const { x, y, hvem: den } = sted;
        const hopp = this.rolig || !hvem || best ? 0 : Math.abs(Math.sin(this.ur * 2.4)) * 8;
        this.person(x, y + 34, '#8c2f39', 2);
        this.portrett(x, y - 18 - hopp, den, best, 0.56, px, !hvem);
    }
    protected portrett(
        x: number,
        y: number,
        hvem: string,
        best: { vare: SildVare; naa: number; maal: number } | undefined,
        st: number,
        px: number,
        bareAnsikt = false
    ) {
        const { c } = this;
        // Et lite rykk for hver vare som blir levert
        const s =
            st *
            (1 +
                (this.rolig ? 0 : Math.max(0, 0.3 - (this.ur - this.sistGitt)) * (best ? 0.6 : 0)));
        c.save();
        c.translate(x, y);
        c.save();
        c.scale(s, s);
        tegnAnsikt(c, hvem, px * st);
        c.restore();
        if (bareAnsikt) return c.restore();
        if (best) {
            c.beginPath();
            c.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * best.naa) / best.maal);
            c.strokeStyle = '#1d8a4e';
            c.lineWidth = 5;
            c.stroke();
        }
        c.beginPath();
        c.arc(20, 17, 12, 0, 7);
        c.fillStyle = best ? '#fffdf6' : '#ffc928';
        c.fill();
        c.strokeStyle = '#2a1606';
        c.lineWidth = 2;
        c.stroke();
        c.translate(20, 17);
        if (best) tegnSildvare(c, best.vare, 7.5);
        else {
            // En konvolutt
            c.beginPath();
            c.rect(-6.5, -4.5, 13, 9);
            c.moveTo(-6.5, -4.5);
            c.lineTo(0, 1);
            c.lineTo(6.5, -4.5);
            c.fillStyle = '#fffdf6';
            c.fill();
            c.lineWidth = 1.8;
            c.stroke();
        }
        c.restore();
    }

    protected sistGitt = -9;

    // --- Bykartet ------------------------------------------------------------------------

    /** Bykartet i riktig størrelse. Gir null for storbyene, som males for seg. */
    protected hentBykart(id: string): HTMLCanvasElement | null {
        const { width: w, height: h } = this.lerret;
        const n = this.spill.s.byer[id].tomter.length;
        const { nivaa } = this.spill.s.byer[id];
        const nokkel = `${n}|${nivaa}|${w}x${h}`;
        const har = this.bykart.get(id);
        if (har?.nokkel === nokkel) return har.l;
        // Når byen vokser, blir det gamle bildet liggende og blekner bort over de nye husene
        const visne = har && this.dekket && this.by === id && !this.rolig;
        if (visne && har.nokkel.endsWith(`${w}x${h}`)) this.forrige = { l: har.l, t: this.ur, id };
        const l = (!visne && har?.l) || document.createElement('canvas');
        // På skjermer med mange punkter holder det med litt grovere bakke
        const fin = Math.min(1, Math.sqrt(1_600_000 / (w * h)));
        l.width = Math.round(w * RAND * fin);
        l.height = Math.round(h * RAND * fin);
        const c = l.getContext('2d')!;
        const f = this.byflate(id);
        const m = this.bySkala(id).s * fin;
        c.setTransform(m, 0, 0, m, -f.x0 * m, -f.y0 * m);
        malBykart(c, id, n, nivaa, f);
        malSlitasje(c, l.width, l.height, this.dpr, true);
        // Kantene viskes ut, så byen går over i kartet rundt
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = 'destination-in';
        c.drawImage(malFlekk(), 0, 0, l.width, l.height);
        this.bykart.delete(id);
        this.bykart.set(id, { l, nokkel });
        // De eldste kastes
        for (const k of this.bykart.keys())
            if (this.bykart.size > 6 && k !== this.by) this.bykart.delete(k);
        return l;
    }
    /** Det bykartet dekker, i byens egne enheter. */
    protected byflate(id = this.by!) {
        const { width: w, height: h } = this.lerret;
        const m = this.bySkala(id);
        const [a, b] = [(w * (RAND - 1)) / 2, (h * (RAND - 1)) / 2];
        return {
            x0: (-m.x - a) / m.s,
            y0: (-m.y - b) / m.s,
            x1: (w - m.x + a) / m.s,
            y1: (h - m.y + b) / m.s,
        };
    }
    /** Alt etter dette tegnes i byens egne enheter. */
    protected iByen() {
        const c = this.c;
        const b = this.spill.kart.by(this.by!);
        const q = this.lite;
        c.save();
        const [mx, my] = this.plan(this.by!).merke;
        c.transform(q, 0, 0, q, b.x - mx * q, b.y - my * q);
        c.globalAlpha = this.flekk;
    }

    /** Bakken, gatene og det som rører seg i dem. */
    protected tegnBykart(dt: number) {
        const c = this.c;
        const id = this.by!;
        const kart = this.hentBykart(id)!;
        const f = this.byflate();
        this.iByen();
        c.drawImage(kart, f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0);
        const v = this.forrige;
        if (v) {
            const a = 1 - (this.ur - v.t) / 1.4;
            if (a <= 0 || v.id !== id) this.forrige = null;
            else {
                c.globalAlpha = this.flekk * a;
                c.drawImage(v.l, f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0);
                c.globalAlpha = this.flekk;
            }
        }
        if (this.vinter > 0.02) {
            this.snoflekk ??= malFlekk('#f6fafd');
            c.globalAlpha = this.flekk * 0.32 * this.vinter;
            c.drawImage(this.snoflekk, f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0);
            c.globalAlpha = this.flekk;
        }
        this.fxBy.tegnUnder(c, dt, this.bySkala().s);
        this.folk(id, dt);
        this.tegnBaerere(dt);
        this.havn(id, this.bySkala().s);
        c.restore();
    }

    protected tegnTomter(dt: number) {
        const c = this.c;
        const b = this.spill.s.byer[this.by!];
        this.iByen();
        const plass = this.plan(b.id).tomter;
        const rekke = b.tomter
            .map((t, i) => ({ t, i }))
            .sort((x, y) => plass[x.i][1] - plass[y.i][1]);
        for (const { t, i } of rekke) this.tegnTomt(b, t, i, this.bySkala().s);
        this.paaTorget(b.id, this.bySkala().s);
        if (!this.rolig && !this.spill.storm && this.vinter < 0.5) {
            const k = this.plan(b.id).kaier[0];
            if (k) tegnMaaker(c, this.ur, [[k.x + k.b / 2, k.y - 50, 130, 0.2]]);
        }
        this.fxBy.tegnOver(c, dt);
        c.restore();
    }

    protected tegnTomt(b: BySt, t: ByggSt | null, i: number, px: number) {
        const c = this.c;
        const [x, y] = this.plan(b.id).tomter[i];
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
            const p = this.peketil();
            if (
                p?.by === b.id &&
                !p.til &&
                /\bbygg\b/i.test(p.tekst) &&
                b.tomter.indexOf(null) === i
            )
                this.haand(6, 14, 1.3);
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
        tegnBygg(c, t.slag, px, 2.9, t.trinn);
        c.restore();
        // Ett flagg for hvert trinn bygget er utvidet
        if (t.slag !== 'katedral')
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
        const lages = v.ut;
        if (lages || t.slag === 'verft') {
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
            if (lages) tegnSildvare(c, lages, 14);
            else {
                c.translate(0, 4);
                c.scale(0.62, 0.62);
                tegnSkip(c, '#b3301e', 'vakt', px * 0.62);
            }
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
    protected havn(id: string, px: number) {
        const c = this.c;
        const plan = this.plan(id);
        let n = 0;
        let m = 0;
        this.paaKai = [];
        for (const r of this.spill.s.ruter)
            for (const [i, f] of r.farkoster.entries()) {
                if (f.kai <= 0 || f.fra !== id) continue;
                c.save();
                if (r.slag === 'sjo') {
                    const p = plan.skip[n++];
                    if (!p) {
                        c.restore();
                        continue;
                    }
                    this.paaKai.push({ x: p[0], y: p[1], id: f.id });
                    c.translate(p[0], p[1] + (this.rolig ? 0 : Math.sin(this.ur * 1.6 + i) * 3));
                    c.scale(2.3, 2.3);
                    tegnSkip(c, SKUDD[i % SKUDD.length], 'kogge', px * 2.3);
                } else {
                    const p = plan.vogner[m++];
                    if (!p) {
                        c.restore();
                        continue;
                    }
                    this.paaKai.push({ x: p[0], y: p[1], id: f.id });
                    c.translate(...p);
                    c.scale(2, 2);
                    this.vogn(1, 0, px * 2);
                }
                c.restore();
            }
    }

    protected folketall(b: BySt) {
        return 5 + b.nivaa * 5 + b.tomter.filter(Boolean).length;
    }
    /** Folk som går i gatene. Flere når byen har vokst. */
    protected folk(id: string, dt: number) {
        const b = this.spill.s.byer[id];
        const antall = this.folketall(b);
        const veier = this.gangveier(id);
        const prater = this.boble?.i;
        this.gatefolk.length = antall;
        for (let i = 0; i < antall; i++) {
            const v = veier[i % veier.length];
            // Den som prater, står stille imens
            if (i === prater) this.stoppet.set(i, (this.stoppet.get(i) ?? 0) + dt);
            const tid = this.ur - (this.stoppet.get(i) ?? 0);
            const fart = this.rolig ? 0 : (tid * (17 + (i % 3) * 4)) / 8;
            const n = v.length - 1;
            const d = (fart + i * 37.7) % (2 * n);
            const f = d < n ? d : 2 * n - d;
            const [a, e] = [v[Math.floor(f)], v[Math.min(n, Math.floor(f) + 1)]];
            const u = f % 1;
            const side = ((i * 7) % 17) - 8;
            const x = a.x + (e.x - a.x) * u - Math.sin(a.v) * side;
            const y = a.y + (e.y - a.y) * u + Math.cos(a.v) * side;
            this.gatefolk[i] = { x, y };
            this.person(x, y, ['#a8412a', '#2f5a68', '#6f8a55', '#c98a2c', '#7a4c6a'][i % 5], i);
        }
    }
    protected gang = new Map<string, ReturnType<typeof langs>[]>();
    /** Punktene folk går mellom i gatene, innenfor det som synes. */
    protected gangveier(id: string) {
        let v = this.gang.get(id);
        if (!v) {
            v = this.plan(id)
                .gater.map((g) =>
                    langs(g.p, 8).filter((p) => p.x > 330 && p.x < 1330 && p.y > 130 && p.y < 760)
                )
                .filter((p) => p.length > 12);
            this.gang.set(id, v);
        }
        return v;
    }
    /** Fra tomta, bort til nærmeste gate og ned til havna. */
    protected baeresti(id: string, plass: number): P[] {
        const plan = this.plan(id);
        const [x, y] = plan.tomter[plass];
        const hoved = langs(plan.gater[0].p, 14);
        const fra: P = [x, y + 60];
        let naer = 0;
        hoved.forEach((p, i) => {
            const d = (q: { x: number; y: number }) => Math.hypot(q.x - fra[0], q.y - fra[1]);
            if (d(p) < d(hoved[naer])) naer = i;
        });
        return [fra, ...hoved.slice(naer).map((p): P => [p.x, p.y])];
    }

    protected person(x: number, y: number, farge: string, i: number) {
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

    /** Varene bæres fra byggene og ned til havna. */
    protected tegnBaerere(dt: number) {
        const c = this.c;
        this.baerere = this.baerere.filter((b, i) => {
            if (!this.pause) b.d += dt * 150 * this.folkest * this.fart;
            let rest = b.d;
            for (let n = 1; n < b.sti.length; n++) {
                const [p, q] = [b.sti[n - 1], b.sti[n]];
                const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
                if (rest > l) {
                    rest -= l;
                    continue;
                }
                const u = rest / (l || 1);
                const [x, y] = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
                this.person(x, y, '#8c6b35', i + 0.5);
                c.save();
                c.translate(x, y - 31 * this.folkest);
                tegnSildvare(c, b.vare, 10 * this.folkest);
                c.restore();
                return true;
            }
            return false;
        });
    }

    protected flagg(x: number, y: number, s: number) {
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

/** Hvorfor den nye byen er verdt et besøk. */
const NYBY: Record<string, string> = {
    luneburg: 'Lüneburg er på kartet! Der er det saltvann i grunnen. Trykk på byen.',
    skanor: 'Skanør er på kartet! Dit svømmer silda hver høst.',
    hamburg: 'Hamburg er på kartet! Der vil alle ha saltsild.',
    visby: 'Visby er på kartet! Der er det plass til en smie.',
    brugge: 'Brugge og London er på kartet! London har ull, og i Brugge kan de veve.',
    london: 'Brugge og London er på kartet! London har ull, og i Brugge kan de veve.',
    novgorod: 'Novgorod er på kartet! Folk der har pels og voks fra de store skogene.',
};

export const glatt = (u: number) => {
    const a = Math.max(0, Math.min(1, u));
    return a * a * (3 - 2 * a);
};

/** Hvor røyken kommer ut av byggene, og hvor forskjøvet pipene er. */
export const ROEYK: Partial<Record<Byggslag, [number, number][]>> = {
    saltverk: [
        [-4, 0],
        [33, 0.5],
    ],
    bryggeri: [
        [-2, 0],
        [52, 0.4],
    ],
    smie: [[7, 0]],
    vaapensmie: [[7, 0]],
    glassverk: [[4, 0]],
    kobbergruve: [[20, 0.3]],
};
