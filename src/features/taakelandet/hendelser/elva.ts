// Historiene ved Elva, slik du ser dem: tussene på brygga, krukkene til Jon, trollet i sivet, og Jon som kommer hjem.
// Så båten som slet seg, og ringen Anders leter etter. Reglene og alt de sier, står i regler/elvfolk.ts, modellene i
// scene/elvdeler.ts, og Jon nede i Dalgrotta i jon.ts.

import type * as T from 'three';
import { lyd } from '../lyd';
import {
    B,
    BAATEN,
    BRYGGA,
    EILIFS,
    E,
    ELVBOKA,
    ELVESTI,
    KAMPLONN,
    LEIR,
    LEIRKRUKKA,
    PLASSEN,
    R,
    SIER,
    SIVET,
    ULVEKRUKKA,
    VRAKET,
    kjent,
    type Elvoppdrag,
} from '../regler/elvfolk';
import type { P } from '../regler/fortelling';
import { DALGROTTA } from '../regler/kart';
import type { Kryp } from '../regler/kryp';
import { ANDERS, ELVBAAT, ELVBRYGGE, ELVLEIR, ELVTROLL, ELVULVER } from '../regler/scener';
import { klem } from '../regler/tall';
import type { Naa } from '../maalene';
import { ELVMODELLER } from '../scene/elvdeler';
import { nyFigur } from '../scene/figur';
import { baalmodell } from '../scene/leirmodeller';
import { palisade, totem, trolltelt } from '../scene/modeller2';
import { navngi } from '../scene/navnelapper';
import { Bakkespor, kurven } from '../scene/skogfolk';
import type { Spill } from '../spill';
import { villyd } from '../villyd';
import { Fortelling, L, type Baal, type Handling, type Skritt } from './fortelling';
import { JONS_UTSEENDE } from './jon';

const ved2 = (p: P, x: number, z: number): P => ({ x: p.x + x, z: p.z + z }),
    /** Så høyt står vannet i elva. */
    VANN = 8.08,
    EILIF = ved2(PLASSEN, -3.4, 2.4),
    JON = ved2(PLASSEN, -1.2, 1.2),
    SIGNY = ved2(BRYGGA, 11, -5.4),
    BERTA = ved2(BRYGGA, -12, -5),
    /** De gjemmer seg her mens tussene er på brygga. */
    GJEMT = ved2(PLASSEN, -21, -9),
    /** Flåten til tussene, og plassen til Lomvi når hun er hjemme. */
    FLAATEN = ved2(BRYGGA, -1, 8),
    HJEMME = ved2(BRYGGA, 11.5, 6.5),
    /** Der båten står fast, med baugen inn i sivet. */
    FAST = ved2(BAATEN, 7.5, 3.5),
    VRAK = ved2(VRAKET, 4.6, 0.6),
    /** Sivet rundt trollet. Du trenger alle fire. */
    KLYNGER = [
        ved2(SIVET, -3.7, 1.4),
        ved2(SIVET, 3.6, 0.4),
        ved2(SIVET, -1.6, 3.6),
        ved2(SIVET, 1.7, -3.7),
    ];
const TELT: [number, number, number][] = [
        [-9, 6, 1.9],
        [6, 12, 3],
        [13, -2, -1.7],
        [3, -12, 0.2],
    ],
    GJERDET: [number, number, number][] = [
        [15, 8, -1.05],
        [11, 14, -0.7],
        [-3, 17, 0.1],
        [-10, 14, 0.6],
        [17, 1, -1.5],
        [15, -9, 1.0],
        [9, -15, 0.6],
    ];

