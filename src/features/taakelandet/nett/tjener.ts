// Tjeneren: én verden for alle. Ren kode uten noe fra Cloudflare, så den kan prøves i testene.
//
// Det eneste som koster på gratisnivået, er pakker INN. Derfor:
//   Er du alene, kjører maskinen din monstrene selv, og sier nesten ingenting.
//   Kommer noen i nærheten, tar tjeneren over de samme monstrene med den samme koden, og sender til alle.

import { taktikk } from '../regler/taktikk';
import { forGammel, gyldigLaas, type Utfall } from '../regler/bytte';
import { trygtHer } from '../regler/baser';
import { BYRADIUS, STED, elvVed, gulv, landsdel, leirplass, veiVed } from '../regler/kart';
import { beboere, kolliderI, lagHule, seerI, veienI, type Hule } from '../regler/hule';
import { rist, rykket, utfor } from '../regler/haug';
import { lagBrua, nyBolgestand, stegBolger, type Bolgestand } from '../regler/brutroll';
import {
    kongenRoper,
    VERV,
    alarm,
    tromme,
    sjefen,
    tilpassSjef,
    tvistenRoper,
    jaktverdi,
    erHulesjef,
    lederFalt,
    livFor,
    nyttKryp,
    skad,
    spre,
    stegKryp,
    ungeneRommer,
    type Kryp,
    type Mal,
    type Treff,
} from '../regler/kryp';
import {
    LYSRING,
    gyldigManus,
    kortManus,
    krigsmaal,
    manusmaal,
    slippManus,
    slossKryp,
    stedet,
    stegManus,
    treffManus,
    valgManus,
    type Bane,
    type Manus,
    type Med,
} from '../regler/manus';
import { jonsFiender, jonsFlokk } from '../regler/jonsflokk';
import { EGNE_KORT, KORT } from '../regler/scener';
import { BREDDE, RUTE, lagRute, type Ting } from '../regler/natur';
import { gyldig as gyldigeKlosser } from '../regler/klosser';
import { vedOya } from '../regler/oya';
import { friskNok, passerBakhold } from '../regler/bakhold';
import { ANTALL_NAVN, ROP, erTeignavn, folkenavn } from '../regler/navn';
import { chatfeil, navnefeil, navnelikt, stellNavn, stellTekst } from '../regler/ordvakt';
import { GARDER, GARDSRAD, erFri, gardI, type Gard } from '../regler/gardene';
import { REIR, Reirvakt, gardrute, lagGard, lagLeir, leirstorrelse } from '../regler/reir';
import { niva, nyKamp, nySpiller, type Spiller } from '../regler/spiller';
import { BYGG, TEIGSIDE, besokTeig, nyTeig, type Bygd, type Teig } from '../regler/teig';
import { FLYTTEPRIS, flyttBort, flyttTeig } from '../regler/flytting';
import { fulleGrender, hvorforIkkeTa } from '../regler/tomter';
import { Stoffer } from '../regler/stoffer';
import { evneslag, type Evneslag } from '../regler/aktiv';
import { FORMLER, GNISTFART } from '../regler/trolldom';
import { erRyddet, tattIDag } from '../regler/festninger';
import { sperretUte, utAvMurene, veienUte } from '../regler/murer';
import { PALISADE, storleirNaer } from '../regler/storleirer';
import { klem, lagTilfeldig } from '../regler/tall';
import {
    KAMPXP,
    SKUDDREKKE,
    erKamp,
    LOMMER,
    MAKSSEKK,
    KRUKKER,
    STORSTABEL,
    TING,
    type Sekk,
    type Tingen,
} from '../regler/ting';
import { nyeProver } from '../regler/prover';
import { rangen } from '../regler/rang';
import { rensPaa } from '../regler/skatter';
import { lovligUtseende } from '../regler/utseende';
import {
    HANDEL,
    jaktVed,
    naermesteSted,
    solgtTil,
    startVerden,
    stegVerden,
    taTilbake,
    type Verden,
} from '../regler/verden';
import { Handelen, taImotUtfall } from './handel';
import { Hallvakt } from './hallvakt';
import {
    FLAGG,
    FOLGE_MAKS,
    pakkKryp,
    type Bragd,
    type Folkdata,
    type Ikkesagt,
    type Inn,
    type Innedata,
    type Vennedata,
    type Ut,
} from './pakker';

export type Rad = {
    tabell: 'spiller' | 'teig' | 'teigfor' | 'verden' | 'hall';
    id: number;
    d: string;
};
export type Lager = {
    spiller: (id: number) => string | null;
    teiger: () => { id: number; d: string }[];
    verden: () => string | null;
    /** Alt som ligger ute i Handelshallen, i én rad. */
    hall: () => string | null;
    skriv: (l: Rad[]) => void;
};
type Lagret = { s: Spiller; sist: number; venner: number[]; rant: string; utfall?: Utfall };
export type Eiet = Teig & { eier: number; eiernavn: string; sist: number; apen?: boolean };
/** Så mange sekunder venter følget på en som mistet kontakten. */
const VENTER = 600;
type Inne = {
    id: number;
    l: Lagret;
    send: (l: Ut[]) => void;
    ko: Ut[];
    x: number;
    z: number;
    r: number;
    fart: number;
    flagg: number;
    /** Høyden, når eleven ikke står på bakken. */
    y?: number;
    /** '' ute, ellers navnet på hula de er i, og når de gikk inn. */
    rom: string;
    inngang: number;
    /** Hula eleven sist var i, og når hen gikk ut av den. */
    forrige: { rom: string; naar: number };
    /** Hvor mange ganger de har gått inn eller ut. */
    bytter: number;
    naer: boolean;
    styrt: boolean;
    /** Hvem de ser, og om de så dem med maske. */
    ser: Map<number, boolean>;
    serTeig: Set<number>;
    serHaug: Set<number>;
    folge: number;
    /** Livet i prosent, og det eleven sist fikk vite om de andre i følget. */
    helse: number;
    flokk: string;
    spurt: Map<number, number>;
    kom: number;
    /** Når den får klokka neste gang, og hvor mange ganger den har fått den. */
    ur: number;
    urNr: number;
    slag: number;
    vedSted: number;
    /** Hvor mange koder eleven har prøvd siden hen kom inn. */
    gjettet?: number;
    /** Når eleven sist begynte en hendelse, og når tjeneren tok over monstrene. */
    scene: number;
    overtatt: number;
    /** Når eleven sist tente et bål, og hvilke bål eleven har fått vite om. */
    tente: number;
    /** Når noe stort sist gikk forbi leiren til eleven. */
    stor: number;
    serBaal: Set<number>;
    /** Klokka på himmelen hos eleven, når vi fikk vite det, og hvem sin klokke eleven har fått. */
    tid?: { klokke: number; naar: number };
    tidFra: Set<number>;
};
/** Noe som skjer ute, og hvem som er med på det. */
type Hendelse = {
    m: Manus;
    med: Set<number>;
    /** Det som er gjort. Det meste kan bare gjøres én gang. */
    gjort: Set<string>;
    /** Noe nytt må sies med en gang. */
    nytt: boolean;
    til: number;
};
type Felt = {
    liste: Kryp[];
    stoffer: Stoffer;
    vakt: Reirvakt;
    hule: Hule | null;
    /** Hvor langt bølgene på trollbrua er kommet. */
    bru: Bolgestand;
    /** Det siste rykket på ryggen til trollungen. Se haug.ts. */
    rykk?: number;
    tom: number;
    /** Nye reir og leirer venter til elevene har sagt hvem som er der fra før. */
    klar: number;
    kast: { tid: number; gjor: () => void }[];
    hendelser: Hendelse[];
    /** Når den siste gikk ut av hula. */
    forlatt: number;
    /** Når noen sist lå nede her. */
    falt: number;
    /** Når noen sist jaget monstrene fra hver av gårdene. */
    jaget: Map<string, number>;
};
type Haug = { id: number; x: number; z: number; innhold: Sekk; til: number };
const NOKKELFORM = /^[\w-]{20,60}$/,
    /** Uten tegn som er lette å blande, som O og 0. */
    KODETEGN = 'ACDEFHJKLMNPRTUVXY34679';
const TAKT = 0.125,
    /** Folk fra byen som går rundt og henter og jakter, også når få elever er inne. */
    BYFOLK = 22,
    NAER = [130, 170],
    STYRT = [75, 110],
    SEKKER = 1800,
    /** Så mange sekunder etter at noen gikk inn i en hule, kan andre slå følge der inne. */
    SAMMEN = 120,
    /** Så mange sekunder etter at du gikk ut av en hule, kommer du tilbake til de du var sammen med. */
    TILBAKE = 300,
    /** Sekunder mellom hver hendelse en elev kan begynne, og hvor nær den må være. */
    MELLOM = 20,
    SCENENAER = 110,
    /** Er det flere monstre enn dette rundt dere, er det nok. */
    TRANGT = 34,
    /** Så lenge brenner et bål de andre har tent, i sekunder. */
    BRENNER = 300,
    /** Så mange sekunder er det fred på en gård før tussene kommer tilbake til en ny elev. */
    GARDFRED = 24,
    /** Så lenge er du med på en gård etter at du slo noen der, også om du falt. */
    HUSKER = 240,
    /** Et døgn på himmelen i sekunder. Det samme som DOGN i scene/himmel.ts. */
    DOGN = 16 * 60,
    /** Så langt unna ser andre det du skriver i chatten, i meter. */
    PRAT = 40,
    /** Sekunder mellom beskjedene over tid, og hvor mye du kan ta på forskudd. Det blir fem på rad. */
    PRATTID = 2,
    FORSKUDD = 8,
    /** Så mange stygge beskjeder på rad, så er det pause så lenge, i sekunder. */
    STYGGE = 3,
    PAUSE = 120;
