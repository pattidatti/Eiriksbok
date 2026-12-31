// «Huset som forsvant», slik du ser det: Rusk som hamrer på porten med døra på ryggen, tråden gjennom skogen, snella
// han sveiver på, og Nøstemor som blir dratt ut i dagslyset. Reglene og alt de sier, står i regler/husfolk.ts,
// modellene i scene/husdeler.ts, og enden på tråden nede i Rothulen i rothula.ts.

import * as T from 'three';
import { lyd } from '../lyd';
import type { P } from '../regler/fortelling';
import {
    DAGSLYSET,
    H,
    HALVVEIS,
    HULLET,
    HUSBOKA,
    HUSNIVA,
    INNENFOR,
    KAMPLONN,
    NYHUSET,
    PORTPLASSEN,
    ROTHULEN,
    SIER,
    SNELLA,
    TRAADEN,
    klarForHuset,
    type Husoppdrag,
} from '../regler/husfolk';
import { HUSHULL, HUSPORT, HUSSNELLE, HUSSTI, NOSTEMOR } from '../regler/scener';
import { STABELEN, TRINN, trinnet as iSkogen } from '../regler/skogfolk';
import { niva } from '../regler/spiller';
import { drei, nyFigur, type Figur } from '../scene/figur';
import { HUSMODELLER, traadmodell } from '../scene/husdeler';
import { navngi, navnPaa } from '../scene/navnelapper';
import { Bakkespor, Ruskdukke, SKOGMODELLER, kurven } from '../scene/skogfolk';
import type { Spill } from '../spill';
import { villyd } from '../villyd';
import { Fortelling, L, type Handling, type Skritt } from './fortelling';
import { GUNNHILD, GUNNHILD_HJEMME, VETLE, VETLE_HJEMME } from './skogen';

const ved2 = (p: P, x: number, z: number): P => ({ x: p.x + x, z: p.z + z }),
    /** Dit Rusk stikker av når det blir farlig, og der han står og sveiver. */
    SVEIVEN = ved2(SNELLA, 1.9, 0.6),
    HULLKANT = ved2(HULLET, -5.2, -2.5),
    /** Utenfor Rothulen, der han venter mens du er nede. */
    VENTER = ved2(SNELLA, 3.4, 2.2),
    /** Der tråden kommer ut av hula. */
    MUNN: P = {
        x: ROTHULEN.x + Math.sin(ROTHULEN.r) * 2.5,
        z: ROTHULEN.z + Math.cos(ROTHULEN.r) * 2.5,
    },
    /** Huset ligger her når det er dratt ut. */
    DRATT = { ...ved2(SNELLA, -9, -8), r: 0.9 },
    /** Så lenge må det være stille på Skogkanten før noe skjer, i sekunder. Sitter du ved bålet, går det fortere. */
    STILLE = 110,
    VEDBAAL = 8,
    /** Så ofte klarer Rusk å velte Nøstemor. */
    NAPP = 15;