export class Elva extends Fortelling<Elvoppdrag> {
    protected readonly orden = ['krukke', 'baat', 'ring'] as const;
    private m: Record<string, T.Mesh> = {};
    constructor(s: Spill) {
        super(s, ELVBOKA);
        // Elva går langt forbi basen, og historien følger den.
        this.rekke = 440;
        const reddet = () => this.trinn('krukke') >= E.brygga;
        this.personer = {
            eilif: {
                f: navngi(
                    nyFigur({
                        kjole: '#4f86a6',
                        bukse: '#5a4634',
                        hud: '#e9b48e',
                        haar: '#c9c4cf',
                        hode: 'skjegg',
                        ansikt: 1,
                    }),
                    { id: 'elv:eilif', navn: 'Eilif', rolle: 'Pottemaker', langt: 60 }
                ),
                sted: () => EILIF,
                mot: () => BRYGGA,
            },
            jon: {
                f: navngi(nyFigur(JONS_UTSEENDE), {
                    id: 'elv:jon',
                    navn: 'Jon',
                    rolle: 'Pottemaker',
                    langt: 50,
                }),
                sted: () => (this.trinn('krukke') >= E.ute ? JON : null),
                mot: () => EILIF,
            },
            signy: {
                f: navngi(
                    nyFigur({
                        kjole: '#d8b23c',
                        bukse: '#3f5570',
                        hud: '#edbb97',
                        haar: '#b8593a',
                        hode: 'fletter',
                        ansikt: 3,
                    }),
                    { id: 'elv:signy', navn: 'Signy', rolle: 'Fisker', langt: 50 }
                ),
                sted: () => (reddet() ? SIGNY : GJEMT),
                mot: () => BRYGGA,
                fart: 5.4,
            },
            berta: {
                f: navngi(
                    nyFigur({
                        kjole: '#7a5a8c',
                        bukse: '#4a4050',
                        hud: '#e8bd9c',
                        haar: '#eceaf2',
                        hode: 'hale',
                        ansikt: 0,
                    }),
                    { id: 'elv:berta', navn: 'Berta', rolle: 'Renser fisk', langt: 50 }
                ),
                sted: () => (reddet() ? BERTA : ved2(GJEMT, 1.6, 0.8)),
                mot: () => ved2(BRYGGA, -20, 20),
                fart: 3,
            },
            anders: {
                f: navngi(
                    nyFigur({
                        kjole: '#5f8fa3',
                        bukse: '#3f6474',
                        hud: '#bfe0e6',
                        haar: '#8fc0cc',
                        hode: 'skjegg',
                        ansikt: 2,
                    }),
                    { id: 'elv:anders', navn: 'Anders', rolle: 'Leter etter ringen', langt: 40 }
                ),
                sted: () =>
                    this.trinn('ring') === R.slaatt || this.blekner > 0 ? this.knelte : null,
            },
        };
    }
    /** Byen er langt unna, og leiren ligger et stykke fra brygga. Taper du her, prøver du igjen herfra. */
    get vaaknested() {
        if (this.trinn('ring') >= R.ferdig || !this.naer(PLASSEN, 260)) return null;
        return this.trinn('krukke')
            ? { ...PLASSEN, r: 0, y: undefined, hvor: 'på brygga' }
            : { ...ELVESTI[2], r: Math.PI / 2, y: undefined, hvor: 'på stien langs elva' };
    }
    /** Jon er funnet, og Jon er fri. Kommer fra Dalgrotta. */
    jon(trinn: number) {
        this.til('krukke', trinn);
    }

    begynnelsen(o: string): P {
        if (o === 'krukke' && !this.trinn('krukke')) return PLASSEN;
        return this.trinn(o as Elvoppdrag) ? this.midt : o === 'baat' ? SIGNY : BERTA;
    }