const MONSTERKORT = new Map([...KORT, ...EGNE_KORT].map((k) => [k.id, !!k.monstre]));
const HISTORIER = new Set(EGNE_KORT.map((k) => k.id));
/** Er ikke denne eleven ferdig med gården? De som har et eldre spill, vet ikke om gårdene. */
const trenger = (o: { l: Lagret }, g: Gard) => !!o.l.s.gjort.buen && !erFri(o.l.s.gjort, g);
const nummer = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export class Tjener {
    readonly inne = new Map<number, Inne>();
    readonly teiger = new Map<number, Eiet>();
    w: Verden;
    naa = 0;
    private lager: Lager;
    private hall: Hallvakt;
    private handel = new Handelen({
        hent: (id) => this.inne.get(id),
        naa: () => this.naa,
        klokke: () => this.klokke(),
        kan: (a, b) => {
            const [j, o] = [this.inne.get(a.id), this.inne.get(b.id)];
            if (!j || !o || (j.flagg | o.flagg) & FLAGG.nede) return false;
            if (!j.l.s.gjort.iland || !o.l.s.gjort.iland) return false;
            // Bak masken i Tåkelandet vet ingen hvem du er, så der bytter du bare med dem du går sammen med.
            return !(this.maske(j) || this.maske(o)) || (!!j.folge && j.folge === o.folge);
        },
        lagre: (l) => {
            for (const q of l) this.skitten('spiller', q.id, q.l);
            this.lagre();
        },
    });
    private felt = new Map<string, Felt>();
    private hauger = new Map<number, Haug>();
    private skitne = new Map<string, Rad>();
    private nr = 1;
    /** De som nettopp gikk ut, og følget de var i. */
    private nyss = new Map<number, { folge: number; naar: number; rom: string }>();
    private runde = 0;
    private verdenEndret = false;
    private sidenVerden = 0;
    private sidenLagring = 0;
    private r = lagTilfeldig(9931);
    /** Klokka i millisekunder. Byttes ut i testene. */
    klokke: () => number;

    constructor(lager: Lager, klokke: () => number = Date.now) {
        this.lager = lager;
        this.klokke = klokke;
        this.hall = new Hallvakt(lager.hall(), {
            hent: (id) => this.inne.get(id),
            dag: () => this.w.dag,
            iByen: (id) => {
                const j = this.inne.get(id);
                return !!j && !j.rom && Math.hypot(j.x, j.z) < BYRADIUS + 12;
            },
            lagre: (hall, j) => {
                this.skitten('hall', 1, hall);
                if (j) this.skitten('spiller', j.id, j.l);
                this.lagre();
            },
        });
        const d = lager.verden();
        const v = d ? (JSON.parse(d) as { w: Verden; tid: number }) : null;
        this.w = v?.w ?? startVerden(Math.floor(klokke() / 1000) % 1e6, BYFOLK);
        // Før hadde verden nyheter. De skal ikke sendes ut lenger.
        this.w.nyheter = [];
        for (const { id, d: t } of lager.teiger()) {
            const teig = JSON.parse(t) as Eiet | null;
            if (teig) this.teiger.set(id, teig);
        }
        // Hus som står i veien for noe, flyttes. Det skjer bare én gang, for på den nye plassen står de fritt.
        for (const [id, t] of this.teiger) {
            const ny = flyttBort(
                t,
                [...this.teiger.values()].filter((q) => q !== t)
            );
            if (!ny) continue;
            this.teiger.set(id, ny);
            // Slik sto den før, så den kan hentes tilbake om flyttingen gikk galt (LESMEG.md).
            this.skitten('teigfor', id, t);
            this.skitten('teig', id, ny);
        }
        // Det som er flyttet, lagres med en gang, sammen med kopien.
        if (this.skitne.size) this.lagre();
        this.tellGrendene();
        // Var ingen inne, stod verden stille etter det første døgnet. Slik får ferien være ferie.
        if (v) this.gaaFram(klem((klokke() - v.tid) / 86_400_000, 0, 1));
    }
    private gaaFram(dager: number) {
        for (let d = dager; d > 1e-6; d -= 1 / 12) stegVerden(this.w, Math.min(d, 1 / 12), BYFOLK);
    }
    /* ---------- inn og ut ---------- */
    /** En elev kobler seg til. Er id-en ny, lages en ny elev. */
    kom(id: number, send: (l: Ut[]) => void) {
        const gammel = this.inne.get(id);
        if (gammel) this.gikk(id);
        const rad = this.les(id),
            l: Lagret = rad
                ? JSON.parse(rad)
                : {
                      s: nySpiller(this.ledigNavn(), Math.floor(this.r() * 1e6)),
                      sist: this.klokke(),
                      venner: [],
                      rant: '',
                  };
        const j: Inne = {
            id,
            l,
            send,
            ko: [],
            x: l.s.x,
            z: l.s.z,
            r: 0,
            fart: 0,
            flagg: 0,
            rom: '',
            inngang: 0,
            forrige: { rom: '', naar: -999 },
            bytter: 0,
            naer: false,
            styrt: false,
            ser: new Map(),
            serTeig: new Set(),
            serHaug: new Set(),
            folge: 0,
            helse: -1,
            flokk: '',
            spurt: new Map(),
            kom: this.naa,
            ur: this.naa + 2,
            urNr: 0,
            slag: 0,
            vedSted: 0,
            scene: -99,
            overtatt: -99,
            tente: -99,
            stor: -99,
            serBaal: new Set(),
            tidFra: new Set(),
        };
        this.inne.set(id, j);
        // Kom ordet på lista etter at navnet ble valgt, får eleven et nytt navn.
        if (navnefeil(l.s.navn)) {
            l.s.navn = this.ledigNavn();
            this.skitten('spiller', id, l);
        }
        const t = this.teiger.get(id);
        if (t) this.besok(t);
        j.ko.push(['hei', id, l.s, this.w, t ?? null, []], ['ur', this.klokke()]);
        if (this.fulle.length) j.ko.push(['fulle', this.fulle]);
        if (this.chat) j.ko.push(['chat']);
        if (!rad) this.skitten('spiller', id, l);
        this.hall.kom(j);
        if (this.takt !== 0.4) j.ko.push(['takt', this.takt]);
        // En telefon som låser seg, mister kontakten. Da skal du ikke miste følget også.
        const p = this.nyss.get(id),
            med = p?.folge ? this.folget(p.folge).length : 0;
        this.nyss.delete(id);
        if (p?.rom) j.forrige = { rom: p.rom, naar: p.naar };
        // Fylte følget seg opp mens du var borte, må du spørre på nytt.
        if (p && med && med < FOLGE_MAKS && this.naa - p.naar < VENTER) j.folge = p.folge;
        this.tell(j, !p || this.naa - p.naar > 120);
        if (j.folge) this.sendFolge(j.folge);
        else j.ko.push(['folge', []]);
        this.tom(j);
    }
    gikk(id: number) {
        const j = this.inne.get(id);
        if (!j) return;
        if (j.styrt) this.slipp(j);
        this.handel.slutt(id, 'Den andre mistet kontakten. Du har fått igjen tingene dine.');
        this.inne.delete(id);
        this.nyss.set(id, { folge: j.folge, naar: this.naa, rom: j.rom });
        j.l.sist = this.klokke();
        this.skitten('spiller', id, j.l);
        for (const o of this.inne.values()) if (o.ser.delete(id)) o.ko.push(['borte', id]);
        if (j.folge) this.sendFolge(j.folge);
        this.tell();
        if (!this.inne.size) {
            this.felt.clear();
            this.lagre();
        }
    }
    /** Et navn ingen av dem som er inne, har. */
    private ledigNavn() {
        const brukt = new Set([...this.inne.values()].map((o) => o.l.s.navn));
        let n = '';
        for (let i = 0; i < 20 && (!n || brukt.has(n)); i++)
            n = folkenavn(Math.floor(this.r() * ANTALL_NAVN));
        return n;
    }
    /** Sier til alle hvor mange som er inne. Er det få, får de vite hvem som kom også. */
    private tell(ny?: Inne, si = false) {
        const n = this.inne.size;
        for (const o of this.inne.values())
            o.ko.push(si && ny && o !== ny && n <= 12 ? ['antall', n, ny.l.s.navn] : ['antall', n]);
    }
    /** Hvor en elev er, så vennene finner fram. Den som er i Tåkelandet, røper vi ikke. */
    private stedet(o: Inne) {
        if (o.rom) return 'hule';
        if (this.maske(o)) return '';
        return Math.hypot(o.x, o.z) < BYRADIUS + 12 ? 'by' : landsdel(o.x, o.z);
    }
    /** Det nyeste vi vet om en elev, også det som ikke er skrevet ned ennå. */
    private les(id: number) {
        return this.skitne.get(`spiller${id}`)?.d ?? this.lager.spiller(id);
    }
    private skitten(tabell: Rad['tabell'], id: number, o: unknown) {
        this.skitne.set(`${tabell}${id}`, { tabell, id, d: JSON.stringify(o) });
    }
    /** Skriver alt som er endret, i én omgang. */
    lagre() {
        this.skitten('verden', 1, { w: this.w, tid: this.klokke() });
        this.lager.skriv([...this.skitne.values()]);
        this.skitne.clear();
        this.sidenLagring = 0;
    }
    private tom(j: Inne) {
        if (!j.ko.length) return;
        j.send(j.ko);
        j.ko = [];
    }
    private besok(t: Eiet) {
        const d = this.w.dag - t.sist;
        t.sist = this.w.dag;
        if (d > 0) besokTeig(t, this.w, Math.min(14, d));
    }
    /** Går elever inn i den samme hula omtrent samtidig, havner de sammen. Et følge holder alltid sammen. */
    private huleRom(j: Inne, fro: number) {
        const start = `h:${fro}:`,
            der = [...this.inne.values()].filter((o) => o !== j && o.rom.startsWith(start)),
            // De kan ha slått følge etter at de gikk inn. Da er det rommet de er i, som gjelder.
            venn = j.folge && der.find((o) => o.folge === j.folge);
        if (venn) return venn.rom;
        // Våknet du ved bålet, eller mistet du kontakten litt, er du fortsatt med de du var med.
        if (
            this.naa - j.forrige.naar < TILBAKE &&
            j.forrige.rom.startsWith(start) &&
            der.some((o) => o.rom === j.forrige.rom)
        )
            return j.forrige.rom;
        if (!j.folge)
            for (const o of der)
                if (this.naa - o.inngang < SAMMEN && der.filter((q) => q.rom === o.rom).length < 5)
                    return o.rom;
        return start + (j.folge || `s${j.id}`);
    }
    private gaarUt(j: Inne) {
        if (j.styrt) this.slipp(j, true);
        if (j.rom) j.forrige = { rom: j.rom, naar: this.naa };
        j.rom = '';
    }
    private maske(j: Inne) {
        return !j.rom && landsdel(j.x, j.z) === 'taake';
    }
    private feltet(rom: string): Felt {
        let f = this.felt.get(rom);
        if (!f) {
            const h = rom ? lagHule(+rom.split(':')[1]) : null,
                stoffer = new Stoffer(h ? () => false : gress);
            if (h) {
                for (const [x, z, d] of h.olje) stoffer.dam(x, z, d, 'olje');
                for (const [x, z, d] of h.vann) stoffer.dam(x, z, d, 'vann');
            }
            this.felt.set(
                rom,
                (f = {
                    liste: [],
                    stoffer,
                    vakt: new Reirvakt(),
                    hule: h,
                    bru: nyBolgestand(),
                    tom: 0,
                    klar: 0,
                    kast: [],
                    hendelser: [],
                    forlatt: -1,
                    falt: -999,
                    jaget: new Map(),
                })
            );
        }
        return f;
    }
    /** Dagen er travel: be alle vente litt lenger mellom pakkene. */
    settTakt(sek: number) {
        if (sek === this.takt) return;
        this.takt = sek;
        for (const j of this.inne.values()) j.ko.push(['takt', sek]);
    }
    private takt = 0.4;
    /** Slutt for i dag. Alt lagres, og alle får vite det. */
    hvil() {
        this.lagre();
        for (const j of this.inne.values()) j.send([['hviler']]);
    }
    /* ---------- pakkene ---------- */
    inn(id: number, l: Inn[]) {
        const j = this.inne.get(id);
        if (!j || !Array.isArray(l) || l.length > 40) return;
        for (const p of l) if (Array.isArray(p)) this.en(j, p);
    }
    private en(j: Inne, p: Inn): void {
        const s = j.l.s;
        switch (p[0]) {
            case 'p':
                if (!p.slice(1).every(nummer)) return;
                j.x = klem(p[1], -8000, 8000);
                j.z = klem(p[2], -8000, 8000);
                j.r = p[3];
                j.fart = klem(p[4], 0, 14);
                j.flagg = p[5] | 0;
                j.y = nummer(p[6]) ? klem(p[6], -60, 900) : undefined;
                if (!j.rom) {
                    s.x = j.x;
                    s.z = j.z;
                }
                return;
            case 's':
                j.flagg |= FLAGG.slag;
                return void this.naere(j, 60, ['s', j.id, p[1] | 0, p[2] | 0]);
            case 't': {
                const f = this.felt.get(j.rom),
                    k = f?.liste.find((q) => q.id === p[1]);
                if (
                    !f ||
                    !k ||
                    !j.styrt ||
                    !nummer(p[2]) ||
                    Math.hypot(k.x - j.x, k.z - j.z) > SKUDDREKKE + 6
                )
                    return;
                // Jo flere som slåss, desto mer tåler de store. Da er det like gøy med fem som med én.
                const med = [...this.inne.values()].filter(
                        (o) => o.rom === j.rom && Math.hypot(o.x - k.x, o.z - k.z) < 45
                    ).length,
                    // Sjefene i festningene har alt fått mer liv for hver av dere (tilpassSjef).
                    tung = sjefen(k)
                        ? 1
                        : k.stor || k.dyr === 'kjempe'
                          ? 1 + 0.6 * (med - 1)
                          : 1 + 0.15 * (med - 1),
                    hendt: Treff[] = [];
                skad(
                    k,
                    klem(p[2], 0, 180) / tung,
                    +p[3] || 0,
                    +p[4] || 0,
                    klem(+p[5] || 0, 0, 12),
                    hendt,
                    evneslag(p[6]) ? (p[6] as Evneslag) : undefined
                );
                this.erMed(k, j);
                return this.hendt(f, j.rom, hendt);
            }
            case 'k': {
                if (
                    !KRUKKER.includes(p[1]) ||
                    !p.slice(2).every(nummer) ||
                    Math.hypot(p[2] - j.x, p[3] - j.z) > 26
                )
                    return;
                const f = this.felt.get(j.rom),
                    [, slag, x, z, fx, fz] = p;
                // Den som kaster, er med i kampen like mye som den som slår.
                for (const k of f?.liste ?? [])
                    if (Math.hypot(k.x - x, k.z - z) < 7) this.erMed(k, j);
                // Krukka bruker like lang tid i lufta her som på skjermen.
                f?.kast.push({
                    tid: this.naa + 0.28 + Math.hypot(x - fx, z - fz) * 0.028,
                    gjor: () => f.stoffer.kast(slag, x, z, fx, fz),
                });
                return void this.naere(j, 90, ['kast', j.id, p[1], p[2], p[3], p[4], p[5]]);
            }
            case 'f': {
                // En formel: de andre ser den, og ilden og isen legger seg på bakken som fra en krukke.
                const [, slag, x, z, fx, fz, y] = p;
                if (
                    !(slag === 'taupil' || Object.hasOwn(FORMLER, slag)) ||
                    ![x, z, fx, fz].every(nummer) ||
                    Math.hypot(x - j.x, z - j.z) > 26
                )
                    return;
                const f = this.felt.get(j.rom);
                if (f && (slag === 'gnist' || slag === 'frostpust'))
                    f.kast.push({
                        tid: this.naa + GNISTFART * Math.hypot(x - fx, z - fz),
                        gjor: () =>
                            slag === 'gnist' ? f.stoffer.ild(x, z, 0.75) : f.stoffer.is(x, z, 2),
                    });
                return void this.naere(j, 90, ['f', j.id, slag, x, z, fx, fz, nummer(y) ? y : 0]);
            }
            case 'rop':
                return void this.naere(j, 70, ['rop', j.id, klem(p[1] | 0, 0, ROP.length - 1)]);
            case 'sa':
                return this.snakk(j, p[1]);
            case 'jakt':
                return jaktVed(this.w, klem(p[1] | 0, 0, STED.length - 1), klem(+p[2] || 0, 0, 12));
            case 'leir':
                return this.leirAlene(j, p[1] | 0, klem(+p[2] || 0, 0, 1));
            case 'solgt':
                if (HANDEL.includes(p[1]) && nummer(p[2]))
                    solgtTil(this.w, p[1], klem(p[2], -60, 60));
                return;
            case 'lagre':
                return this.taImot(j, p[1]);
            case 'forfra':
                return this.forfra(j);
            case 'bytte':
                return this.handel.spor(j, p[1]);
            case 'byttneitakk':
                return this.handel.neitakk(j, p[1]);
            case 'bud':
                return this.handel.bud(j, p[1], p[2]);
            case 'godta':
                return this.handel.godta(j, p[1]);
            case 'byttslutt':
                return this.handel.slutt(j.id, 'Den andre gikk fra byttet.');
            case 'hall':
                return this.hall.vis(j);
            case 'hallbud':
                return this.hall.bud(j, p[1], p[2], p[3], p[4], p[5], !!p[6]);
            case 'hallhent':
                return this.hall.hent(j, p[1]);
            case 'hallslett':
                return this.hall.slett(j, p[1]);
            case 'utfall':
                return this.handel.svar(j, p[1]);
            case 'flytt':
                return this.lagKode(j, p[1]);
            case 'flyttet':
                return this.brukKode(j, p[1]);
            case 'teig': {
                const x = Math.round(+p[1]),
                    z = Math.round(+p[2]),
                    navn = String(p[3]);
                if (this.teiger.has(j.id) || !erTeignavn(navn))
                    return void j.ko.push(['nei', 'Du har en teig fra før.']);
                const nei = hvorforIkkeTa(x, z, [...this.teiger.values()]);
                if (nei) return void j.ko.push(['nei', nei]);
                const t: Eiet = {
                    ...nyTeig(x, z, navn),
                    eier: j.id,
                    eiernavn: s.navn,
                    sist: this.w.dag,
                };
                s.skjote = false;
                this.teiger.set(j.id, t);
                this.tellGrendene();
                this.nyTeigversjon(t);
                return;
            }
            case 'flytttomt': {
                const t = this.teiger.get(j.id),
                    x = Math.round(+p[1]),
                    z = Math.round(+p[2]);
                if (!t) return;
                const nei = hvorforIkkeTa(
                    x,
                    z,
                    [...this.teiger.values()].filter((q) => q !== t)
                );
                if (nei) return void j.ko.push(['nei', nei]);
                if (t.x === x && t.z === z) return;
                if (s.penger < FLYTTEPRIS)
                    return void j.ko.push(['nei', 'Du har ikke råd til å flytte.']);
                this.besok(t);
                s.penger -= FLYTTEPRIS;
                const ny = flyttTeig(t, x, z);
                this.teiger.set(j.id, ny);
                this.tellGrendene();
                return this.nyTeigversjon(ny);
            }
            case 'bygg': {
                const t = this.teiger.get(j.id);
                if (!t || !Array.isArray(p[1]) || p[1].length > 120) return;
                const h = TEIGSIDE / 2;
                if (
                    !p[1].every(
                        (b: Bygd) =>
                            BYGG[b.t] &&
                            nummer(b.x) &&
                            nummer(b.z) &&
                            nummer(b.r) &&
                            Math.abs(b.x - t.x) <= h &&
                            Math.abs(b.z - t.z) <= h
                    )
                )
                    return;
                t.bygg = p[1].map(({ t: q, x, z, r, tid, y }) => ({
                    t: q,
                    x,
                    z,
                    r,
                    tid,
                    ...(nummer(y) ? { y } : {}),
                }));
                if (gyldigeKlosser(p[2])) t.klosser = p[2];
                return this.nyTeigversjon(t);
            }
            case 'hvem': {
                const t = this.teiger.get(j.id);
                if (!t || !['meg', 'klan', 'alle', 'betaling'].includes(p[1])) return;
                this.besok(t);
                t.hvem = p[1];
                t.pris = klem(p[2] | 0, 1, 9);
                return this.nyTeigversjon(t);
            }
            case 'bruk': {
                const t = this.teiger.get(p[1]);
                if (!t || t.eier === j.id || !this.faar(t, j.id))
                    return void j.ko.push(['nei', 'Denne benken er ikke åpen for deg.']);
                if (t.hvem === 'betaling') t.kasse += t.pris;
                t.besok++;
                t.kjent = klem(t.kjent + (t.hvem === 'alle' ? 0.03 : 0.01), 0, 1);
                this.skitten('teig', t.eier, t);
                this.inne.get(t.eier)?.ko.push(['teig', t]);
                return;
            }
            case 'kasse': {
                const t = this.teiger.get(j.id);
                if (!t) return;
                this.besok(t);
                const n = Math.floor(t.kasse);
                t.kasse -= n;
                s.penger += n;
                this.skitten('teig', j.id, t);
                return void j.ko.push(['teig', t], ['kasse', n]);
            }
            case 'kryp':
                return this.overta(j, p[1], p[2]);
            case 'scene':
                return this.nyScene(j, p[1]);
            case 'valg':
                return this.valgte(j, p[1], p[2]);
            case 'tid': {
                if (!nummer(p[1]) || j.rom) return;
                const klokke = klem(p[1], 0, 24);
                j.tid = { klokke, naar: this.naa };
                // Har noen sovet, blir det morgen hos alle som er der.
                if (p[2]) this.naere(j, SCENENAER, ['tid', j.id, klokke, 1]);
                return;
            }
            case 'tent': {
                const [, x, z, st] = p;
                if (
                    ![x, z, st].every(nummer) ||
                    j.rom ||
                    Math.hypot(x - j.x, z - j.z) > 12 ||
                    this.naa - j.tente < 5
                )
                    return;
                j.tente = this.naa;
                const b = { id: this.nr++, x, z, s: klem(st, 0.5, 1.5), til: this.naa + BRENNER };
                j.serBaal.add(b.id);
                this.baal.set(b.id, b);
                return;
            }
            case 'hule': {
                if (!nummer(p[1])) return;
                this.gaarUt(j);
                j.rom = this.huleRom(j, p[1] | 0);
                j.inngang = this.naa;
                j.bytter++;
                return;
            }
            case 'port': {
                const f = j.rom ? this.felt.get(j.rom) : undefined,
                    port = f?.hule?.porter.find((q) => q.id === p[1]);
                if (!port || port.aapen) return;
                port.aapen = true;
                return void this.naere(j, 1e4, p[2] ? ['port', port.id, 1] : ['port', port.id]);
            }
            case 'jon': {
                // Jon ropte så høyt at hele hula hørte det. Ny flokk kommer først når den forrige er slått.
                const f = j.rom ? this.felt.get(j.rom) : undefined;
                if (!f?.hule || f.hule.sted || !nummer(p[1]) || !nummer(p[2])) return;
                if (f.liste.length > 40 || jonsFiender(f.hule, f.liste).length) return;
                for (const k of jonsFlokk(f.hule, p[1] | 0, p[2])) {
                    k.id = this.nr++;
                    f.liste.push(k);
                }
                return;
            }
            case 'ut':
                this.gaarUt(j);
                j.bytter++;
                return;
            case 'inne':
                return void j.ko.push([
                    'inne',
                    [...this.inne.values()]
                        .filter((o) => o !== j)
                        .slice(0, 80)
                        .map((o): Innedata => [o.id, o.l.s.navn, o.l.s.utseende, this.stedet(o)]),
                ]);
            case 'navn': {
                const navn = typeof p[1] === 'string' ? stellNavn(p[1].slice(0, 60)) : '';
                // Navnet velger du før du går inn. Etterpå er det fast, så vennene kjenner deg igjen.
                if (
                    navn !== s.navn &&
                    !navnefeil(navn) &&
                    !s.gjort['mott:tora'] &&
                    !s.gjort.iland &&
                    !s.gjort.vinge &&
                    ![...this.inne.values()].some((o) => o !== j && navnelikt(o.l.s.navn, navn))
                ) {
                    s.navn = navn;
                    for (const o of this.inne.values()) o.ser.delete(j.id);
                    this.skitten('spiller', j.id, j.l);
                }
                return void j.ko.push(['navn', s.navn]);
            }
            case 'spor': {
                const o = this.inne.get(p[1]);
                // Du kan spørre på avstand også, men ikke mase.
                if (!o || o === j || this.naa - (o.spurt.get(j.id) ?? -99) < 8) return;
                // Spør dere hverandre, er svaret ja.
                if (this.naa - (j.spurt.get(o.id) ?? -99) < 60) return this.en(j, ['ja', o.id]);
                o.spurt.set(j.id, this.naa);
                return void o.ko.push(['spor', j.id, s.navn]);
            }
            case 'ja': {
                const o = this.inne.get(p[1]);
                if (!o || this.naa - (j.spurt.get(o.id) ?? -99) > 60) return;
                j.spurt.delete(o.id);
                // Er du i et følge fra før, blir de andre med på lasset.
                const f = o.folge || j.folge || this.nr++,
                    med = new Set([o, j]);
                for (const q of this.inne.values())
                    if (q.folge && (q.folge === o.folge || q.folge === j.folge)) med.add(q);
                if (med.size > FOLGE_MAKS)
                    return void j.ko.push(['nei', 'Følget er fullt. Dere kan være åtte.']);
                for (const q of med) q.folge = f;
                for (const [a, b] of [
                    [j, o],
                    [o, j],
                ])
                    if (!a.l.venner.includes(b.id)) a.l.venner = [...a.l.venner, b.id].slice(-40);
                return this.sendFolge(f);
            }
            case 'helse':
                if (nummer(p[1])) j.helse = klem(Math.round(p[1]), 0, 100);
                return;
            case 'neitakk': {
                if (!j.spurt.delete(p[1])) return;
                return void this.inne.get(p[1])?.ko.push(['neitakk', j.id, s.navn]);
            }
            case 'forlat': {
                const f = j.folge;
                j.folge = 0;
                j.ko.push(['folge', []]);
                if (f) this.sendFolge(f);
                return;
            }
            case 'pvp': {
                const o = this.inne.get(p[1]);
                if (
                    !o ||
                    !this.maske(j) ||
                    !this.maske(o) ||
                    (j.folge && j.folge === o.folge) ||
                    Math.hypot(o.x - j.x, o.z - j.z) > 6 ||
                    this.naa - j.slag < 0.3
                )
                    return;
                j.slag = this.naa;
                return void o.ko.push(['au', -j.id, klem(+p[2] || 0, 0, 32), j.x, j.z, 5]);
            }
            case 'fall':
                return this.falt(j, p[3]);
            case 'opp': {
                const o = this.inne.get(p[1]);
                if (
                    !o ||
                    o === j ||
                    o.rom !== j.rom ||
                    !(o.flagg & FLAGG.nede) ||
                    j.flagg & FLAGG.nede ||
                    Math.hypot(o.x - j.x, o.z - j.z) > 5
                )
                    return;
                // Er den oppe, kan ikke to andre reise den opp en gang til.
                o.flagg &= ~FLAGG.nede;
                return void o.ko.push(['opp', j.id]);
            }
            case 'gard': {
                const g = GARDER[p[1]];
                // Er dere flere der, vet vi det selv.
                if (!g || j.styrt || j.rom || Math.hypot(g.x - j.x, g.z - j.z) > 80) return;
                const med = this.jegere.get(gardrute(g));
                if (med && [...med.keys()].some((id) => id !== j.id && this.inne.has(id)))
                    this.gardenFri(g);
                return;
            }
            case 'tre':
                if (!p.slice(1).every(nummer) || j.rom || Math.hypot(p[1] - j.x, p[2] - j.z) > 9)
                    return;
                return void this.naere(j, 90, ['tre', j.id, p[1], p[2], p[3]]);
            case 'stor': {
                const v = p[1];
                if (
                    !Array.isArray(v) ||
                    v.length < 4 ||
                    v.length > 24 ||
                    v.length % 2 ||
                    !v.every(nummer) ||
                    j.rom ||
                    this.naa - j.stor < 60 ||
                    v.some((n, i) => Math.abs(n - (i % 2 ? j.z : j.x)) > 260)
                )
                    return;
                j.stor = this.naa;
                return void this.naere(j, 60, ['stor', j.id, v]);
            }
            case 'ta': {
                const h = this.hauger.get(p[1]);
                if (!h || j.rom || Math.hypot(h.x - j.x, h.z - j.z) > 8) return;
                this.fjernHaug(h.id);
                return void j.ko.push(['gi', h.innhold]);
            }
        }
    }
    /* ---------- chatten ---------- */
    /** Skallet slår den av med CHAT i wrangler.toml. */
    chat = true;
    /** Når eleven har brukt opp forskuddet, hvor mange stygge ord det er blitt, og når pausen er over. Det
     * følger eleven, så det hjelper ikke å laste siden på nytt. */
    private prat = new Map<number, { neste: number; stygt: number; stum: number }>();
    /** De som er nær og i samme rom, ser det. Ingenting av det lagres. */
    private snakk(j: Inne, t: unknown) {
        const tekst = typeof t === 'string' ? stellTekst(t.slice(0, 400)) : '';
        if (!this.chat || !tekst) return;
        let q = this.prat.get(j.id);
        if (!q) this.prat.set(j.id, (q = { neste: 0, stygt: 0, stum: 0 }));
        if (this.naa < q.stum) return void j.ko.push(['ikkesagt', 'stum']);
        if (q.neste - this.naa > FORSKUDD) return void j.ko.push(['ikkesagt', 'fort']);
        q.neste = Math.max(q.neste, this.naa) + PRATTID;
        let feil: Ikkesagt | '' = chatfeil(tekst);
        if (!feil) q.stygt = 0;
        else if (feil === 'ord' && ++q.stygt >= STYGGE) {
            q.stygt = 0;
            q.stum = this.naa + PAUSE;
            feil = 'stum';
        }
        j.ko.push(
            feil ? ['ikkesagt', feil] : ['sagt', tekst, this.naere(j, PRAT, ['sa', j.id, tekst])]
        );
    }
    /** Får denne eleven bruke benkene på teigen? */
    faar(t: Eiet, id: number) {
        if (t.eier === id || t.hvem === 'alle' || t.hvem === 'betaling') return true;
        if (t.hvem === 'meg') return false;
        const e =
            this.inne.get(t.eier)?.l ?? (JSON.parse(this.les(t.eier) ?? 'null') as Lagret | null);
        return !!e?.venner.includes(id);
    }
    private naere(j: Inne, d: number, u: Ut) {
        let n = 0;
        for (const o of this.inne.values())
            if (o !== j && o.rom === j.rom && Math.hypot(o.x - j.x, o.z - j.z) < d) {
                o.ko.push(u);
                n++;
            }
        return n;
    }
    private folget(f: number) {
        return [...this.inne.values()].filter((o) => o.folge === f);
    }
    private sendFolge(f: number) {
        const l = this.folget(f);
        // Er du igjen alene, venter vi litt på de andre før følget løses opp.
        const venter = [...this.nyss.values()].some(
            (p) => p.folge === f && this.naa - p.naar < VENTER
        );
        if (l.length === 1 && !venter) l[0].folge = 0;
        const liste = l.length > 1 ? l.map((o) => [o.id, o.l.s.navn] as [number, string]) : [];
        for (const o of l) {
            o.ko.push(['folge', liste]);
            o.flokk = '';
        }
    }
    /** Liv og sted for dem du går med. Sendes bare når noe er nytt. */
    private tellFolgene(alle: Inne[]) {
        for (const j of alle) {
            if (!j.folge) continue;
            const l = alle
                    .filter((o) => o !== j && o.folge === j.folge)
                    .map((o): Vennedata => [o.id, o.l.s.utseende, this.stedet(o), o.helse]),
                merke = JSON.stringify(l);
            if (merke === j.flokk) continue;
            j.flokk = merke;
            j.ko.push(['flokk', l]);
        }
    }
    private fulle: string[] = [];
    /** Ble en grend full, eller ledig igjen, får alle vite det. Da går pila aldri til en grend uten plass. */
    private tellGrendene() {
        const l = fulleGrender([...this.teiger.values()]);
        if (l.join() === this.fulle.join()) return;
        this.fulle = l;
        for (const o of this.inne.values()) o.ko.push(['fulle', l]);
    }
    private nyTeigversjon(t: Eiet) {
        this.skitten('teig', t.eier, t);
        this.inne.get(t.eier)?.ko.push(['teig', t]);
        for (const o of this.inne.values())
            if (o.serTeig.has(t.eier) && o.id !== t.eier)
                o.ko.push(['teig', { ...t, apen: this.faar(t, o.id) } as Eiet]);
    }
    /** Eleven sender hele seg selv av og til. Vi tar imot det som er mulig å ha tjent på tida. */
    private taImot(j: Inne, ny: Spiller) {
        const for_ = j.l.s,
            naa = this.klokke(),
            sek = klem((naa - j.l.sist) / 1000, 1, 4 * 3600);
        if (!ny || ny.v !== 1 || !gyldig(ny)) return;
        // Sendte eleven dette før hen fikk vite at byttet var gjort, gjør vi det ferdig her.
        if (j.l.utfall) taImotUtfall(ny, j.l.utfall);
        // En kopi fra før byttet ville gitt eleven tingene tilbake en gang til.
        if (forGammel(ny, for_)) return;
        // En eldre nettside, eller en eldre lagring, kan ha den gamle stigen i Slåss.
        nyKamp(for_);
        nyKamp(ny);
        // En prøve gir mye på en gang, men bare én gang.
        const nye = nyeProver(for_, ny),
            faar = (f: string) =>
                nye.reduce(
                    (a, p) => a + p.lonn.xp.reduce((m, [q, n]) => m + (q === f ? n : 0), 0),
                    0
                ),
            tak =
                for_.penger +
                (for_.bytte?.penger ?? 0) +
                120 +
                sek * 8 +
                nye.reduce((a, p) => a + p.lonn.mynter, 0);
        // Penger som er låst i et bytte, teller med. Ellers kunne noen gi bort penger som ikke finnes.
        if (ny.bytte) ny.bytte.penger = Math.min(ny.bytte.penger, Math.floor(tak));
        ny.penger = klem(Math.round(ny.penger), 0, tak - (ny.bytte?.penger ?? 0));
        for (const k in for_.xp) {
            const f = k as keyof Spiller['xp'];
            ny.xp[f] = klem(
                Math.round(ny.xp[f] ?? 0),
                for_.xp[f],
                for_.xp[f] + (erKamp(f) ? kamptak(for_, sek) : 700 + sek * 20) + faar(f)
            );
        }
        ny.navn = for_.navn;
        // Eleven kan ha kledd seg om i speilet. Alt annet enn lovlige valg blir som før.
        if (!lovligUtseende(ny)) ny.utseende = for_.utseende;
        // Bare ting eleven eier, blir vist til de andre.
        const paa = rensPaa(ny);
        if (paa) ny.paa = paa;
        else delete ny.paa;
        ny.teig = null;
        // Nytt sverd eller nye klær? Da skal de som ser deg, få se det.
        if (
            ny.utseende !== for_.utseende ||
            ny.paa !== for_.paa ||
            rangen(ny) !== rangen(for_) ||
            JSON.stringify(ny.utstyr) !== JSON.stringify(for_.utstyr)
        )
            for (const o of this.inne.values()) o.ser.delete(j.id);
        j.l.s = ny;
        j.l.sist = naa;
        this.skitten('spiller', j.id, j.l);
    }
    /** Eleven begynner helt på nytt: samme navn, men en ny figur på stranda. Tomta blir ledig for andre. */
    private forfra(j: Inne) {
        this.handel.slutt(j.id, 'Den andre gikk fra byttet.');
        const t = this.teiger.get(j.id);
        if (t) {
            this.teiger.delete(j.id);
            this.tellGrendene();
            // En tom rad er en slettet teig. Slik trenger ikke lageret å kunne slette.
            this.skitten('teig', j.id, null);
            for (const o of this.inne.values())
                if (o.serTeig.delete(j.id)) o.ko.push(['teigborte', j.id]);
        }
        j.l = {
            s: nySpiller(j.l.s.navn, j.l.s.utseende),
            sist: this.klokke(),
            venner: [],
            rant: '',
        };
        this.skitten('spiller', j.id, j.l);
        this.hall.glem(j.id);
        for (const o of this.inne.values()) o.ser.delete(j.id);
        j.ko.push(['forfra']);
        this.tom(j);
    }
    /** Falt du i Tåkelandet, ligger sekken der for den som finner den. Men bare én gang om dagen. */
    private falt(j: Inne, innhold: Sekk) {
        const dag = new Date(this.klokke()).toISOString().slice(0, 10);
        if (!Array.isArray(innhold) || !gyldigSekk(innhold)) return;
        if (!this.maske(j) || j.l.rant === dag) return void j.ko.push(['beholdt', innhold]);
        j.l.rant = dag;
        const h: Haug = { id: this.nr++, x: j.x, z: j.z, innhold, til: this.naa + SEKKER };
        this.hauger.set(h.id, h);
    }
    private fjernHaug(id: number) {
        this.hauger.delete(id);
        for (const o of this.inne.values()) if (o.serHaug.delete(id)) o.ko.push(['haugborte', id]);
    }
    /* ---------- samme figur på en annen maskin ---------- */
    /** Kodene ligger bare i minnet, virker én gang, og er borte etter ti minutter. */
    private koder = new Map<string, { nokkel: string; til: number }>();
    private lagKode(j: Inne, nokkel: string) {
        if (typeof nokkel !== 'string' || !NOKKELFORM.test(nokkel)) return;
        for (const [k, v] of this.koder)
            if (v.til < this.naa || v.nokkel === nokkel) this.koder.delete(k);
        if (this.koder.size > 400) return void j.ko.push(['nei', 'Prøv igjen om litt.']);
        const kode = [...crypto.getRandomValues(new Uint8Array(6))]
            .map((n) => KODETEGN[n % KODETEGN.length])
            .join('');
        this.koder.set(kode, { nokkel, til: this.naa + 600 });
        j.ko.push(['kode', kode]);
    }
    private brukKode(j: Inne, kode: string) {
        // Seks tegn og få forsøk: ingen kan gjette seg til figuren til en annen.
        if ((j.gjettet = (j.gjettet ?? 0) + 1) > 8)
            return void j.ko.push(['nei', 'For mange forsøk. Last siden på nytt og prøv igjen.']);
        const k = typeof kode === 'string' ? this.koder.get(kode) : undefined;
        if (!k || k.til < this.naa)
            return void j.ko.push([
                'nei',
                'Den koden virker ikke. Lag en ny på den andre maskinen.',
            ]);
        this.koder.delete(kode);
        j.ko.push(['nokkel', k.nokkel]);
    }
    /* ---------- steder og leirer ---------- */
    private leirAlene(j: Inne, i: number, andel: number) {
        if (!STED[i]?.i || !this.w.stengt[i] || j.styrt) return;
        const s = leirplass(i);
        if (Math.hypot(s.x - j.x, s.z - j.z) > 170) return;
        // Ingen slår en hel leir på et blunk.
        this.w.leir[i] = Math.max(andel, this.w.leir[i] - (this.naa - j.vedSted < 4 ? 0.25 : 0.6));
        j.vedSted = this.naa;
        if (this.w.leir[i] <= 0.01) this.apnet(i);
    }
    private apnet(i: number) {
        taTilbake(this.w, i);
        this.verdenEndret = true;
    }
    /* ---------- hendelser ---------- */
    private baal = new Map<number, { id: number; x: number; z: number; s: number; til: number }>();
    /** En elev begynner noe. Vi sjekker det, og sier det videre til dem som er nær. */
    private nyScene(j: Inne, m: Manus) {
        const f = this.felt.get(j.rom),
            naer = (a: { x: number; z: number }, d: number) => Math.hypot(a.x - m.x, a.z - m.z) < d;
        if (
            !f ||
            f.hule ||
            !j.styrt ||
            !gyldigManus(m) ||
            !MONSTERKORT.has(m.id) ||
            f.hendelser.some((h) => h.m.nr === m.nr)
        )
            return void (nummer(m?.nr) && j.ko.push(['ikkescene', m.nr]));
        // Den som var midt i noe da vi tok over, får ta det med seg.
        const flytter = m.t > 0 && this.naa - j.overtatt < 6,
            // Kampene i historien må alle få ta når de er klare for dem, også når en hel klasse er på samme sted.
            historie = HISTORIER.has(m.id);
        if (
            !naer(j, flytter ? 150 : SCENENAER) ||
            (!flytter &&
                (m.t > 1 ||
                    this.naa - j.scene < (historie ? 4 : MELLOM) ||
                    (!historie &&
                        f.hendelser.some((h) => !h.m.over && h.m.t < MELLOM && naer(h.m, 150))) ||
                    (MONSTERKORT.get(m.id) &&
                        f.liste.filter((k) => k.t !== 'dod' && naer(k, 120)).length >
                            (historie ? 2 * TRANGT : TRANGT))))
        )
            return void j.ko.push(['ikkescene', m.nr]);
        j.scene = this.naa;
        f.hendelser.push({
            m: { ...m, d: [...m.d] },
            med: new Set([j.id]),
            gjort: new Set(),
            nytt: true,
            til: this.naa + 330,
        });
    }
    private valgte(j: Inne, nr: number, v: string) {
        const f = this.felt.get(j.rom),
            h = f?.hendelser.find((q) => q.m.nr === nr);
        // Å løfte en stokk kan flere gjøre, flere ganger. Alt annet skjer bare én gang.
        if (!f || !h || typeof v !== 'string' || v.length > 12 || !h.med.has(j.id)) return;
        if (Math.hypot(j.x - h.m.x, j.z - h.m.z) > 130 || h.gjort.size > 12) return;
        if (h.gjort.has(v) && v !== 'loft') return;
        h.gjort.add(v);
        valgManus(h.m, v, this.somMed(j), this.bane(f, j.rom));
        h.nytt = true;
        for (const id of h.med) if (id !== j.id) this.inne.get(id)?.ko.push(['valg', nr, v]);
    }
    private somMed(o: Inne): Med {
        return {
            id: o.id,
            x: o.x,
            z: o.z,
            r: o.r,
            fart: o.fart,
            borte: !!(o.flagg & (FLAGG.nede | FLAGG.skjult)) || trygtHer(o.x, o.z),
            lys: !!(o.flagg & FLAGG.lys),
            oppe: !!(o.flagg & FLAGG.sveve),
        };
    }
    private bane(f: Felt, rom: string): Bane {
        return {
            liste: f.liste,
            folk: [...this.inne.values()]
                .filter((o) => o.styrt && o.rom === rom)
                .map((o) => this.somMed(o)),
            kolliderer: this.kolliderUte,
            ny: (k) => {
                k.id = this.nr++;
                f.liste.push(k);
            },
            fjern: (k) => {
                f.liste.splice(f.liste.indexOf(k), 1);
            },
        };
    }
    private stegHendelser(f: Felt, rom: string, her: Inne[], dt: number) {
        const b = this.bane(f, rom);
        for (const h of f.hendelser) {
            const { fase, over, n } = h.m;
            stegManus(h.m, dt, b);
            if (h.m.fase !== fase || h.m.over !== over || h.m.n !== n) h.nytt = true;
            // Vi sier fra når noe endrer seg, og ellers to ganger i sekundet. Det koster ingenting å sende ut.
            if (!h.nytt && (h.m.over || this.runde % 4)) continue;
            const p = stedet(h.m, f.liste),
                u: Ut = ['scene', kortManus(h.m)],
                // Er kista alt åpnet, er det for sent å bli med.
                apen = !h.m.over && !h.gjort.size;
            for (const o of her)
                if (
                    h.med.has(o.id) ||
                    (apen &&
                        Math.min(
                            Math.hypot(o.x - p.x, o.z - p.z),
                            Math.hypot(o.x - h.m.x, o.z - h.m.z)
                        ) < SCENENAER)
                ) {
                    h.med.add(o.id);
                    o.ko.push(u);
                }
            h.nytt = false;
        }
        if (this.runde % 8) return;
        f.hendelser = f.hendelser.filter((h) => {
            const igjen =
                h.til > this.naa && her.some((o) => Math.hypot(o.x - h.m.x, o.z - h.m.z) < 260);
            if (!igjen && !h.m.over) slippManus(h.m, f.liste);
            return igjen;
        });
        // Monstrene fra det som er over, får gå når ingen er i nærheten.
        const nr = new Set(f.hendelser.filter((h) => !h.m.over).map((h) => h.m.nr));
        f.liste = f.liste.filter(
            (k) =>
                !k.rolle ||
                nr.has(k.rolle[0]) ||
                her.some((o) => Math.hypot(o.x - k.x, o.z - k.z) < 100)
        );
    }
    /* ---------- monstrene ---------- */
    private med = new Map<number, Set<number>>();
    /** Maskinen til eleven gir fra seg monstrene sine. De som alt er her, tas ikke imot. */
    private overta(j: Inne, l: Kryp[], hendelse?: Manus) {
        if (!j.styrt || !Array.isArray(l) || l.length > 60) return;
        if (hendelse) this.nyScene(j, hendelse);
        const f = this.feltet(j.rom),
            har = new Set(f.liste.map((k) => k.bo));
        // I hula er det den som kom først, som vet hvem som er slått.
        if (
            f.hule &&
            (f.tom > 0 ||
                [...this.inne.values()].some((o) => o.rom === j.rom && o.inngang < j.inngang))
        )
            return;
        if (f.hule) f.tom = 1;
        for (const q of l) {
            if (
                !q ||
                (q.bo && har.has(q.bo)) ||
                !nummer(q.x) ||
                !nummer(q.z) ||
                // Hula er lang. Kjempa bor over 300 meter fra inngangen, og skal med.
                Math.hypot(q.x - j.x, q.z - j.z) > (f.hule ? 800 : 260)
            )
                continue;
            const k = nyttKryp(q.dyr, q.x, q.z, klem(q.styrke, 0.5, 9), this.nr++);
            k.hx = q.hx;
            k.hz = q.hz;
            // En leder tåler mer enn de andre.
            if (VERV.includes(q.verv!)) k.verv = q.verv;
            k.stor = q.stor;
            k.maks = klem(+q.maks || 1, 1, Math.max(k.maks, livFor(k)));
            k.liv = klem(q.liv, 1, k.maks);
            k.t = q.t === 'dod' ? 'ro' : q.t;
            k.tid = klem(q.tid, 0, 5);
            k.r = q.r;
            k.sover = q.sover === true;
            if (nummer(q.vaken)) k.vaken = klem(q.vaken!, 0.2, 1);
            if (q.taaler === 'is' || q.taaler === 'ild') k.taaler = q.taaler;
            if (f.hule && (k.verv === 'brud' || k.verv === 'bruse')) {
                k.maks = f.hule.sted?.sjef?.liv ?? k.maks;
                k.liv = klem(q.liv, 1, k.maks);
            }
            if (f.hule && (q.konge === true || q.tvist === true) && k.dyr === 'kjempe') {
                // Livet deres følger ikke styrken.
                if (q.konge) k.konge = true;
                else k.tvist = true;
                k.maks = f.hule.sted?.sjef?.liv ?? k.maks;
                k.liv = klem(q.liv, 1, k.maks);
                k.hjelp = klem(+q.hjelp! || 0, 0, 2);
            }
            k.land = q.land;
            k.bo = q.bo;
            k.sint = klem(+q.sint || 0, 0, 30);
            // De som er med i en hendelse, vet fortsatt hvem de er.
            if (Array.isArray(q.rolle) && q.rolle.every(nummer)) k.rolle = [q.rolle[0], q.rolle[1]];
            f.liste.push(k);
            if (q.bo && !f.hule) f.vakt.overta(q.bo);
        }
        if (!f.hule) f.vakt.ro(this.naa, j.x, j.z);
    }
    /** Eleven er alene igjen og får monstrene rundt seg tilbake. */
    private slipp(j: Inne, stille = false) {
        j.styrt = false;
        const f = this.felt.get(j.rom);
        if (!f) return void (stille || j.ko.push(['styrer', 0, j.bytter, []]));
        const andre = [...this.inne.values()].filter((o) => o !== j && o.rom === j.rom && o.styrt),
            // En hendelse blir hos dem som fortsatt er der. Er det ingen, tar du den med deg, og alle i den.
            med = f.hendelser.filter((h) => {
                const p = stedet(h.m, f.liste);
                return (
                    h.med.has(j.id) &&
                    !andre.some(
                        (o) =>
                            h.med.has(o.id) &&
                            Math.hypot(p.x - o.x, p.z - o.z) <
                                Math.max(95, Math.hypot(p.x - j.x, p.z - j.z))
                    )
                );
            }),
            iGang = (k: Kryp, l: Hendelse[]) =>
                !!k.rolle && l.some((h) => !h.m.over && h.m.nr === k.rolle![0]),
            mine = f.liste.filter(
                (k) =>
                    k.t !== 'dod' &&
                    (iGang(k, med) ||
                        (!iGang(k, f.hendelser) &&
                            (f.hule
                                ? !andre.length
                                : Math.hypot(k.x - j.x, k.z - j.z) < 130 &&
                                  !andre.some((o) => Math.hypot(k.x - o.x, k.z - o.z) < 95))))
            );
        f.hendelser = f.hendelser.filter((h) => !med.includes(h));
        for (const h of f.hendelser) h.med.delete(j.id);
        f.liste = f.liste.filter((k) => !mine.includes(k));
        // Falt dere samtidig, går dere ut og inn i det samme øyeblikket. Da skal hula være som dere forlot den.
        if (stille && f.hule && !andre.length) {
            f.liste.push(...mine);
            f.forlatt = this.naa;
            return;
        }
        for (const k of mine) this.med.delete(k.id);
        if (!stille) j.ko.push(['styrer', 0, j.bytter, mine, med.map((h) => kortManus(h.m))]);
        if (!andre.length) this.felt.delete(j.rom);
    }
    private erMed(k: Kryp, j: Inne) {
        (this.med.get(k.id) ?? this.med.set(k.id, new Set()).get(k.id)!).add(j.id);
    }
    private hendt(f: Felt, rom: string, l: Treff[]) {
        for (const h of l) {
            if (h.slag === 'treff') {
                // Under null er det noen i en hendelse. Over en million er det et annet monster.
                if (h.mal < 0) {
                    const q = f.hendelser.find((v) => v.m.nr === -h.mal);
                    if (q) treffManus(q.m, h.skade, h.fra);
                    continue;
                }
                if (!this.inne.has(h.mal)) {
                    const nye: Treff[] = [];
                    if (slossKryp(f.liste, h.mal, h.skade, h.fra, nye)) this.hendt(f, rom, nye);
                    continue;
                }
                this.inne.get(h.mal)?.ko.push(['au', h.fra.id, h.skade, h.fra.x, h.fra.z, h.kast]);
                continue;
            }
            const stor = h.fra.dyr === 'kjempe' || h.fra.dyr === 'troll';
            if (h.slag === 'dod' && erHulesjef(h.fra))
                // Ingen skal gå tomhendt fra ei kjempe fordi vennen fikk inn det siste slaget.
                for (const o of this.inne.values())
                    if (o.rom === rom && Math.hypot(o.x - h.fra.x, o.z - h.fra.z) < 40)
                        this.erMed(h.fra, o);
            for (const o of this.inne.values())
                if (o.styrt && o.rom === rom && Math.hypot(o.x - h.fra.x, o.z - h.fra.z) < 90)
                    o.ko.push(['h', h.slag, h.fra.id, this.med.get(h.fra.id)?.has(o.id) ? 1 : 0]);
            if (h.slag !== 'dod') continue;
            lederFalt(f.liste, h.fra);
            const med = [...(this.med.get(h.fra.id) ?? [])];
            this.med.delete(h.fra.id);
            if (stor && med.length > 1)
                this.sammen(
                    h.fra.dyr as Bragd,
                    0,
                    med.flatMap((id) => this.inne.get(id) ?? []).filter((o) => o.rom === rom)
                );
            if (f.hule) continue;
            const g = GARDER.find((q) => gardrute(q) === h.fra.bo);
            if (g) {
                const jegere = this.jegere.get(h.fra.bo!) ?? new Map<number, number>();
                for (const id of med) jegere.set(id, this.naa);
                this.jegere.set(h.fra.bo!, jegere);
                if (!f.liste.some((k) => k.bo === h.fra.bo && k.t !== 'dod')) {
                    f.jaget.set(h.fra.bo!, this.naa);
                    this.gardenFri(g);
                }
            }
            const i = h.fra.bo?.startsWith('L') ? +h.fra.bo.slice(1) : 0;
            if (!i) {
                jaktVed(this.w, naermesteSted(h.fra.x, h.fra.z), jaktverdi(h.fra));
                continue;
            }
            const igjen = f.liste.filter((k) => k.bo === h.fra.bo && k.t !== 'dod').length;
            this.w.leir[i] = igjen / leirstorrelse(i);
            if (!igjen && this.w.stengt[i]) this.apnet(i);
        }
    }
    /** Gårdene er ulike fra elev til elev. Er en av dere ikke ferdig med den, er tussene der, og de andre kan
     * hjelpe til. Er alle ferdige, er det fred. */
    private fyllGardene(f: Felt, her: Inne[]) {
        for (const g of GARDER) {
            const bo = gardrute(g),
                naer = her.filter((o) => Math.hypot(o.x - g.x, o.z - g.z) < 75);
            if (
                !naer.some((o) => trenger(o, g)) ||
                f.liste.some((k) => k.bo === bo && k.t !== 'dod') ||
                // De som nettopp gjorde det, skal få se gården reise seg først.
                this.naa - (f.jaget.get(bo) ?? -99) < GARDFRED ||
                [...this.teiger.values()].some(
                    (t) => Math.hypot(t.x - g.x, t.z - g.z) < GARDSRAD + 20
                )
            )
                continue;
            this.jegere.delete(bo);
            for (const k of lagGard(g, naer.length)) {
                k.id = this.nr++;
                f.liste.push(k);
            }
            f.vakt.overta(bo);
        }
    }
    /** Den siste på gården er jaget. Alle som var med, får vite det, også den som falt på veien. */
    private gardenFri(g: Gard) {
        const bo = gardrute(g),
            med = this.jegere.get(bo);
        this.jegere.delete(bo);
        this.sammen(
            'gard',
            GARDER.indexOf(g),
            [...this.inne.values()].filter(
                (o) =>
                    this.naa - (med?.get(o.id) ?? -999) < HUSKER ||
                    (!o.rom && Math.hypot(o.x - g.x, o.z - g.z) < 60)
            ),
            (o) => trenger(o, g)
        );
    }
    /** Hvem som har slått noen på hver av gårdene, og når. */
    private jegere = new Map<string, Map<number, number>>();
    private sammen(hva: Bragd, nr: number, l: Inne[], trengte: (o: Inne) => boolean = () => false) {
        const navn = l.map((o) => o.l.s.navn).slice(0, 8),
            t = l.filter(trengte).map((o) => o.l.s.navn);
        for (const o of l) o.ko.push(['sammen', hva, nr, navn, t]);
    }
    private stegFelt(rom: string, f: Felt, dt: number) {
        const her = [...this.inne.values()].filter((o) => o.styrt && o.rom === rom);
        if (!her.length) return;
        if (!f.hule && this.naa > f.klar) {
            if (this.runde % 4 === 0) this.fyllGardene(f, her);
            f.vakt.steg(
                this.naa,
                her,
                f.liste,
                (x, z) => {
                    // Gårdene passer vi på selv. De er fulle bare når noen trenger det.
                    if (gardI(Math.floor(x / REIR + 1e-6), Math.floor(z / REIR + 1e-6), REIR))
                        return 0;
                    const i = naermesteSted(x, z);
                    return i ? klem(0.25 + this.w.m[i] / 4.6, 0.35, 2.4) : 0.7;
                },
                (k) => {
                    k.id = this.nr++;
                    f.liste.push(k);
                },
                (l) => (f.liste = f.liste.filter((k) => !l.includes(k))),
                // Den er full så lenge noen av dere ikke har tatt den i dag.
                (q) =>
                    her.every(
                        (o) => Math.hypot(q.x - o.x, q.z - o.z) > 130 || tattIDag(o.l.s.gjort, q)
                    ),
                // Den første dagen er fredelig, og ingen blir forstyrret midt i en historie.
                (o, b) =>
                    passerBakhold(o.l.s, b) &&
                    friskNok(o.l.s) &&
                    !(o.flagg & (FLAGG.nede | FLAGG.skjult)) &&
                    !f.hendelser.some((q) => !q.m.over && HISTORIER.has(q.m.id) && q.med.has(o.id))
            );
            for (const o of her)
                for (const s of STED)
                    if (
                        s.i &&
                        this.w.stengt[s.i] &&
                        Math.hypot(leirplass(s.i).x - o.x, leirplass(s.i).z - o.z) < 95 &&
                        !f.liste.some((k) => k.bo === `L${s.i}`)
                    )
                        for (const k of lagLeir(s.i, this.w.leir[s.i])) {
                            k.id = this.nr++;
                            f.liste.push(k);
                        }
        }
        for (const k of f.liste)
            if (sjefen(k))
                tilpassSjef(
                    k,
                    her.filter((o) => Math.hypot(o.x - k.x, o.z - k.z) < 60).length,
                    f.hule?.sted?.sjef?.liv
                );
        if (!f.hule) this.stegHendelser(f, rom, her, dt);
        const mal: Mal[] = her.map((o) => ({
                id: o.id,
                x: o.x,
                z: o.z,
                r: 0.35,
                fart: o.fart,
                ute: !!(o.flagg & FLAGG.rull),
                skjult:
                    !!(o.flagg & (FLAGG.nede | FLAGG.skjult)) ||
                    (!rom && trygtHer(o.x, o.z)) ||
                    (f.stoffer.rute(o.x, o.z)?.royk ?? 0) > 0.4,
            })),
            hendt: Treff[] = [],
            h = f.hule,
            rygg = !!h?.sted?.plan?.rygg,
            bru = h?.sted?.plan?.bru ? f.bru : undefined,
            o = {
                stoffer: f.stoffer,
                mal,
                r: this.r,
                kolliderer: h
                    ? (p: { x: number; z: number }, d: number) => kolliderI(h, p, d)
                    : this.kolliderUte,
                seer: h
                    ? (a: number, b: number, c: number, d: number) => seerI(h, a, b, c, d)
                    : undefined,
                sperret: h ? undefined : sperretUte,
                veien: h
                    ? (a: number, b: number, c: number, d: number, r: number) =>
                          veienI(h, a, b, c, d, r)
                    : veienUte,
                utfor: rygg ? utfor : undefined,
                bru: bru && h ? lagBrua(h, (id) => this.aapneBru(f, rom, id)) : undefined,
                lengst: h ? 70 : 42,
                // Den som sitter ved et bål eller er hjemme, er trygg for de små, akkurat som alene.
                lys: h
                    ? undefined
                    : her
                          .filter((o) => o.flagg & FLAGG.lys)
                          .map((o) => ({ x: o.x, z: o.z, r: LYSRING })),
            };
        for (const h of f.hendelser) mal.push(...manusmaal(h.m));
        mal.push(...krigsmaal(f.liste));
        for (const q of f.kast) if (q.tid <= this.naa) q.gjor();
        f.kast = f.kast.filter((q) => q.tid > this.naa);
        f.stoffer.steg(dt);
        f.stoffer.hendelser.length = 0;
        const vaakne = f.liste.filter((k) =>
            her.some((q) => Math.hypot(q.x - k.x, q.z - k.z) < 80)
        );
        if (h && her.some((q) => q.flagg & FLAGG.nede)) f.falt = this.naa;
        // Falt dere alle sammen, er de like såret når dere kommer tilbake. Bare kjempa rekker å hvile seg litt.
        const saaret =
            h && this.naa - f.falt < 45
                ? vaakne
                      .filter((k) => k.t === 'hjem' && k.liv < k.maks)
                      .map((k) => [k, k.liv] as const)
                : [];
        if (rygg) {
            // Trollungen nyser. Alle på ryggen blir kastet samme vei.
            const { nr, side } = rykket(Date.now() / 1000);
            if (f.rykk !== undefined && f.rykk !== nr) rist(vaakne, -side);
            f.rykk = nr;
        }
        taktikk(vaakne, dt);
        for (let n = 0; n < 2; n++) for (const k of vaakne) stegKryp(k, dt / 2, o, hendt);
        for (const [k, liv] of saaret)
            if (k.t === 'ro') k.liv = Math.round(erHulesjef(k) ? liv + (k.maks - liv) / 4 : liv);
        for (const q of hendt) if (q.slag === 'horn') alarm(f.liste, q.fra);
        for (const q of hendt) if (q.slag === 'tromme') tromme(f.liste, q.fra);
        spre(vaakne);
        this.hendt(f, rom, hendt);
        if (h && bru) {
            const paa = her.filter((o) => !(o.flagg & FLAGG.nede)).length;
            for (const k of stegBolger(h, bru, f.liste, dt, paa, (id) =>
                this.aapneBru(f, rom, id)
            )) {
                k.id = this.nr++;
                f.liste.push(k);
            }
        } else if (h?.sted?.plan) {
            ungeneRommer(f.liste);
            for (const k of [...kongenRoper(f.liste), ...tvistenRoper(f.liste)]) {
                k.id = this.nr++;
                f.liste.push(k);
            }
        }
        f.liste = f.liste.filter((k) => k.t !== 'dod' || k.tid < 0.4);
    }
    /** Noe røk på brua, eller en bølge er slått. Alle der får vite det. */
    private aapneBru(f: Felt, rom: string, id: number) {
        const p = f.hule?.porter.find((q) => q.id === id);
        if (!p || p.aapen) return;
        p.aapen = true;
        for (const o of this.inne.values()) if (o.styrt && o.rom === rom) o.ko.push(['port', id]);
    }
    private ruter = new Map<string, Ting[]>();
    private kolliderUte = (p: { x: number; z: number }, d: number) => {
        const i = Math.floor(p.x / RUTE),
            j = Math.floor(p.z / RUTE),
            n = `${i},${j}`;
        let l = this.ruter.get(n);
        if (!l) {
            if (this.ruter.size > 160) this.ruter.clear();
            this.ruter.set(
                n,
                (l = lagRute(i, j).filter(
                    // Inne i de store leirene er trærne hogd.
                    (t) =>
                        BREDDE[t.slag] &&
                        !storleirNaer(t.x, t.z, PALISADE + 6) &&
                        !erRyddet(t.x, t.z)
                ))
            );
        }
        utAvMurene(p, d);
        for (const t of l) {
            const m = BREDDE[t.slag] * t.s + d,
                dx = p.x - t.x,
                dz = p.z - t.z,
                q = Math.hypot(dx, dz);
            if (q < m && q > 1e-4) {
                p.x = t.x + (dx / q) * m;
                p.z = t.z + (dz / q) * m;
            }
        }
    };
    /* ---------- ett steg ---------- */
    steg(dt = TAKT) {
        this.naa += dt;
        this.runde++;
        const alle = [...this.inne.values()];
        for (const j of alle)
            if (j.fart > 0.2) {
                // Gjett videre til neste pakke kommer.
                const p = {
                    x: j.x + Math.sin(j.r) * j.fart * dt,
                    z: j.z + Math.cos(j.r) * j.fart * dt,
                };
                j.x = p.x;
                j.z = p.z;
            }
        // Oftest i starten, for da er maskinen opptatt med å bygge landet og leser beskjedene sent.
        for (const j of alle)
            if (this.naa > j.ur) {
                j.ur = this.naa + (j.urNr++ < 8 ? 2.5 : 90);
                j.ko.push(['ur', this.klokke()]);
            }
        if (this.runde % 4 === 0) {
            this.hvemErNaer(alle);
            this.handel.steg();
            this.tellFolgene(alle);
        }
        for (const [rom, f] of this.felt) this.stegFelt(rom, f, dt);
        this.sidenVerden += dt;
        this.sidenLagring += dt;
        if (this.sidenVerden > 600) {
            this.sidenVerden = 0;
            this.gaaFram(600 / 86400);
            this.hall.rydd();
            this.verdenEndret = true;
        }
        if (this.verdenEndret && this.runde % 8 === 0) {
            this.verdenEndret = false;
            for (const j of alle) j.ko.push(['verden', this.w]);
        }
        for (const h of this.hauger.values()) if (h.til < this.naa) this.fjernHaug(h.id);
        for (const b of this.baal.values()) if (b.til < this.naa) this.baal.delete(b.id);
        for (const [id, p] of this.nyss)
            if (this.naa - p.naar > VENTER) {
                this.nyss.delete(id);
                // Ingen kom tilbake. Er det bare én igjen, er følget over.
                if (p.folge && this.folget(p.folge).length === 1) this.sendFolge(p.folge);
            }
        for (const j of alle) this.sendVerdenRundt(j, alle);
        if (this.sidenLagring > 30 && this.skitne.size) this.lagre();
    }
    private hvemErNaer(alle: Inne[]) {
        for (const j of alle) {
            let d = 1e9;
            for (const o of alle)
                if (o !== j && o.rom === j.rom) d = Math.min(d, Math.hypot(o.x - j.x, o.z - j.z));
            const naer = j.rom ? d < 1e8 : d < NAER[j.naer ? 1 : 0],
                // Inne i byen er det ingen monstre, så der er det ingen vits i å bytte.
                styrt = j.rom
                    ? naer
                    : d < STYRT[j.styrt ? 1 : 0] &&
                      Math.hypot(j.x, j.z) > BYRADIUS + 12 &&
                      !vedOya(j.x, j.z);
            if (naer !== j.naer) {
                j.naer = naer;
                j.ko.push(['naer', naer ? 1 : 0]);
            }
            if (styrt && !j.styrt) {
                const f = this.feltet(j.rom);
                j.styrt = true;
                j.overtatt = this.naa;
                j.ko.push(['styrer', 1, j.bytter]);
                for (const q of f.hule?.porter ?? []) if (q.aapen) j.ko.push(['port', q.id, 1]);
                f.klar = this.naa + 1.2;
                // Den første i hula sender lista. Kommer det ingen, lager tjeneren monstrene selv.
                if (f.hule && !f.tom) f.tom = -this.naa;
            } else if (!styrt && j.styrt) this.slipp(j);
        }
        // Alle gikk ut, og ingen kom tilbake med det samme.
        for (const [rom, f] of this.felt)
            if (
                f.forlatt >= 0 &&
                this.naa - f.forlatt > 4 &&
                !alle.some((o) => o.styrt && o.rom === rom)
            )
                this.felt.delete(rom);
        for (const f of this.felt.values())
            if (f.hule && f.tom < 0 && !f.liste.length && this.naa + f.tom > 3) {
                f.tom = 1;
                for (const k of beboere(f.hule)) {
                    k.id = this.nr++;
                    f.liste.push(k);
                }
            }
    }
    private sendVerdenRundt(j: Inne, alle: Inne[]) {
        if (this.runde % 2 === 0) {
            const l: Folkdata[] = [];
            for (const o of alle) {
                if (o === j) continue;
                const venn = !!j.folge && j.folge === o.folge;
                const ser = o.rom === j.rom && (venn || Math.hypot(o.x - j.x, o.z - j.z) < 170);
                const maske = !venn && this.maske(o);
                if (ser && j.ser.get(o.id) !== maske) {
                    j.ser.set(o.id, maske);
                    // I Tåkelandet har alle maske, og bare de du går sammen med, ser hvem du er.
                    const paa = maske ? 0 : (o.l.s.paa ?? 0),
                        rang = maske ? 0 : rangen(o.l.s);
                    j.ko.push([
                        'hvem',
                        o.id,
                        maske ? '' : o.l.s.navn,
                        o.l.s.utseende,
                        o.l.s.utstyr,
                        ...(rang ? ([paa, rang] as const) : paa ? ([paa] as const) : ([] as const)),
                    ]);
                } else if (!ser && j.ser.delete(o.id)) j.ko.push(['borte', o.id]);
                if (ser) {
                    const d: Folkdata = [
                        o.id,
                        Math.round(o.x * 10),
                        Math.round(o.z * 10),
                        Math.round(o.r * 50),
                        Math.round(o.fart * 10),
                        o.flagg,
                    ];
                    if (o.y !== undefined) d.push(Math.round(o.y * 10));
                    l.push(d);
                }
            }
            if (l.length) j.ko.push(['folk', l]);
        }
        if (this.runde % 8 === 0 && !j.rom) {
            for (const t of this.teiger.values()) {
                const naer = t.eier !== j.id && Math.hypot(t.x - j.x, t.z - j.z) < 620;
                if (naer && !j.serTeig.has(t.eier)) {
                    j.serTeig.add(t.eier);
                    j.ko.push(['teig', { ...t, apen: this.faar(t, j.id) } as Eiet]);
                } else if (!naer) j.serTeig.delete(t.eier);
            }
            for (const h of this.hauger.values())
                if (!j.serHaug.has(h.id) && Math.hypot(h.x - j.x, h.z - j.z) < 170) {
                    j.serHaug.add(h.id);
                    j.ko.push(['haug', h.id, h.x, h.z, h.innhold]);
                }
            for (const o of alle) {
                if (o === j || o.rom || !o.tid) continue;
                const d = Math.hypot(o.x - j.x, o.z - j.z);
                if (d > NAER[1]) j.tidFra.delete(o.id);
                else if (d < SCENENAER && !j.tidFra.has(o.id)) {
                    j.tidFra.add(o.id);
                    const klokke = (o.tid.klokke + ((this.naa - o.tid.naar) * 24) / DOGN) % 24;
                    j.ko.push(['tid', o.id, klokke, 0]);
                }
            }
            for (const b of this.baal.values())
                if (!j.serBaal.has(b.id) && Math.hypot(b.x - j.x, b.z - j.z) < 150) {
                    j.serBaal.add(b.id);
                    j.ko.push(['tent', b.x, b.z, b.s, Math.round(b.til - this.naa)]);
                }
        }
        const f = j.styrt && this.felt.get(j.rom);
        if (f) {
            const l = f.liste.filter((k) => Math.hypot(k.x - j.x, k.z - j.z) < 100).map(pakkKryp);
            j.ko.push(['k', l]);
        }
        this.tom(j);
    }
}
const gress = (x: number, z: number) => {
    if (Math.hypot(x, z) < BYRADIUS + 3 || veiVed(x, z).d < 3.4) return false;
    const e = elvVed(x, z);
    return e.d > e.bred + 2 && gulv(x, z) < 180;
};
/** Så mye kamp-XP noen kan ha fått på `sek` sekunder: mange, og sterkere enn en selv. */
const kamptak = (s: Spiller, sek: number) => (niva(s, 'slaas') + 25) * KAMPXP * (15 + sek * 0.8);
/** Med belte er det plass til flere krukker og mer mat i hver bunke. */
const storste = (t: Tingen) =>
    TING[t].slag === 'krukke' || TING[t].slag === 'mat' ? STORSTABEL : TING[t].stabel;
const gyldigSekk = (s: Sekk) =>
    s.length <= 40 &&
    s.every((p) => !p || (TING[p.t] && nummer(p.n) && p.n > 0 && p.n <= storste(p.t)));
const gyldig = (s: Spiller) =>
    nummer(s.penger) &&
    Array.isArray(s.sekk) &&
    s.sekk.length >= LOMMER &&
    s.sekk.length <= MAKSSEKK &&
    gyldigSekk(s.sekk) &&
    Array.isArray(s.bank) &&
    gyldigSekk(s.bank) &&
    gyldigLaas(s.bytte) &&
    typeof s.xp === 'object' &&
    typeof s.gjort === 'object' &&
    typeof s.kart === 'string' &&
    s.kart.length < 3000 &&
    nummer(s.x) &&
    nummer(s.z);