export class Huset extends Fortelling<Husoppdrag> {
    protected readonly orden = ['hus'] as const;
    private m: Record<string, T.Mesh> = {};
    private dukke: Ruskdukke | null = null;
    private dor: T.Mesh | null = null;
    constructor(s: Spill) {
        super(s, HUSBOKA);
        const t = () => this.trinn('hus'),
            iSving = () => this.hamrer || (t() >= H.porten && (t() < H.ferdig || this.prater)),
            // Hoggerne er med deg ved porten, og så går de hjem.
            hogger = (f: Figur, hjemme: P, ute: P) => ({
                f,
                sted: () => (iSving() ? (t() < H.rusk ? ute : hjemme) : null),
                mot: () => (t() < H.porten ? PORTPLASSEN : INNENFOR),
                fart: 6,
                fri: () => this.slaassMed(f),
            });
        const g = navngi(nyFigur(GUNNHILD), {
                id: 'hus:gunnhild',
                navn: 'Gunnhild',
                rolle: 'Hogger',
                langt: 60,
            }),
            v = navngi(nyFigur(VETLE), {
                id: 'hus:vetle',
                navn: 'Vetle',
                rolle: 'Hogger. Redd for høyder',
                langt: 60,
            });
        g.holder = 'oks';
        this.personer = {
            gunnhild: hogger(g, GUNNHILD_HJEMME, ved2(PORTPLASSEN, -5.5, -3)),
            vetle: hogger(v, VETLE_HJEMME, ved2(PORTPLASSEN, -8, -5.5)),
            rusk: {
                f: navngi(nyFigur({ ...VETLE }), {
                    id: 'hus:rusk',
                    navn: 'Rusk',
                    rolle: 'Mangler et hus',
                    langt: 60,
                }),
                sted: () => (this.hamrer || t() >= H.porten ? this.ruskSted : null),
                mot: () => (t() === H.drar || t() === H.snelle ? MUNN : HULLET),
                fart: 6.4,
                // Han er en dukke med store føtter, og ikke en vanlig figur.
                tegner: true,
            },
        };
    }
    private get ruskSted(): P {
        const t = this.trinn('hus');
        if (t < H.rusk) return INNENFOR;
        if (t < H.hullet) return HULLKANT;
        if (t < H.snelle) return this.naer(HULLET, 60) && t < H.sti ? HULLKANT : VENTER;
        if (t < H.slaatt) return SVEIVEN;
        return t < H.ferdig ? (this.naer(this.midt, 130) ? INNENFOR : SVEIVEN) : this.foranHuset;
    }
    private get foranHuset(): P {
        const { x, z, r } = NYHUSET,
            [a, b] = [2.9, 3.4];
        return {
            x: x + a * Math.cos(r) + b * Math.sin(r),
            z: z - a * Math.sin(r) + b * Math.cos(r),
        };
    }
    /** Har denne historien lånt Gunnhild og Vetle? Da står de ikke ved bålet i skogen.ts. */
    get laaner() {
        return this.synlig('gunnhild');
    }
    /** Er huset til Rusk borte fra skogen? */
    get borte() {
        return this.hamrer || this.trinn('hus') >= H.porten;
    }
    get vaaknested() {
        const t = this.trinn('hus');
        if (t >= H.ferdig || (!t && !this.hamrer)) return null;
        if (t >= H.sti && this.naer(SNELLA, 110))
            return { ...ved2(SNELLA, -26, 1), r: 1.6, y: undefined, hvor: 'ved Rothulen' };
        return this.naer(this.midt, 160)
            ? { ...ved2(this.midt, -6, 6), r: 1.2, y: undefined, hvor: 'på Skogkanten' }
            : null;
    }
    /** Du har enden på tråden. Kommer fra Rothulen. */
    traad() {
        this.til('hus', H.traad);
        this.lonn(H.traad);
    }

    /* ---------- mål ---------- */
    protected begynn(): Skritt | null {
        const { s } = this;
        if (this.trinn('hus') || niva(s.sp, 'slaas') < HUSNIVA) return null;
        const m = (id: string, tekst: string, om: string, p: P, ikon = 'tegn:folk'): Skritt => ({
            id,
            tekst,
            om,
            ikon,
            p,
        });
        if (this.hamrer)
            return m('hamrer', 'Noen hamrer på østporten!', '', PORTPLASSEN, 'tegn:fare');
        if (iSkogen(s.sp, 'vev') < TRINN.vev.ferdig)
            return m('vev', 'Hør hva Gunnhild roper om', 'Hun kommer løpende til bålet', this.midt);
        if (iSkogen(s.sp, 'dor') < TRINN.dor.ferdig)
            return m('dor', 'Finn ut hvem som tok en stokk', 'Se på stabelen', STABELEN, 'tre');
        return m(
            'stille',
            'Hvil litt ved bålet',
            'Skogen er altfor stille i dag',
            this.midt,
            'ild'
        );
    }
    protected skritt(): Skritt | null {
        const t = this.trinn('hus'),
            q = HUSBOKA.oppdrag.hus.skritt[t],
            m = (p: P & { y?: number }, tekst = q.skal, om = '', ikon = 'tegn:folk'): Skritt => ({
                id: `${t}${tekst === q.skal ? '' : tekst.length}`,
                tekst,
                om,
                ikon,
                p,
            }),
            lag = () =>
                this.lages(
                    'snelle',
                    `${t}lag`,
                    'Lag ei diger snelle',
                    '10 tre og 1 tau på arbeidsbenken'
                );
        switch (t) {
            case H.porten:
                return m(this.personer.rusk.f);
            case H.rusk:
                return this.hullKlar
                    ? m(HULLET, 'Se ned i hullet')
                    : m(HULLET, undefined, '', 'tegn:fare');
            case H.hullet:
                return this.har('snelle') ? m(this.langs(), undefined, '', 'snelle') : lag();
            case H.sti:
                return m(ROTHULEN, undefined, q.raad, 'tegn:hule');
            case H.traad:
                return this.har('snelle') ? m(SNELLA, undefined, '', 'snelle') : lag();
            case H.snelle:
                return m(SNELLA, undefined, 'Rusk sveiver', 'tegn:fare');
            case H.drar:
                return m(this.sjef ?? DAGSLYSET, undefined, '', 'tegn:fare');
            default:
                return m(this.personer.gunnhild.f);
        }
    }
    /** Pila følger tråden, så du går rundt den store monsterleiren og ikke gjennom den. */
    private langs(): P {
        const j = this.s.jeg;
        let n = 0;
        TRAADEN.forEach((p, i) => {
            if (L(p, j) < L(TRAADEN[n], j)) n = i;
        });
        return L(TRAADEN[n], j) > 30 ? TRAADEN[n] : TRAADEN[Math.min(TRAADEN.length - 1, n + 1)];
    }

