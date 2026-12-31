// Det som skjer i Huldreberget: halen som må vises fram, dansen, grøten til trollet, strengen til Fossegrimen,
// Astrid som ikke vet hvem hun er, og kampen mot brudgommen, som bare kan vinnes i takt.
// Reglene står i regler/bryllup.ts, og tegningen i scene/bryllup.ts.
//
// Dansen, grøten og strengen er dine egne. Dørene deles med dem du er sammen med.

import * as T from 'three';
import { Felespill } from './felespill';
import { lyd } from './lyd';
import {
    ASTRID,
    BENKEN,
    BRUDEKISTA,
    SPEILET,
    BLOMSTER,
    BORD,
    BRUDEBUR,
    DANSEMAAL,
    DOR,
    DORVAKT,
    FOSS,
    GRIMEN,
    GRYNSEKK,
    GRYTA,
    GULVET,
    HESTEN,
    KAKA,
    KOKKA,
    KVAEN,
    ROM,
    ROMTEKST,
    ROPER,
    SALEN,
    STRENG,
    STRENGER,
    SOVEPLASS,
    SPILLEMANN,
    TEMPO,
    TRINN,
    VAKTA,
    VENDINGER,
    VIELSEN,
    avstandTilSlag,
    dansepoeng,
    kampdel,
    paaSlaget,
    naermestStreng,
    strengsvar,
    strengX,
    vedFossen,
    taktfaktor,
    traff,
    trinnet,
    videre,
    type P,
    type Treffer,
} from './regler/bryllup';
import { romVed, type Hule } from './regler/hule';
import { aapnePorter, huskPort } from './regler/krims';
import { gjorSjef, nyttKryp, type Kryp } from './regler/kryp';
import { jevn, klem, lagTilfeldig, vinkel } from './regler/tall';
import { TING, antall, legg, ta, type Tingen } from './regler/ting';
import { Bryllupsscene, type Halen } from './scene/bryllup';
import { drei, nyFigur, type Figur, type Utseende } from './scene/figur';
import { ROLIG } from './scene/kamera';
import type { Flokk, Syn } from './scene/monstre';
import { navngi } from './scene/navnelapper';
import { Kropping } from './scene/ri';
import { Rideflokk } from './scene/rideflokk';
import type { Bruk, Spill } from './spill';
import { villyd } from './villyd';

const L = (a: P, x: number, z: number) => Math.hypot(a.x - x, a.z - z),
    STOV = ['#d8c8a8', '#b8a68a', '#efe6d4'],
    FEST = ['#ffe27a', '#ff7a94', '#b79cff', '#ffffff'],
    /** Så lenge er kvilen du får av å danse, og så lang kan den bli. */
    HVILE = 60,
    HVILEMAKS = 900,
    /** Så lenge etter at han er slått, går buret rundt Astrid i stykker. */
    FRI = 4.5,
    TOPP = [GRYNSEKK, KVAEN];
/** Bunaden, håret og hodene til huldrefolket. */
const KJOLER = ['#a3263a', '#2f6b52', '#33507f', '#7a3f7c', '#b86a2c', '#3f7f8a'],
    HAARET = ['#ffd45e', '#f0b63a', '#c9603a', '#f3e3b0'];
const gjest = (i: number): Utseende => {
    const r = lagTilfeldig(i * 31 + 7);
    for (let k = 0; k < 4; k++) r();
    return {
        kjole: KJOLER[i % KJOLER.length],
        bukse: ['#2f2330', '#e9dcc0', '#4a3626'][i % 3],
        hud: ['#f2c9a6', '#ecb78e', '#db9d70'][i % 3],
        haar: HAARET[(i * 3) % HAARET.length],
        hode: (['fletter', 'hale', 'krolle', 'skjegg', 'kort'] as const)[i % 5],
        ansikt: Math.floor(r() * 4),
    };
};
/** Gjestene i ring rundt vielsen. Ingen står i døra eller foran bruden. */
const plassen = (i: number, n: number) => {
    const v = (i / n) * Math.PI * 2 + 0.28;
    return Math.abs(v - Math.PI) < 0.3 ? v + 0.42 : v;
};
type Person = { f: Figur; hjem: P & { r: number }; hale: 0 | 1 };

export class Bryllup {
    private s: Spill;
    private h: Hule | null = null;
    private scene: Bryllupsscene | null = null;
    private fele = new Felespill();
    private sett = new Set<number>();
    private fro = -1;
    rom = 1;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Er du i berget? */
    get her() {
        return !!this.scene;
    }
    private get etterpaa() {
        return trinnet(this.s.sp) >= TRINN.hjem;
    }

    gikkInn() {
        const { s } = this,
            h = s.hule?.h;
        this.gikkUt();
        if (!h?.sted?.plan?.fest) return;
        this.h = h;
        const c = (this.scene = new Bryllupsscene(h, s.hoy));
        s.hule!.scene.rot.add(c.rot);
        for (const p of h.porter) p.aapen = false;
        // Etterpå er du en venn av huset. Da står alt åpent.
        const alt = this.etterpaa ? h.porter.map((p) => p.id) : aapnePorter(s.sp, h.fro);
        for (const id of alt) this.apneStraks(id);
        if (this.fro !== h.fro) {
            this.sett.clear();
            this.tatt = BLOMSTER.map(() => false);
            this.vaaken = this.apen(DOR.vielse);
        }
        this.fro = h.fro;
        this.tatt.forEach((v, i) => c.blomst(i, !v));
        this.kommer = [];
        this.poeng = this.rekke = 0;
        this.laerer = null;
        this.lytt(false);
        this.leser = false;
        // Halen falt av foran alle. Den er ikke noe å gjemme seg bak lenger.
        this.halelos = this.sett.has(99);
        this.mistet = null;
        this.kaketid = 0;
        this.intro = 0;
        this.del = 0;
        this.seier = -1;
        this.brudgom = null;
        // Har du vært her før, er Astrid hjemme, og ingen taler trengs.
        this.omkamp = this.etterpaa;
        if (this.omkamp) this.sett.add(99);
        this.rom = 1;
        this.sover = this.apen(DOR.brud);
        this.folkene();
        this.fele.begynn(TEMPO.dans);
        videre(s.sp, TRINN.inne);
        if (!this.sett.has(ROM.gang) && !this.etterpaa)
            this.om(1.6, () => {
                if (!this.apen(DOR.sal)) this.rop(ROPER.vakt[0], DORVAKT, 2.5);
            });
        if (this.etterpaa)
            this.om(1.6, () =>
                this.rop(ROPER.fest[this.festnr++ % ROPER.fest.length], DORVAKT, 2.5)
            );
        this.sett.add(ROM.gang);
    }
    gikkUt() {
        if (!this.scene) return;
        this.fele.stopp();
        this.lytt(false);
        this.laerer = null;
        this.scene.dispose();
        this.scene = this.h = null;
        this.personer = [];
        this.troll = this.hest = null;
        this.stall?.dispose();
        this.stall = null;
        this.slippKamera();
        if (this.s.jeg.gjor === 'juble') this.s.jeg.gjor = null;
    }

    /** Lyktene i salene lyser opp gulvet. Etter hvert som slåtten går fortere, blir de rødere og sterkere. */
    get lys() {
        const { s } = this;
        if (!this.scene) return [];
        const puls = 1.15 + 0.35 * Math.max(0, Math.cos(this.fele.slag * Math.PI * 2));
        return [SALEN, VIELSEN, ASTRID, { x: BRUDEBUR.x + 1.5, z: BRUDEBUR.z + 2.5 }].map(
            (p, i) => ({
                p: new T.Vector3(p.x, s.gulv(p.x, p.z) + (i > 1 ? 3.6 : 5), p.z),
                k: (i === 1 ? 2 : 1.5) * puls,
            })
        );
    }

