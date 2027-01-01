// Haugen som gikk sin vei, sett fra bakken: Borghild bor på en haug som snorker, og en dag reiser den seg.
// Her er alt som skjer ute: haugen som går, furua du klatrer opp fra, og stunden da ungen våkner med hånda
// over byen. Ryggen selv står i ../haug.ts, og reglene i regler/haug.ts.
//
// Alt her er ditt eget. Er en hel klasse i byen, har hver elev sin haug.

import * as T from 'three';
import { lyd } from '../lyd';
import type { Naa } from '../maalene';
import {
    BORGHILD,
    FURUA,
    HAUGEN,
    HODE,
    ROPER,
    SIER,
    SOVER,
    TRINN,
    UTE,
    VED_PORTEN,
    iGang,
    kanBegynne,
    profilen,
    trinnet,
    videre,
    type P,
} from '../regler/haug';
import { TROLLRYGGEN } from '../regler/huler';
import { ferdigISkogen } from '../regler/husfolk';
import { BYRADIUS, bakke } from '../regler/kart';
import type { Gest, Replikk } from '../regler/krims';
import { niva, paaOya } from '../regler/spiller';
import { bland, jevn, klem, vinkel } from '../regler/tall';
import { antall, ta } from '../regler/ting';
import { bladstoff, hvitfarge, stoff } from '../scene/bygg';
import { drei, nyFigur, type Figur } from '../scene/figur';
import { HUSENE } from '../scene/hus';
import { ROLIG } from '../scene/kamera';
import { navngi, navnPaa, type Lappmerke } from '../scene/navnelapper';
import { ryggKlar } from '../scene/rygg';
import { Bakkespor } from '../scene/skogfolk';
import { TREFORMER } from '../scene/traer';
import { Unge } from '../scene/ungeute';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';

const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    V = new T.Vector3(),
    STOV = ['#d8c8a8', '#b8a68a', '#8a6a48'],
    HJERTER = ['#ff7a9a', '#ffc0d0', '#ffe27a'],
    JORD = '#5a4835',
    LONN = 260,
    /** Så mange sekunder tar det før haugen står, og før den har lagt seg igjen. */
    REISER = 5.2,
    GAAR = 21;

export class Borghild {
    private s: Spill;
    private f: Figur;
    private rot = new T.Group();
    private unge: Unge | null = null;
    private vegg = stoff({}, 'vegg');
    private blad: T.Material | null = null;
    /** Den bare jorda der haugen lå, og tunet rundt huset når det er hjemme igjen. */
    private grop: Bakkespor | null = null;
    private tun: Bakkespor | null = null;
    private hus: T.Mesh | null = null;
    private furu: T.InstancedMesh | null = null;
    constructor(s: Spill) {
        this.s = s;
        this.f = navngi(
            nyFigur({
                kjole: '#a8434f',
                bukse: '#3f3a56',
                hud: '#efc3a4',
                haar: '#e6e2ee',
                hode: 'krolle',
            }),
            { id: 'borghild', navn: 'Borghild', rolle: 'Bor på en haug', langt: 60 }
        );
        Object.assign(this.f, BORGHILD, { y: bakke(BORGHILD.x, BORGHILD.z), r: -1.6, vilR: -1.6 });
    }
    private get trinn() {
        return trinnet(this.s.sp);
    }
    /** Har haugen reist seg? */
    private get reist() {
        return this.trinn > 0 || !!this.s.sp.gjort['haug:reist'];
    }

    /* ---------- det de sier ---------- */
    private ko: Replikk[] = [];
    private boble: { igjen: number; gest: Gest } | null = null;
    private get prater() {
        return !!this.boble || this.ko.length > 0;
    }
    private snakk(dt: number) {
        const { s, f } = this,
            l = navnPaa(f)!;
        if (this.boble) {
            if (this.boble.gest) f.gjor = this.boble.gest;
            if ((this.boble.igjen -= dt) <= 0) l.sier = '';
            if (this.boble.igjen > -0.2) return;
            this.boble = null;
        }
        f.gjor = null;
        if (s.feiring.naa || s.tavle.s.sted || s.tavle.s.vindu || this.film) return;
        const n = this.ko.shift();
        if (!n) return;
        l.sier = n[1];
        this.boble = { igjen: 1.7 + n[1].length * 0.052, gest: n[2] ?? 'prate' };
    }
    private nr = 0;
    private neste(l: string[]): Replikk {
        return ['borghild', l[this.nr++ % l.length]];
    }