    /* ---------- 1. porten ---------- */
    private ro = 0;
    /** Rusk er på vei til porten, eller står og hamrer på den. */
    private hamrer = false;
    private ropt = 0;
    private lonn(trinn: number) {
        this.s.gaKamp(KAMPLONN[trinn] ?? 0);
    }
    private porten(dt: number) {
        const { s } = this;
        if (this.trinn('hus') || !klarForHuset(s.sp) || niva(s.sp, 'slaas') < HUSNIVA) return;
        const d = L(this.midt, s.jeg),
            { f } = this.personer.rusk;
        if (!this.hamrer) {
            const rolig = !s.tavle.s.vindu && !s.feiring.naa && s.nede <= 0 && s.fiender.fare < 0.2;
            if (!rolig || d > 60) return;
            const foer = this.ro;
            this.ro += dt * (d < 9 ? STILLE / VEDBAAL : 1);
            if (foer < STILLE * 0.6 && this.ro >= STILLE * 0.6) this.tenk(SIER.stille[0], 3.4);
            if (this.ro < STILLE) return;
            this.hamrer = true;
            this.plasser('rusk', ved2(PORTPLASSEN, 13, 24), -2.4);
            this.plasser('gunnhild', GUNNHILD_HJEMME);
            this.plasser('vetle', VETLE_HJEMME);
            this.ropt = 0.4;
            villyd(s, 'rop', f.x, f.z, 1, 160);
            s.kamera.stot(0.1);
            s.tavle.endret();
        }
        if ((this.ropt -= dt) < 0 && !this.kamp) {
            this.ropt = 4.6;
            this.rop(this.neste(SIER.hamrer), f, 3.4, 3);
            lyd('tre', d < 50 ? 1 : 0.5);
        }
        if (this.naer(PORTPLASSEN, 24) || L(f, INNENFOR) < 3)
            this.slaass(HUSPORT, PORTPLASSEN, () => {
                this.til('hus', H.porten);
                this.hamrer = false;
                this.lonn(H.porten);
                this.tenk(SIER.portVant, 4);
            });
    }

