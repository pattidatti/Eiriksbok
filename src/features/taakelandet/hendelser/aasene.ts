// Historiene i Åsene, slik du ser dem: vogna til Torgeir, varden som lyver, speilet på Storvarden, tusseleiren og
// Gneisten. Så ulven som passer på geitene, og Halvard som vil opp på toppen. Reglene og alt de sier, står i
// regler/aasfolk.ts, og modellene i scene/aasdeler.ts.

import type * as T from 'three';
import { lyd } from '../lyd';
import {
    AASBOKA,
    BEITET,
    FALSK,
    GRINDA,
    H,
    HIET,
    KAMPLONN,
    KJEDEN,
    LEIR,
    LOKKEVARDEN,
    SIER,
    STORVARDEN,
    TROLLPLASS,
    U,
    ULVESPOR,
    V,
    VARDESTI,
    VOGNA,
    kjent,
    AASENE,
    type Aasoppdrag,
} from '../regler/aasfolk';
import { fraBasen, type P } from '../regler/fortelling';
import { bakke } from '../regler/kart';
import { nyttKryp, type Kryp } from '../regler/kryp';
import {
    AASGRIND,
    AASLEIR,
    AASLOKK,
    AASSPEIL,
    AASTROLL,
    AASULVER,
    AASVARDE,
    AASVOGN,
    GNEISTEN,
} from '../regler/scener';
import { bland, klem, vinkel } from '../regler/tall';
import { AASMODELLER } from '../scene/aasdeler';
import { vogn } from '../scene/bydeler';
import type { Dyr } from '../scene/dyr';
import { nyFigur } from '../scene/figur';
import { baalmodell } from '../scene/leirmodeller';
import { palisade, totem, trolltelt } from '../scene/modeller2';
import type { Syn } from '../scene/monstre';
import { navngi, type Lapp } from '../scene/navnelapper';
import { Bakkespor, kurven } from '../scene/skogfolk';
import type { Spill } from '../spill';
import { villyd } from '../villyd';
import { Fortelling, L, type Baal, type Handling, type Skritt } from './fortelling';

const ved = fraBasen(AASENE),
    ved2 = (p: P, x: number, z: number): P => ({ x: p.x + x, z: p.z + z }),
    /** Langs veien, et stykke før vogna. */
    VEIKANTEN = ved2(VOGNA, -52, 0),
    /** Der de står i basen: rundt bålet. */
    TORGEIRS = ved(-3.8, 3.2),
    JORUNNS = ved(3.4, 3.4),
    BENKEN = ved(5.6, -3.4),
    /** Speilet står foran varden, og ser ut over landet. */
    SPEILET = ved2(STORVARDEN, 3.6, 4.4),
    TOPPEN = ved2(STORVARDEN, -3.4, 4.6),
    ASKA = ved2(FALSK, 2.6, 2.2),
    /** Her åpner du grinda. Det er hit pila viser, så knappen må være her. */
    FORAN_GRINDA = ved2(GRINDA, -3.4, 0),
    /** Så langt fra kan du blende Gneisten med speilet på ryggen. */
    BLENDRER = 20,
    GEITER = 5;
/** Leiren til tussene: telt i ring, et bål, en totem og biter av en palisade. */
const TELT: [number, number, number][] = [
        [-6, -9, 0.6],
        [5, -14, 0],
        [-13, -3, 1.6],
        [12, 6, -1.9],
        [1, 13, 3.1],
    ],
    GJERDET: [number, number, number][] = [
        [-19, -4, 1.4],
        [-17, -10, 1],
        [-11, -17, 0.5],
        [-5, -20, 0.2],
        [-6, 19, -0.25],
        [0, 20.5, 0],
        [6, 19.5, 0.3],
        [12, 16, 0.7],
        [17, 11, 1.1],
    ];

export class Aasene extends Fortelling<Aasoppdrag> {
    protected readonly orden = ['varde', 'ulv', 'halvard'] as const;
    private m: Record<string, T.Mesh> = {};
    private halvardPaa = false;
    private tent = false;
    constructor(s: Spill) {
        super(s, AASBOKA);
        const ute = () => this.s.himmel.klokke > 4.5 && this.s.himmel.klokke < 23.5;
        this.personer = {
            torgeir: {
                f: navngi(
                    nyFigur({
                        kjole: '#5f7f4a',
                        bukse: '#5a4634',
                        hud: '#e9b48e',
                        haar: '#b06a34',
                        hode: 'skjegg',
                        ansikt: 1,
                    }),
                    { id: 'aa:torgeir', navn: 'Torgeir', rolle: 'Gjeter', langt: 60 }
                ),
                sted: () => (this.trinn('varde') >= V.torgeir ? TORGEIRS : ved2(VOGNA, 0.4, -2.6)),
                mot: () => (this.trinn('varde') < V.torgeir ? VOGNA : this.midt),
            },
            jorunn: {
                f: navngi(
                    nyFigur({
                        kjole: '#c8803a',
                        bukse: '#4a4050',
                        hud: '#edbb97',
                        haar: '#c27a3c',
                        hode: 'fletter',
                        ansikt: 2,
                    }),
                    { id: 'aa:jorunn', navn: 'Jorunn', rolle: 'Passer varden', langt: 60 }
                ),
                sted: () => {
                    const t = this.trinn('varde');
                    return t >= V.plan && t < V.gneist ? ved2(SPEILET, 2.6, 1.4) : JORUNNS;
                },
                mot: () => (this.trinn('varde') === V.plan ? SPEILET : this.midt),
                fart: 5.2,
            },
            halvard: {
                f: navngi(
                    nyFigur({
                        kjole: '#55657d',
                        bukse: '#40404c',
                        hud: '#e8bd9c',
                        haar: '#f0edf4',
                        hode: 'skjegg',
                        ansikt: 3,
                    }),
                    { id: 'aa:halvard', navn: 'Halvard', rolle: 'Gammel vardevakt', langt: 50 }
                ),
                sted: () => (this.ferdig('halvard') ? (ute() ? TOPPEN : BENKEN) : BENKEN),
                mot: () => (this.ferdig('halvard') ? FALSK : STORVARDEN),
                fart: 2,
                fri: () => this.halvardPaa,
            },
        };
        this.personer.halvard.f.holder = null;
    }