    /* ---------- småting ---------- */
    private festnr = 0;
    private viser = false;
    private kommer: { om: number; gjor: () => void }[] = [];
    private om(om: number, gjor: () => void) {
        this.kommer.push({ om, gjor });
    }
    private rop(tekst: string, p: P, opp = 2.5, stor = 1.1) {
        const { s } = this;
        s.tall.vis(
            tekst,
            p.x,
            s.gulv(p.x, p.z) + opp,
            p.z,
            'tale rop',
            stor,
            1.5 + tekst.length * 0.06,
            p
        );
    }
    private tanke(tekst: string) {
        const j = this.s.jeg;
        this.s.tall.vis(tekst, j.x, j.y + 2.5, j.z, 'tale', 1, 1.8 + tekst.length * 0.05, j);
    }
    private slippKamera() {
        if (this.viser) this.s.kamera.fram = null;
        this.viser = false;
    }
    private vis(fra: P & { y: number }, mot: P & { y: number }, side?: number) {
        if (ROLIG.matches) return;
        this.viser = true;
        this.s.kamera.fram = {
            fra: new T.Vector3(fra.x, fra.y, fra.z),
            mot: new T.Vector3(mot.x, mot.y, mot.z),
            side,
        };
    }
    private har(t: Tingen, n = 1) {
        return antall(this.s.sp.sekk, t) >= n;
    }
    private faa(t: Tingen, n: number) {
        const { s } = this;
        if (!s.plassTilOppdrag(t, n)) {
            lyd('nei');
            s.tavle.si('Sekken er full.', 'varsel');
            return false;
        }
        legg(s.sp.sekk, t, n);
        lyd('plukk', 1, 4);
        s.jeg.kvetsj = 0.2;
        s.tavle.si(TING[t].navn, 'vanlig', t, n);
        s.tavle.endret();
        return true;
    }
    private bruker(t: Tingen) {
        ta(this.s.sp.sekk, t);
        this.s.jeg.kvetsj = 0.2;
        this.s.tavle.endret();
    }
    /** Er dette det oppdraget står og venter på at du lager? */
    trenger(id: string) {
        const t = trinnet(this.s.sp);
        if (id === 'falskhale') return t > 0 && t < TRINN.hjem && !this.har(id);
        if (!this.scene || this.etterpaa) return false;
        if (id === 'sovegrot') return !this.sover && !this.har(id);
        return id === 'felestreng' && !this.kan && !this.har(id);
    }
    /** Kan du slåtten til Fossegrimen? */
    private get kan() {
        return !!this.s.sp.gjort['bryllup:grim'];
    }

    /* ---------- folkene ---------- */
    private personer: Person[] = [];
    private dansere: Person[] = [];
    private vakt!: Person;
    private kokka!: Person;
    private spillemann!: Person;
    private grim!: Person;
    private astrid!: Person;
    private troll: { k: Kryp; v: Syn } | null = null;
    private hest: Kropping | null = null;
    private stall: Rideflokk | null = null;
    private folkene() {
        const { s } = this,
            en = (
                u: Utseende,
                p: P & { r: number },
                navn?: [string, string, string],
                hale: 0 | 1 = 0
            ) => {
                const f = nyFigur(u);
                Object.assign(f, { x: p.x, z: p.z, y: s.gulv(p.x, p.z), r: p.r, vilR: p.r });
                if (navn) navngi(f, { id: navn[0], navn: navn[1], rolle: navn[2], langt: 24 });
                const q = { f, hjem: p, hale };
                this.personer.push(q);
                return q;
            };
        this.personer = [];
        this.vakt = en({ ...gjest(3), kjole: '#33507f', hode: 'skjegg' }, DORVAKT, [
            'dorvakt',
            'Halvard',
            'Sjekker haler',
        ]);
        this.spillemann = en({ ...gjest(1), hode: 'lue' }, SPILLEMANN, undefined, 1);
        this.kokka = en(
            { ...gjest(2), kjole: '#e9dcc0', hode: 'krolle' },
            KOKKA,
            ['kokka', 'Gro', 'Koker grøt'],
            1
        );
        this.grim = en(
            {
                kjole: '#2f5f7a',
                bukse: '#23394c',
                hud: '#9fc7bf',
                haar: '#e4f2ee',
                hode: 'skjegg',
                ansikt: 2,
            },
            GRIMEN,
            ['grim', 'Fossegrimen', 'Spiller best av alle']
        );
        this.grim.f.stor = 1.3;
        const brud = this.etterpaa ? null : { ...ASTRID };
        this.astrid = en(
            {
                kjole: '#f7efe0',
                bukse: '#f7efe0',
                hud: '#f2c9a6',
                haar: '#8a4a2a',
                hode: 'fletter',
                ansikt: 1,
            },
            brud ?? ASTRID,
            ['astrid', 'Astrid', 'Hundre år forsinket']
        );
        const n = s.hoy ? 11 : 7;
        this.dansere = Array.from({ length: n }, (_, i) => {
            const v = (i / n) * Math.PI * 2;
            return en(
                gjest(i),
                { x: SALEN.x + Math.sin(v) * 7.4, z: SALEN.z + Math.cos(v) * 7.4, r: v + Math.PI },
                undefined,
                (i % 2) as 0 | 1
            );
        });
        const p = this.sover ? SOVEPLASS : VAKTA;
        this.troll = {
            k: Object.assign(nyttKryp('troll', p.x, p.z, 1), {
                r: p.r,
                stor: 1.1,
                t: this.sover ? 'nede' : 'ro',
            }),
            v: { y: s.gulv(p.x, p.z), fase: 0, vis: 1, helling: 0 },
        };
        // Dyrene ute tegnes ikke her inne, så hesten har sin egen flokk.
        this.stall = new Rideflokk(this.scene!.rot, s.funn.hjelp, s.hoy ? 1 : 0.5, s.hoy);
        const k = (this.hest = new Kropping('hest', null));
        Object.assign(k, { x: HESTEN.x, z: HESTEN.z, y: s.gulv(HESTEN.x, HESTEN.z), r: HESTEN.r });
    }
    /** Brudgommen etter kampen. Han danser fortsatt. */
    private brudgom: { k: Kryp; v: Syn; t: number } | null = null;
    private reiser(p: P) {
        this.brudgom = {
            k: Object.assign(gjorSjef(nyttKryp('tusse', p.x, p.z, 1), 'brud'), {
                t: 'jag' as const,
            }),
            v: { y: this.s.gulv(p.x, p.z), fase: 0, vis: 1, helling: 0 },
            t: 0,
        };
    }
    private brudgommen(dt: number) {
        const q = this.brudgom;
        if (!q) return;
        const { s } = this,
            { k, v } = q,
            { slag } = this.fele,
            a = (q.t += dt) * 0.8,
            med = Math.min(1, dt * 1.6);
        k.x += (VIELSEN.x + Math.sin(a) * 4.4 - k.x) * med;
        k.z += (VIELSEN.z + Math.cos(a) * 4.4 - k.z) * med;
        // En hel sving på hvert fjerde slag, og armer og bein i alle retninger ellers.
        const sving = jevn(slag % 4, 2.8, 4) * Math.PI * 2;
        k.r = a + Math.PI / 2 + Math.sin(slag * Math.PI) * 0.5 + sving;
        k.fart = 4;
        v.fase += dt * 11;
        v.y = s.gulv(k.x, k.z) + Math.abs(Math.sin(slag * Math.PI)) * 0.75;
        v.helling = Math.sin(slag * Math.PI) * 0.16;
    }
    private folketid = 0;
    private leve(dt: number) {
        const { s } = this,
            j = s.jeg,
            t = (this.folketid += dt),
            takt = this.fele.slag,
            hopp = Math.abs(Math.sin(takt * Math.PI)),
            // Når du kommer inn, stopper alle og ser på deg.
            stirrer = this.stirrer > 0,
            kamp = this.intro !== 0 || this.seier >= 0;
        if (stirrer) this.stirrer -= dt;
        this.dansere.forEach((q, i) => {
            const { f } = q,
                n = this.dansere.length,
                // Under vielsen står de langs veggen i den innerste salen.
                v = kamp ? plassen(i, n) : (i / n) * Math.PI * 2 + this.rundt,
                m = kamp ? VIELSEN : SALEN,
                d = kamp ? 14.2 : 7.2 + (i % 2) * 0.9,
                x = m.x + Math.sin(v) * d,
                z = m.z + Math.cos(v) * d;
            if (L(f, x, z) > 6) Object.assign(f, { x, z });
            f.fart = 0;
            const ux = x - f.x,
                uz = z - f.z,
                igjen = Math.hypot(ux, uz);
            if (!stirrer && !kamp) {
                f.x = x;
                f.z = z;
                f.vilR = v + Math.PI / 2 + Math.sin(takt * 0.785) * 0.5;
                f.fart = 2.1;
                f.fase += dt * 7;
            } else {
                f.x += ux * Math.min(1, dt * 3);
                f.z += uz * Math.min(1, dt * 3);
                f.vilR = kamp ? v + Math.PI : Math.atan2(j.x - f.x, j.z - f.z);
                f.fart = igjen > 0.4 ? 2 : 0;
            }
            f.gjor = stirrer ? null : (Math.floor(takt / 4) + i) % 3 === 0 ? 'juble' : null;
            f.y = s.gulv(f.x, f.z) + (stirrer ? 0 : hopp * 0.24);
            f.kvetsj = 0;
            drei(f, dt, 9);
        });
        if (!stirrer) this.rundt += dt * 0.28;
        for (const q of [this.vakt, this.kokka, this.grim, this.astrid, this.spillemann]) {
            const { f, hjem } = q;
            f.y = s.gulv(f.x, f.z);
            f.vilR =
                L(f, j.x, j.z) < 7 && !(q === this.grim && this.laerer?.fase === 'hor')
                    ? Math.atan2(j.x - f.x, j.z - f.z)
                    : hjem.r;
            drei(f, dt, 6);
        }
        this.kokka.f.gjor = L(KOKKA, j.x, j.z) > 5 ? 'baere' : null;
        const a = this.astrid.f;
        if (this.rom === ROM.vielse)
            Object.assign(a, {
                x: BRUDEBUR.x,
                z: BRUDEBUR.z,
                y: s.gulv(BRUDEBUR.x, BRUDEBUR.z) + 0.34,
            });
        a.gjor =
            this.seier > FRI
                ? 'juble'
                : this.intro === -1 && this.seier < 0 && t % 6 < 2
                  ? 'vinke'
                  : null;
        if (this.hest) {
            this.hest.ser =
                klem(vinkel(this.hest.r, Math.atan2(j.x - HESTEN.x, j.z - HESTEN.z)), -0.7, 0.7) *
                (L(HESTEN, j.x, j.z) < 10 ? 1 : 0.2);
            this.hest.fart = 0;
            this.hest.lev(dt, null);
        }
        this.trollet(dt);
        // Neste natt danser han fortsatt.
        if (
            this.omkamp &&
            !this.brudgom &&
            this.seier < 0 &&
            this.rom === ROM.vielse &&
            !this.gommen
        )
            this.reiser(VIELSEN);
        this.brudgommen(dt);
    }
    private rundt = 0;
    private stirrer = 0;
    private taletid: Record<string, number> = {};
    /** Den samme sier ikke noe igjen før det har gått litt tid. */
    private sier(id: string, l: string[], p: P, opp = 2.5, hvert = 7) {
        if (this.s.naa - (this.taletid[id] ?? -99) < hvert) return;
        this.taletid[id] = this.s.naa;
        const n = (this.taletid[`${id}#`] = (this.taletid[`${id}#`] ?? -1) + 1);
        this.rop(l[n % l.length], p, opp);
    }