    /* ---------- hoggerne slåss med deg ---------- */
    private hugg = 0;
    private kast = 2;
    private hoer = 3;
    /** Gunnhild går løs på den nærmeste, og Vetle kaster ild fra avstand. Svarer ja når de styrer seg selv. */
    private slaassMed(f: Figur) {
        return !!this.kamp && this.kamp.kort === HUSPORT && f === this.personer.gunnhild.f;
    }
    private hoggerne(dt: number) {
        const { s } = this,
            g = this.personer.gunnhild.f,
            v = this.personer.vetle.f;
        for (const f of [g, v]) if (f.slag >= 0 && (f.slag += dt * 2.6) > 1) f.slag = -1;
        if (!this.kamp || this.kamp.kort !== HUSPORT) return;
        const l = this.fiender,
            q = [...l].sort((a, b) => L(a, g) - L(b, g))[0];
        this.hugg -= dt;
        if (q) {
            if (L(q, g) > 2.1) this.gaar(g, q, 5.6, dt);
            else {
                g.fart *= Math.exp(-8 * dt);
                g.vilR = Math.atan2(q.x - g.x, q.z - g.z);
                drei(g, dt, 9);
                if (this.hugg < 0) {
                    this.hugg = 1.5;
                    g.slag = 0;
                    lyd('sving', 0.5);
                    s.fiender.slaa(q, 3 + q.maks * 0.07, g.x, g.z, 3, []);
                }
            }
        }
        if ((this.kast -= dt) < 0) {
            const k = l.find((p) => L(p, s.jeg) > 2.6 && L(p, g) > 2.6 && L(p, v) < 20);
            this.kast = k ? 4.5 : 0.5;
            if (k) {
                v.vilR = Math.atan2(k.x - v.x, k.z - v.z);
                v.slag = 0;
                s.slippKrukke('ild', k.x, k.z, v.x, v.z);
            }
        }
        if ((this.hoer -= dt) < 0) {
            this.hoer = 6;
            const hun = Math.random() < 0.5;
            this.rop(this.neste(hun ? SIER.hogger : SIER.kaster), hun ? g : v, 2.6, 2);
        }
    }

    /* ---------- 3 og 4. hullet og tråden ---------- */
    private hullKlar = false;
    private set = new Set<string>();
    private ser(id: string, p: P, r: number, tekst: string) {
        if (this.set.has(id) || !this.naer(p, r)) return;
        this.set.add(id);
        this.tenk(tekst, 3.8);
    }
    private skogen() {
        const t = this.trinn('hus');
        if (t === H.rusk && !this.hullKlar) {
            this.ser('hull', HULLET, 26, SIER.hullSer);
            if (this.naer(HULLET, 20))
                this.slaass(HUSHULL, HULLET, () => {
                    this.hullKlar = true;
                    this.lonn(H.hullet);
                    this.tenk(SIER.hullVant, 4);
                });
        }
        if (t === H.hullet && this.har('snelle')) {
            this.ser('sti', HALVVEIS, 38, SIER.stiSer);
            if (this.naer(HALVVEIS, 24))
                this.slaass(HUSSTI, HALVVEIS, () => {
                    this.til('hus', H.sti);
                    this.lonn(H.sti);
                    this.tenk(SIER.stiVant, 4);
                });
        }
    }

