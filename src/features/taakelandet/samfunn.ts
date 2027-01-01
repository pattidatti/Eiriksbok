// Verden rundt eleven: stedene som blir tatt og åpnet, folk på veiene, teigen og kartet.

import { kan } from './regler/evner';
import { hviletid, kosen } from './regler/kos';
import { naboene, type Nabo } from './regler/naboer';
import { sjekkFramme, type Kartflagg } from './finnfram';
import { Kartet } from './kartet';
import { lyd } from './lyd';
import { ankomst } from './regler/baseplan';
import { PLASSEN, naermesteBase, tilBasen } from './regler/baser';
import { STED, bakke, gulv, landsdel, leirplass, vannflate } from './regler/kart';
import { TEIGNAVN_A, TEIGNAVN_B } from './regler/navn';
import { jaktverdi, type Kryp } from './regler/kryp';
import { REIR, lagLeir, leirlonn, leirstorrelse } from './regler/reir';
import { KLOSS, RUTE, formene, plass, x0, z0 } from './regler/klosser';
import { AAPNINGER } from './regler/huler';
import { nykommer } from './regler/rolig';
import { LYSENE, maksLiv, gjor, naaMaal } from './regler/spiller';
import { BYGG, TEIGSIDE, besokTeig, harHjem, nyTeig, type Hvem, type Teig } from './regler/teig';
import { FLYTTEPRIS, flyttBort, flyttTeig } from './regler/flytting';
import { GRENDER, forsteGrend, hvorforIkkeTa, ledigeI } from './regler/tomter';
import { skjotepris } from './regler/prover';
import { nedtraakketAas } from './regler/aasfolk';
import { nedtraakketElv } from './regler/elvfolk';
import { nedtraakketHus } from './regler/husfolk';
import { nedtraakketBok } from './regler/trollfolk';
import { nedtraakket as iSkogen } from './regler/skogfolk';
import { klem } from './regler/tall';
import { raadTilSekk, type Tingen } from './regler/ting';
import {
    jaktVed,
    naermesteSted,
    prisPaa,
    solgtTil,
    startVerden,
    stegVerden,
    taTilbake,
    DRIVER,
    type Verden,
} from './regler/verden';
import { erFri, gardI } from './regler/gardene';
import type { Sone, Vegg } from './scene/by';
import { DOGN } from './scene/himmel';
import { Klossbygg } from './scene/klosser';
import { Borgfolk } from './scene/borgfolk';
import { Reisende } from './scene/reisende';
import { Steder } from './scene/steder';
import { MODEN, Teiger, skiltet } from './scene/teiger';
import type { AndresTeig } from './nett/nett';
import type { Bruk, Spill } from './spill';

/** Så mange dager går det i verden på ett døgn på himmelen, når du spiller alene. */
const TEMPO = 2,
    FOLK = 34;
type Leir = { i: number; av: number };

/** Der vogna stopper: det første stedet foran målet der bakken er slak og du ser helt fram. */
const stoppested = (
    m: { x: number; z: number },
    r: number,
    langt = [34, 27, 21, 16, 12]
): [number, number, number] => {
    const h0 = bakke(m.x, m.z);
    for (const d of langt)
        for (const v of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) {
            const x = m.x + Math.sin(r + v) * d,
                z = m.z + Math.cos(r + v) * d,
                h = bakke(x, z),
                slak = [0, 1.6, 3.1, 4.7].every(
                    (a) => Math.abs(bakke(x + Math.sin(a) * 2.5, z + Math.cos(a) * 2.5) - h) < 1.1
                ),
                ser = [0.2, 0.4, 0.6, 0.8].every(
                    (u) => bakke(x + (m.x - x) * u, z + (m.z - z) * u) < h + 1.6 + (h0 + 1 - h) * u
                );
            if (slak && ser && vannflate(x, z) < h) return [x, z, Math.atan2(m.x - x, m.z - z)];
        }
    const d = langt.at(-1)!;
    return [m.x + Math.sin(r) * d, m.z + Math.cos(r) * d, r + Math.PI];
};
const nedtraakket = (x: number, z: number) =>
    iSkogen(x, z) ||
    nedtraakketAas(x, z) ||
    nedtraakketElv(x, z) ||
    nedtraakketHus(x, z) ||
    nedtraakketBok(x, z);

/** Så nær må du være for å se de ledige tomtene i en grend. */
const SERGREND = 420;

export class Samfunn {
    readonly w: Verden;
    readonly steder: Steder;
    readonly teiger: Teiger;
    readonly klosser: Klossbygg;
    private readonly borgfolk: Borgfolk;
    readonly reisende: Reisende;
    readonly kart: Kartet;
    leir: Leir | null = null;
    /** Et punkt eleven har satt på kartet, som kompasset peker på. */
    merke: Kartflagg | null = null;
    private s: Spill;
    private vent = 0;
    private samlet = 0;
    /** Tomtene du kan velge mellom nå, når du har et skjøte. */
    ledigeTomter: { x: number; z: number }[] = [];
    /** Den ledige tomta du står på. */
    private tomtaHer: { x: number; z: number } | null = null;
    /** Den du ser på i vinduet. */
    sett: { x: number; z: number } | null = null;
    /** Teigen til en annen, som du står og ser på. */
    nabo: AndresTeig | null = null;