    /* ---------- dørene ---------- */
    private apen(id: number) {
        return !!this.h?.porter.find((p) => p.id === id)?.aapen;
    }
    private apneStraks(id: number) {
        const p = this.h?.porter.find((q) => q.id === id);
        if (!p) return;
        p.aapen = true;
        this.scene!.aapne(id, true);
    }
    /** Døra går opp, for deg eller for en du er sammen med. */
    aapne(id: number, fraAndre = false, foer = false) {
        const { s, h, scene } = this;
        if (!h || !scene || this.apen(id)) return;
        huskPort(s.sp, h.fro, id);
        if (!fraAndre) s.nett?.si(['port', id], true);
        if (id === DOR.brud) this.sover = true;
        if (foer) return this.apneStraks(id);
        const p = h.porter.find((q) => q.id === id)!,
            v = klem(1.3 - L(p, s.jeg.x, s.jeg.z) / 30, 0.15, 1);
        scene.aapne(id);
        p.aapen = true;
        lyd('skatt', 0.6);
        lyd('stein', v);
        s.kamera.stot(0.14 * v);
        for (let i = 0; i < 4; i++)
            this.om(0.3 + i * 0.35, () => {
                const u = (Math.random() - 0.5) * p.bred * 2;
                s.effekter.sprut(
                    p.x + Math.cos(p.r) * u,
                    s.gulv(p.x, p.z) + 0.3,
                    p.z - Math.sin(p.r) * u,
                    10,
                    FEST,
                    {
                        fart: 2.2,
                        opp: 3,
                        s: 0.16,
                        glo: true,
                    }
                );
            });
        s.tavle.endret();
        s.nett?.lagre();
    }

