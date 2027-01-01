// Forbindelsen til tjeneren, sett fra maskinen til eleven. Sender så lite som mulig, for det er det som koster.

import { aapnePorter } from '../regler/krims';
import { byttNokkel, slettFelles } from '../lagring';
import { lyd } from '../lyd';
import { landsdel } from '../regler/kart';
import { klem, vinkel } from '../regler/tall';
import type { Kryp, Treff } from '../regler/kryp';
import { ROP } from '../regler/navn';
import { paaOya, type Spiller, maksLiv } from '../regler/spiller';
import type { Teig } from '../regler/teig';
import { legg, tomSekk, type Sekk } from '../regler/ting';
import type { Verden } from '../regler/verden';
import { Prat } from '../prat';
import type { Spill } from '../spill';
import { Andre } from './andre';
import { Byttet } from './byttet';
import { Hallen } from './hallen';
import { kan } from '../regler/evner';
import { DOGN } from '../scene/himmel';
import { verdenstid } from '../scene/kjemper';
import {
    FLAGG,
    FOLGE_MAKS,
    VENDT,
    lesVend,
    medVend,
    type Inn,
    type Innedata,
    type Ut,
} from './pakker';

export type AndresTeig = Teig & { eier?: number; eiernavn?: string; apen?: boolean };
export type Start = { id: number; s: Spiller; w: Verden; teig: Teig | null };
const LAGREHVERT = 100,
    /** Koden tjeneren lukker med når du åpner spillet et annet sted. */
    ANNETVINDU = 4002;

export class Nett {
    readonly id: number;
    readonly andre: Andre;
    readonly bytte: Byttet;
    readonly hall: Hallen;
    readonly prat: Prat;
    readonly teiger = new Map<number, AndresTeig>();
    /** Grendene som er helt fulle, også de som er langt unna. */
    fulle: string[] = [];
    readonly hauger = new Map<number, { id: number; x: number; z: number; innhold?: Sekk }>();
    folge: [number, string][] = [];
    /** Liv og sted for dem du går med, fra tjeneren. */
    flokk = new Map<number, { utseende: number; sted: string; liv: number }>();
    /** De du har spurt og venter på svar fra. */
    venter = new Map<number, { navn: string; til: number }>();
    private sagtHelse = -1;
    /** Hvor mange som er inne, deg selv medregnet. */
    antall = 1;
    /** De andre som er inne. Hentes bare når eleven vil se dem. */
    inne: Innedata[] = [];
    /** Noen har spurt om å slå følge. */
    spor: { id: number; navn: string; til: number } | null = null;
    naer = false;
    /** Tjeneren styrer monstrene, fordi vi er flere her. */
    styrt = false;
    oppe = true;
    private s: Spill;
    private ws: WebSocket;
    private ko: Inn[] = [];
    private sist = 0;
    private sistP: {
        x: number;
        z: number;
        r: number;
        fart: number;
        flagg: number;
        y?: number;
        tid: number;
    } = { x: 0, z: 0, r: 0, fart: 0, flagg: 0, tid: -99 };
    private sidenLagring = 0;
    private haster = false;
    private url: string;
    private forsok = 0;
    /** Når du sist fikk kontakt. Brytes den fort igjen, venter vi lenger for hver gang. */
    private paaSiden = performance.now();
    private takt = 0.4;
    /** Hvor mange ganger du har gått inn eller ut av en hule. Tjeneren teller det samme. */
    private bytter = 0;
    private slutt = false;
    /** Teiger du har betalt for å bruke, og hvor lenge det varer. */
    private betalt = new Map<number, number>();

