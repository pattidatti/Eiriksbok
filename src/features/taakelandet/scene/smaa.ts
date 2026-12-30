// De små tingene langs veien: hva som skjer når eleven finner dem, og hvordan de tegnes.
// Krukker og mynter kommer tilbake neste gang eleven spiller. Det andre kan bare tas én gang.

import * as T from 'three';
import { lyd } from '../lyd';
import { funnRundt, harGjort, SETT } from '../regler/funn';
import { bakke } from '../regler/kart';
import { SMAARAD, gravd, smaaRundt, type Smaa, type Smaaslag } from '../regler/smaa';
import { TEIGSIDE } from '../regler/teig';
import { jevn, klem, lagTilfeldig } from '../regler/tall';
import type { Bruk, Spill } from '../spill';
import { Mange, felles, stoff } from './bygg';
import { SKIFTTID, medSkift, skiftklokke, skiftskygge } from './skift';
import { forenkle, type P3 } from './funnmodeller';
import {
    blomstformen,
    jordformen,
    krukkeformen,
    myntformen,
    pila,
    slettSmaamaler,
    smaamal,
    steinformen,
} from './smaamodeller';

type Ting = {
    f: Smaa;
    d: number;
    /** Da tingen kom til syne. -1 er ikke vist ennå. */
    siden: number;
    cos: number;
    sin: number;
    fast: boolean;
    /** Frøet, reiret eller toppen av rekka med mynter. */
    topp: P3;
    /** Krukkene, myntene eller blomstene. */
    plasser: P3[];
    /** Én bit for hver som er tatt eller knust. */
    tatt: number;
    trinn: number;
    /** Sekunder siden noe skjedde her sist. */
    tid: number;
    /** Hvor skiltet peker. */
    mot: number;
};
/** Det Funnene deler med oss: glød og lysfrø tegnes samlet. */
export type Deler = {
    gloen: (x: number, y: number, z: number, s: number, c: T.Color, styrke?: number) => void;
    fro: (x: number, y: number, z: number, t: number, nr: number) => void;
};
const LEIRE = ['#c9764a', '#b5623f', '#d9915a', '#8f6fa8', '#5f93a8'],
    GULL = new T.Color('#ffd98a'),
    BLAA = new T.Color('#bfeaf2'),
    F = new T.Color();
const MED_FRO: Smaaslag[] = ['loststein', 'blomstersti', 'stubbe', 'vindhull'];
/** Noen steder ligger det et lysfrø, andre steder mynter. */
const harLysfro = (f: Smaa) =>
    MED_FRO.includes(f.slag) ||
    (f.slag === 'hoppesopp' && f.fro % 2 === 0) ||
    (f.slag === 'reirstolpe' && f.fro % 3 !== 0);