    /* ---------- 6 og 7. snella og Nøstemor ---------- */
    private sveiv = 0;
    private spole = 0;
    private om2 = 0;
    private sjef: P | null = null;
    /** Sekunder til Rusk drar i tråden neste gang. */
    private napp = 0;
    private snella(dt: number) {
        const { s } = this,
            t = this.trinn('hus');
        this.om2 -= dt;
        if (t === H.snelle) {
            if (!this.kamp && this.om2 < 0 && this.naer(SNELLA, 26))
                this.slaass(
                    HUSSNELLE,
                    SNELLA,
                    () => {
                        this.til('hus', H.drar);
                        this.lonn(H.drar);
                        this.om2 = 3.4;
                        this.rop(SIER.kommer, MUNN, 4, 3.4);
                        villyd(s, 'brol', MUNN.x, MUNN.z, 1, 120);
                        s.kamera.stot(0.4);
                    },
                    () => {
                        this.om2 = 7;
                        this.tenk(SIER.snelleRoek, 4);
                    }
                );
            if (this.kamp && (this.sveiv -= dt) < 0) {
                this.sveiv = 5.5;
                this.si('rusk', this.neste(SIER.sveiver), null);
                lyd('tre', 0.6);
            }
        }
        if (t === H.drar) this.nostemor(dt);
        // Trommelen går rundt så lenge han drar.
        const drar = (t === H.snelle && this.kamp) || (t === H.drar && !this.sjef && this.om2 > 0);
        if (drar) {
            this.spole += dt * 3.4;
            if (Math.random() < dt * 8)
                s.effekter.sprut(MUNN.x, s.gulv(MUNN.x, MUNN.z) + 0.6, MUNN.z, 2, '#d8c8a8', {
                    fart: 2,
                    opp: 2,
                    s: 0.2,
                });
        }
    }
    private nostemor(dt: number) {
        const { s } = this;
        if (
            !this.kamp &&
            this.om2 < 0 &&
            this.naer(SNELLA, 34) &&
            this.slaass(
                NOSTEMOR,
                DAGSLYSET,
                () => {
                    this.sjef = null;
                    s.tavle.sett({ sjef: null });
                    this.til('hus', H.slaatt);
                    this.lonn(H.slaatt);
                    this.glitter(DRATT, 26);
                    this.ties();
                    this.siAlt(SIER.vant);
                },
                () => {
                    this.sjef = null;
                    s.tavle.sett({ sjef: null });
                }
            )
        ) {
            s.tavle.nyttSted('Nøstemor', 'Hun som spinner under Skogkanten');
            this.sveiv = 4;
            this.napp = NAPP * 0.7;
            s.kamera.stot(0.35);
            lyd('dunk', 1);
            s.stov(DAGSLYSET.x, s.gulv(DAGSLYSET.x, DAGSLYSET.z), DAGSLYSET.z, 26);
        }
        if (!this.kamp) return;
        const k = this.fiender.find((q) => q.verv === 'noste');
        if (!k) return;
        this.sjef = k;
        s.tavle.sett({ sjef: { navn: 'Nøstemor', liv: Math.ceil(k.liv), maks: k.maks } });
        // Hun henger fortsatt i tråden sin. Når Rusk sveiver, går hun over ende, og da skal du slå.
        const foer = this.napp;
        this.napp -= dt;
        if (this.napp < 1.6) this.spole += dt * 5;
        if (foer >= 1.4 && this.napp < 1.4) {
            this.ties();
            this.si('rusk', 'Hiiiv!', null);
        }
        if (this.napp < 0) {
            this.napp = NAPP;
            this.velg('blink');
            lyd('tre', 0.9);
            s.kamera.stot(0.2);
            s.stov(k.x, s.gulv(k.x, k.z), k.z, 16);
            if (!this.set.has('napp')) {
                this.set.add('napp');
                this.rop('Hun ligger! Slå nå!', SVEIVEN, 3.6, 2.6);
            }
            this.sveiv = Math.max(this.sveiv, 3);
        }
        if ((this.sveiv -= dt) < 0) {
            this.sveiv = 7.5;
            if (Math.random() < 0.6) this.rop(this.neste(SIER.nostemor), k, 7, 2.6);
            else if (!this.prater) this.si('rusk', this.neste(SIER.ruskHeier), 'juble');
        }
    }

    /* ---------- det du kan gjøre ---------- */
    protected merkene() {
        const t = this.trinn('hus');
        this.merk('rusk', t === H.porten ? 'ny' : t === H.traad ? 'klar' : null);
        this.merk('gunnhild', t === H.slaatt ? 'klar' : null);
    }
    protected handlinger(): Handling[] {
        const t = this.trinn('hus'),
            l: Handling[] = [];
        if (this.kamp || !t) return l;
        l.push(
            ...this.prat(
                'rusk',
                'Snakk med Rusk',
                () => {
                    this.ties();
                    if (t === H.porten) {
                        this.til('hus', H.rusk);
                        this.siAlt(SIER.rusk);
                    } else if (t === H.traad) this.siAlt(SIER.snelleKlar);
                    else
                        this.si(
                            'rusk',
                            this.neste(
                                t === H.rusk
                                    ? SIER.ruskVent
                                    : t === H.hullet
                                      ? SIER.snelleVent
                                      : t === H.sti
                                        ? SIER.hulaVent
                                        : t < H.slaatt
                                          ? SIER.sveiver
                                          : t < H.ferdig
                                            ? SIER.ruskHjem
                                            : SIER.ruskEtter
                            )
                        );
                },
                3.8
            )
        );
        if (t === H.rusk && this.hullKlar)
            l.push({
                p: HULLET,
                r: 5.6,
                tekst: 'Se ned i hullet',
                gjor: () => {
                    this.til('hus', H.hullet);
                    this.ties();
                    this.siAlt(SIER.hullet);
                },
            });
        if (t === H.traad && this.har('snelle'))
            l.push({
                p: SNELLA,
                r: 4.4,
                tekst: 'Sett opp snella',
                gjor: () => {
                    this.bruktOpp('snelle');
                    this.til('hus', H.snelle);
                    lyd('dunk', 0.9);
                    this.s.kamera.stot(0.15);
                    this.glitter(SNELLA, 16);
                    this.ties();
                    this.siAlt(SIER.snelleOppe);
                    this.om2 = 3.6;
                },
            });
        if (t === H.slaatt)
            l.push(
                ...this.prat('gunnhild', 'Spør om Rusk kan bo her', () => this.hjem()),
                ...this.prat('vetle', 'Spør om Rusk kan bo her', () => this.hjem())
            );
        return l;
    }
    private hjem() {
        this.ties();
        this.siAlt(SIER.hjem);
        this.lonn(H.ferdig);
        this.belonn('hus', [['silke', 6]], this.personer.gunnhild.f);
    }
    /** Beltet får du når de er ferdige med å snakke. Laster du siden imens, venter det på deg. */
    private beltet() {
        const { s } = this,
            g = s.sp.gjort;
        if (g['hus:belte'] || this.trinn('hus') < H.ferdig || this.prater) return;
        if (s.feiring.naa || s.tavle.s.vindu || s.tavle.s.sted || !this.naer(this.midt, 70)) return;
        g['hus:belte'] = 1;
        s.faUtstyr('belte', 2);
    }