    /* ---------- mål ---------- */
    protected begynn(): Skritt | null {
        return kjent(this.s.sp) && !this.trinn('krukke')
            ? {
                  id: 'rop',
                  tekst: 'Noen roper nede ved elva!',
                  om: 'Følg lyktene ned til brygga',
                  ikon: 'tegn:folk',
                  p: PLASSEN,
              }
            : null;
    }
    /** På vei til Dalgrotta er du langt fra Elva, men historien er den samme. */
    private get paaVei(): Naa | null {
        const { s } = this,
            t = this.trinn('krukke');
        if (this.her || s.hule || !(t === E.jon || (t === E.siv && this.har('krukkekurv'))))
            return null;
        const q = ELVBOKA.oppdrag.krukke.skritt[E.siv];
        return {
            id: `elv:krukke:${t}`,
            tekst: q.skal,
            om: L(DALGROTTA, s.jeg) > 700 ? (q.raad ?? '') : '',
            ikon: 'krukkekurv',
            sted: 'elv',
            har: 0,
            av: 1,
        };
    }
    get maal(): Naa | null {
        return super.maal ?? this.paaVei;
    }
    get punkt(): (P & { y?: number }) | null {
        return super.punkt ?? (this.paaVei ? { x: DALGROTTA.x, z: DALGROTTA.z } : null);
    }
    protected skritt(o: Elvoppdrag): Skritt | null {
        const t = this.trinn(o),
            q = ELVBOKA.oppdrag[o].skritt[t],
            m = (p: P & { y?: number }, tekst = q.skal, om = '', ikon = 'tegn:folk'): Skritt => ({
                id: `${t}${tekst === q.skal ? '' : tekst.length}`,
                tekst,
                om,
                ikon,
                p,
            });
        if (o === 'krukke')
            switch (t) {
                case E.brygga:
                case E.leir:
                    return m(this.personer.eilif.f);
                case E.eilif:
                    return this.ulvKlar
                        ? m(ULVEKRUKKA, 'Les lappen på krukka', '', 'tegn:folk')
                        : m(this.langs(ULVEKRUKKA), undefined, '', 'tegn:fare');
                case E.ulv:
                    return this.leirKlar
                        ? m(LEIRKRUKKA, 'Ta krukka', '', 'tegn:folk')
                        : m(LEIR, undefined, '', 'tegn:fare');
                case E.plan: {
                    const i = this.kuttet.indexOf(false);
                    return m(
                        i < 0 ? SIVET : this.naer(SIVET, 20) ? KLYNGER[i] : SIVET,
                        undefined,
                        this.naer(SIVET, 20) ? `${this.kuttet.filter(Boolean).length} av 4` : '',
                        'siv'
                    );
                }
                case E.siv:
                    if (!this.har('krukkekurv'))
                        return m(
                            this.benk('arbeidsbenk'),
                            'Lag en krukkekurv',
                            '4 siv og 2 tre på arbeidsbenken',
                            'krukkekurv'
                        );
                    return m({ x: DALGROTTA.x, z: DALGROTTA.z }, undefined, q.raad, 'krukkekurv');
                case E.jon:
                    return m({ x: DALGROTTA.x, z: DALGROTTA.z }, 'Gå tilbake til Jon i Dalgrotta');
                default:
                    return m(this.personer.eilif.f);
            }
        if (o === 'baat')
            return t === B.spurt
                ? m(this.langs(BAATEN), undefined, '', 'tegn:fare')
                : this.los
                  ? m(this.personer.signy.f, 'Fortell Signy at Lomvi er hjemme')
                  : this.har('tau')
                    ? m(BAATEN, 'Dra Lomvi løs med tauet', '', 'tau')
                    : m(
                          this.benk('arbeidsbenk'),
                          'Skaff et tau',
                          'Lag det av urter på arbeidsbenken',
                          'tau'
                      );
        return t === R.spurt
            ? m(this.langs(VRAKET), undefined, '', 'tegn:fare')
            : t === R.slaatt
              ? m(this.knelte, undefined, '', 'edelstein')
              : m(this.personer.berta.f);
    }
    /** Nedover elva viser pila deg stien, ikke rett gjennom krattet. */
    private langs(maal: P): P {
        const j = this.s.jeg;
        if (L(maal, j) < 34) return maal;
        let n = 0,
            slutt = 0;
        ELVESTI.forEach((p, i) => {
            if (L(p, j) < L(ELVESTI[n], j)) n = i;
            if (L(p, maal) < L(ELVESTI[slutt], maal)) slutt = i;
        });
        // Langt unna stien er det begynnelsen på den som gjelder.
        return n === slutt
            ? maal
            : L(ELVESTI[n], j) > 26
              ? ELVESTI[n]
              : ELVESTI[n + Math.sign(slutt - n)];
    }

    protected baal(): Baal[] {
        const t = this.trinn('krukke');
        return t < E.leir ? [{ ...LEIR, h: 0.35, s: 1.2 }] : [];
    }