    begynnelsen(o: string): P {
        if (this.trinn(o as Aasoppdrag)) return this.midt;
        return o === 'varde' ? VOGNA : o === 'ulv' ? ULVESPOR[0] : BENKEN;
    }

    /* ---------- mål ---------- */
    protected begynn(): Skritt | null {
        return kjent(this.s.sp) && !this.trinn('varde') && this.sant()
            ? {
                  id: 'vogn',
                  tekst: 'Noen roper ved veien!',
                  ikon: 'tegn:folk',
                  p: VOGNA,
              }
            : null;
    }
    /** Byen er langt unna første gang du kommer. Taper du ved vogna, prøver du igjen derfra. */
    get vaaknested() {
        return this.trinn('varde') || !this.naer(VOGNA, 95)
            ? null
            : { ...VEIKANTEN, r: Math.PI / 2, y: undefined, hvor: 'i veikanten' };
    }
    /** Hører du ropet fra vogna? */
    private sant() {
        return L(VOGNA, this.s.jeg) < 95;
    }
    protected skritt(o: Aasoppdrag): Skritt | null {
        const t = this.trinn(o),
            q = AASBOKA.oppdrag[o].skritt[t],
            m = (p: P & { y?: number }, tekst = q.skal, om = '', ikon = 'tegn:folk'): Skritt => ({
                id: `${t}${tekst === q.skal ? '' : tekst.length}`,
                tekst,
                om,
                ikon,
                p,
            }),
            hoyt = (p: P, h: number) => ({ ...p, y: bakke(p.x, p.z) + h }),
            lag = (ting: 'solspeil' | 'halsbaand' | 'baerestol', tekst: string) =>
                this.lages(ting, `${t}lag`, tekst, q.raad ?? '');
        if (o === 'varde')
            switch (t) {
                case V.vogn:
                    return m(this.personer.torgeir.f);
                case V.torgeir:
                case V.aske:
                    return m(this.personer.jorunn.f);
                case V.jorunn:
                    return this.askaKlar
                        ? m(ASKA, 'Se etter spor i aska', '', 'tegn:fare')
                        : m(hoyt(FALSK, 4), undefined, '', 'tegn:fare');
                case V.plan:
                    return this.har('solspeil')
                        ? m(SPEILET, 'Sett opp speilet på Storvarden', '', 'solspeil')
                        : lag('solspeil', 'Lag et solspeil');
                case V.speil:
                    return m(
                        SPEILET,
                        undefined,
                        'Snu speilet mot dem når de står tett',
                        'solspeil'
                    );
                case V.holdt:
                    return this.tent
                        ? m(LOKKEVARDEN, 'Slå dem som kommer', '', 'tegn:fare')
                        : m(hoyt(LOKKEVARDEN, 3), undefined, 'Nord for basen', 'fakkel');
                case V.lokket:
                    return m(LEIR, undefined, '', 'tegn:fare');
                case V.vakter:
                    return m(FORAN_GRINDA, undefined, '', 'tegn:fare');
                case V.geiter:
                    return m(this.gneist ?? LEIR, undefined, q.raad, 'solspeil');
                default:
                    return m(this.personer.torgeir.f);
            }
        if (o === 'ulv')
            switch (t) {
                case U.sett:
                    return m(this.videreISporet(), undefined, '', 'tegn:fare');
                case U.hi:
                    return m(HIET, undefined, '', 'tegn:fare');
                case U.flokk:
                    return this.har('halsbaand')
                        ? m(HIET, undefined, '', 'halsbaand')
                        : lag('halsbaand', 'Lag et halsbånd til ulven');
                default:
                    return m(this.personer.torgeir.f);
            }
        if (t === H.spurt)
            return this.har('baerestol')
                ? m(BENKEN, 'Løft Halvard opp på ryggen', '', 'baerestol')
                : lag('baerestol', 'Lag en bærestol til Halvard');
        if (!this.halvardPaa) return m(BENKEN, 'Løft Halvard opp på ryggen', '', 'baerestol');
        return m(this.videreOpp(), undefined, '', 'baerestol');
    }
    /** Et stykke foran deg på en sti. Pila er aldri langt fram når du skal følge noe med øynene. */
    private foran(l: readonly P[]) {
        const j = this.s.jeg;
        let n = 0;
        l.forEach((p, i) => {
            if (L(p, j) < L(l[n], j)) n = i;
        });
        return l[Math.min(l.length - 1, n + 1)];
    }
    private videreISporet() {
        const p = this.foran(ULVESPOR);
        return this.naer(ULVESPOR.at(-1)!, 16) ? HIET : p;
    }
    private videreOpp() {
        return this.trinn('halvard') === H.stol
            ? this.naer(TROLLPLASS, 40)
                ? TROLLPLASS
                : this.foran(VARDESTI.slice(0, 3))
            : this.naer(STORVARDEN, 26)
              ? STORVARDEN
              : this.foran(VARDESTI);
    }

    /* ---------- hva som brenner ---------- */
    protected baal(): Baal[] {
        const t = this.trinn('varde'),
            l: Baal[] = [],
            stor = (p: P): Baal => ({ ...p, h: 3.7, s: 1.9 }),
            liten = (p: P): Baal => ({ ...p, h: 2.5, s: 1.5 });
        // Den brenner til du har hørt hva den betyr, og en gang til mens Jorunn snakker.
        if (t < V.torgeir || (t === V.jorunn && !this.slukket)) l.push(liten(FALSK));
        if (this.tent && t < V.geiter) l.push(liten(LOKKEVARDEN));
        if (t >= V.ferdig) l.push(stor(STORVARDEN), ...KJEDEN.map(liten));
        else if (t >= V.holdt && t < V.gneist) l.push({ ...LEIR, h: 0.35, s: 1.2 });
        return l;
    }
    private get slukket() {
        return this.askaKlar;
    }

