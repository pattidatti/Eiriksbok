// Tyven i byen: Rolf roper at klokka hans er stjålet, Oda og Signe har hver sitt spor, og blant de fremmede
// på torget står det en veldig høy mann med seks føtter. Avslører du ham, løper tre tusser av gårde, og du
// etter, helt til hula der Kong Krimskrams bor. Hula selv står i ../krims.ts, og reglene i regler/krims.ts.
//
// Alt her er ditt eget. Er en hel klasse i byen, har hver elev sin tyv.

import * as T from 'three';
import { lyd } from '../lyd';
import type { Naa } from '../maalene';
import {
    ERTER,
    FREMMEDE,
    SIER,
    TRINN,
    VITNER,
    iGang,
    kanBegynne,
    sett,
    trinnet,
    videre,
    type Gest,
    type Replikk,
    type Vitne,
} from '../regler/krims';
import { KRIMSHULA } from '../regler/huler';
import { ferdigISkogen } from '../regler/husfolk';
import { TORGET } from '../scene/by';
import { BYRADIUS } from '../regler/kart';
import { nyttKryp, type Kryp } from '../regler/kryp';
import { niva, paaOya } from '../regler/spiller';
import { klem, vinkel } from '../regler/tall';
import { rent, stoff } from '../scene/bygg';
import { drei, nyFigur, type Figur } from '../scene/figur';
import * as del from '../scene/krimsdeler';
import type { Flokk, Syn } from '../scene/monstre';
import { navngi, navnPaa, type Lappmerke } from '../scene/navnelapper';
import { KROKEN, PAA_RYGGEN, STOR, klokkeform } from '../scene/tarnklokke';
import { stasstoff } from '../scene/stas';
import { ROLIG } from '../scene/kamera';
import { finnSti } from '../sti';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';

type P = { x: number; z: number };
const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    paa = (v: number, d: number): P => ({ x: Math.sin(v) * d, z: Math.cos(v) * d }),
    MUNN: P = KRIMSHULA,
    GNIST = ['#ffe27a', '#ffffff', '#ffb35c'],
    STOV = ['#d8c8a8', '#efe6d4', '#b8a68a'],
    /** Så stor er hver av de tre i frakken. */
    LITEN = 0.8,
    LONN = 200,
    /** Når klokka er på kroken, og når den slår, i sekunder etter at du begynte å løfte. */
    HEKTET = 2,
    SLAG = [2.9, 4.7, 6.5, 8.3],
    /** Da slår den resten av tida, i timer på døgnet. */
    TIMER = [6, 12, 18],
    V = new T.Vector3();
type Fremmed = { q: (typeof FREMMEDE)[number]; p: P; f: Figur; spurt: boolean; hopp: number };
/** En som løper bort til Rolf for å få igjen det som er sitt, og går hjem etterpå. */
type Loper = { id: Vitne | 'utroper'; f: Figur; hjem: P; plass: P; sti: P[] };
/** Klokka, gryta og kappa på vei fra sekken din til den som eier dem. */
type Gave = { id: string; o: T.Mesh; t: number; fra: T.Vector3 | null };
type Tuss = { k: Kryp; v: Syn; side: number; bak: number; inne: boolean };

export class Tyven {
    private s: Spill;
    constructor(s: Spill) {
        this.s = s;
    }
    private get trinn() {
        return trinnet(this.s.sp);
    }
    /** Er eleven i nærheten av byen? Ellers skjer ingenting her. */
    private get naer() {
        const { jeg: j, hule } = this.s;
        return !hule && Math.hypot(j.x, j.z) < BYRADIUS + 60;
    }

    /* ---------- tingene i byen ---------- */
    private rot = new T.Group();
    private mat = stoff();
    /** Sot på steinen. Den vanlige overflaten legger mose på alt som vender opp. */
    private sot = rent({
        color: '#17141a',
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
    });
    private bygd = false;
    private spor: Record<Vitne, { p: P; o: T.Object3D }> | null = null;
    private frakk: T.Mesh | null = null;
    private hatt: T.Mesh | null = null;
    private fremmede: Fremmed[] = [];
    /** Den øverste av de tre i frakken. */
    private topp: { k: Kryp; v: Syn } | null = null;
    private mesh(g: T.BufferGeometry, mat: T.Material = this.mat) {
        const m = new T.Mesh(g, mat);
        m.castShadow = m.receiveShadow = true;
        m.visible = false;
        this.rot.add(m);
        return m;
    }
    /** Nærmeste sted ved `p` der det ikke står noe fra før. */
    private ledig(p: P, r = 0.7): P {
        for (let d = 0; d < 6; d += 0.4)
            for (let i = 0; i < (d ? 10 : 1); i++) {
                const v = i * 0.628,
                    q = { x: p.x + Math.sin(v) * d, z: p.z + Math.cos(v) * d },
                    o = { ...q };
                this.s.kolliderer(o, r);
                if (L(q, o) < 0.03) return q;
            }
        return p;
    }
    private bygg() {
        this.bygd = true;
        // Var de avslørt før du kom, er de alt gått hjem.
        this.dratt = this.trinn > TRINN.finn;
        const { s } = this;
        s.ute.add(this.rot);
        const sted = (p: P, o: T.Mesh, r: number) => {
            o.position.set(p.x, s.gulv(p.x, p.z), p.z);
            o.rotation.y = r;
            return { p, o };
        };
        this.spor = {
            kokk: sted(
                this.ledig(paa(TORGET.gryte.a + 0.09, 29.5), 1.1),
                this.mesh(del.fotspor().geo(0), this.sot),
                -1.2
            ),
            klesbod: sted(
                this.ledig(paa(TORGET.klaer.a + 0.15, 29.5), 0.5),
                this.mesh(del.kroken().geo()),
                1.86
            ),
        };
        this.spor.kokk.o.position.y += 0.05;
        this.spor.kokk.o.castShadow = false;
        this.frakk = this.mesh(del.frakk().geo(0.35));
        this.hatt = this.mesh(del.forkledning().geo(0.2));
        [1.35, 2.15, -2.3].forEach((v, i) => {
            const q = FREMMEDE[i],
                p = this.ledig(paa(v, 9.2), 0.8),
                f = nyFigur(
                    i
                        ? {
                              kjole: '#3a3a48',
                              bukse: '#2c2a36',
                              hud: '#c98f66',
                              haar: '#2a2230',
                              hode: 'krolle',
                          }
                        : {
                              kjole: '#5f8a4c',
                              bukse: '#6b4a33',
                              hud: '#f2c49e',
                              haar: '#c9a45a',
                              hode: 'kort',
                          }
                );
            Object.assign(f, p, { y: s.gulv(p.x, p.z), r: v + Math.PI, vilR: v + Math.PI });
            // Den høyeste skal ha navnet sitt over hatten.
            if (q.id === 'frakk') f.stor = 1.35;
            if (q.id === 'feier') f.holder = 'kost';
            navngi(f, { id: `krims:${q.id}`, navn: q.navn, rolle: q.rolle, langt: 30 });
            this.fremmede.push({ q, p, f, spurt: false, hopp: 0 });
        });
        this.topp = { k: this.nyTuss(), v: { y: 0, fase: 0, vis: 1, helling: 0 } };
    }
    private nyTuss() {
        const k = nyttKryp('tusse', 0, 0, 1);
        k.stor = LITEN;
        return k;
    }