/** En buet stripe av vind: et stykke av en spiral, smalere og svakere mot endene. */
const vindform = () => {
    const p: number[] = [],
        c: number[] = [],
        ix: number[] = [],
        N = 9;
    for (let i = 0; i <= N; i++) {
        const u = i / N,
            v = (u - 0.5) * 1.5,
            b = Math.sin(u * Math.PI);
        for (const s of [-1, 1]) {
            p.push(Math.sin(v), v * 0.95 + s * 0.085 * b, Math.cos(v));
            c.push(b ** 1.4, b ** 1.4, b ** 1.4);
        }
        if (i < N) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    return g;
};
export class Smaatt {
    private s: Spill;
    private liste: Ting[] = [];
    private husk = new Map<string, { tatt: number; trinn: number }>();
    private modeller = new Map<Smaaslag, Mange>();
    private mat = medSkift(stoff());
    private matskygge = skiftskygge();
    private nyFyll = Infinity;
    private krukke: Mange;
    private mynt: Mange;
    private stein: Mange;
    private jord: Mange;
    private blomst: Mange;
    private pil: Mange;
    private vind: Mange;
    private sjekk = 0;
    private nokkel = '';
    private forSlag = -1;
    private myntrad = 0;
    private mynttid = -9;
    private langt: number;
    /** På svake maskiner tegnes alt med færre trekanter. */
    private lett: (g: T.BufferGeometry, celle?: number) => T.BufferGeometry;
    private rnd = lagTilfeldig(77);

    constructor(s: Spill, hoy: boolean) {
        this.s = s;
        this.langt = hoy ? 130 : 90;
        this.lett = hoy ? (g) => g : (g, celle = 0.11) => forenkle(g, celle);
        const lett = this.lett;
        this.krukke = new Mange(s.ute, lett(krukkeformen()), 60, this.mat).hvert();
        this.mynt = new Mange(s.ute, lett(myntformen()), 80, this.mat, false).hvert();
        this.stein = new Mange(s.ute, lett(steinformen()), 12, this.mat);
        this.jord = new Mange(s.ute, lett(jordformen()), 12, this.mat, false);
        this.blomst = new Mange(s.ute, lett(blomstformen()), 24, this.mat);
        this.pil = new Mange(s.ute, pila(), 12, this.mat);
        const g = vindform(),
            m = new T.MeshBasicMaterial({
                color: '#ffffff',
                vertexColors: true,
                transparent: true,
                opacity: 0.75,
                depthWrite: false,
                blending: T.AdditiveBlending,
                side: T.DoubleSide,
                forceSinglePass: true,
            });
        this.vind = new Mange(s.ute, g, 170, m, false);
    }
    private gjort(f: Smaa) {
        return !!this.s.sp.gjort[`s:${f.id}`];
    }
    private merk(f: Smaa) {
        this.s.sp.gjort[`s:${f.id}`] = 1;
        this.s.tavle.endret();
    }
    private punkt(q: { f: Smaa; cos: number; sin: number }, [x, y, z]: P3): P3 {
        return [q.f.x + x * q.cos + z * q.sin, q.f.y + y, q.f.z - x * q.sin + z * q.cos];
    }
    private lag(f: Smaa): Ting {
        const m = smaamal(f.slag),
            h = this.husk.get(f.id),
            q: Ting = {
                f,
                d: 0,
                cos: Math.cos(f.r),
                sin: Math.sin(f.r),
                fast: false,
                topp: [0, 0, 0],
                plasser: [],
                tatt: h?.tatt ?? 0,
                trinn: h?.trinn ?? 0,
                tid: 99,
                siden: -1,
                mot: f.r,
            },
            r = lagTilfeldig(f.fro);
        q.topp = this.punkt(q, m.topp);
        const paaBakken = ([x, y, z]: P3): P3 => [x, bakke(x, z) + y, z];
        switch (f.slag) {
            case 'krukker':
                q.plasser = m.plasser.slice(0, 4 + (f.fro % 4)).map((p) => {
                    const [x, , z] = this.punkt(q, p);
                    return paaBakken([x, 0, z]);
                });
                break;
            case 'myntbue': {
                // Rada peker mot det nærmeste stedet eleven kan oppdage.
                const til = funnRundt(f.x, f.z, 260).sort(
                    (a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z)
                )[0];
                let v = til ? Math.atan2(til.x - f.x, til.z - f.z) : f.r,
                    [x, z] = [f.x, f.z];
                const sving = (r() - 0.5) * 0.16;
                for (let k = 0; k < 8; k++) {
                    q.plasser.push(paaBakken([x, 0.85 + (k % 4 === 2 ? 1.5 : k % 4 && 0.9), z]));
                    v += sving;
                    x += Math.sin(v) * 1.9;
                    z += Math.cos(v) * 1.9;
                }
                break;
            }
            case 'blomstersti': {
                let v = r() * 6.28,
                    [x, z] = [f.x, f.z];
                for (let k = 0; k < 6; k++) {
                    q.plasser.push(paaBakken([x, 0, z]));
                    v += (r() - 0.5) * 1.7;
                    const l = 5 + r() * 2.5;
                    x += Math.sin(v) * l;
                    z += Math.cos(v) * l;
                }
                break;
            }
            case 'hoppesopp':
                q.plasser = [3, 4, 5].map((y) => this.punkt(q, [0, y, 0]));
                break;
            case 'vindhull':
                q.plasser = Array.from({ length: 8 }, (_, k) =>
                    this.punkt(q, [
                        Math.sin(k * 0.785) * 5.5,
                        15.5 + (k % 2) * 1.2,
                        Math.cos(k * 0.785) * 5.5,
                    ])
                );
                break;
            case 'reirstolpe':
                if (!harLysfro(f))
                    q.plasser = Array.from({ length: 5 }, (_, k) =>
                        this.punkt(q, [
                            Math.sin(k * 1.257) * 0.36,
                            m.topp[1] - 0.16,
                            Math.cos(k * 1.257) * 0.36,
                        ])
                    );
                break;
        }
        return q;
    }
    /** Er stedet dekket av en teig? Da viker det for huset. */
    private bebygd(f: Smaa) {
        const h = TEIGSIDE / 2 + SMAARAD[f.slag];
        return this.s.samfunn.teiger.naere.some(
            (t) => Math.abs(t.x - f.x) < h && Math.abs(t.z - f.z) < h
        );
    }
    private finn() {
        const s = this.s,
            { x, z } = s.jeg,
            gamle = new Map(this.liste.map((q) => [q.f.id, q]));
        this.liste = [];
        let bygd = 0;
        for (const f of smaaRundt(x, z, this.langt, 12)) {
            if (this.bebygd(f)) continue;
            let q = gamle.get(f.id);
            gamle.delete(f.id);
            if (!q) {
                if (bygd++ > 2) {
                    this.sjekk = 0.08;
                    continue;
                }
                q = this.lag(f);
                s.natur.rydd(f.x, f.z, SMAARAD[f.slag] + (f.slag === 'vindhull' ? 5 : 2));
                if (f.slag === 'myntbue') for (const p of q.plasser) s.natur.rydd(p[0], p[2], 1.6);
            }
            q.d = Math.hypot(f.x - x, f.z - z);
            this.liste.push(q);
            if (f.slag === 'peker') {
                const til = funnRundt(f.x, f.z, 420)
                    .filter((g) => !harGjort(s.sp, g, SETT))
                    .sort(
                        (a, b) =>
                            Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z)
                    )[0];
                if (til) q.mot = Math.atan2(til.x - f.x, til.z - f.z);
            }
            const vil = q.d < (q.fast ? 85 : 65);
            if (vil !== q.fast) {
                q.fast = vil;
                this.former(q);
            }
        }
        for (const q of gamle.values()) {
            if (q.fast) {
                q.fast = false;
                this.former(q);
            }
        }
        const k = this.liste.map((q) => q.f.id).join();
        if (k !== this.nokkel) {
            this.nokkel = k;
            this.fyll();
        }
    }
    private former(q: Ting) {
        const s = this.s,
            f = q.f,
            navn = `smaa:${f.id}`,
            m = smaamal(f.slag);
        const i = s.loft.findIndex((l) => l.x === f.x && l.z === f.z);
        if (i >= 0) s.loft.splice(i, 1);
        if (!q.fast) return s.hoyder.sett(navn, null);
        if (f.slag === 'vindhull') s.loft.push({ x: f.x, z: f.z, r: 6.5, topp: f.y + 21, v: 8 });
        const flytt = <X extends { x: number; z: number; r: number }>(p: X): X => {
                const [x, , z] = this.punkt(q, [p.x, 0, p.z]);
                return { ...p, x, z, r: p.r + f.r };
            },
            vegger = m.vegger.map((v) => ({
                ...flytt(v),
                y0: (v.y0 ?? -2) + f.y,
                y1: (v.y1 ?? 3) + f.y,
            }));
        if (f.slag === 'krukker')
            q.plasser.forEach(([x, y, z], k) => {
                if (!(q.tatt & (1 << k)))
                    vegger.push({
                        x,
                        z,
                        hl: 0.3,
                        hb: 0.3,
                        r: 0,
                        y0: y - 0.5,
                        y1: y + 0.8,
                        rund: true,
                    });
            });
        if (f.slag === 'loststein' && !this.gjort(f))
            vegger.push({
                x: f.x,
                z: f.z,
                hl: 0.55,
                hb: 0.55,
                r: 0,
                y0: f.y - 1,
                y1: f.y + 0.76,
                rund: true,
            });
        s.hoyder.sett(navn, {
            flater: m.flater.map((p) => ({ ...flytt(p), y: p.y + f.y })),
            vegger,
        });
    }
    private modell(slag: Smaaslag, geo: T.BufferGeometry) {
        const celle = slag === 'reirstolpe' ? 0.2 : 0.11,
            m = new Mange(this.s.ute, this.lett(geo, celle), 12, this.mat).faste();
        m.m.customDepthMaterial = this.matskygge;
        this.modeller.set(slag, m);
        return m;
    }
    /** Lager modellene på forhånd, én om gangen. */
    *forbered() {
        for (const slag of Object.keys(SMAARAD) as Smaaslag[]) {
            const { geo } = smaamal(slag);
            yield;
            if (geo && !this.modeller.has(slag)) this.modell(slag, geo).m.visible = false;
            yield;
        }
    }
    private fyll() {
        for (const m of this.modeller.values()) m.tom();
        const tid = skiftklokke.value;
        this.nyFyll = Infinity;
        for (const q of this.liste) {
            const { f } = q;
            const geo = smaamal(f.slag).geo;
            if (!geo) continue;
            const m = this.modeller.get(f.slag) ?? this.modell(f.slag, geo);
            const med = m.legg(f.x, f.y, f.z, f.r);
            // Nye ting gror fram.
            if (q.siden < 0) q.siden = skiftklokke.straks ? 0 : tid;
            if (!q.siden || tid - q.siden >= SKIFTTID) continue;
            if (med) m.skift(q.siden);
            this.nyFyll = Math.min(this.nyFyll, q.siden + SKIFTTID + 0.03);
        }
        for (const m of this.modeller.values()) {
            m.ferdig();
            m.m.visible = m.m.count > 0;
        }
    }

    /* ---------- ett steg ---------- */
    steg(dt: number) {
        const s = this.s,
            j = s.jeg;
        if ((this.sjekk -= dt) <= 0) {
            this.sjekk = 0.35;
            this.finn();
        }
        const slo = j.slag >= 0.36 && this.forSlag < 0.36;
        this.forSlag = j.slag;
        for (const q of this.liste) {
            q.tid += dt;
            const f = q.f;
            if (Math.hypot(f.x - j.x, f.z - j.z) > 44) continue;
            switch (f.slag) {
                case 'krukker':
                    if (slo || j.rull > 0) this.slaaKrukker(q, slo);
                    break;
                case 'blomstersti':
                    if (!this.gjort(f)) this.blomstene(q);
                    break;
                case 'myntbue':
                case 'hoppesopp':
                case 'vindhull':
                case 'reirstolpe':
                    this.myntene(q);
            }
            if (this.froFramme(q)) {
                const [x, y, z] = q.topp;
                if (Math.hypot(x - j.x, z - j.z) < 1.5 && Math.abs(y - j.y - 0.9) < 1.8)
                    this.taFro(q, x, y, z);
            }
        }
    }
    /** Frø som ligger framme og kan tas med det samme. */
    private froFramme(q: Ting) {
        const s = q.f.slag;
        return harLysfro(q.f) && s !== 'loststein' && s !== 'blomstersti' && !this.gjort(q.f);
    }
    private taFro(q: Ting, x: number, y: number, z: number) {
        this.merk(q.f);
        this.s.faLysfro(x, y, z);
    }
    private lagre(q: Ting) {
        this.husk.set(q.f.id, { tatt: q.tatt, trinn: q.trinn });
    }
    private slaaKrukker(q: Ting, slo: boolean) {
        const s = this.s,
            j = s.jeg;
        let nye = 0;
        q.plasser.forEach(([x, y, z], k) => {
            if (q.tatt & (1 << k)) return;
            const dx = x - j.x,
                dz = z - j.z,
                d = Math.hypot(dx, dz);
            if (Math.abs(y - j.y) > 1.8 || d > (slo ? 2.5 : 1)) return;
            if (slo && d > 1.1 && (dx * Math.sin(j.r) + dz * Math.cos(j.r)) / d < 0.2) return;
            q.tatt |= 1 << k;
            nye++;
            const c = LEIRE[(q.f.fro + k) % 5];
            s.effekter.sprut(x, y + 0.4, z, 13, [c, c, '#fff1d6', '#7a4a36'], {
                fart: 4.5,
                opp: 4.5,
                s: 0.2,
                liv: 0.9,
            });
            const h = this.rnd();
            if (h < 0.62) s.faPenger(1 + Math.floor(this.rnd() * 2.4), x, y + 0.7, z);
            else if (h < 0.8) s.slippTing(this.rnd() < 0.5 ? 'urt' : 'tre', 1, x, y + 0.5, z);
        });
        if (!nye) return;
        lyd('knus', 0.8);
        s.kamera.stot(0.05 + nye * 0.03);
        q.tid = 0;
        this.lagre(q);
        this.former(q);
        if (q.tatt === (1 << q.plasser.length) - 1) {
            const [x, y, z] = this.punkt(q, [0, 1, 0]);
            s.faPenger(3, x, y, z);
        }
    }
    private blomstene(q: Ting) {
        const s = this.s,
            j = s.jeg,
            p = q.plasser[q.trinn];
        if (!p || Math.hypot(p[0] - j.x, p[2] - j.z) > 1.35 || Math.abs(p[1] - j.y) > 2.4) return;
        s.effekter.sprut(p[0], p[1] + 1, p[2], 18, ['#ffd257', '#ffbf3a', '#fff6d8'], {
            fart: 3,
            opp: 6,
            s: 0.16,
            liv: 1.1,
            g: 6,
        });
        lyd('plukk', 1, q.trinn + 1);
        q.trinn++;
        q.tid = 0;
        this.lagre(q);
        if (q.trinn === q.plasser.length) this.taFro(q, p[0], p[1] + 1, p[2]);
    }
    private myntene(q: Ting) {
        const s = this.s,
            j = s.jeg;
        q.plasser.forEach(([x, y, z], k) => {
            if (q.tatt & (1 << k)) return;
            if (Math.hypot(x - j.x, z - j.z) > 1.15 || Math.abs(y - j.y - 0.9) > 1.35) return;
            q.tatt |= 1 << k;
            this.myntrad = s.naa - this.mynttid < 1.6 ? this.myntrad + 1 : 0;
            this.mynttid = s.naa;
            s.faPenger(1, x, y, z);
            lyd('plukk', 0.5, this.myntrad);
            this.lagre(q);
        });
    }

    /* ---------- det du kan gjøre der du står ---------- */
    bruk(): Bruk {
        const j = this.s.jeg;
        for (const q of this.liste) {
            const f = q.f;
            if (Math.hypot(f.x - j.x, f.z - j.z) > 2 || Math.abs(f.y - j.y) > 1.6 || this.gjort(f))
                continue;
            if (f.slag === 'loststein') return { tekst: 'Løft steinen', gjor: () => this.loft(q) };
            if (f.slag === 'gravhaug') return { tekst: 'Grav', gjor: () => this.grav(q) };
        }
        return null;
    }
    private loft(q: Ting) {
        const f = q.f,
            s = this.s;
        lyd('stein', 0.6);
        s.kamera.stot(0.05);
        s.stov(f.x, f.y, f.z, 8);
        q.tid = 0;
        this.taFro(q, f.x, f.y + 0.6, f.z);
        this.former(q);
    }
    private grav(q: Ting) {
        const { x, y, z } = q.f,
            s = this.s;
        q.trinn++;
        q.tid = 0;
        lyd('snubl', 0.6);
        s.kamera.stot(0.05);
        s.effekter.sprut(x, y + 0.2, z, 14, ['#7d5a3e', '#96704c', '#5f4330'], {
            fart: 3,
            opp: 6,
            s: 0.2,
            liv: 0.8,
        });
        if (q.trinn < 3) return;
        const g = gravd(q.f);
        this.merk(q.f);
        lyd('seier', 0.35);
        s.effekter.sprut(x, y + 0.5, z, 20, ['#ffd36b', '#fff6d8'], {
            fart: 3,
            opp: 7,
            s: 0.14,
            liv: 1,
            glo: true,
        });
        s.faPenger(g.kobber, x, y + 0.8, z);
        if (g.ting) s.slippTing(g.ting[0], g.ting[1], x, y + 0.6, z);
    }

    /* ---------- tegning ---------- */
    tegn(d: Deler, soyler: readonly (readonly [x: number, y: number, z: number, h: number])[]) {
        if (skiftklokke.value >= this.nyFyll) this.fyll();
        const t = felles.tid.value,
            natt = felles.natt.value,
            losse = [
                this.krukke,
                this.mynt,
                this.stein,
                this.jord,
                this.blomst,
                this.pil,
                this.vind,
            ];
        for (const m of losse) m.tom();
        for (const [x, y, z, h] of soyler) this.vindsoyle(x, y, z, h, 1.5, t, natt);
        for (const q of this.liste) {
            const f = q.f,
                gjort = this.gjort(f),
                glimt = klem(1 - q.d / 60, 0, 1);
            // Vinden ser du først når du har noe å fange den med.
            if (f.slag === 'vindhull' && !this.s.kropp.harVinge) continue;
            switch (f.slag) {
                case 'krukker':
                    q.plasser.forEach(([x, y, z], i) => {
                        if (q.tatt & (1 << i)) return;
                        const v =
                            q.tid < 0.4 ? Math.sin(q.tid * 40 + i) * 0.08 * (1 - q.tid / 0.4) : 0;
                        this.krukke.legg(
                            x,
                            y,
                            z,
                            i * 1.7,
                            0.86 + ((f.fro + i) % 4) * 0.11,
                            v,
                            v,
                            F.set(LEIRE[(f.fro + i) % 5])
                        );
                    });
                    break;
                case 'loststein':
                    if (!gjort) {
                        this.stein.legg(f.x, f.y, f.z, f.r, 1);
                        d.gloen(
                            f.x,
                            f.y + 0.95,
                            f.z,
                            0.7 + 0.35 * Math.sin(t * 2.2 + f.fro),
                            GULL,
                            0.55 * glimt
                        );
                    } else {
                        // Steinen veltet over på siden da frøet slapp fri.
                        const u = klem(q.tid * 3, 0, 1);
                        this.stein.legg(
                            f.x + q.sin * 0.95 * u,
                            f.y + Math.sin(u * 3.14) * 0.5,
                            f.z + q.cos * 0.95 * u,
                            f.r,
                            1,
                            u * 1.5
                        );
                    }
                    break;
                case 'gravhaug':
                    this.jord.legg(f.x, f.y - (gjort ? 0.1 : 0), f.z, f.r, [
                        1 + q.trinn * 0.05,
                        gjort ? 0.5 : 1,
                        1 + q.trinn * 0.05,
                    ]);
                    if (!gjort)
                        for (let i = 0; i < 2; i++) {
                            const u = (t * 0.45 + i * 0.5 + f.fro) % 1;
                            d.gloen(
                                f.x + Math.sin(i * 3 + f.fro) * 0.5,
                                f.y + 0.25 + u * 0.9,
                                f.z + Math.cos(i * 4) * 0.4,
                                0.55 * Math.sin(u * 3.14),
                                GULL,
                                0.9 * glimt + 0.2
                            );
                        }
                    break;
                case 'blomstersti':
                    if (gjort) break;
                    q.plasser.forEach(([x, y, z], i) => {
                        if (i < q.trinn || i > q.trinn + 1) return;
                        // Den neste blomsten spretter opp idet du tar den du står ved.
                        const u = i === q.trinn ? jevn(q.tid, 0.15, 0.6) : 0,
                            st = i === q.trinn ? (q.trinn ? u + Math.sin(u * 3.14) * 0.35 : 1) : 0;
                        if (st < 0.02) return;
                        this.blomst.legg(x, y, z, t * 0.3 + i, 1.15 * st, Math.sin(t * 1.7) * 0.06);
                        d.gloen(
                            x,
                            y + 1.15,
                            z,
                            2.3 + 0.3 * Math.sin(t * 3),
                            GULL,
                            0.4 + 0.2 * natt
                        );
                    });
                    break;
                case 'peker':
                    this.pil.legg(f.x, f.y + 1.45 + Math.sin(t * 2) * 0.015, f.z, q.mot, 1);
                    break;
                case 'vindhull':
                    this.vindsoyle(f.x, f.y, f.z, 20, 1, t, natt);
                    break;
            }
            if (f.slag !== 'krukker' && f.slag !== 'blomstersti' && q.plasser.length)
                q.plasser.forEach(([x, y, z], i) => {
                    if (q.tatt & (1 << i)) return;
                    this.mynt.legg(
                        x,
                        y + Math.sin(t * 2.4 + i * 0.6) * 0.07,
                        z,
                        t * 2.6 + i * 0.5,
                        1
                    );
                    if (q.d < 70 && (t * 1.3 + i * 0.37) % 3 < 0.35)
                        d.gloen(
                            x + 0.12,
                            y + 0.14,
                            z,
                            0.9 * Math.sin((((t * 1.3 + i * 0.37) % 3) / 0.35) * 3.14),
                            GULL,
                            1.2
                        );
                });
            if (this.froFramme(q)) d.fro(...q.topp, t, f.fro);
        }
        for (const m of losse) {
            m.ferdig();
            m.m.visible = m.m.count > 0;
        }
    }
    /** Lyse striper som virvler oppover der vinden løfter. */
    private vindsoyle(
        x0: number,
        y0: number,
        z0: number,
        h: number,
        bred: number,
        t: number,
        natt: number
    ) {
        const n = Math.round(h * 0.65);
        for (let i = 0; i < n; i++) {
            const u = ((t * 6.8) / h + i / n) % 1,
                a = i * 2.4 + u * h * 0.25,
                r = (0.9 + (i % 4) * 0.5) * bred;
            this.vind.legg(
                x0,
                y0 + 0.6 + u * h,
                z0,
                a,
                [r, 0.8 + 0.6 * Math.sin(u * 3.14), r],
                0,
                0,
                F.copy(BLAA).multiplyScalar(Math.sin(u * 3.14) * (0.8 - 0.45 * natt))
            );
        }
    }
    dispose() {
        for (const m of [
            this.krukke,
            this.mynt,
            this.stein,
            this.jord,
            this.blomst,
            this.pil,
            this.vind,
            ...this.modeller.values(),
        ]) {
            m.m.geometry.dispose();
            (m.m.material as T.Material).dispose();
            m.m.dispose();
        }
        slettSmaamaler();
    }
}
