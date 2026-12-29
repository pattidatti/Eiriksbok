// Tjeneren: én verden for alle. Ren kode uten noe fra Cloudflare, så den kan prøves i testene.
//
// Det eneste som koster på gratisnivået, er pakker INN. Derfor:
//   Er du alene, kjører maskinen din monstrene selv, og sier nesten ingenting.
//   Kommer noen i nærheten, tar tjeneren over de samme monstrene med den samme koden, og sender til alle.

import { BYRADIUS, STED, elvVed, gulv, landsdel, veiVed } from '../regler/kart';
import { beboere, kolliderI, lagHule, seerI, veienI, type Hule } from '../regler/hule';
import { nyttKryp, skad, spre, stegKryp, type Kryp, type Mal, type Treff } from '../regler/kryp';
import { BREDDE, RUTE, lagRute, type Ting } from '../regler/natur';
import { gyldig as gyldigeKlosser } from '../regler/klosser';
import { ANTALL_NAVN, ROP, erFolkenavn, erTeignavn, folkenavn } from '../regler/navn';
import { Reirvakt, lagLeir, leirstorrelse } from '../regler/reir';
import { nySpiller, type Spiller } from '../regler/spiller';
import {
    BYGG,
    TEIGSIDE,
    besokTeig,
    hvorforIkke,
    nyTeig,
    type Bygd,
    type Teig,
} from '../regler/teig';
import { Stoffer } from '../regler/stoffer';
import { klem, lagTilfeldig } from '../regler/tall';
import { MAKSSEKK, KRUKKER, TING, type Sekk } from '../regler/ting';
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
import {
    FLAGG,
    FOLGE_MAKS,
    pakkKryp,
    type Folkdata,
    type Inn,
    type Innedata,
    type Ut,
} from './pakker';

