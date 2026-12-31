// Motoren bak historiene i basene: folk som går dit historien vil ha dem, det de sier, knappen du trykker på, og
// kampene som hører til. Hva som skjer, står i aasene.ts og elva.ts. Reglene står i regler/fortelling.ts.
//
// Alt her er ditt eget. Bare monstrene deler dere, og dem tar hendelseslederen seg av.

import * as T from 'three';
import { lyd } from '../lyd';
import { punktet, type Naa } from '../maalene';
import {
    erFerdig,
    iGang,
    lettere,
    siste,
    trinnet,
    videre,
    type Bok,
    type P,
} from '../regler/fortelling';
import { STED, bakke } from '../regler/kart';
import type { Gest, Replikk } from '../regler/krims';
import { TAPT } from '../regler/manus';
import type { Kort } from '../regler/regissor';
import { paaOya } from '../regler/spiller';
import { klem } from '../regler/tall';
import { OPPSKRIFTER, TING, antall, ta, type Tingen } from '../regler/ting';
import { varene } from '../regler/veien';
import { drei, type Figur } from '../scene/figur';
import { Myk } from '../scene/myk';
import { navnPaa } from '../scene/navnelapper';
import { skogstoff, type Bakkespor } from '../scene/skogfolk';
import type { Bruk, Spill } from '../spill';
import type { Scene } from './leder';
import type { Rom } from './rom';

export const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z);
/** En kamp i en historie: monstrene står i regler/manus.ts, og den er over når de er borte. */
export const kampen: Scene = {
    plass: 4,
    langt: [0, 0],
    lag: (r) => ({ steg: () => r.tomt || !!r.m.over }),
};
/** Noen som hører til historien. */
export type Person = {
    f: Figur;
    /** Her skal de være nå, eller null når de ikke er her. */
    sted: () => P | null;
    /** Det de ser mot når du ikke er i nærheten. */
    mot?: () => P;
    /** Så fort går de. */
    fart?: number;
    /** Noe annet styrer hvor de står, så la dem være. */
    fri?: () => boolean;
    /** Historien tegner den selv, med navnelapp og alt. */
    tegner?: true;
};
/** Noe du kan gjøre akkurat nå. */
export type Handling = { p: P; r: number; tekst: string; gjor: () => void };
export type Skritt = {
    id: string;
    tekst: string;
    om?: string;
    ikon: string;
    p: P & { y?: number };
};
export type Baal = P & { h: number; s: number; farge?: [string, string] };
type Kampen = { rom: Rom; kort: Kort; vunnet: () => void; tapt?: () => void; falt?: boolean };

export abstract class Fortelling<O extends string> {
    protected s: Spill;
    protected rot = new T.Group();
    protected mat: T.Material | null = null;
    protected spor: Bakkespor[] = [];
    protected personer: Record<string, Person> = {};
    readonly bok: Bok<O>;
    /** Så langt fra basen er alt dette i gang. */
    protected rekke = 340;
    private royk: Myk | null = null;
    private skjaer: Myk | null = null;
    constructor(s: Spill, bok: Bok<O>) {
        this.s = s;
        this.bok = bok;
    }
    protected abstract bygg(): void;
    /** Det neste du skal gjøre i ett av oppdragene. */
    protected abstract skritt(o: O): Skritt | null;
    /** Det som er viktigst når du ikke har valgt noe selv. */
    protected abstract readonly orden: readonly O[];
    protected abstract handlinger(): Handling[];
    protected abstract stegHer(dt: number): void;
    /** Vardene og bålene som brenner nå. De ses langt unna. */
    protected baal(): Baal[] {
        return [];
    }
    protected merkene(): void {}
    protected forlatt(): void {}
    protected tegnHer(): void {}
    /** Det som står i veien. */
    protected hindre(): [P, number][] {
        return [];
    }
    /** Den som ikke har begynt, får denne på pila når basen er målet. */
    protected abstract begynn(): Skritt | null;

    protected trinn(o: O) {
        return trinnet(this.s.sp, this.bok, o);
    }
    protected iGang(o: O) {
        return iGang(this.s.sp, this.bok, o);
    }
    protected ferdig(o: O) {
        return erFerdig(this.s.sp, this.bok, o);
    }
    protected har(t: Tingen, n = 1) {
        return antall(this.s.sp.sekk, t) >= n;
    }
    protected bruktOpp(t: Tingen) {
        ta(this.s.sp.sekk, t);
        this.s.tavle.endret();
    }
    protected get midt() {
        return STED[this.bok.base];
    }
    protected naer(p: P, r: number) {
        return L(p, this.s.jeg) < r;
    }
    /** Er du ute, i land og nær nok til at noe av dette kan skje? */
    protected get her() {
        const { s } = this;
        return !s.hule && !paaOya(s.sp) && L(this.midt, s.jeg) < this.rekke;
    }