    /* ---------- 1. vogna ---------- */
    private ropt = 0;
    private askaKlar = false;
    private vogna(dt: number) {
        if (this.trinn('varde') || !kjent(this.s.sp)) return;
        const d = L(VOGNA, this.s.jeg);
        if (d < 95 && (this.ropt -= dt) < 0) {
            this.ropt = 5.5;
            const q = this.personer.torgeir.f;
            this.rop(this.neste(SIER.rop), q, 2.9);
            q.gjor = 'vinke';
            villyd(this.s, 'rop', VOGNA.x, VOGNA.z, 1, 110);
        }
        if (d < 40)
            this.slaass(AASVOGN, VOGNA, () => {
                this.personer.torgeir.f.gjor = null;
                this.til('varde', V.vogn);
                this.si('torgeir', 'Er de borte? Er de helt borte?');
            });
    }
    /* ---------- 2. varden som brenner i øst ---------- */
    private lonn(trinn: number) {
        this.s.gaKamp(KAMPLONN[trinn] ?? 0);
    }
    private ilden() {
        if (this.trinn('varde') !== V.jorunn || this.askaKlar) return;
        if (this.naer(FALSK, 30))
            this.slaass(AASVARDE, FALSK, () => {
                this.askaKlar = true;
                this.lonn(V.aske);
                lyd('damp', 0.7);
                this.s.effekter.sprut(
                    FALSK.x,
                    bakke(FALSK.x, FALSK.z) + 2.8,
                    FALSK.z,
                    20,
                    ['#cfc6d6', '#8d8494'],
                    { fart: 1.6, opp: 4, s: 0.4, liv: 1.8, g: 0 }
                );
            });
    }
    /* ---------- 3. speilet ---------- */
    private knust = false;
    private speilr = 0;
    /** Sekunder igjen av lysglimtet. */
    private glimt = 0;
    private hint = 0;
    private speilet(dt: number) {
        const t = this.trinn('varde'),
            { s } = this;
        this.glimt = Math.max(0, this.glimt - dt);
        if (t !== V.speil || this.prater || this.knust) return;
        if (!this.kamp) {
            if (this.naer(SPEILET, 26))
                this.slaass(
                    AASSPEIL,
                    SPEILET,
                    () => {
                        s.tavle.sett({ sjef: null });
                        this.til('varde', V.holdt);
                        this.lonn(V.holdt);
                        this.siAlt(SIER.holdt);
                    },
                    () => {
                        s.tavle.sett({ sjef: null });
                        if (!this.naer(SPEILET, 70)) return;
                        this.knust = true;
                        lyd('knak', 1);
                        this.siAlt(SIER.knust);
                    }
                );
            return;
        }
        const { d } = this.kamp.rom.m;
        s.tavle.sett({ sjef: { navn: 'Speilet', liv: Math.ceil(Math.max(0, d[0])), maks: 100 } });
        if ((this.hint -= dt) < 0) {
            this.hint = 12;
            this.si('jorunn', this.neste(SIER.hold), 'peke');
        }
    }
    /** Når speilet er klart igjen, og hvor det blinker fra. */
    private get kanBlende() {
        return !!this.kamp && (this.kamp.rom.m.d[1] ?? 0) <= 0 && this.glimt <= 0;
    }
    private blend(fra: P, h: number) {
        const { s } = this,
            y = bakke(fra.x, fra.z) + h;
        this.glimt = 0.7;
        this.velg('blink');
        lyd('ring', 0.8, 5);
        s.kamera.stot(0.12);
        s.effekter.sprut(fra.x, y, fra.z, 40, ['#fff6d0', '#ffd97a', '#ffffff'], {
            fart: 13,
            opp: 2,
            s: 0.2,
            liv: 0.5,
            g: 0,
            glo: true,
        });
        for (const k of this.fiender)
            if (L(k, fra) < BLENDRER)
                s.effekter.sprut(
                    k.x,
                    s.gulv(k.x, k.z) + 1.4 * (k.stor ?? 1),
                    k.z,
                    8,
                    ['#fff6d0', '#ffffff'],
                    { fart: 2, opp: 3, s: 0.16, liv: 0.7, glo: true }
                );
    }
    /* ---------- 4. leiren og geitene ---------- */
    private led = 0;
    private gneist: Kryp | null = null;
    private gneistrop = 0;
    private blendet = false;
    private leiren(dt: number) {
        const { s } = this,
            t = this.trinn('varde');
        if (t === V.holdt && this.tent && this.naer(LOKKEVARDEN, 45))
            this.slaass(
                AASLOKK,
                LOKKEVARDEN,
                () => {
                    this.til('varde', V.lokket);
                    this.tenk(SIER.lokket[1]);
                },
                () => {
                    this.tent = false;
                }
            );
        else if (t === V.lokket && this.naer(LEIR, 42))
            this.slaass(AASLEIR, LEIR, () => {
                this.til('varde', V.vakter);
                this.tenk(SIER.vakterBorte);
            });
        else if (t === V.vakter && this.led > 0.2)
            this.slaass(
                AASGRIND,
                ved2(GRINDA, -10, 7),
                () => {
                    this.til('varde', V.geiter);
                    this.lonn(V.geiter);
                    this.tenk(SIER.geiterUte);
                    this.gneistrop = 1.5;
                },
                () => {
                    if (!this.naer(GRINDA, 80)) this.led = 0;
                }
            );
        else if (t === V.geiter && this.naer(LEIR, 34)) {
            if (!this.kamp && (this.gneistrop -= dt) > 0) return;
            const sted = ved2(LEIR, -2, 5);
            if (
                !this.kamp &&
                this.slaass(
                    GNEISTEN,
                    sted,
                    () => {
                        s.tavle.sett({ sjef: null });
                        this.gneist = null;
                        this.til('varde', V.gneist);
                        s.slippTing('edelstein', 1, sted.x, s.gulv(sted.x, sted.z) + 1, sted.z);
                        this.glitter(sted, 40, ['#ffb347', '#ff6a1f', '#ffe27a']);
                        this.om(2.4, () => this.tenk(SIER.krukke[0], 4));
                        this.om(6.6, () => this.tenk(SIER.krukke[1], 4.5));
                    },
                    () => {
                        this.gneist = null;
                        s.tavle.sett({ sjef: null });
                    }
                )
            ) {
                s.tavle.nyttSted('Gneisten', 'Han som tenner den gale varden');
                this.gneistrop = 2.5;
                lyd('brann', 1);
                villyd(s, 'brol', sted.x, sted.z, 1, 90);
                s.kamera.stot(0.3);
            }
        }
        if (t === V.geiter && this.kamp) {
            const k = this.fiender.find((q) => q.verv === 'gneist') ?? null;
            this.gneist = k;
            if (!k) return;
            s.tavle.sett({
                sjef: { navn: 'Gneisten', liv: Math.ceil(k.liv), maks: k.maks },
            });
            if (k.t === 'nede' && this.glimt > 0 && !this.blendet) {
                this.blendet = true;
                this.rop(this.neste(SIER.blendet), k, 5.2);
            } else if (k.t !== 'nede') this.blendet = false;
            if ((this.gneistrop -= dt) < 0) {
                this.gneistrop = 9;
                this.rop(this.neste(SIER.gneist), k, 5.2, 2.6);
            }
            if (Math.random() < dt * 16)
                s.effekter.sprut(
                    k.x,
                    s.gulv(k.x, k.z) + 3.4,
                    k.z,
                    2,
                    ['#ffd45a', '#ff7a24', '#ff5a1c'],
                    { fart: 0.8, opp: 2.6, s: 0.13, liv: 0.9, g: 0, glo: true }
                );
        }
    }
    /** Geitene: i grinda, på vei hjem, og på beitet når alt er over. */
    private geiter: Dyr[] = [];
    private braek = 3;
    private flokken(dt: number) {
        const { s } = this,
            t = this.trinn('varde'),
            i = t < V.geiter && this.led < 0.2,
            hjemme = t >= V.gneist,
            sted = hjemme ? BEITET : GRINDA,
            vil = this.naer(sted, i || hjemme ? 85 : 130) || (this.led > 0 && !hjemme);
        if (!vil || (!this.geiter.length && !i && !hjemme)) {
            if (this.geiter.length && !this.geiter.some((d) => this.naer(d, 95))) this.vekk();
            if (!this.geiter.length) return;
        }
        if (!this.geiter.length)
            for (let k = 0; k < GEITER; k++) {
                const a = k * 1.256 + 0.4,
                    r = hjemme ? 4 + (k % 3) * 2.2 : 2.3;
                this.geiter.push(
                    s.funn.dyr.gjest(
                        'geit',
                        sted.x + Math.sin(a) * r,
                        sted.z + Math.cos(a) * r,
                        k === 4 ? 0.62 : 0.95 + (k % 3) * 0.08
                    )
                );
            }
        if ((this.braek -= dt) < 0) {
            this.braek = i ? 3.2 : 6;
            const d = this.geiter[Math.floor(Math.random() * GEITER)];
            villyd(s, 'braek', d.x, d.z, 0.7, 60);
        }
        this.geiter.forEach((d, k) => {
            const q = d.manus;
            if (!q) return;
            if (!i && !hjemme) {
                // Ut gjennom grinda, og så hjem over bakkene.
                const ut = ved2(GRINDA, -8, 3),
                    maal = d.x > GRINDA.x - 5 ? ut : BEITET;
                d.r += vinkel(Math.atan2(maal.x - d.x, maal.z - d.z), d.r) * Math.min(1, dt * 6);
                q.fart = this.led > 0.2 + k * 0.5 ? 6.6 : 0;
                q.nikk = 0;
                if (!this.naer(d, 95)) q.fart = 0;
            } else {
                const u = s.naa * 0.11 + k * 0.37,
                    gaar = u % 1 < (i ? 0.2 : 0.35),
                    hjem = L(d, sted) > (i ? 3 : 11);
                if (hjem)
                    d.r +=
                        vinkel(Math.atan2(sted.x - d.x, sted.z - d.z), d.r) * Math.min(1, dt * 3);
                else if (gaar) d.r += Math.sin(u * 31 + k) * dt * 1.6;
                q.fart = gaar || hjem ? 0.8 : 0;
                q.nikk = q.fart || i ? 0 : 1;
            }
        });
    }
    private vekk() {
        for (const d of this.geiter) this.s.funn.dyr.fjern(d);
        this.geiter = [];
    }