    /* ---------- merker, mål og pil ---------- */
    get merke(): Lappmerke | null {
        const { sp } = this.s;
        if (paaOya(sp)) return null;
        return kanBegynne(sp) ? 'ny' : this.trinn === TRINN.hjem ? 'klar' : null;
    }
    get punkt(): (P & { y?: number }) | null {
        const { s, trinn: t } = this;
        if (s.haug.her) return null;
        if (t === 0 || t === TRINN.hjem) return this.f;
        if (!this.krok) return this.smia;
        return { ...FURUA, y: s.gulv(FURUA.x, FURUA.z) + 6 };
    }
    private get krok() {
        return this.trinn > TRINN.opp || antall(this.s.sp.sekk, 'gripekrok') > 0;
    }
    private get smia() {
        const a = this.s.byliv.hvem('smed');
        return a && { x: a.x, z: a.z };
    }
    get maal(): Naa | null {
        const { s, trinn: t } = this,
            m = (id: string, tekst: string, om: string, ikon: string): Naa => ({
                id: `haug:${id}`,
                tekst,
                om,
                ikon,
                sted: 'haug',
                har: 0,
                av: 1,
            });
        if (kanBegynne(s.sp))
            return this.reist || ferdigISkogen(s.sp, niva(s.sp, 'slaas')) || L(HAUGEN, s.jeg) < 135
                ? m('se', 'Finn ut hva som rister i øst', '', 'tegn:folk')
                : null;
        if (!iGang(s.sp)) return null;
        if (t === TRINN.hjem) return m('hjem', 'Snakk med Borghild', '', 'tegn:folk');
        if (!this.krok)
            return m('krok', 'Lag en gripekrok i smia', '2 kobberbarrer og 1 tau', 'gripekrok');
        return m('opp', 'Kast gripekroken fra den bøyde furua', '', 'gripekrok');
    }