    /* ---------- det de sier ---------- */
    private ko: { hvem: string; tekst: string; gest: Gest }[] = [];
    private boble: { hvem: string; igjen: number; gest: Gest } | null = null;
    private stille = 9;
    protected get prater() {
        return !!this.boble || this.ko.length > 0;
    }
    protected get lenge() {
        return this.stille;
    }
    protected ties() {
        this.ko.length = 0;
    }
    protected si(hvem: string, tekst: string, gest: Gest = 'prate') {
        this.ko.push({ hvem, tekst, gest });
    }
    protected siAlt(l: readonly Replikk[]) {
        for (const [h, tekst, gest] of l) this.si(h, tekst, gest ?? null);
    }
    private nr = 0;
    protected neste(l: readonly string[]) {
        return l[this.nr++ % l.length];
    }
    private snakk(dt: number) {
        const { s, boble: b } = this;
        this.stille += dt;
        if (b) {
            const p = this.personer[b.hvem],
                l = p && navnPaa(p.f);
            this.stille = 0;
            if (p) p.f.gjor = b.gest ?? 'prate';
            if ((b.igjen -= dt) <= 0 && l) l.sier = '';
            if (b.igjen > -0.2) return;
            if (p) p.f.gjor = null;
            this.boble = null;
        }
        if (s.feiring.naa || s.tavle.s.sted || s.tavle.s.vindu) return;
        const n = this.ko.shift(),
            p = n && this.personer[n.hvem],
            l = p && navnPaa(p.f);
        if (!n || !l) return;
        l.sier = n.tekst;
        this.boble = { ...n, igjen: 1.7 + n.tekst.length * 0.055 };
    }
    /** Det du selv tenker høyt. */
    protected tenk(tekst: string, sek = 3.6) {
        const j = this.s.jeg;
        this.s.tall.vis(tekst, j.x, j.y + 2.5, j.z, 'tale', 1, sek, j);
    }
    /** Et rop fra et sted, uten at noen må stå der. */
    protected rop(tekst: string, p: P, h = 2.4, sek = 2.4) {
        this.s.tall.vis(tekst, p.x, this.s.gulv(p.x, p.z) + h, p.z, 'tale', 1, sek, p);
    }
    private kommer: { om: number; gjor: () => void }[] = [];
    protected om(sek: number, gjor: () => void) {
        this.kommer.push({ om: sek, gjor });
    }

    /* ---------- hvor langt du er ---------- */
    private sist: O | null = null;
    /** Eleven valgte dette i oppdragsboka. */
    folg(o: string) {
        this.sist = o as O;
    }
    /** Der et oppdrag begynner, sett fra et annet sted i landet. */
    begynnelsen(o: string): P {
        void o;
        return this.midt;
    }
    protected til(o: O, trinn: number) {
        const { s } = this;
        if (!videre(s.sp, this.bok, o, trinn)) return false;
        this.trenger.clear();
        this.sist = o;
        // Pila følger historien du nettopp gjorde noe i.
        delete s.sp.gjort['folger:stor'];
        lyd('fro', 0.6);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
        return true;
    }
    private betaling: { n: number; tid: number; kobber: number } | null = null;
    private skatt = '';
    /** Oppdraget er gjort. `skatt` er pynten du får når de er ferdige med å snakke. */
    protected belonn(o: O, ting: [Tingen, number][], p: P, skatt = '') {
        const { s } = this,
            y = s.gulv(p.x, p.z) + 1.3;
        this.til(o, siste(this.bok, o));
        this.betaling = { n: 4, tid: 0.4, kobber: this.bok.oppdrag[o].kobber / 4 };
        for (const [t, n] of ting) s.slippTing(t, n, p.x, y, p.z);
        this.glitter(p, 24);
        this.skatt = skatt;
        lyd('seier', 0.7);
    }
    protected glitter(p: P, n = 18, farger = ['#ffe27a', '#ffffff', '#9fdc7a']) {
        this.s.effekter.sprut(p.x, this.s.gulv(p.x, p.z) + 1.3, p.z, n, farger, {
            fart: 3.6,
            opp: 7,
            s: 0.16,
            liv: 1.3,
            glo: true,
        });
    }
    private betal(dt: number) {
        const { s, betaling: b } = this;
        if (b && (b.tid -= dt) <= 0) {
            b.tid = 0.3;
            s.faPenger(Math.round(b.kobber), s.jeg.x, s.jeg.y + 1.2, s.jeg.z);
            if (!--b.n) this.betaling = null;
        }
        if (this.skatt && !this.betaling && !this.prater) {
            s.skatter.her(this.skatt);
            this.skatt = '';
        }
    }