    /* ---------- takta ---------- */
    private poeng = 0;
    private rekke = 0;
    private sistSlag = -9;
    /** Det siste slaget ditt, og hvor mye det er verdt mot brudgommen. */
    private faktor = 1;
    private get paaGulvet() {
        const j = this.s.jeg;
        return !!this.scene && L(GULVET, j.x, j.z) < GULVET.r + 1.4;
    }
    /** Danser du nå? Da er slagknappen et dansetrinn. */
    get danser() {
        return this.paaGulvet && this.stirrer <= 0 && this.apen(DOR.sal) && !this.laerer;
    }
    private get kjemper() {
        return this.intro === -1 && this.seier < 0 && !!this.gommen;
    }
    private bedom(): Treffer {
        return traff(avstandTilSlag(this.fele.slag, this.fele.bpm));
    }
    /** Eleven trykket på slagknappen. Svarer ja når trykket er brukt opp her. */
    slag(holdt = false) {
        const { s, scene } = this;
        if (!scene) return false;
        // Fela spilles på strengene i fossen, ikke med slagknappen.
        if (this.laerer) return true;
        // En finger ligger på knappen i mange bilder. Ett trykk er likevel bare ett dansetrinn.
        if (holdt && this.danser) return true;
        if (this.kjemper) {
            const t = this.bedom();
            this.rekke = t === 'utenfor' ? 0 : this.rekke + 1;
            this.faktor = taktfaktor(t, this.rekke);
            scene.slo(t !== 'utenfor');
            return false;
        }
        if (!this.danser) return this.rom === ROM.sal || this.rom === ROM.brud;
        // Et trykk til på det samme slaget teller ikke.
        const nr = Math.round(this.fele.slag);
        if (nr === this.sistSlag || (this.poeng >= DANSEMAAL && !this.apen(DOR.kjokken)))
            return true;
        this.sistSlag = nr;
        this.trinn(this.bedom());
        s.tavle.endret();
        return true;
    }
    /** Vises brudgommen fram? Da er livet hans i veien for bildet. */
    get film() {
        return this.intro === 1;
    }
    /** Hvor mye slaget ditt er verdt mot det du treffer. */
    verdt(k: Kryp) {
        if (k.verv !== 'brud') return 1;
        const { s } = this,
            f = this.faktor,
            y = s.gulv(k.x, k.z);
        if (f > 1) {
            if (this.rekke > 1)
                s.tall.vis(
                    `I takt! ${this.rekke}`,
                    s.jeg.x,
                    s.jeg.y + 2.7,
                    s.jeg.z,
                    'ord',
                    1 + Math.min(this.rekke, 10) * 0.07,
                    0.8
                );
            this.fele.strok(this.rekke, 0.28);
            s.effekter.sprut(k.x, y + 2, k.z, 12, FEST, { fart: 5, opp: 4, s: 0.16, glo: true });
        } else this.hint('Slå når ringen treffer føttene dine!');
        return f;
    }
    private hinttid = -99;
    private hint(tekst: string) {
        const { s } = this;
        if (s.naa - this.hinttid < 9) return;
        this.hinttid = s.naa;
        s.tavle.si(tekst);
    }
    private trinn(t: Treffer) {
        const { s, scene } = this,
            j = s.jeg,
            godt = t !== 'utenfor',
            ferdig = this.apen(DOR.kjokken);
        scene!.slo(godt);
        this.rekke = godt ? this.rekke + 1 : 0;
        if (godt) {
            s.kropp.kastOpp(t === 'midt' ? 5.2 : 4);
            j.vilR = j.r + (this.rekke % 2 ? 2.4 : -2.4);
            lyd('dunk', 0.35);
            lyd('plukk', 0.5, this.rekke % 8);
            s.effekter.sprut(j.x, j.y + 0.3, j.z, t === 'midt' ? 14 : 7, FEST, {
                fart: 3.4,
                opp: 3.4,
                s: 0.15,
                glo: true,
            });
        } else {
            lyd('snubl', 0.5);
            j.kvetsj = 0.25;
            this.sier('bom', ROPER.dansebom, this.dansere[1].f, 2.4, 3);
        }
        if (ferdig) return this.hvile();
        this.poeng = dansepoeng(this.poeng, t);
        s.tall.vis(
            godt ? `${this.poeng} av ${DANSEMAAL}` : 'Utenfor!',
            j.x,
            j.y + 2.7,
            j.z,
            'ord',
            godt ? 1.3 : 1,
            0.8
        );
        if (this.poeng < DANSEMAAL) return;
        // De tror på deg. Hele salen jubler.
        this.rekke = 0;
        lyd('seier', 0.8);
        this.rop(ROPER.danset[0], this.dansere[0].f, 2.6, 1.3);
        this.om(1.2, () => this.rop(ROPER.danset[1], this.dansere[3].f, 2.6));
        for (let i = 0; i < 6; i++)
            s.effekter.sprut(
                SALEN.x + Math.sin(i) * 5,
                s.gulv(SALEN.x, SALEN.z) + 3,
                SALEN.z + Math.cos(i) * 5,
                16,
                FEST,
                { fart: 4, opp: 5, s: 0.2, liv: 1.4 }
            );
        this.om(0.8, () => this.aapne(DOR.kjokken));
        this.om(1.3, () => this.aapne(DOR.foss));
    }
    /** Etter bryllupet er dansen bare gøy, og du blir uthvilt av den. Flere på gulvet gir mer. */
    private hvile() {
        const { s } = this;
        if (this.rekke < 8 || this.rekke % 8) return;
        const med = [...(s.nett?.andre.liste.values() ?? [])].filter(
                (a) => L(GULVET, a.f.x, a.f.z) < GULVET.r + 2
            ).length,
            g = s.sp.gjort;
        g.hvile = Math.min(HVILEMAKS, (g.hvile ?? 0) + HVILE * (1 + Math.min(med, 4)));
        s.tavle.si(
            med ? 'Så gøy å danse sammen! Du er uthvilt.' : 'Dansen gjør godt. Du er uthvilt.',
            'god'
        );
        s.sp.liv = Math.max(s.sp.liv, Math.min(100, s.sp.liv + 20));
        s.tavle.endret();
    }

    /* ---------- det du kan gjøre ---------- */
    private tatt = BLOMSTER.map(() => false);
    private kaketid = 0;
    /** Slagknappen har noe å si her, selv uten en fiende. */
    get iTakt() {
        return this.danser;
    }
    bruk(): Bruk {
        const { s, scene } = this,
            j = s.jeg;
        if (!scene || this.kaketid > 0 || this.intro === 1) return null;
        const ved = (p: P, d: number) => L(p, j.x, j.z) < d,
            med = (p: P, tekst: string, gjor: () => void): Bruk => ({
                tekst,
                gjor: () => {
                    s.vendMot(p);
                    gjor();
                },
            });
        if (!this.apen(DOR.sal) && ved(DORVAKT, 3.4))
            return med(DORVAKT, 'Vis halen', () => this.visHalen());
        if (ved(KAKA, 2.2) && !this.laerer) return med(KAKA, 'Spis kake', () => this.spisKake());
        const b = BLOMSTER.findIndex((p, i) => !this.tatt[i] && ved(p, 2.1));
        if (b >= 0)
            return med(BLOMSTER[b], 'Plukk draumeblom', () => {
                if (!this.faa('draumeblom', 1)) return;
                this.tatt[b] = true;
                scene.blomst(b, false);
                s.effekter.sprut(
                    BLOMSTER[b].x,
                    s.gulv(BLOMSTER[b].x, BLOMSTER[b].z) + 0.8,
                    BLOMSTER[b].z,
                    14,
                    ['#c4adff', '#fff0a8'],
                    { fart: 2, opp: 3, s: 0.16, glo: true }
                );
                if (this.tatt.filter(Boolean).length === 1)
                    this.sier('kokka', [ROPER.kokka[1]], this.kokka.f, 2.5, 0);
            });
        if (ved(GRYNSEKK, 2.3) && antall(s.sp.sekk, 'gryn') < 2)
            return med(
                GRYNSEKK,
                'Ta gryn',
                () => void this.faa('gryn', 2 - antall(s.sp.sekk, 'gryn'))
            );
        if (ved(GRYTA, 2.6)) return med(GRYTA, 'Kok i gryta', () => s.vindu('gryte'));
        if (ved(KVAEN, 2.6) && !this.har('kvae'))
            return med(KVAEN, 'Ta kvae', () => void this.faa('kvae', 1));
        if (ved(HESTEN, 3) && antall(s.sp.sekk, 'hestehaar') < 3)
            return med(HESTEN, 'Spør om et hårstrå', () => this.nappHest());
        if (ved(BENKEN, 2.7))
            return med(BENKEN, 'Bruk arbeidsbenken', () => s.vindu('arbeidsbenk'));
        if (ved(GRIMEN, 3.4) && !this.laerer)
            return med(
                GRIMEN,
                this.har('felestreng') && !this.kan
                    ? 'Gi ham strengen'
                    : this.streng && !this.kan
                      ? 'Lær slåtten'
                      : 'Snakk med Fossegrimen',
                () => this.grimen()
            );
        const t = this.sover ? SOVEPLASS : VAKTA;
        if (!this.sover && ved(t, 4.4))
            return med(t, this.har('sovegrot') ? 'Gi trollet grøt' : 'Snakk med trollet', () =>
                this.mat()
            );
        if (!this.vaaken && !this.leser && !this.etterpaa && ved(ASTRID, 4))
            return med(ASTRID, 'Vis henne brevet', () => this.brevet());
        if (!this.omkamp && this.seier > 6.5 && ved(BRUDEBUR, 4.2) && s.hule!.tatt.has('kH'))
            return med(BRUDEBUR, 'Ta Astrid med ut', () => s.perpost.ut());
        if (ved(KOKKA, 2.6))
            return med(KOKKA, 'Snakk med Gro', () =>
                this.sier('kokka', ROPER.kokka, this.kokka.f, 2.5, 1.5)
            );
        return null;
    }
    private visHalen() {
        const { s } = this,
            j = s.jeg;
        j.vilR = Math.atan2(j.x - DORVAKT.x, j.z - DORVAKT.z);
        if (!this.har('falskhale')) {
            lyd('varsel');
            this.rop(ROPER.vakt[1], DORVAKT, 2.6, 1.4);
            s.trygg = Math.max(s.trygg, 2);
            this.om(1.3, () => {
                lyd('hardt', 0.8);
                s.gaaUt();
                s.kropp.kastOpp(9);
                s.tavle.si('Du må ha en hale. Lag en på arbeidsbenken.', 'varsel');
            });
            return;
        }
        this.halesving = 2.2;
        lyd('fro', 0.7);
        this.om(0.9, () => this.rop(ROPER.vakt[2], DORVAKT, 2.6));
        this.om(1.7, () => this.aapne(DOR.sal));
    }
    private halesving = 0;
    private spisKake() {
        const { s } = this;
        this.kaketid = 4.6;
        s.jeg.spiser = 1;
        lyd('spis', 1);
        this.om(0.8, () => this.tanke(ROPER.kake[0]));
        this.om(2.4, () => this.rop(ROPER.kake[1], this.dansere[2].f, 2.5));
    }
    /** Kaka danser med deg. */
    private kakedans(dt: number) {
        const { s } = this,
            j = s.jeg;
        if (this.kaketid <= 0) return;
        const foer = Math.floor(this.kaketid * 2.6);
        this.kaketid -= dt;
        j.gjor = 'juble';
        j.vilR += dt * 7;
        if (Math.floor(this.kaketid * 2.6) !== foer && this.kaketid < 3.8) {
            const v = Math.random() * 6.28;
            s.kropp.kastOpp(5);
            s.kropp.dytt(Math.sin(v) * 5, Math.cos(v) * 5);
            lyd('sprett', 0.5);
            s.effekter.sprut(j.x, j.y + 1, j.z, 8, ['#fffaf0', '#d8263c'], {
                fart: 3,
                opp: 4,
                s: 0.16,
            });
        }
        if (this.kaketid > 0) return;
        j.gjor = null;
        s.usaarbar = 0;
        s.skadet(12, j.x, j.z, 0);
        s.tavle.si('Ikke spis noe i berget!', 'varsel');
    }
    private nappHest() {
        if (!this.faa('hestehaar', 1)) return;
        this.sier('hest', ROPER.hest, HESTEN, 3, 0);
        lyd('hopp', 0.6);
        this.s.effekter.sprut(
            HESTEN.x,
            this.s.gulv(HESTEN.x, HESTEN.z) + 1.6,
            HESTEN.z,
            8,
            ['#f5ead2', '#dcc79c'],
            { fart: 2, opp: 3, s: 0.12 }
        );
    }