    constructor(s: Spill, ws: WebSocket, url: string, start: Start) {
        this.s = s;
        this.ws = ws;
        this.url = url;
        this.id = start.id;
        this.andre = new Andre(s);
        this.bytte = new Byttet(s, this);
        this.hall = new Hallen(s, this);
        this.prat = new Prat(s, this);
        this.hekt(ws);
    }
    /** Tjeneren vet ikke hvor vi er: vi er nettopp koblet på, gikk inn i en hule, eller noen kom nær. Da sier
     * vi fra, også når vi står helt stille. */
    private nyP = true;
    private hekt(ws: WebSocket) {
        ws.onmessage = (e) => {
            for (const u of JSON.parse(e.data as string) as Ut[]) this.ut(u);
        };
        ws.onclose = (e) => this.borte(e.code);
    }
    /** Det tjeneren rakk å si mens landet ble bygd. */
    begynn(ko: Ut[]) {
        for (const u of ko) this.ut(u);
    }
    /** Du begynte alene, og fikk kontakt først nå. Da får tjeneren vite hvor du er, og hvor langt du er kommet. */
    seint() {
        this.si(['navn', this.s.sp.navn]);
        if (this.s.hule) this.gikkInn(this.s.hule.h.fro);
        this.lagre();
        this.s.tavle.si('Nå er du sammen med de andre.', 'god');
    }
    private borte(kode: number) {
        if (this.slutt || !this.oppe) return;
        this.prat.lukk();
        const styrt = this.styrt;
        this.oppe = false;
        this.naer = this.styrt = false;
        this.antall = 1;
        this.inne = [];
        this.andre.tom();
        this.bytte.brutt();
        this.s.fiender.sluttSpeil();
        // Tjeneren viste oss bare dem som var nær.
        if (styrt) this.s.fyllHula(100);
        this.s.villmark.leder.mistet();
        if (kode === ANNETVINDU) {
            // Prøvde vi igjen, ville de to vinduene kastet hverandre ut i det uendelige.
            this.slutt = true;
            this.s.lagre = null;
            return this.s.tavle.si(
                'Du åpnet spillet i et annet vindu. Det du gjør her nå, blir ikke lagret.',
                'varsel'
            );
        }
        // Du bytter gjerne app flere ganger på rad. Da skal du ikke vente lenger for hver gang.
        if (performance.now() - this.paaSiden > 8_000) this.forsok = 0;
        this.s.tavle.si('Du mistet de andre. Prøver igjen.', 'varsel');
        this.igjen();
    }
    private igjen() {
        if (this.slutt) return;
        // Ligger fanen bak en annen, venter vi til eleven kommer tilbake.
        if (document.hidden)
            return document.addEventListener('visibilitychange', () => this.igjen(), {
                once: true,
            });
        const prov = () => {
            clearTimeout(klokke);
            removeEventListener('online', prov);
            if (this.slutt || this.oppe) return;
            const ws = new WebSocket(this.url);
            ws.onmessage = (e) => {
                const l = JSON.parse(e.data as string) as Ut[];
                if (l[0][0] === 'hei') this.tilbake(ws);
                // Er det fullt, prøver vi igjen senere. Hviler verden, er det slutt for i dag.
                if (l[0][0] !== 'nei') for (const u of l) this.ut(u);
            };
            ws.onclose = () => this.igjen();
        };
        const klokke = setTimeout(
            prov,
            Math.min(60, 2 ** this.forsok++) * 1000 * (0.7 + Math.random() * 0.6)
        );
        // Kommer nettet tilbake, er det ingen grunn til å vente.
        addEventListener('online', prov);
    }
    private tilbake(ws: WebSocket) {
        this.ws = ws;
        this.oppe = true;
        this.paaSiden = performance.now();
        this.hekt(ws);
        this.nyP = true;
        this.bytter = 0;
        if (this.s.hule) this.gikkInn(this.s.hule.h.fro);
        this.sidenLagring = LAGREHVERT;
        this.s.tavle.si('Du er sammen med de andre igjen.', 'god');
    }
    /** Legger en beskjed i neste pakke. */
    si(p: Inn, haster = false) {
        if (!this.oppe) return;
        if (p[0] === 'p') this.ko = this.ko.filter((q) => q[0] !== 'p');
        this.ko.push(p);
        if (haster) this.haster = true;
    }
    /** Spør om et nytt navn. Boka er åpen, og landet er kanskje ikke bygd ennå, så dette venter ikke på et bilde. */
    nyttNavn(navn: string) {
        this.si(['navn', navn]);
        this.send();
    }
    gikkInn(fro: number) {
        this.byttRom();
        this.si(['hule', fro], true);
    }
    gikkUt() {
        this.byttRom();
        this.si(['ut'], true);
    }
    private byttRom() {
        this.bytter++;
        this.nyP = true;
        this.styrt = false;
        this.s.fiender.sluttSpeil();
    }
    /** Ber tjeneren slette figuren. Siden lastes på nytt når svaret kommer. */
    forfra() {
        this.ko = [];
        this.sletter = true;
        this.si(['forfra'], true);
    }
    private sletter = false;
    lagre() {
        // En gammel lagring på vei ut skal ikke vekke figuren til live igjen.
        if (this.sletter) return;
        this.si(['lagre', { ...this.s.sp, teig: null }], true);
        this.sidenLagring = 0;
        this.send();
    }
    private send() {
        if (!this.ko.length || this.ws.readyState !== WebSocket.OPEN) return;
        this.ws.send(JSON.stringify(this.ko));
        this.ko = [];
        this.haster = false;
        this.sist = this.s.naa;
    }
    /** Eleven er på båtturen. De andre skal ikke se hen sveve over havet, så hen er borte til turen er over. */
    private paaHavet = false;
    omBord() {
        const j = this.s.jeg;
        this.paaHavet = true;
        this.sistP = { ...this.sistP, x: j.x, z: j.z, fart: 0, y: -60, tid: this.s.naa };
        this.si(['p', +j.x.toFixed(1), +j.z.toFixed(1), +j.vilR.toFixed(2), 0, 0, -60], true);
    }
    iLand() {
        this.paaHavet = false;
        this.nyP = true;
    }
    steg(dt: number) {
        const s = this.s,
            j = s.jeg,
            na = s.naa,
            { ri } = s.funn.dyr;
        this.andre.steg(dt);
        this.bytte.steg();
        this.prat.steg(dt);
        this.gjorPlass(dt);
        if (this.spor && this.spor.til < na) {
            this.spor = null;
            s.tavle.endret();
        }
        for (const [id, v] of this.venter)
            if (v.til < na) {
                this.venter.delete(id);
                s.tavle.endret();
            }
        if (this.folge.length) this.sierHelse();
        if (!this.oppe) return;
        const fart = s.farten,
            r = fart > 0.3 ? s.fartsretning : j.vilR,
            // Hvor kroppen er vendt når du går sidelengs eller rygger.
            vend = fart > 0.3 && s.kropp.modus !== 'klatre' ? vinkel(r, j.vilR) : 0,
            flagg =
                (j.rull > 0 ? FLAGG.rull : 0) |
                (s.nede > 0 ? FLAGG.nede : 0) |
                (s.usaarbar > 0.6 ? FLAGG.skjult : 0) |
                s.funn.medRitt(0) |
                (kan(s.sp, 'blomsterspor') || ri.evne('lyser') ? FLAGG.blomster : 0) |
                (!s.hule && s.fiender.trygt(j.x, j.z) ? FLAGG.lys : 0) |
                { gaa: 0, luft: 0, klatre: FLAGG.klatre, sveve: FLAGG.sveve, svom: FLAGG.svom }[
                    s.kropp.modus
                ],
            // Et vanlig hopp er kort. Det holder å si fra når du er et annet sted enn på bakken.
            y = s.hule || Math.abs(j.y - s.gulv(j.x, j.z)) < 0.4 ? undefined : +j.y.toFixed(1),
            p = this.sistP,
            siden = na - p.tid,
            gjettY = (p.y ?? j.y) + (p.flagg & FLAGG.sveve ? -1.75 * Math.min(siden, 3) : 0),
            gjettX = p.x + Math.sin(p.r) * p.fart * Math.min(siden, 3),
            gjettZ = p.z + Math.cos(p.r) * p.fart * Math.min(siden, 3),
            feil =
                Math.hypot(gjettX - j.x, gjettZ - j.z) +
                (p.y === undefined ? (y === undefined ? 0 : 0.8) : Math.abs(gjettY - j.y) * 0.8);
        // Alene holder det å si fra av og til. Sammen med andre sier vi fra når de ellers ville gjettet feil.
        const maa =
            this.nyP ||
            (this.paaHavet
                ? false
                : this.naer
                  ? siden > this.takt * 0.95 &&
                    (feil > 0.7 ||
                        flagg !== (p.flagg & ~VENDT) ||
                        Math.abs(fart - p.fart) > 1.5 ||
                        Math.abs(vinkel(lesVend(p.flagg), vend)) > 0.4 ||
                        // Snur du deg på stedet, holder det at de ser det litt etter.
                        (fart < 0.3 &&
                            Math.abs(vinkel(p.r, r)) > (siden > 2 ? 0.2 : siden > 0.8 ? 0.5 : 9)) ||
                        (fart > 0.5 && siden > 2.5))
                  : siden > 5 && Math.hypot(p.x - j.x, p.z - j.z) > 6);
        if (maa) {
            this.nyP = false;
            const alt = medVend(flagg, Math.abs(vend) > 0.15 ? vend : 0);
            this.sistP = { x: j.x, z: j.z, r, fart, flagg: alt, y, tid: na };
            const p: Inn = [
                'p',
                +j.x.toFixed(1),
                +j.z.toFixed(1),
                +r.toFixed(2),
                +fart.toFixed(1),
                alt,
            ];
            if (y !== undefined) p.push(y);
            this.si(p, true);
        }
        this.delTida(dt);
        glidUr(dt);
        this.sidenLagring += dt;
        if (this.sidenLagring > LAGREHVERT) return this.lagre();
        const vent = this.haster ? (this.naer ? this.takt * 0.85 : 0.12) : this.naer ? 0.8 : 4;
        if (na - this.sist > vent) this.send();
    }
    /** De i følget ser hvor mye liv du har. Rundes til hver tiende prosent, så det blir lite prat. */
    private sierHelse() {
        const s = this.s,
            andel = s.nede > 0 ? 0 : s.sp.liv / maksLiv(s.sp),
            p = klem(Math.ceil(andel * 10) * 10, 0, 100);
        if (p === this.sagtHelse) return;
        this.sagtHelse = p;
        this.si(['helse', p]);
    }
    /* ---------- klokka på himmelen ---------- */
    /** Klokka de andre har fått vite om, og den vi er på vei mot. */
    private delt = -1;
    private motTid: number | null = null;
    private sidenTid = 0;
    /** Går dere sammen, skal det være natt hos dere på likt. Da retter den med høyest nummer klokka si, og
     * himmelen glir dit på noen sekunder. Sover en av dere, blir det morgen for alle. */
    private delTida(dt: number) {
        const h = this.s.himmel,
            gaar = (dt * 24) / DOGN;
        this.sidenTid += dt;
        // På øya følger klokka din egen historie.
        if (paaOya(this.s.sp)) return void ((this.motTid = null), (this.delt = -1));
        if (this.s.dagen.skumrer) this.motTid = null;
        if (this.motTid !== null) {
            this.motTid = (this.motTid + gaar) % 24;
            const d = skjevt(this.motTid, h.klokke);
            h.klokke = (h.klokke + klem(d, -1.1 * dt, 1.1 * dt) + 24) % 24;
            if (Math.abs(d) > 0.05) return;
            this.motTid = null;
            this.delt = h.klokke;
            return this.si(['tid', +h.klokke.toFixed(2), 0]);
        }
        // Den første dagen går sola saktere hos deg. Det skal ingen andre merke.
        if (!this.naer || this.s.hule || h.fart < 1) return void (this.delt = -1);
        if (this.delt >= 0) this.delt = (this.delt + gaar) % 24;
        const hopp = this.delt >= 0 && Math.abs(skjevt(h.klokke, this.delt)) > 0.8;
        if ((this.delt >= 0 && !hopp) || this.sidenTid < 3) return;
        this.sidenTid = 0;
        this.delt = h.klokke;
        this.si(['tid', +h.klokke.toFixed(2), hopp ? 1 : 0], true);
    }
    /** Skal himmelen din følge klokka til denne eleven? I en hel klasse har alle hver sin første dag, og den
     * skal ingen fremmede få spole. De du går sammen med eller sitter ved bålet med, følger du. */
    private tarTid(id: number, klokke: number, hopp: boolean) {
        const { s } = this,
            g = s.sp.gjort,
            a = this.andre.liste.get(id),
            d = a ? Math.hypot(a.x - s.jeg.x, a.z - s.jeg.z) : 1e9,
            sammen = this.iFolge(id) || d < 16;
        if (s.hule || s.lysene.viser || s.dagen.skumrer) return false;
        // Den første natta di får du ha, selv om vennen din alt har sovet. Men er det kveld der dere sitter
        // sammen, er det kveld for deg også.
        if (!g.sovet)
            return sammen && (hopp ? !!g.storforbi || klokke > 16 || klokke < 4 : id < this.id);
        return hopp ? sammen : id < this.id;
    }
    /** Står to elever inni hverandre, glir de fra hverandre. Den som går, kommer alltid forbi. */
    private gjorPlass(dt: number) {
        const s = this.s,
            j = s.jeg,
            a = s.farten < 0.3 && !s.nede && this.andre.naermest(0.85);
        if (!a) return;
        const dx = j.x - a.f.x,
            dz = j.z - a.f.z,
            l = Math.hypot(dx, dz),
            // Nøyaktig samme sted: tallene bestemmer hvem som går hvilken vei.
            v = this.id > a.id ? 0 : Math.PI;
        j.x += (l > 0.05 ? dx / l : Math.sin(v + 1)) * dt;
        j.z += (l > 0.05 ? dz / l : Math.cos(v + 1)) * dt;
        s.kolliderer(j, 0.35);
    }
    /* ---------- det tjeneren sier ---------- */
    private ut(u: Ut) {
        const s = this.s;
        switch (u[0]) {
            case 'hei':
                // Tilbake etter et brudd. Rakk ikke tjeneren å skrive deg ned, har den gitt deg et nytt navn.
                if (u[2] && u[2].navn !== s.sp.navn) this.si(['navn', s.sp.navn]);
                return s.samfunn.nyVerden(u[3]);
            case 'forfra':
                slettFelles();
                return location.reload();
            case 'takt':
                this.takt = u[1];
                return;
            case 'verden':
                return s.samfunn.nyVerden(u[1]);
            case 'hvem':
                return this.andre.hvem(u[1], u[2], u[3], u[4], u[5], u[6]);
            case 'folk':
                return this.andre.folk(u[1]);
            case 'borte':
                return this.andre.borte(u[1]);
            case 'naer':
                this.naer = !!u[1];
                this.nyP = true;
                return;
            case 'styrer':
                // Svaret kan gjelde stedet du nettopp gikk fra.
                if (u[2] !== this.bytter) return;
                // Tussene på øya er dine egne.
                if (u[1] && paaOya(s.sp)) return;
                if (u[1]) {
                    this.styrt = true;
                    // Tjeneren tar imot høyst 60, så de nærmeste går først.
                    const nar = (k: { x: number; z: number }) =>
                            Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z),
                        l = s.fiender.liste
                            .filter((k) => k.t !== 'dod')
                            .sort((a, b) => nar(a) - nar(b))
                            .slice(0, 60)
                            .map(kort),
                        m = s.hule ? undefined : s.villmark.leder.deles();
                    // Også den som er på vei opp akkurat nå.
                    for (const id of s.brutroll.her
                        ? s.brutroll.aapnede
                        : s.hule
                          ? aapnePorter(s.sp, s.hule.h.fro)
                          : [])
                        this.si(['port', id, 1]);
                    this.si(m ? ['kryp', l, m] : ['kryp', l], true);
                    s.fiender.begynnSpeil();
                } else {
                    this.styrt = false;
                    s.fiender.sluttSpeil(u[3] ?? []);
                    s.villmark.leder.slippes(u[4] ?? []);
                }
                return;
            case 'tid':
                if (this.tarTid(u[1], u[2], !!u[3])) this.motTid = u[2];
                return;
            case 'stor':
                return s.villmark.storNatt(u[2]);
            case 'ur':
                return stillUr(u[1]);
            case 'scene':
                return this.styrt ? s.villmark.leder.fikk(u[1]) : undefined;
            case 'ikkescene':
                return s.villmark.leder.avvist(u[1]);
            case 'valg':
                return s.villmark.leder.valgt(u[1], u[2]);
            case 'tent':
                return s.villmark.tent(u[1], u[2], u[3], u[4]);
            case 'k':
                return this.styrt ? s.fiender.speile(u[1]) : undefined;
            case 'h':
                return s.fiender.fraTjener(u[1] as Exclude<Treff['slag'], 'treff'>, u[2], !!u[3]);
            case 'sammen':
                return s.samspill.sammen(u[1], u[2], u[3], u[4]);
            case 'port':
                return (
                    s.haug.her
                        ? s.haug
                        : s.bryllup.her
                          ? s.bryllup
                          : s.brutroll.her
                            ? s.brutroll
                            : s.krims
                ).aapne(u[1], true, !!u[2]);
            case 'opp':
                return s.samspill.reist(u[1]);
            case 'tre':
                return s.samspill.treFalt(u[1], u[2], u[3], u[4]);
            case 'au': {
                const [, fra, skade, x, z, kast] = u;
                const k = fra > 0 ? s.fiender.liste.find((q) => q.id === fra) : undefined;
                if (fra > 0) {
                    // Rakk du å komme deg unna på din skjerm, gjelder det.
                    if (k && Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z) > s.fiender.rekke(k) + 1.4)
                        return;
                }
                return s.skadet(skade, x, z, kast, fra < 0, k);
            }
            case 's':
                return this.andre.slo(u[1], u[2], u[3]);
            case 'kast':
                return this.andre.kastet(u[1], u[2], u[3], u[4], u[5], u[6]);
            case 'f':
                return this.andre.trylte(u[1], u[2], u[3], u[4], u[5], u[6]);
            case 'rop':
                return this.andre.ropte(u[1], ROP[u[2]]);
            case 'chat':
                this.prat.paa = true;
                return s.tavle.endret();
            case 'sa':
                return this.prat.fikk(u[1], u[2]);
            case 'sagt':
                return this.prat.sagt(u[1], u[2]);
            case 'ikkesagt':
                return this.prat.ikkesagt(u[1]);
            case 'teig': {
                const t = u[1] as AndresTeig;
                if (t.eier === this.id) s.samfunn.minTeig(t);
                else this.teiger.set(t.eier!, t);
                return s.samfunn.nyteiger();
            }
            case 'fulle':
                this.fulle = u[1];
                return s.samfunn.nyteiger();
            case 'teigborte':
                this.teiger.delete(u[1]);
                return s.samfunn.nyteiger();
            case 'kasse':
                return s.faPenger(u[1], s.jeg.x, s.jeg.y + 1.4, s.jeg.z);
            case 'nei':
                lyd('nei');
                return s.tavle.si(u[1], 'varsel');
            case 'spor':
                this.spor = { id: u[1], navn: u[2], til: s.naa + 25 };
                lyd('lur', 0.4);
                if (!this.andre.liste.has(u[1])) this.hentFolk();
                return s.tavle.endret();
            case 'folge':
                if (u[1].length > this.folge.length && u[1].length) {
                    s.tavle.nyttSted(
                        'Dere slår følge',
                        'Gå ned i hula sammen, så møter dere de samme monstrene'
                    );
                    lyd('niva');
                }
                this.folge = u[1];
                for (const [id] of u[1]) this.venter.delete(id);
                // Nye i følget skal få vite hvordan det står til med deg.
                this.sagtHelse = -1;
                return s.tavle.endret();
            case 'flokk':
                this.flokk = new Map(
                    u[1].map(([id, utseende, sted, liv]) => [id, { utseende, sted, liv }])
                );
                return s.tavle.endret();
            case 'neitakk':
                this.venter.delete(u[1]);
                return s.tavle.si(`${u[2]} vil ikke slå følge akkurat nå.`);
            case 'antall':
                this.antall = u[1];
                // På øya begynner gjerne en hel klasse på likt. Da blir det for mange navn på rad.
                if (u[2] && !paaOya(s.sp)) s.tavle.si(`${u[2]} kom inn.`, 'nyhet');
                return s.tavle.endret();
            case 'inne':
                this.inne = u[1];
                return s.tavle.endret();
            case 'haug':
                this.hauger.set(u[1], { id: u[1], x: u[2], z: u[3], innhold: u[4] });
                return;
            case 'haugborte':
                this.hauger.delete(u[1]);
                return;
            case 'gi':
                return s.faaSekk(u[1]);
            case 'kode':
                return s.tavle.sett({ kode: u[1] });
            case 'navn':
                s.sp.navn = u[1];
                return s.tavle.endret();
            case 'nokkel':
                this.slutt = true;
                s.lagre = null;
                byttNokkel(u[1]);
                return location.reload();
            case 'beholdt':
                s.sp.sekk = tilTolv(u[1]);
                s.mistetIngenting();
                return;
            case 'hall':
            case 'hallsolgt':
            case 'hallkasse':
                return this.hall.ut(u);
            case 'byttspor':
            case 'handel':
            case 'handelslutt':
            case 'byttet':
            case 'byttnei':
                return this.bytte.ut(u);
            case 'hviler':
                this.slutt = true;
                this.oppe = false;
                this.bytte.brutt();
                this.andre.tom();
                s.fiender.sluttSpeil();
                return s.tavle.si(
                    'Den felles verdenen hviler til i morgen. Det du gjorde til nå, er lagret.',
                    'nyhet'
                );
        }
    }
    /* ---------- sammen ---------- */
    hentFolk() {
        this.si(['inne'], true);
    }
    harSpurt(id: number) {
        return this.s.naa - (this.spurt.get(id) ?? -99) < 12;
    }
    /** Utseendet til den som spør, når hen er for langt unna til å ses. */
    spurteUtseende(id: number) {
        return this.inne.find(([i]) => i === id)?.[2];
    }
    iFolge(id: number) {
        return this.folge.some(([i]) => i === id);
    }
    navn(id: number) {
        return this.andre.liste.get(id)?.navn ?? '';
    }
    /** Si ja til den som spurte, eller spør den som står nærmest. */
    folgeKnapp() {
        if (this.spor) {
            this.si(['ja', this.spor.id], true);
            this.spor = null;
            return this.s.tavle.endret();
        }
        const a = this.andre.naermest(9);
        if (!a || !a.navn || this.iFolge(a.id))
            return this.s.tavle.si('Gå bort til en annen elev først.', 'varsel');
        this.sporOm(a.id, a.navn);
    }
    private spurt = new Map<number, number>();
    sporOm(id: number, navn: string) {
        if (this.harSpurt(id)) return;
        this.spurt.set(id, this.s.naa);
        this.venter.set(id, { navn, til: this.s.naa + 25 });
        this.s.tavle.endret();
        this.si(['spor', id], true);
        lyd('klikk');
        this.s.tavle.si(`Du spurte ${navn} om å slå følge.`);
    }
    neiTakk() {
        if (!this.spor) return;
        this.si(['neitakk', this.spor.id], true);
        this.spor = null;
        lyd('klikk');
        this.s.tavle.endret();
    }
    /** De du kan spørre på én gang. Er dere flere enn det er plass til i et følge, må du velge selv. */
    kanSporre() {
        const l = this.inne.filter(([id]) => !this.iFolge(id));
        return l.length + Math.max(1, this.folge.length) > FOLGE_MAKS
            ? []
            : l.filter(([id]) => !this.harSpurt(id));
    }
    sporAlle() {
        const l = this.kanSporre();
        if (!l.length) return;
        for (const [id, navn] of l) {
            this.spurt.set(id, this.s.naa);
            this.venter.set(id, { navn, til: this.s.naa + 25 });
            this.si(['spor', id], true);
        }
        lyd('klikk');
        this.s.tavle.si('Du spurte alle om å slå følge.');
    }
    /** Står du ved en annen elev og ikke noe annet, kan du slå følge. */
    tilbud() {
        if (this.spor)
            return { tekst: `Slå følge med ${this.spor.navn}`, gjor: () => this.folgeKnapp() };
        const { bytte } = this;
        if (bytte.spor)
            return { tekst: `Bytt ting med ${bytte.spor.navn}`, gjor: () => bytte.svarJa() };
        if (bytte.oppe) return null;
        // Midt i en kamp er det ikke tid for det.
        const { s } = this,
            // På øya står dere tett, og da er det læreren og tingene E gjelder. Spør noen deg, får du svare.
            travelt =
                paaOya(s.sp) ||
                !!s.tavle.s.sjef ||
                s.fiender.fare > 0.2 ||
                s.lysene.viser ||
                s.kamera.flyr ||
                s.gardene.feirer,
            a = this.oppe && !travelt && this.andre.naermest(2.6);
        if (!a || !a.navn) return null;
        // Går dere alt sammen, er det neste dere kan gjøre, å bytte.
        if (this.iFolge(a.id))
            return bytte.harSpurt(a.id)
                ? null
                : { tekst: `Bytt ting med ${a.navn}`, gjor: () => bytte.be(a.id, a.navn) };
        if (this.harSpurt(a.id)) return null;
        return { tekst: `Slå følge med ${a.navn}`, gjor: () => this.sporOm(a.id, a.navn) };
    }
    forlat() {
        this.si(['forlat'], true);
        this.folge = [];
        this.flokk.clear();
        this.s.tavle.endret();
    }
    rop(n: number) {
        this.si(['rop', n], true);
        this.andre.minBoble(ROP[n]);
        lyd('klikk');
    }
    iTaaka() {
        return this.oppe && !this.s.hule && landsdel(this.s.jeg.x, this.s.jeg.z) === 'taake';
    }
    /** Får du bruke benken her? Koster det noe, betaler du for fem minutter. */
    faarBruke(t: AndresTeig): 'ja' | 'nei' | number {
        if (t.eier === undefined || t.eier === this.id || t.hvem === 'alle') return 'ja';
        if (t.hvem !== 'betaling') return t.apen || this.iFolge(t.eier) ? 'ja' : 'nei';
        return (this.betalt.get(t.eier) ?? -1) > this.s.naa ? 'ja' : t.pris;
    }
    bruk(t: AndresTeig) {
        if (
            t.eier === undefined ||
            t.eier === this.id ||
            (this.betalt.get(t.eier) ?? -1) > this.s.naa
        )
            return true;
        const pris = t.hvem === 'betaling' ? t.pris : 0;
        if (this.s.sp.penger < pris) {
            lyd('nei');
            this.s.tavle.si(`Det koster ${pris} kobber.`, 'varsel');
            return false;
        }
        this.s.sp.penger -= pris;
        if (pris) lyd('mynt');
        this.betalt.set(t.eier, this.s.naa + 300);
        this.si(['bruk', t.eier]);
        return true;
    }
    /** Navnet på stedet en i følget er ved, til kartet. */
    get prikker() {
        return this.folge.flatMap(([id, navn]) => {
            const a = this.andre.liste.get(id);
            return a ? [{ x: a.f.x, z: a.f.z, navn }] : [];
        });
    }
    dispose() {
        this.slutt = true;
        if (this.oppe) this.lagre();
        this.andre.dispose();
        this.ws.close();
    }
}
/** Timer fra `b` til `a` den korteste veien rundt klokka. */
const skjevt = (a: number, b: number) => ((a - b + 36) % 24) - 12;
/** Klokka på maskinen kan gå feil. De store skal være på samme sted hos alle, så de følger tjeneren.
 * En beskjed kan bli liggende og vente mens landet bygges, og da ser tjeneren ut til å ligge etter. Derfor
 * gjelder den av de siste beskjedene som kom fortest fram. */