    /* ---------- mål og pil ---------- */
    protected benk(b: string): P {
        const q = this.s.samfunn.soner.find((z) => z.slag === 'benk' && z.benk === b);
        return q ?? this.midt;
    }
    /** Det du må ha for å lage neste ting i historien. Slikt får alltid plass i sekken. */
    readonly trenger = new Set<Tingen>();
    /** Noe du må lage. Mangler du noe, viser pila deg det først. Så viser den deg benken. */
    protected lages(ting: Tingen, id: string, tekst: string, raad: string): Skritt {
        const { s } = this,
            op = OPPSKRIFTER.find((q) => 'ting' in q.ut && q.ut.ting === ting),
            v = op && varene(s.sp, op.inn),
            hent = v?.sted && !v.sted.startsWith('benk') ? punktet(s, v.sted) : null;
        this.trenger.clear();
        for (const t of [ting, ...(op?.inn ?? []).map(([t]) => t)]) this.trenger.add(t);
        return v && hent
            ? {
                  id: `${id}:${v.sted}`,
                  tekst,
                  om: `${v.tekst}, ${v.har} av ${v.av}`,
                  ikon: v.ikon,
                  p: hent,
              }
            : {
                  id,
                  tekst,
                  // Må du lage noe til den først, som tauet til bærestolen, sier målet det.
                  om: v
                      ? `Lag ${TING[v.ikon as Tingen]?.navn.toLowerCase()} på benken først`
                      : raad,
                  ikon: v?.ikon ?? ting,
                  p: this.benk('arbeidsbenk'),
              };
    }
    /** Det siste du gjorde noe med, er det pila viser vei til. Så de andre du har begynt på. */
    private get aktiv() {
        if (!this.her) return null;
        for (const o of [this.sist, ...this.orden]) {
            const q = o && this.iGang(o) && this.skritt(o);
            if (q) return { o, ...q };
        }
        const q = this.begynn();
        return q && { o: this.orden[0], ...q };
    }
    /** Der du våkner hvis du faller et sted som er langt fra folk. */
    get vaaknested(): (P & { r: number; hvor: string }) | null {
        return null;
    }
    get punkt(): (P & { y?: number }) | null {
        return this.aktiv?.p ?? null;
    }
    get maal(): Naa | null {
        const q = this.aktiv;
        return (
            q && {
                id: `${this.bok.id}:${q.o}:${q.id}`,
                tekst: q.tekst,
                om: q.om ?? '',
                ikon: q.ikon,
                sted: this.bok.id as Naa['sted'],
                har: 0,
                av: 1,
            }
        );
    }

    /* ---------- kampene ---------- */
    protected kamp: Kampen | null = null;
    private hvile = 0;
    /** Hvor mange ganger du har tapt hver kamp. Fiendene følger nivået ditt, så uten dette blir det aldri lettere. */
    private tap = new Map<string, number>();
    /** Setter i gang en kamp, eller blir med på den samme kampen hos en venn. Svarer ja når den er i gang. */
    protected slaass(kort: Kort, p: P, vunnet: () => void, tapt?: () => void) {
        const { leder } = this.s.villmark;
        if (this.kamp) return this.kamp.kort === kort;
        if (this.hvile > 0 || this.s.nede > 0) return false;
        if (leder.naa?.k.id !== kort.id || L(leder.naa.rom, p) > 40)
            if (!leder.spillEgen(kort, kampen, [p.x, p.z], lettere(this.tap.get(kort.id))))
                return false;
        this.kamp = { rom: leder.naa!.rom, kort, vunnet, tapt };
        this.s.tavle.endret();
        return true;
    }
    private kampene(dt: number) {
        this.hvile -= dt;
        const { kamp: k, s } = this;
        if (!k) return;
        if (s.nede > 0) k.falt = true;
        const naa = s.villmark.leder.naa?.rom === k.rom;
        if (naa && !k.rom.m.tomt && !k.rom.m.over) return;
        this.kamp = null;
        this.hvile = 5;
        // Den er vunnet når alle er borte. Gikk du din vei, må den tas om igjen.
        const knust = k.rom.m.fase === TAPT;
        if (k.rom.m.tomt && !knust) k.vunnet();
        else {
            if (knust || k.falt) this.tap.set(k.kort.id, (this.tap.get(k.kort.id) ?? 0) + 1);
            k.tapt?.();
        }
        s.tavle.endret();
    }
    /** Eleven gjør noe som monstrene i kampen merker. */
    protected velg(v: string) {
        if (this.kamp) this.s.villmark.leder.velg(this.kamp.rom, v);
    }
    protected get fiender() {
        return this.kamp?.rom.levende ?? [];
    }