    /* ---------- trollet foran brudekammeret ---------- */
    private sover = false;
    private grot = -1;
    private mat() {
        const { s } = this;
        if (!this.har('sovegrot')) {
            lyd('brol', 0.5);
            return this.sier('troll', ROPER.troll.slice(0, 2), VAKTA, 4, 1.5);
        }
        this.bruker('sovegrot');
        this.grot = 0;
        s.trygg = Math.max(s.trygg, 2);
        this.rop(ROPER.troll[2], VAKTA, 4.2, 1.8);
        lyd('brol', 0.7);
    }
    private snork = 0;
    private trollet(dt: number) {
        const { s } = this,
            q = this.troll!;
        const { k } = q;
        if (this.grot >= 0) {
            const foer = this.grot,
                t = (this.grot += dt),
                ved = (u: number) => foer < u && t >= u;
            if (ved(0.6) || ved(1.1) || ved(1.6)) {
                lyd('spis', 1);
                s.effekter.sprut(k.x, s.gulv(k.x, k.z) + 2, k.z + 1, 10, ['#fbeecb', '#ffd34d'], {
                    fart: 3,
                    opp: 3,
                    s: 0.2,
                });
            }
            k.t = t < 2.4 ? 'spis' : 'jag';
            if (ved(2.4)) this.rop(ROPER.troll[3], k, 4);
            const u = jevn(t, 2.8, 4.6);
            k.x = VAKTA.x + (SOVEPLASS.x - VAKTA.x) * u;
            k.z = VAKTA.z + (SOVEPLASS.z - VAKTA.z) * u;
            k.r = u > 0 && u < 1 ? 1.4 : k.r;
            k.fart = u > 0 && u < 1 ? 0.6 : 0;
            q.v.fase += dt * 3;
            if (ved(4.7)) {
                k.r = SOVEPLASS.r;
                k.fart = 0;
                lyd('dunk', 1);
                s.kamera.stot(0.35);
                s.effekter.sprut(k.x, s.gulv(k.x, k.z) + 0.2, k.z, 26, STOV, {
                    fart: 5,
                    opp: 3,
                    s: 0.4,
                });
                this.aapne(DOR.brud);
                this.grot = -1;
            }
        }
        if (this.sover && this.grot < 0) {
            Object.assign(k, {
                x: SOVEPLASS.x,
                z: SOVEPLASS.z,
                r: SOVEPLASS.r,
                t: 'nede',
                fart: 0,
                tid: 1,
            });
            if ((this.snork -= dt) < 0 && L(k, s.jeg.x, s.jeg.z) < 22) {
                this.snork = 3.6;
                lyd('snork', 0.5);
                s.tall.vis('Zzz', k.x, s.gulv(k.x, k.z) + 2.6, k.z, 'ord', 1.3, 2);
            }
        }
        q.v.y = s.gulv(k.x, k.z);
    }