    /* ---------- 5. Gammelulven ---------- */
    private ulv: { k: Kryp; v: Syn } | null = null;
    private ulvlapp: Lapp = {
        id: 'aa:ulv',
        navn: 'Gammelulven',
        rolle: 'Passer på geitene',
        x: 0,
        y: 0,
        z: 0,
        langt: 40,
        sier: '',
    };
    private bitt = 0;
    private hyl = 6;
    private ulven(dt: number) {
        const { s } = this,
            t = this.trinn('ulv'),
            kan = this.ferdig('varde');
        if (!kan) return;
        if (t === U.sett && this.naer(HIET, 26)) {
            this.til('ulv', U.hi);
            this.tenk(SIER.ulvHi, 4);
        }
        if (t === U.hi && this.naer(HIET, 32))
            this.slaass(AASULVER, ved2(HIET, 3, -8), () => {
                this.til('ulv', U.flokk);
                this.lonn(V.torgeir);
                this.tenk(SIER.ulvVant, 4.5);
            });
        const hjem = t >= U.ferdig ? ved2(BEITET, 7, -4) : ved2(HIET, 0.4, -5.5),
            vis = t >= U.hi && (t === U.baand || this.naer(hjem, 110));
        if (!vis) {
            this.ulv = null;
            return;
        }
        if (!this.ulv) {
            const k = nyttKryp('ulv', hjem.x, hjem.z, 1, -91);
            k.stor = 1.18;
            this.ulv = { k, v: { y: bakke(k.x, k.z), fase: 0, vis: 1, helling: 0 } };
        }
        const { k, v } = this.ulv,
            fiende = this.fiender
                .filter((q) => q.dyr === 'ulv')
                .sort((a, b) => L(a, k) - L(b, k))[0],
            j = s.jeg,
            // Ser den halsbåndet, kommer den bort til deg.
            hit = t === U.baand || (t === U.flokk && L(j, k) < 14 && this.har('halsbaand')),
            maal: P =
                fiende ??
                (hit
                    ? t === U.flokk
                        ? j
                        : ved2(j, -Math.sin(j.r) * 2.6, -Math.cos(j.r) * 2.6)
                    : hjem),
            l = L(k, maal),
            naer = fiende ? 1.7 : t === U.flokk && hit ? 2 : 1.2,
            fart = l < naer ? 0 : fiende ? 6.5 : t === U.baand ? klem(l * 1.3, 0, 9) : 2;
        v.farge = [1.9, 1.86, 1.95];
        v.baand = t >= U.baand;
        if (l > 60) Object.assign(k, { x: maal.x, z: maal.z });
        this.bitt -= dt;
        if (k.t === 'slag' && (k.tid -= dt) <= 0) k.t = 'ro';
        if (fiende && l < 2.2 && this.bitt < 0) {
            this.bitt = 1.5;
            k.t = 'slag';
            k.tid = 0.22;
            s.fiender.slaa(fiende, 2 + fiende.maks * 0.06, k.x, k.z, 2, []);
            villyd(s, 'knurr', k.x, k.z, 0.8, 40);
        }
        const vend =
            fiende || fart
                ? Math.atan2(maal.x - k.x, maal.z - k.z)
                : Math.atan2(j.x - k.x, j.z - k.z);
        k.r += vinkel(vend, k.r) * Math.min(1, dt * 7);
        if (fart) {
            const q = { x: k.x + Math.sin(k.r) * fart * dt, z: k.z + Math.cos(k.r) * fart * dt };
            s.kolliderer(q, 0.5);
            k.x = q.x;
            k.z = q.z;
        }
        k.fart = bland(k.fart, fart / 4.6, Math.min(1, dt * 8));
        v.fase += dt * k.fart * 13;
        const y = s.gulv(k.x, k.z);
        v.y += (y - v.y) * Math.min(1, dt * 14);
        v.helling = Math.atan2(s.gulv(k.x + Math.sin(k.r), k.z + Math.cos(k.r)) - y, 1);
        if (t >= U.ferdig && s.himmel.klokke > 21 && (this.hyl -= dt) < 0) {
            this.hyl = 40;
            villyd(s, 'ul', k.x, k.z, 0.5, 90);
        }
        Object.assign(this.ulvlapp, { x: k.x, y: v.y + 1.9, z: k.z });
    }
    /** Ulven tegnes sammen med de andre dyrene, se spill.ts. */
    tegnUlven(flokk: { tegn: (k: Kryp, v: Syn) => void }) {
        if (this.her && this.ulv) flokk.tegn(this.ulv.k, this.ulv.v);
    }