    /* ---------- folkene ---------- */
    private satt = new Set<string>();
    protected synlig(id: string) {
        return this.satt.has(id);
    }
    /** Setter noen rett på plass, uten at de går dit. */
    protected plasser(id: string, p: P, r = 0) {
        const { f } = this.personer[id];
        Object.assign(f, { x: p.x, z: p.z, y: this.s.gulv(p.x, p.z), r, vilR: r, fart: 0 });
        this.satt.add(id);
    }
    private folkene(dt: number) {
        const { s } = this,
            j = s.jeg;
        for (const [id, p] of Object.entries(this.personer)) {
            const q = p.sted(),
                { f } = p;
            if (!q) {
                this.satt.delete(id);
                continue;
            }
            if (!this.satt.has(id)) this.plasser(id, q, Math.atan2(j.x - q.x, j.z - q.z));
            if (p.fri?.()) continue;
            const l = L(f, q);
            // Når du ikke ser dem, er de framme med en gang.
            if (l > 0.4 && ((L(f, j) > 48 && L(q, j) > 30) || l > 160)) this.plasser(id, q);
            else if (l > 0.4) {
                this.gaar(f, q, p.fart ?? 4.6, dt);
                continue;
            }
            const m = L(f, j) < 11 ? j : (p.mot?.() ?? this.midt);
            f.fart *= Math.exp(-8 * dt);
            f.y = s.gulv(f.x, f.z);
            f.vilR = Math.atan2(m.x - f.x, m.z - f.z);
            drei(f, dt, 6);
        }
    }
    private fast = new WeakMap<Figur, number>();
    /** Går mot et punkt. Svarer ja når den er framme. */
    protected gaar(f: Figur, p: P, fart: number, dt: number) {
        const l = L(f, p);
        if (l < 0.4) return true;
        const d = Math.min(fart * dt, l),
            q = { x: f.x + ((p.x - f.x) / l) * d, z: f.z + ((p.z - f.z) / l) * d };
        f.vilR = Math.atan2(p.x - f.x, p.z - f.z);
        this.s.kolliderer(q, 0.3);
        // Står noe i veien for lenge, er de framme når du ser bort.
        const fram = l - L(q, p);
        this.fast.set(f, fram < d * 0.3 ? (this.fast.get(f) ?? 0) + dt : 0);
        if (this.fast.get(f)! > 2.5) {
            this.fast.set(f, 0);
            Object.assign(q, p);
        }
        f.x = q.x;
        f.z = q.z;
        f.y = this.s.gulv(f.x, f.z);
        f.fart = fart / 5.5;
        f.fase += dt * (5 + fart * 1.5);
        drei(f, dt, 9);
        return false;
    }
    protected merk(id: string, m: 'ny' | 'klar' | null) {
        const l = navnPaa(this.personer[id].f);
        if (l) this.s.lapper.merk(l.id, m);
    }

    /* ---------- det du kan gjøre ---------- */
    bruk(): Bruk {
        const { s } = this,
            j = s.jeg;
        if (!this.her || this.betaling || !this.mat || s.nede > 0) return null;
        const h = this.handlinger()
            .filter((q) => L(q.p, j) < q.r)
            .sort((a, b) => L(a.p, j) - L(b.p, j))[0];
        if (!h) return null;
        return {
            tekst: h.tekst,
            gjor: () => {
                s.vendMot(h.p);
                h.gjor();
            },
        };
    }
    /** En prat med noen: knappen, og det som skjer når du trykker. Mens de snakker, er knappen borte. */
    protected prat(id: string, tekst: string, gjor: () => void, r = 3.2): Handling[] {
        if (!this.satt.has(id) || this.boble?.hvem === id || this.ko.some((q) => q.hvem === id))
            return [];
        return [{ p: this.personer[id].f, r, tekst, gjor }];
    }