export type Rad = { tabell: 'spiller' | 'teig' | 'verden'; id: number; d: string };
export type Lager = {
    spiller: (id: number) => string | null;
    teiger: () => { id: number; d: string }[];
    verden: () => string | null;
    skriv: (l: Rad[]) => void;
};
type Lagret = { s: Spiller; sist: number; venner: number[]; rant: string };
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
    /** Hvor mange ganger de har gått inn eller ut. */
    bytter: number;
    naer: boolean;
    styrt: boolean;
    /** Hvem de ser, og om de så dem med maske. */
    ser: Map<number, boolean>;
    serTeig: Set<number>;
    serHaug: Set<number>;
    folge: number;
    spurt: Map<number, number>;
    kom: number;
    slag: number;
    vedSted: number;
    /** Hvor mange koder eleven har prøvd siden hen kom inn. */
    gjettet?: number;
};
type Felt = {
    liste: Kryp[];
    stoffer: Stoffer;
    vakt: Reirvakt;
    hule: Hule | null;
    tom: number;
    /** Nye reir og leirer venter til elevene har sagt hvem som er der fra før. */
    klar: number;
    kast: { tid: number; gjor: () => void }[];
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
    SAMMEN = 120;
const nummer = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export class Tjener {
    readonly inne = new Map<number, Inne>();
    readonly teiger = new Map<number, Eiet>();
    w: Verden;
    naa = 0;
    private lager: Lager;
    private felt = new Map<string, Felt>();
    private hauger = new Map<number, Haug>();
    private skitne = new Map<string, Rad>();
    private nr = 1;
    /** De som nettopp gikk ut, og følget de var i. */
    private nyss = new Map<number, { folge: number; naar: number }>();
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
        const d = lager.verden();
        const v = d ? (JSON.parse(d) as { w: Verden; tid: number }) : null;
        this.w = v?.w ?? startVerden(Math.floor(klokke() / 1000) % 1e6, BYFOLK);
        for (const { id, d: t } of lager.teiger()) this.teiger.set(id, JSON.parse(t));
        // Var ingen inne, stod verden stille etter det første døgnet. Slik får ferien være ferie.
        if (v) this.gaaFram(klem((klokke() - v.tid) / 86_400_000, 0, 1));
    }
    private gaaFram(dager: number) {
        const for_ = this.w.nyheter.length ? this.w.nyheter.at(-1) : null;
        for (let d = dager; d > 1e-6; d -= 1 / 12) stegVerden(this.w, Math.min(d, 1 / 12), BYFOLK);
        return this.w.nyheter.at(-1) !== for_;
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
            bytter: 0,
            naer: false,
            styrt: false,
            ser: new Map(),
            serTeig: new Set(),
            serHaug: new Set(),
            folge: 0,
            spurt: new Map(),
            kom: this.naa,
            slag: 0,
            vedSted: 0,
        };
        this.inne.set(id, j);
        const t = this.teiger.get(id);
        if (t) this.besok(t);
        j.ko.push(['hei', id, l.s, this.w, t ?? null, []]);
        if (!rad) this.skitten('spiller', id, l);
        if (this.takt !== 0.4) j.ko.push(['takt', this.takt]);
        // En telefon som låser seg, mister kontakten. Da skal du ikke miste følget også.
        const p = this.nyss.get(id),
            med = p?.folge ? this.folget(p.folge).length : 0;
        this.nyss.delete(id);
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
        this.inne.delete(id);
        this.nyss.set(id, { folge: j.folge, naar: this.naa });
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
        const start = `h:${fro}:`;
        if (!j.folge)
            for (const o of this.inne.values())
                if (
                    o !== j &&
                    o.rom.startsWith(start) &&
                    this.naa - o.inngang < SAMMEN &&
                    [...this.inne.values()].filter((q) => q.rom === o.rom).length < 5
                )
                    return o.rom;
        return start + (j.folge || `s${j.id}`);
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
                    tom: 0,
                    klar: 0,
                    kast: [],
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
                return this.naere(j, 60, ['s', j.id, p[1] | 0, p[2] | 0]);
            case 't': {
                const f = this.felt.get(j.rom),
                    k = f?.liste.find((q) => q.id === p[1]);
                if (!f || !k || !j.styrt || !nummer(p[2]) || Math.hypot(k.x - j.x, k.z - j.z) > 14)
                    return;
                // Jo flere som slåss, desto mer tåler de store. Da er det like gøy med fem som med én.
                const med = [...this.inne.values()].filter(
                        (o) => o.rom === j.rom && Math.hypot(o.x - k.x, o.z - k.z) < 45
                    ).length,
                    tung =
                        k.stor || k.dyr === 'kjempe' ? 1 + 0.6 * (med - 1) : 1 + 0.15 * (med - 1),
                    hendt: Treff[] = [];
                skad(
                    k,
                    klem(p[2], 0, 90) / tung,
                    +p[3] || 0,
                    +p[4] || 0,
                    klem(+p[5] || 0, 0, 12),
                    hendt
                );
                (this.med.get(k.id) ?? this.med.set(k.id, new Set()).get(k.id)!).add(j.id);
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
                // Krukka bruker like lang tid i lufta her som på skjermen.
                f?.kast.push({
                    tid: this.naa + 0.28 + Math.hypot(x - fx, z - fz) * 0.028,
                    gjor: () => f.stoffer.kast(slag, x, z, fx, fz),
                });
                return this.naere(j, 90, ['kast', j.id, p[1], p[2], p[3], p[4], p[5]]);
            }
            case 'rop':
                return this.naere(j, 70, ['rop', j.id, klem(p[1] | 0, 0, ROP.length - 1)]);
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
                const nei = hvorforIkke(x, z, [...this.teiger.values()]);
                if (nei) return void j.ko.push(['nei', nei]);
                const t: Eiet = {
                    ...nyTeig(x, z, navn),
                    eier: j.id,
                    eiernavn: s.navn,
                    sist: this.w.dag,
                };
                s.skjote = false;
                this.teiger.set(j.id, t);
                this.nyTeigversjon(t);
                return;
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
                return this.overta(j, p[1]);
            case 'hule': {
                if (!nummer(p[1])) return;
                if (j.styrt) this.slipp(j, true);
                j.rom = this.huleRom(j, p[1] | 0);
                j.inngang = this.naa;
                j.bytter++;
                return;
            }
            case 'ut':
                if (j.styrt) this.slipp(j, true);
                j.rom = '';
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
                const navn = p[1];
                // Navnet velger du før du går inn. Etterpå er det fast, så vennene kjenner deg igjen.
                if (
                    typeof navn === 'string' &&
                    navn !== s.navn &&
                    erFolkenavn(navn) &&
                    !s.gjort.vinge &&
                    ![...this.inne.values()].some((o) => o.l.s.navn === navn)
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
            case 'ta': {
                const h = this.hauger.get(p[1]);
                if (!h || j.rom || Math.hypot(h.x - j.x, h.z - j.z) > 8) return;
                this.fjernHaug(h.id);
                return void j.ko.push(['gi', h.innhold]);
            }
        }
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
        for (const o of this.inne.values())
            if (o !== j && o.rom === j.rom && Math.hypot(o.x - j.x, o.z - j.z) < d) o.ko.push(u);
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
        for (const o of l) o.ko.push(['folge', liste]);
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
        const tak = for_.penger + 120 + sek * 8;
        ny.penger = klem(Math.round(ny.penger), 0, tak);
        for (const k in for_.xp) {
            const f = k as keyof Spiller['xp'];
            ny.xp[f] = klem(Math.round(ny.xp[f] ?? 0), for_.xp[f], for_.xp[f] + 700 + sek * 20);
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
            JSON.stringify(ny.utstyr) !== JSON.stringify(for_.utstyr)
        )
            for (const o of this.inne.values()) o.ser.delete(j.id);
        j.l.s = ny;
        j.l.sist = naa;
        this.skitten('spiller', j.id, j.l);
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
        const s = STED[i];
        if (!s?.i || !this.w.stengt[i] || j.styrt || Math.hypot(s.x - j.x, s.z - j.z) > 170) return;
        // Ingen slår en hel leir på et blunk.
        this.w.leir[i] = Math.max(andel, this.w.leir[i] - (this.naa - j.vedSted < 4 ? 0.25 : 0.6));
        j.vedSted = this.naa;
        if (this.w.leir[i] <= 0.01) this.apnet(i, [j]);
    }
    private apnet(i: number, av: Inne[]) {
        const n = av.map((j) => j.l.s.navn);
        taTilbake(
            this.w,
            i,
            n.length > 1 ? `${n.slice(0, -1).join(', ')} og ${n.at(-1)}` : (n[0] ?? 'Elevene')
        );
        this.verdenEndret = true;
    }
    /* ---------- monstrene ---------- */
    private med = new Map<number, Set<number>>();
    /** Maskinen til eleven gir fra seg monstrene sine. De som alt er her, tas ikke imot. */
    private overta(j: Inne, l: Kryp[]) {
        if (!j.styrt || !Array.isArray(l) || l.length > 60) return;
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
                Math.hypot(q.x - j.x, q.z - j.z) > 260
            )
                continue;
            const k = nyttKryp(q.dyr, q.x, q.z, klem(q.styrke, 0.5, 8), this.nr++);
            k.hx = q.hx;
            k.hz = q.hz;
            k.liv = klem(q.liv, 1, k.maks);
            k.t = q.t === 'dod' ? 'ro' : q.t;
            k.tid = klem(q.tid, 0, 5);
            k.r = q.r;
            k.stor = q.stor;
            k.land = q.land;
            k.bo = q.bo;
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
            mine = f.liste.filter(
                (k) =>
                    k.t !== 'dod' &&
                    (f.hule
                        ? !andre.length
                        : Math.hypot(k.x - j.x, k.z - j.z) < 130 &&
                          !andre.some((o) => Math.hypot(k.x - o.x, k.z - o.z) < 95))
            );
        f.liste = f.liste.filter((k) => !mine.includes(k));
        for (const k of mine) this.med.delete(k.id);
        if (!stille) j.ko.push(['styrer', 0, j.bytter, mine]);
        if (!andre.length) this.felt.delete(j.rom);
    }
    private hendt(f: Felt, rom: string, l: Treff[]) {
        for (const h of l) {
            if (h.slag === 'treff') {
                this.inne.get(h.mal)?.ko.push(['au', h.fra.id, h.skade, h.fra.x, h.fra.z, h.kast]);
                continue;
            }
            const av = this.med.get(h.fra.id);
            for (const o of this.inne.values())
                if (o.styrt && o.rom === rom && Math.hypot(o.x - h.fra.x, o.z - h.fra.z) < 90)
                    o.ko.push(['h', h.slag, h.fra.id, av?.has(o.id) ? 1 : 0]);
            if (h.slag !== 'dod') continue;
            this.med.delete(h.fra.id);
            if (f.hule) continue;
            const i = h.fra.bo?.startsWith('L') ? +h.fra.bo.slice(1) : 0;
            if (!i) {
                jaktVed(this.w, naermesteSted(h.fra.x, h.fra.z), h.fra.styrke);
                continue;
            }
            const igjen = f.liste.filter((k) => k.bo === h.fra.bo && k.t !== 'dod').length;
            this.w.leir[i] = igjen / leirstorrelse(i);
            if (!igjen && this.w.stengt[i])
                this.apnet(
                    i,
                    [...this.inne.values()].filter(
                        (o) => !o.rom && Math.hypot(o.x - STED[i].x, o.z - STED[i].z) < 70
                    )
                );
        }
    }
    private stegFelt(rom: string, f: Felt, dt: number) {
        const her = [...this.inne.values()].filter((o) => o.styrt && o.rom === rom);
        if (!her.length) return;
        if (!f.hule && this.naa > f.klar) {
            f.vakt.steg(
                this.naa,
                her,
                f.liste,
                (x, z) => {
                    const i = naermesteSted(x, z);
                    return i ? klem(0.25 + this.w.m[i] / 4.6, 0.35, 2.4) : 0.7;
                },
                (k) => {
                    k.id = this.nr++;
                    f.liste.push(k);
                },
                (l) => (f.liste = f.liste.filter((k) => !l.includes(k)))
            );
            for (const o of her)
                for (const s of STED)
                    if (
                        s.i &&
                        this.w.stengt[s.i] &&
                        Math.hypot(s.x - o.x, s.z - o.z) < 95 &&
                        !f.liste.some((k) => k.bo === `L${s.i}`)
                    )
                        for (const k of lagLeir(s.i, this.w.leir[s.i])) {
                            k.id = this.nr++;
                            f.liste.push(k);
                        }
        }
        const mal: Mal[] = her.map((o) => ({
                id: o.id,
                x: o.x,
                z: o.z,
                r: 0.35,
                ute: !!(o.flagg & FLAGG.rull),
                skjult:
                    !!(o.flagg & (FLAGG.nede | FLAGG.skjult)) ||
                    (!rom && Math.hypot(o.x, o.z) < BYRADIUS + 6) ||
                    (f.stoffer.rute(o.x, o.z)?.royk ?? 0) > 0.4,
            })),
            hendt: Treff[] = [],
            h = f.hule,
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
                veien: h
                    ? (a: number, b: number, c: number, d: number) => veienI(h, a, b, c, d)
                    : undefined,
                lengst: h ? 70 : 42,
            };
        for (const q of f.kast) if (q.tid <= this.naa) q.gjor();
        f.kast = f.kast.filter((q) => q.tid > this.naa);
        f.stoffer.steg(dt);
        f.stoffer.hendelser.length = 0;
        const vaakne = f.liste.filter((k) =>
            her.some((q) => Math.hypot(q.x - k.x, q.z - k.z) < 80)
        );
        for (let n = 0; n < 2; n++) for (const k of vaakne) stegKryp(k, dt / 2, o, hendt);
        spre(vaakne);
        this.hendt(f, rom, hendt);
        f.liste = f.liste.filter((k) => k.t !== 'dod' || k.tid < 0.4);
    }
    private ruter = new Map<string, Ting[]>();
    private kolliderUte = (p: { x: number; z: number }, d: number) => {
        const i = Math.floor(p.x / RUTE),
            j = Math.floor(p.z / RUTE),
            n = `${i},${j}`;
        let l = this.ruter.get(n);
        if (!l) {
            if (this.ruter.size > 160) this.ruter.clear();
            this.ruter.set(n, (l = lagRute(i, j).filter((t) => BREDDE[t.slag])));
        }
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
        if (this.runde % 4 === 0) this.hvemErNaer(alle);
        for (const [rom, f] of this.felt) this.stegFelt(rom, f, dt);
        this.sidenVerden += dt;
        this.sidenLagring += dt;
        if (this.sidenVerden > 600) {
            this.sidenVerden = 0;
            this.gaaFram(600 / 86400);
            this.verdenEndret = true;
        }
        if (this.verdenEndret && this.runde % 8 === 0) {
            this.verdenEndret = false;
            for (const j of alle) j.ko.push(['verden', this.w]);
        }
        for (const h of this.hauger.values()) if (h.til < this.naa) this.fjernHaug(h.id);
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
                    : d < STYRT[j.styrt ? 1 : 0] && Math.hypot(j.x, j.z) > BYRADIUS + 12;
            if (naer !== j.naer) {
                j.naer = naer;
                j.ko.push(['naer', naer ? 1 : 0]);
            }
            if (styrt && !j.styrt) {
                const f = this.feltet(j.rom);
                j.styrt = true;
                j.ko.push(['styrer', 1, j.bytter]);
                f.klar = this.naa + 1.2;
                // Den første i hula sender lista. Kommer det ingen, lager tjeneren monstrene selv.
                if (f.hule && !f.tom) f.tom = -this.naa;
            } else if (!styrt && j.styrt) this.slipp(j);
        }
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
                    const paa = maske ? 0 : (o.l.s.paa ?? 0);
                    j.ko.push([
                        'hvem',
                        o.id,
                        maske ? '' : o.l.s.navn,
                        o.l.s.utseende,
                        o.l.s.utstyr,
                        ...(paa ? ([paa] as const) : ([] as const)),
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
                    j.ko.push(['haug', h.id, h.x, h.z]);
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
const gyldigSekk = (s: Sekk) =>
    s.length <= 40 &&
    s.every((p) => !p || (TING[p.t] && nummer(p.n) && p.n > 0 && p.n <= TING[p.t].stabel));
const gyldig = (s: Spiller) =>
    nummer(s.penger) &&
    Array.isArray(s.sekk) &&
    s.sekk.length >= 12 &&
    s.sekk.length <= MAKSSEKK &&
    gyldigSekk(s.sekk) &&
    Array.isArray(s.bank) &&
    gyldigSekk(s.bank) &&
    typeof s.xp === 'object' &&
    typeof s.gjort === 'object' &&
    typeof s.kart === 'string' &&
    s.kart.length < 3000 &&
    nummer(s.x) &&
    nummer(s.z);