const ur = { prover: [] as number[], mal: 0 };
const stillUr = (ms: number) => {
    ur.prover.push((ms - Date.now()) / 1000);
    if (ur.prover.length > 8) ur.prover.shift();
    ur.mal = Math.max(...ur.prover);
    if (ur.prover.length === 1 || Math.abs(ur.mal - verdenstid.skyv) > 40) verdenstid.skyv = ur.mal;
};
/** Små feil rettes litt etter litt, så ingen av de store hopper. */
const glidUr = (dt: number) => {
    if (ur.prover.length) verdenstid.skyv += klem(ur.mal - verdenstid.skyv, -0.8 * dt, 1.5 * dt);
};
const tilTolv = (l: Sekk) => {
    const s = tomSekk();
    for (const p of l) if (p) legg(s, p.t, p.n);
    return s;
};
const kort = (k: Kryp): Kryp => ({
    ...k,
    x: +k.x.toFixed(1),
    z: +k.z.toFixed(1),
    hx: +k.hx.toFixed(1),
    hz: +k.hz.toFixed(1),
    r: +k.r.toFixed(2),
    tid: +k.tid.toFixed(2),
    vx: 0,
    vz: 0,
    lart: [],
});

/** Kobler til tjeneren. Gir null hvis det ikke går, så spillet kan starte uten. */
export type Kontakt = { ws: WebSocket; start: Start; ko: Ut[] };
export const kobleTil = (url: string): Promise<Kontakt | string> =>
    new Promise((ok) => {
        const ws = new WebSocket(url),
            ko: Ut[] = [],
            t = setTimeout(() => {
                ok('Fant ikke de andre akkurat nå.');
                ws.close();
            }, 6000);
        ws.onmessage = (e) => {
            clearTimeout(t);
            const l = JSON.parse(e.data as string) as Ut[],
                [u] = l;
            // Klokka må stilles med en gang. Landet bruker noen sekunder på å bli bygd.
            for (const q of l) if (q[0] === 'ur') stillUr(q[1]);
            ko.push(...l.filter((q) => q[0] !== 'hei' && q[0] !== 'ur'));
            if (u[0] === 'hei')
                ok({
                    ws,
                    ko,
                    start: { id: u[1], s: { ...u[2]!, teig: u[4] }, w: u[3], teig: u[4] },
                });
            else if (u[0] === 'nei') ok(u[1]);
            else ok('Den felles verdenen hviler til i morgen.');
        };
        ws.onerror = () => {
            clearTimeout(t);
            ok('Fant ikke de andre akkurat nå.');
        };
    });