    /* ---------- krukkene ---------- */
    private lonn(trinn: number) {
        this.s.gaKamp(KAMPLONN[trinn] ?? 0);
    }
    private ropt = 0;
    private synker = 0;
    private ulvKlar = false;
    private leirKlar = false;
    private kuttet = [false, false, false, false];
    private snorker = 0;
    private set = new Set<string>();
    /** Det du tenker første gang du ser noe. */
    private ser(id: string, p: P, r: number, tekst: string) {
        if (this.set.has(id) || !this.naer(p, r)) return;
        this.set.add(id);
        this.tenk(tekst, 3.8);
    }
    private brygga(dt: number) {
        if (this.trinn('krukke') || !kjent(this.s.sp)) return;
        const d = L(PLASSEN, this.s.jeg),
            { f } = this.personer.eilif;
        if (d < 170 && (this.ropt -= dt) < 0) {
            this.ropt = d < 95 ? 5 : 9;
            if (d < 95) this.rop(this.neste(SIER.rop), f, 2.9);
            f.gjor = 'vinke';
            villyd(this.s, 'rop', PLASSEN.x, PLASSEN.z, 1, 180);
        }
        if (d < 42)
            this.slaass(ELVBRYGGE, PLASSEN, () => {
                f.gjor = null;
                this.til('krukke', E.brygga);
                this.si('eilif', SIER.reddet);
                this.synker = 0.01;
                lyd('skvulp', 0.8);
            });
    }
    private krukkene(dt: number) {
        const { s } = this,
            t = this.trinn('krukke');
        if (t === E.eilif && !this.ulvKlar) {
            this.ser('ulv', ULVEKRUKKA, 36, SIER.ulvSer);
            if (this.naer(ULVEKRUKKA, 30))
                this.slaass(ELVULVER, ULVEKRUKKA, () => {
                    this.ulvKlar = true;
                    this.tenk(SIER.ulvVant, 4);
                });
        }
        if (t === E.ulv && !this.leirKlar) {
            this.ser('leir', LEIR, 52, SIER.leirSer);
            if (this.naer(LEIR, 40))
                this.slaass(ELVLEIR, LEIR, () => {
                    this.leirKlar = true;
                    this.tenk(SIER.leirVant);
                });
        }
        if (t === E.plan || (t === E.siv && this.kamp)) {
            this.ser('troll', SIVET, 27, SIER.trollSer);
            if (t === E.plan && !this.trollBorte && this.naer(SIVET, 40))
                this.slaass(ELVTROLL, SIVET, () => (this.trollBorte = true));
            const troll = this.fiender.find((k) => k.dyr === 'troll');
            if (troll?.sover || (troll && s.fiender.speiler && troll.t === 'nede')) {
                this.sov = true;
                if ((this.snorker -= dt) < 0) {
                    this.snorker = 3.4;
                    this.rop(this.neste(SIER.zzz), troll, 2.6, 2.2);
                    villyd(s, 'stonn', troll.x, troll.z, 0.8, 40);
                }
            } else if (this.sov && troll) {
                this.sov = false;
                this.tenk(SIER.trollVaakner, 2.6);
            }
        }
    }
    private sov = false;
    private trollBorte = false;

    /* ---------- båten til Signy ---------- */
    private get los() {
        return !!this.s.sp.gjort['elv:los'];
    }
    /** Hvor langt Lomvi er kommet på vei hjem, i sekunder. Null når hun ligger stille. */
    private seiler = 0;
    private baaten() {
        if (this.trinn('baat') !== B.spurt) return;
        this.ser('baat', BAATEN, 40, SIER.baatSer);
        if (this.naer(BAATEN, 30))
            this.slaass(ELVBAAT, BAATEN, () => {
                this.til('baat', B.slaatt);
                this.lonn(E.leir);
                this.tenk(SIER.baatVant, 4);
            });
    }

