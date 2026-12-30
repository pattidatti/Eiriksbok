// Oppdragene på Skogkanten, slik du ser dem: Gunnhild som kommer løpende, slepesporet til huset til Rusk, støvelen
// til Tiril, og den tomme gryta. Og folk som har en jobb til deg eller vet noe nytt, for her er det ingen
// oppslagstavle. Reglene og alt de sier, står i regler/skogfolk.ts, og modellene i scene/skogfolk.ts.
//
// Alt her er ditt eget. Bare edderkoppene ved treet deler dere, og dem tar hendelseslederen seg av.

import * as T from 'three';
import { lyd } from '../lyd';
import type { Naa } from '../maalene';
import { dagnummer } from '../regler/festninger';
import { STED, bakke } from '../regler/kart';
import type { Gest, Replikk } from '../regler/krims';
import type { Kryp } from '../regler/kryp';
import { VEVVAKT } from '../regler/scener';
import {
    DORA,
    HUSET,
    LONN,
    LOPER,
    LOPERTID,
    LYKTA,
    RUSK,
    SIER,
    SKOGKANTEN,
    SLEPET,
    SMAASPOR,
    STABELEN,
    TRAADER,
    TRINN,
    VEVET,
    iGang,
    jobbene,
    jobbtekst,
    kjent,
    misterStovelen,
    trinnet,
    ved,
    videre,
    type P,
    type Skogoppdrag,
} from '../regler/skogfolk';
import { maksLiv, paaOya } from '../regler/spiller';
import { klem } from '../regler/tall';
import { TING, antall, ta, type Tingen } from '../regler/ting';
import type { Oppdrag } from '../regler/verden';
import { drei, kle, nyFigur, type Figur } from '../scene/figur';
import { navngi, navnPaa, type Lapp } from '../scene/navnelapper';
import {
    Bakkespor,
    Ruskdukke,
    SKOGMODELLER,
    kurven,
    skogstoff,
    traadmodell,
} from '../scene/skogfolk';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';
import { vevvakta } from './forste';

const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    M = STED[SKOGKANTEN],
    /** Der gryta henger, og stabelen inne i basen der det også er kvae. */
    GRYTA = ved(-14, -4.5),
    STABEL2 = ved(13.5, -21),
    /** Der Gunnhild og Vetle står etterpå. */
    HJEMME: [P, P] = [ved(-4.6, -4.6), ved(-6.6, -2.4)],
    /** Så høyt henger Vetle, målt til føttene. */
    HENGER = 2.45,
    BRENNER = 1.5,
    FALLER = 0.62;
type Boer = { f: Figur; slag: string; rolle?: string; x: number; z: number };
type Taler = Figur | 'rusk';

export class Skogen {
    private s: Spill;
    private rot = new T.Group();
    private m: Partial<Record<keyof typeof SKOGMODELLER | 'traad0' | 'traad1' | 'traad2', T.Mesh>> =
        {};
    private mat: T.Material | null = null;
    private spor: Bakkespor[] = [];
    private rusk: Ruskdukke | null = null;
    private gunnhild: Figur;
    private vetle: Figur;
    private rusklapp: Lapp = {
        id: 'sk:rusk',
        navn: 'Rusk',
        rolle: 'Flyttet hjemmefra i går',
        x: RUSK.x,
        y: bakke(RUSK.x, RUSK.z) + 2.7,
        z: RUSK.z,
        langt: 50,
        sier: '',
    };
    constructor(s: Spill) {
        this.s = s;
        this.gunnhild = navngi(
            nyFigur({
                kjole: '#a8452f',
                bukse: '#4a4038',
                hud: '#ecb78e',
                haar: '#c9782e',
                hode: 'fletter',
                ansikt: 1,
            }),
            { id: 'sk:gunnhild', navn: 'Gunnhild', rolle: 'Hogger', langt: 60 }
        );
        this.gunnhild.holder = 'oks';
        this.vetle = navngi(
            nyFigur({
                kjole: '#3f6d52',
                bukse: '#4a4038',
                hud: '#f2c9a6',
                haar: '#6d4a2c',
                hode: 'skjegg',
                ansikt: 2,
            }),
            { id: 'sk:vetle', navn: 'Vetle', rolle: 'Hogger. Redd for høyder', langt: 60 }
        );
        this.vetle.helt = true;
    }
    private trinn(o: Skogoppdrag) {
        return trinnet(this.s.sp, o);
    }
    private har(t: Tingen) {
        return antall(this.s.sp.sekk, t) > 0;
    }
    /** Er du ute, i land og nær nok til at noe av dette kan skje? */
    private get her() {
        const { s } = this;
        return !s.hule && !paaOya(s.sp) && L(M, s.jeg) < 330;
    }

    /* ---------- folkene som bor her ---------- */
    private kjente = new WeakSet<Figur>();
    private get folk(): Boer[] {
        const { steder } = this.s.samfunn;
        if (steder.i !== SKOGKANTEN) return [];
        const kl = this.s.himmel.klokke,
            l = steder.liv.boere.filter((a) => steder.liv.ute(a, kl));
        for (const a of l) this.doep(a);
        return l;
    }
    /** Kokken heter Borgar, og den gamle ved langbordet heter Aslak. */
    private doep(a: Boer) {
        if (this.kjente.has(a.f)) return;
        this.kjente.add(a.f);
        const navn = navnPaa(a.f)!;
        if (a.rolle === 'kokk')
            navngi(a.f, { ...navn, id: 'sk:borgar', navn: 'Borgar', rolle: 'Kokk' });
        else if (a.slag === 'sitte' && L(a, M) > 10) {
            kle(a.f, {
                kjole: '#5d6b80',
                bukse: '#3f3a44',
                hud: '#e6b896',
                haar: '#eeeaf2',
                hode: 'skjegg',
                ansikt: 3,
            });
            navngi(a.f, { id: 'sk:aslak', navn: 'Aslak', rolle: 'Sitter og ser', langt: 24 });
        } else navngi(a.f, { ...navn, id: `sk:${a.rolle ?? a.slag}:${Math.round(a.x + a.z)}` });
    }
    private get borgar() {
        return this.folk.find((a) => a.rolle === 'kokk');
    }
    private get aslak() {
        return this.folk.find((a) => a.slag === 'sitte' && L(a, M) > 10);
    }