    /* ---------- det de sier ---------- */
    private ko: Replikk[] = [];
    private boble: { id: string; igjen: number; gest: Gest } | null = null;
    private figuren(id: string): Figur | null {
        return (
            this.s.byliv.hvem(id)?.f ??
            this.fremmede.find((q) => `krims:${q.q.id}` === id)?.f ??
            null
        );
    }
    private si(...l: Replikk[]) {
        this.ko.push(...l);
    }
    private get prater() {
        return !!this.boble || this.ko.length > 0;
    }
    private slutt() {
        const f = this.boble && this.figuren(this.boble.id),
            n = f && navnPaa(f);
        if (n) n.sier = '';
        this.boble = null;
    }
    private snakk(dt: number) {
        const { s } = this,
            b = this.boble;
        if (b) {
            const f = this.figuren(b.id),
                n = f && navnPaa(f);
            if ((b.igjen -= dt) <= 0 && n) n.sier = '';
            if (f) {
                if (b.gest) f.gjor = b.gest;
                f.vilR = Math.atan2(s.jeg.x - f.x, s.jeg.z - f.z);
            }
            if (b.igjen > -0.2) return;
            this.boble = null;
        }
        // Står det noe stort på skjermen, venter de.
        if (s.feiring.naa || s.tavle.s.sted || s.tavle.s.vindu) return;
        if (this.venterNede > 0) return;
        const n = this.ko.shift();
        if (!n) return;
        const [id, tekst, gest = 'prate'] = n,
            f = this.figuren(id);
        if (!f) return;
        const l = navnPaa(f);
        if (l) l.sier = tekst;
        this.boble = { id, igjen: 1.7 + tekst.length * 0.052, gest };
    }

    /* ---------- merker, mål og pil ---------- */
    /** Merket over hodet på en i byen, når tyven er det viktigste de har å snakke om. */
    merke(id: string): Lappmerke | null {
        const { sp } = this.s,
            t = this.trinn;
        if (paaOya(sp)) return null;
        if (id === 'utroper')
            return kanBegynne(sp) || (t === TRINN.spor && this.begge) ? 'ny' : null;
        return t === TRINN.spor &&
            (VITNER as readonly string[]).includes(id) &&
            !sett(sp, id as Vitne)
            ? 'ny'
            : null;
    }
    private get begge() {
        return VITNER.every((v) => sett(this.s.sp, v));
    }
    /** Dit pila viser vei. */
    get punkt(): (P & { y?: number }) | null {
        const { s } = this,
            t = this.trinn,
            j = s.jeg,
            hos = (id: string) => {
                const a = s.byliv.hvem(id);
                return a && { x: a.x, z: a.z };
            };
        // Klokka skal opp dit den hang.
        if (t === TRINN.lever) return s.by.klokkerom;
        if (this.venterNede > 0) return this.foten;
        // Før du har begynt, og hver gang du har noe til ham, er det Rolf du skal til.
        if (!t || (t === TRINN.spor && this.begge)) return hos('utroper') ?? { x: 0, z: 0 };
        if (t === TRINN.spor) {
            const l = VITNER.filter((v) => !sett(s.sp, v))
                .map((v) => this.spor?.[v].p ?? hos(v))
                .filter((p) => !!p);
            return l.sort((a, b) => L(a, j) - L(b, j))[0] ?? null;
        }
        if (t === TRINN.finn) {
            // Hen peker bare mot torget til du har snakket med alle. Hvem det er, finner du ut selv.
            const l = this.fremmede.filter((q) => !q.spurt);
            const q = l.sort((a, b) => L(a.p, j) - L(b.p, j))[0];
            return q
                ? { ...q.p, y: s.gulv(q.p.x, q.p.z) + (q.q.id === 'frakk' ? 5.1 : 3.9) }
                : // Har du snakket med alle, velger du selv. Pila peker bare når du har gått ut av byen.
                  this.naer && this.fremmede.length
                  ? null
                  : { x: 0, z: 0 };
        }
        if (t === TRINN.jakt && this.tusser.length) {
            const { k, v } = this.tusser[0];
            return { x: k.x, z: k.z, y: v.y + 2.4 };
        }
        return MUNN;
    }
    get maal(): Naa | null {
        const { sp } = this.s,
            t = this.trinn;
        // Er du ferdig på Skogkanten uten å ha snakket med Rolf, er det han som venter på deg.
        const venter = kanBegynne(sp) && ferdigISkogen(sp, niva(sp, 'slaas'));
        if (!iGang(sp) && !venter && this.venterNede <= 0) return null;
        const m = (id: string, tekst: string, om: string, ikon: string, har = 0, av = 1): Naa => ({
            id: `krims:${id}`,
            tekst,
            om,
            ikon,
            sted: 'krims',
            har,
            av,
        });
        if (venter) return m('rolf', 'Snakk med Rolf på torget i Klokkeheim', '', 'tegn:folk');
        if (this.venterNede > 0) return m('nede', 'Hopp ned til Rolf', '', 'tegn:folk');
        switch (t) {
            case TRINN.spor:
                return this.begge
                    ? m('rolf', 'Fortell Rolf hva du fant', '', 'tegn:folk')
                    : m(
                          'spor',
                          'Finn spor etter tyven',
                          '',
                          'tegn:folk',
                          VITNER.filter((v) => sett(sp, v)).length,
                          2
                      );
            case TRINN.finn:
                return m(
                    'finn',
                    // Har du snakket med alle tre, er det bare å gå tilbake til den du mistenker.
                    this.fremmede.length && this.fremmede.every((q) => q.spurt)
                        ? 'Gå til den du tror er tyven'
                        : 'Finn tyven på torget',
                    'Se på føttene. Hør godt etter.',
                    'skilt:speil'
                );
            case TRINN.jakt:
                return m('jakt', 'Løp etter tyven!', '', 'tegn:hule');
            case TRINN.hule:
                return m('hule', 'Følg tyven ned i hula', '', 'tegn:hule');
            default:
                return m('lever', 'Heng klokka opp i tårnet', '', 'tegn:folk');
        }
    }