    /* ---------- Anders ---------- */
    private an: Kryp | null = null;
    private anrop = 0;
    private knelte: P = VRAKET;
    private blekner = 0;
    private anders(dt: number) {
        const { s } = this,
            t = this.trinn('ring'),
            { f } = this.personer.anders;
        this.blekner = Math.max(0, this.blekner - dt);
        if (this.synlig('anders')) {
            f.gjor = 'sitte';
            if (this.blekner > 0 && Math.random() < dt * 20)
                s.effekter.sprut(f.x, f.y + 0.9, f.z, 2, ['#dff4ff', '#9fd8ea'], {
                    fart: 0.5,
                    opp: 3.4,
                    s: 0.14,
                    liv: 1.6,
                    g: -1,
                    glo: true,
                });
        }
        if (t !== R.spurt) return;
        if (this.naer(VRAKET, 60) && !this.kamp && (this.anrop -= dt) < 0) {
            this.anrop = 5;
            this.rop(this.neste(SIER.vrakSer), VRAK, 3.4, 3);
        }
        if (
            !this.kamp &&
            this.naer(VRAKET, 24) &&
            this.slaass(
                ANDERS,
                VRAKET,
                () => {
                    s.tavle.sett({ sjef: null });
                    if (this.an) this.knelte = { x: this.an.x, z: this.an.z };
                    this.an = null;
                    this.til('ring', R.slaatt);
                    this.lonn(E.ferdig);
                    this.plasser('anders', this.knelte);
                    this.tenk(SIER.andersKne, 4.5);
                },
                () => {
                    this.an = null;
                    s.tavle.sett({ sjef: null });
                }
            )
        ) {
            s.tavle.nyttSted('Anders', 'Han som ble borte for førti år siden');
            this.anrop = 2.5;
            villyd(s, 'brol', VRAKET.x, VRAKET.z, 0.8, 90);
            s.kamera.stot(0.25);
        }
        if (!this.kamp) return;
        const k = this.fiender.find((q) => q.verv === 'anders') ?? null;
        if (!k) return;
        this.an = k;
        s.tavle.sett({ sjef: { navn: 'Anders', liv: Math.ceil(k.liv), maks: k.maks } });
        if ((this.anrop -= dt) < 0) {
            this.anrop = 8;
            this.rop(this.neste(SIER.anders), k, 5.2, 2.6);
        }
        if (Math.random() < dt * 14)
            s.effekter.sprut(k.x, s.gulv(k.x, k.z) + 2.6, k.z, 1, ['#bfeaf4', '#7fc4d8'], {
                fart: 1,
                opp: 0.6,
                s: 0.12,
                liv: 0.8,
                g: 9,
            });
    }

    /* ---------- det de sier uten at du spør ---------- */
    private smaatid = 5;
    private smaaprat(dt: number) {
        if ((this.smaatid -= dt) > 0 || this.prater || this.lenge < 5 || this.kamp) return;
        this.smaatid = 13;
        const t = this.trinn('krukke');
        if (t < E.eilif || this.s.tavle.s.vindu) return;
        if (!this.trinn('baat') && this.naer(SIGNY, 16))
            this.si('signy', this.neste(SIER.signyFoer));
        else if (t >= E.plan && !this.trinn('ring') && this.naer(BERTA, 16))
            this.si('berta', this.neste(SIER.bertaFoer));
    }