    /* ---------- det du kan gjøre ---------- */
    bruk(): Bruk {
        const { s, f, trinn: t } = this,
            { sp, jeg: j } = s;
        if (s.hule || paaOya(sp) || this.film || this.prater || this.gaar >= 0 || this.slenges >= 0)
            return null;
        if (L(f, j) < 3.2)
            return {
                tekst: t === TRINN.hjem ? 'Gi huset tilbake' : 'Snakk med Borghild',
                gjor: () => {
                    s.vendMot(f);
                    this.snakkMed();
                },
            };
        if (t > 0 && L(FURUA, j) < 4.6) {
            if (t >= TRINN.hjem)
                return t === TRINN.ferdig
                    ? { tekst: 'Rop på trollungen', gjor: () => this.kast(true) }
                    : null;
            if (this.krok) return { tekst: 'Kast gripekroken', gjor: () => this.kast(false) };
        }
        return null;
    }
    private snakkMed() {
        const { s, trinn: t } = this;
        if (kanBegynne(s.sp)) {
            this.ko.push(...SIER.start);
            this.til(TRINN.opp);
        } else if (t === 0) this.ko.push(this.neste(SIER.foer));
        else if (t === TRINN.opp)
            this.ko.push(this.neste(this.krok ? SIER.harKrok : SIER.trengerKrok));
        else if (t === TRINN.rygg) this.ko.push(this.neste(SIER.paaVei));
        else if (t === TRINN.hjem) this.lever();
        else this.ko.push(this.neste(SIER.etter));
    }
    private til(trinn: number) {
        const { s } = this;
        if (!videre(s.sp, trinn)) return;
        // Hintet oppe i hjørnet følger oppdraget du nettopp gjorde noe i.
        s.sp.gjort['folger:stor'] = 2;
        lyd('fro', 0.6);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    private lonn = 0;
    private lonntid = 0;
    private skatt = false;
    private lever() {
        const { s } = this;
        this.til(TRINN.ferdig);
        this.ko.push(...SIER.hjem);
        this.lonn = 4;
        this.skatt = true;
        s.gaXp('slaas', 120);
        villyd(s, 'rop', this.f.x, this.f.z, 1, 90);
    }

    /* ---------- kroken ---------- */
    private slenges = -1;
    private kast(roper: boolean) {
        const { s } = this,
            j = s.jeg;
        s.vendMot(SOVER);
        this.slenges = 0;
        s.trygg = Math.max(s.trygg, 4);
        lyd('sving', 1);
        if (!roper) return void s.tall.vis('Hiv!', j.x, j.y + 2.6, j.z, 'tale rop', 1.2, 1.2, j);
        s.tall.vis('Hei, lillegutt!', j.x, j.y + 2.6, j.z, 'tale rop', 1.2, 1.4, j);
        villyd(s, 'rop', j.x, j.z, 1, 90);
    }
    /** Ungen rykker til i søvne, og du flyr med tauet. */
    private slengen(dt: number) {
        const { s } = this,
            j = s.jeg;
        if (this.slenges < 0) return;
        const foer = this.slenges;
        this.slenges += dt;
        const ved = (t: number) => foer < t && this.slenges >= t;
        if (ved(0.7)) {
            lyd('dunk', 1);
            s.kamera.stot(0.3);
            s.tall.vis(
                'Hm?',
                SOVER.x,
                bakke(SOVER.x, SOVER.z) + 17,
                SOVER.z + 20,
                'tale rop',
                2,
                1.4
            );
        }
        if (ved(1.5)) {
            lyd('hopp', 1);
            lyd('puff', 1);
            s.kamera.stot(0.5);
            s.stov(j.x, j.y, j.z, 24);
            s.kropp.kastOpp(27);
            s.kropp.dytt(7, -14);
            s.tall.vis('UÆÆÆÆ!', j.x, j.y + 4, j.z, 'tale rop', 1.6, 1.6, j);
        }
        if (this.slenges < 2.5) return;
        this.slenges = -1;
        ta(s.sp.sekk, 'gripekrok');
        s.gaaInn(1, TROLLRYGGEN);
    }

    /* ---------- haugen som reiser seg ---------- */
    /** Sekunder siden det begynte å riste, eller -1. */
    private gaar = -1;
    private stegnr = 0;
    private viser = false;
    private vis(fra: P & { y: number }, mot: P & { y: number }, side: number, viktigst: number) {
        if (ROLIG.matches) return;
        this.viser = true;
        this.s.kamera.fram = {
            fra: new T.Vector3(fra.x, fra.y, fra.z),
            mot: new T.Vector3(mot.x, mot.y, mot.z),
            side,
            viktigst: new T.Vector3(mot.x, mot.y, viktigst),
        };
    }
    private slipp() {
        if (this.viser) this.s.kamera.fram = null;
        this.viser = false;
    }
    private reis(dt: number) {
        const { s } = this,
            u = this.unge!,
            j = s.jeg,
            foer = this.gaar;
        this.gaar += dt;
        const t = this.gaar,
            ved = (q: number) => foer < q && t >= q,
            y = bakke(HAUGEN.x, HAUGEN.z);
        if (ved(0.01)) {
            u.helt();
            s.trygg = Math.max(s.trygg, REISER + 2);
            this.vis(
                { x: HAUGEN.x - 45, y: y + 6, z: HAUGEN.z - 12 },
                { x: HAUGEN.x, y: y + 9, z: HAUGEN.z - 10 },
                // Hele ungen, og Borghild ved siden av.
                0.85,
                HAUGEN.z - 21
            );
            lyd('fall', 0.8);
        }
        if (t < REISER) {
            s.kamera.stot(dt * 0.8);
            u.framme = klem((t - 0.8) / 2, 0, 1);
            u.oppe = klem((t - 2) / 2.6, 0, 1);
            if (Math.random() < dt * 22) {
                const a = Math.random() * 6.28;
                s.effekter.sprut(
                    HAUGEN.x + Math.sin(a) * 11,
                    y + 0.5,
                    HAUGEN.z + Math.cos(a) * 24,
                    7,
                    STOV,
                    {
                        fart: 4,
                        opp: 7,
                        s: 0.5,
                        liv: 1.3,
                    }
                );
            }
        }
        if (ved(1.4)) {
            lyd('brol', 0.8);
            s.tall.vis('Gjeeesp...', HAUGEN.x, y + 17, HAUGEN.z - 24, 'tale rop', 2.2, 2);
        }
        if (ved(3.4)) {
            s.tall.vis('Huset mitt!', this.f.x, this.f.y + 3, this.f.z, 'tale rop', 1.4, 2, this.f);
            villyd(s, 'rop', this.f.x, this.f.z, 1, 90);
        }
        if (ved(REISER + 2.6)) this.slipp();
        const k = klem((t - REISER) / GAAR, 0, 1),
            e = jevn(k, 0, 1),
            p = { x: bland(HAUGEN.x, SOVER.x, e), z: bland(HAUGEN.z, SOVER.z, e) },
            fart = ((6 * k * (1 - k)) / GAAR) * L(HAUGEN, SOVER);
        if (k > 0.9) u.oppe = klem((1 - k) / 0.1, 0, 1);
        u.sett(p, bakke(p.x, p.z), this.vei(Math.PI, SOVER.r, e), dt, fart);
        // Hvert skritt kjennes i bakken.
        const n = Math.floor((u.gatt / 26) * 2);
        if (n !== this.stegnr && k > 0 && k < 1) {
            this.stegnr = n;
            const d = L(p, j);
            lyd('dunk', klem(1.3 - d / 130, 0.1, 1));
            s.kamera.stot(0.3 * klem(1 - d / 110, 0, 1));
            s.effekter.sprut(p.x + 7, bakke(p.x, p.z) + 0.4, p.z, 14, STOV, {
                fart: 5,
                opp: 4,
                s: 0.5,
                liv: 1,
            });
        }
        if (k < 1) return;
        this.gaar = -1;
        this.slipp();
        s.sp.gjort['haug:reist'] = 1;
        lyd('hardt', 0.7);
        s.lagre?.();
        this.ko.push(['borghild', SIER.roper, 'vinke']);
    }
    private vei(a: number, b: number, u: number) {
        return a + vinkel(a, b) * u;
    }

    /* ---------- når den våkner ---------- */
    private film: { t: number } | null = null;
    /** Du er nyst ut av øret. Første gang våkner ungen med hånda over byporten. */
    ute(forste: boolean) {
        const { s } = this;
        s.gaaUt(!forste);
        if (!forste) {
            s.kropp.kastOpp(11);
            s.stov(s.jeg.x, s.jeg.y, s.jeg.z, 20);
            return s.tavle.si('Ungen lo så den ristet.', 'god');
        }
        videre(s.sp, TRINN.hjem);
        s.lagre?.();
        s.nett?.lagre();
        this.lagUnge();
        this.unge!.helt();
        s.flyttTil(VED_PORTEN.x + 36, VED_PORTEN.z + 8, -0.9);
        this.film = { t: 0 };
        s.trygg = Math.max(s.trygg, 16);
        // Ingen trær mellom deg og det du skal se.
        for (const [x, z, r] of [
            [66, -84, 14],
            [46, -90, 16],
            [26, -98, 16],
        ])
            s.natur.rydd(x, z, r);
        // På en høy, smal skjerm står kameraet lenger unna, og der er det flere trær.
        if (s.kamera.c.aspect < 0.9) s.natur.rydd(92, -76, 17);
        s.kropp.kastOpp(9);
        const y = bakke(VED_PORTEN.x, VED_PORTEN.z);
        this.vis(
            { x: VED_PORTEN.x + 62, y: y + 6, z: VED_PORTEN.z + 32 },
            { x: VED_PORTEN.x - 6, y: y + 14, z: VED_PORTEN.z + 14 },
            // Porten til venstre og mor til høyre.
            0.82,
            VED_PORTEN.z + 14
        );
        // Mor har lett i hele natt.
        s.villmark.kjemper.gaaRute(
            'troll',
            [
                [-30, -196],
                [-18, -176],
                [-4, -154],
                [-26, -136],
                [-80, -132],
                [-140, -132],
                [-210, -130],
            ],
            { snill: true, straks: true, stor: 2, fart: 6, id: 'troll2' }
        );
    }
    /** Ungen våkner. Da skal ingenting annet stå på skjermen. */
    get opptatt() {
        return !!this.film;
    }
    private filmen(dt: number) {
        const { s } = this,
            u = this.unge!,
            foer = this.film!.t,
            t = (this.film!.t += dt),
            ved = (q: number) => foer < q && t >= q,
            y = bakke(VED_PORTEN.x, VED_PORTEN.z),
            munn = () => u.ved(V, 0, 6, HODE.z + 26),
            rop = (
                tekst: string,
                p: { x: number; y: number; z: number },
                stor: number,
                varer = 2.4
            ) => s.tall.vis(tekst, p.x, p.y, p.z, 'tale rop', stor, varer, p);
        // På en smal skjerm: først porten, så mor, slik det skjer.
        if (this.viser)
            s.kamera.fram?.viktigst?.lerp(
                V.set(
                    VED_PORTEN.x + (t < 4.6 ? 6 : -20),
                    y + 14,
                    VED_PORTEN.z + (t < 4.6 ? -4 : 30)
                ),
                Math.min(1, dt * 1.6)
            );
        u.oppe = u.framme = 1;
        u.skala = UTE;
        u.haand += ((t < 6.4 ? 1 : 0) - u.haand) * Math.min(1, dt * 2.4);
        u.hus.visible = true;
        u.vaaken = t > 2.4;
        // Den snur seg mot mor.
        u.sett(VED_PORTEN, y, VED_PORTEN.r + jevn(t, 6, 8.6) * 1.1, dt, 0);
        if (ved(0.5)) {
            const p = { x: 14, y: y + 8, z: -BYRADIUS };
            rop(SIER.byen, p, 1.2, 2);
            villyd(s, 'rop', p.x, p.z, 1, 120);
        }
        if (ved(2.4)) {
            lyd('puff', 0.8);
            rop(ROPER.vaaken, munn(), 2.4);
        }
        if (ved(5)) {
            lyd('brol', 1);
            s.kamera.stot(0.5);
            const m = s.villmark.kjemper.liste.find((k) => k.k.id === 'troll2')?.sted ?? {
                x: -30,
                z: -120,
            };
            rop(ROPER.mor, { x: m.x, y: y + 34, z: m.z }, 3, 2.6);
        }
        if (t > 6 && Math.random() < dt * 9) {
            munn();
            s.effekter.sprut(V.x + (Math.random() - 0.5) * 16, V.y + 6, V.z, 5, HJERTER, {
                fart: 2,
                opp: 5,
                s: 0.7,
                liv: 1.8,
                g: -0.4,
                sprett: false,
            });
        }
        if (ved(7.4)) {
            lyd('fro', 1);
            rop('Hihi!', munn(), 2.2);
        }
        if (t < 10.2) return;
        // Huset er satt ned der det sto, og Borghild venter.
        this.film = null;
        this.slipp();
        const v = Math.atan2(HAUGEN.x - BORGHILD.x, HAUGEN.z - BORGHILD.z);
        s.flyttTil(BORGHILD.x - 6, BORGHILD.z - 3, v);
        this.folger = -1;
        s.feiring.start(
            'Trollungen er våken',
            'Klokkeheim er trygg, og huset er hjemme',
            'tegn:hule'
        );
        s.tavle.endret();
    }

    /* ---------- hvert bilde ---------- */
    private lagUnge() {
        const { s } = this;
        if (this.unge) return;
        s.ute.add(this.rot);
        s.natur.rydd(HAUGEN.x, HAUGEN.z, HAUGEN.r + 2);
        s.natur.rydd(BORGHILD.x, BORGHILD.z, 5);
        // Fri sikt til ansiktet når den reiser seg.
        s.natur.rydd(97, -27, 9);
        s.natur.rydd(108, -35, 9);
        s.natur.rydd(FURUA.x, FURUA.z, 5);
        for (const d of [-20, 0, 20, 38])
            s.natur.rydd(SOVER.x + Math.sin(SOVER.r) * d, SOVER.z + Math.cos(SOVER.r) * d, 14);
        this.unge = new Unge(this.rot, s.hoy);
        const m = (g: T.BufferGeometry, mat: T.Material) => {
            const o = new T.Mesh(g, mat);
            o.castShadow = o.receiveShadow = true;
            this.rot.add(o);
            return o;
        };
        this.grop = new Bakkespor(
            this.rot,
            JORD,
            HAUGEN,
            (q) => q.plass(HAUGEN.x, HAUGEN.z, 13, 30, 0.85),
            true
        );
        // Gresset har grodd igjen, og det er bare slitt der hun går.
        this.tun = new Bakkespor(
            this.rot,
            JORD,
            HAUGEN,
            (q) => {
                q.plass(HAUGEN.x - 7, HAUGEN.z + 0.4, 7.4, 6.6, 0.7);
                q.renne(
                    [
                        { x: HAUGEN.x - 9, z: HAUGEN.z + 0.4 },
                        { x: 109, z: -1.6 },
                        { x: BORGHILD.x + 0.6, z: BORGHILD.z },
                    ],
                    0.75,
                    0.6
                );
            },
            true
        );
        this.hus = m(HUSENE.lite(), this.vegg);
        this.hus.position.set(HAUGEN.x - 6, bakke(HAUGEN.x, HAUGEN.z), HAUGEN.z);
        this.hus.rotation.y = -1.5;
        this.furu = new T.InstancedMesh(
            TREFORMER.gran[0].naer(),
            (this.blad = bladstoff(s.hoy)),
            1
        );
        this.furu.setMatrixAt(0, new T.Matrix4());
        hvitfarge(this.furu).castShadow = true;
        this.furu.frustumCulled = false;
        this.rot.add(this.furu);
        this.furu.position.set(FURUA.x - 7, bakke(FURUA.x, FURUA.z) - 0.2, FURUA.z);
        this.furu.rotation.set(0.35, 0, 0.75);
        this.furu.scale.setScalar(0.5);
    }
    /** Hvor synlig den er bak mor, 0-1. */
    private folger = 0;
    private snork = 0;
    private rister = 3;
    steg(dt: number) {
        const { s, f, trinn: t } = this,
            j = s.jeg,
            d = Math.hypot(j.x, j.z);
        this.rot.visible = !s.hule && !paaOya(s.sp) && (d < 420 || t === TRINN.ferdig);
        if (!this.rot.visible) {
            if (!s.hule || !this.gaar) return;
            this.ko.length = 0;
            return;
        }
        if (!this.unge && d < 330) this.lagUnge();
        const u = this.unge;
        if (!u) return;
        if ((s.sp.gjort.krims ?? 0) >= 5) s.forbered.rygg();
        this.snakk(dt);
        drei(f, dt, 6);
        if (!this.film) f.vilR = L(f, j) < 14 ? Math.atan2(j.x - f.x, j.z - f.z) : -1.6;
        this.betal(dt);
        this.slengen(dt);
        u.rot.visible = true;
        this.hus!.visible = t >= TRINN.hjem && !this.film;
        this.grop!.m.visible = t < TRINN.hjem && (this.reist || this.gaar >= 0);
        this.tun!.m.visible = this.hus!.visible;
        this.furu!.visible = this.reist;
        u.hus.visible = t < TRINN.hjem || !!this.film;
        if (this.film) return this.filmen(dt);
        if (this.gaar >= 0) return this.reis(dt);
        if (t >= TRINN.hjem) return this.medMor(dt);
        const p = this.reist ? SOVER : HAUGEN;
        if (this.reist && (u.hel || L(p, j) < 260)) {
            u.helt();
            u.framme = 1;
        }
        u.oppe = 0;
        u.sett(p, bakke(p.x, p.z), this.reist ? SOVER.r : Math.PI, dt);
        if ((this.snork -= dt) < 0 && L(p, j) < 90) {
            this.snork = 5.4;
            if (this.reist)
                s.tall.vis(ROPER.snork, p.x, bakke(p.x, p.z) + 15, p.z - 22, 'tale rop', 1.8, 2.4);
        }
        if (!kanBegynne(s.sp)) return;
        if (this.reist) {
            // Du har sett det. Nå roper hun til du kommer.
            if ((this.rister -= dt) < 0 && L(f, j) < 90 && L(f, j) > 5 && !this.prater) {
                this.rister = 9;
                this.ko.push(['borghild', SIER.roper, 'vinke']);
                villyd(s, 'rop', f.x, f.z, 1, 90);
            }
            return;
        }
        const naer = L(HAUGEN, j);
        if (
            naer < 62 &&
            !s.kamera.flyr &&
            !s.tavle.s.vindu &&
            !s.feiring.naa &&
            s.nede <= 0 &&
            ryggKlar()
        )
            this.gaar = 0;
        else if ((this.rister -= dt) < 0 && naer < 230) {
            this.rister = 11;
            lyd('fall', 0.5);
            s.kamera.stot(0.25);
            s.tavle.si('Det rister i bakken. Det kommer fra øst!');
        }
    }
    /** Etterpå går den bak mor, rundt og rundt. */
    private medMor(dt: number) {
        const { s } = this,
            u = this.unge!,
            q = s.villmark.kjemper.liste.find((k) => k.k.id === 'troll2')!,
            ut = this.trinn === TRINN.ferdig && q.vis > 0.2 && s.villmark.kjemper.avstand(q) < 480;
        this.folger = klem(this.folger + (ut ? dt : -dt) * 0.5, 0, 1);
        u.rot.visible = this.folger > 0.02;
        if (!u.rot.visible) return;
        u.helt();
        u.vaaken = true;
        u.haand = 0;
        u.oppe = u.framme = 1;
        u.skala = 0.3 * jevn(this.folger, 0, 1);
        const p = q.bak(52);
        u.sett(p, bakke(p.x, p.z), p.r, dt, q.fart);
    }
    private betal(dt: number) {
        const { s } = this;
        if (this.lonn > 0 && (this.lonntid -= dt) < 0) {
            this.lonntid = 0.3;
            this.lonn--;
            s.faPenger(LONN / 4, s.jeg.x, s.jeg.y + 1.2, s.jeg.z);
        }
        if (!this.skatt || this.prater) return;
        this.skatt = false;
        s.skatter.her('hule:haug');
    }
    tegn() {
        if (this.s.hule || paaOya(this.s.sp) || this.film || L(this.f, this.s.jeg) > 130) return;
        this.s.folk.tegn(this.f);
    }
    /** Du kan ikke gå tvers igjennom et sovende troll. */
    skyvUt(p: P, r: number) {
        const { trinn: t } = this,
            u = this.unge;
        if (!u || this.film || this.gaar >= 0 || this.slenges >= 0) return;
        if (t >= TRINN.hjem) {
            this.rundt(p, HAUGEN.x - 6, HAUGEN.z, 3.6 + r);
            return;
        }
        const q = this.reist ? SOVER : HAUGEN,
            v = this.reist ? SOVER.r : Math.PI,
            si = Math.sin(v),
            co = Math.cos(v),
            dx = p.x - q.x,
            dz = p.z - q.z,
            x = (dx * co - dz * si) / UTE,
            z = (dx * si + dz * co) / UTE;
        if (z > -62 && z < 38) {
            const m = profilen(z).bred * 0.98 + r / UTE;
            if (Math.abs(x) < m) {
                const nx = (Math.sign(x) || 1) * m * UTE,
                    nz = z * UTE;
                p.x = q.x + nx * co + nz * si;
                p.z = q.z - nx * si + nz * co;
            }
        }
        const h = (this.reist ? HODE.z + 2 : HODE.z - 13) * UTE;
        this.rundt(p, q.x + si * h, q.z + co * h, (this.reist ? 21 : 17) * UTE + r);
    }
    private rundt(p: P, x: number, z: number, r: number) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d >= r) return;
        const k = r / (d || 1);
        p.x = x + (d ? p.x - x : 1) * k;
        p.z = z + (p.z - z) * k;
    }
    dispose() {
        this.unge?.dispose();
        for (const m of [this.hus, this.furu]) m?.geometry.dispose();
        for (const m of [this.blad, this.vegg]) m?.dispose();
        this.grop?.dispose();
        this.tun?.dispose();
        this.rot.removeFromParent();
    }
}