    /* ---------- 6. Halvard på ryggen ---------- */
    private prat2 = 0;
    private baerer(dt: number) {
        const { s } = this,
            j = s.jeg,
            { f } = this.personer.halvard;
        f.gjor = this.halvardPaa ? 'sitte' : f.gjor === 'sitte' ? null : f.gjor;
        if (!this.halvardPaa) {
            // Han sitter på benken til han er oppe.
            if (this.synlig('halvard') && L(f, BENKEN) < 1) {
                f.gjor = 'sitte';
                f.y = s.gulv(BENKEN.x, BENKEN.z) + 0.1;
            }
            return;
        }
        const t = this.trinn('halvard');
        if (s.nede > 0) {
            this.halvardPaa = false;
            this.plasser('halvard', BENKEN);
            return;
        }
        const r = j.r;
        Object.assign(f, {
            x: j.x - Math.sin(r) * 0.46,
            z: j.z - Math.cos(r) * 0.46,
            y: j.y + j.hopp + 0.62,
            r: r + Math.PI,
            vilR: r + Math.PI,
            fart: 0,
        });
        this.prat2 -= dt;
        if (t === H.stol && this.naer(TROLLPLASS, 24)) {
            if (
                this.slaass(AASTROLL, TROLLPLASS, () => {
                    this.til('halvard', H.troll);
                    this.lonn(V.aske);
                    this.ties();
                    this.si('halvard', SIER.halvardVant, 'juble');
                    this.prat2 = 5;
                }) &&
                this.prat2 < 0 &&
                !this.prater &&
                this.fiender.length === 1 &&
                this.fiender[0].liv === this.fiender[0].maks
            ) {
                this.prat2 = 4;
                this.si('halvard', SIER.halvardTroll, 'vinke');
            }
        }
        const slaar = this.fiender.find((k) => k.t === 'varsel' && L(k, j) < 9);
        if (slaar && this.prat2 < 0) {
            this.prat2 = 2.6;
            this.ties();
            this.si('halvard', this.neste(SIER.halvardVarsel), 'peke');
        } else if (!this.kamp && this.prat2 < 0 && !this.prater) {
            this.prat2 = 11;
            this.si('halvard', this.neste(SIER.halvardBaeres), 'peke');
        }
    }