    /* ---------- Fossegrimen ---------- */
    /** Han har fått strengen, men du har ikke lært slåtten ennå. */
    private get streng() {
        return !!this.s.sp.gjort['bryllup:streng'];
    }
    /** `hor`: han spiller på strengene. `svar`: din tur. `spilt` er hvor langt den som spiller, har kommet. */
    private laerer: {
        nr: number;
        fase: 'hor' | 'svar';
        t: number;
        spilt: number;
        feil: number;
    } | null = null;
    private grimen() {
        const { s } = this;
        if (this.kan) return this.sier('grim', [ROPER.grim[4]], this.grim.f, 3, 1.5);
        if (!this.streng) {
            if (!this.har('felestreng'))
                return this.sier('grim', ROPER.grim.slice(0, 2), this.grim.f, 3, 1.5);
            this.bruker('felestreng');
            s.sp.gjort['bryllup:streng'] = 1;
            lyd('skatt', 0.7);
        }
        this.rop(ROPER.grim[2], this.grim.f, 3);
        s.kropp.stopp();
        this.laerer = { nr: 0, fase: 'hor', t: -2.8, spilt: 0, feil: 0 };
        this.seFossen();
        this.lytt(true);
        s.tavle.endret();
    }
    /** Sekunder mellom tonene når han lærer bort. */
    private readonly LAER = 0.56;
    /** Kameraet står foran fossen, så strengene fyller skjermen, også på en smal telefon. */
    private seFossen() {
        const { s } = this,
            c = s.kamera.c,
            t = Math.tan((c.fov * Math.PI) / 360),
            y = s.gulv(FOSS.x, FOSS.z),
            d = STRENG.z + Math.max(2.05 / t, 1.72 / (t * c.aspect)),
            fra = vedFossen(0, d),
            fram = {
                fra: new T.Vector3(fra.x, y + 2.7, fra.z),
                mot: new T.Vector3(FOSS.x, y + 2.35, FOSS.z),
            };
        s.kamera.fram = fram;
        this.viser = true;
        if (ROLIG.matches) s.kamera.klipp();
    }
    /** Fossegrimen vasser ut i fossen mens dere spiller, og du går til side, så ingen står foran strengene. */
    private stillOpp(dt: number) {
        const { s } = this,
            f = this.grim.f,
            u = Math.min(1, dt * 2.6),
            til = this.laerer ? vedFossen(2.15, 1.7) : GRIMEN;
        f.x += (til.x - f.x) * u;
        f.z += (til.z - f.z) * u;
        f.y = s.gulv(f.x, f.z);
        if (!this.laerer) return;
        const p = vedFossen(-2.3, 2.9),
            j = s.jeg;
        j.x += (p.x - j.x) * u;
        j.z += (p.z - j.z) * u;
        j.y = s.gulv(j.x, j.z);
        j.vilR = Math.atan2(FOSS.x - j.x, FOSS.z - j.z);
    }
    private sluttLaere() {
        this.laerer = null;
        this.lytt(false);
        this.slippKamera();
        this.s.tavle.endret();
    }
    private laering(dt: number) {
        const q = this.laerer,
            { s } = this;
        this.stillOpp(dt);
        this.scene!.strenger.steg(
            dt,
            !!q,
            // Nøler du, eller har du bommet et par ganger, lokker den neste strengen på deg.
            q?.fase === 'svar' && q.t > (q.feil > 1 ? 0.7 : 4) ? VENDINGER[q.nr][q.spilt] : -1
        );
        if (!q) return;
        // Går du, er timen over. Han begynner gjerne igjen.
        const { gaa } = s.styring;
        if (q.t > -1.6 && Math.hypot(gaa.x, gaa.y) > 0.3) return this.sluttLaere();
        this.seFossen();
        const fasit = VENDINGER[q.nr];
        q.t += dt;
        if (q.fase === 'svar') return;
        while (q.spilt < fasit.length && q.t >= q.spilt * this.LAER) this.slaaAn(fasit[q.spilt++]);
        if (q.t < fasit.length * this.LAER + 0.25) return;
        q.fase = 'svar';
        q.t = q.spilt = 0;
        const p = vedFossen(0, STRENG.z + 0.3),
            y = s.gulv(FOSS.x, FOSS.z);
        s.tall.vis('Din tur!', p.x, y + 3.6, p.z, 'ord', 1.7, 0.9);
        if (matchMedia('(pointer: fine)').matches)
            for (let i = 0; i < STRENGER; i++) {
                const n = vedFossen(strengX(i), STRENG.z + 0.2);
                s.tall.vis(`${i + 1}`, n.x, y + 0.9, n.z, 'ord', 1.1, 3);
            }
        s.tavle.endret();
    }
    private slaaAn(i: number) {
        const { s } = this,
            p = vedFossen(strengX(i), STRENG.z + 0.2);
        this.fele.strok(i, 0.5);
        this.buer = 1;
        this.scene!.strenger.slaa(i);
        s.effekter.sprut(p.x, s.gulv(FOSS.x, FOSS.z) + 2.4, p.z, 8, ['#9ad8ff', '#ffffff'], {
            fart: 2.2,
            opp: 2.4,
            s: 0.12,
            glo: true,
        });
    }
    private buer = 0;
    /** Du slo an en streng, med finger, mus eller tallene på tastaturet. */
    anslag(i: number) {
        const q = this.laerer,
            { s } = this;
        if (q?.fase !== 'svar') return;
        this.slaaAn(i);
        q.t = 0;
        const svar = strengsvar(VENDINGER[q.nr], q.spilt, i);
        if (svar === 'riktig') return void q.spilt++;
        q.fase = 'hor';
        q.spilt = 0;
        s.tavle.endret();
        if (svar === 'feil') {
            q.feil++;
            q.t = -1.9;
            lyd('nei', 0.7);
            this.rop(ROPER.grim[3], this.grim.f, 3);
            return;
        }
        q.nr++;
        q.feil = 0;
        q.t = -1.5;
        lyd('fro', 0.8);
        const p = vedFossen(0, STRENG.z + 0.3),
            y = s.gulv(FOSS.x, FOSS.z);
        s.effekter.sprut(p.x, y + 2.4, p.z, 24, FEST, { fart: 4, opp: 4, s: 0.16, glo: true });
        s.tall.vis(`${q.nr} av ${VENDINGER.length}`, p.x, y + 3.6, p.z, 'ord', 1.5);
        if (q.nr < VENDINGER.length) return;
        // Du kan den! Alle strengene klinger, én etter én.
        this.lytt(false);
        q.nr = VENDINGER.length - 1;
        q.t = -99;
        s.sp.gjort['bryllup:grim'] = 1;
        s.lagre?.();
        for (let i = 0; i < STRENGER; i++) this.om(0.5 + i * 0.16, () => this.slaaAn(i));
        this.om(1.5, () => {
            lyd('seier', 0.8);
            this.sluttLaere();
            this.rop(ROPER.grim[4], this.grim.f, 3);
            this.kanskjeAapen();
        });
    }
    /** Mens han lærer deg slåtten, går trykk på strengene hit og ikke til spaken eller kameraet. */
    private lytter = false;
    private lytt(paa: boolean) {
        if (paa === this.lytter) return;
        this.lytter = paa;
        const m = paa ? 'addEventListener' : 'removeEventListener';
        window[m]('pointerdown', this.pek, true);
        window[m]('mousedown', this.pek, true);
        window[m]('keydown', this.tast as EventListener, true);
    }
    private pek = (e: Event) => {
        const { s } = this,
            { clientX, clientY, type } = e as MouseEvent;
        if ((e.target as Element).closest?.('button, a, input') || s.tavle.s.vindu) return;
        const r = s.tegner.domElement.getBoundingClientRect(),
            y = s.gulv(FOSS.x, FOSS.z),
            paaSkjermen = (i: number, h: number) => {
                const p = vedFossen(strengX(i), STRENG.z),
                    v = new T.Vector3(p.x, y + h, p.z).project(s.kamera.c);
                return {
                    x: r.left + ((v.x + 1) / 2) * r.width,
                    y: r.top + ((1 - v.y) / 2) * r.height,
                };
            };
        if (clientY > paaSkjermen(2, STRENG.bunn).y + 24 || clientY < paaSkjermen(2, STRENG.topp).y)
            return;
        const i = naermestStreng(
            Array.from({ length: STRENGER }, (_, n) => paaSkjermen(n, 2.4).x),
            clientX
        );
        if (i < 0) return;
        e.preventDefault();
        e.stopPropagation();
        if (type === 'pointerdown') this.anslag(i);
    };
    private tast = (e: KeyboardEvent) => {
        const n = +(/^(?:Digit|Numpad)([1-5])$/.exec(e.code)?.[1] ?? 0);
        if (!n || e.ctrlKey || e.metaKey || e.altKey || this.s.tavle.s.vindu) return;
        if ((e.target as Element).closest?.('input, textarea')) return;
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) this.anslag(n - 1);
    };

    /* ---------- Astrid ---------- */
    private leser = false;
    private vaaken = false;
    private brevet() {
        const { s } = this,
            f = this.astrid.f;
        this.leser = true;
        lyd('fro', 0.5);
        this.rop(ROPER.astrid[0], f, 2.4);
        s.trygg = Math.max(s.trygg, 9);
        this.om(2.9, () => {
            s.tall.vis(ROPER.astrid[1], f.x, f.y + 2.4, f.z, 'tale', 1.05, 2.6, f);
            s.effekter.sprut(f.x, f.y + 1.6, f.z, 26, ['#fff4d8', '#ffc766'], {
                fart: 1.6,
                opp: 3,
                s: 0.16,
                g: -0.4,
                liv: 1.6,
                glo: true,
                sprett: false,
            });
        });
        this.om(5.9, () => {
            this.vaaken = true;
            this.leser = false;
            lyd('skatt', 0.8);
            this.rop(ROPER.astrid[2], ASTRID, 2.5, 1.3);
            this.kanskjeAapen();
            s.tavle.endret();
        });
        this.om(8.9, () => this.rop(ROPER.astrid[3], ASTRID, 2.5));
    }
    /** Døra til vielsen går opp når Astrid er våken og Fossegrimen har lovet å spille. */
    private kanskjeAapen() {
        if (!this.vaaken || this.apen(DOR.vielse)) return;
        if (this.kan) this.om(2.4, () => this.aapne(DOR.vielse));
        else this.om(2.8, () => this.tanke('Fossegrimen må spille for meg først.'));
    }

    /* ---------- vielsen ---------- */
    /** 0: ikke møtt, 1: vises fram, -1: kampen er i gang. */
    private intro = 0;
    private introtid = 0;
    private del = 0;
    private forrige = '';
    private omkamp = false;
    /** Sekunder siden han ble slått, eller -1. */
    private seier = -1;
    private get gommen(): Kryp | undefined {
        return this.s.fiender.liste.find((k) => k.verv === 'brud' && k.t !== 'dod');
    }
    private vielsen(dt: number, dt0: number) {
        const { s } = this,
            k = this.gommen,
            j = s.jeg;
        if (this.seier >= 0) this.seier += dt;
        if (!k) return;
        if (this.intro === 0 && L(VIELSEN, j.x, j.z) < 15 && s.nede <= 0) {
            this.intro = 1;
            this.introtid = 0;
            this.fele.stopp();
            s.trygg = Math.max(s.trygg, 9.4);
            const y = s.gulv(k.x, k.z);
            this.vis(
                { x: k.x + 7.5, y: y + 2.7, z: k.z + 11 },
                { x: k.x - 0.4, y: y + 2.5, z: k.z - 3 }
            );
        }
        if (this.intro === 1) {
            const foer = this.introtid,
                t = (this.introtid += dt0),
                ved = (u: number) => foer < u && t >= u,
                kjent = this.sett.has(99);
            if (!s.fiender.speiler) {
                Object.assign(k, { t: 'pust', tid: 0.3, vx: 0, vz: 0, neste: 1.6 });
                k.r +=
                    vinkel(k.r, t > 3 ? Math.atan2(j.x - k.x, j.z - k.z) : 0) * Math.min(1, dt * 5);
            }
            // Den som har sett det før, slipper rett til.
            if (kjent && t < 6.8) this.introtid = 6.8;
            if (!kjent) {
                if (ved(0.7)) this.rop(ROPER.vielse[0], k, 5, 1.3);
                if (ved(2.8)) {
                    s.tall.vis(ROPER.vielse[1], j.x, j.y + 2.6, j.z, 'tale rop', 1.9, 1.6, j);
                    villyd(s, 'rop', j.x, j.z, 1, 90);
                    s.jeg.gjor = 'peke';
                    // Da vil du se deg selv, fra siden så halen er med.
                    const u = Math.atan2(k.x - j.x, k.z - j.z);
                    j.vilR = u;
                    this.vis(
                        {
                            x: j.x + Math.sin(u + 1.05) * 4.4,
                            y: j.y + 1.7,
                            z: j.z + Math.cos(u + 1.05) * 4.4,
                        },
                        { x: j.x, y: j.y + 1.15, z: j.z }
                    );
                }
                if (ved(4)) {
                    // Akkurat da faller halen av.
                    this.halelos = true;
                    this.mistet = {
                        x: j.x - Math.sin(j.r) * 0.35,
                        y: j.y,
                        z: j.z - Math.cos(j.r) * 0.35,
                        r: j.r,
                        t: 0,
                    };
                    lyd('snubl', 0.8);
                    s.effekter.sprut(j.x, j.y + 0.7, j.z, 18, ['#c98a4e', '#5b3524'], {
                        fart: 4,
                        opp: 5,
                        s: 0.2,
                    });
                }
                if (ved(5.1)) {
                    const y = s.gulv(k.x, k.z);
                    this.vis(
                        { x: k.x + 3, y: y + 2.4, z: k.z + 9 },
                        { x: k.x, y: y + 2.8, z: k.z }
                    );
                    this.rop(ROPER.vielse[2], k, 5, 1.5);
                    lyd('brol', 0.8);
                }
            }
            if (ved(7)) s.tall.vis(ROPER.vielse[3], j.x, j.y + 2.6, j.z, 'tale rop', 1.5, 1.6, j);
            if (ved(7.6)) this.fele.begynn(TEMPO.kamp[0]);
            if (t > 8.2) {
                this.intro = -1;
                this.sett.add(99);
                this.halelos = true;
                s.jeg.gjor = null;
                this.slippKamera();
                this.hinttid = -99;
                this.hint('Slå når ringen treffer føttene dine!');
                s.tavle.endret();
            }
            return;
        }
        if (this.intro !== -1) return;
        // Varslene hans slutter alltid på et slag, så du kan danse unna.
        if (!s.fiender.speiler && k.t === 'varsel' && this.forrige !== 'varsel')
            k.tid = paaSlaget(k.tid, this.fele.slag, this.fele.bpm);
        this.forrige = k.t;
        const n = kampdel(k.liv, k.maks);
        if (n <= this.del) return;
        this.del = n;
        this.fele.fortere(TEMPO.kamp[n]);
        this.rop(ROPER.fortere[n - 1], k, 5.2, 1.4 + n * 0.4);
        lyd('brol', 0.8);
        s.kamera.stot(0.4);
        s.smellring.vis(k.x, s.gulv(k.x, k.z) + 0.12, k.z, 9);
    }
    private halelos = false;
    private mistet: { x: number; y: number; z: number; r: number; t: number } | null = null;
    /** Brudgommen har mistet pusten. Men føttene hans gir seg ikke. */
    falt(p: P) {
        const { s, scene } = this;
        if (!scene || this.seier >= 0) return;
        this.seier = 0;
        this.intro = -1;
        this.slippKamera();
        this.fele.fortere(TEMPO.dans);
        ta(s.sp.sekk, 'falskhale');
        s.trygg = Math.max(s.trygg, 7);
        // Han reiser seg igjen. Ikke fordi han vil, men fordi føttene hans gjør det.
        const j = s.jeg,
            v = Math.atan2(j.x - VIELSEN.x, j.z - VIELSEN.z),
            gulv = s.gulv(VIELSEN.x, VIELSEN.z);
        this.om(0.7, () => {
            this.reiser(p);
            lyd('puff', 0.8);
            s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 1, p.z, 40, FEST, {
                fart: 6,
                opp: 5,
                s: 0.24,
                glo: true,
            });
            this.vis(
                { x: VIELSEN.x + Math.sin(v) * 12, y: gulv + 4.2, z: VIELSEN.z + Math.cos(v) * 12 },
                { x: VIELSEN.x, y: gulv + 2.2, z: VIELSEN.z },
                0.68
            );
        });
        this.om(1.1, () => this.rop(ROPER.slutt[0], this.brudgom!.k, 5, 1.4));
        if (this.omkamp) this.om(3.8, () => this.slippKamera());
        else {
            const q = BRUDEBUR,
                y = s.gulv(q.x, q.z);
            this.om(3.8, () =>
                this.vis({ x: q.x + 4.6, y: y + 2.5, z: q.z + 4.8 }, { x: q.x, y: y + 1.7, z: q.z })
            );
            this.om(FRI, () => {
                lyd('knus', 0.8);
                lyd('fro', 0.9);
                s.effekter.sprut(q.x, y + 2, q.z, 60, FEST, {
                    fart: 7,
                    opp: 6,
                    s: 0.24,
                    liv: 1.4,
                    glo: true,
                });
            });
            this.om(5.1, () => this.rop(ROPER.slutt[1], q, 3, 1.3));
            this.om(7, () => this.slippKamera());
        }
        if (videre(s.sp, TRINN.hjem)) {
            s.lagre?.();
            s.nett?.lagre();
        }
        s.tavle.endret();
    }

    /* ---------- hvert bilde ---------- */
    /** Der du ikke kan gå. */
    skyvUt(f: (x: number, z: number, m: number) => void) {
        if (!this.scene) return;
        for (const p of BORD)
            for (const u of [-1.7, 0, 1.7])
                f(p.x + Math.cos(p.r) * u, p.z - Math.sin(p.r) * u, 1.25);
        for (const p of [GRYTA, BENKEN, ...TOPP]) f(p.x, p.z, 0.95);
        f(KAKA.x, KAKA.z, 0.6);
        f(FOSS.x, FOSS.z, 3);
        f(HESTEN.x, HESTEN.z, 1.2);
        f(SPEILET.x, SPEILET.z, 0.75);
        f(BRUDEKISTA.x, BRUDEKISTA.z, 1);
        const t = this.troll?.k;
        if (t) f(t.x, t.z, 1.5);
        for (const p of [DORVAKT, KOKKA, GRIMEN, SPILLEMANN]) f(p.x, p.z, 0.55);
        if (!this.vaaken && !this.etterpaa) f(ASTRID.x, ASTRID.z, 0.6);
    }
    get gjoremaal(): { tekst: string; om: string; har: number; av: number } | null {
        if (!this.scene) return null;
        const { s, rom } = this,
            r = (tekst: string, om = '', har = 0, av = 1) => ({ tekst, om, har, av });
        if (this.laerer)
            return this.laerer.fase === 'hor'
                ? r('Hør på fela', 'Så gjør du som han', this.laerer.nr, VENDINGER.length)
                : r('Spill de samme strengene', '', this.laerer.nr, VENDINGER.length);
        if (this.seier >= 0 && !this.omkamp)
            return s.hule!.tatt.has('kH') ? r('Ta Astrid med ut') : r('Åpne den store kista');
        if (rom === ROM.vielse && this.gommen)
            return r('Slå brudgommen i takt', 'Slå når ringen treffer føttene dine.');
        if (this.etterpaa) return r('Dans så mye du vil', 'Du blir uthvilt av det.');
        if (!this.apen(DOR.sal))
            return this.har('falskhale')
                ? r('Vis halen til Halvard')
                : r('Du trenger en hale', '1 tau og 1 skinn');
        if (!this.apen(DOR.kjokken))
            return r(
                'Dans! Slå på takta.',
                'Når ringen treffer føttene dine',
                this.poeng,
                DANSEMAAL
            );
        // De to oppgavene kan tas i den rekkefølgen du vil. Rommet du er i, går foran.
        const n = (t: Tingen) => antall(s.sp.sekk, t),
            grot = () =>
                this.grot >= 0
                    ? r('Vent til trollet har spist')
                    : this.har('sovegrot')
                      ? r('Gi grøten til trollet')
                      : n('gryn') < 2
                        ? r(
                              'Ta gryn fra sekken på kjøkkenet',
                              'Du skal koke sovegrøt',
                              n('gryn'),
                              2
                          )
                        : n('draumeblom') < 2
                          ? r(
                                'Plukk draumeblom på kjøkkenet',
                                'Du skal koke sovegrøt',
                                n('draumeblom'),
                                2
                            )
                          : r('Kok sovegrøt i gryta'),
            fela = () =>
                this.streng
                    ? r('Lær slåtten av Fossegrimen')
                    : this.har('felestreng')
                      ? r('Gi strengen til Fossegrimen')
                      : n('hestehaar') < 3
                        ? r('Spør hesten om hår', 'Du skal lage en felestreng', n('hestehaar'), 3)
                        : n('kvae') < 1
                          ? r('Ta kvae fra rota ved fossen')
                          : r('Lag en felestreng på benken');
        if (
            !this.kan &&
            (rom === ROM.foss || this.sover) &&
            (this.vaaken || rom === ROM.foss || !this.sover)
        )
            return fela();
        if (!this.sover) return grot();
        if (!this.vaaken) return r('Vis brevet til Astrid');
        return this.kan ? r('Stopp bryllupet!') : fela();
    }
    steg(dt: number, dt0: number) {
        const { s, h, scene } = this;
        if (!h || !scene) return;
        const naa = this.kommer;
        this.kommer = [];
        for (const k of naa) {
            if ((k.om -= dt) > 0) this.kommer.push(k);
            else k.gjor();
        }
        // En av dem kan ha tatt deg ut herfra.
        if (this.scene !== scene) return;
        const j = s.jeg,
            q = romVed(h, j.x, j.z);
        if (q.i !== this.rom && L(q, j.x, j.z) < q.r) {
            this.rom = q.i;
            const t = ROMTEKST[q.i];
            if (!this.sett.has(q.i) && !this.etterpaa) {
                if (t) s.tavle.nyttSted(...t);
                if (q.i === ROM.sal) {
                    this.stirrer = 5.4;
                    lyd('snubl', 0.5);
                    [0, 2, 4].forEach((n, i) =>
                        this.om(0.5 + i * 1.6, () =>
                            this.rop(ROPER.stirrer[i], this.dansere[n].f, 2.5)
                        )
                    );
                }
                if (q.i === ROM.kjokken) this.om(1.6, () => this.rop(ROPER.kokka[0], this.kokka.f));
                if (q.i === ROM.foss) this.om(1.6, () => this.rop(ROPER.grim[0], this.grim.f, 3));
            }
            this.sett.add(q.i);
            s.tavle.endret();
        }
        this.halesving = Math.max(0, this.halesving - dt);
        this.buer = Math.max(0, this.buer - dt * 2.4);
        // Fela høres best i salen, og er stille mens Fossegrimen lærer deg.
        const langt = Math.min(L(SALEN, j.x, j.z) - 12, this.intro ? 0 : 99),
            styrke = this.laerer
                ? 0
                : klem(1 - langt / 46, 0.12, 1) * (this.stirrer > 0 ? 0.12 : 1);
        this.fele.steg(dt0, styrke);
        this.leve(dt);
        this.laering(dt0);
        this.kakedans(dt);
        this.vielsen(dt, dt0);
        const kamp = this.intro === -1 && this.seier < 0;
        scene.ring(
            (this.danser && this.kaketid <= 0) || (kamp && this.kjemper)
                ? { x: j.x, z: j.z, y: s.gulv(j.x, j.z) }
                : null,
            this.fele.slag
        );
        scene.steg(dt, j, {
            slag: this.fele.slag,
            dans: this.stirrer > 0 ? 0.15 : 1,
            kamp:
                this.rom === ROM.vielse ? (this.intro === 1 && this.introtid < 7.6 ? 0.25 : 1) : 0,
            del: this.seier >= 0 ? 0 : this.del,
            bur: this.omkamp || this.seier > FRI ? 0 : 1 - this.del * 0.3,
            stoy: this.buer,
        });
        if (this.mistet) this.mistet.t += dt;
        const strok = this.fele.slag * Math.PI * 2;
        scene.spill(
            0,
            L(SPILLEMANN, j.x, j.z) < 34 ? this.spillemann.f : null,
            this.stirrer > 0 ? 0 : strok
        );
        const g = this.grim.f;
        scene.spill(
            1,
            L(GRIMEN, j.x, j.z) < 34 ? g : null,
            this.laerer ? this.buer * 5 : s.naa * 0.6,
            1.3
        );
        this.halene(scene);
    }
    private halene(scene: Bryllupsscene) {
        const { s } = this,
            j = s.jeg,
            l: Halen[] = [],
            takt = Math.sin(this.fele.slag * Math.PI),
            bak = (
                f: { x: number; y: number; z: number; r: number },
                stor: number,
                sving: number,
                slag: 0 | 1
            ) =>
                l.push({
                    x: f.x - Math.sin(f.r) * 0.17 * stor,
                    y: f.y + 0.82 * stor,
                    z: f.z - Math.cos(f.r) * 0.17 * stor,
                    r: f.r,
                    stor,
                    sving,
                    slag,
                });
        for (const [i, q] of this.personer.entries())
            if (q !== this.astrid && q !== this.grim && L(q.f, j.x, j.z) < 34)
                bak(q.f, q.f.stor, takt * 0.55 * (i % 2 ? 1 : -1), q.hale);
        if (this.har('falskhale') && !this.halelos)
            bak(
                j,
                1,
                this.halesving > 0
                    ? Math.sin(this.halesving * 14) * 0.9
                    : takt * 0.4 + klem(s.farten * 0.03, 0, 0.3),
                0
            );
        // Den falske halen din ligger igjen der den falt.
        const m = this.mistet;
        if (m)
            l.push({
                x: m.x,
                y: m.y + Math.max(0.62, 0.95 - m.t * m.t * 3),
                z: m.z,
                r: m.r + Math.min(m.t, 0.4) * 5,
                stor: 1,
                sving: 0,
                slag: 0,
            });
        scene.haleneTil(l);
    }
    /** Folk og fe tegnes sammen med resten av verden. */
    tegn() {
        if (!this.scene) return;
        const { s } = this,
            j = s.jeg;
        for (const q of this.personer) {
            if (q === this.astrid && this.omkamp) continue;
            if (L(q.f, j.x, j.z) < 40) s.folk.tegn(q.f);
        }
        this.stall?.tom();
        if (L(HESTEN, j.x, j.z) < 36) this.hest?.tegn(this.stall!, null, null);
        this.stall?.ferdig();
    }
    tegnTroll(flokk: Flokk) {
        if (this.scene && this.troll && L(this.troll.k, this.s.jeg.x, this.s.jeg.z) < 44)
            flokk.tegn(this.troll.k, this.troll.v);
        if (this.scene && this.brudgom) flokk.tegn(this.brudgom.k, this.brudgom.v);
    }
}