    constructor(s: Spill, w: Verden) {
        this.s = s;
        this.w = w;
        this.steder = new Steder(s.ute);
        this.teiger = new Teiger(s.ute);
        this.klosser = new Klossbygg(s.ute);
        this.borgfolk = new Borgfolk(s.ute, (f, tekst) =>
            s.tall.vis(tekst, f.x, f.y + 2.35, f.z, 'tale', 1, 2 + tekst.length * 0.05, f)
        );
        this.reisende = new Reisende(s.ute);
        s.natur.utenGress = (x, z) =>
            this.paaGulv(x, z) || tilBasen(x, z) < PLASSEN || nedtraakket(x, z);
        // Og ingen busker midt på teigen, der huset skal stå.
        s.natur.utenBusk = (x, z) => {
            for (const { t } of this.gulvene.values())
                if (Math.hypot(x - t.x, z - t.z) < 8.5) return true;
            return this.paaGulv(x, z) || nedtraakket(x, z);
        };
        s.natur.jordene.teiger = () => this.alleTeiger;
        this.kart = new Kartet(s.sp.kart);
    }
    get alleTeiger(): Teig[] {
        const andre: Teig[] = this.s.nett
            ? [...naboene(), ...this.s.nett.teiger.values()]
            : naboene();
        return this.s.sp.teig ? [this.s.sp.teig, ...andre] : andre;
    }
    get soner(): Sone[] {
        // Kista di er bare din.
        const mine = this.teiger.soner.filter(
            (q) => q.slag !== 'kiste' || q.teig === this.s.sp.teig
        );
        return [...this.steder.plan.soner, ...mine];
    }
    get vegger(): Vegg[] {
        return [...this.steder.plan.vegger, ...this.teiger.vegger];
    }
    get lykter() {
        return [...this.steder.plan.lykter, ...this.teiger.lykter];
    }
    get baal() {
        return [...this.steder.plan.baal, ...this.teiger.baal];
    }
    /** Hvor mange reir det er her. Følger hvor mange monstre stedet har. */
    trykkVed = (x: number, z: number) => {
        // På en gård du har hjulpet, kommer de ikke tilbake.
        const g = gardI(Math.floor(x / REIR + 1e-6), Math.floor(z / REIR + 1e-6), REIR);
        if (g && erFri(this.s.sp.gjort, g)) return 0;
        const i = naermesteSted(x, z);
        return i ? klem(0.25 + this.w.m[i] / 4.6, 0.35, 2.4) : 0.7;
    };
    private utsikt = 0;
    /** Se etter med en gang om noe er nytt på stedet. */
    straks() {
        this.vent = 0;
        const j = this.s.jeg;
        if (this.steder.oppdater(j.x, j.z, this.w)) {
            this.s.hoyder.sett('sted', this.steder.former);
            this.s.nyeVegger();
        }
    }
    /* ---------- tida ---------- */
    steg(dt: number) {
        const s = this.s;
        // Sammen med andre er det tjeneren som lar dagene gå.
        if (!s.nett) this.samlet += (dt / DOGN) * TEMPO;
        if (s.hule) return this.gaaFram();
        const j = s.jeg;
        s.himmel.iHus =
            this.teiger.naere.some(
                (t) => Math.max(Math.abs(t.x - j.x), Math.abs(t.z - j.z)) < 18
            ) && (s.hoyder.stotte(j.x, j.z, j.y + 24) ?? -99) > j.y + 2.3;
        this.steder.liv.steg(dt, j, s.himmel.klokke);
        this.borgfolk.steg(dt, j, s.himmel.klokke);
        this.reisende.steg(dt, this.w, j, s.himmel.klokke > 21 || s.himmel.klokke < 5);
        this.leirvakt();
        this.klosser.steg(dt);
        s.bygging.steg(dt);
        if ((this.vent -= dt) > 0) return;
        this.vent = 0.5;
        sjekkFramme(s);
        this.sekkraad();
        this.gaaFram();
        const nytt = this.kart.avslor(j.x, j.z, j.y);
        if (nytt) {
            gjor(s.sp, 'ruter', nytt);
            s.sp.kart = this.kart.tekst();
            // Å klatre høyt lønner seg: herfra ser du nye deler av landet.
            this.utsikt += nytt;
            if (s.kropp.modus === 'gaa') {
                if (this.utsikt >= 60 && j.y > 45) {
                    lyd('fro');
                    s.tavle.si('For en utsikt! Kartet ditt ble større.', 'god');
                }
                this.utsikt = 0;
            }
        }
        let endret = this.steder.oppdater(j.x, j.z, this.w);
        if (endret) s.hoyder.sett('sted', this.steder.former);
        if (this.visTeiger()) endret = true;
        if (endret) s.nyeVegger();
        this.sjekkSkjote();
        this.ryddTomta();
    }
    /** Lar verden gå videre. */
    gaaFram(minst = 0.004) {
        if (this.samlet < minst) return;
        const w = this.w,
            dt = this.samlet;
        this.samlet = 0;
        stegVerden(w, dt, FOLK);
        if (this.s.sp.teig) besokTeig(this.s.sp.teig, w, dt);
    }
    /** Eleven har vært borte. Verden har gått videre, men ikke lenger enn tre dager. */
    varBorte(dager: number) {
        for (let d = Math.min(3, dager); d > 0; d -= 1 / 12) {
            const n = Math.min(d, 1 / 12);
            stegVerden(this.w, n, FOLK);
            if (this.s.sp.teig) besokTeig(this.s.sp.teig, this.w, n);
        }
    }
    /** Sekker får vente mens det skjer noe stort. */
    private opptatt() {
        const { s } = this,
            g = s.sp.gjort;
        return (
            s.kamera.flyr ||
            nykommer(s.sp) ||
            // Haugkallen er slått, og de tre lysene er ikke vist ennå.
            (!!g['kjempe:dal'] && !g.lysvist) ||
            s.gardene.feirer ||
            !!s.dagen.storre ||
            s.fiender.truer(s.jeg.x, s.jeg.z)
        );
    }
    /** Første gang du har råd til en større sekk, får du vite det. */
    private sekkraad() {
        const { s } = this,
            q = raadTilSekk(s.sp.sekk, s.sp.penger);
        if (!q || (s.sp.gjort.sekkraad ?? 0) >= q.plasser || s.tavle.s.vindu || s.bygging.valgt)
            return;
        if (this.opptatt()) return;
        s.sp.gjort.sekkraad = q.plasser;
        s.tavle.si(
            `Du har råd til en sekk med ${q.plasser} plasser. Kjøp den på torget, i markedet.`,
            'nyhet'
        );
        lyd('mynt');
    }
    /** Verden slik tjeneren sier at den er. */
    nyVerden(w: Verden) {
        Object.assign(this.w, w);
        this.vent = 0;
        this.s.tavle.endret();
    }
    /* ---------- leirene ---------- */
    private leirvakt() {
        const s = this.s,
            w = this.w,
            j = s.jeg,
            L = this.leir;
        if (L) {
            const p = leirplass(L.i),
                d = Math.hypot(p.x - j.x, p.z - j.z),
                bo = `L${L.i}`,
                kryp = s.fiender.liste.filter((k) => k.bo === bo);
            if (!w.stengt[L.i] || d > 150) {
                if (!s.nett?.styrt) s.fiender.fjern(kryp);
                this.leir = null;
                this.krever = null;
                s.tavle.sett({ sjef: null });
                // Er vi flere, sier tjeneren fra når den siste er slått.
                if (!w.stengt[L.i] && this.felles && d < 70) this.vant(L.i);
                return;
            }
            if (this.krever && this.krever.til < s.naa) this.krev(L.i);
            if (!kryp.length && w.leir[L.i] > 0 && !this.krever && !s.nett?.styrt && s.nede <= 0)
                this.fyllLeir(L.i);
            const igjen = kryp.length
                ? kryp.filter((k) => k.t !== 'dod' && k.liv > 0).length
                : Math.round(w.leir[L.i] * L.av);
            s.tavle.sett({
                sjef:
                    d < 62
                        ? { navn: `Leiren ved ${STED[L.i].navn}`, liv: igjen, maks: L.av }
                        : null,
            });
            return;
        }
        const i = this.steder.i;
        if (
            i > 0 &&
            w.stengt[i] &&
            s.nede <= 0 &&
            Math.hypot(leirplass(i).x - j.x, leirplass(i).z - j.z) < 95
        ) {
            this.leir = { i, av: leirstorrelse(i) };
            if (!s.nett?.styrt && !s.fiender.liste.some((k) => k.bo === `L${i}`)) this.fyllLeir(i);
        }
    }
    private fyllLeir(i: number) {
        for (const k of lagLeir(i, this.w.leir[i])) this.s.fiender.legg(k);
    }
    /** Du slo den siste alene. Si fra til tjeneren til den svarer. */
    private krever: { til: number } | null = null;
    private krev(i: number) {
        this.krever = { til: this.s.naa + 4.2 };
        this.s.nett?.si(['leir', i, 0], true);
    }
    /** Spiller du sammen med andre akkurat nå? */
    private get felles() {
        return !!this.s.nett?.oppe;
    }
    private vant(i: number) {
        const s = this.s,
            p = leirplass(i),
            lonn = leirlonn(i);
        this.leir = null;
        if (!this.felles) taTilbake(this.w, i);
        gjor(s.sp, 'tattsted');
        gjor(s.sp, 'befridd');
        s.tavle.sett({ sjef: null });
        this.steder.lettRoyken(p);
        lyd('seier');
        s.kamera.stot(0.2);
        s.tavle.nyttSted(
            'Leiren er borte',
            `Veien til ${STED[i].navn} er trygg, takket være ${s.nett?.naer ? 'dere' : 'deg'}`
        );
        const y = gulv(p.x, p.z);
        for (let k = 0; k < 6; k++)
            s.effekter.sprut(
                p.x + Math.sin(k) * 6,
                y + 1 + k * 0.6,
                p.z + Math.cos(k) * 6,
                22,
                ['#ffcf4a', '#8fe0ff', '#ff8a3c', '#ffffff', '#9fdc7a'],
                { fart: 7, opp: 10, s: 0.24, liv: 1.9, glo: true }
            );
        s.faPenger(lonn, p.x, y + 2, p.z);
        s.slippTing('gullskaal', 1, p.x, y + 1.5, p.z);
        s.gaKamp(15);
        this.vent = 0;
        s.lagre?.();
    }
    drepte(k: Kryp) {
        const { nett, hule, fiender } = this.s,
            w = this.w,
            ved = hule ? 0 : naermesteSted(k.x, k.z);
        // Er vi flere her, holder tjeneren regnskapet.
        if (!hule && !nett?.styrt) {
            const n = jaktverdi(k) * (k.dyr === 'troll' ? 2.5 : 1);
            jaktVed(w, ved, n);
            nett?.si(['jakt', ved, +n.toFixed(1)]);
            const L = this.leir;
            if (L && k.bo === `L${L.i}`) {
                const igjen = fiender.liste.filter(
                    (q) => q !== k && q.bo === k.bo && q.t !== 'dod' && q.liv > 0
                ).length;
                w.leir[L.i] = igjen / L.av;
                if (igjen) nett?.si(['leir', L.i, igjen / L.av], true);
                else if (this.felles) this.krev(L.i);
                else this.vant(L.i);
            }
        }
    }
    /* ---------- prisene ---------- */
    pris(t: Tingen) {
        return prisPaa(this.w, t);
    }
    solgte(t: Tingen, n: number) {
        const g = DRIVER[t];
        if (!g) return;
        solgtTil(this.w, g, n);
        this.s.nett?.si(['solgt', g, n]);
    }
    /* ---------- pila ---------- */
    /** Ta bort flagget, så pila viser vei til det du holder på med. */
    folgEventyret() {
        this.merke = null;
        lyd('klikk');
        this.s.tavle.endret();
    }
    /* ---------- kartet ---------- */
    get usolgt() {
        return (this.s.sp.gjort.ruter ?? 0) - (this.s.sp.gjort.rutersolgt ?? 0);
    }
    get kartlonn() {
        return Math.floor(this.usolgt / 10);
    }
    selgKart() {
        const sp = this.s.sp,
            n = this.kartlonn;
        if (!n) return lyd('nei');
        sp.gjort.rutersolgt = (sp.gjort.rutersolgt ?? 0) + n * 10;
        sp.penger += n;
        lyd('mynt');
        this.s.tavle.endret();
    }
    /* ---------- skyss ---------- */
    skyss() {
        const j = this.s.jeg,
            fylt = this.s.sp.sekk.filter((p) => p).length;
        const steder = STED.filter(
            (q) =>
                (!q.i || this.s.sp.steder.includes(q.i)) && Math.hypot(q.x - j.x, q.z - j.z) > 120
        ).map((q) => ({ i: q.i, navn: q.navn, x: q.x, z: q.z }));
        // Når Haugkallen er slått, kjører kusken deg også nesten fram til de andre kjempene.
        const g = this.s.sp.gjort;
        for (const h of AAPNINGER)
            if (h.sjef && (g['kjempe:dal'] || g[`kjempe:${h.id}`]))
                steder.push({ i: -1, navn: h.navn, x: h.x, z: h.z });
        // Det fiolette lyset også.
        const taake = STED.find((q) => q.navn === LYSENE[2].sted)!;
        if (g['kjempe:dal'] && !steder.some((q) => q.i === taake.i))
            steder.push({ i: taake.i, navn: taake.navn, x: taake.x, z: taake.z });
        return steder.map((q) => ({
            ...q,
            // Kusken kjører alltid, men tar dobbelt betalt for å kjøre forbi en monsterleir.
            farlig: q.i > 0 && !!this.w.stengt[q.i],
            pris:
                Math.max(2, Math.round(Math.hypot(q.x - j.x, q.z - j.z) / 450)) *
                    (q.i > 0 && this.w.stengt[q.i] ? 2 : 1) +
                Math.ceil(fylt / 2),
        }));
    }
    reis({ i, navn, x, z, pris }: ReturnType<Samfunn['skyss']>[number]) {
        const s = this.s;
        if (s.sp.penger < pris) return lyd('nei');
        s.sp.penger -= pris;
        s.vindu(null);
        s.fiender.tom();
        if (i < 0) {
            // Vogna stopper et stykke unna, med hula rett foran deg.
            const h = AAPNINGER.find((q) => q.navn === navn)!;
            s.flyttTil(...stoppested(h, h.r));
        } else if (i) {
            const p = ankomst(i);
            s.flyttTil(p.x, p.z, p.r);
        } else s.flyttTil(x, z + 15, Math.PI);
        s.varm();
        this.vent = 0;
        lyd('rull');
        s.tavle.nyttSted(navn, 'Skyssen er framme');
    }
    /** I Dalen kan du dra rett til en du går sammen med. Ellers må du gå. Tom tekst betyr at det går. */
    hvorforIkkeDra(id: number): string {
        const s = this.s,
            j = s.jeg,
            a = s.nett?.andre.liste.get(id);
        if (s.hule) return s.brutroll.her ? 'Du må av brua først.' : 'Du må ut av hula først.';
        if (!a) return 'Nede i en hule.';
        if (!s.sp.gjort.iland) return 'Først må du over til fastlandet.';
        if (landsdel(a.x, a.z) !== 'dal') return 'Langt unna. Dit må du gå selv.';
        if (landsdel(j.x, j.z) !== 'dal') return 'Gå tilbake til Dalen først.';
        if (Math.hypot(a.x - j.x, a.z - j.z) < 25) return 'Rett ved deg.';
        if (s.nede > 0 || s.fiender.jaget(22)) return 'Kom deg unna monstrene først.';
        return '';
    }
    draTil(id: number) {
        const s = this.s,
            a = s.nett?.andre.liste.get(id);
        if (!a || this.hvorforIkkeDra(id)) return lyd('nei');
        s.vindu(null);
        s.fiender.tom();
        s.flyttTil(a.x - Math.sin(a.r) * 2.2, a.z - Math.cos(a.r) * 2.2, a.r);
        s.varm();
        this.vent = 0;
        s.effekter.sprut(s.jeg.x, s.jeg.y + 1, s.jeg.z, 22, ['#fff6da', '#ffcf4a', '#8fe0ff'], {
            fart: 4,
            opp: 5,
            s: 0.2,
            liv: 1,
            glo: true,
        });
        lyd('lande');
        s.tavle.si(`Du er hos ${a.navn}.`, 'god');
    }
    /* ---------- teigen ---------- */
    kjopSkjote() {
        const sp = this.s.sp,
            pris = skjotepris(sp);
        if (sp.penger < pris || sp.skjote || sp.teig) return lyd('nei');
        sp.penger -= pris;
        sp.skjote = true;
        gjor(sp, 'skjote');
        lyd('niva');
        this.s.feiring.start(
            'Et stykke land er ditt',
            'Følg pila til de ledige tomtene',
            'skilt:tomt'
        );
        this.s.nett?.lagre();
    }
    /** Tomtene det står skilt på nå: der nye elever skal bo, og i grendene like ved deg. */
    private finnLedige() {
        const { sp, jeg } = this.s;
        if (!sp.skjote && !sp.teig) return [];
        const alle = this.alleTeiger,
            forste = forsteGrend(alle, this.s.nett?.fulle);
        // Er hver eneste tomt tatt, skal historien gå videre likevel.
        if (forste || sp.teig) delete sp.gjort.tomtfull;
        else sp.gjort.tomtfull = 1;
        return GRENDER.filter((g) =>
            g === forste && !sp.teig
                ? true
                : (g === forste || g.base !== undefined) &&
                  Math.hypot(g.tomter[0].x - jeg.x, g.tomter[0].z - jeg.z) < SERGREND
        ).flatMap((g) => ledigeI(g, alle));
    }
    /** Har du et skjøte eller et hus, står det skilt på de ledige tomtene. */
    private sjekkSkjote() {
        const s = this.s,
            { x, z } = s.jeg,
            nye = this.finnLedige();
        if (
            nye.map((t) => `${t.x},${t.z}`).join() !==
            this.ledigeTomter.map((t) => `${t.x},${t.z}`).join()
        ) {
            this.ledigeTomter.forEach((_, i) => s.lapper.fjern(`ledig:${i}`));
            this.ledigeTomter = nye;
            this.teiger.visLedige(nye);
            nye.forEach((t, i) => {
                const q = skiltet(t);
                s.natur.rydd(q.x, q.z, 1.6);
                s.lapper.fast({
                    id: `ledig:${i}`,
                    navn: 'Ledig tomt',
                    slag: 'sted',
                    x: q.x,
                    y: gulv(q.x, q.z) + 2.7,
                    z: q.z,
                    // Den som alt bor et sted, trenger ikke se navnene på lang avstand.
                    langt: s.sp.teig ? 24 : 70,
                });
            });
        }
        const her =
            nye.find((t) => Math.max(Math.abs(t.x - x), Math.abs(t.z - z)) < TEIGSIDE / 2 + 2.5) ??
            null;
        if (her === this.tomtaHer) return;
        this.tomtaHer = her;
        this.teiger.kant(s.sp.teig ? null : her);
    }
    /** Skiltet på den nærmeste ledige tomta. Står du på en tomt alt, trengs ingen pil. */
    ledig() {
        const { x, z } = this.s.jeg;
        if (this.tomtaHer) return null;
        return (
            this.ledigeTomter
                .map(skiltet)
                .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] ??
            null
        );
    }
    /** Hvor mange som alt bor like ved en tomt. */
    naboerVed(t: { x: number; z: number }) {
        return this.alleTeiger.filter((q) => Math.hypot(q.x - t.x, q.z - t.z) < 75).length;
    }
    /** Spør om du vil bo her. Tomta er ikke din før du svarer ja. */
    private seTomta() {
        this.sett = this.tomtaHer;
        lyd('klikk');
        this.s.vindu('ledigtomt');
    }
    /** Tjeneren har noe nytt om teigen din. */
    minTeig(t: Teig) {
        const g = this.s.sp.teig;
        if (!g) return this.flyttInn(t);
        if (g.x !== t.x || g.z !== t.z) return this.flyttet(t, t.fra ? 0 : FLYTTEPRIS);
        const { kasse, kjent, besok, hvem, pris } = t;
        Object.assign(g, { kasse, kjent, besok, hvem, pris });
        this.s.tavle.endret();
    }
    private ryddet = new Map<string, string>();
    private provdTomt: Teig | null = null;
    private gulvene = new Map<string, { t: Teig; r: Set<string> }>();
    /** Ligger det et gulv her? Da skal det ikke vokse gress. */
    paaGulv = (x: number, z: number) => {
        for (const { t, r } of this.gulvene.values()) {
            if (Math.abs(x - t.x) > TEIGSIDE / 2 || Math.abs(z - t.z) > TEIGSIDE / 2) continue;
            if (r.has(`${Math.floor((x - x0(t)) / RUTE)},${Math.floor((z - z0(t)) / RUTE)}`))
                return true;
        }
        return false;
    };
    nyteiger() {
        this.vent = 0;
    }
    visTeiger() {
        const { x, z } = this.s.jeg,
            { hoyder, natur } = this.s,
            ting = this.teiger.vis(this.alleTeiger, x, z),
            hus = this.klosser.vis(
                this.teiger.naere.filter((t) => Math.hypot(t.x - x, t.z - z) < 460),
                x,
                z
            );
        if (!ting && !hus) return false;
        const her = new Set<string>();
        for (const t of this.teiger.naere) {
            const navn = `teig:${t.x},${t.z}`,
                l = this.klosser.klosser(t),
                f = formene(t, l);
            her.add(navn);
            hoyder.sett(navn, {
                flater: f.flater,
                vegger: [...f.vegger!, ...this.teiger.former(t)],
            });
            // Trær og gress skal ikke vokse inn i husene.
            const n = `${t.klosser ?? ''}|${t.bygg.length}`;
            if (this.ryddet.get(navn) === n) continue;
            this.ryddet.set(navn, n);
            const q = skiltet(t);
            natur.rydd(q.x, q.z, 1.6);
            // Midt på teigen er det åpent, så det er plass til et hus med en gang.
            natur.rydd(t.x, t.z, 6.5);
            for (const b of t.bygg) natur.rydd(b.x, b.z, Math.max(BYGG[b.t].l, BYGG[b.t].b) / 2);
            const gulvene = new Set<string>();
            for (const k of l) {
                const p = plass(t, k);
                if (KLOSS[k.t].sort === 'rute') gulvene.add(`${k.i},${k.j}`);
                natur.rydd(p.x, p.z, 2);
            }
            // Midt i borggården er gresset tråkket ned av alle som jobber der.
            if ((t as Partial<Nabo>).murt)
                for (let i = 2; i < 10; i++) for (let j = 6; j < 11; j++) gulvene.add(`${i},${j}`);
            this.gulvene.set(navn, { t, r: gulvene });
            // Fri vei fram til porten.
            if ('fast' in t) natur.rydd(t.x, t.z + TEIGSIDE / 2 + 6, 7);
            // Ingen trær inne i en borggård.
            if ((t as Partial<Nabo>).murt) natur.rydd(t.x, t.z, TEIGSIDE / 2 + 2);
            natur.glemGress(t.x, t.z, TEIGSIDE);
        }
        for (const n of this.gulvene.keys())
            if (!her.has(n)) {
                this.gulvene.delete(n);
                this.ryddet.delete(n);
                hoyder.sett(n, null);
            }
        return true;
    }
    /** Hammeren mens du er et annet sted enn hjemme. */
    vilBygge() {
        const { s } = this,
            t = s.sp.teig;
        if (t) {
            this.merke = { x: t.x, z: t.z };
            lyd('klikk');
            return s.tavle.si('Du bygger hjemme. Følg pila dit.');
        }
        if (this.tomtaHer && !s.hule) return this.seTomta();
        const q = this.ledig();
        if (q) this.merke = { x: q.x, z: q.z };
        lyd('nei');
        s.tavle.si('Du trenger en tomt først. Følg pila til de ledige.', 'varsel');
    }
    /** Eleven har sagt ja til tomta i vinduet. */
    taTomta() {
        const s = this.s,
            t = this.sett,
            en = (l: string[]) => l[Math.floor(Math.random() * l.length)];
        s.vindu(null);
        const { teig } = s.sp;
        if (!t || (!teig && !s.sp.skjote)) return lyd('nei');
        if (teig && s.sp.penger < FLYTTEPRIS) return lyd('nei');
        const nei = hvorforIkkeTa(
                t.x,
                t.z,
                this.alleTeiger.filter((q) => q !== teig)
            ),
            navn = en(TEIGNAVN_A) + en(TEIGNAVN_B);
        if (nei) {
            lyd('nei');
            return s.tavle.si(nei, 'varsel');
        }
        if (!s.nett)
            return teig
                ? this.flyttet(flyttTeig(teig, t.x, t.z))
                : this.flyttInn(nyTeig(t.x, t.z, navn));
        if (!this.felles) return s.tavle.si('Vent til du er sammen med de andre igjen.', 'varsel');
        s.nett.lagre();
        s.nett.si(teig ? ['flytttomt', t.x, t.z] : ['teig', t.x, t.z, navn], true);
    }
    /** Du bor et nytt sted, og alt du har bygd, står der. */
    /** Uten tjener flytter vi huset selv, om det står i veien for noe. Og eleven får vite hvorfor huset har flyttet seg. */
    private ryddTomta() {
        const { s } = this,
            t = s.sp.teig;
        // Det koster litt å se etter, så hver tomt sjekkes bare én gang.
        if (!t || t === this.provdTomt) return;
        this.provdTomt = t;
        const ny = !s.nett && flyttBort(t, naboene());
        if (ny) return this.flyttet(ny, 0);
        const sett = t.fra && `flyttet:${Math.round(t.x)},${Math.round(t.z)}`;
        if (!sett || s.sp.gjort[sett]) return;
        s.sp.gjort[sett] = 1;
        s.tavle.nyttSted(t.navn, 'Tomta lå i veien, så huset er flyttet hit');
    }
    private flyttet(t: Teig, pris = FLYTTEPRIS) {
        const s = this.s;
        s.sp.penger -= pris;
        if (t.fra) s.sp.gjort[`flyttet:${Math.round(t.x)},${Math.round(t.z)}`] = 1;
        // Et nytt objekt, så huset tegnes på nytt og ikke blir stående på den gamle tomta.
        s.sp.teig = { ...t };
        this.sjekkSkjote();
        this.nyteiger();
        lyd('seier');
        s.tavle.nyttSted(
            t.navn,
            t.fra ? 'Tomta lå i veien, så huset er flyttet hit' : 'Her bor du nå'
        );
        s.tavle.endret();
        if (s.nett) s.nett.lagre();
        else s.lagre?.();
    }
    private flyttInn(t: Teig) {
        const s = this.s;
        s.sp.skjote = false;
        s.sp.teig = t;
        gjor(s.sp, 'teig');
        this.sjekkSkjote();
        s.vindu(null);
        lyd('seier');
        s.kamera.stot(0.15);
        const q = skiltet(t);
        s.natur.rydd(q.x, q.z, 1.6);
        for (let k = 0; k < 4; k++)
            s.effekter.sprut(
                q.x,
                gulv(q.x, q.z) + 1 + k * 0.4,
                q.z,
                16,
                ['#ffcf4a', '#9fdc7a', '#ffffff'],
                { fart: 5, opp: 8, s: 0.18, liv: 1.4, glo: true }
            );
        s.tavle.nyttSted(t.navn, 'Her bor du nå');
        this.vent = 0;
        s.lagre?.();
        // Rett over i byggingen, så eleven ser hva teigen er til. Mangler det ved, viser pila til skogen først.
        if (s.sp.gjort['bygd:telt'] || s.bygging.raad('telt'))
            setTimeout(() => {
                if (!s.bygging.valgt && s.bygging.hjemme)
                    s.bygging.begynn(s.sp.gjort['bygd:telt'] ? 'gulv' : 'telt');
            }, 1300);
    }
    settHvem(hvem: Hvem, pris?: number) {
        const t = this.s.sp.teig;
        if (!t) return;
        t.hvem = hvem;
        if (pris) t.pris = klem(pris, 1, 9);
        this.s.nett?.si(['hvem', hvem, t.pris], true);
        lyd('klikk');
        this.s.tavle.endret();
    }
    tomKassa() {
        const s = this.s,
            t = s.sp.teig,
            n = Math.floor(t?.kasse ?? 0);
        if (!t || !n) return lyd('nei');
        if (s.nett) return s.nett.si(['kasse'], true);
        t.kasse -= n;
        s.faPenger(n, s.jeg.x, s.jeg.y + 1.4, s.jeg.z);
    }
    /** Den nærmeste basen du har vært på, eller hjemme hvis det er nærmere. I Byen er det vertshuset, og da er svaret tomt. */
    vaknested(x: number, z: number) {
        const t = this.s.sp.teig,
            { base, d: langt } = naermesteBase(x, z, this.s.sp.steder);
        if (!t || !harHjem(t) || Math.hypot(t.x - x, t.z - z) > langt)
            return base.i
                ? { ...ankomst(base.i), y: undefined, hvor: `ved bålet ${base.paa}` }
                : null;
        const h = t.bygg.find((b) => ['seng', 'telt', 'hytte', 'hus'].includes(b.t))!,
            d = h.t === 'seng' ? 0 : BYGG[h.t].b / 2 + 1.4;
        return {
            x: h.x + Math.sin(h.r) * d,
            z: h.z + Math.cos(h.r) * d,
            r: h.r,
            y: h.y,
            hvor: 'hjemme',
        };
    }
    /* ---------- det du kan gjøre der du står ---------- */
    bruk(): Bruk {
        const s = this.s,
            j = s.jeg;
        if (s.bygging.valgt) return null;
        for (const q of this.teiger.soner) {
            if (q.slag !== 'teig' || Math.hypot(q.x - j.x, q.z - j.z) > q.r) continue;
            const min = q.teig === s.sp.teig;
            if (q.nr === undefined)
                return {
                    tekst: `Se på ${q.teig.navn}`,
                    gjor: () => {
                        this.nabo = q.teig;
                        s.vindu(min ? 'teig' : 'nabo');
                    },
                };
            if (!min) continue;
            const b = q.teig.bygg[q.nr];
            if (this.w.dag - (b.tid ?? 0) < MODEN) continue;
            return {
                tekst: 'Høst urtene',
                gjor: () => {
                    b.tid = this.w.dag;
                    for (let k = 0; k < (kan(s.sp, 'rikavling') ? 12 : 6); k++)
                        s.slippTing('urt', 1, b.x, gulv(b.x, b.z) + 0.5, b.z);
                    s.gaXp('dyrke', 30);
                    gjor(s.sp, 'host');
                    lyd('plukk');
                },
            };
        }
        const kl = s.himmel.klokke,
            sent = kl > 17.5 || kl < 5.5,
            // Senga og teltet. Et telt er nok til den første natta.
            seng =
                (sent || s.sp.liv < maksLiv(s.sp) || (s.sp.gjort.hvile ?? 0) < 60) &&
                s.sp.teig?.bygg.some(
                    (b) =>
                        (b.t === 'seng' || (b.t === 'telt' && sent)) &&
                        Math.hypot(b.x - j.x, b.z - j.z) < (b.t === 'seng' ? 2.2 : 3.2) &&
                        Math.abs((b.y ?? j.y) - j.y) < 1.5
                );
        if (seng && !s.dagen.lytter)
            return {
                tekst: sent ? 'Sov' : 'Hvil deg',
                gjor: () => {
                    const tid = hviletid(kosen(s.sp.teig!)),
                        under = `Du lærer fortere i ${tid / 60} minutter`;
                    if (sent) s.dagen.sov('God morgen', under, tid);
                    else s.sov(kl, 'Uthvilt', under, tid);
                },
            };
        // Hinden og det første treet først. Hammeren virker likevel for den som har hastverk.
        const q = this.tomtaHer && skiltet(this.tomtaHer);
        if (
            q &&
            (s.sp.teig ? Math.hypot(q.x - j.x, q.z - j.z) < 3.4 : naaMaal(s.sp)?.sted === 'ledig')
        )
            return { tekst: 'Se på tomta', gjor: () => this.seTomta() };
        return null;
    }
    tegn() {
        this.steder.tegn(this.s.kamera.c);
        this.steder.liv.tegn(this.s.folk, this.s.himmel.klokke);
        this.borgfolk.tegn(this.s.folk, this.s.himmel.klokke);
        this.teiger.tegn(this.w.dag);
        this.reisende.tegn(this.s.folk);
    }
    dispose() {
        this.steder.dispose();
        this.teiger.dispose();
        this.klosser.dispose();
        this.borgfolk.dispose();
        this.reisende.dispose();
    }
}
/** En verden for den som spiller alene. */
export const egenVerden = () => startVerden(Math.floor(Math.random() * 1e6) + 1, FOLK);