    /* ---------- det du kan gjøre ---------- */
    protected merkene() {
        const t = this.trinn('krukke'),
            b = this.trinn('baat'),
            r = this.trinn('ring'),
            kan = (o: Elvoppdrag) => ELVBOKA.oppdrag[o].kan(this.s.sp);
        this.merk('eilif', t === E.brygga ? 'ny' : t === E.leir || t === E.ute ? 'klar' : null);
        this.merk('signy', !b && kan('baat') ? 'ny' : b === B.slaatt && this.los ? 'klar' : null);
        this.merk('berta', !r && kan('ring') ? 'ny' : r === R.ring ? 'klar' : null);
    }
    protected handlinger(): Handling[] {
        const { s } = this,
            t = this.trinn('krukke'),
            b = this.trinn('baat'),
            r = this.trinn('ring'),
            l: Handling[] = [],
            gjor = (p: P, rekke: number, tekst: string, g: () => void) =>
                l.push({ p, r: rekke, tekst, gjor: g });
        // Sover trollet, kan du ta sivet rett foran nesa på det.
        if (t === E.plan && (!this.kamp || this.sov))
            KLYNGER.forEach((p, i) => {
                if (!this.kuttet[i]) gjor(p, 3, 'Skjær sivet', () => this.kutt(i));
            });
        if (this.kamp) return l;
        if (t >= E.brygga)
            l.push(
                ...this.prat(
                    'eilif',
                    t === E.leir ? 'Fortell Eilif hvor Jon er' : 'Snakk med Eilif',
                    () => {
                        this.ties();
                        if (t === E.brygga) {
                            this.til('krukke', E.eilif);
                            this.lonn(E.eilif);
                            this.siAlt(SIER.eilif);
                        } else if (t === E.leir) {
                            this.til('krukke', E.plan);
                            this.siAlt(SIER.plan);
                        } else if (t === E.ute) this.hjem();
                        else
                            this.si(
                                'eilif',
                                this.neste(
                                    t < E.leir
                                        ? SIER.eilifVent
                                        : t === E.plan
                                          ? SIER.planVent
                                          : t === E.siv && !this.har('krukkekurv')
                                            ? SIER.kurvVent
                                            : t < E.ute
                                              ? SIER.hentVent
                                              : SIER.eilifEtter
                                )
                            );
                    }
                )
            );
        if (t >= E.ute)
            l.push(
                ...this.prat('jon', 'Snakk med Jon', () => {
                    this.ties();
                    if (t === E.ute) this.hjem();
                    else this.si('jon', this.neste(SIER.jonEtter));
                })
            );
        if (t === E.eilif && this.ulvKlar)
            gjor(ULVEKRUKKA, 3.4, 'Les lappen på krukka', () => {
                this.til('krukke', E.ulv);
                this.lonn(E.ulv);
                this.lapp(SIER.lapp1);
            });
        if (t === E.ulv && this.leirKlar)
            gjor(LEIRKRUKKA, 3.4, 'Ta krukka', () => {
                this.til('krukke', E.leir);
                this.lonn(E.leir);
                this.glitter(LEIRKRUKKA, 14);
                this.lapp(SIER.lapp2);
            });
        /* båten */
        if (t >= E.eilif)
            l.push(
                ...this.prat(
                    'signy',
                    b === B.slaatt && this.los ? 'Fortell at Lomvi er hjemme' : 'Snakk med Signy',
                    () => {
                        this.ties();
                        if (!b) {
                            this.til('baat', B.spurt);
                            this.siAlt(SIER.signy);
                        } else if (b === B.slaatt && this.los) {
                            this.siAlt(SIER.signyTakk);
                            this.lonn(E.siv);
                            this.belonn('baat', [], SIGNY, 'hule:baat');
                        } else
                            this.si(
                                'signy',
                                this.neste(b >= B.ferdig ? SIER.signyEtter : SIER.signyVent)
                            );
                    }
                )
            );
        if (b === B.slaatt && !this.los && this.har('tau'))
            gjor(BAATEN, 6, 'Dra båten løs', () => {
                this.bruktOpp('tau');
                s.sp.gjort['elv:los'] = 1;
                this.seiler = 0.01;
                lyd('knak', 0.7);
                s.kamera.stot(0.15);
                this.tenk(SIER.baatLos[0], 1.8);
                this.om(2, () => {
                    lyd('skvulp', 1);
                    this.tenk(SIER.baatLos[1], 3.6);
                });
                s.tavle.endret();
                s.lagre?.();
            });
        /* ringen */
        if (t >= E.plan)
            l.push(
                ...this.prat(
                    'berta',
                    r === R.ring ? 'Fortell Berta om Anders' : 'Snakk med Berta',
                    () => {
                        this.ties();
                        if (!r) {
                            this.til('ring', R.spurt);
                            this.siAlt(SIER.berta);
                        } else if (r === R.ring) {
                            this.siAlt(SIER.bertaTakk);
                            this.lonn(E.siv);
                            this.belonn('ring', [['edelstein', 2]], BERTA);
                        } else
                            this.si(
                                'berta',
                                this.neste(r >= R.ferdig ? SIER.bertaEtter : SIER.bertaVent)
                            );
                    }
                )
            );
        if (r === R.slaatt)
            gjor(this.knelte, 3.6, 'Gi Anders ringen', () => {
                this.blekner = 9;
                this.til('ring', R.ring);
                lyd('ring', 0.8, 3);
                this.glitter(this.knelte, 20, ['#ffe27a', '#dff4ff']);
                this.ties();
                for (const q of SIER.andersTakk) this.si('anders', q, null);
            });
        return l;
    }
    private lapp(l: readonly string[]) {
        lyd('klikk', 0.6);
        this.tenk(l[0], 4);
        this.om(4.2, () => this.tenk(l[1], 4.6));
    }
    private kutt(i: number) {
        const p = KLYNGER[i],
            { s } = this;
        this.kuttet[i] = true;
        s.slippTing('siv', 1, p.x, s.gulv(p.x, p.z) + 0.8, p.z);
        lyd('hugg', 0.5);
        s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 1, p.z, 10, ['#9fae52', '#b6bd62'], {
            fart: 2,
            opp: 3,
            s: 0.14,
        });
        this.velg('skjaer');
        if (this.kuttet.every(Boolean)) {
            this.til('krukke', E.siv);
            this.lonn(E.siv);
            this.tenk(SIER.sivTatt);
        }
        s.tavle.endret();
    }
    private hjem() {
        this.ties();
        this.siAlt(SIER.hjem);
        this.lonn(E.ferdig);
        this.belonn(
            'krukke',
            [
                ['edelstein', 1],
                ['ild', 3],
                ['is', 3],
            ],
            EILIF
        );
        this.s.tavle.nyttSted('Jon er hjemme', 'Og Skogkanten venter på brevet ditt');
    }

    /* ---------- hvert bilde ---------- */
    protected bygg() {
        const { s } = this,
            M = ELVMODELLER,
            geo: Partial<Record<keyof typeof M, T.BufferGeometry>> = {},
            sett = (navn: string, m: keyof typeof M, p: P, r = 0, y = 0) =>
                (this.m[navn] = this.mesh((geo[m] ??= M[m]()), p, r, y));
        sett('flaate', 'flaate', FLAATEN, 0.4);
        sett('fast', 'lomvi', FAST, 2.5);
        sett('hjemme', 'lomvi', HJEMME, Math.PI / 2);
        sett('ulv', 'lappkrukke', ULVEKRUKKA, 0.6);
        this.m.ulv.rotation.z = 0.5;
        sett('trofe', 'trofe', LEIRKRUKKA, 0.3);
        sett('leir', 'lappkrukke', LEIRKRUKKA, 0.9, 1.1);
        sett('vrak', 'vrak', VRAK, 0.5);
        this.m.vrak.rotation.z = -0.24;
        sett('lykt', 'lykt', ved2(VRAKET, 0.6, -4.6), 0.4);
        KLYNGER.forEach((p, i) => {
            sett(`siv${i}`, 'siv', p, i * 1.7);
            sett(`kutt${i}`, 'kutt', p, i * 1.7);
        });
        // Mer siv i vannkanten, bare til pynt.
        [
            [-9, 4],
            [-6.4, 6.2],
            [7.4, -0.6],
            [-12.5, 5.4],
        ].forEach(([x, z], i) => sett(`mer${i}`, 'siv', ved2(SIVET, x, z), i * 2.3));
        const telt = trolltelt(),
            pal = palisade();
        for (const [x, z, r] of TELT) this.mesh(telt, ved2(LEIR, x, z), r);
        for (const [x, z, r] of GJERDET) this.mesh(pal, ved2(LEIR, x, z), r);
        this.mesh(totem(), ved2(LEIR, 9, 7), -2.2);
        this.mesh(baalmodell(), LEIR);
        for (const [p, r] of [
            [PLASSEN, 17],
            [EILIFS, 10],
            [LEIR, 20],
            [SIVET, 8],
            [ULVEKRUKKA, 8],
            [BAATEN, 9],
            [VRAKET, 12],
            [BERTA, 3],
            [SIGNY, 3],
        ] as [P, number][])
            s.natur.rydd(p.x, p.z, r);
        for (const p of kurven(ELVESTI, 3)) s.natur.rydd(p.x, p.z, 1.9);
        this.spor.push(
            // Etter kjølen, der Lomvi ble dratt ut.
            new Bakkespor(this.rot, '#6a5236', BAATEN, (b) => {
                b.flate(BAATEN.x + 1.4, BAATEN.z + 0.8, 2.6, 0.7);
            })
        );
    }
    private flyt(o: T.Mesh, dyp = 0) {
        const { naa } = this.s;
        o.position.y = VANN + Math.sin(naa * 1.1 + o.position.x) * 0.05 - dyp;
        o.rotation.z = Math.sin(naa * 0.8 + o.position.z) * 0.03;
    }
    protected stegHer(dt: number) {
        const { m, s } = this,
            t = this.trinn('krukke'),
            b = this.trinn('baat'),
            r = this.trinn('ring');
        this.brygga(dt);
        this.krukkene(dt);
        this.baaten();
        this.anders(dt);
        this.smaaprat(dt);
        // Flåten synker når de som styrte den, er borte.
        if (this.synker) this.synker += dt;
        m.flaate.visible = !t || (this.synker > 0 && this.synker < 9);
        if (m.flaate.visible) {
            const u = klem(this.synker / 8, 0, 1);
            this.flyt(m.flaate, u * u * 4.4);
            m.flaate.rotation.z += u * 0.5;
            if (this.synker && Math.random() < dt * 9)
                s.effekter.sprut(
                    FLAATEN.x + (Math.random() - 0.5) * 3,
                    VANN,
                    FLAATEN.z,
                    3,
                    ['#dff4ff', '#ffffff'],
                    {
                        fart: 1,
                        opp: 2,
                        s: 0.16,
                    }
                );
        }
        m.ulv.visible = t < E.ulv;
        m.leir.visible = t < E.leir;
        KLYNGER.forEach((_, i) => {
            m[`siv${i}`].visible = t > E.siv || !this.kuttet[i];
            m[`kutt${i}`].visible = !m[`siv${i}`].visible;
        });
        // Lomvi står fast til du drar. Så sklir hun ut, og resten av veien klarer hun selv.
        const ute = this.seiler > 0 && this.seiler < 14;
        if (this.seiler) this.seiler += dt;
        m.fast.visible = (b >= B.spurt || t >= E.eilif) && (!this.los || ute);
        if (m.fast.visible) {
            const u = ute ? Math.max(0, this.seiler - 1.2) : 0,
                k = klem(u / 3, 0, 1);
            m.fast.position.set(
                FAST.x + k * 3.6 + Math.max(0, u - 3) * 0.9,
                0,
                FAST.z - k * 1.2 - Math.max(0, u - 3) * 2.2
            );
            this.flyt(m.fast);
            m.fast.rotation.y = 2.5 + k * 0.2;
            if (!ute) m.fast.rotation.z = 0.2;
        }
        m.hjemme.visible = this.los && !ute;
        if (m.hjemme.visible) this.flyt(m.hjemme);
        m.vrak.position.y = VANN - 0.5;
        m.lykt.visible = r >= R.ferdig;
        if (m.lykt.visible && s.himmel.klokke > 17) {
            const p = m.lykt.position;
            if (Math.random() < dt * 2)
                s.effekter.sprut(p.x + 0.4, p.y + 2.1, p.z, 1, ['#ffe39a'], {
                    fart: 0.3,
                    opp: 1,
                    s: 0.09,
                    liv: 1.4,
                    g: 0,
                    glo: true,
                });
        }
        this.spor[0].m.visible = b >= B.slaatt;
    }
    protected forlatt() {
        this.an = null;
        this.sov = this.trollBorte = false;
        this.blekner = 0;
        this.synker = 0;
        if (this.seiler) this.seiler = 99;
        if (this.trinn('krukke') < E.siv) this.kuttet = [false, false, false, false];
    }
    protected hindre(): [P, number][] {
        return [
            [LEIR, 0.8],
            [LEIRKRUKKA, 0.8],
            ...(this.m.vrak ? ([[VRAK, 2.2]] as [P, number][]) : []),
            ...TELT.map(([x, z]): [P, number] => [ved2(LEIR, x, z), 1.8]),
        ];
    }
}