    /* ---------- det de sier ---------- */
    private ko: { hvem: Taler; tekst: string; gest: Gest; styrt: boolean }[] = [];
    private boble: { hvem: Taler; igjen: number; gest: Gest; styrt: boolean } | null = null;
    /** Sekunder siden noen sa noe viktig. Da roper ikke andre i munnen på dem. */
    private stille = 9;
    private get prater() {
        return !!this.boble || this.ko.length > 0;
    }
    private lapp(q: Taler) {
        return q === 'rusk' ? this.rusklapp : navnPaa(q);
    }
    private si(hvem: Taler, tekst: string, gest: Gest = null) {
        // De som bor her, har noe i hendene. Dem lar vi stå som de står.
        const styrt = hvem === this.gunnhild || hvem === this.vetle || hvem === 'rusk';
        this.ko.push({ hvem, tekst, gest, styrt });
    }
    private siAlt(l: readonly Replikk[]) {
        const folk: Record<string, Taler | undefined> = {
            gunnhild: this.gunnhild,
            vetle: this.vetle,
            rusk: 'rusk',
            aslak: this.aslak?.f,
            borgar: this.borgar?.f,
        };
        for (const [h, tekst, gest] of l) {
            const f = folk[h];
            if (f) this.si(f, tekst, gest ?? null);
        }
    }
    private nr = 0;
    private neste(l: readonly string[]) {
        return l[this.nr++ % l.length];
    }
    private snakk(dt: number) {
        const { s, boble: b } = this;
        this.stille += dt;
        if (b) {
            const l = this.lapp(b.hvem);
            this.stille = 0;
            if (b.styrt && b.hvem !== 'rusk') b.hvem.gjor = b.gest ?? 'prate';
            if ((b.igjen -= dt) <= 0 && l) l.sier = '';
            if (b.igjen > -0.2) return;
            if (b.styrt && b.hvem !== 'rusk') b.hvem.gjor = null;
            this.boble = null;
        }
        if (s.feiring.naa || s.tavle.s.sted || s.tavle.s.vindu) return;
        const n = this.ko.shift(),
            l = n && this.lapp(n.hvem);
        if (!n || !l) return;
        l.sier = n.tekst;
        this.boble = { ...n, igjen: 1.7 + n.tekst.length * 0.055 };
    }
    /** Det du selv tenker høyt. */
    private tenk(tekst: string, sek = 3.4) {
        const j = this.s.jeg;
        this.s.tall.vis(tekst, j.x, j.y + 2.5, j.z, 'tale', 1, sek);
    }

    /** Det som skal skje om litt. */
    private kommer: { om: number; gjor: () => void }[] = [];
    private om(sek: number, gjor: () => void) {
        this.kommer.push({ om: sek, gjor });
    }