    /* ---------- hvert bilde ---------- */
    protected bygg() {
        const { s } = this,
            M = HUSMODELLER,
            sett = (navn: string, g: T.BufferGeometry, p: P, r = 0, y = 0) =>
                (this.m[navn] = this.mesh(g, p, r, y));
        sett('hull', M.hull(), HULLET, 0.4);
        sett('dypet', M.dypet(), HULLET);
        sett('traad', traadmodell(TRAADEN, TRAADEN[5]), TRAADEN[5]);
        sett('stativ', M.stativ(), SNELLA, this.snellevinkel);
        sett('trommel', M.trommel(), SNELLA, this.snellevinkel, 1.35);
        sett('stram', M.stram(), SNELLA);
        const hus = SKOGMODELLER.huset(),
            silke = M.silke(hus);
        sett('dratt', hus, DRATT, DRATT.r, -0.25);
        sett('silke', silke, DRATT, DRATT.r, -0.25);
        this.m.dratt.rotation.z = this.m.silke.rotation.z = 0.16;
        sett('ny', hus, NYHUSET, NYHUSET.r);
        const blad = SKOGMODELLER.dor(),
            [c, q] = [Math.cos(NYHUSET.r), Math.sin(NYHUSET.r)];
        sett('nydor', blad, ved2(NYHUSET, -0.8 * c + 2.16 * q, 0.8 * q + 2.16 * c), NYHUSET.r);
        this.m.nydor.position.y = this.m.ny.position.y;
        // Rusk har døra på ryggen til han har et hus å henge den på.
        const nyMesh = (g: T.BufferGeometry) => {
            const o = new T.Mesh(g, this.mat!);
            o.castShadow = true;
            return o;
        };
        this.dukke = new Ruskdukke(this.rot, nyMesh);
        this.dor = nyMesh(blad);
        this.dor.position.set(0.8, 0.35, -0.72);
        this.dor.rotation.set(0.12, Math.PI, 0.1);
        this.dukke.rot.add(this.dor);
        for (const [p, r] of [
            [PORTPLASSEN, 11],
            [HULLET, 9],
            [HALVVEIS, 11],
            [SNELLA, 13],
            [DAGSLYSET, 17],
            [DRATT, 6],
            [NYHUSET, 6],
        ] as [P, number][])
            s.natur.rydd(p.x, p.z, r);
        for (const p of kurven(TRAADEN, 3)) s.natur.rydd(p.x, p.z, 2);
        this.spor.push(
            new Bakkespor(this.rot, '#2b2016', HULLET, (b) => {
                b.flate(HULLET.x, HULLET.z, 5.4, 0.8);
            }),
            // Der huset ble dratt ut av hula.
            new Bakkespor(this.rot, '#3a2b1d', SNELLA, (b) => {
                b.renne([MUNN, ved2(MUNN, -3, -9), ved2(DRATT, 8, 1), DRATT], 2.2, 0.8);
            })
        );
    }
    /** Trommelen står på tvers av tråden, så den ruller seg inn. */
    private get snellevinkel() {
        return Math.atan2(MUNN.x - SNELLA.x, MUNN.z - SNELLA.z);
    }
    private glad = 0;
    protected stegHer(dt: number) {
        const { m, s } = this,
            t = this.trinn('hus');
        this.porten(dt);
        this.hoggerne(dt);
        this.skogen();
        this.snella(dt);
        this.beltet();
        m.hull.visible = m.dypet.visible = this.borte;
        this.spor[0].m.visible = this.borte;
        m.traad.visible = t >= H.rusk && t < H.snelle;
        m.stativ.visible = m.trommel.visible = t >= H.snelle && t < H.ferdig;
        m.trommel.rotation.set(-this.spole, this.snellevinkel, 0, 'YXZ');
        m.stram.visible = t === H.snelle || t === H.drar;
        if (m.stram.visible) {
            const a = { ...SNELLA, y: s.gulv(SNELLA.x, SNELLA.z) + 1.8 },
                o = this.sjef ?? MUNN,
                b = { x: o.x, y: s.gulv(o.x, o.z) + (this.sjef ? 1.5 : 0.9), z: o.z },
                skjelv = this.kamp ? Math.sin(s.naa * 34) * 0.05 : 0;
            m.stram.position.set(a.x, a.y, a.z);
            m.stram.lookAt(b.x, b.y + skjelv, b.z);
            m.stram.scale.z = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
        }
        const ute = t >= H.drar && t < H.ferdig && (t > H.drar || !!this.sjef);
        m.dratt.visible = m.silke.visible = ute;
        this.spor[1].m.visible = ute || t >= H.ferdig;
        m.ny.visible = m.nydor.visible = t >= H.ferdig;
        this.dor!.visible = t < H.ferdig;
        this.ruskens(dt);
    }
    private ruskens(dt: number) {
        const d = this.dukke!,
            { f } = this.personer.rusk,
            t = this.trinn('hus'),
            sier = !!navnPaa(f)?.sier;
        d.rot.visible = this.synlig('rusk') && L(f, this.s.jeg) < 150;
        if (!d.rot.visible) return;
        this.glad = Math.max(0, this.glad - dt);
        const sveiver = !!this.kamp && t === H.snelle,
            hopp = d.steg(
                dt,
                sveiver ? this.snellevinkel + Math.PI / 2 : f.vilR,
                sier || sveiver,
                f.gjor === 'juble' ? 1 : 0,
                f.gjor === 'peke' || sveiver
            ),
            gaar = f.fart > 0.3 ? Math.abs(Math.sin(this.s.naa * 10)) * 0.22 : 0;
        d.rot.position.set(f.x, f.y + hopp + gaar, f.z);
        if (sveiver) d.rot.rotation.x = Math.sin(this.spole) * 0.2;
        else d.rot.rotation.x = 0;
    }
    protected tegnHer() {
        const { f } = this.personer.rusk,
            l = navnPaa(f);
        if (l && this.synlig('rusk') && L(f, this.s.jeg) < 60)
            this.s.lapper.vis(
                Object.assign(l, {
                    x: f.x,
                    y: f.y + 2.7,
                    z: f.z,
                    rolle: this.trinn('hus') < H.ferdig ? 'Mangler et hus' : 'Har fått hus igjen',
                })
            );
    }
    protected forlatt() {
        this.sjef = null;
        if (!this.trinn('hus')) {
            // Går du fra ham, kommer han igjen neste gang.
            if (!this.kamp) this.hamrer = false;
            this.ro = Math.max(this.ro, STILLE * 0.7);
        }
    }
    protected hindre(): [P, number][] {
        const t = this.trinn('hus');
        return [
            ...(this.borte ? ([[HULLET, 2.5]] as [P, number][]) : []),
            ...(t >= H.snelle && t < H.ferdig ? ([[SNELLA, 1.2]] as [P, number][]) : []),
            ...(this.m.dratt?.visible ? ([[DRATT, 2.9]] as [P, number][]) : []),
            ...(t >= H.ferdig ? ([[NYHUSET, 2.5]] as [P, number][]) : []),
        ];
    }
}