    /* ---------- det de sier uten at du spør ---------- */
    private smaatid = 5;
    private smaaprat(dt: number) {
        const { s } = this,
            t = this.trinn('varde'),
            { steder } = s.samfunn;
        if ((this.smaatid -= dt) > 0 || this.prater || this.lenge < 5 || s.tavle.s.vindu) return;
        this.smaatid = 14;
        if (!this.naer(this.midt, 26) || steder.i !== AASENE) return;
        const sint = steder.liv.boere.find((a) => L(a.f, s.jeg) < 14);
        if (sint && t >= V.torgeir && t < V.holdt)
            this.rop(this.neste(SIER.folkSint), sint.f, 2.4, 3);
        else if (!this.trinn('halvard') && this.naer(BENKEN, 14))
            this.si('halvard', this.neste(SIER.halvardFoer), 'peke');
    }

    /* ---------- det du kan gjøre ---------- */
    protected merkene() {
        const t = this.trinn('varde'),
            u = this.trinn('ulv'),
            h = this.trinn('halvard');
        this.merk('torgeir', t === V.vogn ? 'ny' : t === V.gneist || u === U.baand ? 'klar' : null);
        this.merk('jorunn', t === V.torgeir ? 'ny' : t === V.aske ? 'klar' : null);
        this.merk(
            'halvard',
            !h && AASBOKA.oppdrag.halvard.kan(this.s.sp)
                ? 'ny'
                : h === H.spurt && this.har('baerestol')
                  ? 'klar'
                  : null
        );
    }
    protected handlinger(): Handling[] {
        const { s } = this,
            t = this.trinn('varde'),
            u = this.trinn('ulv'),
            h = this.trinn('halvard'),
            l: Handling[] = [],
            gjor = (p: P, r: number, tekst: string, g: () => void) =>
                l.push({ p, r, tekst, gjor: g });
        // I kamp er speilet det eneste du bruker hendene til.
        if (this.kamp) {
            if (t === V.speil && this.kanBlende)
                gjor(SPEILET, 5.5, 'Snu speilet mot dem', () => this.blend(SPEILET, 1.8));
            if (t === V.geiter && this.gneist && this.kanBlende && this.naer(this.gneist, BLENDRER))
                gjor(this.gneist, BLENDRER, 'Blend Gneisten', () => {
                    const j = s.jeg;
                    this.blend(j, 1.8);
                });
            return l;
        }
        /* varden */
        if (t >= V.vogn)
            l.push(
                ...this.prat('torgeir', 'Snakk med Torgeir', () => {
                    this.ties();
                    if (t === V.vogn) {
                        this.til('varde', V.torgeir);
                        this.lonn(V.torgeir);
                        this.siAlt(SIER.torgeir);
                    } else if (t === V.gneist) this.takk();
                    else if (u === U.baand) this.ulvetakk();
                    else
                        this.si(
                            'torgeir',
                            this.neste(t >= V.ferdig ? SIER.torgeirEtter : SIER.torgeirVent)
                        );
                })
            );
        if (t >= V.torgeir)
            l.push(
                ...this.prat(
                    'jorunn',
                    t === V.aske ? 'Fortell Jorunn om tussene' : 'Snakk med Jorunn',
                    () => {
                        this.ties();
                        if (t === V.torgeir) {
                            this.til('varde', V.jorunn);
                            this.askaKlar = false;
                            this.siAlt(SIER.jorunn);
                            lyd('brann', 0.6);
                        } else if (t === V.aske) {
                            this.til('varde', V.plan);
                            this.siAlt(SIER.plan);
                            // Skinnet får du av henne. Kobberet hakker du ut rett ved basen.
                            if (!this.har('skinn')) {
                                const { x, y, z } = this.personer.jorunn.f;
                                s.slippTing('skinn', 1, x, y + 1.2, z);
                            }
                        } else if (t === V.gneist) this.takk();
                        else if (t === V.speil && this.knust) this.reis();
                        else
                            this.si(
                                'jorunn',
                                this.neste(
                                    t === V.jorunn
                                        ? SIER.jorunnVent
                                        : t === V.plan
                                          ? SIER.planVent
                                          : t >= V.ferdig
                                            ? SIER.jorunnEtter
                                            : SIER.holdtVent
                                ),
                                'peke'
                            );
                    }
                )
            );
        if (t === V.jorunn && this.askaKlar)
            gjor(ASKA, 4.5, 'Se i aska', () => {
                this.til('varde', V.aske);
                this.tenk(SIER.aske[0]);
                this.om(3.8, () => this.tenk(SIER.aske[1]));
            });
        if (t === V.plan && this.har('solspeil'))
            gjor(SPEILET, 3.6, 'Sett opp speilet', () => {
                this.bruktOpp('solspeil');
                this.til('varde', V.speil);
                lyd('bygg', 1);
                s.gaXp('snekre', 60);
                this.glimt = 0.7;
                this.siAlt(SIER.speil);
            });
        if (t === V.speil && this.knust) gjor(SPEILET, 3.6, 'Reis speilet', () => this.reis());
        if (t === V.holdt && !this.tent)
            gjor(LOKKEVARDEN, 4.6, 'Tenn varden', () => {
                this.tent = true;
                lyd('brann', 1);
                s.kamera.stot(0.15);
                this.glitter(LOKKEVARDEN, 30, ['#ffb347', '#ff6a1f', '#ffe27a']);
                this.om(1.2, () => this.tenk(SIER.lokket[0]));
            });
        if (t === V.vakter && !this.led)
            gjor(FORAN_GRINDA, 6, 'Åpne grinda', () => {
                this.led = 0.01;
                lyd('tre', 1);
                villyd(s, 'braek', GRINDA.x, GRINDA.z, 1, 80);
                this.tenk(SIER.geiter[0], 2.6);
                this.om(2.8, () => this.tenk(SIER.geiter[1]));
            });
        /* ulven */
        if (t >= V.ferdig && !u)
            gjor(ULVESPOR[0], 4.5, 'Se på sporene', () => {
                this.til('ulv', U.sett);
                this.tenk(SIER.ulvSer, 4.6);
            });
        if (u === U.flokk && this.ulv && this.har('halsbaand'))
            gjor(this.ulv.k, 3.2, 'Gi ulven halsbåndet', () => {
                this.bruktOpp('halsbaand');
                this.til('ulv', U.baand);
                lyd('ring', 0.6, 2);
                this.glitter(this.ulv!.k, 14);
                this.tenk(SIER.ulvPaa, 3.6);
                this.om(3.8, () => this.tenk(SIER.ulvBaand));
            });
        if (u >= U.ferdig && this.ulv)
            gjor(this.ulv.k, 2.4, 'Klapp Gammelulven', () => {
                lyd('fro', 0.4);
                this.s.effekter.sprut(
                    this.ulv!.k.x,
                    this.ulv!.v.y + 1.6,
                    this.ulv!.k.z,
                    5,
                    ['#ff8fa0', '#ffc2cc'],
                    { fart: 0.8, opp: 2.4, s: 0.2, liv: 1.2, g: 0 }
                );
            });
        /* Halvard */
        if (this.halvardPaa) {
            if (h === H.troll) gjor(STORVARDEN, 9, 'Sett ned Halvard', () => this.oppe());
        } else if (AASBOKA.oppdrag.halvard.kan(s.sp) || h) {
            const loft = h === H.stol || h === H.troll || (h === H.spurt && this.har('baerestol'));
            l.push(
                ...this.prat(
                    'halvard',
                    loft ? 'Løft Halvard opp på ryggen' : 'Snakk med Halvard',
                    () => {
                        this.ties();
                        if (!h) {
                            this.til('halvard', H.spurt);
                            this.siAlt(SIER.halvard);
                        } else if (loft) {
                            if (h === H.spurt) {
                                this.bruktOpp('baerestol');
                                this.til('halvard', H.stol);
                                s.gaXp('snekre', 50);
                            }
                            this.halvardPaa = true;
                            this.prat2 = 6;
                            lyd('dunk', 0.4);
                            this.si('halvard', SIER.halvardOpp, 'juble');
                        } else
                            this.si(
                                'halvard',
                                this.neste(h === H.spurt ? SIER.halvardVent : SIER.halvardEtter)
                            );
                    }
                )
            );
        }
        return l;
    }
    private reis() {
        this.knust = false;
        this.ties();
        lyd('bygg', 0.8);
        this.si('jorunn', SIER.hold[1], 'peke');
    }
    private takk() {
        this.ties();
        this.siAlt(SIER.hjem);
        this.lonn(V.ferdig);
        this.belonn(
            'varde',
            [
                ['edelstein', 1],
                ['suppe', 3],
            ],
            TORGEIRS,
            'hule:varde'
        );
        this.s.tavle.nyttSted('Vardene er tent', 'Nå vet alle at de kan stole på dem');
    }
    private ulvetakk() {
        this.siAlt(SIER.ulvHjem);
        this.lonn(V.aske);
        this.belonn('ulv', [], TORGEIRS);
    }
    private oppe() {
        this.halvardPaa = false;
        this.plasser('halvard', TOPPEN, 0.8);
        this.ties();
        this.siAlt(SIER.halvardTopp);
        this.lonn(V.aske);
        this.belonn('halvard', [['edelstein', 1]], TOPPEN);
    }