    /* ---------- hvert bilde ---------- */
    protected mesh(g: T.BufferGeometry, p: P, r = 0, y = 0) {
        const o = new T.Mesh(g, this.mat!);
        o.castShadow = o.receiveShadow = true;
        o.position.set(p.x, bakke(p.x, p.z) + y, p.z);
        o.rotation.y = r;
        this.rot.add(o);
        return o;
    }
    private merketid = 0;
    steg(dt: number) {
        const { s } = this;
        this.rot.visible = this.her;
        if (!this.her) {
            if (!this.mat) return;
            this.ko.length = this.kommer.length = 0;
            if (this.boble) {
                const p = this.personer[this.boble.hvem],
                    l = p && navnPaa(p.f);
                if (l) l.sier = '';
                this.boble = null;
            }
            if (this.kamp) this.kampene(dt);
            this.forlatt();
            return;
        }
        if (!this.mat) {
            // Pila viser alt nå til folkene her, så de må stå på plass før du ser dem.
            if (L(this.midt, s.jeg) > this.rekke - 40) return this.folkene(dt);
            this.mat = skogstoff();
            s.ute.add(this.rot);
            this.royk = new Myk(this.rot, 90, { kant: 0 });
            this.skjaer = new Myk(this.rot, 8, { lys: true, kant: 0 });
            this.bygg();
        }
        for (const k of this.kommer) k.om -= dt;
        const naa = this.kommer.filter((k) => k.om <= 0);
        this.kommer = this.kommer.filter((k) => k.om > 0);
        for (const k of naa) k.gjor();
        this.snakk(dt);
        this.kampene(dt);
        this.folkene(dt);
        this.stegHer(dt);
        this.betal(dt);
        if ((this.merketid -= dt) < 0) {
            this.merketid = 0.6;
            this.merkene();
        }
    }
    tegn() {
        if (!this.her || !this.mat) return;
        const { s } = this,
            { royk, skjaer } = this,
            c = s.kamera.c.position;
        for (const id of this.satt) {
            const { f, tegner } = this.personer[id];
            if (!tegner && L(f, s.jeg) < 130) s.folk.tegn(f);
        }
        royk!.tom();
        skjaer!.tom();
        for (const b of this.baal()) {
            const y = bakke(b.x, b.z) + b.h,
                d = Math.hypot(b.x - c.x, b.z - c.z),
                [lys, mork] = b.farge ?? ['#b9a7a4', '#7d6a70'],
                puls = 1 + Math.sin(s.naa * 7 + b.x) * 0.06;
            if (d < 90) s.effekter.ildsted(b.x, y, b.z, b.s);
            // Langt unna er det skjæret og røyken du ser.
            else
                skjaer!.legg(b.x, y + b.s * 0.9, b.z, b.s * 1.5 * puls, '#ffb04a', 0.95, {
                    glo: 1,
                });
            skjaer!.legg(b.x, y + b.s * 0.7, b.z, b.s * 5.5 * puls, '#ff7a24', 0.3, { glo: 1 });
            const n = d < 60 ? 10 : 18;
            for (let k = 0; k < n; k++) {
                const g = (s.naa * 0.05 + k / n) % 1;
                royk!.legg(
                    b.x + g * g * 11 + Math.sin(k * 2.1 + g * 5) * g * 1.6,
                    y + 1.4 + g * 36,
                    b.z + Math.cos(k * 1.7 + g * 4) * g * 1.6,
                    (0.7 + g * 5.4) * (0.6 + b.s * 0.3),
                    d > 60 ? mork : lys,
                    0.55 * klem(g * 7, 0, 1) * (1 - g),
                    { r: k + g * 2 }
                );
            }
        }
        this.tegnHer();
        royk!.ferdig();
        skjaer!.ferdig();
    }
    skyvUt(p: P, r: number) {
        if (!this.mat || !this.her) return;
        for (const [q, m] of this.hindre()) {
            const d = L(p, q);
            if (d >= m + r) continue;
            const k = (m + r) / (d || 1);
            p.x = q.x + (d ? p.x - q.x : 1) * k;
            p.z = q.z + (p.z - q.z) * k;
        }
    }
    dispose() {
        for (const b of this.spor) b.dispose();
        this.royk?.dispose();
        this.skjaer?.dispose();
        this.rot.traverse((o) => {
            if (o instanceof T.Mesh) o.geometry.dispose();
        });
        this.mat?.dispose();
        this.rot.removeFromParent();
    }
}
