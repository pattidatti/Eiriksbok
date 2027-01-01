// Selve spillet: binder sammen reglene, scenen og styringen.

import { meldLasting } from './lasting';
import * as T from 'three';
import { Apning, ENGA } from './apning';
import { Baatturen } from './hendelser/baatturen';
import { Oya } from './hendelser/oya';
import { Falk } from './hendelser/falk';
import { Temming } from './hendelser/temming';
import { Dagen } from './dagen';
import { Mestrene } from './mestrene';
import { Gardene } from './gardene';
import { Feiring } from './feiring';
import { Nivaafest } from './nivaafest';
import { Lager } from './lager';
import { Lysene } from './lysene';
import { Bygging } from './bygging';
import { Fiender } from './fiender';
import { Fiske } from './fiske';
import { Festningene } from './festningene';
import { Gruvene } from './gruvene';
import { Bakholdene } from './bakhold';
import { Leirer } from './leirer';
import {
    forTungtBilde,
    hentFinvalg,
    hentSkala,
    lagreBilde,
    lagreFinvalg,
    lagreSkala,
    merkFlyttet,
    minNokkel,
    nyttForslag,
    slettSpiller,
    valgteSelv,
} from './lagring';
import { demp, dempMusikk, lyd, startLyd } from './lyd';
import { Lydbilde } from './lydbilde';
import {
    ANTALLROM,
    beboere,
    PORTEN,
    gulvI,
    hvilerom,
    kolliderI,
    nedgang,
    romVed,
    seerI,
    veienI,
    type Hule,
    type Skatt,
    TROLLROM,
} from './regler/hule';
import { HJELPES } from './regler/jobber';
import { iOppdrag } from './regler/oppdragsting';
import { falt, mildere, slo } from './regler/fortelling';
import { AAPNINGER, HULER, huletall, smaahule, type Smaahule } from './regler/huler';
import { iSteinen, paaVeiInn, vedMunning } from './regler/munning';
import {
    BYRADIUS,
    DALGROTTA,
    LAND,
    LEIRTAKET,
    STED,
    elvVed,
    bakke,
    gulv,
    markI,
    landsdel,
    veiVed,
    type Land,
    paaKaia,
    vannflate,
} from './regler/kart';
import { BASERADIUS, baseVed, trygtHer } from './regler/baser';
import { Hoyder } from './regler/flater';
import { ARTER, breddeAv, erHulesjef, PILDYTT, type Kryp, type Treff } from './regler/kryp';
import { nivaVed, nivaene } from './regler/nivaer';
import { TRINN } from './scene/malmsteiner';
import { EDELSJANSE, HENT, erStein, hentingAv, type Ting } from './regler/natur';
import { godkjennGamle, laeresAv, MESTER, type Mester, mine } from './regler/prover';
import { OYA, OYSTED, START } from './regler/oya';
import { nykommer } from './regler/rolig';
import {
    fornyMaal,
    harFaatt,
    felte,
    gjor,
    maksLiv,
    niva,
    tren,
    type Haug,
    type Spiller,
    medBue,
    kampstil,
    type Kampstil,
    naerVaapen,
    medVern,
} from './regler/spiller';
import {
    RIDEDYR,
    SALER,
    betal,
    fornyRidedyr,
    hentDyr,
    nesteSal,
    salen,
    type Ridedyrid,
} from './regler/ridedyr';
import { Stoffer } from './regler/stoffer';
import { bland, jevn, klem, lagTilfeldig, vinkel } from './regler/tall';
import type { Verden } from './regler/verden';
import { kan, evnerPaa } from './regler/evner';
import { HVILEBONUS } from './regler/kos';
import {
    SEKKENE,
    sekktrinn,
    slipper,
    vernAv,
    KAMPXP,
    MAT,
    FERDIGHET,
    MAKSSEKK,
    OPPSKRIFTER,
    REDSKAP,
    TUNG,
    medRedskap,
    sankeXp,
    TING,
    UTSTYRNAVN,
    antall,
    harTil,
    lag,
    legg,
    plassTil,
    spennBelte,
    ta,
    tomSekk,
    type Ferdighet,
    type Krukke,
    type Benk,
    type Oppskrift,
    type Sekk,
    type Sekkvare,
    type Tingen,
    type Trinn,
    grad,
    SKUDDREKKE,
    MAKSPILER,
    FORSTEPILER,
    skuddAv,
    naerAv,
} from './regler/ting';
import { Blomsterspor } from './scene/blomsterspor';
import { Isflak } from './scene/isflak';
import { Takene } from './takene';
import { Formler } from './formler';
import {
    STEINVERN,
    krukka,
    kanTrolle,
    leggI,
    linja,
    rutevalg,
    velgKrukke,
    type Formel,
} from './regler/trolldom';
import { Smellring } from './scene/smell';
import { felles, settKvalitet, slippKvalitet, stoff } from './scene/bygg';
import { lagEmner } from './scene/emner';
import { STIL } from './scene/stil';
import { Byliv } from './scene/byliv';
import { Staldyr } from './scene/stall';
import { Vakter } from './scene/vakter';
import { Grensevakt } from './scene/grensevakt';
import { By, skyvUt, type Sone, type Vegg } from './scene/by';
import { ILDLYS, Ildsted } from './scene/ild';
import { Effekter, KRUKKEFARGE } from './scene/effekter';
import { Forhaand, prove, pust } from './scene/forhaand';
import { Folk, drei, elevUtseende, nyFigur, tilfeldigUtseende, type Figur } from './scene/figur';
import {
    BILDEVALG,
    Grafikk,
    forsteSkala,
    nivaAv,
    taalerRikt,
    type Bildevalg,
} from './scene/grafikk';
import { Fartspanel } from './fartspanel';
import type { Finvalg } from './bildevalg';
import { Fartsvakt, Kortmaaler, SPARETID, Skjermfart } from './scene/grafikkfart';
import { Himmel } from './scene/himmel';
import { Skinn } from './scene/skinn';
import { Vaer } from './scene/vaer';
import { Samfunn } from './samfunn';
import { plukkbart } from './plukkbart';
import { Samspill } from './samspill';
import type { Annen } from './nett/andre';
import type { AndresTeig, Nett } from './nett/nett';
import { Funnene, KISTENAER } from './scene/funn';
import { Hulemunner } from './scene/hulemunner';
import { Hulene, SUPPE } from './hulene';
import { Krims, type Slaatt } from './krims';
import { glemKrims } from './scene/krims';
import { Tyven } from './hendelser/tyven';
import { huleprover } from './scene/hule';
import { glemRygg, type Romscene } from './scene/rygg';
import { Haugen, type Haugmaal } from './haug';
import { Borghild } from './hendelser/haugen';
import { Perpost } from './hendelser/perpost';
import { Bryllup } from './bryllup';
import { bukken } from './regler/bukk';
import { Brutroll } from './brutroll';
import { Brutrollet } from './hendelser/brutrollet';
import { Aasene } from './hendelser/aasene';
import { Elva } from './hendelser/elva';
import { Svartboka } from './hendelser/svartboka';
import { Jon } from './hendelser/jon';
import { Huset } from './hendelser/huset';
import { Tomtebesok, Vakthjelp } from './hendelser/besok';
import { Jobber } from './hendelser/jobb';
import { Rothula } from './hendelser/rothula';
import type { Fortelling } from './hendelser/fortelling';
import { Skogen } from './hendelser/skogen';
import { glemBrua } from './scene/brua';
import { glemBryllup } from './scene/bryllup';
import { Oye } from './scene/frisikt';
import { Forberedelser } from './forbered';
import { Kongesal } from './kongesal';
import { dyrestoff } from './scene/dyremodeller';
import { rideprover } from './scene/rideflokk';
import { Skattene } from './scene/skatter';
import { Klynge } from './scene/klynge';
import { Blikk, ruver } from './scene/blikk';
import { Kamera, ROLIG, UTE, type Kameraverden } from './scene/kamera';
import { Kropp } from './kropp';
import { Terreng } from './scene/land';
import { Bakketing } from './scene/bakketing';
import { Flokk } from './scene/monstre';
import { Sil, rekkefolge, settSyn, syn } from './scene/syn';
import { LOVFARGE, Natur, erTre } from './scene/natur';
import { skiltet } from './scene/teiger';
import { urolig } from './brukspill';
import { borgloft } from './regler/borgplan';
import { sperretUte } from './regler/murer';
import { seBruk, truffet, type Vist } from './seer';
import { eid, harSaaGod, taPaa, verdien, type Utstyrsplass, stilFor } from './regler/neste';
import {
    KLAERNE,
    reparer,
    slit,
    slitAvFall,
    virkning,
    type Reparasjon,
    type Slitedel,
} from './regler/slitasje';
import { klespris } from './regler/utseende';
import { Tavle, type Vindu, gruppen, type Vinduslag } from './stand';
import { vinket } from './maalene';
import { Motvern } from './motvern';
import { Aktive } from './aktiv';
import { BAKLENGS, Front } from './front';
import { Styring, forGammelt, type Trykk } from './styring';
import { Tallene } from './tallene';
import { Fiendelapper } from './scene/fiendelapper';
import { Navnelapper, navngi } from './scene/navnelapper';
import { overSkiltet } from './scene/skilt';
import { bysted, enSom, HJELPERE } from './regler/byfolk';
import { Morgen } from './scene/morgen';
import { Villmark } from './villmark';
import { BYMIDT, NYBY, nybyUtenGress, utAvByen } from './regler/nyby';
import { elvFraByen } from './regler/kart';
import { Nyby } from './scene/nyby';

/** Så lenge er et rom du har tømt, tomt når du kommer tilbake til hula. */
const TOMTROM = 480;
/** Så langt unna når du stigen når du ser mot den. */
const STIGENAER = 3.6;
type Falne = { rom: number; dyr: Kryp['dyr']; naar: number };
export type HuleRunde = {
    h: Hule;
    scene: Romscene;
    tatt: Set<string>;
    /** Når du tømte hvert rom. */
    tomt: Map<number, number>;
    falne: Falne[];
    dypest: number;
    seer: (ax: number, az: number, bx: number, bz: number) => boolean;
    veien: (ax: number, az: number, bx: number, bz: number, r: number) => { x: number; z: number };
};
export type Bruk = { tekst: string; gjor: () => void } | null;
const PLASS = new T.Vector3();

const HVOR: Record<Land | 'hav', string> = {
    dal: 'i Dalen',
    skog: 'i Storskogen',
    kyst: 'på Kysten',
    fjell: 'på Fjellet',
    ild: 'i Ildlandet',
    taake: 'i Tåkelandet',
    hav: 'ute ved havet',
};
const EGET = new T.Color();
/** Fargene på flisene som spruter når du hakker. */
const FLIS: Partial<Record<Ting['slag'], string[]>> = {
    leire: ['#cf7a55', '#e0906a'],
    kobber: ['#e88a4c', '#8d8078', '#4f9d89'],
    jern: ['#a65a38', '#aeb7c6', '#5c5a66'],
    varmestein: ['#ff7a28', '#ffc24a', '#3b3134'],
    stjernemalm: ['#9ffff0', '#b8a4ff', '#4b4562'],
    edelstein: ['#ffa3c0', '#96f0c4', '#7d7380'],
    is: ['#d9f3fc', '#8fd0ee', '#ffffff'],
};
/** «plank», eller «3 ting», til knappen som tar opp det som ligger der. */
const hvaLigger = (innhold: Sekk) => {
    const slag = [...new Set(innhold.flatMap((p) => (p ? [p.t] : [])))];
    return slag.length === 1 ? TING[slag[0]].navn.toLowerCase() : `${slag.length} ting`;
};

export class Spill {
    readonly scene = new T.Scene();
    tegner!: T.WebGLRenderer;
    /** Alt som skal til for å gjøre verden om til et bilde. */
    grafikk!: Grafikk;
    readonly bildevalg: Bildevalg;
    /** Teksturene i alt som er bygd, og i bakken. */
    private emner!: T.WebGLArrayRenderTarget;
    readonly kamera = new Kamera();
    readonly blikk = new Blikk();
    styring!: Styring;
    /** Hvilken vei du er vendt når musa og tastene styrer. */
    readonly front = new Front();
    himmel!: Himmel;
    vaer!: Vaer;
    terreng!: Terreng;
    natur!: Natur;
    by!: By;
    folk!: Folk;
    /** Ser etter om hodet ditt synes. */
    private oye!: Oye;
    flokk!: Flokk;
    effekter!: Effekter;
    fiender!: Fiender;
    samfunn!: Samfunn;
    readonly bygging = new Bygging(this);
    fiske!: Fiske;
    leirer!: Leirer;
    readonly bakhold = new Bakholdene(this);
    gruvene!: Gruvene;
    festningene!: Festningene;
    smellring!: Smellring;
    private blomsterspor!: Blomsterspor;
    private isflak!: Isflak;
    apning!: Apning;
    baatturen!: Baatturen;
    oya!: Oya;
    /** De ville dyrene som kan temmes. */
    temming!: Temming;
    falk!: Falk;
    dagen!: Dagen;
    mestrene!: Mestrene;
    gardene!: Gardene;
    lysene!: Lysene;
    readonly feiring = new Feiring(this);
    readonly nivaafest = new Nivaafest(this);
    readonly lager = new Lager(this);
    /** Spilles det med fingrene? */
    beroring = false;
    funn!: Funnene;
    /** Pynten: det du aldri mister, og det du har på deg. */
    skatter!: Skattene;
    readonly hulene = new Hulene(this);
    readonly kongesal = new Kongesal(this);
    /** Hula til Kong Krimskrams, og tyven i byen som fører deg dit. */
    readonly krims = new Krims(this);
    readonly haug = new Haugen(this);
    readonly tyven = new Tyven(this);
    readonly borghild = new Borghild(this);
    /** Bryllupet: inne i berget, og Per Post ute. */
    readonly bryllup = new Bryllup(this);
    readonly perpost = new Perpost(this);
    /** Trollbrua: natta du passer den, og trollet ute. */
    readonly brutroll = new Brutroll(this);
    readonly brutrollet = new Brutrollet(this);
    /** Oppdragene på Skogkanten. */
    readonly skogen = new Skogen(this);
    readonly aasene = new Aasene(this);
    readonly elva = new Elva(this);
    readonly svartboka = new Svartboka(this);
    readonly jon = new Jon(this);
    /** Huset til Rusk som forsvant, og enden på tråden nede i Rothulen. */
    readonly huset = new Huset(this);
    readonly rothula = new Rothula(this);
    /** Basene med egen historie, etter navnet i `bok.id`. */
    readonly historier: Record<string, Fortelling<string>> = {
        aas: this.aasene as unknown as Fortelling<string>,
        svart: this.svartboka as unknown as Fortelling<string>,
        elv: this.elva as unknown as Fortelling<string>,
        hus: this.huset as unknown as Fortelling<string>,
    };
    /** Prøvene der mesteren er ute i landet og trenger deg. */
    readonly jobber = new Jobber(this);
    /** Vaktene til Sigrun, som slåss sammen med deg, og Tyra, som kommer på besøk på tomta. */
    readonly vakthjelp = new Vakthjelp(this);
    readonly tomtebesok = new Tomtebesok(this);
    private historiene = [
        ...Object.values(this.historier),
        ...this.jobber.liste,
        this.vakthjelp,
        this.tomtebesok,
    ] as Fortelling<string>[];
    /** Det dere gjør sammen: reise opp en venn, felle et tre i lag, og gleden etterpå. */
    readonly samspill = new Samspill(this);
    /** Mørkvard i grått. Bare med ?by=ny. */
    nyby: Nyby | null = null;
    /** Det som lever og skjer mellom stedene. */
    villmark!: Villmark;
    private morgen!: Morgen;
    munner!: Hulemunner;
    /** Alt med rette vegger i nærheten: byen, stedet du er ved, og teigene. */
    vegger!: Vegg[];
    /** Alt du kan stå på eller støte borti utenom bakken: gulv, trapper, tak, heller og tårn. */
    readonly hoyder = new Hoyder();
    tall!: Tallene;
    /** Navnene over hodet på folk og over stedene i byen. */
    lapper!: Navnelapper;
    private fiendelapper!: Fiendelapper;
    readonly tavle = new Tavle();
    readonly ute = new T.Group();
    jeg!: Figur;
    readonly sp: Spiller;
    stoffer!: Stoffer;
    private uteStoffer!: Stoffer;
    hule: HuleRunde | null = null;
    /** Spilltid i sekunder. */
    naa = 0;
    nede = 0;
    usaarbar = 0;
    /** Sekunder igjen ingen kan se deg eller skade deg etter at du kom til et nytt sted. Tida går bare når
     * du ser bildet og kan styre. */
    trygg = 0;
    byliv!: Byliv;
    /** Dyrene som står i stallen til Ragna. */
    private staldyr!: Staldyr;
    /** Folk i byen som går i utstyret du kan lage. */
    vakter!: Vakter;
    grensevakt!: Grensevakt;
    private readonly lydbilde = new Lydbilde(this);
    private beboere: { f: Figur; mx: number; mz: number; vent: number }[] = [];
    private lys: T.PointLight[] = [];
    private skinn!: Skinn;
    private lykt = new T.PointLight('#ffd9a0', 0, 19, 1.3);
    private ramme = 0;
    private sist = 0;
    /** Så mange piksler verden tegnes i, per piksel på siden. */
    skala = 1;
    private maksSkala!: number;
    private fart!: Fartsvakt;
    kort!: Kortmaaler;
    /** Skyggene tegnes bare i hvert tredje bilde når maskinen strever. */
    private spar = 0;
    hoy!: boolean;
    readonly rydd: (() => void)[] = [];
    private rnd = lagTilfeldig(81273);
    readonly kropp = new Kropp(this);
    frys = 0;
    /** Kort sakte film etter det siste slaget mot noe stort, i ekte sekunder. */
    private sakte = 0;
    siden = 9;
    slagpaa: 'kryp' | 'ting' | 'luft' = 'luft';
    private ting: Ting | null = null;
    private skatt: Skatt | null = null;
    /** Klokka eller statuen du slår på i hula til Kong Krimskrams. */
    private slaatt: Slaatt | Haugmaal | null = null;
    private skattliv = new Map<string, number>();
    /** Lagres sammen med eleven, så en mistet sekk ligger der også når siden lastes på nytt. */
    get hauger(): Haug[] {
        return (this.sp.hauger ??= []);
    }
    private set hauger(l: Haug[]) {
        this.sp.hauger = l;
    }
    private haugM!: Bakketing;
    private bruk: Bruk = null;
    private ildtid = 0;
    siktpunkt = { x: 0, z: 0 };
    private sted = -1;
    private stedsjekk = 0;
    private lagres = 0;
    rgn = lagTilfeldig(Date.now() % 1e6);
    lagre: (() => void) | null = null;
    /** Forbindelsen til de andre. Uten den spiller du alene. */
    nett: Nett | null = null;
    /** Da du sist kastet noe selv. Ilden til andre skader deg bare i Tåkelandet. */
    private egetKast = -99;
    /** Da Glokallen sist satte fyr på gulvet. Den ilden skader alle. */
    sjefsild = -99;