    /* ---------- hvert bilde ---------- */
    protected bygg() {
        const { s } = this,
            M = AASMODELLER,
            geo: Partial<Record<keyof typeof M, T.BufferGeometry>> = {},
            sett = (navn: string, m: keyof typeof M, p: P, r = 0, y = 0) =>
                (this.m[navn] = this.mesh((geo[m] ??= M[m]()), p, r, y));
        sett('stor', 'storvarde', STORVARDEN, 0.4);
        sett('falsk', 'sviddvarde', FALSK, 1.1);
        KJEDEN.forEach((p, i) => sett(`kjede${i}`, 'varde', p, i + 0.6));
        sett('lokk', 'varde', LOKKEVARDEN, 2);
        sett('stativ', 'stativ', SPEILET);
        sett('skive', 'skive', SPEILET, 0, 1.75);
        sett('rygg', 'skive', SPEILET);
        this.m.rygg.scale.setScalar(0.62);
        this.m.vogn = this.mesh(vogn(), VOGNA, 1.9);
        this.m.vogn.rotation.z = 0.32;
        sett('last', 'last', VOGNA, 0.4);
        sett('kve', 'kve', GRINDA);
        sett('led', 'led', ved2(GRINDA, -4.45, -1.3));
        sett('hi', 'hi', HIET, Math.PI);
        sett('benk', 'benk', BENKEN, Math.atan2(this.midt.x - BENKEN.x, this.midt.z - BENKEN.z));
        sett('vimpel', 'vimpel', ved2(STORVARDEN, -2.8, -1.6));
        sett('stol', 'stol', BENKEN);
        const telt = trolltelt(),
            pal = palisade();
        for (const [x, z, r] of TELT) this.mesh(telt, ved2(LEIR, x, z), r);
        for (const [x, z, r] of GJERDET) this.mesh(pal, ved2(LEIR, x, z), r);
        this.mesh(totem(), ved2(LEIR, 8, -9), -0.6);
        this.mesh(baalmodell(), LEIR);
        for (const [p, r] of [
            [STORVARDEN, 9],
            [FALSK, 7],
            [LOKKEVARDEN, 5],
            [LEIR, 23],
            [HIET, 8],
            [VOGNA, 7],
            [TROLLPLASS, 7],
            [BENKEN, 2],
            [ASKA, 3],
            ...KJEDEN.map((p) => [p, 4]),
        ] as [P, number][])
            s.natur.rydd(p.x, p.z, r);
        for (const l of [ULVESPOR, VARDESTI])
            for (const p of kurven(l as P[], 3)) s.natur.rydd(p.x, p.z, 1.8);
        this.spor.push(
            // Aska, og føttene som gikk i den.
            new Bakkespor(this.rot, '#2a2430', FALSK, (b) => {
                b.flate(FALSK.x + 2.2, FALSK.z + 1.9, 3.8, 0.85);
            }),
            new Bakkespor(this.rot, '#d8cfd6', FALSK, (b) => {
                for (let i = 0; i < 9; i++) {
                    const u = i % 2 ? 0.17 : -0.17,
                        x = FALSK.x + 1.6 + i * 0.36,
                        z = FALSK.z + 1 + i * 0.42;
                    b.fot(x + u, z - u, 0.7, 0.4, true, 0.8);
                }
            }),
            // Potene til Gammelulven.
            new Bakkespor(this.rot, '#2b2016', ULVESPOR[3], (b) =>
                kurven(ULVESPOR as P[], 0.95).forEach((p, i) => {
                    const u = i % 2 ? 0.2 : -0.2,
                        x = p.x + Math.cos(p.r) * u,
                        z = p.z - Math.sin(p.r) * u;
                    b.flekk(x, z, p.r, 0.13, 0.12, 0.9);
                    for (const v of [-0.55, -0.18, 0.18, 0.55])
                        b.flekk(
                            x + Math.sin(p.r + v) * 0.22,
                            z + Math.cos(p.r + v) * 0.22,
                            p.r + v,
                            0.05,
                            0.075,
                            0.9
                        );
                })
            )
        );
    }
    protected stegHer(dt: number) {
        const { m, s } = this,
            t = this.trinn('varde'),
            j = s.jeg;
        this.vogna(dt);
        this.ilden();
        this.speilet(dt);
        this.leiren(dt);
        this.flokken(dt);
        this.ulven(dt);
        this.baerer(dt);
        this.smaaprat(dt);
        // Vogna står i veien til Torgeir har snakket ut. Så ruller han den hjem.
        m.vogn.visible = m.last.visible = t < V.torgeir || (L(VOGNA, j) < 55 && this.vognStaar);
        if (t < V.torgeir) this.vognStaar = true;
        else if (L(VOGNA, j) > 55) this.vognStaar = false;
        m.stativ.visible = t >= V.plan;
        m.skive.visible = t >= V.speil;
        const mot =
                t === V.speil && this.fiender[0]
                    ? Math.atan2(this.fiender[0].x - SPEILET.x, this.fiender[0].z - SPEILET.z)
                    : 0.7 + Math.sin(s.naa * 0.5) * 0.25,
            ligger = this.knust && t === V.speil;
        this.speilr += vinkel(mot, this.speilr) * Math.min(1, dt * 4);
        m.skive.rotation.set(ligger ? -1.4 : -0.12, this.speilr, 0, 'YXZ');
        m.skive.position.y = bakke(SPEILET.x, SPEILET.z) + (ligger ? 0.2 : 1.75);
        // Speilet på ryggen din, fra Storvarden og til Gneisten er borte.
        m.rygg.visible =
            t >= V.holdt && t < V.gneist && s.kropp.modus === 'gaa' && !this.halvardPaa;
        if (m.rygg.visible) {
            const opp = this.glimt > 0;
            m.rygg.position.set(
                j.x + Math.sin(j.r) * (opp ? 0.6 : -0.42),
                j.y + j.hopp + (opp ? 1.7 : 1.15),
                j.z + Math.cos(j.r) * (opp ? 0.6 : -0.42)
            );
            m.rygg.rotation.set(opp ? -0.1 : 0.12, opp ? j.r : j.r + Math.PI, 0, 'YXZ');
        }
        if (this.led > 0 && t < V.gneist) this.led = Math.min(4, this.led + dt);
        m.led.rotation.y = t >= V.geiter ? -1.9 : -1.9 * Math.min(1, this.led * 1.4);
        m.vimpel.visible = t >= V.ferdig;
        m.stol.visible = this.halvardPaa;
        if (this.halvardPaa) {
            m.stol.position.set(
                j.x - Math.sin(j.r) * 0.3,
                j.y + j.hopp + 0.72,
                j.z - Math.cos(j.r) * 0.3
            );
            m.stol.rotation.y = j.r + Math.PI;
        }
        this.spor[0].m.visible = this.spor[1].m.visible = t >= V.jorunn;
        this.spor[2].m.visible = t >= V.ferdig;
    }
    private vognStaar = false;
    protected forlatt() {
        this.halvardPaa = false;
        this.tent = this.knust = false;
        this.ulv = null;
        this.gneist = null;
        if (this.trinn('varde') < V.geiter) this.led = 0;
        if (this.geiter.length) this.vekk();
    }
    protected tegnHer() {
        if (this.ulv) this.s.lapper.vis(this.ulvlapp);
    }
    protected hindre(): [P, number][] {
        const t = this.trinn('varde');
        return [
            [STORVARDEN, 1.95],
            [FALSK, 1.4],
            [LOKKEVARDEN, 1.4],
            ...KJEDEN.map((p): [P, number] => [p, 1.4]),
            ...(this.m.vogn?.visible ? ([[VOGNA, 1.5]] as [P, number][]) : []),
            ...(t >= V.plan ? ([[SPEILET, 0.7]] as [P, number][]) : []),
            [ved2(HIET, 0, 1.6), 2.6],
            [LEIR, 0.8],
            ...TELT.map(([x, z]): [P, number] => [ved2(LEIR, x, z), 1.7]),
        ];
    }
}