    /* ---------- det du kan gjøre ---------- */
    bruk(): Bruk {
        const { s } = this,
            { sp, jeg: j } = s,
            t = this.trinn;
        if (!this.naer || paaOya(sp) || this.prater) return null;
        const rom = s.by.klokkerom;
        if (t === TRINN.lever && this.henger < 0 && Math.abs(j.y - rom.y) < 1.5 && L(rom, j) < 2.6)
            return {
                tekst: 'Heng opp klokka',
                gjor: () => {
                    s.vendMot(rom);
                    this.heng();
                },
            };
        const ved = (id: string, d = 3) => {
                const f = s.byliv.hvem(id)?.f;
                return !!f && L(f, j) < d;
            },
            hos = (id: string, tekst: string, gjor: () => void): Bruk => ({
                tekst,
                gjor: () => {
                    s.vendMot(this.figuren(id)!);
                    gjor();
                },
            });
        if (ved('utroper')) {
            if (kanBegynne(sp))
                return hos('utroper', 'Snakk med Rolf', () => {
                    this.si(...SIER.start);
                    this.til(TRINN.spor);
                });
            if (t === TRINN.spor)
                return hos('utroper', this.begge ? 'Fortell hva du fant' : 'Snakk med Rolf', () => {
                    if (!this.begge) return this.si(['utroper', this.neste(SIER.venter)]);
                    this.si(...SIER.finn);
                    this.til(TRINN.finn);
                });
            if (t === TRINN.finn)
                return hos('utroper', 'Snakk med Rolf', () =>
                    this.si(['utroper', this.neste(SIER.lett)])
                );
            if (t === TRINN.lever)
                return hos('utroper', 'Snakk med Rolf', () =>
                    this.si(['utroper', SIER.heng[0], 'peke'])
                );
        }
        if (t === TRINN.spor)
            for (const v of VITNER) {
                if (sett(sp, v)) continue;
                const q = this.spor?.[v];
                if (q && L(q.p, j) < 2.3)
                    return {
                        tekst: 'Se nærmere på sporet',
                        gjor: () => {
                            s.vendMot(q.p);
                            this.undersok(v, q.p);
                        },
                    };
                if (ved(v) && !this.spurt.has(v))
                    return hos(v, `Snakk med ${v === 'kokk' ? 'Oda' : 'Signe'}`, () => {
                        this.spurt.add(v);
                        this.si(...SIER[v]);
                    });
            }
        if (t <= TRINN.finn)
            for (const q of this.fremmede) {
                if (L(q.f, j) > 2.8 || !this.staar(q)) continue;
                const id = `krims:${q.q.id}`;
                // Før Rolf har sagt at tyven er her, er de bare folk på torget.
                if (t < TRINN.finn)
                    return hos(id, `Snakk med ${q.q.navn}`, () => this.si([id, q.q.prat[0]]));
                if (!q.spurt)
                    return hos(id, `Snakk med ${q.q.navn}`, () => {
                        q.spurt = true;
                        this.si(...q.q.prat.map((p): Replikk => [id, p]));
                    });
                return hos(id, 'Du er tyven!', () => {
                    if (q.q.id === 'frakk') return this.avslor(q);
                    lyd('nei', 0.6);
                    q.hopp = 1;
                    this.si([id, q.q.nei]);
                });
            }
        return null;
    }
    private spurt = new Set<string>();
    private nr = 0;
    private neste(l: string[]) {
        return l[this.nr++ % l.length];
    }
    private til(trinn: number) {
        const { s } = this;
        if (!videre(s.sp, trinn)) return;
        // Hintet oppe i hjørnet følger oppdraget du nettopp gjorde noe i.
        s.sp.gjort['folger:stor'] = 1;
        lyd('fro', 0.6);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    /** Du bøyer deg ned og ser. Den som eier tingen, har noe å si om det. */
    private undersok(v: Vitne, p: P) {
        const { s } = this;
        s.sp.gjort[`krims:${v}`] = 1;
        s.jeg.kvetsj = 0.35;
        lyd('lur', 0.7);
        s.effekter.sprut(p.x, s.gulv(p.x, p.z) + (v === 'kokk' ? 0.3 : 1.8), p.z, 16, GNIST, {
            fart: 2,
            opp: 3,
            s: 0.13,
            liv: 0.9,
            glo: true,
        });
        s.tall.vis(
            v === 'kokk' ? 'Bare føtter!' : 'Grønt hår!',
            p.x,
            s.gulv(p.x, p.z) + 2.4,
            p.z,
            'ord',
            1.3,
            1.8
        );
        this.si(...(v === 'kokk' ? SIER.kokkSett : SIER.klesbodSett));
        s.tavle.endret();
        s.lagre?.();
    }

    /* ---------- de tre i frakken ---------- */
    private tusser: Tuss[] = [];
    /** Veien til hula, og hvor langt det er til hvert punkt på den. */
    private vei: P[] = [];
    private langs: number[] = [];
    /** Så langt på veien er den fremste. */
    private kommet = 0;
    private flukt: { o: T.Object3D; vx: number; vy: number; vz: number; t: number }[] = [];
    private avslor(q: Fremmed) {
        const { s } = this,
            { f } = q,
            y = s.gulv(f.x, f.z);
        this.slutt();
        this.ko.length = 0;
        s.tall.vis(q.q.nei, f.x, y + 3.2, f.z, 'tale rop', 1.2, 1.8, f);
        lyd('skatt', 0.8);
        lyd('puff', 1);
        villyd(s, 'bjelle', f.x, f.z, 1, 60);
        s.kamera.stot(0.18);
        s.frys = Math.max(s.frys, 0.1);
        s.effekter.sprut(f.x, y + 1.2, f.z, 40, STOV, {
            fart: 5,
            opp: 5,
            s: 0.5,
            liv: 1,
            g: 2,
            sprett: false,
        });
        // Frakken og hatten flyr hver sin vei.
        const v = Math.atan2(f.x - s.jeg.x, f.z - s.jeg.z);
        for (const [m, u] of [
            [this.frakk!, 1.1],
            [this.hatt!, -0.9],
        ] as const)
            this.flukt.push({
                o: m,
                vx: Math.sin(v + u) * 3.4,
                vy: 7.5,
                vz: Math.cos(v + u) * 3.4,
                t: 0,
            });
        this.til(TRINN.jakt);
        this.begynnJakt({ x: f.x, z: f.z });
    }
    /** Veien fra byen, gjennom den beste porten, og bort til hula. */
    private lagVei(fra: P) {
        const { s } = this,
            til = { x: MUNN.x + Math.sin(KRIMSHULA.r) * 6, z: MUNN.z + Math.cos(KRIMSHULA.r) * 6 },
            hv = Math.atan2(til.x, til.z),
            l: P[] = [fra];
        let fram = fra;
        if (Math.hypot(fra.x, fra.z) < BYRADIUS + 2) {
            const port = s.by.portene.reduce((a, b) =>
                    Math.abs(vinkel(b, hv)) < Math.abs(vinkel(a, hv)) ? b : a
                ),
                ut = paa(port, BYRADIUS + 7);
            for (const [x, z] of finnSti(s, [fra.x, fra.z], [ut.x, ut.z], BYRADIUS + 10) ?? [])
                l.push({ x, z });
            l.push(ut);
            fram = ut;
            // Rundt muren, hvis porten er på feil side.
            const d = vinkel(port, hv);
            for (let i = 1; i <= Math.floor(Math.abs(d) / 0.22) - 1; i++) {
                fram = paa(port + Math.sign(d) * i * 0.22, BYRADIUS + 8 + i);
                l.push(fram);
            }
        }
        for (const [x, z] of finnSti(s, [fram.x, fram.z], [til.x, til.z], 200) ?? [])
            l.push({ x, z });
        l.push(til, MUNN);
        this.vei = l;
        this.langs = [0];
        for (let i = 1; i < l.length; i++) this.langs.push(this.langs[i - 1] + L(l[i], l[i - 1]));
    }
    private paaVeien(d: number): P & { r: number } {
        const { vei: l, langs } = this;
        let i = 1;
        while (i < l.length - 1 && langs[i] < d) i++;
        const a = l[i - 1],
            b = l[i],
            u = klem((d - langs[i - 1]) / (langs[i] - langs[i - 1] || 1), 0, 1);
        return {
            x: a.x + (b.x - a.x) * u,
            z: a.z + (b.z - a.z) * u,
            r: Math.atan2(b.x - a.x, b.z - a.z),
        };
    }
    private begynnJakt(fra: P) {
        const { s } = this;
        this.lagVei(fra);
        this.kommet = 0;
        // Lastet du siden på nytt, er de like foran deg.
        const j = s.jeg;
        if (Math.hypot(j.x, j.z) > BYRADIUS)
            for (let d = 0; d < this.langs[this.langs.length - 1]; d += 3)
                if (L(this.paaVeien(d), j) < L(this.paaVeien(this.kommet), j)) this.kommet = d;
        this.tusser = [0, 1, 2].map((i) => ({
            k: Object.assign(this.nyTuss(), { x: fra.x, z: fra.z, t: 'jag', r: i * 2 }),
            v: { y: s.gulv(fra.x, fra.z) + i * 0.8, fase: i * 2, vis: 1, helling: 0 },
            side: [0, 1.1, -1.1][i],
            bak: [0, 1.7, 2.6][i],
            inne: false,
        }));
        this.ert = 1.5;
        this.start = 0;
    }
    private ert = 0;
    private ertnr = 0;
    private start = 0;
    private venterTid = 0;
    private jakten(dt: number) {
        const { s } = this,
            j = s.jeg,
            slutt = this.langs[this.langs.length - 1],
            forst = this.tusser[0];
        this.start += dt;
        const d = L(forst.k, j),
            venter = d > 15 && this.kommet < slutt - 4 && this.start > 2;
        this.venterTid = venter ? this.venterTid + dt : 0;
        // Du tar dem aldri igjen, men du skal alltid tro at du er like ved.
        const fart = venter ? 0 : d < 7 ? klem(s.farten * 1.12, 6.6, 15) : d < 11 ? 6.2 : 4.6;
        this.kommet += fart * dt;
        for (const q of this.tusser) {
            if (q.inne) continue;
            const { k, v } = q,
                p = this.paaVeien(Math.max(0, this.kommet - q.bak)),
                x = p.x + Math.cos(p.r) * q.side,
                z = p.z - Math.sin(p.r) * q.side,
                fx = k.x,
                fz = k.z,
                f = Math.min(1, dt * 9);
            k.x += (x - k.x) * f;
            k.z += (z - k.z) * f;
            const m = Math.hypot(k.x - fx, k.z - fz) / Math.max(dt, 1e-3);
            k.fart += (klem(m / 5, 0, 1.3) - k.fart) * Math.min(1, dt * 8);
            v.fase += dt * k.fart * 13;
            k.r +=
                vinkel(
                    k.r,
                    m > 0.6 ? Math.atan2(k.x - fx, k.z - fz) : Math.atan2(j.x - k.x, j.z - k.z)
                ) * Math.min(1, dt * 10);
            const y = s.gulv(k.x, k.z),
                // Mens de venter på deg, hopper de opp og ned av iver.
                hopp = venter ? Math.abs(Math.sin(this.venterTid * 6 + q.side)) * 0.45 : 0;
            v.y += (y + hopp - v.y) * Math.min(1, dt * 12);
            if (m > 3 && Math.random() < dt * 7)
                s.effekter.sprut(k.x, y + 0.1, k.z, 2, STOV, {
                    fart: 1,
                    opp: 1.2,
                    s: 0.18,
                    liv: 0.5,
                });
            if (this.kommet - q.bak < slutt - 0.6) continue;
            // Hodestups ned i hula.
            q.inne = true;
            lyd('puff', 0.8 * klem(1.3 - L(k, j) / 40, 0.1, 1));
            s.effekter.sprut(k.x, y + 0.6, k.z, 18, STOV, { fart: 3, opp: 4, s: 0.35, liv: 0.8 });
        }
        if ((this.ert -= dt) < 0 && !forst.inne && d < 45) {
            this.ert = venter ? 3.4 : 5.5;
            const tekst = ERTER[this.ertnr++ % (ERTER.length - 1)];
            s.tall.vis(tekst, forst.k.x, forst.v.y + 2.2, forst.k.z, 'tale rop', 1, 2.2, forst.k);
            villyd(s, 'bjelle', forst.k.x, forst.k.z, 0.8, 70);
        }
        if (!this.tusser.every((q) => q.inne)) return;
        this.tusser = [];
        s.tall.vis(
            ERTER[ERTER.length - 1],
            MUNN.x,
            s.gulv(MUNN.x, MUNN.z) + 3,
            MUNN.z,
            'tale rop',
            1,
            2.6,
            MUNN
        );
        this.til(TRINN.hule);
    }

    /* ---------- når klokka er tilbake i tårnet ---------- */
    private lonn = 0;
    private lopere: Loper[] = [];
    private gaver: Gave[] = [];
    /** Opphengingen: klokka løftes av ryggen, hektes på kroken, og slår. Negativ når det ikke skjer. */
    private henger = -1;
    private hengtPaa = false;
    private filmer = false;
    /** Den siste biten sier de først når du er nede hos dem igjen. */
    private venterNede = 0;
    /** Der folk samler seg ved foten av tårnet. */
    private foten: P = { x: 0, z: 0 };
    private heng() {
        const { s } = this,
            rom = s.by.klokkerom;
        this.henger = 0;
        this.hengtPaa = false;
        this.venterNede = 90;
        this.til(TRINN.ferdig);
        this.ko.length = 0;
        this.slutt();
        s.jeg.vilR = Math.atan2(rom.x - s.jeg.x, rom.z - s.jeg.z);
        // De samler seg på den siden av tårnet som vender mot torget.
        const v = Math.atan2(-rom.x, -rom.z);
        this.foten = { x: rom.x + Math.sin(v) * 8.5, z: rom.z + Math.cos(v) * 8.5 };
        lyd('rull', 0.5);
    }
    /** Kameraet: først klokka i tårnet, så folket nede mens den slår. */
    private filmen() {
        const { s } = this,
            rom = s.by.klokkerom,
            v = Math.atan2(-rom.x, -rom.z),
            K = s.kamera,
            ned = s.gulv(this.foten.x, this.foten.z);
        if (ROLIG.matches) return;
        const naer = this.henger < SLAG[1] - 0.2,
            a = v + (naer ? 0.42 : 0.3),
            d = naer ? 9.5 : 31,
            ny = {
                fra: new T.Vector3(
                    rom.x + Math.sin(a) * d,
                    naer ? rom.y + 2.1 : ned + 13,
                    rom.z + Math.cos(a) * d
                ),
                mot: new T.Vector3(rom.x, naer ? rom.y + 2.3 : ned + 11, rom.z),
                side: naer ? 0.55 : 0.5,
            };
        if (this.filmer && K.fram && naer === K.fram.fra.y > rom.y) return;
        K.fram = ny;
        K.klipp();
        this.filmer = true;
    }
    private opphengingen(dt: number) {
        if (this.henger < 0) return;
        const { s } = this,
            j = s.jeg,
            rom = s.by.klokkerom,
            for_ = this.henger;
        this.henger += dt;
        // Du står stille til den henger og har slått.
        s.kropp.stopp();
        s.trygg = Math.max(s.trygg, 1);
        j.fart = 0;
        j.gjor = 'juble';
        this.filmen();
        if (!this.hengtPaa && this.henger >= HEKTET) {
            this.hengtPaa = true;
            s.by.klokke.rugg(0.7);
            lyd('hardt', 0.7);
            villyd(s, 'tarnklokke', rom.x, rom.z, 0.25, 120);
            s.kamera.stot(0.12);
            s.effekter.sprut(rom.x, rom.y + KROKEN, rom.z, 26, GNIST, {
                fart: 4,
                opp: 2,
                s: 0.13,
                liv: 0.7,
                glo: true,
            });
        }
        SLAG.forEach((t, i) => {
            if (for_ < t && this.henger >= t) this.klokkeslag(i);
        });
        if (this.henger < SLAG[SLAG.length - 1] + 1.7) return;
        this.henger = -1;
        j.gjor = null;
        if (this.filmer) s.kamera.fram = null;
        this.filmer = false;
        s.gaXp('slaas', 90);
        this.lonn = 4;
    }
    private klokkeslag(nr: number) {
        const { s } = this,
            r = s.by.klokkerom;
        s.by.klokke.slaa();
        villyd(s, 'tarnklokke', r.x, r.z, 1, 190);
        s.kamera.stot(0.1);
        s.effekter.sprut(r.x, r.y + KROKEN + 0.4, r.z, 16, STOV, {
            fart: 2.4,
            opp: 0.6,
            s: 0.22,
            liv: 1.3,
        });
        if (nr === 1) s.byliv.skremDuene();
        if (nr) return;
        // Det første slaget: nå vet hele byen det.
        this.fest = 26;
        this.festet = false;
        this.venterNede = 90;
        this.si(...SIER.hengt);
        const gave = (id: string, g: T.BufferGeometry): Gave => ({
            id,
            o: this.mesh(g),
            t: 0,
            fra: null,
        });
        this.gaver = [gave('kokk', del.gryta().geo()), gave('klesbod', del.kappa().geo())];
        // Alle tre løper til foten av tårnet, og stiller seg ved siden av hverandre.
        const v = Math.atan2(this.foten.x - r.x, this.foten.z - r.z);
        this.lopere = (['utroper', ...VITNER] as Loper['id'][]).map((id, i) => {
            const f = this.figuren(id)!,
                u = [0, 2.1, -2.1][i],
                plass = this.ledig(
                    {
                        x: this.foten.x + Math.cos(v) * u,
                        z: this.foten.z - Math.sin(v) * u,
                    },
                    0.45
                );
            return { id, f, hjem: { x: f.x, z: f.z }, plass, sti: this.stien(f, plass) };
        });
        const rolf = this.figuren('utroper')!;
        villyd(s, 'rop', rolf.x, rolf.z, 1, 90);
    }
    /** Står du ennå oppe i tårnet, vinker de deg ned før de sier noe. */
    private get nede() {
        const { s } = this;
        return (
            this.venterNede <= 0 ||
            (L(this.foten, s.jeg) < 13 && s.jeg.y < s.by.klokkerom.y - 9 && this.henger < 0)
        );
    }
    private stien(fra: P, til: P): P[] {
        const l = finnSti(this.s, [fra.x, fra.z], [til.x, til.z], BYRADIUS) ?? [];
        return [...l.map(([x, z]) => ({ x, z })), { x: til.x, z: til.z }];
    }
    /** Løper bort til deg mens dere feirer, og går hjem når det er over. */
    private lop(dt: number) {
        const { s } = this;
        for (const q of this.lopere) {
            const { f } = q,
                fart = this.fest > 0 ? 6.2 : 2.6,
                m = q.sti[0];
            if (!m) {
                f.fart = 0;
                continue;
            }
            const d = L(f, m);
            if (d < 0.3) {
                q.sti.shift();
                continue;
            }
            f.vilR = Math.atan2(m.x - f.x, m.z - f.z);
            const steg = Math.min(d, fart * dt);
            f.x += Math.sin(f.vilR) * steg;
            f.z += Math.cos(f.vilR) * steg;
            f.y = s.gulv(f.x, f.z);
            f.fart = fart / 6.3;
            f.fase += dt * (4 + fart * 1.6);
            f.gjor = null;
            drei(f, dt, 10);
        }
        if (this.fest > 0) return;
        for (const q of this.lopere)
            if (!q.sti.length && L(q.f, q.hjem) > 0.6) q.sti = this.stien(q.f, q.hjem);
        this.lopere = this.lopere.filter((q) => {
            if (q.sti.length) return true;
            Object.assign(q.f, q.hjem);
            q.f.fart = 0;
            return false;
        });
    }
    /** Tingene flyr fra sekken din, og blir hos den som eier dem. */
    private bringe(dt: number) {
        const { s } = this;
        this.gaver = this.gaver.filter((g) => {
            const f = this.figuren(g.id);
            if (!f) return true;
            if (!g.fra) {
                // Hver får sin når hen begynner å snakke.
                if (this.boble?.id !== g.id) return true;
                g.fra = new T.Vector3(s.jeg.x, s.jeg.y + 1.3, s.jeg.z);
                g.o.visible = true;
                lyd('plukk', 0.9, 4);
            }
            const for_ = g.t;
            g.t += dt;
            const u = klem(g.t / 0.75, 0, 1),
                kappe = g.id === 'klesbod',
                fram = kappe ? 0 : 0.42,
                y = f.y + (kappe ? 0.74 : 0.72),
                ut = klem(L(f, s.jeg) / 6 - 6, 0, 1);
            g.o.position.set(
                g.fra.x + (f.x + Math.sin(f.r) * fram - g.fra.x) * u,
                g.fra.y + (y - g.fra.y) * u + Math.sin(u * Math.PI) * 1.6,
                g.fra.z + (f.z + Math.cos(f.r) * fram - g.fra.z) * u
            );
            g.o.rotation.set((1 - u) * 6, f.r + (1 - u) * 5, 0);
            g.o.scale.setScalar((0.35 + 0.65 * u) * (kappe ? 1.12 : 0.8) * (1 - ut));
            if (for_ < 0.75 && u === 1) {
                lyd('ring', 0.8, g.id === 'kokk' ? 3 : 5);
                s.effekter.sprut(g.o.position.x, y + 0.4, g.o.position.z, 16, GNIST, {
                    fart: 3,
                    opp: 3,
                    s: 0.13,
                    liv: 0.8,
                    glo: true,
                });
            }
            if (ut < 1) return true;
            g.o.geometry.dispose();
            g.o.removeFromParent();
            return false;
        });
    }
    private festet = true;
    /** Klokka du bærer på ryggen fra hula og opp i tårnet. */
    private paaRyggen: T.Mesh | null = null;
    /** På vei gjennom lufta til ryggen din: hvor den kom fra, og hvor langt den er kommet. */
    private kom: { fra: T.Vector3; t: number } | null = null;
    private ryggsving = { a: 0, v: 0, y: 0, vy: 0 };
    /** Du får den fra hula: den hopper opp på ryggen. */
    faarKlokka(fra: T.Vector3) {
        this.kom = { fra, t: 0 };
        lyd('plukk', 0.9, 1);
    }
    /** Tårnet og ryggen din følger oppdraget, hvor du enn er. */
    private taarnet(dt: number) {
        const { s } = this,
            { sp, jeg: j } = s,
            t = this.trinn,
            rom = s.by.klokkerom,
            igang = !paaOya(sp) && (kanBegynne(sp) || iGang(sp)),
            loftes = this.henger >= 0 && !this.hengtPaa;
        s.by.klokkaBorte = igang || loftes;
        // Snekkerne fikser trappa når du ikke ser på.
        const knust =
            igang || (s.by.trappaKnust && this.borte !== null && !s.hule && L(rom, j) < 75);
        if (knust !== this.borte) {
            this.borte = s.by.trappaKnust = knust;
            s.hoyder.sett('tarntrapp', s.by.trappa);
        }
        const baerer = (t === TRINN.lever && !s.krims.klokkaStaar) || loftes;
        if (baerer && !this.paaRyggen) {
            this.paaRyggen = new T.Mesh(klokkeform({ tau: true }), stasstoff());
            this.paaRyggen.castShadow = true;
            s.scene.add(this.paaRyggen);
        }
        const m = this.paaRyggen;
        if (!m) return;
        m.visible = baerer;
        if (!baerer) return;
        // Den dingler litt når du løper, og dunker når du lander.
        const q = this.ryggsving,
            vy = (j.y - q.y) / Math.max(dt, 1e-3);
        if (q.vy < -5 && vy > -1 && Math.abs(vy) < 60) {
            q.v += 5;
            villyd(s, 'tarnklokke', j.x, j.z, 0.12, 60);
        }
        q.y = j.y;
        q.vy = vy;
        q.v += (-q.a * 60 - q.v * 5 + Math.sin(j.fase) * j.fart * 9) * Math.min(dt, 0.04);
        q.a += q.v * Math.min(dt, 0.04);
        m.position.set(j.x - Math.sin(j.r) * 0.5, j.y + 1.62, j.z - Math.cos(j.r) * 0.5);
        m.rotation.set(0.2 + Math.abs(q.a) * 0.25, j.r + Math.PI, q.a * 0.22, 'YXZ');
        m.scale.setScalar(PAA_RYGGEN);
        if (this.kom) {
            this.kom.t += dt / 0.7;
            const u = Math.min(1, this.kom.t),
                e = u * u * (3 - 2 * u);
            m.position.lerpVectors(this.kom.fra, V.copy(m.position), e);
            m.position.y += Math.sin(u * Math.PI) * 2.2;
            m.rotation.x += (1 - e) * 6;
            m.scale.setScalar(STOR + (PAA_RYGGEN - STOR) * e);
            if (u === 1) {
                this.kom = null;
                q.v += 6;
                j.kvetsj = 0.3;
                lyd('dunk', 0.6);
            }
        }
        if (!loftes) return;
        // Av ryggen, over hodet, og opp på kroken.
        const u = klem((this.henger - 0.35) / (HEKTET - 0.35), 0, 1),
            e = u * u * (3 - 2 * u);
        m.position.lerp(V.set(rom.x, rom.y + KROKEN, rom.z), e);
        m.position.y += Math.sin(u * Math.PI) * 0.5;
        m.rotation.set(0.2 * (1 - e), j.r + Math.PI, Math.sin(u * 14) * 0.13 * (1 - u));
        m.scale.setScalar(PAA_RYGGEN + (STOR - PAA_RYGGEN) * e);
    }
    /** Klokka slår hver morgen, midt på dagen og hver kveld, så lenge den henger der. */
    private forrige = -1;
    private timene() {
        const { s } = this,
            n = s.himmel.klokke,
            f = this.forrige;
        this.forrige = n;
        if (f < 0 || s.hule || s.by.klokkaBorte || this.henger >= 0) return;
        if (!TIMER.some((t) => f < t && n >= t && n - f < 0.5)) return;
        const r = s.by.klokkerom;
        if (L(r, s.jeg) > 190) return;
        s.by.klokke.slaa(0.8);
        villyd(s, 'tarnklokke', r.x, r.z, 0.6, 190);
    }
    private borte: boolean | null = null;
    private fest = 0;
    private lonntid = 0;
    private rop = 4;
    private feire(dt: number) {
        const { s } = this;
        if (this.lonn > 0 && (this.lonntid -= dt) < 0) {
            this.lonntid = 0.3;
            this.lonn--;
            s.faPenger(LONN / 4, s.jeg.x, s.jeg.y + 1.2, s.jeg.z);
        }
        if (this.fest <= 0) return;
        if (this.venterNede > 0) this.venterNede = this.nede ? 0 : this.venterNede - dt;
        else this.fest -= dt;
        // Når alle har takket, er det din tur til å bli feiret.
        if (!this.festet && !this.prater) {
            this.festet = true;
            this.fest = 9;
            s.feiring.start('Klokka i Klokkeheim slår igjen', 'Takket være deg', 'tegn:folk');
        }
        for (const id of ['utroper', ...VITNER]) {
            const f = this.figuren(id);
            if (!f || this.boble?.id === id) continue;
            if (this.lopere.some((q) => q.id === id && q.sti.length)) continue;
            f.gjor = 'juble';
            f.vilR = Math.atan2(s.jeg.x - f.x, s.jeg.z - f.z);
        }
        if (this.venterNede > 0) return;
        if (Math.random() < dt * 3) {
            const v = Math.random() * 6.28,
                x = s.jeg.x + Math.sin(v) * 4,
                z = s.jeg.z + Math.cos(v) * 4;
            s.effekter.sprut(
                x,
                s.gulv(x, z) + 3,
                z,
                14,
                ['#ff6a7e', '#6ab8ff', '#ffd24a', '#7ddc8a'],
                {
                    fart: 3,
                    opp: 4,
                    s: 0.16,
                    liv: 1.6,
                    // Over 5, ellers tegnes bitene som voksende røykdotter og ikke som konfetti.
                    g: 6,
                }
            );
        }
        if (Math.random() < dt * 0.8) lyd('ring', 0.5, 1 + Math.floor(Math.random() * 8));
    }

    /* ---------- hvert bilde ---------- */
    steg(dt: number) {
        const { s } = this,
            { sp, jeg: j } = s,
            t = this.trinn;
        this.taarnet(dt);
        this.opphengingen(dt);
        this.timene();
        if (!this.naer || paaOya(sp)) {
            this.rot.visible = false;
            if (this.prater) {
                this.slutt();
                this.ko.length = 0;
            }
            if (this.tusser.length && s.hule) this.tusser = [];
            // Løp du rett ned i hula, er jakta over.
            if (t === TRINN.jakt && s.krims.her) this.til(TRINN.hule);
            else if (this.tusser.length) this.jakten(dt);
            return;
        }
        const aktiv = kanBegynne(sp) || iGang(sp) || this.fest > 0 || this.lopere.length > 0;
        this.rot.visible = aktiv || this.flukt.length > 0 || this.gaver.length > 0;
        const { vaakne } = s.byliv;
        for (const id of ['utroper', ...VITNER]) {
            if (aktiv) vaakne.add(id);
            // Er det natt, går de hjem når du ikke ser på.
            else if (vaakne.has(id) && L(this.figuren(id) ?? MUNN, j) > 45) vaakne.delete(id);
        }
        this.ettertid(dt, t);
        this.lop(dt);
        this.bringe(dt);
        if (!aktiv) return;
        if (!this.bygd) this.bygg();
        for (const v of VITNER) this.spor![v].o.visible = t <= TRINN.finn;
        this.snakk(dt);
        this.feire(dt);
        if (s.kamera.flyr) return;
        if (t === 0 && (this.rop -= dt) < 0) {
            const f = this.figuren('utroper'),
                d = f ? L(f, j) : 1e9;
            this.rop = 9;
            if (f && d < 42 && d > 4 && !s.tavle.s.vindu && !this.prater) {
                this.si(['utroper', SIER.roper, 'vinke']);
                villyd(s, 'rop', f.x, f.z, 1, 90);
            }
        }
        this.stimannen(dt);
        if (t === TRINN.jakt) {
            if (!this.tusser.length)
                this.begynnJakt(
                    Math.hypot(j.x, j.z) > BYRADIUS
                        ? this.fremmede[2].p
                        : this.ledig({ x: j.x + 6, z: j.z })
                );
            this.jakten(dt);
        }
        this.flukt = this.flukt.filter((q) => {
            q.t += dt;
            q.vy -= 15 * dt;
            q.o.position.x += q.vx * dt;
            q.o.position.y += q.vy * dt;
            q.o.position.z += q.vz * dt;
            q.o.rotation.x += dt * 4;
            q.o.rotation.z += dt * 2.6;
            if (q.o.position.y > s.gulv(q.o.position.x, q.o.position.z) - 1.9) return true;
            q.o.visible = false;
            return false;
        });
    }
    /**
     * De fremmede står på torget fra tyven slo til, så ingen dukker opp foran deg. De to som ikke hadde gjort
     * noe, blir stående til du har gått din vei.
     */
    private staar(q: Fremmed) {
        const { s } = this;
        if (kanBegynne(s.sp) || (iGang(s.sp) && this.trinn <= TRINN.finn)) return true;
        if (q.q.id === 'frakk' || this.dratt) return false;
        if (L(q.f, s.jeg) > 55) this.dratt = true;
        return !this.dratt;
    }
    private dratt = false;
    /** De fremmede på torget står og later som ingenting. */
    private bjelle = 1;
    private stimannen(dt: number) {
        const { s } = this,
            j = s.jeg;
        for (const q of this.fremmede) {
            if (!this.staar(q)) continue;
            const { f } = q;
            q.hopp = Math.max(0, q.hopp - dt * 1.6);
            f.hopp = Math.sin(q.hopp * Math.PI) * 0.5;
            f.vilR = L(f, j) < 7 ? Math.atan2(j.x - f.x, j.z - f.z) : Math.atan2(-f.x, -f.z);
            if (this.boble?.id !== `krims:${q.q.id}`) f.gjor = q.q.id === 'feier' ? 'feie' : null;
            drei(f, dt, 5);
        }
        const q = this.fremmede[2];
        if (!this.staar(q)) {
            // Ble kongen slått før noen avslørte ham, har han løpt.
            if (!this.flukt.length) this.frakk!.visible = this.hatt!.visible = false;
            return;
        }
        const { x, z } = q.f,
            y = s.gulv(x, z),
            // De tre er ikke enige om hvor de skal, så frakken svaier.
            t = s.naa,
            svai = Math.sin(t * 1.7) * 0.05 + Math.sin(t * 4.1) * 0.02,
            { k, v } = this.topp!;
        this.frakk!.visible = this.hatt!.visible = true;
        this.frakk!.position.set(x, y, z);
        this.frakk!.rotation.set(svai * 0.6, q.f.r, svai);
        this.frakk!.scale.set(1, 1 + Math.sin(t * 5) * 0.012, 1);
        k.x = x - Math.sin(svai) * 1.8 * Math.cos(q.f.r);
        k.z = z + Math.sin(svai) * 1.8 * Math.sin(q.f.r);
        k.r = q.f.r;
        v.y = y + 0.86;
        this.hatt!.position.set(k.x, v.y + 1.03, k.z);
        this.hatt!.rotation.set(0, k.r + Math.sin((t + k.id * 1.7) * 1.3) * 0.2, svai);
        if ((this.bjelle -= dt) > 0) return;
        this.bjelle = 2.6 + Math.random() * 1.5;
        villyd(s, 'bjelle', x, z, 0.7, 22);
        if (L(q.f, j) < 13)
            s.effekter.sprut(x, y + 1, z, 3, ['#ffe27a'], {
                fart: 1.4,
                opp: 2.6,
                s: 0.1,
                liv: 0.8,
                glo: true,
            });
    }
    /** Rolf glemmer det aldri. */
    private ettertid(dt: number, t: number) {
        const { s } = this;
        if (t < TRINN.ferdig || this.fest > 0 || (this.rop -= dt) > 0) return;
        this.rop = 45;
        const f = this.figuren('utroper');
        if (!f || L(f, s.jeg) > 26 || s.himmel.klokke > 21.5 || s.himmel.klokke < 6) return;
        s.tall.vis(`Der er ${s.sp.navn}! Helten vår!`, f.x, f.y + 3, f.z, 'tale rop', 1, 3, f);
        villyd(s, 'rop', f.x, f.z, 0.8, 60);
        lyd('ring', 0.5, 5);
    }
    tegn() {
        if (this.s.hule || !this.naer || !this.bygd) return;
        for (const q of this.fremmede) {
            if (!this.staar(q)) continue;
            if (q.q.id !== 'frakk') this.s.folk.tegn(q.f);
            else this.s.lapper.figur(q.f);
        }
    }
    /** Tussene tegnes sammen med monstrene, men ingen kan slå dem. */
    tegnTusser(flokk: Flokk) {
        if (this.s.hule) return;
        for (const q of this.tusser) if (!q.inne) flokk.tegn(q.k, q.v);
        if (this.topp && this.naer && this.staar(this.fremmede[2]))
            flokk.tegn(this.topp.k, this.topp.v);
    }
    dispose() {
        this.rot.traverse((o) => (o as T.Mesh).geometry?.dispose());
        this.rot.removeFromParent();
        this.paaRyggen?.geometry.dispose();
        (this.paaRyggen?.material as T.Material | undefined)?.dispose();
        this.paaRyggen?.removeFromParent();
        this.mat.dispose();
        this.sot.dispose();
    }
}