    /**
     * Bygger verden i biter og puster mellom dem, så siden kan svare på «Spill» mens det står på. Et svar fra
     * `bygg` som er et løfte, venter vi på: da lager skjermkortet et program.
     */
    static async lag(
        el: HTMLCanvasElement,
        overlegg: HTMLElement,
        sp: Spiller,
        w: Verden,
        bildevalg: Bildevalg
    ) {
        const s = new Spill(sp, bildevalg);
        for (const vent of s.bygg(el, overlegg, w)) {
            await vent;
            await pust();
        }
        return s;
    }
    private constructor(sp: Spiller, bildevalg: Bildevalg) {
        this.sp = sp;
        this.bildevalg = bildevalg;
    }
    private *bygg(el: HTMLCanvasElement, overlegg: HTMLElement, w: Verden) {
        const { sp, bildevalg } = this;
        const niva_ = nivaAv(bildevalg),
            hoy = (this.hoy = niva_ > 0);
        const g = (this.tegner = new T.WebGLRenderer({
            canvas: el,
            // Kantene glattes i bildet av verden, ikke på selve lerretet.
            antialias: false,
            powerPreference: 'high-performance',
        }));
        // Å spørre skjermkortet om hvert program ble riktig, stopper alt til svaret er her.
        g.debug.checkShaderErrors = import.meta.env.DEV;
        g.setOpaqueSort(rekkefolge);
        g.shadowMap.enabled = true;
        g.shadowMap.type = T.PCFSoftShadowMap;
        g.toneMapping = T.NeutralToneMapping;
        g.toneMappingExposure = 1.02;
        // På en telefon er hver piksel på siden to-tre på skjermen. Enkel får også bli skarpere der, når det går lett.
        this.maksSkala = [1.5, 1.6, 1.6, 2, 2][niva_];
        const { skarphet: fast } = this.finvalg;
        this.fart = this.nyFartsvakt();
        this.kort = new Kortmaaler(g);
        const skarp = Math.min(devicePixelRatio, this.maksSkala);
        this.skala = fast
            ? fast * skarp
            : klem(
                  hentSkala(bildevalg) ??
                      // Enkel begynner aldri skarpere enn siden. Fartsvakta slipper til flere piksler etter hvert.
                      forsteSkala(
                          bildevalg,
                          innerWidth * innerHeight,
                          niva_ ? skarp : Math.min(skarp, 1)
                      ),
                  0.55,
                  skarp
              );
        settKvalitet(niva_, this.finvalg);
        g.toneMapping = T.AgXToneMapping;
        g.toneMappingExposure = STIL.eksponering;
        yield;
        this.emner = lagEmner(g);
        this.himmel = new Himmel(this.scene, hoy ? 2048 : 1024);
        this.himmel.stemning = this.finvalg.stemning / 100;
        this.grafikk = new Grafikk(g, this.scene, this.kamera.c, this.himmel);
        this.scene.add(this.ute, this.lykt);
        this.vaer = new Vaer(this);
        yield;
        this.terreng = new Terreng(this.ute, hoy);
        yield;
        this.natur = new Natur(this.ute, hoy, g);
        yield;
        yield this.natur.varm();
        this.by = new By(this.ute);
        this.natur.byGress = (x, z) => this.by.gress(x, z);
        this.natur.brostein = (x, z) =>
            (NYBY.paa && nybyUtenGress(x, z, elvFraByen)) || paaKaia(x, z);
        // Blokker, veltede stammer og kjemper kan du klatre i og stå på.
        this.natur.settFormer = (n, f) => this.hoyder.sett(n, f);
        this.natur.knak = (t) =>
            lyd('knak', klem(1.1 - Math.hypot(t.x - this.jeg.x, t.z - this.jeg.z) / 60, 0, 1));
        yield;
        this.folk = new Folk(this.scene);
        this.oye = new Oye(this.scene, g.getContext() as WebGL2RenderingContext, this.kamera.c);
        this.rydd.push(() => this.oye.dispose());
        this.flokk = new Flokk(this.scene, !hoy);
        this.effekter = new Effekter(this.scene, (x, z) => this.gulv(x, z));
        this.haugM = new Bakketing(this.scene);
        this.lapper = new Navnelapper(overlegg, this.hoyder);
        this.folk.vist = (f) => this.lapper.figur(f);
        // Navnene på stedene i byen. Når du står ved døra, holder det med den som jobber der.
        for (const q of this.by.skilt)
            this.lapper.fast({
                id: `sted:${q.id}`,
                navn: bysted(q.id)!.navn,
                slag: 'sted',
                langt: 58,
                naer: 5,
                ...overSkiltet(q),
            });
        this.fiendelapper = new Fiendelapper(overlegg);
        this.tall = new Tallene(overlegg);
        this.stoffer = this.uteStoffer = new Stoffer((x, z) => this.gress(x, z));
        this.fiender = new Fiender(this);
        yield;
        this.samfunn = new Samfunn(this, w);
        fornyMaal(sp);
        fornyRidedyr(sp);
        godkjennGamle(sp);
        yield;
        this.gardene = new Gardene(this);
        this.lysene = new Lysene(this);
        this.gamleSekker();
        this.tavle.travelt = () => urolig(this);
        this.tavle.rolig = () => nykommer(this.sp);
        this.tavle.faarSkatt = () => this.skatter.opptatt;
        yield;
        this.apning = new Apning(this);
        this.baatturen = new Baatturen(this);
        yield;
        this.oya = new Oya(this, overlegg);
        yield;
        this.temming = new Temming(this);
        this.falk = new Falk(this);
        this.fiske = new Fiske(this);
        this.leirer = new Leirer(this);
        this.gruvene = new Gruvene(this);
        this.festningene = new Festningene(this);
        this.smellring = new Smellring(this.scene);
        this.blomsterspor = new Blomsterspor(this);
        this.isflak = new Isflak(this);
        for (const k of [{ x: 22.4, z: 306.9 }, ENGA]) this.natur.rydd(k.x, k.z, 7);
        yield;
        this.funn = new Funnene(this);
        yield;
        this.munner = new Hulemunner(this, this.ute);
        this.villmark = new Villmark(this);
        this.morgen = new Morgen(this, this.by.piper);
        this.dagen = new Dagen(this);
        this.mestrene = new Mestrene(this);
        this.vegger = this.by.vegger;
        this.hoyder.sett('by', this.by.former);
        yield;
        this.byliv = new Byliv(this.ute, this.by, bakke(0, 0));
        this.staldyr = new Staldyr(this, this.by.stallen);
        this.vakter = new Vakter(this.by.portene, bakke(0, 0));
        this.grensevakt = new Grensevakt(this.ute);
        this.hoyder.sett('grensevakt', { flater: [], vegger: this.grensevakt.vegger });
        this.grensevakt.si = (t, f) => this.tall.vis(t, f.x, f.y + 2.35, f.z, 'tale', 1, 5, f);
        // Hvert lys koster på alt som tegnes, så svake maskiner får to, og lykta i hula er ett av dem.
        for (let i = 0; i < (hoy ? 5 : 1); i++) {
            const l = new T.PointLight('#ffb45e', 0, 17, 1.6);
            this.lys.push(l);
            this.scene.add(l);
        }
        this.grafikk.lamper = [...this.lys, ...this.effekter.brann];
        this.skinn = new Skinn(this.scene);
        this.rydd.push(() => this.skinn.dispose());
        this.jeg = nyFigur(elevUtseende(sp.utseende));
        this.jeg.utstyr = sp.utstyr;
        this.skatter = new Skattene(this);
        this.folk.oye = this.kamera.c.position;
        this.folk.selv = this.jeg;
        if (!hoy) {
            this.folk.langt = 19;
            this.folk.enkel = true;
            syn.minst = 0.005;
        }
        Klynge.skarphet = hoy ? 1 : 0.5;
        // En ny elev ser rett på Tora, så det første skrittet går i riktig retning.
        const { tora } = OYSTED;
        // Mørkvard er ny. Sto du eller sekken din der det nå er et hus, flyttes dere ut i gata.
        for (const q of [sp, ...this.hauger.filter((h) => !h.hule)]) {
            const ut = utAvByen(q.x, q.z, elvFraByen);
            if (ut) Object.assign(q, ut);
        }
        yield;
        // Står du alt i byen, bygges hele byen nå, så ingen vegger dukker opp rundt deg etterpå.
        if (NYBY.paa && Math.hypot(sp.x - BYMIDT.x, sp.z - BYMIDT.z) < 450) {
            this.nyby = new Nyby(this);
            this.nyby.fortsett();
        }
        this.flyttTil(
            sp.x,
            sp.z,
            this.erNy ? Math.atan2(tora.x - sp.x, tora.z - sp.z) : NYBY.prove ? -0.95 : Math.PI
        );
        // Sluttet du på ei brygge eller ei bru, står du oppå den igjen, ikke i vannet under.
        yield;
        this.oya.begynn();
        const vann = vannflate(sp.x, sp.z),
            golv = this.hoyder.stotte(sp.x, sp.z, vann + 7, 0);
        if (golv !== null && golv > this.jeg.y && this.gulv(sp.x, sp.z) < vann + 1)
            this.jeg.y = golv;
        if (this.erNy) this.nyMorgen();
        yield;
        for (let i = 0; i < 14; i++) {
            const f = nyFigur(tilfeldigUtseende(this.rnd)),
                s = this.by.soner[2 + (i % 9)];
            navngi(f, enSom(f.hode, i * 7 + 2));
            f.x = s.x + this.rnd() * 6 - 3;
            f.z = s.z + this.rnd() * 6 - 3;
            if (Math.hypot(f.x - sp.x, f.z - sp.z) < 9) f.z -= 14;
            this.beboere.push({ f, mx: f.x, mz: f.z, vent: this.rnd() * 5 });
        }
        this.styring = new Styring(
            el,
            (t) => this.trykk(t),
            (x, y) => this.bygging.trykkI(x, y),
            () => !!this.bygging.valgt,
            () => this.harMaal(),
            (x, y, finger) => {
                const v = truffet(this, x, y, finger);
                if (v) this.sePaa(v);
                return !!v;
            },
            () => this.tavle.sett({ trackpad: this.styring.trackpad })
        );
        this.tavle.sett({ trackpad: this.styring.trackpad });
        const passe = () => this.passe();
        window.addEventListener('resize', passe);
        // Mister vi skjermkortet på Høy eller Ultra, var det for mye. Da begynner vi igjen med Vanlig.
        const mistet = (e: Event) => {
            e.preventDefault();
            if (this.grafikk.rik) this.byttBilde('vanlig');
        };
        el.addEventListener('webglcontextlost', mistet);
        demp(this.tavle.s.demp);
        dempMusikk(this.tavle.s.utenMusikk);
        const lydstart = () => {
            startLyd();
            // Den som vil i gang, slipper å vente på kameraet.
            this.kamera.landNaa();
        };
        window.addEventListener('pointerdown', lydstart);
        window.addEventListener('keydown', lydstart);
        this.rydd.push(() => {
            window.removeEventListener('resize', passe);
            el.removeEventListener('webglcontextlost', mistet);
            window.removeEventListener('pointerdown', lydstart);
            window.removeEventListener('keydown', lydstart);
        });
        this.passe();
        this.tavle.sett({ klar: true });
    }
    /** Bygger landet rundt eleven med en gang. Til når du flyttes langt, og må ha det under føttene. */
    varm() {
        for (const _ of this.landet({ ms: 60 }));
    }
    /** Landet rundt eleven i biter på rundt `del.ms`, så siden kan svare imellom. */
    private *landet(del: { ms: number }) {
        const { x, z } = this.jeg,
            [mx, mz] = this.midten();
        let flest = 0;
        for (let i = 0; i < 400; i++) {
            const igjen = this.terreng.oppdater(mx, mz, del.ms, 1.6);
            if (!igjen) break;
            flest = Math.max(flest, igjen);
            meldLasting(0.1 + 0.5 * (1 - igjen / flest), 'Tegner fjell og daler', 0.6);
            yield;
        }
        meldLasting(0.6, 'Planter skogen', 0.67);
        yield;
        this.natur.oppdater(x, z, del.ms * 2);
        meldLasting(0.67, 'Bygger gårdene', 0.72);
        yield;
        if (this.samfunn.steder.oppdater(x, z, this.samfunn.w))
            this.hoyder.sett('sted', this.samfunn.steder.former);
        this.samfunn.visTeiger();
        this.nyeVegger();
    }
    /** Der bakken må være finest. På vei inn over landet er det mellom kameraet og der det lander. */
    private midten(): [number, number] {
        const c = this.kamera.c.position,
            j = this.jeg;
        return this.kamera.flyr ? [(c.x + j.x) / 2, (c.z + j.z) / 2] : [c.x, c.z];
    }
    /* ---------- verden akkurat nå, ute eller i hula ---------- */
    gulv = (x: number, z: number) => (this.hule ? gulvI(this.hule.h, x, z) : gulv(x, z));
    kolliderer = (p: { x: number; z: number }, r: number, y?: number) => {
        if (this.hule) {
            kolliderI(this.hule.h, p, r);
            for (const s of this.hule.h.skatter)
                if (!this.hule.tatt.has(s.id)) rundt(p, s.x, s.z, 0.6 + r);
            for (const q of this.hule.h.pynt)
                if (
                    q.slag === 'soyle' ||
                    q.slag === 'baal' ||
                    q.slag === 'stige' ||
                    q.slag === 'totem'
                )
                    rundt(p, q.x, q.z, (q.slag === 'soyle' ? 1.05 * q.s : 0.55) + r);
            this.kongesal.skyvUt((x, z, m) => rundt(p, x, z, m + r));
            this.krims.skyvUt((x, z, m) => rundt(p, x, z, m + r));
            this.haug.skyvUt((x, z, m) => rundt(p, x, z, m + r));
            this.bryllup.skyvUt((x, z, m) => rundt(p, x, z, m + r));
            this.brutroll.skyvUt((x, z, m) => rundt(p, x, z, m + r));
            return;
        }
        const bunn = y ?? bakke(p.x, p.z);
        skyvUt(this.vegger, p, r, y);
        this.hoyder.skyvUt(p, r, bunn);
        this.natur.kolliderer(p.x, p.z, r, p, y);
        this.borghild.skyvUt(p, r);
        this.perpost.skyvUt(p, r);
        this.brutrollet.skyvUt(p, r, bunn);
        this.skogen.skyvUt(p, r);
        for (const h of this.historiene) h.skyvUt(p, r);
    };
    private kameraverden: Kameraverden = {
        hoyder: this.hoyder,
        skyvUt: (p, r, y) => {
            this.hoyder.skyvUt(p, r, y, 0.6);
            this.natur.kolliderer(p.x, p.z, r, p, y);
        },
        iSteinen: (x, y, z) => {
            const over = y - bakke(x, z),
                loft = borgloft(x, z);
            return iSteinen(x, z, over) || (loft > 0 && over < loft + 0.2);
        },
    };
    /** Støv fra føttene, i fargen til det du går på. */
    stov(x: number, y: number, z: number, n: number) {
        const vei = !this.hule && veiVed(x, z).d < 4;
        this.effekter.sprut(
            x,
            y + 0.06,
            z,
            n < 3 ? n * 2 : n,
            vei || this.hule || y > bakke(x, z) + 0.4 ? '#cbb68f' : '#a9cf6a',
            { fart: 0.8 + n * 0.14, opp: 1.2 + n * 0.1, s: 0.12 + n * 0.006, g: 4, liv: 0.45 }
        );
    }
    /** Vind som løfter glidevingen, i meter i sekundet. Null der lufta er stille. */
    oppdrift(x: number, y: number, z: number) {
        return this.loft.reduce(
            (a, o) => (Math.hypot(o.x - x, o.z - z) < o.r && y < o.topp ? Math.max(a, o.v) : a),
            0
        );
    }
    /** Steder der varm luft stiger. */
    readonly loft: { x: number; z: number; r: number; topp: number; v: number }[] = [];
    private meter: Record<string, number> = {};
    /** Teller meter og gir litt trening i Klatre for hver femtiende. */
    gaMeter(hva: string, m: number) {
        const n = (this.meter[hva] ?? 0) + m;
        this.meter[hva] = n % 50;
        if (n < 50) return;
        gjor(this.sp, hva, 50);
        this.gaXpStille('klatre', 4);
    }
    private W = new Float32Array(6);
    private gress(x: number, z: number) {
        if (Math.hypot(x, z) < BYRADIUS + 3 || veiVed(x, z).d < 3.4) return false;
        if (NYBY.paa && nybyUtenGress(x, z, elvFraByen)) return false;
        const e = elvVed(x, z);
        if (e.d < e.bred + 2) return false;
        const w = markI(x, z, this.W);
        return w[0] + w[1] + w[2] * 0.6 > 0.5;
    }
    /** Hvor mange monstre det er i et område. 1 er vanlig. */
    trykkVed(x: number, z: number) {
        return this.samfunn.trykkVed(x, z);
    }
    /** Landet rundt et rom som ligger ute i det: trollryggen og trollbrua. */
    get fjernt() {
        return this.haug.fjern ?? this.brutroll.fjern;
    }
    get farten() {
        return this.nede > 0 ? 0 : Math.hypot(this.kropp.v.x, this.kropp.v.z);
    }
    /** Hvor mye du høres. Den som hakker i stein og tre, bråker like mye som den som løper. */
    get braak() {
        return this.jeg.slag >= 0 && this.slagpaa === 'ting' ? 6 : this.farten;
    }
    get fartsretning() {
        return Math.atan2(this.kropp.v.x, this.kropp.v.z);
    }
    nyeVegger() {
        this.vegger = [...this.by.vegger, ...this.samfunn.vegger];
    }
    /** Et troll eller en kjempe faller: verden holder pusten et øyeblikk, så du rekker å se det. */
    sisteSlag(k: Kryp) {
        const j = this.jeg,
            stor = ruver(k),
            dx = k.x - j.x,
            dz = k.z - j.z,
            d = Math.hypot(dx, dz) || 1;
        if (stor < 0.9 || d > 16 || this.nede > 0) return;
        const kjempe = erHulesjef(k);
        this.frys = Math.max(this.frys, kjempe ? 0.16 : 0.12);
        if (!ROLIG.matches) this.sakte = kjempe ? 1.1 : 0.6;
        this.kamera.dytt(dx / d, 0, dz / d, kjempe ? 0.36 : 0.24);
        this.kamera.drag(kjempe ? -9 : -6);
        this.effekter.sprut(
            k.x,
            this.gulv(k.x, k.z) + ARTER[k.dyr].r * (k.stor ?? 1) + 0.6,
            k.z,
            kjempe ? 60 : 34,
            ['#ffffff', '#ffe9a8', '#ffb23f'],
            { fart: kjempe ? 11 : 8, opp: 6, s: 0.2, liv: 0.8, g: 6, spred: 1.2, glo: true }
        );
        lyd('hardt', 1);
    }
    drepte(k: Kryp) {
        slo(this.sp);
        if (this.nede <= 0 && kan(this.sp, 'livsgnist')) this.metthet = Math.max(this.metthet, 12);
        this.samfunn.drepte(k);
        this.skogen.drepte(k);
        // Storebukken faller lenge før han er regnet som slått. Se iElva i brutroll.ts.
        if (k.verv !== 'bruse') this.sisteSlag(k);
        this.andreDrepte(k);
        if (!this.hule) return;
        if (erHulesjef(k)) this.kjempenFalt(k);
    }
    /** Noen i hula falt, for deg eller for en venn. Vi husker det, så de ikke står der når du blir alene. */
    andreDrepte(k: Kryp) {
        if (!this.hule) return;
        const rom = romVed(this.hule.h, k.hx, k.hz);
        this.hule.falne.push({ rom: rom.i, dyr: k.dyr, naar: this.naa });
        if (
            !this.fiender.liste.some(
                (q) => q !== k && q.t !== 'dod' && romVed(this.hule!.h, q.hx, q.hz) === rom
            )
        ) {
            // Faller to i samme smell, er det nok å si det én gang.
            const nytt = this.naa - (this.hule.tomt.get(rom.i) ?? -9) > 3;
            this.hule.tomt.set(rom.i, this.naa);
            if (nytt && !erHulesjef(k)) this.tavle.si('Rommet er tomt', 'god');
            this.hulene.pek(rom.i);
        }
    }
    private kjempetid = -99;
    /** Kjempa i hula er slått. Svarer med navnet. Er dere flere, kan tjeneren si fra også til den som var falt. */
    kjempenFalt(p: { x: number; z: number } = this.jeg) {
        const sted = this.hule?.h.sted,
            navn = sted?.sjef?.navn ?? ARTER.kjempe.navn;
        if (this.naa - this.kjempetid < 20 || !this.hule) return navn;
        this.kjempetid = this.naa;
        const slo = `kjempe:${sted?.id ?? 'dal'}`;
        gjor(this.sp, slo);
        // Beviset på at du klarte det: kappa kommer på med en gang.
        this.skatter.her(slo, 2.6);
        this.krims.falt(p);
        this.haug.slaatt();
        this.bryllup.falt(p);
        this.tavle.sett({ sjef: null });
        this.tavle.nyttSted(
            `${navn} er slått`,
            sted ? 'Den store kista er din' : 'Hodet hans henger du på veggen hjemme'
        );
        lyd('seier');
        for (let i = 0; i < 5; i++)
            this.effekter.sprut(
                p.x,
                this.gulv(p.x, p.z) + 1 + i,
                p.z,
                24,
                ['#ffcf4a', '#8fe0ff', '#ff8a3c', '#ffffff'],
                { fart: 8, opp: 9, s: 0.26, liv: 1.8, glo: true }
            );
        return navn;
    }
    /* ---------- skjerm og løkke ---------- */
    /** Størrelsen på bildet. Å spørre sida om den i hvert bilde får den til å regne ut alt på nytt. */
    private bredde = 1;
    private hoyden = 1;
    passe() {
        const el = this.tegner.domElement,
            b = el.clientWidth || innerWidth,
            h = el.clientHeight || innerHeight;
        this.bredde = b;
        this.hoyden = h;
        const { tegner, grafikk } = this,
            skarp = Math.min(devicePixelRatio, this.maksSkala),
            tett = grafikk.egetBilde ? skarp : this.skala,
            { value: flate } = felles.flate;
        this.skala = Math.min(this.skala, skarp);
        // Lerretet lages på nytt når det får et mål, også når det er det samme som før.
        if (el.width !== Math.floor(b * tett) || el.height !== Math.floor(h * tett)) {
            tegner.setPixelRatio(tett);
            tegner.setSize(b, h, false);
        }
        tegner.getDrawingBufferSize(flate);
        grafikk.storrelse(b * this.skala, h * this.skala, flate.x);
        this.kamera.c.aspect = b / h;
        this.kamera.vid = klem(56 * Math.pow(1.15 / (b / h), 0.32), 54, 78);
        this.kamera.c.updateProjectionMatrix();
    }
    private erKlar!: () => void;
    /** Løses når verden kan tegnes, og eleven kan gå inn i boka. */
    readonly klar = new Promise<void>((ja) => (this.erKlar = ja));
    /**
     * Bygger landet og gjør skjermkortet klart mens boka alt er åpen. Resten av programmene lages mens eleven
     * velger hår og klær.
     */
    async klargjor() {
        const f = (this.forhaand = new Forhaand(
            this.tegner,
            this.scene,
            this.kamera.c,
            () => this.grafikk.maal
        ));
        this.rydd.push(() => f.dispose());
        const del = { ms: 22 },
            programmer = f.begynn();
        for (const _ of this.landet(del)) {
            const fra = performance.now();
            programmer.next();
            await pust();
            if (this.slutt) return;
            // Bruker nettleseren lang tid på å tegne siden, tar vi like lang tid til landet.
            del.ms = klem(performance.now() - fra, 22, 90);
        }
        meldLasting(0.72, 'Blander fargene', 0.85);
        // Hvert program er ett lite steg, så streken kryper videre mens skjermkortet jobber.
        for (const _ of programmer) {
            meldLasting(0.72 + 0.12 * (1 - f.igjen()));
            await pust();
        }
        if (this.slutt) return;
        meldLasting(0.85, 'Tenner lyset', 0.99);
        // Alt legges ut som til et vanlig bilde, så vi vet hva som synes.
        this.grafikk.venter = true;
        this.steg(0);
        this.tegn(0);
        await f.synlig((del) => meldLasting(0.85 + 0.14 * del));
        if (this.slutt) return;
        this.grafikk.venter = false;
        await this.forsteBilde();
        if (this.slutt) return;
        this.start();
        meldLasting(1, 'Ferdig', 1);
        this.erKlar();
        this.forbered.begynn();
        await pust();
        // Det som ikke finnes ennå, men snart kommer: hulene, dyrene, lyktene om natta og møblene.
        await f.resten([
            ...huleprover(),
            prove(dyrestoff()),
            ...rideprover(),
            ...this.folk.prover(),
            ...this.villmark.kjemper.prover(),
            prove(stoff({}, 'mobel')),
            prove(stoff({ transparent: true, depthWrite: false })),
        ]);
    }
    /**
     * Det første bildet legger alle former og teksturer i skjermkortet, og tar mange ganger så lang tid som de
     * neste. Vi tar det i biter, så siden kan svare på «Spill» imellom. Sløret ligger over lerretet imens.
     */
    private async forsteBilde() {
        const alle: T.Object3D[] = [];
        this.scene.traverseVisible((o) => {
            const q = o as Partial<T.Mesh & T.Points & T.Sprite>;
            if (q.isMesh || q.isPoints || q.isSprite) alle.push(o);
        });
        for (const o of alle) o.visible = false;
        const n = Math.ceil(alle.length / 8) || 1;
        for (let i = 0; i < alle.length && !this.slutt; i += n) {
            for (const o of alle.slice(i, i + n)) o.visible = true;
            this.tegn(0);
            await pust();
        }
    }
    private forhaand: Forhaand | null = null;
    readonly forbered = new Forberedelser(this);
    /** Legger formene i skjermkortet før de skal synes, noen få i hvert bilde. */
    lastOpp(rot: T.Object3D) {
        this.forhaand?.lastOpp(rot);
    }
    /** Er noe som vil deg vondt, nærmere enn dette? */
    fiendeNaer(d: number) {
        const j = this.jeg;
        return this.fiender.liste.some(
            (k) => k.t !== 'dod' && Math.hypot(k.x - j.x, k.z - j.z) < d
        );
    }
    private maaler = false;
    /** Måler hva bildet koster her og nå (maaling.ts). Bare fra ?fart. */
    private async maalFart(si: (tekst: string) => void) {
        if (this.maaler) return;
        this.maaler = true;
        const skala = this.skala;
        try {
            const { maalFart } = await import('./maaling');
            await maalFart(
                this.tegner,
                () => this.tegn(1 / 60),
                (f) => {
                    this.skala = skala * f;
                    this.passe();
                    this.kort.nullstill();
                    return innerWidth * innerHeight * this.skala ** 2;
                },
                si,
                this.grafikk.prover(),
                { steg: () => this.steg(1 / 60), grafikk: this.grafikk }
            );
        } finally {
            this.skala = skala;
            this.passe();
            this.maaler = false;
        }
    }
    private startet = 0;
    /**
     * Startskjermen ligger over hele verden. Da går den sakte og tegnes ikke, så maskinen har tid til å svare på
     * «Spill».
     */
    private dekket = false;
    dekk(ja: boolean) {
        this.dekket = ja;
    }
    /** Ingen ser noe ennå. Bilder som tar tid å tegne, kan vente. */
    get bakSkjerm() {
        return this.dekket;
    }
    private bildenr = 0;
    /** Tiden siden verden sist ble tegnet. */
    private utegnet = 0;
    private start() {
        this.sist = this.startet = performance.now();
        const panel = new URLSearchParams(location.search).has('fart')
            ? new Fartspanel(document.body, (si) => void this.maalFart(si))
            : null;
        if (panel) this.rydd.push(() => panel.dispose());
        const l = (na: number) => {
            this.ramme = requestAnimationFrame(l);
            // Mens vi måler, tegner målingen bildene selv. Fartsvakta skal ikke tro at maskinen er treg.
            if (this.maaler) return void (this.sist = na);
            // Vil eleven spare batteri, hopper vi over bilder skjermen kunne vist.
            if (this.finvalg.fart === 30 && na - this.sist < SPARETID) return;
            // Ingen bilder bak startskjermen. Et helt bilde kan ta flere sekunder, og da virker «Spill» død.
            if (this.dekket) {
                if (na - this.sist < 1000) return;
                this.sist = na;
                this.steg(0.05);
                return;
            }
            const ms = na - this.sist,
                dt = klem(ms / 1000, 0, 0.05),
                fra = performance.now();
            // Med kartet foran seg ser eleven lite av verden. Da tegnes den sjeldnere, så fingeren får flyte.
            const bakKart = this.tavle.s.vinduer.includes('kart');
            if (!bakKart) this.tilpass(ms);
            this.styring.bilde = ms;
            this.sist = na;
            this.steg(dt);
            this.utegnet += dt;
            if (!bakKart || ++this.bildenr % 3 === 0) {
                this.tegn(Math.min(this.utegnet, 0.15));
                this.utegnet = 0;
            }
            panel?.bilde(this, ms, performance.now() - fra);
        };
        this.ramme = requestAnimationFrame(l);
    }
    /** Eleven har ikke vært ute i landet ennå, og kan velge navn og klær før turen begynner. */
    get erNy() {
        const { sp, jeg } = this;
        return (
            !sp.gjort['mott:tora'] &&
            !sp.gjort.iland &&
            Math.hypot(jeg.x - START.x, jeg.z - START.z) < 24
        );
    }
    /** Det første en elev ser: tidlig morgen, og øya som ligger der i sola. */
    private nyMorgen() {
        this.himmel.klokke = 7.5;
        this.kamera.vipp = 0.2;
    }
    /** Første gang flyr kameraet inn fra havet til stranda. Siden er turen bare et lite dykk. */
    flyInn() {
        const j = this.jeg,
            K = this.kamera;
        const ny = this.erNy;
        if (this.hule || (ROLIG.matches && !ny)) return;
        if (ny)
            // Fra havet, forbi det gamle fyret og lavt over bølgene inn mot stranda, der du ligger.
            K.fly(
                [
                    [OYA.x - 78, 46, OYA.z + 246],
                    [OYA.x - 60, 20, OYA.z + 212],
                    [OYA.x + 6, 4, OYA.z + 176],
                    [j.x + 1, j.y + 2.4, j.z + 18],
                ],
                [
                    [OYA.x - 42, 2, OYA.z + 40],
                    [OYA.x - 20, 8, OYA.z + 40],
                    [j.x + 2, j.y + 3, j.z - 30],
                    [j.x + 1, j.y + 1, j.z - 6],
                ],
                8.5,
                true
            );
        else {
            const s = Math.sin(K.vend),
                c = Math.cos(K.vend);
            K.fly(
                [
                    [j.x - s * 46, j.y + 40, j.z - c * 46],
                    [j.x - s * 24, j.y + 22, j.z - c * 24],
                ],
                [j.x + s * 14, j.y, j.z + c * 14],
                2.6
            );
        }
        this.tavle.sett({ flyr: ny ? 'bok' : 'hjem' });
        // Boka ligger over verden til eleven går inn i bildet.
        this.styring.sperret = ny;
    }
    /** Eleven står stille mens startskjermen ligger over verden. */
    holdIgjen(ja: boolean) {
        this.holdt = this.styring.sperret = ja;
        // Ingen ser eller slår deg så lenge du står her. Tida begynner først å gå når turen inn er over.
        if (ja) this.trygg = 3;
    }
    private holdt = false;
    /** Hvor på skjermen landet skal ligge mens boka er åpen. Se `utsnitt` i kameraet. */
    bildeSted(x: number, y: number, hoyde = 1) {
        this.kamera.utsnitt = { x, y, hoyde };
    }
    /** Eleven går inn i bildet i boka, og turen begynner. */
    begynn() {
        if (ROLIG.matches) this.kamera.fremme();
        else this.kamera.gaa();
        this.styring.sperret = false;
        this.nett?.lagre();
        this.lagre?.();
        if (this.kamera.flyr) this.tavle.sett({ flyr: 'ny' });
        lyd('fro');
    }
    /** Hos tjeneren er det den som svarer om navnet er ledig. */
    byttNavn(navn: string) {
        if (this.nett?.oppe) return this.nett.nyttNavn(navn);
        this.sp.navn = navn;
        this.tavle.endret();
    }
    flyttTil(x: number, z: number, r = this.jeg.r) {
        const j = this.jeg;
        j.x = x;
        j.z = z;
        j.y = this.gulv(x, z);
        j.r = j.vilR = r;
        this.front.sett(r);
        this.kropp.stopp();
        this.trygg = 1.5;
        this.kamera.vend = r;
        if (!this.hule) this.kamera.vipp = UTE.vipp;
        this.kamera.hopp();
        this.grafikk.hopp();
    }
    /** Det eleven har stilt på oppå bildevalget. */
    finvalg = hentFinvalg();
    readonly skjermfart = new Skjermfart();
    private nyFartsvakt() {
        const n = nivaAv(this.bildevalg);
        return new Fartsvakt({
            maks: this.maksSkala,
            rik: n > 1,
            enkel: !n,
            fast: !!this.finvalg.skarphet,
        });
    }
    /** Farten og skarpheten kan byttes mens vi spiller. */
    still(v: Partial<Pick<Finvalg, 'fart' | 'skarphet'>>) {
        this.finvalg = { ...this.finvalg, ...v };
        lagreFinvalg(this.finvalg);
        this.fart = this.nyFartsvakt();
        const { skarphet } = this.finvalg;
        if (!skarphet) return;
        this.skala = skarphet * Math.min(devicePixelRatio, this.maksSkala);
        this.passe();
        this.kort.nullstill();
    }
    /** Lys og tåke skrus opp og ned mens du ser på. */
    settStemning(stemning: number) {
        this.finvalg = { ...this.finvalg, stemning };
        lagreFinvalg(this.finvalg);
        this.himmel.stemning = stemning / 100;
    }
    /** Skogen, skyggene og lyset i lufta lages når spillet åpner seg, så da må det åpnes på nytt. */
    byttFint(v: Finvalg) {
        this.finvalg = v;
        lagreFinvalg(v);
        this.byttBilde(this.bildevalg, true, true);
    }
    /** Færre piksler hvis maskinen strever, flere igjen hvis den har godt med krefter. */
    private tilpass(ms: number) {
        if (this.byttTil && this.roligNaa()) return this.byttBilde(this.byttTil);
        // Mens vi gjør klart resten av landet, går det tregere enn det kommer til å gjøre.
        this.skjermfart.maal(ms);
        const { fart } = this.finvalg;
        this.fart.maalet = fart || this.skjermfart.hz;
        if (!this.forhaand?.klart && this.sist - this.startet < 8000) return;
        const d = this.fart.maal(
            Math.max(1, ms - this.forbered.brukt),
            this.kort.ms,
            this.skala,
            devicePixelRatio
        );
        if (!d) return;
        if (Math.abs(d.skala - this.skala) > 0.02) {
            this.skala = d.skala;
            this.passe();
            this.kort.nullstill();
            lagreSkala(this.bildevalg, this.skala);
        }
        if (d.spar) this.grafikk.spar();
        if (d.nod) this.grafikk.utenSkygger();
        if (d.ned) this.forTungt(d.ned);
        const i = nivaAv(this.bildevalg),
            finere = BILDEVALG[i + 1];
        if (
            d.opp &&
            finere &&
            !nykommer(this.sp) &&
            (i < 1 || taalerRikt()) &&
            !this.beroring &&
            nyttForslag(finere)
        ) {
            this.foreslaaBilde = finere;
            this.tavle.si('Maskinen din er sterk. Prøv et finere bilde i innstillingene.', 'nyhet');
        }
    }
    /** Et enklere bilde som venter på at eleven skal stå trygt. */
    private byttTil: Bildevalg | null = null;
    private forTungt(ned: 1 | 2) {
        const enklere = BILDEVALG[nivaAv(this.bildevalg) - 1];
        forTungtBilde(this.bildevalg);
        // Har eleven valgt bildet selv, sier vi fra i stedet for å bytte.
        if (valgteSelv()) {
            this.foreslaaBilde = enklere;
            this.tavle.si('Spillet går tregt. Velg et enklere bilde i innstillingene.', 'varsel');
            return;
        }
        // Når vi utvikler, bestemmer adressen bildevalget. Da ville siden lastet seg selv om og om igjen.
        if (import.meta.env.DEV) return;
        lagreBilde(enklere);
        if (ned === 2) this.byttTil = enklere;
    }
    private roligNaa() {
        const { flyr, vindu } = this.tavle.s;
        return flyr === 'bok' || (!vindu && !this.hule && !this.fiendeNaer(25));
    }
    /** Et bilde maskinen ser ut til å tåle bedre. Skjermen kan spørre om eleven vil prøve. */
    foreslaaBilde: Bildevalg | null = null;
    /** Bytter bildevalg. Alt som er bygd, må lages på nytt, så siden lastes en gang til. */
    byttBilde(v: Bildevalg, selv = false, ogsaaLikt = false) {
        this.byttTil = null;
        lagreBilde(v, selv);
        if (v === this.bildevalg && !ogsaaLikt) return;
        // Det som var stilt på, hørte til det gamle bildet.
        if (v !== this.bildevalg)
            lagreFinvalg({ ...this.finvalg, natur: -1, skygge: -1, luft: -1 });
        this.lagre?.();
        this.nett?.lagre();
        location.reload();
    }
    /** Hvor du sto da vinduet ved disken eller benken ble åpnet. */
    private apnetVed = { x: 0, z: 0 };
    private sekkFulgte = false;
    /** Åpner et vindu og legger det øverst. Uten navn lukkes alle. */
    /** Du gikk bort til mesteren selv, ikke til benken. Da ligger prøvene øverst i vinduet. */
    medMester = false;
    vindu(v: Vindu) {
        if (v && gruppen(v) === 'sted') this.apnetVed = { x: this.jeg.x, z: this.jeg.z };
        if (!v) return this.visVinduer([]);
        // Har Sigrun sendt deg hit for å høre om hulene, viser pila etterpå hvor du skal lete.
        if (v === 'vertshus' && mine(this.sp).some((p) => p.id === 'vaktsjef6'))
            this.sp.gjort.rykter = 1;
        const andre = this.tavle.s.vinduer.filter((q) => gruppen(q) !== gruppen(v));
        // Disken og banken tar fram sekken, når det er plass til begge.
        if (
            (v === 'marked' || v === 'bank') &&
            !andre.includes('sekk') &&
            harFaatt(this.sp, 'sekk') &&
            window.innerWidth >= 900
        ) {
            this.sekkFulgte = true;
            andre.push('sekk');
        }
        this.visVinduer([...andre, v]);
    }
    lukk(v: Vinduslag) {
        // Kom sekken fram av seg selv, går den bort sammen med disken.
        const med = this.sekkFulgte && (v === 'marked' || v === 'bank');
        if (med || v === 'sekk') this.sekkFulgte = false;
        this.visVinduer(this.tavle.s.vinduer.filter((q) => q !== v && !(med && q === 'sekk')));
    }
    /** Lukker vinduet du nettopp trykket i. Det ligger alltid øverst. */
    lukkOverste() {
        const v = this.tavle.s.vindu;
        if (v) this.lukk(v);
    }
    /** Legger et åpent vindu øverst. */
    frem(v: Vinduslag) {
        const l = this.tavle.s.vinduer;
        if (l.includes(v) && l.at(-1) !== v)
            this.tavle.sett({ vinduer: [...l.filter((q) => q !== v), v], vindu: v });
    }
    private visVinduer(vinduer: Vinduslag[]) {
        // Bare speilet stopper deg. Ellers går verden videre rundt vinduene.
        const speiler = vinduer.includes('speil');
        this.styring.sperret = speiler;
        if (speiler) this.styring.slipp();
        this.tavle.sett({ vinduer, vindu: vinduer.at(-1) ?? null });
        lyd('klikk');
    }
    /** Flytter en plass mellom sekken og banken, så langt det er plass. */
    flyttPlass(fra: Sekk, til: Sekk, i: number) {
        const p = fra[i];
        if (!p) return;
        const rest = legg(til, p.t, p.n);
        fra[i] = rest ? { t: p.t, n: rest } : null;
        lyd(rest === p.n ? 'nei' : 'klikk');
        this.tavle.endret();
    }
    /** Går du fra disken eller benken, lukkes vinduet. Ellers kunne du handle fra skogen. */
    private lukkForlatte() {
        for (const v of this.tavle.s.vinduer)
            if (
                gruppen(v) === 'sted' &&
                Math.hypot(this.apnetVed.x - this.jeg.x, this.apnetVed.z - this.jeg.z) > 5
            )
                this.lukk(v);
    }
    /** Den du ser nærmere på, i vinduet «annen». */
    viser: Vist | null = null;
    sePaa(v: Vist) {
        this.viser = v;
        this.vindu('annen');
    }
    /** Eleven ser seg i speilet, og de andre får se de nye klærne etterpå. */
    speil(ser: boolean) {
        this.kamera.speil = ser;
        this.jeg.vilR = this.kamera.vend + (ser ? Math.PI : 0);
        if (!ser) this.nett?.lagre();
    }
    /** Prøv noe foran speilet uten å betale for det. */
    provKlaer(utseende: number) {
        this.skatter.prov(utseende);
        lyd('klikk');
    }
    /** Betaler for det du prøver, og går ut med det på. */
    kjopKlaer(utseende: number) {
        const pris = klespris(this.sp.gjort);
        if (this.sp.penger < pris) return lyd('nei');
        this.sp.penger -= pris;
        gjor(this.sp, 'nyklaer');
        this.kle(utseende);
        lyd('mynt');
        this.vindu(null);
    }
    kle(utseende: number) {
        this.sp.utseende = utseende;
        this.skatter.speilet();
        lyd('klikk');
    }
    /** Slagknappen på mobil: hold inne for å slå videre. */
    holdSlag(ja: boolean) {
        this.styring.holdSlag = ja;
        if (ja) this.trykk('slag');
    }
    /** Hoppknappen på mobil: hold inne for å hoppe høyere. */
    holdHopp(ja: boolean, trykket = performance.now()) {
        if (ja && forGammelt(trykket, performance.now(), this.styring.bilde)) return;
        this.styring.holdHopp = ja;
        if (ja) this.trykk('hopp');
    }
    /** Vertshuset: hopp til en tid på døgnet. */
    sov(klokke: number, tittel: string, under: string, hvile = 0) {
        this.himmel.klokke = klokke;
        gjor(this.sp, 'sovet');
        this.sp.liv = maksLiv(this.sp);
        if (hvile) this.sp.gjort.hvile = Math.max(this.sp.gjort.hvile ?? 0, hvile);
        this.vindu(null);
        lyd('niva');
        this.tavle.nyttSted(tittel, under);
    }
    /** Sletter alt og begynner på nytt. */
    /** Ber om en kode, så eleven kan hente figuren på en annen maskin. */
    lagKode() {
        merkFlyttet();
        this.lagre?.();
        this.nett?.lagre();
        this.nett?.si(['flytt', minNokkel()], true);
    }
    brukKode(kode: string) {
        this.nett?.lagre();
        this.nett?.si(['flyttet', kode.toUpperCase().replace(/[^A-Z0-9]/g, '')], true);
    }
    /** Begynner helt på nytt, med ny figur på stranda. Hos tjeneren må figuren og tomta slettes der først. */
    glem() {
        const { nett } = this;
        if (nett && !nett.oppe) {
            this.tavle.si(
                'Du har ikke kontakt med de andre akkurat nå. Prøv igjen om litt.',
                'varsel'
            );
            return;
        }
        this.lagre = null;
        if (nett) return nett.forfra();
        slettSpiller();
        location.reload();
    }
    trykk(t: Trykk) {
        const aapent = this.tavle.s.vindu;
        if (
            this.holdt ||
            this.tavle.s.flyr === 'bok' ||
            this.baatturen.paaSjoen ||
            this.temming.paa
        )
            return;
        if (t === 'lukk' && this.bygging.valgt && !aapent) return this.bygging.slutt();
        if (t === 'bygg') return this.byggeknapp();
        if (t === 'lukk') return aapent ? this.lukk(aapent) : this.vindu('meny');
        // Tasten som åpnet vinduet, lukker det også.
        const stedet = this.tavle.s.vinduer.find((q) => gruppen(q) === 'sted');
        if (t === 'bruk' && stedet) return this.lukk(stedet);
        if (t === 'sekk' || t === 'deg' || t === 'kart' || t === 'logg' || t === 'svartbok') {
            const oppe = this.tavle.s.vinduer.find((q) => gruppen(q) === t);
            if (
                t === 'svartbok' ? kanTrolle(this.sp) : harFaatt(this.sp, t === 'kart' ? t : 'sekk')
            )
                if (oppe) this.lukk(oppe);
                else this.vindu(t);
            return;
        }
        if (this.rutemeny(t)) return;
        if (t === 'rop') return this.tavle.sett({ rop: !!this.nett?.oppe && !this.tavle.s.rop });
        if (t === 'chat') return this.nett?.prat.aapne();
        if (t === 'folge') return this.nett?.folgeKnapp();
        if (this.tavle.s.rop && t.startsWith('rute')) return this.ropUt(+t.slice(4) - 1);
        if (this.nede > 0) {
            // Du fektet kanskje med knappene da du falt. Da skal ikke teksten forsvinne med en gang.
            if (t === 'bruk' && this.jeg.ned >= 1) this.vaaknOpp();
            return;
        }
        if (aapent === 'speil') return;
        if (this.skatter.fanger) return this.skatter.videre();
        // Du sitter på tronen eller ligger i gullet. Du reiser deg når du går.
        if (this.kongesal.opptatt) return;
        if (t === 'slag' && this.bygging.valgt) this.bygging.sett();
        else if (t === 'slag') this.sla();
        else if (t === 'rull') this.rull();
        else if (t === 'hopp') this.kropp.hopp();
        else if (t === 'bruk') this.bruk?.gjor();
        else if (t === 'dyr') this.funn.dyr.ri.knapp();
        else if (t === 'spis') this.spis();
        else if (t === 'bytt') this.bytt();
        else if (t === 'vri' && this.bygging.valgt) this.bygging.vri();
        // R er vern når du ikke bygger.
        else if (t === 'vri' || t === 'vern') this.motvern.start();
        else if (t === 'evne') this.aktive.start(0);
        else if (t.startsWith('rute')) this.rute(+t.slice(4));
        else if (t === 'hoyreklikk') {
            if (this.bruk) this.bruk.gjor();
            else if (this.harMaal()) this.sla();
        } else if (t === 'angre') this.bygging.angre();
    }
    /** Rutene på linja, som tallene på tastaturet: våpenets evner, krukka, og det du har lagt i de frie. */
    private rute(n: number) {
        if (n <= 3) this.aktive.start(n - 1);
        else if (n === 4) {
            const k = krukka(this.sp);
            if (k) this.kast(k);
            else this.effekter.settSikte(null);
        } else {
            const f = linja(this.sp)[n - 5];
            if (f) this.formler.bruk(f);
            else if (kanTrolle(this.sp)) this.tavle.sett({ rutemeny: n });
        }
    }
    /** Er menyen over en rute oppe, velger tallene i den. Alt annet lukker den. */
    private rutemeny(t: Trykk) {
        const m = this.tavle.s.rutemeny;
        if (m === null) return false;
        this.tavle.sett({ rutemeny: null });
        if (t === 'lukk') return true;
        if (!t.startsWith('rute')) return false;
        const valg = rutevalg(this.sp, m)[+t.slice(4) - 1];
        if (valg) this.velgRute(m, valg);
        return true;
    }
    velgRute(m: 'krukke' | number, valg: Krukke | Formel | 'tom') {
        if (m === 'krukke') velgKrukke(this.sp, valg as Krukke);
        else leggI(this.sp, m - 5, valg === 'tom' ? null : (valg as Formel));
        this.tavle.sett({ rutemeny: null });
        lyd('klikk', 0.6);
        this.tavle.endret();
    }
    ropUt(n: number) {
        this.tavle.sett({ rop: false });
        this.nett?.rop(n);
    }
    /* ---------- eleven ---------- */
    /** `ved` er det du slo. Uten den står tallet over deg selv. */
    gaXp(f: Ferdighet, n: number, ved?: { x: number; z: number }, stille = false) {
        if ((this.sp.gjort.hvile ?? 0) > 0) n = Math.ceil(n * HVILEBONUS);
        const fra = niva(this.sp, f),
            nytt = tren(this.sp, f, n),
            j = this.jeg;
        this.tavle.fikkXp(f, n);
        const y = ved ? this.gulv(ved.x, ved.z) + 2.8 : j.y + 2.5;
        if (!stille)
            this.tall.vis(`+${Math.round(n)} XP`, ved?.x ?? j.x, y, ved?.z ?? j.z, 'xpt', 1, 1.6);
        // Et nytt kampnivå feirer `nivaafest` for seg, uansett hvor XP-en kom fra.
        // Nærkamp og Bue går ofte opp sammen med kampnivået. Store vinduet kommer bare når nivået gir noe nytt.
        if (
            nytt &&
            (f === 'naerkamp' || f === 'bue' || f === 'trolldom') &&
            !evnerPaa(f, nytt).length
        )
            this.tavle.si(`${FERDIGHET[f]} er nå nivå ${nytt}. Du treffer hardere.`, 'god');
        else if (nytt && f !== 'slaas') {
            // På øya lærer du én ting om gangen. Der holder det med gnistene.
            if (!this.oya.egen) this.tavle.nyttNiva(f, nytt, fra);
            lyd('niva', this.oya.egen ? 0.5 : 1);
            this.effekter.sprut(
                j.x,
                j.y + 1.4,
                j.z,
                34,
                ['#ffcf4a', '#fff2b0', '#ff9fb0', '#8fe0ff'],
                { fart: 5, opp: 7, s: 0.17, liv: 1.3, g: 9, glo: true }
            );
        }
        this.tavle.endret();
    }
    /** XP for noe du har felt eller hakket løs. */
    gaSankeXp(f: Ferdighet, n: number) {
        this.gaXp(f, sankeXp(f, n, niva(this.sp, f)));
    }
    /** Kamp-XP for noe annet enn et slag: verdt like mye som `n` fiender på nivået til stedet du er. */
    gaKamp(n: number) {
        this.gaXp('slaas', n * KAMPXP * nivaVed(this.jeg.x, this.jeg.z));
    }
    /** Bålet i hula sier hva du kan lage med det du har. Har du ingenting å lage, er det bare et bål. */
    private matbaal() {
        const har = (t: Tingen) => antall(this.sp.sekk, t) > 0,
            tekst = har('kjott')
                ? 'Stek kjøtt på bålet'
                : OPPSKRIFTER.some(
                        (o) =>
                            o.benk === 'gryte' &&
                            niva(this.sp, o.ferdighet) >= o.niva &&
                            harTil(this.sp.sekk, o)
                    )
                  ? 'Kok suppe på bålet'
                  : '';
        return tekst ? { tekst, gjor: () => this.vindu('gryte') } : null;
    }
    /** Belønningen for å finne et sted. Myntene dukker opp der du står. */
    funnpenger(n: number) {
        const j = this.jeg;
        this.faPenger(n, j.x, j.y + 1.2, j.z);
    }
    faPenger(n: number, x: number, y: number, z: number) {
        this.sp.penger += n;
        this.effekter.sprut(x, y, z, Math.min(16, 3 + n / 3), ['#ffcf4a', '#e8a33a'], {
            fart: 2.6,
            opp: 6,
            s: 0.15,
            liv: 0.9,
        });
        this.tall.vis(`+${n}`, x, y + 0.8, z, 'mynt');
        lyd('mynt', 0.6);
        this.tavle.endret();
    }
    slippTing(t: Tingen, n: number, x: number, y: number, z: number) {
        this.effekter.slipp(t, n, x, y, z, () => this.faTing(t, n));
    }
    private plukket = 0;
    private plukktid = 0;
    private iHistorien(t: Tingen) {
        return this.historiene.some((h) => h.trenger.has(t)) || iOppdrag(this.sp, t);
    }
    /** Du trenger dette i historien, og sekken er full. Da går den billigste varen i banken. */
    private gjorPlass(for_: Tingen, bruker: readonly (readonly [Tingen, number])[] = []) {
        const { sekk, bank } = this.sp,
            verdi = (i: number) => TING[sekk[i]!.t].pris * sekk[i]!.n,
            [i] = sekk
                .flatMap((p, i) =>
                    p &&
                    p.t !== for_ &&
                    !bruker.some(([t]) => t === p.t) &&
                    TING[p.t].slag === 'vare' &&
                    !this.iHistorien(p.t) &&
                    plassTil(bank, p.t) >= p.n
                        ? [i]
                        : []
                )
                .sort((a, b) => verdi(a) - verdi(b));
        if (i === undefined) return false;
        const p = sekk[i]!;
        sekk[i] = null;
        legg(bank, p.t, p.n);
        this.tavle.si(`Sekken var full. ${TING[p.t].navn} gikk i banken.`, 'vanlig');
        return true;
    }
    /** Gjør plass til noe et oppdrag gir deg rett i handa. Svarer nei når ingenting kan legges bort. */
    plassTilOppdrag(t: Tingen, n = 1, ...ogsaa: Tingen[]) {
        const bruker = ogsaa.map((q) => [q, 1] as const);
        while (plassTil(this.sp.sekk, t) < n) if (!this.gjorPlass(t, bruker)) break;
        return plassTil(this.sp.sekk, t) > 0;
    }
    faTing(t: Tingen, n: number) {
        let rest = legg(this.sp.sekk, t, n);
        if (rest && this.iHistorien(t) && this.gjorPlass(t)) rest = legg(this.sp.sekk, t, rest);
        // Skatter, krukker, mat og det et oppdrag trenger, blir aldri liggende igjen. Det går i banken.
        // Der du aldri mister sekken, går alt annet også dit. På øya tar de andre vare på det for deg.
        const paaOya_ = this.oya.egen,
            viktig = this.rolig || TING[t].slag !== 'vare',
            igjen = rest && viktig ? legg(this.sp.bank, t, rest) : rest;
        if (igjen < n) {
            this.plukket = this.naa - this.plukktid < 1.2 ? this.plukket + 1 : 0;
            this.plukktid = this.naa;
            lyd('plukk', 0.8, this.plukket);
            this.tavle.si(TING[t].navn, 'vanlig', t, n - igjen);
            gjor(this.sp, t, n - igjen);
        }
        if (rest) {
            if (igjen) this.leggHaug(this.jeg.x, this.jeg.z, [{ t, n: igjen }]);
            this.fullSekk(
                igjen
                    ? 'Resten ligger på bakken.'
                    : paaOya_
                      ? 'Runa sender resten til banken i byen.'
                      : 'Resten går i banken din.',
                !igjen
            );
        }
        this.tavle.endret();
    }
    leggHaug(x: number, z: number, innhold: Sekk, mistet = false) {
        const h = this.hauger.find(
            (q) =>
                q.hule === (this.hule?.h.fro ?? 0) &&
                Math.hypot(q.x - x, q.z - z) < 2.5 &&
                q.innhold.filter((p) => !p).length >= innhold.length
        );
        if (h) {
            for (const p of innhold) if (p) legg(h.innhold, p.t, p.n);
            h.mistet ||= mistet;
            return;
        }
        const s = tomSekk(24);
        for (const p of innhold) if (p) legg(s, p.t, p.n);
        this.hauger.push({ x, z, hule: this.hule?.h.fro ?? 0, innhold: s, mistet });
        // Lagringa skal ikke vokse for alltid. Mistede sekker blir liggende.
        const eldst = this.hauger.findIndex((q) => !q.mistet);
        if (this.hauger.length > 20 && eldst >= 0) this.hauger.splice(eldst, 1);
    }
    /** Hammeren: bygg hvis du er hjemme, ellers vis veien hjem eller hva som mangler. */
    byggeknapp() {
        if (this.bygging.valgt) return this.bygging.slutt();
        if (this.bygging.hjemme) return this.bygging.begynn();
        this.samfunn.vilBygge();
    }
    /** `holdt` er sant når knappen bare fortsatt er nede, og ikke nettopp ble trykket. */
    sla(holdt = false) {
        const j = this.jeg;
        if (this.bygging.valgt) return;
        if (this.fiske.fase) return this.fiske.dra();
        if (
            this.kropp.modus === 'luft' &&
            kan(this.sp, 'stupslag') &&
            !medBue(this.sp) &&
            this.kropp.over() > 1.2
        ) {
            if (!this.kropp.stuper) this.kropp.stup();
            return;
        }
        if (
            this.kropp.modus === 'sveve' &&
            kan(this.sp, 'stupslag') &&
            !medBue(this.sp) &&
            this.kropp.over() > 1.2
        )
            return this.kropp.stup();
        if (this.kropp.modus === 'klatre' || this.kropp.modus === 'sveve') return;
        if (
            j.rull > 0 ||
            (j.slag >= 0 && j.slag < (this.tungtHugg() ? TUNG.igjen : 0.68)) ||
            this.motvern.oppe ||
            this.aktive.stormer
        )
            return;
        // I berget er slagknappen også et dansetrinn.
        if (this.bryllup.slag(holdt)) return;
        j.kombo = this.siden < 0.75 ? (j.kombo % 3) + 1 : 1;
        j.slag = 0;
        this.siden = 0;
        /* hva slår du på? */
        const { paa, v: front } = this.front,
            v = paa ? front : this.styring.gaa.x || this.styring.gaa.y ? j.vilR : j.r;
        const skyter = this.kanSkyte();
        this.skytmaal = null;
        let best = 1e9,
            fiende: Kryp | null = null;
        for (const k of this.fiender.liste) {
            if (k.t === 'dod') continue;
            if (skyter) break;
            const d = Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k),
                a = Math.abs(vinkel(v, Math.atan2(k.x - j.x, k.z - j.z))),
                // En som er våken og kan nå deg, går alltid foran krystaller og trær, også når den står bak deg.
                vaaken = !k.sover && k.t !== 'ro';
            if (d > 3.4 || (!vaaken && a > 1.9 && d > 1.4)) continue;
            const q = d + a * 0.9 + (vaaken ? 0 : 3);
            if (q < best) {
                best = q;
                fiende = k;
            }
        }
        if (skyter) fiende = this.sikt(v);
        const rekke = skyter ? SKUDDREKKE : 3,
            bredde = skyter ? 0.5 : 1.2;
        // I Tåkelandet kan du også slå andre elever, men ikke dem du følger med.
        let elev: Annen | null = null;
        if (this.nett?.iTaaka())
            for (const a of this.nett.andre.liste.values()) {
                if (this.nett.iFolge(a.id)) continue;
                const d = Math.hypot(a.f.x - j.x, a.f.z - j.z) - 0.4,
                    w = Math.abs(vinkel(v, Math.atan2(a.f.x - j.x, a.f.z - j.z)));
                if (d < rekke && w < bredde && d + w * 0.9 < best) {
                    best = d + w * 0.9;
                    elev = a;
                }
            }
        this.ting = null;
        this.skatt = null;
        this.slaatt = null;
        if (elev) {
            this.slagpaa = 'kryp';
            j.vilR = Math.atan2(elev.f.x - j.x, elev.f.z - j.z);
        } else if (fiende) {
            this.slagpaa = 'kryp';
            j.vilR = Math.atan2(fiende.x - j.x, fiende.z - j.z);
            const d = Math.hypot(fiende.x - j.x, fiende.z - j.z) - breddeAv(fiende);
            // Et lite byks fram, så slaget når. Med buen blir du stående.
            const f = skyter ? 0 : klem(d - 0.7, 0, kan(this.sp, 'byks') ? 2.8 : 1.4) * 6;
            if (skyter) this.skytmaal = fiende;
            this.kropp.v.x += Math.sin(j.vilR) * f;
            this.kropp.v.z += Math.cos(j.vilR) * f;
        } else if (this.hule) {
            for (const s of this.hule.h.skatter) {
                if (this.hule.tatt.has(s.id) || s.slag === 'kiste') continue;
                const d = Math.hypot(s.x - j.x, s.z - j.z);
                if (d < 2.5 && d < best) {
                    best = d;
                    this.skatt = s;
                }
            }
            const q = this.krims.naer(Math.min(best, 2.7)) ?? this.haug.naer(Math.min(best, 2.7));
            if (q) {
                this.slaatt = q;
                this.skatt = null;
                j.vilR = Math.atan2(q.x - j.x, q.z - j.z);
            }
            this.slagpaa = this.skatt || q ? 'ting' : 'luft';
            if (this.skatt) j.vilR = Math.atan2(this.skatt.x - j.x, this.skatt.z - j.z);
        } else {
            this.ting = this.hentbar(v);
            this.slagpaa = this.ting ? 'ting' : 'luft';
            if (this.ting) {
                j.vilR = Math.atan2(this.ting.x - j.x, this.ting.z - j.z);
                // Står du et par skritt unna, går figuren bort til den først.
                if (this.kropp.gaaBort(this.ting)) {
                    this.slagpaa = 'luft';
                    this.ting = null;
                    j.slag = -1;
                    return;
                }
                if (HENT[this.ting.slag]!.redskap === 'hand') {
                    j.slag = -1;
                    this.hakk(this.ting);
                    return;
                }
            }
        }
        this.skytElev = skyter ? elev : null;
        const u = this.sp.utstyr,
            r = this.ting ? HENT[this.ting.slag]!.redskap : this.skatt ? 'hakke' : null;
        // Har du ikke øks, hakke eller våpen, er det bare nevene.
        j.holder =
            r === 'oks' || r === 'hakke'
                ? u[r]
                    ? r
                    : null
                : skyter && this.slagpaa !== 'ting'
                  ? 'bue'
                  : u.tohand
                    ? 'tohand'
                    : u.vaapen > 1
                      ? 'sverd'
                      : u.vaapen
                        ? 'klubbe'
                        : null;
        lyd('sving', 0.8);
        if (this.nett?.naer)
            this.nett.si(
                ['s', j.kombo, r === 'oks' ? 1 : r === 'hakke' ? 2 : j.holder === 'bue' ? 3 : 0],
                true
            );
        if (this.slagpaa !== 'ting' && j.holder !== 'bue')
            this.effekter.slagbue(
                j.x,
                j.y + 0.95,
                j.z,
                j.vilR,
                j.kombo === 3 ? 2.5 : 2.1,
                j.kombo,
                u.vaapen
            );
    }
    /** Det du kan hogge eller plukke der du står. Slaget, musa og tegnet på knappen spør alle her, så
     * knappen aldri lover noe som ikke skjer. */
    hentbar(v = this.front.paa ? this.front.v : this.jeg.r) {
        const j = this.jeg,
            // Går du selv, eller er det monstre her, skal ingenting dra i deg.
            rolig =
                Math.hypot(this.styring.gaa.x, this.styring.gaa.y) < 0.1 &&
                !this.fiender.liste.some(
                    (k) => k.t !== 'dod' && Math.hypot(k.x - j.x, k.z - j.z) < 9
                ),
            rekke = !rolig ? 2.5 : this.sp.gjort.hogd ? 3.4 : 4.6;
        let best = 1e9,
            ut: Ting | null = null;
        for (const t of this.natur.naert(j.x, j.z, rekke)) {
            const d = Math.hypot(t.x - j.x, t.z - j.z);
            // Har du klatret opp på steinen, når hakka den fortsatt.
            if (!HENT[t.slag] || Math.abs(t.y - j.y) > (d < 2.2 ? 6 : 3)) continue;
            const a = Math.abs(vinkel(v, Math.atan2(t.x - j.x, t.z - j.z))),
                q = d + a * 0.8;
            if ((a > 1.9 && d > 1.8) || q >= best) continue;
            best = q;
            ut = t;
        }
        return ut;
    }
    /** Svinger du øksa eller hakka mot noe? */
    tungtHugg() {
        return this.slagpaa === 'ting' && medRedskap(this.jeg.holder);
    }
    treff() {
        const j = this.jeg;
        if (this.slagpaa === 'ting') {
            if (this.ting) {
                this.hakk(this.ting);
                // Virvelhugget tar alle trærne rundt deg.
                if (j.kombo === 3 && erTre(this.ting.slag) && kan(this.sp, 'virvelhugg'))
                    for (const t of [...this.natur.naert(j.x, j.z, 3.6)])
                        if (t !== this.ting && erTre(t.slag)) this.hakk(t);
                // Jordskjelvet tar alle steinene rundt deg.
                if (j.kombo === 3 && erStein(this.ting.slag) && kan(this.sp, 'jordskjelv')) {
                    this.smellring.vis(j.x, j.y + 0.12, j.z, 4.6);
                    for (const t of [...this.natur.naert(j.x, j.z, 5)])
                        if (t !== this.ting && erStein(t.slag) && this.klarer(t)) this.hakk(t);
                }
            } else if (this.skatt) this.hakkSkatt(this.skatt);
            else if (this.slaatt) {
                const q = this.slaatt;
                if (q.slag === 'klokke' || q.slag === 'statue')
                    this.krims.slaa({ ...q, slag: q.slag });
                else this.haug.slaa({ ...q, slag: q.slag });
            }
            return;
        }
        if (j.holder === 'bue') return this.skudd();
        const tung = j.kombo === 3,
            rundt = tung && kan(this.sp, 'virvel'),
            // Rett etter en rull sitter slaget ekstra godt.
            ekstra = this.naa - this.rulltid < 0.9 && kan(this.sp, 'rullehugg') ? 2 : 1,
            hendt: Treff[] = [];
        const motslag = this.motvern.verdt;
        if (rundt) this.effekter.slagbue(j.x, j.y + 0.9, j.z, j.r, 2.9, 4, this.sp.utstyr.vaapen);
        let n = 0,
            tyngst = 0;
        for (const k of this.fiender.liste) {
            if (k.t === 'dod') continue;
            const b = breddeAv(k),
                // Det lange våpenet når lenger.
                d = Math.hypot(k.x - j.x, k.z - j.z) - b - (this.sp.utstyr.tohand ? 0.4 : 0);
            // Gjennom palisaden når du ingen.
            if (d < 4 && !this.hule && sperretUte(j.x, j.z, k.x, k.z)) continue;
            if (
                d > (rundt ? 3.1 : tung ? 2.4 : 2) ||
                (d > 0.5 &&
                    !rundt &&
                    Math.abs(vinkel(j.vilR, Math.atan2(k.x - j.x, k.z - j.z))) >
                        (tung ? 1.5 : 1.15))
            )
                continue;
            const vaaken = k.t === 'ro' || k.t === 'spis' || k.t === 'nede' || k.t === 'let',
                s =
                    naerAv(this.sp.utstyr, niva(this.sp, 'naerkamp')) *
                    virkning(this.sp, this.vaapenet) *
                    (tung ? 1.7 : 1) *
                    ekstra *
                    motslag *
                    this.bryllup.verdt(k) *
                    (0.88 + this.rgn() * 0.24) *
                    (vaaken && k.t !== 'nede' && k.t !== 'spis' ? 1.5 : 1),
                sov = k.sover;
            this.merk(k, 'naerkamp');
            const gitt = this.fiender.slaa(
                    k,
                    s,
                    j.x,
                    j.z,
                    (tung ? 9 : 4) * (this.sp.utstyr.tohand ? 1.5 : 1),
                    hendt
                ),
                y = this.gulv(k.x, k.z) + b + 0.5;
            n++;
            tyngst = Math.max(tyngst, ruver(k));
            this.tall.vis(
                String(gitt),
                k.x,
                y + b,
                k.z,
                tung || vaaken || motslag > 1 ? 'stort' : 'skade',
                tung || motslag > 1 ? 1.35 : 1
            );
            if (sov) {
                gjor(this.sp, 'overrumplet');
            }
            this.effekter.sprut(k.x, y, k.z, tung ? 18 : 9, ['#ffffff', '#ffd23f', '#ff5d73'], {
                fart: tung ? 5 : 3,
                opp: 4,
                s: 0.16,
                liv: 0.45,
                glo: true,
                // Gnistene flyr den veien du slår.
                mot: { x: Math.sin(j.vilR) * (tung ? 9 : 5), z: Math.cos(j.vilR) * (tung ? 9 : 5) },
            });
        }
        if (this.nett?.iTaaka()) n += this.slaElever(tung);
        const vx = Math.sin(j.vilR),
            vz = Math.cos(j.vilR);
        // Det tredje slaget går i bakken, om det treffer noen eller ikke.
        if (tung) this.stov(j.x + vx * 1.3, j.y, j.z + vz * 1.3, n ? 14 : 8);
        if (n) {
            this.sliter(this.vaapenet);
            this.motvern.brukt();
            // Jo tyngre den er, jo mer tar den imot.
            this.frys = (tung ? 0.09 : 0.04) + Math.min(1, tyngst) * (tung ? 0.03 : 0.015);
            this.kamera.stot(tung ? 0.14 : 0.04);
            this.kamera.dytt(vx, tung ? -0.35 : 0, vz, tung ? 0.17 : 0.06);
            if (tung) this.kamera.drag(-5);
            lyd(tung ? 'hardt' : 'treff');
            this.fiender.hendt(hendt);
        }
    }
    /** Har du buen framme, og noe å skyte med? Går pilene tomme, tar du sverdet igjen. */
    private kanSkyte() {
        const s = this.sp;
        if (!medBue(s)) return false;
        if ((s.piler ?? 0) > 0) return true;
        this.tavle.si('Tom for piler. Lag flere ved en arbeidsbenk.', 'vanlig');
        if (naerVaapen(s.utstyr)) s.gjort.buestil = 0;
        this.tavle.endret();
        return false;
    }
    private skytmaal: Kryp | null = null;
    private skytElev: Annen | null = null;
    /** Hvem pila går til. En som har sett deg, går foran, og en som sover, må du sikte godt på. */
    private sikt(v: number) {
        const j = this.jeg;
        let best = 1e9,
            ut: Kryp | null = null;
        for (const k of this.fiender.liste) {
            if (k.t === 'dod') continue;
            const d = Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k),
                a = Math.abs(vinkel(v, Math.atan2(k.x - j.x, k.z - j.z))),
                vaaken = !k.sover && k.t !== 'ro';
            if (d > SKUDDREKKE || (a > (vaaken ? 1.9 : 0.6) && d > 3)) continue;
            const q = d + a * 8 + (vaaken ? 0 : 6);
            if (q < best && !(!this.hule && sperretUte(j.x, j.z, k.x, k.z))) {
                best = q;
                ut = k;
            }
        }
        // Står du foran et tre eller en stein, og ingen har sett deg, er det den du mener.
        if (ut && (ut.sover || ut.t === 'ro') && !this.hule && this.hentbar(v)) return null;
        return ut;
    }
    /** Husker hvordan du slo hver av dem, så trening og piler havner riktig når den faller. */
    private truffet = new Map<number, { stil: Kampstil; piler: number }>();
    merk(k: Kryp, stil: Kampstil) {
        const t = this.truffet.get(k.id) ?? { stil, piler: 0 };
        t.stil = stil;
        if (stil === 'bue') t.piler++;
        this.truffet.set(k.id, t);
        if (this.truffet.size > 60) this.truffet.delete(this.truffet.keys().next().value!);
    }
    /** En fiende falt. All kamp gir kampnivå, og det du slo den med, får det samme. */
    gaKampXp(n: number, k: Kryp) {
        const t = this.truffet.get(k.id);
        this.truffet.delete(k.id);
        this.gaXp('slaas', n, k);
        this.gaXp(t?.stil ?? kampstil(this.sp), n, k, true);
        // Halvparten av pilene kan brukes om igjen.
        if (t?.piler)
            this.sp.piler = Math.min(MAKSPILER, (this.sp.piler ?? 0) + Math.ceil(t.piler / 2));
    }
    /** Strengen slippes. */
    private skudd() {
        const j = this.jeg,
            k = this.skytmaal,
            elev = this.skytElev,
            tung = j.kombo === 3,
            sx = Math.sin(j.vilR),
            sz = Math.cos(j.vilR),
            fra = { x: j.x + sx * 0.6, y: j.y + 1.25, z: j.z + sz * 0.6 };
        lyd('sving', 1);
        lyd('klikk', 0.6);
        const maal = k && k.t !== 'dod' ? k : null;
        if (!maal && !elev) {
            // Et skudd i lufta koster deg ikke noe.
            const lengde = 16;
            this.effekter.skytPil(fra, () => ({
                x: fra.x + sx * lengde,
                y: fra.y - 0.7,
                z: fra.z + sz * lengde,
            }));
            return;
        }
        if ((this.sp.piler ?? 0) <= 0) return;
        this.sp.piler!--;
        gjor(this.sp, 'skutt');
        this.tavle.endret();
        const grunn = skuddAv(this.sp.utstyr, niva(this.sp, 'bue')) * virkning(this.sp, 'bue');
        this.sliter('bue');
        if (elev) {
            this.effekter.skytPil(
                fra,
                () => ({ x: elev.f.x, y: elev.f.y + 1.1, z: elev.f.z }),
                () => {
                    // Mellom elever er det utstyret som teller, ikke nivået.
                    const s = Math.round(
                        skuddAv(this.sp.utstyr) * virkning(this.sp, 'bue') * (tung ? 0.7 : 0.45)
                    );
                    elev.f.blink = 0.14;
                    this.nett?.si(['pvp', elev.id, s], true);
                    this.tall.vis(String(s), elev.f.x, elev.f.y + 1.9, elev.f.z, 'skade');
                    lyd('treff');
                }
            );
            return;
        }
        const k1 = maal!,
            vaaken = k1.t === 'ro' || k1.t === 'let',
            skade =
                grunn *
                (tung ? 1.6 : 1) *
                (this.naa - this.rulltid < 0.9 && kan(this.sp, 'rullehugg') ? 1.3 : 1) *
                this.bryllup.verdt(k1) *
                (0.88 + this.rgn() * 0.24) *
                (vaaken ? 1.5 : 1),
            // Gjennomslaget fortsetter til den som står bak.
            bak =
                tung && kan(this.sp, 'gjennomslag')
                    ? this.fiender.liste.find((q) => {
                          if (q === k1 || q.t === 'dod') return false;
                          const d = Math.hypot(q.x - k1.x, q.z - k1.z),
                              a = vinkel(j.vilR, Math.atan2(q.x - k1.x, q.z - k1.z));
                          return d < 5 && Math.abs(a) < 0.7;
                      })
                    : undefined;
        const paa = (q: Kryp) => () => ({
            x: q.x,
            y: this.gulv(q.x, q.z) + breddeAv(q) + 0.5,
            z: q.z,
        });
        this.effekter.skytPil(fra, paa(k1), () => {
            this.pilTraff(k1, skade, tung);
            if (bak)
                this.effekter.skytPil(paa(k1)(), paa(bak), () =>
                    this.pilTraff(bak, skade * 0.7, false)
                );
        });
    }
    private pilTraff(k: Kryp, skade: number, tung: boolean) {
        if (k.t === 'dod') return;
        const j = this.jeg,
            hendt: Treff[] = [],
            sov = k.sover,
            b = breddeAv(k),
            y = this.gulv(k.x, k.z) + b + 0.5;
        this.merk(k, 'bue');
        const gitt = this.fiender.slaa(k, skade, j.x, j.z, PILDYTT, hendt);
        if (sov) gjor(this.sp, 'overrumplet');
        this.tall.vis(String(gitt), k.x, y + b, k.z, tung ? 'stort' : 'skade', tung ? 1.3 : 1);
        this.effekter.sprut(k.x, y, k.z, tung ? 14 : 7, ['#ffffff', '#ffd23f', '#ff5d73'], {
            fart: 3,
            opp: 3,
            s: 0.14,
            liv: 0.4,
            glo: true,
        });
        if (tung) this.kamera.stot(0.06);
        lyd(tung ? 'hardt' : 'treff', 0.8);
        this.fiender.hendt(hendt);
    }
    /** Fra sverd til bue og tilbake. */
    bytt() {
        const s = this.sp,
            u = s.utstyr;
        if (!u.bue || !naerVaapen(u) || this.jeg.slag >= 0) return;
        s.gjort.buestil = medBue(s) ? 0 : 1;
        this.jeg.holder = medBue(s)
            ? 'bue'
            : u.tohand
              ? 'tohand'
              : u.vaapen > 1
                ? 'sverd'
                : 'klubbe';
        this.siden = 0;
        lyd('klikk');
        this.tavle.endret();
    }
    private slaElever(tung: boolean) {
        const j = this.jeg;
        let n = 0;
        for (const a of this.nett!.andre.liste.values()) {
            const d = Math.hypot(a.f.x - j.x, a.f.z - j.z) - 0.4;
            if (
                this.nett!.iFolge(a.id) ||
                d > (tung ? 2.4 : 2) ||
                Math.abs(vinkel(j.vilR, Math.atan2(a.f.x - j.x, a.f.z - j.z))) > (tung ? 1.4 : 1.1)
            )
                continue;
            const s = Math.round(
                // Mellom elever er det utstyret som teller, ikke nivået. Ellers har ingen nye en sjanse.
                naerAv(this.sp.utstyr) * virkning(this.sp, this.vaapenet) * (tung ? 0.8 : 0.5)
            );
            n++;
            a.f.blink = 0.14;
            this.nett!.si(['pvp', a.id, s], true);
            this.tall.vis(String(s), a.f.x, a.f.y + 1.9, a.f.z, tung ? 'stort' : 'skade');
            this.effekter.sprut(a.f.x, a.f.y + 1, a.f.z, 9, ['#ffffff', '#ffd23f', '#ff5d73'], {
                fart: 5,
                opp: 4,
                s: 0.16,
                liv: 0.45,
                glo: true,
            });
        }
        return n;
    }
    readonly motvern = new Motvern(this);
    readonly aktive = new Aktive(this);
    readonly takene = new Takene(this);
    readonly formler = new Formler(this);
    private tingliv = new Map<string, number>();
    /** Bruk-knappen plukker opp det som ligger ved føttene dine. */
    plukk(t: Ting) {
        if (this.jeg.rull > 0) return;
        this.vendMot(t);
        this.jeg.kvetsj = 0.16;
        this.hakk(t);
    }
    /** Er du flink nok i Grave, og er hakka god nok? */
    klarer(t: Ting) {
        const h = HENT[t.slag]!;
        return (
            niva(this.sp, h.ferdighet) >= (h.niva ?? 0) && this.sp.utstyr.hakke >= (h.trinn ?? 0)
        );
    }
    private hakk(t: Ting) {
        const h = hentingAv(t),
            j = this.jeg,
            u = this.sp.utstyr;
        const [forst] = h.ut[0];
        if (
            h.redskap !== 'hand' &&
            plassTil(this.sp.sekk, forst) === 0 &&
            !this.iHistorien(forst) &&
            !(this.rolig && plassTil(this.sp.bank, forst))
        ) {
            this.fullSekk('Det du hogger nå, blir liggende.');
        }
        if (h.redskap !== 'hand' && !u[h.redskap]) return this.manglerRedskap(t, h.redskap);
        const niv = niva(this.sp, h.ferdighet);
        if (niv < (h.niva ?? 0) || (h.redskap === 'hakke' && u.hakke < (h.trinn ?? 0))) {
            this.tavle.si(
                u.hakke < (h.trinn ?? 0)
                    ? `${h.navn} er for hard. Du trenger ${UTSTYRNAVN('hakke', h.trinn!).toLowerCase()}.`
                    : `${h.navn} klarer du på nivå ${h.niva} i ${FERDIGHET[h.ferdighet]}. Nå er du på nivå ${niv}.`,
                'varsel'
            );
            this.natur.ryst(t);
            lyd('stein', 0.5);
            lyd('nei', 0.5);
            return;
        }
        if (h.redskap !== 'hand') this.sliter(h.redskap);
        const kraft =
                h.redskap === 'hand'
                    ? 1
                    : REDSKAP[h.redskap === 'oks' ? u.oks : u.hakke].kraft *
                      TUNG.kraft *
                      virkning(this.sp, h.redskap) *
                      (1 + niv * 0.012) *
                      (j.kombo === 3
                          ? h.redskap === 'hakke' && kan(this.sp, 'dyptak')
                              ? 3
                              : 1.5
                          : 1),
            liv =
                erTre(t.slag) && (t.slag === 'ung' || t.s < 0.9) && kan(this.sp, 'letthogg')
                    ? 0
                    : ((erStein(t.slag) && !this.natur.paabegynt(t)
                          ? null
                          : this.tingliv.get(t.id)) ?? h.liv) -
                      // Det aller første treet faller fort, så du får se det falle.
                      kraft * (erTre(t.slag) && !this.sp.gjort.hogd ? 1.8 : 1),
            y = t.y + 1,
            // Tre ganger på veien ryker det en stor bit av steinen.
            del = (l: number) => Math.min(2, Math.floor((1 - l / h.liv) * TRINN)),
            ryker = erStein(t.slag) && del(Math.max(0, liv)) > del(Math.min(h.liv, liv + kraft));
        // Hakket i stammen blir større for hvert hugg, så du ser hvor langt du er kommet.
        this.natur.ryst(
            t,
            erTre(t.slag) || erStein(t.slag) ? klem(1 - liv / h.liv, 0.01, 1) : 0,
            j.vilR
        );
        if (h.redskap === 'oks') {
            lyd('hugg');
            this.effekter.sprut(
                t.x - Math.sin(j.vilR) * 0.4,
                y,
                t.z - Math.cos(j.vilR) * 0.4,
                8,
                ['#f0d2a0', '#8a5d38'],
                { fart: 4, opp: 4 }
            );
            // Løv og kvister drysser ned fra krona, også når den er langt over deg.
            const topp = this.natur.hoydeAv(t);
            this.effekter.sprut(
                t.x,
                t.y + Math.min(topp * 0.6, 5.5),
                t.z,
                topp > 8 ? 9 : 4,
                LOVFARGE[t.slag] ?? LOVFARGE.lauv!,
                {
                    fart: 1.4,
                    opp: 0.2,
                    s: 0.19,
                    g: 1.7,
                    liv: 2.3,
                    spred: Math.min(3.4, topp * 0.24),
                }
            );
        } else if (h.redskap === 'hakke') {
            lyd(t.slag === 'leire' ? 'fall' : 'stein', t.slag === 'leire' ? 0.35 : 1);
            this.effekter.sprut(
                t.x,
                t.y + 0.6,
                t.z,
                liv <= 0 ? 30 : ryker ? 20 : 9,
                FLIS[t.slag] ?? ['#a9a4ba', '#d6d1e2'],
                liv <= 0 || ryker ? { fart: 5.5, opp: 6.5, s: 0.24, liv: 0.9 } : { fart: 4, opp: 5 }
            );
            if (ryker || liv <= 0) {
                lyd('fall', 0.45);
                this.stov(t.x, t.y, t.z, liv <= 0 ? 14 : 6);
            }
        }
        if (h.redskap === 'hand') this.kamera.stot(0.05);
        else {
            // Hugget sitter: alt stopper et øyeblikk, kroppen tar imot, og det dunker i bakken.
            this.frys = 0.04;
            j.kvetsj = 0.1;
            this.kamera.stot(ryker ? 0.22 : 0.12);
            lyd('dunk', 0.3);
        }
        if (erTre(t.slag)) this.samspill.mittHugg(t);
        if (liv > 0) {
            this.tingliv.set(t.id, liv);
            // Hogst og graving gir bare XP når noe går i stykker.
            if (h.ferdighet !== 'hogge' && h.ferdighet !== 'grave') this.gaXpStille(h.ferdighet, 1);
            return;
        }
        this.tingliv.delete(t.id);
        this.frys = 0.05;
        const stein = erStein(t.slag),
            tilbake =
                this.naa +
                this.oya.tilbake(t.slag, h.tilbake) *
                    (stein && kan(this.sp, 'raskgrunn')
                        ? 0.67
                        : erTre(t.slag) && kan(this.sp, 'skogvokter')
                          ? 0.5
                          : 1);
        // En seig åre har mer å gi.
        const mer = stein && kan(this.sp, 'seigaare') && this.rgn() < 0.25;
        if (mer) this.tall.vis('Mer igjen!', t.x, t.y + 2, t.z, 'ord', 1.2, 1.2);
        else this.natur.fell(t, j.vilR, tilbake);
        if (erTre(t.slag)) {
            lyd('knak');
            felte(this.sp);
            this.felletid = this.naa;
            this.samspill.mittTre(t, j.vilR);
        } else {
            if (h.redskap === 'hakke' && t.slag !== 'stein') gjor(this.sp, 'malm');
            if (t.slag === 'pinne' || t.slag === 'smaastein') gjor(this.sp, 'plukk');
            if (t.slag === 'siv') gjor(this.sp, 'plukk:siv', h.ut[0][1]);
            const rik =
                    h.redskap === 'hakke' &&
                    t.slag !== 'stein' &&
                    kan(this.sp, 'rikaare') &&
                    this.sp.gjort.malm! % (kan(this.sp, 'kongeaare') ? 3 : 5) === 0,
                ekstra = h.redskap === 'hakke' && kan(this.sp, 'bergkonge') ? 1 : 0,
                g = rik || (t.slag === 'urt' && kan(this.sp, 'gronn')) ? 2 : 1;
            for (const [q, n] of h.ut)
                this.slippTing(q, n * g + this.bonus(niv) + ekstra, t.x, t.y + 0.4, t.z);
            if (stein && t.slag !== 'edelstein' && !this.oya.egen) this.edelstein(t);
            lyd('fall', 0.5);
            this.oya.hentet(t);
        }
        this.gaSankeXp(h.ferdighet, h.xp);
        gjor(this.sp, 'hentet');
    }
    /** Av og til ligger det noe helt annet inni steinen. */
    private edelstein(t: Ting) {
        if (this.rgn() > EDELSJANSE * (kan(this.sp, 'skarptblikk') ? 2 : 1)) return;
        this.slippTing('edelstein', 1, t.x, t.y + 0.9, t.z);
        gjor(this.sp, 'edelstein');
        this.tavle.si('Det lå en edelstein i steinen!', 'god');
        lyd('fro');
        this.effekter.sprut(t.x, t.y + 1, t.z, 22, ['#ff5d8a', '#58e08a', '#5fb8ff', '#ffffff'], {
            fart: 3.5,
            opp: 6,
            s: 0.15,
            liv: 1.1,
            glo: true,
        });
    }
    private mangler = -99;
    /** Med bare hendene får du ingenting ut av et tre eller en stein. Den rister litt, og det er alt. */
    private manglerRedskap(t: Ting, r: 'oks' | 'hakke') {
        this.natur.ryst(t);
        lyd(r === 'oks' ? 'plukk' : 'stein', 0.4);
        if (this.naa - this.mangler < 6 && this.naa >= this.mangler) return;
        this.mangler = this.naa;
        lyd('nei', 0.5);
        this.tavle.si(r === 'oks' ? 'Du trenger ei øks.' : 'Du trenger ei hakke.', 'varsel');
    }
    /** En venn hogger i det samme treet. Det siste hugget er alltid ditt eller vennens, aldri begges. */
    delHugg(t: Ting, kraft: number) {
        this.tingliv.set(
            t.id,
            Math.max(0.01, (this.tingliv.get(t.id) ?? hentingAv(t).liv) - kraft)
        );
    }
    /** Høyt nivå gir av og til en ekstra. */
    private bonus(niv: number) {
        return this.rgn() < niv / 130 ? 1 : 0;
    }
    gaXpStille(f: Ferdighet, n: number) {
        const nytt = tren(this.sp, f, n);
        if (nytt) this.gaXp(f, 1);
    }
    /** Treet traff bakken. */
    private falt = (t: Ting, vei: number) => {
        const h = hentingAv(t),
            l = this.natur.hoydeAv(t),
            [sx, cz] = [Math.sin(vei), Math.cos(vei)],
            // Et langt tre lander også der du ikke står.
            d = Math.max(0, Math.hypot(t.x - this.jeg.x, t.z - this.jeg.z) - l * 0.5),
            v = klem(1.2 - d / 34, 0, 1),
            tyngde = klem(l / 20, 0.25, 1.3);
        lyd('tre', v * klem(0.55 + tyngde * 0.5, 0, 1));
        if (l > 11) lyd('dunk', v * 0.8);
        this.kamera.stot(0.3 * tyngde * v);
        if (this.sp.gjort.hogd === 1 && t.slag !== 'ung' && !this.sp.gjort.brak) {
            // Det første store treet hører hele skogen.
            this.sp.gjort.brak = 1;
            this.kamera.stot(0.35);
            lyd('dunk', 1);
            this.funn.dyr.letterFra(t.x, t.y + l * 0.5, t.z, 9);
            this.tavle.si('Hele skogen hørte det!', 'god');
        }
        // Støvet står opp langs hele stammen, og løvet virvler der krona slo ned.
        const biter = Math.round(klem(l / 2, 3, 11));
        for (let i = 1; i <= biter; i++) {
            const u = i / biter,
                x = t.x + sx * l * u,
                z = t.z + cz * l * u,
                y = this.gulv(x, z);
            this.effekter.sprut(x, y + 0.2, z, 4, ['#d9cba6', '#b9b089'], {
                fart: 3.4,
                opp: 1.8,
                s: 0.42,
                g: 0.7,
                liv: 1.1,
                spred: 0.9,
            });
            if (u > 0.4)
                this.effekter.sprut(x, y + 0.7, z, 8, LOVFARGE[t.slag] ?? LOVFARGE.lauv!, {
                    fart: 4.2,
                    opp: 5,
                    s: 0.24,
                    g: 4,
                    liv: 1.7,
                    spred: 1.3,
                });
        }
        // Felte en annen det, er veden og resten deres.
        if (this.samspill.erAndres(t)) return;
        const niv = niva(this.sp, h.ferdighet);
        const g = kan(this.sp, 'dobbelved') && (this.sp.gjort.hogd ?? 0) % 4 === 0 ? 2 : 1;
        for (const [q, n] of h.ut)
            for (let i = 0, alle = n * g + this.bonus(niv); i < alle; i++) {
                // Veden ligger spredt langs stammen, men aldri så langt unna at du må lete.
                const u = Math.min(l * 0.45, 1.6 + ((i + 0.5) / alle) * 5),
                    x = t.x + sx * u,
                    z = t.z + cz * u;
                this.slippTing(q, 1, x, this.gulv(x, z) + 0.5, z);
            }
        // Treet river med seg dem det treffer. De kan rive med seg enda flere.
        let med = 0;
        if (kan(this.sp, 'trefall') && this.naa - this.felletid < 5)
            for (const o of [...this.natur.naert(t.x, t.z, Math.min(l, 18))]) {
                if (o === t || !erTre(o.slag) || med > 1) continue;
                const dx = o.x - t.x,
                    dz = o.z - t.z,
                    langs = dx * Math.sin(vei) + dz * Math.cos(vei),
                    bort = Math.abs(dx * Math.cos(vei) - dz * Math.sin(vei));
                if (langs < 0.6 || langs > l * 0.9 || bort > 1.5) continue;
                med++;
                this.natur.fell(o, vei + (this.rgn() - 0.5) * 0.5, this.naa + 240);
                lyd('knak', v);
                felte(this.sp);
                this.gaSankeXp('hogge', hentingAv(o).xp * 0.6);
            }
        /* et tre som faller, slår også monstre */
        const hendt: Treff[] = [];
        for (const k of this.fiender.liste) {
            const a = (k.x - t.x) * Math.sin(vei) + (k.z - t.z) * Math.cos(vei),
                b = Math.abs((k.x - t.x) * Math.cos(vei) - (k.z - t.z) * Math.sin(vei));
            if (k.t === 'dod' || a < 0 || a > l * 0.92 || b > 1.4) continue;
            const s = this.fiender.slaa(k, t.slag === 'ung' ? 14 : 34, t.x, t.z, 2, hendt);
            this.tall.vis(String(s), k.x, this.gulv(k.x, k.z) + 1.8, k.z, 'stort', 1.4);
            gjor(this.sp, 'felt:dyr');
        }
        this.fiender.hendt(hendt);
    };
    private hakkSkatt(s: Skatt) {
        const liv =
                (this.skattliv.get(s.id) ?? (s.slag === 'malm' ? 5 : 3)) -
                REDSKAP[this.sp.utstyr.hakke].kraft * TUNG.kraft,
            y = this.gulv(s.x, s.z);
        lyd('stein');
        if (s.slag === 'krystall') lyd('frys', 0.4);
        this.kamera.stot(0.05);
        this.hule!.scene.ryst(s, 1);
        setTimeout(() => this.hule?.scene.ryst(s, 0), 90);
        this.effekter.sprut(
            s.x,
            y + 0.7,
            s.z,
            9,
            s.slag === 'krystall' ? ['#8fe0ff', '#e6fbff'] : ['#f09550', '#8d879f'],
            { fart: 4, opp: 5, glo: s.slag === 'krystall' }
        );
        if (liv > 0) return void this.skattliv.set(s.id, liv);
        this.taSkatt(s);
    }
    taSkatt(s: Skatt, stille = false) {
        const h = this.hule!;
        if (h.tatt.has(s.id)) return;
        h.tatt.add(s.id);
        h.scene.fjern(s);
        const y = this.gulv(s.x, s.z);
        if (stille) return;
        this.huskSkatt(h.h, s);
        for (const [t, n] of s.innhold) this.slippTing(t, n, s.x, y + 0.8, s.z);
        if (s.kobber) this.faPenger(s.kobber, s.x, y + 1, s.z);
        if (s.slag === 'kiste') {
            lyd('seier', 0.4);
            this.effekter.sprut(s.x, y + 0.9, s.z, 26, ['#ffcf4a', '#fff2b0'], {
                fart: 4,
                opp: 7,
                s: 0.15,
                liv: 1.1,
                glo: true,
            });
            if (s.id === 'kH' && h.h.sted) this.storkista(h.h.sted, s);
            // To troll vokter kista i niende rom. Hjertesteinen deres er verdt slagene.
            else if (s.id === `k${TROLLROM}` && !h.h.sted) this.hjertestein('trollrom');
            // Sidekamrene i Dalgrotta må du lete etter.
        } else this.gaSankeXp('grave', 18);
    }
    /** Det du har tatt i en hule, er borte til i morgen, også om siden lastes på nytt. */
    private huskSkatt(h: Hule, s: Skatt) {
        const g = this.sp.gjort,
            nr = h.skatter.indexOf(s);
        if (nr < 50) g[`tatt:${h.fro}`] = (g[`tatt:${h.fro}`] ?? 0) + 2 ** nr;
    }
    private tattFoer(h: Hule) {
        const g = this.sp.gjort,
            ut = new Set<string>();
        if (g.tattdag !== this.idag()) {
            for (const k in g) if (k.startsWith('tatt:')) delete g[k];
            g.tattdag = this.idag();
        }
        const tall = g[`tatt:${h.fro}`] ?? 0;
        h.skatter.forEach((q, i) => {
            if (Math.floor(tall / 2 ** i) % 2) ut.add(q.id);
        });
        return ut;
    }
    /** Kjempas slag knuser iskrystaller, og da blir det glatt. */
    knusIs(x: number, z: number, d: number) {
        if (!this.hule) return;
        for (const s of this.hule.h.skatter) {
            if (
                s.slag !== 'krystall' ||
                this.hule.tatt.has(s.id) ||
                Math.hypot(s.x - x, s.z - z) > d
            )
                continue;
            this.hule.tatt.add(s.id);
            this.hule.scene.fjern(s);
            this.stoffer.is(s.x, s.z, 3.2);
            this.effekter.sprut(s.x, this.gulv(s.x, s.z) + 1, s.z, 24, ['#8fe0ff', '#e6fbff'], {
                fart: 7,
                opp: 6,
                s: 0.22,
                glo: true,
            });
            lyd('knus');
        }
    }
    private rull() {
        const j = this.jeg,
            { kropp } = this;
        if (j.rull > 0 || kropp.modus === 'svom') return;
        if (kropp.modus !== 'gaa') return kropp.slippTaket();
        const l = Math.hypot(this.styring.gaa.x, this.styring.gaa.y);
        if (l > 0.1) j.r = j.vilR = this.retning().r;
        this.motvern.senk();
        j.rull = 0.38;
        this.rulltid = this.naa + 0.38;
        gjor(this.sp, 'rullet');
        j.slag = -1;
        this.usaarbar = Math.max(this.usaarbar, 0.3);
        this.kamera.drag(5);
        lyd('rull');
        this.effekter.sprut(j.x, j.y + 0.1, j.z, 6, ['#d8c8a8', '#ffffff'], {
            fart: 2,
            opp: 1.5,
            s: 0.2,
            g: 3,
        });
    }
    spis(valgt?: Tingen) {
        const m = MAT.find(([t]) => (!valgt || t === valgt) && antall(this.sp.sekk, t)),
            slapp = this.kropp.pust < this.kropp.maks * 0.8;
        if (!m) return void (this.tavle.si('Du har ingen mat i sekken.', 'varsel'), lyd('nei'));
        if (
            this.sp.liv >= maksLiv(this.sp) &&
            !(slapp && m[0] === 'fiskesuppe') &&
            // Den aller første fisken får du alltid spise.
            (!this.oya.egen || this.sp.gjort.spist)
        )
            return void this.tavle.si('Du er ikke sulten.', 'vanlig');
        ta(this.sp.sekk, m[0]);
        gjor(this.sp, 'spist');
        this.metthet += m[1];
        if (m[0] === 'fiskesuppe' || kan(this.sp, 'matglede')) this.kropp.pust = 1e9;
        lyd('spis');
        this.jeg.spiser = 1;
        this.effekter.sprut(this.jeg.x, this.jeg.y + 1.5, this.jeg.z, 10, ['#ff9fb0', '#ff5d73'], {
            fart: 1.4,
            opp: 3,
            g: 1,
            s: 0.15,
            liv: 1,
            glo: true,
        });
        this.tavle.endret();
    }
    private metthet = 0;
    /** Livet til kjempa sist vi så etter. */
    private sjefsliv = 1e9;
    /** Maten du nettopp spiste, virker fortsatt. */
    get spiser() {
        return this.metthet > 0;
    }
    private rulltid = -9;
    /** Stupslaget treffer bakken: alt rundt deg får seg en smell. */
    smell(hoyde: number) {
        const j = this.jeg,
            r = 3.2 + hoyde * 0.12,
            hendt: Treff[] = [];
        for (const k of this.fiender.liste) {
            const d = Math.hypot(k.x - j.x, k.z - j.z) - breddeAv(k);
            if (k.t === 'dod' || d > r) continue;
            const s =
                    naerAv(this.sp.utstyr, niva(this.sp, 'naerkamp')) *
                    virkning(this.sp, this.vaapenet) *
                    (1.6 + hoyde * 0.12) *
                    (1.15 - (d / r) * 0.4),
                gitt = this.fiender.slaa(k, s, j.x, j.z, 13, hendt);
            this.tall.vis(String(gitt), k.x, this.gulv(k.x, k.z) + 1.8, k.z, 'stort', 1.5);
        }
        this.fiender.hendt(hendt);
        this.smellring.vis(j.x, j.y + 0.12, j.z, r);
        this.effekter.sprut(j.x, j.y + 0.2, j.z, 34, ['#d8c8a8', '#ffffff', '#ffe27a'], {
            fart: 10,
            opp: 4,
            s: 0.24,
            liv: 0.6,
        });
        this.kamera.stot(0.26);
        this.kamera.dytt(0, -1, 0, 0.3);
        this.frys = 0.09;
        lyd('hardt', 1);
        lyd('dunk', 0.7);
    }
    /** Ilden sprenger løs stein og malm. */
    private sprengt(x: number, z: number) {
        for (const t of [...this.natur.naert(x, z, 3.4)]) {
            const h = HENT[t.slag];
            if (h?.redskap !== 'hakke') continue;
            if (niva(this.sp, h.ferdighet) < (h.niva ?? 0) || this.sp.utstyr.hakke < (h.trinn ?? 0))
                continue;
            this.tingliv.set(t.id, 0.01);
            this.hakk(t);
            gjor(this.sp, 'sprengt');
        }
    }
    /** Malm i nærheten blinker til for den som har øye for det. */
    private malmsyn(dt: number) {
        if (this.hule || (this.malmtid -= dt) > 0) return;
        this.malmtid = 0.22;
        if (!kan(this.sp, 'malmsyn')) return;
        const l = [...this.natur.naert(this.jeg.x, this.jeg.z, 42)].filter(
                (t) => HENT[t.slag]?.redskap === 'hakke' && t.slag !== 'stein'
            ),
            t = l[Math.floor(this.rgn() * l.length)];
        if (t)
            this.effekter.sprut(t.x, t.y + 0.7, t.z, 2, ['#fff2b0', '#ffffff'], {
                fart: 0.5,
                opp: 1.2,
                g: -0.4,
                s: 0.13,
                spred: 0.9,
                liv: 0.9,
                glo: true,
            });
    }
    private malmtid = 0;
    private felletid = -9;
    skadet(n: number, fx: number, fz: number, dytt: number, fraElev = false, fra?: Kryp) {
        if (this.usaarbar > 0 || this.trygg > 0 || this.nede > 0) return;
        // De når deg ikke når du står høyt over dem.
        if (dytt && !this.hule && this.jeg.y - this.gulv(fx, fz) > 2.6) return;
        if (fra && this.motvern.tar(fra)) {
            this.usaarbar = 0.35;
            return;
        }
        const j = this.jeg,
            som = kan(this.sp, 'sterksom') ? 0.92 : 1,
            vern = vernAv(
                // Med buen eller to hender henger skjoldet på ryggen.
                medVern(this.sp),
                fraElev ? 1 : niva(this.sp, 'slaas')
            ),
            // Har du falt mye i det siste, slår de litt svakere. Ryggen i Haugen er lik for alle.
            mild = fraElev || this.haug.her ? 1 : mildere(this.sp);
        let s = Math.max(1, Math.round(n * slipper(vern) * som * mild));
        if (this.formler.stein) s = Math.max(1, Math.round(s * STEINVERN));
        this.sp.liv -= s;
        for (const k of KLAERNE) this.sliter(k);
        this.usaarbar = 0.55;
        this.skadetid = 0;
        const d = Math.hypot(j.x - fx, j.z - fz) || 1;
        // Et slag kaster deg av dyret, om det ikke er jerven du sitter på.
        if (dytt && !this.funn.dyr.ri.evne('seig')) this.funn.dyr.ri.av();
        this.kropp.dytt(((j.x - fx) / d) * dytt * 1.6, ((j.z - fz) / d) * dytt * 1.6);
        this.brutroll.truffet(dytt, (j.x - fx) / d, (j.z - fz) / d);
        // Lenge nok til to røde blink, så du rekker å se det.
        j.blink = 0.5;
        this.visTraff(fx - j.x, fz - j.z);
        this.frys = 0.06;
        this.kamera.stot(0.2);
        this.kamera.dytt(
            (j.x - fx) / d,
            0,
            (j.z - fz) / d,
            klem(0.06 + Math.abs(dytt) * 0.016, 0.06, 0.26)
        );
        lyd('au');
        this.tall.vis(`−${s}`, j.x, j.y + 2.1, j.z, 'vondt', 1.5, 1.9);
        this.effekter.sprut(j.x, j.y + 1, j.z, 10, ['#ff5d73', '#ffffff'], {
            fart: 5,
            opp: 4,
            s: 0.15,
        });
        if (this.sp.liv <= 0) this.falle();
        this.tavle.endret();
    }
    skadetid = 9;
    private traffNr = 0;
    /** Skjermkanten gløder på den siden slaget kom fra. Uten en side (kulde, ild) gløder den rundt det hele. */
    private visTraff(dx: number, dz: number) {
        const f = this.kamera.c.getWorldDirection(new T.Vector3()),
            vinkel = Math.atan2(dz * f.x - dx * f.z, dx * f.x + dz * f.z);
        this.tavle.sett({
            traff: {
                id: ++this.traffNr,
                side: Math.hypot(dx, dz) > 0.2 ? vinkel : null,
            },
        });
    }
    /** Våpenet du slår med på nært hold. */
    private get vaapenet() {
        return this.sp.utstyr.tohand ? ('tohand' as const) : ('vaapen' as const);
    }
    private sliter(k: Slitedel) {
        const hva = slit(this.sp, k);
        if (hva) this.siSlitt(k, hva);
    }
    private siSlitt(k: Slitedel, hva: 'slitt' | 'utslitt') {
        const navn = UTSTYRNAVN(k, this.sp.utstyr[k]);
        this.tavle.si(
            hva === 'slitt' ? `${navn}: snart utslitt` : `${navn}: utslitt`,
            hva === 'slitt' ? 'vanlig' : 'varsel'
        );
        this.tavle.endret();
    }
    private falle() {
        this.sp.liv = 0;
        this.styring.slipp();
        lyd('tap');
        gjor(this.sp, 'slaatt');
        if (!this.haug.her) {
            falt(this.sp);
            for (const q of slitAvFall(this.sp)) this.siSlitt(q.k, q.hva!);
        }
        // I de farlige landene blir sekken liggende der du falt. I Dalen har du den alltid med hjem.
        // Det gjelder hulene også, helt til Haugkallen er slått: krukkene trengs der du falt.
        const trygg = this.oya.egen,
            land = this.hule || trygg ? 'dal' : landsdel(this.jeg.x, this.jeg.z),
            hule = this.hule?.h,
            harNoe = this.sp.sekk.some((p) => p),
            mister = harNoe && !this.rolig;
        if (hule) {
            const her = `${hule.fro}:${romVed(hule, this.jeg.x, this.jeg.z).i}`;
            this.nederlag = { her, n: this.nederlag.her === her ? this.nederlag.n + 1 : 1 };
        }
        // Er sekken igjen, må du rekke å lese hvor den ligger. Du kan også våkne med en gang.
        this.nede = mister ? 14 : 5;
        this.mistet = mister;
        if (!mister) {
            this.tavle.sett({
                fall: {
                    hvor: '',
                    lenge: !harNoe
                        ? this.hauger.some((q) => q.mistet)
                            ? 'Sekken din ligger fortsatt der du mistet den.'
                            : 'Du hadde ingenting i sekken.'
                        : hule
                          ? 'Sekken har du fortsatt.'
                          : trygg
                            ? 'Alt du hadde med deg, har du fortsatt.'
                            : 'Her i Dalen mister du aldri sekken.',
                    igjen: '',
                },
            });
            return this.samspill.falt();
        }
        if (this.nett?.iTaaka()) {
            // Her bestemmer tjeneren. Sekken din blir liggende så alle kan se den.
            this.nett.si(['fall', this.jeg.x, this.jeg.z, this.sp.sekk], true);
            this.tavle.sett({
                fall: {
                    hvor: 'Sekken din ligger igjen i Tåkelandet.',
                    lenge: 'Den ligger der i en halv time. Den som finner den først, får den.',
                    igjen: 'Faller du her en gang til i dag, beholder du sekken.',
                },
            });
        } else {
            const rom = hule && romVed(hule, this.jeg.x, this.jeg.z).i % 100;
            this.leggHaug(this.jeg.x, this.jeg.z, this.sp.sekk, true);
            this.tavle.sett({
                fall: {
                    hvor: hule
                        ? `Sekken din ligger i rom ${rom} i ${hule.sted?.navn ?? 'Dalgrotta'}.`
                        : `Sekken din ligger der du falt, ${HVOR[land]}.`,
                    lenge: hule
                        ? 'Den venter på deg. Fra i morgen ligger den ved åpningen av hula.'
                        : 'Den blir liggende til du henter den. Kompasset viser veien.',
                    igjen: 'Faller du en gang til, ligger denne sekken der fortsatt.',
                },
            });
        }
        this.sp.sekk = tomSekk(this.sp.sekk.length);
        this.samspill.falt();
    }
    /** En venn reiste deg opp. Da er det som om du aldri falt. */
    reisDeg(liv: number) {
        this.nede = 0;
        this.jeg.ned = 0;
        this.jeg.kvetsj = 0.3;
        this.mistet = false;
        this.sp.liv = Math.round(liv);
        this.usaarbar = 2.5;
        this.sp.gjort.slaatt = Math.max(0, (this.sp.gjort.slaatt ?? 1) - 1);
        this.nederlag.n = 0;
        this.tavle.sett({ fall: null });
        // Falt sekken din ut, tar du den på deg igjen. I Tåkelandet kan en annen ha vært raskere.
        const ved = (q: { x: number; z: number }) =>
                Math.hypot(q.x - this.jeg.x, q.z - this.jeg.z) < 3,
            fro = this.hule?.h.fro ?? 0,
            min = this.hauger.find((q) => q.mistet && q.hule === fro && ved(q)),
            iTaaka = !this.hule && [...(this.nett?.hauger.values() ?? [])].find(ved);
        if (min) this.taHaug(min);
        else if (iTaaka) this.nett!.si(['ta', iTaaka.id], true);
        this.tavle.endret();
    }
    private mistet = false;
    /** Rommet du falt i sist, og hvor mange ganger på rad. */
    private nederlag = { her: '', n: 0 };
    /** Har samme rom slått deg flere ganger, får du vite hva som hjelper. */
    private raad() {
        if (this.nederlag.n < 2) return '';
        const { sekk, utstyr } = this.sp;
        if (antall(sekk, 'ild')) return ' Kast ildkrukker på dem før de når deg.';
        if (!MAT.some(([t]) => antall(sekk, t))) return ' Ta med stekt mat neste gang.';
        return utstyr.vaapen < 3 ? ' Et bedre sverd hjelper.' : ' Rull unna når gulvet lyser rødt.';
    }
    /** Du er alt ranet i dag, så sekken blir med deg hjem. */
    mistetIngenting() {
        this.mistet = false;
        const lenge = 'Du er ranet én gang i dag alt, så denne gangen beholder du sekken.';
        if (this.nede > 0) this.tavle.sett({ fall: { hvor: '', lenge, igjen: '' } });
        else this.tavle.si(lenge, 'god');
    }
    /** Eleven har lest det som står, og vil videre. */
    vaaknOpp() {
        if (this.nede > 0) this.nede = 0.001;
    }
    /** Sekken til noen som falt i Tåkelandet. */
    faaSekk(l: Sekk) {
        const rest: Sekk = [];
        for (const p of l) {
            if (!p) continue;
            const n = legg(this.sp.sekk, p.t, p.n);
            if (n) rest.push({ t: p.t, n });
        }
        if (rest.length) this.leggHaug(this.jeg.x, this.jeg.z, rest);
        lyd('plukk', 1, 5);
        this.tavle.si(
            rest.length ? 'Du tok det du hadde plass til.' : 'Du fikk hele sekken.',
            'god'
        );
    }
    private vaakne() {
        const ved = this.hulene.vaaknested,
            h = this.hule?.h,
            sted = h?.sted ?? null,
            // De du har såret, er såret når du kommer tilbake. Bare kjempene rekker å hvile seg litt.
            saaret =
                h && !this.fiender.speiler
                    ? this.fiender.liste
                          .filter((k) => k.t !== 'dod' && k.liv < k.maks)
                          .map((k) => ({ ...k, rom: romVed(h, k.hx, k.hz).i }))
                    : [];
        if (this.hule) this.gaaUt(false);
        this.nede = 0;
        this.jeg.ned = 0;
        this.sp.liv = maksLiv(this.sp);
        if (ved) {
            // Bålet i hula brenner fortsatt, så du kan prøve igjen med en gang.
            this.gaaInn(ved.rom, sted, true);
            for (const q of saaret) {
                const k = this.fiender.liste.find(
                    (f) =>
                        f.dyr === q.dyr &&
                        f.liv === f.maks &&
                        romVed(this.hule!.h, f.hx, f.hz).i === q.rom
                );
                if (k) k.liv = erHulesjef(k) ? q.liv + (k.maks - q.liv) / 4 : q.liv;
            }
            this.usaarbar = 2;
            this.tavle.sett({ fall: null });
            this.tavle.si(
                this.mistet
                    ? 'Du våknet ved bålet. Sekken ligger der du falt.'
                    : `Du våknet ved bålet.${this.raad()}`,
                this.mistet ? 'varsel' : 'vanlig'
            );
            return;
        }
        const v = this.by.soner.find((s) => s.slag === 'vertshus')!,
            g = this.sp.gjort,
            // Den som fortsatt er på øya, våkner ved bålet der.
            paaOya_ = !g.iland,
            hjem = paaOya_
                ? { ...this.oya.vaaknested, r: Math.PI, y: undefined, hvor: 'ved bålet på øya' }
                : (this.aasene.vaaknested ??
                  this.svartboka.vaaknested ??
                  this.elva.vaaknested ??
                  this.huset.vaaknested ??
                  this.samfunn.vaknested(this.jeg.x, this.jeg.z));
        this.fiender.tom();
        // Et stykke ut på torget, så kameraet får plass mellom deg og husveggen.
        const d = Math.hypot(v.x, v.z),
            k = (d - 5) / d;
        this.flyttTil(hjem?.x ?? v.x * k, hjem?.z ?? v.z * k, hjem?.r ?? Math.atan2(-v.x, -v.z));
        this.varm();
        if (hjem?.y) this.jeg.y = hjem.y + 0.7;
        this.usaarbar = 2;
        this.tavle.sett({ fall: null });
        this.tavle.si(
            `Du våknet ${hjem?.hvor ?? 'på vertshuset'}.${this.sekkpunkt && this.mistet ? ' Kompasset viser veien til sekken.' : ''}`
        );
    }
    retning() {
        const { x: ix, y: iy } = this.styring.gaa,
            { front } = this,
            v = front.paa ? front.v : this.kamera.vend,
            l = Math.hypot(ix, iy),
            x = Math.sin(v) * iy - Math.cos(v) * ix,
            z = Math.cos(v) * iy + Math.sin(v) * ix,
            r = Math.atan2(x, z);
        return {
            l: l * (front.bak ? BAKLENGS : 1),
            x: x / (l || 1),
            z: z / (l || 1),
            /** Dit du er på vei, og dit kroppen er vendt mens du går dit. */
            r,
            kropp: front.paa ? front.kropp(ix, iy) : r,
        };
    }
    /** Står du ved noe du kan slå på? Da slår venstre museknapp med en gang. */
    private harMaal() {
        const j = this.jeg,
            naer = (q: { x: number; z: number }, d: number) =>
                Math.hypot(q.x - j.x, q.z - j.z) < d &&
                Math.abs(vinkel(this.front.v, Math.atan2(q.x - j.x, q.z - j.z))) < 1.9;
        if (this.fiske.fase) return true;
        if (this.fiender.liste.some((k) => k.t !== 'dod' && naer(k, 4.6 + ARTER[k.dyr].r)))
            return true;
        if (this.nett?.iTaaka())
            for (const a of this.nett.andre.liste.values()) if (naer(a.f, 4)) return true;
        return this.hule
            ? this.hule.h.skatter.some(
                  (s) => !this.hule!.tatt.has(s.id) && s.slag !== 'kiste' && naer(s, 2.5)
              )
            : !!this.hentbar();
    }
    /* ---------- krukker ---------- */
    /** Der krukka lander: der musa peker, ellers på nærmeste monster foran deg. */
    finnSikte() {
        const j = this.jeg,
            p = this.siktpunkt,
            m = this.styring.peker;
        if (m && performance.now() / 1000 - m.tid < 4 && this.pekPaa(m.x, m.y)) return;
        let best = 1e9;
        const v = this.front.paa ? this.front.v : this.kamera.vend;
        let t: Kryp | null = null;
        for (const k of this.fiender.liste) {
            if (k.t === 'dod') continue;
            const d = Math.hypot(k.x - j.x, k.z - j.z),
                a = Math.abs(vinkel(v, Math.atan2(k.x - j.x, k.z - j.z)));
            if (d > 15 || a > 1.4) continue;
            if (d + a * 6 < best) {
                best = d + a * 6;
                t = k;
            }
        }
        p.x = t ? t.x + t.vx * 0.35 : j.x + Math.sin(v) * 6.5;
        p.z = t ? t.z + t.vz * 0.35 : j.z + Math.cos(v) * 6.5;
        this.kortInn();
    }
    private kortInn() {
        const j = this.jeg,
            p = this.siktpunkt,
            d = Math.hypot(p.x - j.x, p.z - j.z),
            maks = 16;
        if (d > maks) {
            p.x = j.x + ((p.x - j.x) / d) * maks;
            p.z = j.z + ((p.z - j.z) / d) * maks;
        }
        if (!this.hule) return;
        // Krukka stopper ved veggen.
        for (let i = 1; i <= 24; i++) {
            const x = j.x + ((p.x - j.x) * i) / 24,
                z = j.z + ((p.z - j.z) * i) / 24;
            if (!seerI(this.hule.h, j.x, j.z, x, z)) {
                p.x = j.x + ((p.x - j.x) * (i - 1)) / 24;
                p.z = j.z + ((p.z - j.z) * (i - 1)) / 24;
                return;
            }
        }
    }
    private pekPaa(mx: number, my: number) {
        const c = this.kamera.c,
            o = c.position,
            r = PLASS.set(mx, my, 0.5).unproject(c).sub(o).normalize();
        for (let d = 2; d < 60; d += 0.4) {
            const x = o.x + r.x * d,
                y = o.y + r.y * d,
                z = o.z + r.z * d;
            if (y > this.gulv(x, z)) continue;
            this.siktpunkt.x = x;
            this.siktpunkt.z = z;
            this.kortInn();
            return true;
        }
        return false;
    }
    kast(k: Krukke) {
        const j = this.jeg;
        this.effekter.settSikte(null);
        if (j.rull > 0 || j.kast > 0) return;
        if (!ta(this.sp.sekk, k)) return this.tavle.mangler(k);
        // Flinke kastere får av og til igjen krukka.
        if ((this.sp.gjort.kast ?? 0) % 4 === 3 && kan(this.sp, 'raskhand'))
            legg(this.sp.sekk, k, 1);
        this.finnSikte();
        const { x, z } = this.siktpunkt;
        j.vilR = j.r = Math.atan2(x - j.x, z - j.z);
        j.kast = 0.34;
        j.slag = -1;
        lyd('sving');
        gjor(this.sp, 'kast');
        gjor(this.sp, `kast:${k}`);
        this.egetKast = this.naa;
        this.nett?.si(
            ['k', k, +x.toFixed(1), +z.toFixed(1), +j.x.toFixed(1), +j.z.toFixed(1)],
            true
        );
        this.slippKrukke(k, x, z, j.x, j.z, true);
        this.tavle.endret();
    }
    /** Krukka flyr og knuser, enten det er du eller en annen som kaster. */
    slippKrukke(k: Krukke, x: number, z: number, fx: number, fz: number, min = false) {
        const st = this.stoffer;
        this.effekter.kastKrukke(
            k,
            { x: fx, y: this.gulv(fx, fz) + 1.5, z: fz },
            { x, y: this.gulv(x, z), z },
            () => {
                st.kast(k, x, z, fx, fz);
                if (min && k !== 'tau' && k !== 'aate' && kan(this.sp, 'storkrukke'))
                    // Fire små kast rundt det første gir en større flekk.
                    for (const v of [0.8, 2.37, 3.94, 5.51])
                        st.kast(k, x + Math.sin(v) * 1.5, z + Math.cos(v) * 1.5, fx, fz);
                if (min && k === 'ild' && !this.hule && kan(this.sp, 'sprenge')) this.sprengt(x, z);
                const d = klem(1.2 - Math.hypot(x - this.jeg.x, z - this.jeg.z) / 26, 0.1, 1);
                if (k !== 'tau') lyd('knus', d);
                lyd(
                    k === 'ild'
                        ? 'brann'
                        : k === 'is'
                          ? 'frys'
                          : k === 'olje'
                            ? 'skvulp'
                            : k === 'royk'
                              ? 'puff'
                              : 'klikk',
                    d
                );
                if (k === 'ild') this.kamera.stot(0.12 * d);
            }
        );
    }
    /* ---------- lage ting ---------- */
    /** På alle basene henter de som jobber ved benkene, det du har liggende i banken. */
    get bankVed() {
        const { x, z } = this.jeg;
        return !this.hule && (this.oya.egen || baseVed(x, z) >= 0)
            ? this.sp.bank
            : // Hos brutrollet også, så en full sekk aldri stopper natta.
              this.brutroll.her
              ? this.sp.bank
              : undefined;
    }
    /** Kan du lage dette nå? Sier fra om sekken er full, så du slipper å stå og jobbe forgjeves. */
    kanLage(op: Oppskrift) {
        const s = this.sp,
            bank = this.bankVed;
        if ((niva(s, op.ferdighet) < op.niva && !HJELPES.has(op.id)) || laeresAv(s, op))
            return false;
        if (!harTil(s.sekk, op, bank)) return false;
        if ('utstyr' in op.ut) return !harSaaGod(s, op.ut.utstyr, op.ut.trinn);
        if ('sekk' in op.ut) return s.sekk.length < SEKKENE[op.ut.sekk].plasser;
        if ('piler' in op.ut) return (s.piler ?? 0) < MAKSPILER;
        const kopi = (l?: Sekk) => l?.map((p) => (p ? { ...p } : null));
        if (
            lag(kopi(s.sekk)!, op, kopi(bank)) ||
            (this.brutroll.her && lag(kopi(s.bank)!, op, kopi(s.sekk))) ||
            this.iHistorien(op.ut.ting)
        )
            return true;
        this.fullSekk('Selg noe, eller legg det i banken.');
        return false;
    }
    lagTing(op: Oppskrift) {
        const s = this.sp,
            bank = this.bankVed;
        if (!this.kanLage(op)) return false;
        if ('utstyr' in op.ut) {
            lag(s.sekk, op, bank);
            const forsteBue = op.ut.utstyr === 'bue' && !s.utstyr.bue;
            taPaa(s, op.ut.utstyr, op.ut.trinn as Trinn);
            if (op.ut.utstyr === 'tohand') s.gjort.buestil = 0;
            // Den nye buen har du i hånda med en gang, med noe å skyte med.
            if (forsteBue) {
                s.piler = (s.piler ?? 0) + FORSTEPILER;
                s.gjort.buestil = 1;
            }
            this.nett?.lagre();
            this.tavle.si(
                `Du laget ${UTSTYRNAVN(op.ut.utstyr, op.ut.trinn).toLowerCase()}. ${verdien(s.utstyr, op.ut.utstyr, niva(s, stilFor(op.ut.utstyr)))}`,
                'god'
            );
        } else if ('sekk' in op.ut) {
            const { plasser } = SEKKENE[op.ut.sekk];
            lag(s.sekk, op, bank);
            this.nySekk(plasser, false);
        } else if ('piler' in op.ut) {
            lag(s.sekk, op, bank);
            s.piler = Math.min(MAKSPILER, (s.piler ?? 0) + op.ut.piler);
        } else if (
            !lag(s.sekk, op, bank) &&
            !(this.brutroll.her && lag(s.bank, op, s.sekk)) &&
            // Det historien ber deg lage, får alltid plass.
            !(
                'ting' in op.ut &&
                this.iHistorien(op.ut.ting) &&
                this.gjorPlass(op.ut.ting, op.inn) &&
                lag(s.sekk, op, bank)
            )
        ) {
            this.fullSekk('Selg noe, eller legg det i banken.');
            return false;
        }
        lyd(
            op.benk === 'smie'
                ? 'smi'
                : op.benk === 'ovn'
                  ? 'brann'
                  : op.benk === 'gryte'
                    ? 'spis'
                    : 'hugg'
        );
        gjor(s, `lagd:${op.id}`);
        // Den som er flink, får av og til to for prisen av én.
        const nr = s.gjort[`lagd:${op.id}`] ?? 0,
            to =
                (op.ferdighet === 'smi' && nr % 4 === 0 && kan(s, 'dobbeltstop')) ||
                (op.ferdighet === 'koke' && nr % 3 === 0 && kan(s, 'rauskokk'));
        if (to && 'ting' in op.ut && !legg(s.sekk, op.ut.ting, 1)) {
            this.tavle.si('Du fikk én ekstra!', 'god');
            lyd('fro');
        }
        this.gaXp(op.ferdighet, op.xp);
        const j = this.jeg;
        j.kvetsj = 0.16;
        this.effekter.sprut(
            j.x + Math.sin(j.r) * 0.9,
            j.y + 1.1,
            j.z + Math.cos(j.r) * 0.9,
            14,
            op.benk === 'arbeidsbenk' ? ['#f0d2a0', '#ffffff'] : ['#ffb63c', '#fff2a8'],
            { fart: 3, opp: 5, s: 0.13, glo: op.benk !== 'arbeidsbenk' }
        );
        return true;
    }
    private nySekk(plasser: number, fest = true) {
        const { sekk, utstyr } = this.sp;
        while (sekk.length < plasser) sekk.push(null);
        const fra = utstyr.sekk,
            n = (utstyr.sekk = sekktrinn(plasser));
        this.nett?.lagre();
        // Har du laget den selv, holder det med en beskjed. Kjøper du den, ser du den på deg.
        if (!fest) return this.tavle.si(`Nå har du plass til ${plasser} slags ting.`, 'god');
        this.feiring.start(
            SEKKENE[n].navn,
            `Nå har du plass til ${plasser} slags ting`,
            `sekk${n}`,
            'sekk',
            fra
        );
        lyd('niva');
    }
    /** Bytter til noe du har fra før. */
    kleDeg(k: Utstyrsplass, n: Trinn) {
        taPaa(this.sp, k, n);
        // Velger du et våpen i sekken, er det det du har i hånda.
        if ((k === 'vaapen' || k === 'tohand') && n) {
            this.sp.gjort.buestil = 0;
            if (k === 'vaapen') taPaa(this.sp, 'tohand', 0);
            this.jeg.holder = null;
        }
        this.nett?.lagre();
        this.tavle.endret();
        lyd('plukk', 0.9);
    }
    /** Utstyr du får av noen i en historie, med fest og alt. Har du noe bedre, beholder du det på. */
    faUtstyr(k: Utstyrsplass, n: Trinn) {
        const s = this.sp,
            fra = s.utstyr[k];
        if (grad(eid(s, k)) >= n) return;
        taPaa(s, k, n);
        this.nett?.lagre();
        this.feiring.start(
            UTSTYRNAVN(k, n),
            verdien(s.utstyr, k, niva(s, 'slaas')),
            `${k}${n}`,
            k,
            fra
        );
    }
    /** Smeden gjør det du peker på helt igjen. */
    reparer(l: Reparasjon[]) {
        if (!reparer(this.sp, l)) return lyd('nei');
        lyd('mynt');
        lyd('hugg');
        this.nett?.lagre();
        this.tavle.endret();
    }
    /** Merket viser veien til den nærmeste smia. */
    visSmia() {
        const j = this.jeg,
            smier = this.by.soner.filter((q) => q.slag === 'benk' && q.benk === 'smie'),
            naermest = smier.sort(
                (a, b) => Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z)
            )[0];
        if (!naermest) return;
        this.samfunn.merke = { x: naermest.x, z: naermest.z, navn: 'Smia', ikon: 'vaapen2' };
        lyd('klikk');
        this.tavle.endret();
    }
    kjopSekk({ plasser, pris }: Sekkvare) {
        const s = this.sp;
        if (s.penger < pris || s.sekk.length >= plasser) return lyd('nei');
        s.penger -= pris;
        this.nySekk(plasser);
        lyd('mynt');
        this.tavle.endret();
    }
    /* ---------- stallen ---------- */
    /** Et nytt dyr kommer løpende ut av stallen, og du ser det med en gang. */
    hentRidedyr(id: Ridedyrid) {
        const pris = RIDEDYR[id].pris;
        if (!hentDyr(this.sp, id)) return lyd('nei');
        if (pris) lyd('mynt');
        this.nyttDyr(id);
    }
    /** Fest når du får et dyr, samme hvordan du fikk det. */
    nyttDyr(id: Ridedyrid) {
        const d = RIDEDYR[id];
        this.nett?.lagre();
        this.tavle.sett({ vindu: null });
        this.tavle.nyttSted(d.navn, d.kan ?? d.om, `sal${Math.max(1, salen(this.sp))}`);
        lyd('seier', 0.9);
        if (!this.funn.dyr.ri.oppe) this.funn.dyr.ri.kall(id);
    }
    /** Dyret du vil ha med. Det kommer med en gang. */
    velgRidedyr(id: Ridedyrid) {
        this.vindu(null);
        this.funn.dyr.ri.kall(id);
        lyd('plystre');
    }
    /** Setter et merke der det ville dyret holder til. */
    visDyret(id: Ridedyrid) {
        const q = RIDEDYR[id].tem!;
        this.samfunn.merke = {
            x: q.x,
            z: q.z,
            navn: RIDEDYR[id].navn,
            ikon: `sal${RIDEDYR[id].sal}`,
        };
        this.vindu(null);
        this.tavle.si(
            q.natt
                ? 'Følg pila. Den kommer bare når det er mørkt.'
                : `Følg pila til ${RIDEDYR[id].den}`,
            'god'
        );
    }
    lagSal() {
        const s = this.sp,
            n = nesteSal(s);
        if (!n || niva(s, 'sy') < SALER[n].niva) return;
        if (!betal(s.sekk, this.bankVed ?? [], SALER[n].trengs)) return lyd('nei');
        s.gjort.sal = n;
        lyd('hugg');
        this.gaXp('sy', SALER[n].xp);
        this.tavle.si(`Du har laget en ${SALER[n].navn.toLowerCase()}`, 'god');
        this.nett?.lagre();
        this.tavle.endret();
    }
    private fulltid = -99;
    /**
     * Der du aldri mister sekken når du faller: på øya, i Dalen, i hulene som hører til en historie, og i
     * Dalgrotta før Haugkallen er slått.
     */
    private get rolig() {
        const { x, z } = this.jeg;
        return (
            this.oya.egen ||
            (this.hule
                ? !!this.hule.h.sted?.plan || !this.sp.gjort['kjempe:dal']
                : landsdel(x, z) === 'dal')
        );
    }
    /**
     * Sekken er full. Du får vite det én gang, og ikke igjen før det har gått en stund. Er alt i `trygghet`,
     * er det bare til å vite. Da sies det sjelden og uten lyd.
     */
    private fullSekk(hva: string, trygghet = false) {
        if (this.naa - this.fulltid < (trygghet ? 240 : 25) && this.naa >= this.fulltid) return;
        this.fulltid = this.naa;
        if (!trygghet) lyd('nei');
        const storre = this.sp.sekk.length < MAKSSEKK && gjor(this.sp, 'fullsekk') % 2 === 0;
        const full = this.sp.utstyr.sekk ? 'Sekken er full.' : 'Lommene er fulle.';
        // Havnet resten et trygt sted, skal du alltid få vite hvor, ellers dukker det opp ting du ikke kjenner.
        this.tavle.si(
            trygghet
                ? `${full} ${hva}`
                : `${full} ${!this.sp.utstyr.sekk ? 'Du trenger en sekk.' : storre ? 'På torget får du kjøpt en større.' : hva}`,
            trygghet ? 'vanlig' : 'varsel'
        );
    }
    /* ---------- prisene ---------- */
    pris(t: Tingen) {
        return Math.max(1, Math.round(this.samfunn.pris(t)));
    }
    kjopspris(t: Tingen) {
        return Math.max(2, Math.round(this.pris(t) * 1.6));
    }
    /** 0 er vanlig pris, 1 er dobbelt så dyrt. */
    prisendring(t: Tingen) {
        return this.samfunn.pris(t) / TING[t].pris - 1;
    }
    /** Markedet: selg `n`, eller så mange du har. */
    selg(t: Tingen, n: number) {
        const m = Math.min(n, antall(this.sp.sekk, t));
        if (!m || !ta(this.sp.sekk, t, m)) return;
        this.solgte(t, m);
        this.sp.penger += this.pris(t) * m;
        lyd('mynt');
        this.tavle.endret();
    }
    kjop(t: Tingen) {
        const p = this.kjopspris(t);
        if (this.sp.penger < p || !plassTil(this.sp.sekk, t)) return lyd('nei');
        this.sp.penger -= p;
        legg(this.sp.sekk, t, 1);
        this.solgte(t, -1);
        lyd('mynt');
        this.tavle.endret();
    }
    /** To plasser i sekken bytter innhold. */
    byttPlass(a: number, b: number) {
        const { sekk } = this.sp;
        [sekk[a], sekk[b]] = [sekk[b], sekk[a]];
        this.tavle.endret();
    }
    /** Legger det som ligger i en plass i sekken, på bakken foran deg. */
    leggFra(plass: number) {
        const p = this.sp.sekk[plass],
            j = this.jeg;
        if (!p) return;
        this.sp.sekk[plass] = null;
        this.leggHaug(j.x + Math.sin(j.r) * 1.6, j.z + Math.cos(j.r) * 1.6, [p]);
        lyd('klikk');
        this.tavle.endret();
    }
    solgte(t: Tingen, n: number) {
        this.samfunn.solgte(t, n);
        gjor(this.sp, `solgt:${t}`, n);
    }
    /* ---------- hula ---------- */
    /** Rommene du alt har tømt i hver hule. Der er monstrene borte ei stund. */
    private tomme = new Map<number, Map<number, number>>();
    /** Monstrene du har slått i hver hule. De ligger der de falt, også når du selv våkner ved bålet. */
    private falne = new Map<number, Falne[]>();
    gaaInn(rom = 1, sted: Smaahule | null = null, vaakner = false) {
        // Dyret blir med til åpningen, men ikke inn. Uten dette satt du og red på ingenting der nede, og
        // stundene som venter på at du går av, kom aldri. Da kom heller ikke stigen etter Haugkallen.
        this.funn.dyr.ri.av();
        this.fiender.tom();
        this.gamleSekker();
        const { h, scene } = this.forbered.hent(
                sted ? huletall(sted, this.idag()) : this.huleFro()
            ),
            tatt = this.tattFoer(h),
            tomt = this.tomme.get(h.fro) ?? new Map<number, number>();
        // Den som våkner ved bålet, er fortsatt på samme tur. Da kommer ingen tilbake imens.
        if (vaakner) for (const i of tomt.keys()) tomt.set(i, this.naa);
        const falne = (this.falne.get(h.fro) ?? []).filter(
            (f) => vaakner || this.naa - f.naar < TOMTROM
        );
        this.tomme.set(h.fro, tomt);
        this.falne.set(h.fro, falne);
        this.hule = {
            h,
            scene,
            tatt,
            tomt,
            falne,
            dypest: rom,
            seer: (a, b, c, d) => seerI(h, a, b, c, d),
            veien: (a, b, c, d, r) => veienI(h, a, b, c, d, r),
        };
        this.flokk.settKjempe(h.sted?.sjef ?? null);
        for (const q of h.skatter) if (tatt.has(q.id)) scene.fjern(q);
        this.scene.add(scene.rot);
        this.kamera.iHule(scene.fjelltopp);
        this.ute.visible = false;
        this.stoffer = new Stoffer(() => false);
        for (const [x, z, d] of h.olje) this.stoffer.dam(x, z, d, 'olje');
        for (const [x, z, d] of h.vann) this.stoffer.dam(x, z, d, 'vann');
        this.fyllHula();
        this.himmel.under = 1;
        this.nett?.gikkInn(h.fro);
        const nr = sted ? (vaakner ? rom : 1) : hvilerom(rom),
            stige = h.pynt.find((p) => p.slag === (vaakner ? 'baal' : 'stige') && p.rom === nr)!,
            q = h.rom.find((r) => r.i === stige.rom)!,
            dor = h.dorer.find((p) => p.rom === nr) ?? h.dorer[nr - 1],
            // Bålet i sjette rom står midt på gulvet. Da ser du mot døra videre.
            mot = Math.hypot(q.x - stige.x, q.z - stige.z) > 1 ? q : dor,
            d = Math.hypot(mot.x - stige.x, mot.z - stige.z),
            x = stige.x + ((mot.x - stige.x) / d) * 2,
            z = stige.z + ((mot.z - stige.z) / d) * 2,
            // Foran Haugkallen skal porten være det første du ser.
            ser = q.slag === 'port' ? dor : mot;
        this.flyttTil(x, z, Math.atan2(ser.x - x, ser.z - z));
        this.hulene.gikkInn(nr);
        this.krims.gikkInn();
        this.haug.gikkInn(vaakner);
        this.bryllup.gikkInn();
        this.brutroll.gikkInn();
        this.jon.gikkInn();
        this.rothula.gikkInn();
        // På ryggen skal du se landet du går gjennom, og på brua hvem som kommer.
        this.kamera.vipp = this.haug.her ? 0.42 : this.brutroll.her ? 0.5 : 0.72;
        this.kamera.avstand = this.fjernt ? 11 : 9.5;
        gjor(this.sp, sted ? 'smaahule' : 'hule');
        this.tavle.sett({ rom });
        // Den store kista fylles igjen i morgen.
        if (sted && this.sp.gjort[`kiste:${sted.id}`] === this.idag())
            this.taSkatt(
                h.skatter.find((s) => s.id === 'kH')!,
                true
            );
        if (vaakner) return;
        if (sted) {
            if (this.fant.id !== sted.id || this.naa - this.fant.naar > 40)
                this.tavle.nyttSted(sted.navn, sted.om);
        } else
            this.tavle.nyttSted(
                'Dalgrotta',
                nr === PORTEN
                    ? 'Haugkallen venter bak porten'
                    : nr > 1
                      ? 'Sjette rom'
                      : 'Tolv rom ned til Haugkallen'
            );
        lyd('dunk', 0.6);
    }
    /** Setter ut dem som bor i hula, bortsett fra dem som er slått. Med `utenfor` fyller vi bare på dem som er
     * lenger unna deg enn det. Slik er hula hel også når nettet falt ut mens tjeneren passet på den. */
    fyllHula(utenfor = 0) {
        if (!this.hule) return;
        const { h, tomt, falne } = this.hule,
            borte = [...falne],
            rolig = [...tomt].filter(([, naar]) => this.naa - naar < TOMTROM);
        for (const k of beboere(h, new Set(rolig.map(([i]) => i)))) {
            const rom = romVed(h, k.hx, k.hz).i,
                i = borte.findIndex((f) => f.rom === rom && f.dyr === k.dyr);
            if (i >= 0) borte.splice(i, 1);
            else if (Math.hypot(k.hx - this.jeg.x, k.hz - this.jeg.z) >= utenfor)
                this.fiender.legg(k);
        }
    }
    /** Hula ser lik ut hele dagen, og er ny i morgen. */
    huleFro = () => this.idag() % 9973;
    readonly idag = () => Math.floor(Date.now() / 86400000);
    /** Åpningen til hula du er i. */
    get inngang(): { x: number; z: number; r: number } | null {
        return this.hule && (this.hule.h.sted ?? { ...DALGROTTA, r: 0 });
    }
    /** Hula du fant sist. Går du rett inn, har du alt lest navnet. */
    private fant = { id: '', naar: -99 };
    /** Går du mot en åpning, er du på vei inn. Da trenger du ikke lete etter en knapp. */
    private gaaMotAapning() {
        const j = this.jeg,
            m = vedMunning(j.x, j.z, 8);
        if (
            !m ||
            this.hule ||
            this.kropp.modus !== 'gaa' ||
            this.kropp.over() > 1.2 ||
            this.nettoppUte(m) ||
            this.blikk.kamp > 0.35 ||
            this.nede > 0 ||
            this.styring.sperret ||
            !paaVeiInn(m, j.x, j.z, this.kropp.v.x, this.kropp.v.z)
        )
            return;
        this.gaaInn(m.sted ? 1 : nedgang(this.sp.gjort), m.sted);
    }
    /** Du går forbi åpningen til en hule ingen har fortalt deg om. */
    private huleVed() {
        const j = this.jeg,
            h = AAPNINGER.find((q) => Math.hypot(q.x - j.x, q.z - j.z) < 13);
        // Flyr du høyt over den, har du ikke funnet noe.
        if (!h || !this.sp.gjort.landet || this.kropp.over() > 6 || this.sp.gjort[`hule:${h.id}`])
            return;
        this.sp.gjort[`hule:${h.id}`] = 1;
        this.fant = { id: h.id, naar: this.naa };
        this.tavle.nyttSted(
            h.navn,
            h.sover ? 'Noen snorker der nede. Tør du gå inn?' : 'Du fant en hemmelig hule'
        );
        this.funnpenger(8 + h.dyp);
        lyd('skatt');
    }
    /** Den store kista innerst. Den første gangen ligger det en hjertestein i den. */
    private storkista(h: Smaahule, s: Skatt) {
        const g = this.sp.gjort;
        g[`kiste:${h.id}`] = this.idag();
        // Hushatten får du av Borghild selv, brudekrona av Astrid og bukkehornene av brutrollet.
        if (h.id !== 'haug' && h.id !== 'bryllup' && h.id !== 'brutroll')
            this.skatter.fra(`hule:${h.id}`, s.x, this.gulv(s.x, s.z), s.z, 0.35);
        this.hjertestein(h.id);
    }
    /** En stein som gjør at du tåler mer, for alltid. Hvert sted har bare én. */
    hjertestein(fra: string) {
        const g = this.sp.gjort;
        if (g[`hjerte:${fra}`]) return;
        g[`hjerte:${fra}`] = 1;
        // Tingen først, så hjertesteinen. Kommer de samtidig, ser du ingen av dem.
        this.skatter.etterpaa(() => {
            this.sp.liv = maksLiv(this.sp);
            this.tavle.nyttSted('Hjertestein', 'Nå tåler du mer');
            lyd('skatt');
        });
        this.lagre?.();
    }
    gaaUt(flytt = true) {
        const h = this.hule,
            ut = this.inngang;
        if (!h || !ut) return;
        this.krims.gikkUt();
        this.haug.gikkUt();
        this.bryllup.gikkUt();
        this.brutroll.gikkUt();
        this.jon.gikkUt();
        this.rothula.gikkUt();
        h.scene.dispose();
        this.hule = null;
        this.kamera.iHule(null);
        this.nett?.gikkUt();
        this.fiender.tom();
        this.stoffer = this.uteStoffer;
        this.ute.visible = true;
        this.himmel.under = 0;
        this.kamera.ekstra = 0;
        this.kamera.vipp = UTE.vipp;
        this.kamera.avstand = UTE.avstand;
        this.tavle.sett({ rom: 0, sjef: null });
        this.sjefsliv = 1e9;
        if (flytt) {
            // Så langt fra berget at kameraet får plass bak deg.
            this.flyttTil(ut.x + Math.sin(ut.r) * 7, ut.z + Math.cos(ut.r) * 7, ut.r);
            this.komUt = { x: ut.x, z: ut.z, tid: this.naa };
            this.varm();
        }
    }
    /* ---------- ett steg ---------- */
    steg(dt0: number) {
        this.lukkForlatte();
        this.frys = Math.max(0, this.frys - dt0);
        if (this.frys <= 0) this.sakte = Math.max(0, this.sakte - dt0);
        // Farten kommer mykt tilbake på slutten.
        const dt = dt0 * (this.frys > 0 ? 0.06 : bland(1, 0.3, jevn(this.sakte, 0, 0.35))),
            j = this.jeg;
        this.naa += dt;
        // Du får ofte en ny sekk, som når du faller. Beltet følger alltid den du bærer.
        spennBelte(this.sp.sekk, this.sp.utstyr.belte);
        felles.tid.value += dt;
        this.styring.les(this.kropp.modus === 'klatre');
        this.front.steg(dt0, this.styring, this.kamera, j, this.kropp.modus);
        this.usaarbar = Math.max(0, this.usaarbar - dt);
        if (this.trygg > 0) {
            if (!this.styring.sperret && !this.kamera.flyr && this.nede <= 0) this.trygg -= dt0;
            this.usaarbar = Math.max(this.usaarbar, 0.7);
        }
        this.siden += dt;
        this.skadetid += dt;
        if (this.nede > 0) {
            this.nede -= dt0;
            j.ned = Math.min(1, j.ned + dt * 4);
            // Ellers blir du liggende helt hvit etter det siste slaget.
            j.blink = Math.max(0, j.blink - dt);
            j.fart = 0;
            if (this.nede <= 0) this.vaakne();
        } else if (
            !this.skatter.fanger &&
            !this.kongesal.opptatt &&
            !this.baatturen.paaSjoen &&
            !this.temming.paa
        ) {
            // Du ligger i sanda til kameraet er framme, og så reiser du deg.
            if (this.erNy && this.kamera.flyr) j.ned = 0.96;
            else j.ned = Math.max(0, j.ned - dt * 0.8);
            this.kropp.steg(dt);
            this.aktive.steg();
            this.formler.steg(dt);
            this.gaaMotAapning();
        }
        this.stoffer.steg(dt);
        for (const h of this.stoffer.hendelser) {
            const v = klem(1.2 - Math.hypot(h.x - j.x, h.z - j.z) / 24, 0, 1);
            if (h.slag === 'damp') lyd('damp', v * 0.7);
            else if (h.slag === 'tenn') lyd('brann', v * 0.35);
        }
        this.stoffer.hendelser.length = 0;
        this.fiender.steg(dt);
        this.samfunn.steg(dt);
        this.apning.steg(dt);
        this.baatturen.steg(dt);
        this.oya.steg(dt);
        this.temming.steg(dt);
        this.falk.steg(dt);
        this.fiske.steg(dt);
        this.leirer.steg(dt);
        this.bakhold.steg(dt);
        this.gruvene.steg(dt);
        this.festningene.steg(dt);
        this.malmsyn(dt);
        this.smellring.steg(dt);
        this.blomsterspor.tegn(dt);
        this.isflak.tegn(dt);
        this.takene.tegn();
        this.formler.tegn();
        this.funn.steg(dt);
        this.munner.steg(dt);
        // På øya skjer bare det som hører til der.
        if (!this.oya.egen) this.villmark.steg(dt);
        this.dagen.steg(dt);
        this.mestrene.steg(dt);
        this.gardene.steg(dt);
        this.lysene.steg(dt);
        this.feiring.steg(dt0);
        this.nivaafest.steg(dt0);
        this.lager.steg(dt);
        this.hulene.steg(dt);
        this.krims.steg(dt);
        this.haug.steg(dt, dt0);
        this.bryllup.steg(dt, dt0);
        this.brutroll.steg(dt, dt0);
        this.jon.steg(dt);
        this.rothula.steg(dt);
        this.kongesal.steg(dt);
        this.samspill.steg(dt);
        this.skatter.steg(dt0);
        this.nett?.steg(dt0);
        if (!this.hule) {
            for (const b of this.beboere) this.styrBeboer(b, dt);
            this.byliv.steg(dt, this.jeg, this.himmel.klokke, this.erUte);
            this.nyby?.stegFolk(dt, this.jeg, this.himmel.klokke);
            this.vakter.steg(dt, this.jeg, this.naa);
            this.grensevakt.steg(dt, this.jeg, this.naa, niva(this.sp, 'slaas'));
        }
        this.tyven.steg(dt);
        this.borghild.steg(dt);
        this.perpost.steg(dt);
        this.brutrollet.steg(dt);
        this.skogen.steg(dt);
        this.jobber.steg(dt);
        for (const h of this.historiene) h.steg(dt);
        this.miljo(dt);
        this.vaer.steg(dt);
        // Sola venter på eleven som fortsatt velger klær.
        if (this.tavle.s.flyr === 'bok') this.nyMorgen();
        const langt = this.fjernt;
        this.himmel.oppdater(dt, langt ? langt.ut(PLASS, j) : PLASS.set(j.x, j.y, j.z));
        langt?.solaHit(this.himmel.sol);
        if (!this.hule) this.natur.skogslys(this.himmel, j.y, j.y - bakke(j.x, j.z));
        this.blikk.steg(this, dt0);
        // Et monster foran deg blir gjennomsiktig. Da skal ikke kameraet flytte seg også.
        const ser = this.oye.svar();
        this.kamera.saaDeg(dt0, ser === false && this.blikk.sikt.dekket > 0.3 ? true : ser, j);
        // I speilet ser du alltid på deg selv, også når kameraet må flytte seg fra en vegg.
        if (this.kamera.speil && this.kamera.midt === null) j.vilR = this.kamera.vend + Math.PI;
        this.kamera.oppdater(
            dt0,
            this.styring,
            j,
            this.kameraverden,
            this.hule ? this.gulv : null,
            this.kropp.modus,
            this.blikk,
            Math.hypot(this.kropp.v.x, this.kropp.v.z),
            j.stuper,
            this.front.paa
        );
        this.kongesal.kamera();
        this.skatter.kamera();
        this.lyktene();
        this.skinn.sol(
            this.jeg.x,
            this.jeg.z,
            markI(this.jeg.x, this.jeg.z, this.W)[1],
            this.himmel.sol.color,
            this.hule || this.himmel.iHus ? 1 : this.himmel.under,
            this.himmel.stemning
        );
        const c = this.kamera.c.position;
        felles.jegSyn.value.set(j.x - c.x, j.y + 1 - c.y, j.z - c.z);
        // Viser kameraet noe annet enn deg, skal ingenting vike.
        felles.kam.value.set(c.x, this.kamera.bakDeg ? c.y : -1e4, c.z);
        felles.jeg.value.set(j.x, j.y, j.z);
        this.sikte();
        this.finnBruk();
        if (!this.baatturen.paaSjoen) this.stedene(dt);
        const inn = this.inngang;
        this.sp.x = inn ? inn.x + Math.sin(inn.r) * 5 : j.x;
        this.sp.z = inn ? inn.z + Math.cos(inn.r) * 5 : j.z;
        if ((this.lagres += dt0) > 12) {
            this.lagres = 0;
            this.lagre?.();
        }
    }
    private miljo(dt: number) {
        const j = this.jeg,
            r = this.stoffer.rute(j.x, j.z),
            maks = maksLiv(this.sp);
        const min =
            !this.nett?.naer ||
            this.nett.iTaaka() ||
            this.naa - this.egetKast < 9 ||
            this.naa - this.sjefsild < 5;
        const taaler = this.funn.dyr.ri.evne('ildfast');
        if (r && r.ild > 0 && min && j.rull <= 0 && this.nede <= 0 && !taaler) {
            this.ildtid += dt;
            if (this.ildtid > 0.35) {
                this.ildtid = 0;
                const u = this.usaarbar;
                this.usaarbar = 0;
                this.skadet(4, j.x, j.z, 0);
                this.usaarbar = u;
            }
        } else this.ildtid = 0.2;
        const g = this.sp.gjort;
        if (g.hvile! > 0) {
            const min = Math.ceil(g.hvile! / 60);
            g.hvile = Math.max(0, g.hvile! - dt);
            if (Math.ceil(g.hvile / 60) !== min) this.tavle.endret();
        }
        const for_ = Math.ceil(this.sp.liv);
        if (this.nede <= 0 && this.sp.liv < maks) {
            if (this.metthet > 0) {
                const n = Math.min(this.metthet, 24 * dt);
                this.metthet -= n;
                this.sp.liv += n;
            }
            const trygt = !this.hule && trygtHer(j.x, j.z),
                baal =
                    this.hule &&
                    this.hule.h.pynt.some(
                        (p) => p.slag === 'baal' && Math.hypot(p.x - j.x, p.z - j.z) < 4.5
                    );
            const kos = this.himmel.iHus && this.bygging.hjemme && kan(this.sp, 'hjemmekos');
            if (trygt || baal || kos) this.sp.liv += 9 * (maks / 60) * dt;
            // Den aller første dagen er det maten som gir deg krefter.
            else if (
                this.skadetid > (kan(this.sp, 'varmeklaer') ? 5 : 7) &&
                (!this.oya.egen || this.sp.gjort.spist)
            )
                this.sp.liv += (kan(this.sp, 'varmeklaer') ? 2.2 : 0.9) * (maks / 60) * dt;
            this.sp.liv = Math.min(maks, this.sp.liv);
        } else this.metthet = 0;
        if (Math.ceil(this.sp.liv) !== for_) this.tavle.endret();
        this.lydbilde.steg(dt, this.naerBaal());
    }
    private naerBaal() {
        const l = this.hule
            ? this.hule.scene.fakler
            : [
                  ...this.by.baal,
                  ...this.samfunn.baal,
                  ...this.oya.baal,
                  ...(this.nyby?.tjenester.baal ?? []),
              ];
        return l.some((p) => Math.hypot(p.x - this.jeg.x, p.z - this.jeg.z) < 6);
    }
    private lyktene() {
        const n = this.himmel.under ? 1 : Math.max(felles.natt.value, this.himmel.iHus ? 0.7 : 0),
            c = this.jeg,
            alle = this.hule
                ? this.hule.scene.fakler
                      .map((p) => ({
                          p,
                          k: this.fjernt ? 0.12 + 0.88 * n : 1,
                      }))
                      .concat(this.bryllup.lys)
                : [
                      ...this.by.lykter.map((p) => ({ p, k: n })),
                      ...(this.nyby?.lykter ?? []).map((p) => ({ p, k: n })),
                      ...this.by.baal.map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...(this.nyby?.tjenester.baal ?? []).map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...this.samfunn.lykter.map((p) => ({ p, k: n })),
                      ...this.funn.lykter.map((p) => ({ p, k: n })),
                      ...this.funn.baal.map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...this.samfunn.baal.map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...this.leirer.baal.map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...this.festningene.baal.map((p) => ({ p, k: 0.4 + 0.6 * n })),
                      ...this.festningene.lys.map((p) => ({ p, k: 0.55 + 0.45 * n })),
                      ...this.villmark.baal.map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...this.munner.baal.map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...this.oya.baal.map((p) => ({ p, k: 0.12 + 0.88 * n })),
                      ...this.oya.lykter.map((p) => ({ p, k: n })),
                  ],
            naer = alle.sort(
                (a, b) =>
                    (a.p.x - c.x) ** 2 +
                    (a.p.z - c.z) ** 2 -
                    (b.p.x - c.x) ** 2 -
                    (b.p.z - c.z) ** 2
            );
        // Prøvebyen har sine egne skinn rundt lyktene.
        const egne = this.nyby?.egetSkinn ?? new Set<object>();
        this.skinn.lys(
            this.hule ? [] : egne.size ? naer.filter((o) => !egne.has(o.p)) : naer,
            this.himmel.stemning
        );
        this.effekter.faste = this.hule
            ? this.hule.scene.fakler
            : [
                  ...this.by.baal,
                  ...(this.nyby?.tjenester.baal ?? []),
                  ...this.samfunn.baal,
                  ...this.leirer.baal,
                  ...this.festningene.baal,
                  ...this.villmark.baal,
                  ...this.munner.baal,
                  ...this.oya.baal,
              ];
        // Den som har på seg noe som lyser, bærer med seg et lite lys.
        const mitt = this.skatter.lys,
            baerer = !!mitt && !this.hule && n > 0.12,
            lampe = this.lys.length < 5 && !this.hule && !baerer ? this.lykt : null;
        [...this.lys, ...(lampe ? [lampe] : [])].forEach((l, i) => {
            const o = naer[i];
            if (!o) return void (l.intensity = 0);
            l.intensity = o.k * 26 * (0.92 + 0.08 * Math.sin(felles.tid.value * 11 + i * 3));
            l.position.copy(o.p instanceof Ildsted ? o.p.lampe : o.p);
            l.color.set(
                this.hule && this.hule.dypest >= 12
                    ? '#a9d4ff'
                    : ILDLYS[o.p instanceof Ildsted ? o.p.farge : 0]
            );
        });
        // Foran porten er det mørkere, så bålet og det blå lyset bak porten er det du ser.
        const port = this.hulene.forPorten ? 0.55 : 1;
        if (!lampe)
            this.lykt.intensity = this.hule
                ? (mitt ? 50 : 42) * port * (this.fjernt ? n * 0.6 : 1)
                : baerer
                  ? n * 15
                  : 0;
        if (baerer) {
            this.lykt.color.set(mitt);
            this.lykt.position.set(c.x, c.y + 2.5, c.z);
        }
        if (this.hule) {
            this.lykt.color.set(this.hule.scene.lys(this.tavle.s.rom));
            if (mitt) this.lykt.color.lerp(EGET.set(mitt), 0.35);
            // På tronen, og når du løfter noe fint, kommer lyset forfra. Da ser du ansiktet.
            const ut = this.kongesal.opptatt || this.skatter.fanger ? 3.2 : 0;
            this.lykt.position.set(
                c.x + Math.sin(this.jeg.r) * ut,
                c.y + 3.6 - ut * 0.5,
                c.z + Math.cos(this.jeg.r) * ut
            );
        }
    }
    private sikte() {
        const n = this.styring.sikter;
        if (!n || this.nede > 0 || this.tavle.s.rop) return this.effekter.settSikte(null);
        const k = krukka(this.sp);
        if (!k) return this.effekter.settSikte(null);
        this.finnSikte();
        const { x, z } = this.siktpunkt,
            j = this.jeg;
        this.effekter.settSikte({
            x,
            z,
            y: this.gulv(x, z),
            fx: j.x,
            fy: j.y + 1.5,
            fz: j.z,
            r: k === 'royk' ? 3.4 : k === 'aate' ? 1 : k === 'ild' ? 1.9 : 2.7,
            c: KRUKKEFARGE[k === 'olje' ? 'royk' : k],
        });
    }
    private flytt(f: Figur, dx: number, dz: number) {
        const p = { x: f.x + dx, z: f.z + dz };
        this.kolliderer(p, 0.35);
        f.x = p.x;
        f.z = p.z;
    }
    private styrBeboer(b: (typeof this.beboere)[number], dt: number) {
        const { f } = b;
        if (Math.hypot(f.x - this.jeg.x, f.z - this.jeg.z) > 140) return;
        const d = Math.hypot(b.mx - f.x, b.mz - f.z);
        if (b.vent > 0 || d < 0.6) {
            b.vent -= dt;
            f.fart *= Math.exp(-8 * dt);
            if (b.vent <= 0 && d < 0.6) {
                const s = this.by.soner[Math.floor(this.rnd() * this.by.soner.length)];
                if (Math.hypot(s.x, s.z) < BYRADIUS) {
                    b.mx = s.x + this.rnd() * 5 - 2.5;
                    b.mz = s.z + this.rnd() * 5 - 2.5;
                }
                b.vent = 0;
            } else if (d < 0.6 && b.vent < -1) b.vent = 2 + this.rnd() * 8;
        } else {
            f.vilR = Math.atan2(b.mx - f.x, b.mz - f.z);
            const x = f.x,
                z = f.z;
            this.flytt(f, Math.sin(f.r) * 2.1 * dt, Math.cos(f.r) * 2.1 * dt);
            f.fart += (0.5 - f.fart) * Math.min(1, dt * 6);
            f.fase += dt * 8;
            if (Math.hypot(f.x - x, f.z - z) < 0.6 * dt) {
                b.mx = f.x + this.rnd() * 14 - 7;
                b.mz = f.z + this.rnd() * 14 - 7;
            }
        }
        // Folk går til side for eleven.
        const sx = f.x - this.jeg.x,
            sz = f.z - this.jeg.z,
            s = Math.hypot(sx, sz);
        if (s < 1 && s > 0.01) this.flytt(f, (sx / s) * dt * 3, (sz / s) * dt * 3);
        f.y = this.gulv(f.x, f.z);
        drei(f, dt, 6);
    }
    /* ---------- det du kan bruke der du står ---------- */
    /** Eleven snur seg mot det som blir brukt. */
    vendMot(p: { x: number; z: number }) {
        const j = this.jeg;
        j.vilR = Math.atan2(p.x - j.x, p.z - j.z);
        this.front.sett(j.vilR);
    }
    private finnBruk() {
        const j = this.jeg;
        let b: Bruk = null;
        const ved = (x: number, z: number, d: number) => Math.hypot(x - j.x, z - j.z) < d;
        const nede = this.hauger.filter(
                (q) => q.hule === (this.hule?.h.fro ?? 0) && ved(q.x, q.z, 2.2)
            ),
            h = nede.find((q) => q.mistet) ?? nede[0];
        const kiste = this.hule ? null : (this.apning.bruk() ?? this.funn.kista());
        const andres =
            !this.hule &&
            this.nett &&
            [...this.nett.hauger.values()].find((q) => ved(q.x, q.z, 2.4));
        // En venn som ligger nede, går foran alt. Ellers er det kista. Bare din egen mistede sekk er viktigere.
        const venn = this.samspill.bruk();
        if (venn) b = venn;
        else if (kiste && !h?.mistet) b = kiste;
        else if (h && !(this.krims.foranHaugen && !h.mistet))
            b = {
                tekst: `Ta opp ${hvaLigger(h.innhold)}`,
                gjor: () => this.taHaug(h),
            };
        else if (andres)
            b = {
                tekst: andres.innhold ? `Ta ${hvaLigger(andres.innhold)}` : 'Ta sekken',
                gjor: () => this.nett!.si(['ta', andres.id], true),
            };
        else if (this.hule) {
            const s = this.hule.h.skatter.find(
                    (q) =>
                        q.slag === 'kiste' &&
                        !this.hule!.tatt.has(q.id) &&
                        // Den store kista innerst er bredere.
                        ved(q.x, q.z, KISTENAER + (q.id === 'kH' ? 0.6 : 0))
                ),
                konge =
                    this.jon.bruk() ??
                    this.rothula.bruk() ??
                    this.kongesal.bruk() ??
                    this.krims.bruk() ??
                    this.haug.bruk() ??
                    this.bryllup.bruk() ??
                    this.brutroll.bruk(),
                baal = this.hule.h.pynt.some((p) => p.slag === 'baal' && ved(p.x, p.z, 2.6)),
                ut = this.hule.h.snarvei,
                st = [
                    ...this.hule.h.pynt.filter((p) => p.slag === 'stige'),
                    ...(this.hule.scene.ute && ut ? [ut] : []),
                ].find(
                    (p) =>
                        ved(p.x, p.z, 1.9) ||
                        // Litt lenger unna må du se mot den, eller ha vært her en stund. Ellers klatrer du
                        // opp igjen idet du kom ned.
                        (ved(p.x, p.z, STIGENAER) &&
                            (Math.abs(vinkel(j.r, Math.atan2(p.x - j.x, p.z - j.z))) < 1.2 ||
                                (this.hulene.inne > 5 && !konge && !baal)))
                );
            const vaktet =
                s?.id === 'kH' &&
                (this.brutroll.vakter ||
                    this.fiender.liste.some(
                        // Har du listet deg forbi den som sover, er kista din.
                        (k) =>
                            k.t !== 'dod' &&
                            !k.sover &&
                            romVed(this.hule!.h, k.hx, k.hz).i === s.rom
                    ));
            if (s && vaktet)
                b = {
                    tekst: 'Kista er vaktet',
                    gjor: () => {
                        lyd('nei');
                        this.tavle.si('Slå alle som vokter den først.');
                    },
                };
            else if (s)
                b = {
                    tekst: 'Åpne kista',
                    gjor: () => {
                        this.vendMot(s);
                        this.taSkatt(s);
                    },
                };
            // På brua venter knappen litt, så du ikke går ut igjen idet du kom inn.
            else if (st && !(this.brutroll.her && (konge || this.hulene.inne < 6)))
                b = {
                    tekst: this.haug.her
                        ? 'Klatre ned'
                        : this.brutroll.her
                          ? 'Gå av brua'
                          : 'Klatre opp',
                    gjor: () => this.gaaUt(),
                };
            else if (konge) b = konge;
            else if (this.hulene.vedGryta && antall(this.sp.sekk, 'suppe') < SUPPE)
                b = { tekst: 'Ta med suppe fra gryta', gjor: () => this.hulene.suppe() };
            else if (baal) b = this.matbaal();
        } else if (this.oya.egen) b = this.oya.bruk();
        else {
            // Kister, folk og dører først. Småting langs veien etterpå, og bålet aller sist.
            b =
                this.temming.bruk() ??
                this.tyven.bruk() ??
                this.borghild.bruk() ??
                this.perpost.bruk() ??
                this.brutrollet.bruk() ??
                this.historiene.reduce<Bruk>((b, h) => b ?? h.bruk(), null) ??
                this.skogen.bruk() ??
                this.falk.bruk() ??
                this.leirer.bruk() ??
                this.festningene.bruk() ??
                this.villmark.folkebruk() ??
                this.funn.bruk() ??
                this.samfunn.bruk() ??
                this.baatturen.bruk();
            const s = b ? null : this.sonen(),
                // Står du nærmere en av hjelperne enn benken, er det hen du vil snakke med.
                h = b ? null : this.byliv.hjelper(j);
            if (h && (!s || h.d < Math.hypot(s.x - j.x, s.z - j.z)))
                b = {
                    tekst: `Snakk med ${HJELPERE[h.id].navn}`,
                    gjor: () => {
                        this.vendMot(h.f);
                        this.byliv.prat(h.id, h.f);
                    },
                };
            else if (s) b = this.sonebruk(s);
            b ??= this.villmark.bruk();
        }
        // Står en hel klasse på brygga til Nils, er det fisken knappen gjelder.
        if (this.oya.egen) b ??= this.fiske.bruk();
        b ??=
            (this.nett?.spor ? null : this.fiske.bruk()) ??
            this.nett?.tilbud() ??
            this.fiske.bruk() ??
            this.dagen.bruk();
        if (!this.hule && !this.fiender.truer(j.x, j.z)) b ??= plukkbart(this);
        // Står du foran noe du kan ta tak i, sier knappen det.
        if (this.kropp.kanTaTak()) b ??= { tekst: 'Klatre', gjor: () => this.kropp.klatreHer() };
        // Å ri kommer sist, så dyret aldri tar knappen fra noe annet.
        this.opptatt = !!b;
        if (!this.hule && !this.dagen.storre) b ??= this.funn.dyr.ri.bruk();
        b ??= seBruk(this);
        // Høyt under vingen når du ingenting på bakken.
        if (this.kropp.modus === 'sveve' && j.y - this.gulv(j.x, j.z) > 2.5) b = null;
        // Den som ligger nede, kan ikke gjøre noe før eleven våkner.
        if (
            this.nede > 0 ||
            this.skatter.fanger ||
            this.kongesal.opptatt ||
            this.baatturen.paaSjoen ||
            this.feiring.naa
        )
            b = null;
        this.bruk = b;
        this.tavle.sett({ bruk: b?.tekst ?? '' });
        if (this.naa - this.vinktid < 0.12 && this.naa >= this.vinktid) return;
        this.vinktid = this.naa;
        this.tavle.sett({ slaar: this.slaarPaa() });
        const v = vinket(this),
            w = this.tavle.s.vink;
        if (v?.tekst !== w?.tekst || v?.knapp !== w?.knapp) this.tavle.sett({ vink: v });
    }
    /** Står du ved noe du kan bruke? Da holder dyret ditt seg unna. */
    opptatt = false;
    /** Er hen ute i landet nå, og ikke på plassen sin i byen? */
    readonly erUte = (rolle: string) =>
        (rolle === 'smed' && this.dagen.emblaUte) ||
        (rolle === 'snekker' && !!this.tomtebesok.tyra) ||
        this.jobber.borte(rolle);
    /** Stedet du står ved. Er det flere, er det det du er nærmest. */
    private sonen() {
        const j = this.jeg;
        let best = 1,
            ut: Sone | null = null;
        for (const q of [
            ...this.by.soner,
            ...this.samfunn.soner,
            ...this.jobber.soner,
            ...(this.nyby?.tjenester.soner ?? []),
        ]) {
            // Gryta i første etasje nås ikke fra loftet.
            if (q.slag === 'teig' || ('y' in q && Math.abs((q.y as number) - j.y) > 2.6)) continue;
            const d = Math.hypot(q.x - j.x, q.z - j.z) / (q.r + 0.4);
            if (d >= best) continue;
            best = d;
            ut = q;
        }
        return ut;
    }
    private vinktid = -9;
    /** Så mange ganger du har snakket med Ragna. */
    /** Det slagknappen vil treffe akkurat nå, til bildet på knappen. */
    private slaarPaa() {
        const j = this.jeg,
            naer = (p: { x: number; z: number }, d: number) => Math.hypot(p.x - j.x, p.z - j.z) < d;
        if (this.fiender.liste.some((k) => k.t !== 'dod' && naer(k, 6))) return 'vaapen';
        if (this.hule && (this.krims.naer() ?? this.haug.naer())) return 'vaapen';
        if (this.hule)
            return this.hule.h.skatter.some(
                (q) => q.slag !== 'kiste' && !this.hule!.tatt.has(q.id) && naer(q, 2.5)
            )
                ? 'hakke'
                : 'vaapen';
        const t = this.hentbar();
        if (!t) return 'vaapen';
        const h = HENT[t.slag]!;
        if (h.redskap === 'hand') this.tavle.sett({ haand: h.ut[0][0] });
        return h.redskap;
    }
    /** Åpningen du nettopp kom ut av. Verken knappen eller føttene skal sende deg rett inn igjen. */
    private komUt: { x: number; z: number; tid: number } | null = null;
    private nettoppUte(s: { x: number; z: number }) {
        const u = this.komUt,
            j = this.jeg;
        // Har du gått et stykke, eller stått der en stund, er det ikke et uhell lenger.
        if (u && (Math.hypot(u.x - j.x, u.z - j.z) > 7.5 || this.naa - u.tid > 12))
            this.komUt = null;
        return !!this.komUt && Math.hypot(this.komUt.x - s.x, this.komUt.z - s.z) < 4;
    }
    private sonebruk(s: Sone): Bruk {
        if ((s.slag === 'smaahule' || s.slag === 'grotte') && this.nettoppUte(s)) return null;
        if (s.slag === 'benk') {
            const m = 'mester' in s ? (s.mester as Mester) : null;
            // Står mesteren der, er det hen du snakker med. Embla kan være ute og vise en ny vei.
            if (m && this.mestrene.iByen && !this.mestrene.sover(m) && !this.erUte(m))
                return {
                    tekst: this.mestrene.tilbud(m) || `Snakk med ${MESTER[m].navn}`,
                    gjor: () => {
                        this.medMester = true;
                        this.vindu(s.benk);
                    },
                };
            const t = 'teig' in s ? (s.teig as AndresTeig) : null,
                faar = (t && this.nett?.faarBruke(t)) ?? 'ja',
                tekst = {
                    arbeidsbenk: 'Bruk arbeidsbenken',
                    ovn: 'Bruk ovnen',
                    smie: 'Bruk smia',
                    gryte: 'Bruk gryta',
                    runestein: 'Riss runer',
                    toppstein: 'Riss runer',
                }[s.benk as Benk],
                merke = !t && this.mestrene.iByen && this.mestrene.vedBenken(s.benk);
            this.medMester = false;
            if (merke) return { tekst: merke, gjor: () => this.vindu(s.benk) };
            if (faar === 'nei')
                return {
                    tekst: `${tekst} (stengt for deg)`,
                    gjor: () => lyd('nei'),
                };
            return {
                tekst: faar === 'ja' ? tekst : `${tekst} for ${faar} kobber`,
                gjor: () => {
                    if (!t || !this.nett || this.nett.bruk(t)) this.vindu(s.benk);
                },
            };
        }
        if (s.slag === 'smaahule') {
            const h = HULER.find((q) => Math.hypot(q.x - s.x, q.z - s.z) < 3)!;
            return { tekst: `Gå inn i ${h.navn}`, gjor: () => this.gaaInn(1, h) };
        }
        if (s.slag === 'grotte')
            return {
                tekst: 'Gå ned i Dalgrotta',
                gjor: () => this.gaaInn(nedgang(this.sp.gjort)),
            };
        if (s.slag === 'stall') return { tekst: 'Se på dyrene', gjor: () => this.vindu('stall') };
        const T_: Record<string, [string, Vindu]> = {
            marked: [this.mestrene.iByen ? 'Gå til Handelshallen' : 'Kjøp og selg', 'marked'],
            tomt: ['Snakk med Torkel', 'tomt'],
            bank: ['Åpne banken', 'bank'],
            kartrom: ['Gå inn i kartrommet', 'kartrom'],
            skyss: ['Spør om skyss', 'skyss'],
            speil: ['Prøv klær', 'speil'],
            veiviser: ['Finn noen i Klokkeheim', 'kart'],
            kiste: ['Åpne kista di', 'bank'],
            vertshus: ['Gå inn på vertshuset', 'vertshus'],
            vakt: [
                this.erUte('vaktsjef')
                    ? 'Les lappen fra Sigrun'
                    : this.mestrene.tilbud('vaktsjef') || 'Snakk med Sigrun',
                'mester',
            ],
        };
        const [tekst, v] = T_[s.slag];
        return {
            tekst: (s.slag === 'marked' && this.mestrene.vedBenken('marked')) || tekst,
            gjor: () => this.vindu(v),
        };
    }
    private taHaug(h: Haug) {
        let tok = 0;
        h.innhold.forEach((p, i) => {
            if (!p) return;
            const rest = legg(this.sp.sekk, p.t, p.n);
            tok += p.n - rest;
            h.innhold[i] = rest ? { t: p.t, n: rest } : null;
        });
        if (!h.innhold.some((p) => p)) this.hauger = this.hauger.filter((q) => q !== h);
        if (tok) lyd('plukk', 1, 5);
        else this.fullSekk('Selg noe, eller legg det i banken.');
        this.tavle.endret();
    }
    get haugene() {
        return this.hauger;
    }
    /** Hulene er nye hver dag. Sekker fra i går ligger ved åpningen. */
    private gamleSekker() {
        for (const h of this.hauger) {
            const liten = smaahule(h.hule);
            if (!h.hule || h.hule === (liten ? huletall(liten, this.idag()) : this.huleFro()))
                continue;
            const ut = liten ?? { ...DALGROTTA, r: 0 };
            h.x = ut.x + Math.sin(ut.r) * 5;
            h.z = ut.z + Math.cos(ut.r) * 5;
            h.hule = 0;
        }
    }
    /** Rommet i hula der sekken din ligger, eller null. Skattkamrene hører til rommet ved siden av. */
    get sekkrom() {
        const p = this.hule && this.sekkpunkt;
        return p ? romVed(this.hule!.h, p.x, p.z).i % 100 : 0;
    }
    /** Der «Sekken» på kompasset peker. Ligger den i ei hule, peker den på åpningen. */
    get sekkpunkt(): { x: number; z: number } | undefined {
        const her = this.hule?.h.fro ?? 0,
            mistet = this.hauger.filter((q) => q.mistet),
            h = mistet.find((q) => q.hule === her);
        if (h || her || !mistet.length) return h;
        return this.hulested(mistet[0].hule);
    }
    /** Åpningen til hula med dette tallet. */
    hulested = (fro: number): { x: number; z: number } => smaahule(fro) ?? DALGROTTA;
    /* ---------- hvor er du? ---------- */
    private stedene(dt: number) {
        if ((this.stedsjekk -= dt) > 0) return;
        this.stedsjekk = 0.4;
        const j = this.jeg;
        j.maske = !!this.nett?.iTaaka();
        if (this.hule) {
            const q = romVed(this.hule.h, j.x, j.z),
                n = q.i > ANTALLROM ? q.i - 100 : q.i,
                sted = this.hule.h.sted,
                innerst = this.hule.h.antall,
                sjefsnavn = sted?.sjef?.navn ?? ARTER.kjempe.navn;
            this.tavle.sett({ rom: n });
            if (n > this.hule.dypest) {
                this.hule.dypest = n;
                if (n === PORTEN && !sted)
                    this.tavle.nyttSted('Haugkallens port', 'Hvil ved bålet. Så går du inn.');
                if (n === innerst && (!sted || sted.sjef) && !this.brutroll.her) {
                    this.tavle.nyttSted(sjefsnavn, sted?.sjef?.under ?? 'Kjempa under Dalen');
                    lyd('brol');
                }
            }
            if (!sted && n > (this.sp.gjort.rom ?? 0)) this.sp.gjort.rom = n;
            const k = this.fiender.liste.find((q2) => erHulesjef(q2) && q2.t !== 'dod');
            this.kamera.ekstra = !k ? 0 : n === innerst ? 4.5 : !sted && n === PORTEN ? 1.6 : 0;
            // Går du ut av salen, legger kjempa seg til å hvile. Det må eleven få vite.
            if (k && this.sjefsliv < k.maks * 0.85 && k.liv === k.maks)
                this.tavle.si(
                    `${sjefsnavn} hvilte og fikk livet tilbake. Bli i salen til kampen er over.`,
                    'varsel'
                );
            this.sjefsliv = k ? k.liv : 1e9;
            if (k && (n === innerst || this.brutroll.her) && !this.bryllup.film)
                this.tavle.sett({
                    sjef: {
                        navn: sjefsnavn,
                        liv: k.liv,
                        maks: k.maks,
                        glo: sted?.sjef?.slag === 'ild',
                    },
                });
            else this.tavle.sett({ sjef: null });
            return;
        }
        this.huleVed();
        let i = -1;
        for (const s of STED)
            if (Math.hypot(s.x - j.x, s.z - j.z) < (s.i ? BASERADIUS + 10 : BYRADIUS)) i = s.i;
        const her = landsdel(j.x, j.z),
            land = her === 'hav' ? null : her;
        if (i !== this.sted) {
            this.sted = i;
            if (i === 0) this.sp.gjort.varby = 1;
            // Også steder du bare har hørt om, står i `steder`. Her har du vært selv.
            if (i >= 0) this.sp.gjort[`her:${i}`] = 1;
            if (i >= 0) {
                const s = STED[i],
                    nytt = !this.sp.steder.includes(i);
                this.tavle.nyttSted(
                    s.navn,
                    nytt
                        ? 'Du fant et nytt sted'
                        : i
                          ? LAND[s.land as Land].navn
                          : 'Her er du trygg'
                );
                if (nytt) {
                    this.sp.steder.push(i);
                    this.funnpenger(15);
                    lyd('lur', 0.5);
                }
            }
        }
        if (land && land !== this.land) {
            if (this.land && i < 0)
                this.tavle.nyttSted(
                    LAND[land].navn,
                    land === 'dal'
                        ? nykommer(this.sp)
                            ? 'Et nytt land, og alt er foran deg'
                            : nivaene(land)
                        : land === 'taake'
                          ? `${nivaene(land)}. Her kan andre angripe deg`
                          : `${nivaene(land)}. Faller du, blir sekken liggende`
                );
            this.land = land;
        }
    }
    private land: Land | null = null;
    /** Hvor målet er, til pila i kompasset. */
    maalpunkt(sted?: string): { x: number; z: number } | null {
        if (this.hule) return null;
        const sone = (f: (s: Sone) => boolean) => this.by.soner.find(f) ?? null;
        switch (sted) {
            case 'leire':
                return LEIRTAKET;
            case 'grotte':
                return DALGROTTA;
            case 'port': {
                const p = this.by.portene
                    .slice()
                    .sort(
                        (a, b) =>
                            Math.hypot(
                                Math.sin(a) * BYRADIUS - this.jeg.x,
                                Math.cos(a) * BYRADIUS - this.jeg.z
                            ) -
                            Math.hypot(
                                Math.sin(b) * BYRADIUS - this.jeg.x,
                                Math.cos(b) * BYRADIUS - this.jeg.z
                            )
                    )[0];
                return Math.hypot(this.jeg.x, this.jeg.z) < BYRADIUS
                    ? { x: Math.sin(p) * BYRADIUS, z: Math.cos(p) * BYRADIUS }
                    : null;
            }
            case 'ovn':
            case 'gryte':
                return sone((s) => s.slag === 'benk' && s.benk === sted);
            case 'benk':
                return sone((s) => s.slag === 'benk' && s.benk === 'arbeidsbenk');
            case 'marked':
                return sone((s) => s.slag === 'marked');
            case 'tomt':
                return sone((s) => s.slag === 'tomt');
            case 'teig':
                return this.sp.teig && skiltet(this.sp.teig);
        }
        return this.samfunn.merke;
    }
    tegn(dt = 1 / 60) {
        const j = this.jeg,
            c = this.kamera.c.position,
            // Går du på noe som beveger seg, er landet et annet sted enn du er. Se haug.ts.
            fjern = this.fjernt;
        if (fjern) fjern.ferdig(this.kamera.c);
        const [x, z] = fjern ? [fjern.c.position.x, fjern.c.position.z] : this.midten();
        this.grafikk.fjern = fjern;
        let naturtid = 4;
        settSyn(fjern?.c ?? this.kamera.c, !this.hule || !!fjern);
        if (this.tavle.s.flyr && !this.kamera.flyr) this.tavle.sett({ flyr: '' });
        if (!this.hule) {
            const fra = performance.now();
            this.terreng.oppdater(x, z, 5, 1.6);
            // Bakken og skogen deler på tida. Er det mye ny bakke, får skogen vente noen bilder.
            naturtid = klem(6.5 - (performance.now() - fra), 0.8, 4);
            this.natur.voks(this.naa);
            this.by.steg(dt, this.kamera.c);
            // Byen bygges først når du er på vei dit.
            if (NYBY.paa && !this.nyby && Math.hypot(j.x - BYMIDT.x, j.z - BYMIDT.z) < 500)
                this.nyby = new Nyby(this);
            this.nyby?.steg(this.kamera.c);
            this.natur.tegnLevende(dt, this.falt);
            this.natur.oppdater(j.x, j.z, naturtid);
        } else {
            if (fjern) {
                const fra = performance.now(),
                    p = fjern.ut(PLASS, j);
                this.terreng.oppdater(x, z, 5, 1.6);
                naturtid = klem(6.5 - (performance.now() - fra), 0.8, 4);
                this.natur.voks(this.naa);
                this.by.steg(dt, fjern.c);
                this.natur.oppdater(p.x, p.z, naturtid);
                Sil.alleVelg();
                settSyn(this.kamera.c, false);
            }
            this.hule.scene.steg(dt, j.x, j.z);
        }
        this.oye.settPaa(this.kamera.bakDeg && !this.kongesal.opptatt && this.nede <= 0);
        this.oye.legg(j.x, j.y + j.hopp + 1.5, j.z, c);
        this.folk.skjerm =
            this.tegner.domElement.height / 2 / Math.tan((this.kamera.c.fov * Math.PI) / 360);
        this.folk.tom();
        this.folk.tegn(j);
        this.folk.ramme(this.blikk.sikt.dekket);
        this.skatter.tegn();
        if (!this.hule)
            for (const b of this.beboere)
                if (Math.hypot(b.f.x - x, b.f.z - z) < 120) this.folk.tegn(b.f);
        if (!this.hule) {
            this.byliv.tegn(this.folk, this.himmel.klokke);
            this.nyby?.liv.tegn(this.folk, this.himmel.klokke);
            this.vakter.tegn(this.folk);
            this.grensevakt.tegn(this.folk);
        }
        if (!this.hule) this.samfunn.tegn();
        if (!this.hule) {
            this.leirer.tegn(dt);
            this.gruvene.tegn();
            this.festningene.tegn();
        }
        if (!this.hule) this.staldyr.tegn(dt);
        if (!this.hule) this.temming.tegn();
        if (!this.hule) this.falk.tegn();
        if (!this.hule) this.funn.tegn(dt);
        if (!this.hule) this.villmark.tegn();
        this.oya.tegn();
        this.tyven.tegn();
        this.borghild.tegn();
        this.perpost.tegn();
        this.skogen.tegn();
        for (const h of this.historiene) h.tegn();
        this.bryllup.tegn();
        this.jon.tegn();
        this.baatturen.tegn();
        if (!this.hule) this.morgen.tegn();
        // Landet på kartet regnes ut litt og litt, når de første sekundene er over.
        if (this.naa > 4) this.samfunn.kart.tegn(1.4);
        this.nett?.andre.tegn(this.folk);
        // Mens du velger klær, flyr inn over landet eller tar på deg noe nytt, er det ingen navn.
        this.lapper.tegn(
            dt,
            this.kamera.c,
            j,
            this.bredde,
            this.hoyden,
            !!this.tavle.s.flyr || this.feiring.naa,
            !this.hule
        );
        this.folk.ferdig();
        this.flokk.tom();
        for (const k of this.fiender.liste)
            // Bukkene Bruse er geiter, og dem tegner brua selv.
            if (!k.tvist && !bukken(k))
                this.flokk.tegn(k, this.fiender.syn.get(k.id)!, this.blikk.sikt.klarhet(k));
        this.tyven.tegnTusser(this.flokk);
        this.krims.tegnKokker(this.flokk);
        this.aasene.tegnUlven(this.flokk);
        this.bryllup.tegnTroll(this.flokk);
        this.flokk.ferdig();
        this.haugM.tom();
        for (const h of this.hauger)
            if (h.hule === (this.hule?.h.fro ?? 0))
                this.haugM.legg(
                    h.innhold,
                    h.x,
                    this.gulv(h.x, h.z) + Math.abs(Math.sin(this.naa * 2.4)) * 0.12,
                    h.z,
                    this.naa * 0.8,
                    1.1
                );
        if (!this.hule && this.nett)
            for (const h of this.nett.hauger.values())
                this.haugM.legg(
                    h.innhold,
                    h.x,
                    this.gulv(h.x, h.z) + 0.1,
                    h.z,
                    this.naa * 0.8,
                    1.35
                );
        this.haugM.ferdig();
        this.effekter.oppdater(
            dt,
            this.stoffer,
            this.fiender.liste,
            (k) => this.fiender.syn.get(k.id)!.y,
            this.kamera.c,
            j
        );
        this.fiendelapper.lus = this.haug.her;
        this.fiendelapper.tegn(
            this.fiender.liste,
            this.jeg,
            niva(this.sp, 'slaas'),
            (k) => this.fiender.syn.get(k.id)?.y ?? this.gulv(k.x, k.z),
            this.kamera.c,
            this.bredde,
            this.hoyden,
            this.hule?.seer
        );
        this.tall.oppdater(dt, this.kamera.c, this.bredde, this.hoyden, this.lapper.brukt);
        const skygge = this.tegner.shadowMap;
        if (!skygge.autoUpdate && ++this.spar % 3 === 0) skygge.needsUpdate = true;
        // Fakler og krystaller er sterke nok i mørket. Der tåler øyet mindre lys.
        this.tegner.toneMappingExposure = STIL.eksponering * (this.hule && !fjern ? 0.74 : 1);
        Sil.alleVelg();
        this.forhaand?.steg();
        this.kort.start();
        // Snakker eleven med noen, eller ser seg i speilet, blir resten av verden myk.
        const { vindu } = this.tavle.s;
        this.grafikk.fokus(
            c.distanceTo(PLASS.set(j.x, j.y + 1.2, j.z)),
            vindu && vindu !== 'kart' ? 1 : 0
        );
        this.grafikk.tegn(dt);
        this.kort.stopp();
        this.forbered.steg(dt);
    }
    private slutt = false;
    dispose() {
        this.slutt = true;
        cancelAnimationFrame(this.ramme);
        this.lagre?.();
        this.nett?.dispose();
        this.hule?.scene.dispose();
        this.forbered.dispose();
        for (const f of this.rydd) f();
        this.styring.dispose();
        this.terreng.dispose();
        this.natur.dispose();
        this.by.dispose();
        this.nyby?.dispose();
        this.byliv.dispose();
        this.samfunn.dispose();
        this.funn.dispose();
        this.munner.dispose();
        this.villmark.dispose();
        this.krims.gikkUt();
        this.rothula.gikkUt();
        this.haug.gikkUt();
        this.bryllup.gikkUt();
        glemKrims();
        this.brutroll.gikkUt();
        glemBryllup();
        glemBrua();
        glemRygg();
        this.tyven.dispose();
        this.borghild.dispose();
        this.perpost.dispose();
        this.brutrollet.dispose();
        this.skogen.dispose();
        for (const h of this.historiene) h.dispose();
        this.oya.dispose();
        this.morgen.dispose();
        this.lysene.dispose();
        this.folk.dispose();
        this.flokk.dispose();
        this.effekter.dispose();
        this.tall.dispose();
        this.fiendelapper.dispose();
        this.lapper.dispose();
        this.himmel.dispose();
        this.vaer.dispose();
        this.grafikk.dispose();
        this.emner.dispose();
        this.tegner.dispose();
        slippKvalitet();
    }
}
const rundt = (p: { x: number; z: number }, x: number, z: number, m: number) => {
    const dx = p.x - x,
        dz = p.z - z,
        d = Math.hypot(dx, dz);
    if (d < m && d > 1e-4) {
        p.x = x + (dx / d) * m;
        p.z = z + (dz / d) * m;
    }
};