    /* ---------- hvor langt du er ---------- */
    private sist: Skogoppdrag | null = null;
    /** Eleven valgte dette i oppdragsboka. */
    folg(o: Skogoppdrag) {
        this.sist = o;
    }
    private til(o: Skogoppdrag, trinn: number) {
        const { s } = this;
        if (!videre(s.sp, o, trinn)) return;
        this.sist = o;
        lyd('fro', 0.6);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    private betaling: { n: number; tid: number; kobber: number } | null = null;
    private belonn(o: Skogoppdrag, ting: [Tingen, number][], p: P) {
        const { s } = this,
            y = s.gulv(p.x, p.z) + 1.3;
        this.til(o, TRINN[o].ferdig);
        this.betaling = { n: 4, tid: 0.4, kobber: LONN[o] / 4 };
        for (const [t, n] of ting) s.slippTing(t, n, p.x, y, p.z);
        s.effekter.sprut(p.x, y, p.z, 24, ['#ffe27a', '#ffffff', '#9fdc7a'], {
            fart: 3.6,
            opp: 7,
            s: 0.16,
            liv: 1.3,
            glo: true,
        });
        lyd('seier', 0.7);
    }
    private betal(dt: number) {
        const b = this.betaling,
            { s } = this;
        if (!b || (b.tid -= dt) > 0) return;
        b.tid = 0.3;
        s.faPenger(Math.round(b.kobber), s.jeg.x, s.jeg.y + 1.2, s.jeg.z);
        if (!--b.n) this.betaling = null;
    }

    /* ---------- mål og pil ---------- */
    private benk(b: string): P {
        const q = this.s.samfunn.soner.find((z) => z.slag === 'benk' && z.benk === b);
        return q ?? M;
    }
    /** Det neste du skal gjøre i ett av oppdragene, eller null når du bare kan vente. */
    private skritt(
        o: Skogoppdrag
    ): { id: string; tekst: string; om?: string; ikon: Tingen; p: P & { y?: number } } | null {
        if (!iGang(this.s.sp, o)) return null;
        const t = this.trinn(o),
            har = (q: Tingen) => this.har(q),
            hengende = { ...VEVET, y: bakke(VEVET.x, VEVET.z) + 6 };
        if (o === 'vev') {
            if (t === TRINN.vev.los)
                return {
                    id: 'hjem',
                    tekst: 'Gå til bålet på Skogkanten',
                    ikon: 'fakkel',
                    p: HJEMME[0],
                };
            if (har('fakkel'))
                return {
                    id: 'brenn',
                    tekst: 'Brenn vevet, så Vetle kommer ned',
                    ikon: 'fakkel',
                    p: hengende,
                };
            return har('kvae')
                ? {
                      id: 'fakkel',
                      tekst: 'Lag en fakkel',
                      om: '2 tre og 1 kvae på arbeidsbenken',
                      ikon: 'fakkel',
                      p: this.benk('arbeidsbenk'),
                  }
                : {
                      id: 'kvae',
                      tekst: 'Lag en fakkel',
                      om: 'Skrap kvae av stokkene ved østporten',
                      ikon: 'kvae',
                      p: STABELEN,
                  };
        }
        if (o === 'dor') {
            if (t === TRINN.dor.spor)
                return {
                    id: 'spor',
                    tekst: 'Følg slepesporet ut porten',
                    ikon: 'tre',
                    p: this.videreISporet(),
                };
            return har('husdor')
                ? { id: 'heng', tekst: 'Heng opp døra til Rusk', ikon: 'husdor', p: DORA }
                : {
                      id: 'dor',
                      tekst: 'Lag en dør til Rusk',
                      om: '8 tre og 1 tau på arbeidsbenken',
                      ikon: 'husdor',
                      p: this.benk('arbeidsbenk'),
                  };
        }
        if (o === 'stovel') {
            if (t === TRINN.stovel.funnet) {
                const a = this.vist.size > 2 ? this.aslak : null;
                return a
                    ? {
                          id: 'aslak',
                          tekst: 'Vis støvelen til Aslak ved langbordet',
                          ikon: 'barnestovel',
                          p: { x: a.f.x, z: a.f.z },
                      }
                    : {
                          id: 'vis',
                          tekst: 'Vis støvelen til folk på Skogkanten',
                          ikon: 'barnestovel',
                          p: M,
                      };
            }
            if (t === TRINN.stovel.lykt)
                return har('barnelykt')
                    ? {
                          id: 'heng',
                          tekst: 'Heng lykta utenfor bjørneporten',
                          ikon: 'barnelykt',
                          p: LYKTA,
                      }
                    : {
                          id: 'lykt',
                          tekst: 'Lag en lykt til Tiril',
                          om: 'Støvelen, 1 krukke og 1 silke',
                          ikon: 'barnelykt',
                          p: this.benk('arbeidsbenk'),
                      };
            if (t === TRINN.stovel.spor)
                return {
                    id: 'fortell',
                    tekst: 'Fortell Aslak om de små sporene',
                    ikon: 'barnestovel',
                    p: this.aslak?.f ?? M,
                };
            return this.smaaspor
                ? {
                      id: 'se',
                      tekst: 'Se under lykta ved bjørneporten',
                      ikon: 'barnelykt',
                      p: LYKTA,
                  }
                : null;
        }
        return har('hoggergryte')
            ? { id: 'fyll', tekst: 'Hell maten i den store gryta', ikon: 'hoggergryte', p: GRYTA }
            : {
                  id: 'kok',
                  tekst: 'Kok hoggergryte til alle',
                  om: '4 kjøtt og 3 urter i gryta',
                  ikon: 'hoggergryte',
                  p: this.benk('gryte'),
              };
    }
    /** Det siste du gjorde noe med, er det pila viser vei til. Så de andre du har begynt på. */
    private get aktiv() {
        if (!this.her) return null;
        for (const o of [this.sist, 'vev', 'dor', 'stovel', 'gryte'] as const) {
            const q = o && this.skritt(o);
            if (q) return { o, ...q };
        }
        return null;
    }
    get punkt(): (P & { y?: number }) | null {
        return this.aktiv?.p ?? (this.loper > 0 ? this.gunnhild : null);
    }
    get maal(): Naa | null {
        const q = this.aktiv,
            m = (id: string, tekst: string, om: string, ikon: string): Naa => ({
                id: `skogen:${id}`,
                tekst,
                om,
                ikon,
                sted: 'skogen',
                har: 0,
                av: 1,
            });
        if (q) return m(`${q.o}:${q.id}`, q.tekst, q.om ?? '', q.ikon);
        return this.loper > 0 && this.her
            ? m('rop', 'Noen roper om hjelp!', '', 'tegn:folk')
            : null;
    }
    /** Et stykke foran deg i slepesporet. Sporet skal du følge med øynene, så pila er aldri langt fram. */
    private videreISporet(): P {
        const j = this.s.jeg;
        let n = 0;
        SLEPET.forEach((p, i) => {
            if (L(p, j) < L(SLEPET[n], j)) n = i;
        });
        return SLEPET[Math.min(SLEPET.length - 1, n + 1)];
    }

    /* ---------- 1. Gunnhild kommer løpende ---------- */
    private venter = 0;
    /** 0 er ikke her, og ellers hvor mange meter hun har løpt. */
    private loper = 0;
    private rop = 0;
    /** Når trådene tok fyr. Under null er de hele. */
    private brann = [-1, -1, -1];
    /** Sekunder siden Vetle falt ned, eller -1. */
    private falt = -1;
    private hjemme = false;
    private vevet(dt: number) {
        const { s, gunnhild: g, vetle: v } = this,
            j = s.jeg,
            t = this.trinn('vev'),
            kl = s.himmel.klokke,
            sett = (f: Figur, p: P, r: number) =>
                Object.assign(f, { x: p.x, z: p.z, y: s.gulv(p.x, p.z), r, vilR: r, fart: 0 });
        if (!t) {
            // Går du din vei uten å høre på henne, kommer hun igjen en annen gang.
            if (L(M, j) > 95) this.loper = this.venter = 0;
            if (!this.loper) {
                const kan =
                    kjent(s.sp) &&
                    L(M, j) < 24 &&
                    kl > 6 &&
                    kl < 21 &&
                    !s.tavle.s.vindu &&
                    !s.feiring.naa &&
                    s.nede <= 0 &&
                    s.fiender.fare < 0.2;
                if (kan) this.venter += dt;
                if (this.venter < LOPERTID) return;
                // Hun er viktigere enn småpraten rundt bålet.
                this.ko.length = 0;
                sett(g, LOPER[0], 0);
                this.loper = 0.01;
                this.rop = 0;
                s.tavle.endret();
                villyd(s, 'rop', LOPER[1].x, LOPER[1].z, 1, 120);
            }
            this.loperInn(dt);
            if ((this.rop -= dt) < 0 && !this.prater) {
                this.rop = 6.5;
                this.si(g, this.neste(SIER.lop), 'vinke');
                villyd(s, 'rop', g.x, g.z, 1, 90);
            }
            return;
        }
        if (!this.hjemme) {
            // Den som laster siden på nytt, finner dem der de skal være.
            this.hjemme = true;
            sett(g, LOPER.at(-1)!, 0.6);
            if (t >= TRINN.vev.los && this.falt < 0) sett(v, HJEMME[1], 0.9);
        }
        if (g.fart > 0.01 && L(g, LOPER.at(-1)!) > 0.5) this.loperInn(dt);
        else this.staar(g, dt, M);
        if (t >= TRINN.vev.los) {
            if (this.falt >= 0) this.loperHjem(dt);
            else this.staar(v, dt, M);
            return;
        }
        this.hengen(dt);
    }
    private staar(f: Figur, dt: number, mot: P) {
        const j = this.s.jeg,
            p = L(f, j) < 11 ? j : mot;
        f.fart *= Math.exp(-8 * dt);
        f.vilR = Math.atan2(p.x - f.x, p.z - f.z);
        drei(f, dt, 6);
    }
    /** Går mot et punkt. Svarer ja når den er framme. */
    private gaar(f: Figur, p: P, fart: number, dt: number) {
        const l = L(f, p);
        if (l < 0.4) return true;
        const d = Math.min(fart * dt, l);
        f.vilR = Math.atan2(p.x - f.x, p.z - f.z);
        f.x += ((p.x - f.x) / l) * d;
        f.z += ((p.z - f.z) / l) * d;
        f.y = this.s.gulv(f.x, f.z);
        f.fart = fart / 5.5;
        f.fase += dt * (5 + fart * 1.5);
        drei(f, dt, 9);
        return false;
    }
    private mellom = 1;
    private loperInn(dt: number) {
        const { gunnhild: g } = this;
        if (this.loper < 0.02) this.mellom = 1;
        const p = LOPER[this.mellom];
        if (!p) return this.staar(g, dt, this.s.jeg);
        this.loper += dt * 6;
        if (!this.prater) g.gjor = null;
        if (this.gaar(g, p, 6, dt)) this.mellom++;
    }
    /** Vetle svinger i vevet, og trådene brenner av nedenfra. */
    private hengen(dt: number) {
        const { s, vetle: v } = this,
            y0 = bakke(VEVET.x, VEVET.z),
            borte = this.brann.filter((b) => b >= BRENNER).length,
            t = s.naa,
            sving = 0.05 + borte * 0.09,
            m = this.m.bylt!;
        this.brann = this.brann.map((b, i) => {
            if (b < 0 || b >= BRENNER) return b;
            const u = klem(b / BRENNER, 0, 1),
                p = TRAADER[i],
                x = p.x + (VEVET.x - p.x) * u,
                z = p.z + (VEVET.z - p.z) * u,
                y = bakke(p.x, p.z) + 0.3 + (y0 + 2.7 - bakke(p.x, p.z)) * u;
            s.effekter.ildsted(x, y, z, 0.75);
            s.effekter.ildsted((x + p.x) / 2, (y + bakke(p.x, p.z) + 0.3) / 2, (z + p.z) / 2, 0.45);
            if (b + dt >= BRENNER) {
                lyd('knak', 0.9);
                s.kamera.stot(0.12);
                const igjen = this.brann.filter((q) => q < 0).length;
                if (igjen) this.si(v, SIER.vevBrent[2 - igjen]);
                else this.falt = 0;
            }
            return b + dt;
        });
        [0, 1, 2].forEach((i) => {
            this.m[`traad${i as 0}`]!.visible = this.brann[i] < BRENNER * 0.6;
        });
        const a = Math.sin(t * 1.5) * sving,
            x = VEVET.x + Math.sin(a) * 2,
            y = y0 + HENGER;
        Object.assign(v, { x, y, z: VEVET.z + 0.25, vilR: VEVET.r, r: VEVET.r });
        v.fart = 0;
        m.visible = true;
        m.position.set(x, y, VEVET.z + 0.25);
        m.rotation.set(0, VEVET.r, -a * 0.6);
        if (this.falt >= 0) {
            // Alle trådene er borte.
            ta(s.sp.sekk, 'fakkel');
            this.til('vev', TRINN.vev.los);
            this.ko.length = 0;
            return;
        }
        if ((this.rop -= dt) < 0 && !this.prater && L(VEVET, s.jeg) < 42) {
            this.rop = 9;
            this.si(v, this.neste(SIER.vevHenger));
        }
    }
    private snakketNede = false;
    private loperHjem(dt: number) {
        const { s, vetle: v } = this,
            foer = this.falt,
            y0 = s.gulv(v.x, v.z);
        this.falt += dt;
        if (foer < FALLER) {
            const u = klem(this.falt / FALLER, 0, 1);
            v.y = y0 + HENGER * (1 - u * u);
            this.m.bylt!.position.y = v.y;
            if (this.falt < FALLER) return;
            v.y = y0;
            this.m.bylt!.visible = false;
            lyd('dunk', 0.8);
            s.kamera.stot(0.2);
            s.stov(v.x, v.y, v.z, 18);
            s.effekter.sprut(v.x, v.y + 0.7, v.z, 30, ['#ffffff', '#e6dff0', '#d3cbe0'], {
                fart: 4,
                opp: 4,
                s: 0.26,
                liv: 1.4,
            });
            return;
        }
        if (!this.snakketNede) {
            this.snakketNede = true;
            this.siAlt(SIER.vevNed);
        }
        if (this.prater && this.falt < 14) return this.staar(v, dt, s.jeg);
        // Han løper hjem gjennom skogen. Når du ikke lenger ser ham, er han framme.
        v.gjor = null;
        if (!this.gaar(v, LOPER[0], 6.4, dt) && L(v, s.jeg) < 46 && this.falt < 30) return;
        this.falt = -1;
        this.hjemme = false;
    }

    /* ---------- 3. støvelen ---------- */
    /** Dem du har vist støvelen til. */
    private vist = new Set<string>();
    private funnet = -1;
    drepte(k: Kryp) {
        const { s } = this;
        if (s.hule || !misterStovelen(s.sp, k)) return;
        s.slippTing('barnestovel', 1, k.x, s.gulv(k.x, k.z) + 1, k.z);
        this.til('stovel', TRINN.stovel.funnet);
        this.funnet = 2.2;
    }
    private get smaaspor() {
        return !!this.s.sp.gjort['skog:smaaspor'];
    }
    private lykta(dt: number) {
        const { s } = this,
            t = this.trinn('stovel'),
            d = L(LYKTA, s.jeg);
        if (this.funnet > 0 && (this.funnet -= dt) <= 0) this.tenk(SIER.stovelFunn, 4);
        if (t !== TRINN.stovel.henger) return;
        // Ingen skal se henne. Sporene er der når du har vært borte en stund.
        if (!this.smaaspor && d > 140) {
            s.sp.gjort['skog:smaaspor'] = 1;
            s.tavle.endret();
        } else if (this.smaaspor && d < 26 && !this.ropt) {
            this.ropt = true;
            this.tenk(SIER.stovelIdag);
        }
    }
    private ropt = false;

    /* ---------- folk som har noe å si uten at du spør ---------- */
    private jobbtid = 0;
    private jobber: { a: Boer; o: Oppdrag }[] = [];
    private smaaprat = 6;
    private skrap = 1;
    private prat(dt: number) {
        const { s } = this,
            j = s.jeg;
        if ((this.jobbtid -= dt) < 0) {
            this.jobbtid = 1;
            this.jobber = this.finnJobber();
            this.merkene();
        }
        const b = this.borgar;
        if (b && !this.trinn('gryte') && L(b.f, j) < 22 && (this.skrap -= dt) < 0) {
            this.skrap = 5.5;
            s.tall.vis(
                SIER.gryteLyd,
                GRYTA.x,
                s.gulv(GRYTA.x, GRYTA.z) + 2.7,
                GRYTA.z,
                'tale',
                0.9,
                2
            );
            villyd(s, 'klang', GRYTA.x, GRYTA.z, 0.25, 26);
        }
        if (this.prater || this.stille < 5 || s.tavle.s.vindu || L(M, j) > 27) return;
        if ((this.smaaprat -= dt) > 0) return;
        this.smaaprat = 16;
        // Går du forbi sporet uten å se det, sier noen noe om det.
        const naer = this.folk
            .filter((a) => L(a.f, j) < 13 && a.slag !== 'vakt')
            .sort((a, c) => L(a.f, j) - L(c.f, j));
        if (!naer.length) return;
        const i = this.nr++ % 3,
            jobb = this.jobber.find((q) => naer.includes(q.a) && !this.tatt(q.o)),
            dyr = s.prisendring('silke') > 0.15 && naer.find((a) => a.rolle === 'marked');
        if (i === 0 && !this.trinn('dor')) this.si(naer[0].f, this.neste(SIER.dorTips));
        else if (i === 1 && dyr) this.si(dyr.f, 'Silke er dyrt nå. Har du noe å selge?');
        else if (jobb) this.si(jobb.a.f, this.spoer(jobb.o));
    }
    private finnJobber() {
        const { folk } = this;
        if (!folk.length) return [];
        return jobbene(this.s.samfunn.oppdrag()).flatMap(({ hvem, o }) => {
            const a = folk.find((q) => (hvem === 'vakt' ? q.slag === 'vakt' : q.rolle === hvem));
            return a ? [{ a, o }] : [];
        });
    }
    /** Der du leverer det du har skaffet, når det var noen her som spurte. */
    leveres(o: Oppdrag): P | null {
        const q = this.jobber.find((z) => z.o.id === o.id);
        return q ? { x: q.a.f.x, z: q.a.f.z } : o.id.endsWith(`.${SKOGKANTEN}`) ? M : null;
    }
    private tatt(o: Oppdrag) {
        return this.s.samfunn.mine.some((q) => q.o.id === o.id);
    }
    private spoer(o: Oppdrag) {
        return jobbtekst(o, o.ting ? TING[o.ting].navn.toLowerCase() : '');
    }
    private kanLevere(o: Oppdrag) {
        return o.slag === 'lever' && this.s.samfunn.harTilOppdrag(o.ting!) >= o.n;
    }
    private merkene() {
        const { s } = this,
            sett = (f: Figur | undefined, m: 'ny' | 'klar' | null) => {
                const l = f && navnPaa(f);
                if (l) s.lapper.merk(l.id, m);
            };
        for (const a of this.folk) sett(a.f, null);
        for (const { a, o } of this.jobber)
            if (this.tatt(o) && this.kanLevere(o)) sett(a.f, 'klar');
        const v = this.trinn('vev'),
            t = this.trinn('stovel'),
            g = this.trinn('gryte');
        sett(this.gunnhild, !v ? 'ny' : v === TRINN.vev.los ? 'klar' : null);
        sett(
            this.borgar?.f,
            !g ? 'ny' : iGang(s.sp, 'gryte') && this.har('hoggergryte') ? 'klar' : null
        );
        sett(
            this.aslak?.f,
            t === TRINN.stovel.funnet && this.vist.size > 2
                ? 'ny'
                : t === TRINN.stovel.spor
                  ? 'klar'
                  : null
        );
        const d = this.trinn('dor');
        s.lapper.merk('sk:rusk', d < TRINN.dor.dor ? 'ny' : null);
    }

    /* ---------- det du kan gjøre ---------- */
    bruk(): Bruk {
        const { s } = this,
            j = s.jeg;
        if (!this.her || this.betaling || !this.m.huset || s.kropp.modus !== 'gaa') return null;
        const med = (p: P, tekst: string, gjor: () => void): Bruk => ({
            tekst,
            gjor: () => {
                s.vendMot(p);
                // Du trenger ikke vente på resten når du vil videre.
                this.ko.length = 0;
                gjor();
            },
        });
        const vev = this.brukVevet(med);
        if (vev || (this.prater && this.boble?.styrt)) return vev;
        return (
            this.brukSkogen(med) ??
            (kjent(s.sp) && L(M, j) < 45 ? (this.brukTing(med) ?? this.brukFolk(med)) : null)
        );
    }
    /** Trådene kan du brenne også mens Vetle snakker. Det gjør han hele tida. */
    private brukVevet(med: (p: P, tekst: string, gjor: () => void) => Bruk): Bruk {
        const { s, vetle } = this,
            j = s.jeg;
        if (this.trinn('vev') === TRINN.vev.fakkel) {
            const i = TRAADER.findIndex((p, k) => this.brann[k] < 0 && L(p, j) < 2.4);
            if (i >= 0)
                return this.har('fakkel')
                    ? med(TRAADER[i], 'Brenn tråden', () => this.tenn(i))
                    : med(TRAADER[i], 'Se på tråden', () =>
                          this.si(vetle, 'Den er seig. Du må brenne den!')
                      );
        }
        return null;
    }
    private brukSkogen(med: (p: P, tekst: string, gjor: () => void) => Bruk): Bruk {
        const { s } = this,
            j = s.jeg,
            d = this.trinn('dor'),
            t = this.trinn('stovel');
        if (L(DORA, j) < 2.6) {
            if (d === TRINN.dor.dor && this.har('husdor'))
                return med(HUSET, 'Heng opp døra', () => this.hengDor());
            if (d === TRINN.dor.ferdig)
                return med(HUSET, 'Bank på', () => {
                    lyd('tre', 0.6);
                    if (this.sover) return this.tenk(SIER.dorSover, 2);
                    this.si('rusk', this.neste(SIER.dorBank));
                });
        }
        if (!this.sover && L(RUSK, j) < 3.6)
            return med(RUSK, 'Snakk med Rusk', () => {
                if (d >= TRINN.dor.ferdig) this.si('rusk', this.neste(SIER.dorBank));
                else if (d === TRINN.dor.dor)
                    this.si(
                        'rusk',
                        this.har('husdor')
                            ? 'Er det MI dør? Heng den opp!'
                            : this.neste(SIER.dorVent),
                        'peke'
                    );
                else {
                    this.til('dor', TRINN.dor.dor);
                    this.siAlt(SIER.dorStart);
                }
            });
        if (L(LYKTA, j) < 3.2) {
            if (t === TRINN.stovel.lykt && this.har('barnelykt'))
                return med(LYKTA, 'Heng opp lykta', () => {
                    ta(s.sp.sekk, 'barnelykt');
                    this.til('stovel', TRINN.stovel.henger);
                    lyd('ring', 0.8, 3);
                    const y = bakke(LYKTA.x, LYKTA.z) + 2;
                    s.effekter.sprut(LYKTA.x, y, LYKTA.z, 20, ['#ffcf5a', '#fff2b0'], {
                        fart: 2.4,
                        opp: 4,
                        s: 0.14,
                        liv: 1.4,
                        glo: true,
                    });
                });
            if (t === TRINN.stovel.henger && this.smaaspor)
                return med(LYKTA, 'Se på sporene', () => {
                    this.til('stovel', TRINN.stovel.spor);
                    this.tenk(SIER.stovelSpor[0], 3.4);
                    this.om(3.6, () => this.tenk(SIER.stovelSpor[1], 4));
                });
        }
        return null;
    }
    private tenn(i: number) {
        const { s } = this,
            forste = this.brann.every((b) => b < 0);
        this.brann[i] = 0;
        lyd('brann', 0.9);
        if (!forste) return;
        // De som spant ham inn, liker ikke lukta av brent silke.
        this.si(this.vetle, 'Øh. Det er noen bak deg.');
        this.om(BRENNER + 0.6, () => {
            if (!s.hule) s.villmark.leder.spillEgen(VEVVAKT, vevvakta, [VEVET.x, VEVET.z]);
        });
    }
    private hengt = 0;
    private hengDor() {
        const { s } = this;
        ta(s.sp.sekk, 'husdor');
        this.hengt = 1;
        lyd('bygg', 1);
        s.gaXp('snekre', 60);
        this.glad = 9;
        this.siAlt(SIER.dorHengt);
        this.belonn(
            'dor',
            [
                ['gullskaal', 1],
                ['trollhaar', 2],
            ],
            RUSK
        );
    }
    private brukTing(med: (p: P, tekst: string, gjor: () => void) => Bruk): Bruk {
        const { s } = this,
            j = s.jeg,
            stabel = [STABELEN, STABEL2].find((p) => L(p, j) < 4.3);
        if (
            stabel &&
            this.trinn('vev') === TRINN.vev.fakkel &&
            !this.har('kvae') &&
            !this.har('fakkel')
        )
            return med(stabel, 'Skrap kvae av stokkene', () => {
                lyd('hugg', 0.5);
                s.slippTing('kvae', 1, stabel.x, j.y + 1, stabel.z);
            });
        if (
            !this.trinn('dor') &&
            (stabel === STABELEN || L(SLEPET[0], j) < 2.6 || L(SLEPET[2], j) < 3)
        )
            return med(stabel ?? SLEPET[0], 'Se på slepesporet', () => {
                this.til('dor', TRINN.dor.spor);
                this.tenk(SIER.dorSer, 4);
            });
        return null;
    }
    private brukFolk(med: (p: P, tekst: string, gjor: () => void) => Bruk): Bruk {
        const { s, gunnhild: g, vetle } = this,
            j = s.jeg,
            v = this.trinn('vev'),
            t = this.trinn('stovel'),
            gr = this.trinn('gryte');
        if ((v || this.loper > 6) && L(g, j) < 3.2)
            return med(g, 'Snakk med Gunnhild', () => {
                if (!v) {
                    this.til('vev', TRINN.vev.fakkel);
                    this.siAlt(SIER.vevStart);
                } else if (v === TRINN.vev.fakkel)
                    this.si(
                        g,
                        this.neste(this.har('fakkel') ? SIER.vevKlar : SIER.vevVent),
                        'peke'
                    );
                else if (v === TRINN.vev.los) this.vevTakk();
                else this.si(g, this.neste(SIER.vevEtterG));
            });
        if (v >= TRINN.vev.los && this.falt < 0 && L(vetle, j) < 3)
            return med(vetle, 'Snakk med Vetle', () => {
                if (v === TRINN.vev.los) this.vevTakk();
                else this.si(vetle, this.neste(SIER.vevEtterV));
            });
        // Knappen gjelder den du står nærmest. Står du ved en benk, er det benken.
        const sone = s.samfunn.soner.reduce((d, q) => Math.min(d, L(q, j)), 1e9),
            viktig = (a: Boer) =>
                (a.rolle === 'kokk' && (!gr || this.har('hoggergryte'))) ||
                (a === this.aslak && (t === TRINN.stovel.funnet || t === TRINN.stovel.spor)),
            a = this.folk
                .filter((q) => {
                    const d = L(q.f, j);
                    return viktig(q) ? d < 3 : d < 2.4 && d < sone;
                })
                .sort((p, q) => +viktig(q) - +viktig(p) || L(p.f, j) - L(q.f, j))[0];
        if (!a) return null;
        const navn = navnPaa(a.f)!.navn,
            hvem = a.rolle ?? (a.slag === 'vakt' ? 'vakt' : 'noen');
        if (a.rolle === 'kokk') {
            const b = this.brukKokken(a, med);
            if (b) return b;
        }
        if (a === this.aslak) return this.brukAslak(a, med);
        if (t === TRINN.stovel.funnet && !this.vist.has(navn))
            return med(a.f, `Vis støvelen til ${navn}`, () => {
                this.vist.add(navn);
                this.si(a.f, SIER.stovelVis[hvem] ?? SIER.stovelVis.noen);
                s.tavle.endret();
            });
        const jobb = this.jobber.find((q) => q.a.f === a.f)?.o;
        if (jobb && !this.tatt(jobb))
            return med(a.f, `Hør hva ${navn} trenger`, () => {
                this.si(a.f, this.spoer(jobb));
                this.si(
                    a.f,
                    `${jobb.om.split('. ')[0].replace(/\.$/, '')}. Du får ${jobb.lonn} kobber.`
                );
                s.samfunn.taOppdrag(jobb);
            });
        if (jobb && this.kanLevere(jobb))
            return med(a.f, `Gi ${navn} ${jobb.n} ${TING[jobb.ting!].navn.toLowerCase()}`, () => {
                s.samfunn.lever(jobb);
                this.si(a.f, 'Akkurat det jeg trengte. Takk!');
                this.jobbtid = 0;
            });
        if (a.slag === 'sitte')
            return med(a.f, 'Hør siste nytt', () => {
                const w = s.samfunn.w,
                    l = w.nyheter.filter((n) => n.slag !== 'pris' && w.dag - n.t < 12).slice(-3),
                    n = l.length ? l[this.nr++ % l.length].tekst : SIER.rolig;
                // To setninger blir to bobler, så du rekker å lese dem.
                for (const q of n.match(/[^.!?]+[.!?]*/g) ?? [n]) this.si(a.f, q.trim());
            });
        return null;
    }
    private vevTakk() {
        this.siAlt(SIER.vevHjem);
        this.s.gaXp('snekre', 40);
        this.s.gaKamp(4);
        this.belonn('vev', [['silke', 4]], this.gunnhild);
    }
    private brukKokken(a: Boer, med: (p: P, tekst: string, gjor: () => void) => Bruk): Bruk {
        const { s } = this,
            t = this.trinn('gryte');
        if (!t)
            return med(a.f, 'Snakk med Borgar', () => {
                this.til('gryte', TRINN.gryte.kok);
                this.siAlt(SIER.gryteStart);
            });
        if (t === TRINN.gryte.kok)
            return this.har('hoggergryte')
                ? med(GRYTA, 'Hell maten i gryta', () => this.fest())
                : med(a.f, 'Snakk med Borgar', () => this.si(a.f, this.neste(SIER.gryteVent)));
        const dag = dagnummer();
        if (s.sp.gjort['skog:skaal'] === dag) return null;
        return med(GRYTA, 'Ta en skål fra gryta', () => {
            s.sp.gjort['skog:skaal'] = dag;
            this.si(a.f, this.neste(SIER.gryteEtter));
            s.slippTing('suppe', 2, GRYTA.x, s.gulv(GRYTA.x, GRYTA.z) + 1.3, GRYTA.z);
        });
    }
    private brukAslak(a: Boer, med: (p: P, tekst: string, gjor: () => void) => Bruk): Bruk {
        const { s } = this,
            t = this.trinn('stovel');
        if (t === TRINN.stovel.funnet)
            return med(a.f, 'Vis støvelen til Aslak', () => {
                this.til('stovel', TRINN.stovel.lykt);
                this.siAlt(SIER.stovelStart);
            });
        if (t === TRINN.stovel.spor)
            return med(a.f, 'Fortell Aslak om sporene', () => {
                this.siAlt(SIER.stovelHjem);
                s.gaXp('snekre', 60);
                this.belonn('stovel', [['gullskaal', 1]], a.f);
            });
        return med(a.f, 'Snakk med Aslak', () => {
            const borte = (q: Tingen) => !this.har(q) && !antall(s.sp.bank, q);
            // Mistet du støvelen da du falt, har noen funnet den for deg.
            if (t === TRINN.stovel.lykt && borte('barnestovel') && borte('barnelykt')) {
                this.si(a.f, 'Du mistet den. Jeg fant den igjen.');
                return s.slippTing('barnestovel', 1, a.f.x, a.f.y + 1, a.f.z);
            }
            this.si(
                a.f,
                this.neste(
                    !t
                        ? SIER.aslakFoer
                        : t === TRINN.stovel.lykt
                          ? SIER.stovelVent
                          : t === TRINN.stovel.henger
                            ? SIER.stovelHenger
                            : SIER.stovelEtter
                )
            );
        });
    }
    /** Gryta er full. Borgar roper, og alle kommer. */
    private festen = -1;
    private fest() {
        const { s } = this;
        ta(s.sp.sekk, 'hoggergryte');
        this.siAlt(SIER.gryteFull);
        s.gaXp('koke', 80);
        s.samfunn.steder.liv.samles(GRYTA.x, GRYTA.z);
        this.festen = 0;
        s.sp.liv = maksLiv(s.sp);
        s.tavle.endret();
        lyd('ring', 1, 4);
        villyd(s, 'klang', GRYTA.x, GRYTA.z, 1, 80);
        this.belonn('gryte', [['suppe', 3]], GRYTA);
        s.sp.gjort['skog:skaal'] = dagnummer();
    }
    private feirer(dt: number) {
        if (this.festen < 0) return;
        const { s } = this,
            foer = this.festen;
        this.festen += dt;
        if (Math.floor(foer / 1.7) !== Math.floor(this.festen / 1.7) && this.festen > 3) {
            const { folk } = this,
                a = folk[Math.floor(this.festen / 1.7) % Math.max(1, folk.length)];
            if (a) s.tall.vis(this.neste(SIER.gryteRop), a.f.x, a.f.y + 2.4, a.f.z, 'tale', 1, 1.6);
        }
        if (this.festen > 13) this.festen = -1;
    }

    /* ---------- hvert bilde ---------- */
    private bygg() {
        const { s } = this;
        if (this.mat) return;
        const mat = (this.mat = skogstoff());
        s.ute.add(this.rot);
        const mesh = (g: T.BufferGeometry) => {
                const o = new T.Mesh(g, mat);
                o.castShadow = o.receiveShadow = true;
                return o;
            },
            sett = (n: keyof typeof SKOGMODELLER, p: P, r = 0, y = 0) => {
                const o = mesh(SKOGMODELLER[n]());
                o.position.set(p.x, bakke(p.x, p.z) + y, p.z);
                o.rotation.y = r;
                this.rot.add(o);
                return (this.m[n] = o);
            },
            y0 = bakke(VEVET.x, VEVET.z);
        sett('vevtraer', VEVET, VEVET.r);
        sett('bylt', VEVET, VEVET.r, HENGER);
        TRAADER.forEach((p, i) => {
            const c = Math.cos(VEVET.r),
                q = Math.sin(VEVET.r),
                dx = p.x - VEVET.x,
                dz = p.z - VEVET.z,
                o = mesh(traadmodell([dx * c - dz * q, bakke(p.x, p.z) - y0, dx * q + dz * c])());
            o.position.set(VEVET.x, y0, VEVET.z);
            o.rotation.y = VEVET.r;
            this.rot.add((this.m[`traad${i as 0}`] = o));
        });
        sett('vevrester', LOPER[0]);
        sett('huset', HUSET, HUSET.r);
        const dor = sett('dor', HUSET, HUSET.r);
        // Hengslene sitter på venstre side av åpningen.
        dor.position.x += -0.8 * Math.cos(HUSET.r) + 2.16 * Math.sin(HUSET.r);
        dor.position.z += 0.8 * Math.sin(HUSET.r) + 2.16 * Math.cos(HUSET.r);
        sett('lyktestolpe', LYKTA, 0.5);
        sett('tom', GRYTA, 1.26);
        sett('full', GRYTA, 1.26);
        sett('fakkel', M);
        this.rusk = new Ruskdukke(this.rot, mesh);
        this.rusk.rot.position.set(RUSK.x, bakke(RUSK.x, RUSK.z), RUSK.z);
        this.rusk.r = HUSET.r;
        s.natur.rydd(VEVET.x, VEVET.z, 9);
        s.natur.rydd(HUSET.x, HUSET.z, 7);
        s.natur.rydd(DORA.x, DORA.z, 5);
        s.natur.rydd(LYKTA.x, LYKTA.z, 3.5);
        for (const p of kurven(SLEPET, 3)) s.natur.rydd(p.x, p.z, 1.7);
        for (const p of kurven(LOPER, 3)) s.natur.rydd(p.x, p.z, 1.6);
        this.spor.push(
            new Bakkespor(this.rot, '#2b2016', SLEPET[4], (b) => {
                b.renne(SLEPET, 0.62, 0.85);
                // Og føttene til den som dro. De er store og bare.
                kurven(SLEPET, 1.25).forEach((p, i, l) => {
                    if (i < 1 || i > l.length - 2) return;
                    const u = i % 2 ? 0.98 : -0.98;
                    b.fot(p.x + Math.cos(p.r) * u, p.z - Math.sin(p.r) * u, p.r, 0.66, true, 0.8);
                });
            }),
            new Bakkespor(this.rot, '#221810', LYKTA, (b) =>
                kurven(SMAASPOR, 0.55).forEach((p, i) => {
                    const u = i % 2 ? 0.1 : -0.1;
                    b.fot(
                        p.x + Math.cos(p.r) * u,
                        p.z - Math.sin(p.r) * u,
                        p.r,
                        0.36,
                        i % 2 > 0,
                        0.95
                    );
                })
            )
        );
    }
    private get sover() {
        const kl = this.s.himmel.klokke;
        return this.trinn('dor') === TRINN.dor.ferdig && (kl > 21.5 || kl < 6);
    }
    private glad = 0;
    private damp = 0;
    steg(dt: number) {
        const { s, m } = this,
            d = L(M, s.jeg);
        this.rot.visible = this.her;
        if (!this.her) {
            this.ko.length = this.kommer.length = 0;
            if (this.boble) {
                const l = this.lapp(this.boble.hvem);
                if (l) l.sier = '';
                this.boble = null;
            }
            // Uten deg i nærheten begynner det på nytt neste gang.
            this.loper = this.venter = 0;
            return;
        }
        if (!this.mat) {
            if (d > 260) return;
            this.bygg();
        }
        for (const k of this.kommer) k.om -= dt;
        const naa = this.kommer.filter((k) => k.om <= 0);
        this.kommer = this.kommer.filter((k) => k.om > 0);
        for (const k of naa) k.gjor();
        this.snakk(dt);
        this.vevet(dt);
        this.lykta(dt);
        this.prat(dt);
        this.feirer(dt);
        this.betal(dt);
        const v = this.trinn('vev'),
            dor = this.trinn('dor'),
            st = this.trinn('stovel'),
            g = this.trinn('gryte');
        // Før Gunnhild har fortalt om det, er det bare et rart tre her.
        m.bylt!.visible = v < TRINN.vev.los || (this.falt >= 0 && this.falt < FALLER);
        if (v !== TRINN.vev.fakkel)
            for (const i of [0, 1, 2] as const) m[`traad${i}`]!.visible = v < TRINN.vev.los;
        if (v < TRINN.vev.fakkel) this.hengen(0);
        m.vevrester!.visible = v < TRINN.vev.los && (v > 0 || this.loper > 0);
        m.vevrester!.position.set(
            this.gunnhild.x,
            this.gunnhild.y + this.gunnhild.hopp,
            this.gunnhild.z
        );
        m.vevrester!.rotation.y = this.gunnhild.r;
        m.lyktestolpe!.visible = st >= TRINN.stovel.henger;
        this.spor[1].m.visible = st >= TRINN.stovel.henger && this.smaaspor;
        m.tom!.visible = g < TRINN.gryte.ferdig;
        m.full!.visible = !m.tom!.visible;
        if (m.full!.visible && d < 60 && (this.damp -= dt) < 0) {
            this.damp = 0.5;
            s.effekter.sprut(
                GRYTA.x,
                bakke(GRYTA.x, GRYTA.z) + 1.4,
                GRYTA.z,
                1,
                ['#ffffff', '#f4ead8'],
                {
                    fart: 0.3,
                    opp: 1.4,
                    s: 0.22,
                    liv: 1.8,
                    g: 0,
                }
            );
        }
        // Døra svinger igjen når du har hengt den opp.
        this.hengt = Math.max(0, this.hengt - dt * 0.8);
        m.dor!.visible = dor >= TRINN.dor.ferdig;
        m.dor!.rotation.y = HUSET.r - this.hengt * this.hengt * 1.7;
        this.fakkelen();
        this.ruskens(dt);
    }
    /** Fakkelen er i hånda di, og lyser. */
    private fakkelen() {
        const { s } = this,
            j = s.jeg,
            f = this.m.fakkel!,
            r = j.r;
        f.visible = this.har('fakkel') && L(VEVET, j) < 60 && s.kropp.modus === 'gaa';
        if (!f.visible) return;
        const x = j.x - Math.cos(r) * 0.42 + Math.sin(r) * 0.3,
            z = j.z + Math.sin(r) * 0.42 + Math.cos(r) * 0.3;
        f.position.set(x, j.y + j.hopp + 0.72, z);
        f.rotation.set(0.25, r, 0.12, 'YXZ');
        s.effekter.ildsted(x + Math.sin(r) * 0.2, j.y + j.hopp + 1.6, z + Math.cos(r) * 0.2, 0.3);
    }
    private ruskens(dt: number) {
        const { s } = this,
            r = this.rusk!,
            j = s.jeg,
            b = this.boble?.hvem === 'rusk' ? this.boble : null,
            d = L(RUSK, j);
        r.rot.visible = !this.sover && d < 150;
        if (!r.rot.visible) return;
        this.glad = Math.max(0, this.glad - dt);
        const mot = d < 16 ? Math.atan2(j.x - RUSK.x, j.z - RUSK.z) : HUSET.r - 0.4,
            hopp = r.steg(
                dt,
                mot,
                !!b,
                b?.gest === 'juble' || this.glad > 6 ? 1 : 0,
                b?.gest === 'peke'
            );
        r.rot.position.y = bakke(RUSK.x, RUSK.z) + hopp;
    }
    tegn() {
        const { s } = this;
        if (!this.her || !this.mat) return;
        const v = this.trinn('vev');
        if ((v || this.loper > 0) && L(this.gunnhild, s.jeg) < 130) s.folk.tegn(this.gunnhild);
        if (L(this.vetle, s.jeg) < 130 && this.vetle.x) s.folk.tegn(this.vetle);
        if (!this.sover && L(RUSK, s.jeg) < 60) s.lapper.vis(this.rusklapp);
    }
    /** Trærne, huset, Rusk og stolpen står i veien. Gjennom døråpningen kommer du ikke, for du er ikke bedt inn. */
    skyvUt(p: P, r: number) {
        if (!this.mat || !this.her) return;
        const c = Math.cos(VEVET.r),
            q = Math.sin(VEVET.r);
        for (const u of [-4.3, 4.3])
            this.rundt(p, VEVET.x + u * c - 0.5 * q, VEVET.z - u * q - 0.5 * c, 1 + r);
        this.rundt(p, HUSET.x, HUSET.z, 2.5 + r);
        if (!this.sover) this.rundt(p, RUSK.x, RUSK.z, 0.65 + r);
        if (this.trinn('stovel') >= TRINN.stovel.henger) this.rundt(p, LYKTA.x, LYKTA.z, 0.3 + r);
    }
    private rundt(p: P, x: number, z: number, r: number) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d >= r) return;
        const k = r / (d || 1);
        p.x = x + (d ? p.x - x : 1) * k;
        p.z = z + (p.z - z) * k;
    }
    dispose() {
        for (const b of this.spor) b.dispose();
        this.rot.traverse((o) => {
            if (o instanceof T.Mesh) o.geometry.dispose();
        });
        this.mat?.dispose();
        this.rot.removeFromParent();
    }
}
