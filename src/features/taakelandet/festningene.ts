// Festningene på skjermen: murene, portene og hallen, beskjedene når en ring er tatt, livet til sjefen, og den
// store kista. Hvem som bor der og når de kommer tilbake, står i regler/festninger.ts og regler/reir.ts.

import * as T from 'three';
import { lyd } from './lyd';
import {
    FESTNINGER,
    PORT,
    RINGER,
    RINGNAVN,
    dagnummer,
    iFestning,
    ryddet,
    tattIDag,
    type Festning,
} from './regler/festninger';
import type { Vegg } from './regler/flater';
import { bakke } from './regler/kart';
import { SJEFER, STOKKLANG, nedslag, roter, ruller, sjefen, type Kryp } from './regler/kryp';
import { gjor } from './regler/spiller';
import { klem } from './regler/tall';
import { Mange, stoff } from './scene/bygg';
import { festport, hallsoyle, rotter, rullestokk, trone, vakttaarn } from './scene/festmodeller';
import { lysstoff, soylen } from './scene/funn';
import { kistekasse, kistelokk } from './scene/funnmodeller';
import { Ildsted } from './scene/ild';
import { baalmodell } from './scene/leirmodeller';
import { palisade, trolltelt } from './scene/modeller2';
import { Myk } from './scene/myk';
import type { Spill } from './spill';

/** Så langt unna ser du festningen. */
const SYN = 420,
    /** Palisadene er de samme som i leirene, bare større. */
    MURSTOR = 1.7;
type Plass = { x: number; y: number; z: number; r: number; s: number };
type Bygd = {
    f: Festning;
    mur: Plass[];
    porter: Plass[];
    taarn: Plass[];
    telt: Plass[];
    soyler: Plass[];
    baal: Plass[];
    trone: Plass;
    kiste: Plass;
    vegger: Vegg[];
};
const HALL = RINGER[2].port + Math.PI;
const byggFestning = (f: Festning): Bygd => {
    const vegger: Vegg[] = [],
        sett = (v: number, d: number, s = 1, snu = 0): Plass => {
            const p = iFestning(f, v, d);
            return { x: p.x, z: p.z, y: bakke(p.x, p.z), r: p.r + snu, s };
        },
        vegg = (p: Plass, hl: number, hb: number, h: number) =>
            void vegger.push({ x: p.x, z: p.z, r: p.r, hl, hb, y0: p.y - 3, y1: p.y + h }),
        mur: Plass[] = [],
        porter: Plass[] = [],
        taarn: Plass[] = [];
    for (const [i, q] of RINGER.entries()) {
        const apen = PORT / q.r,
            rest = 2 * Math.PI - 2 * apen,
            n = Math.round((rest * q.r) / (4 * MURSTOR - 0.45));
        for (let k = 0; k < n; k++) {
            const p = sett(q.port + apen + ((k + 0.5) / n) * rest, q.r, MURSTOR);
            mur.push(p);
            vegg(p, (rest * q.r) / n / 2 + 0.05, 0.4, 5.2);
        }
        // Porten vender ut mot den som kommer.
        const p = sett(q.port, q.r, i === 2 ? 0.95 : 1);
        porter.push(p);
        for (const s of [-1, 1]) {
            const e = sett(q.port + (s * 3.75) / q.r, q.r);
            vegg(e, 0.95, 0.55, 6);
        }
        if (i < 2)
            for (const s of [-1, 1]) {
                const t = sett(q.port + (s * 7.4) / q.r, q.r - 3.1);
                taarn.push(t);
                vegg(t, 1.5, 1.5, 6);
            }
    }
    const telt = [
            [1.12, 33.2],
            [1.95, 33],
            [-0.5, 33],
            [-1.4, 32.6],
            [-2.3, 33],
            [2.45 + Math.PI, 32.8],
            [3.25, 22],
            [1.9, 21.8],
            [0.9, 21.6],
            [0, 22],
            [5.6, 21.8],
        ].map(([v, d]) => sett(v, d, 1.05, Math.PI)),
        soyler = [0.62, 1.25, 1.9, 2.55].flatMap((v) =>
            [-1, 1].map((s) => sett(RINGER[2].port + s * v, 11.6, 1, Math.PI))
        ),
        baal = [
            sett(0.75, 28.6, 0.9),
            sett(-0.9, 28.6, 0.9),
            sett(1.5, 28.6, 0.9),
            sett(2.9, 17.2, 0.9),
            sett(4.75, 21.8, 1),
            sett(HALL, 0.01, 1.5),
        ],
        tr = sett(HALL, 10.4, 1, Math.PI),
        kiste = sett(HALL + 0.42, 10.6, 1.5, Math.PI);
    for (const t of telt) vegg(t, 1.5, 1.5, 3);
    for (const s of soyler) vegg(s, 0.6, 0.6, 5);
    vegg(tr, 1.9, 1.5, 3);
    vegg(kiste, 0.9, 0.7, 1.2);
    return { f, mur, porter, taarn, telt, soyler, baal, trone: tr, kiste, vegger };
};
/** Røtter som står oppe, og stokker som ruller. De er bare til pynt: slaget har alt truffet. */
type Pynt = { x: number; z: number; r: number; t: number; stokk: boolean };

export class Festningene {
    private s: Spill;
    private her: Bygd | null = null;
    private vegg = stoff({}, 'vegg');
    private deler: Record<
        'mur' | 'porter' | 'hallport' | 'taarn' | 'telt' | 'soyler' | 'baal' | 'trone',
        Mange
    > | null = null;
    private kasse: Mange;
    private lokk: Mange;
    private lys: Mange;
    private rotter: Mange;
    private stokker: Mange;
    private royk: Myk;
    private pynt: Pynt[] = [];
    private vent = 0;
    private apnes = -1;
    private bar = false;
    /** Ringene vi har sett noen i, og de vi har sagt er tatt. */
    private sett = new Set<number>();
    private tomme = new Set<number>();
    private levdeSist = -99;
    readonly baal: Ildsted[] = [];
    constructor(s: Spill) {
        this.s = s;
        const m = stoff();
        this.kasse = new Mange(s.ute, kistekasse(), 1, m).hvert();
        this.lokk = new Mange(s.ute, kistelokk(), 1, m).hvert();
        this.rotter = new Mange(s.ute, rotter(), 20, m).hvert();
        this.stokker = new Mange(s.ute, rullestokk(), 4, m).hvert();
        this.lys = new Mange(
            s.ute,
            new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
            1,
            lysstoff(soylen()),
            false
        );
        this.lys.m.renderOrder = 3;
        this.royk = new Myk(s.ute, 40, { kant: 0 });
        const ellers = s.natur.utenGress;
        s.natur.utenGress = (x, z) => {
            const f = this.her?.f;
            if (f) {
                const d = Math.hypot(f.x - x, f.z - z);
                // I gården er alt tråkket ned. Utenfor står det tuster igjen.
                if (d < 26 || (d < 42 && Math.abs((x * 7.3 + z * 3.1) % 1) < 0.72)) return true;
            }
            return ellers?.(x, z) ?? false;
        };
    }
    private lagDeler() {
        const { s, vegg } = this,
            ny = (g: T.BufferGeometry, n: number) => new Mange(s.ute, g, n, vegg).hvert();
        return (this.deler ??= {
            mur: ny(palisade(), 80),
            porter: ny(festport(), 2),
            hallport: ny(festport(false), 1),
            taarn: ny(vakttaarn(), 4),
            telt: ny(trolltelt(), 11),
            soyler: ny(hallsoyle(), 8),
            baal: ny(baalmodell(), 6),
            trone: ny(trone(), 1),
        });
    }
    /** Sjefen kom med et stort slag. Røttene spretter opp, eller stokken ruller. */
    smell(k: Kryp) {
        const { s } = this,
            nye: Pynt[] = ruller(k)
                ? [{ x: k.x, z: k.z, r: k.r, t: 0, stokk: true }]
                : nedslag(k).map((q, i) => ({ x: q.x, z: q.z, r: k.r + i, t: 0, stokk: false }));
        this.pynt.push(...nye);
        s.kamera.stot(0.3 * klem(1.4 - Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z) / 30, 0, 1));
        lyd(ruller(k) ? 'hardt' : 'knak', 0.9);
        lyd('dunk', 0.9);
        for (const q of roter(k) ? nye : [])
            s.effekter.sprut(
                q.x,
                bakke(q.x, q.z) + 0.2,
                q.z,
                12,
                ['#6b5138', '#8a6a48', '#4a3626'],
                {
                    fart: 4,
                    opp: 7,
                    s: 0.24,
                }
            );
    }
    private finn() {
        const { s } = this,
            j = s.jeg,
            f =
                FESTNINGER.find(
                    (q) => Math.hypot(q.x - j.x, q.z - j.z) < SYN + (this.her ? 40 : 0)
                ) ?? null;
        if (f === (this.her?.f ?? null)) return;
        s.hoyder.sett('leir:festning', null);
        this.her = f && byggFestning(f);
        this.baal.length = 0;
        this.sett.clear();
        this.tomme.clear();
        this.apnes = -1;
        if (!this.her || !f) return;
        this.lagDeler();
        for (const q of ryddet(f)) s.natur.rydd(q.x, q.z, q.d);
        s.natur.glemGress(f.x, f.z, RINGER[0].r + 7);
        s.hoyder.sett('leir:festning', { vegger: this.her.vegger });
        for (const b of this.her.baal)
            this.baal.push(new Ildsted(b.x, b.y + 0.55 * b.s + 0.1, b.z, b.s, 0.5));
    }
    steg(dt: number) {
        const { s } = this;
        for (const p of this.pynt) p.t += dt;
        this.pynt = this.pynt.filter((p) => p.t < (p.stokk ? 0.75 : 1.5));
        if (s.hule) return;
        if ((this.vent -= dt) < 0) {
            this.vent = 0.3;
            this.finn();
            if (this.her) this.folg(this.her);
        }
        if (this.her && this.apnes >= 0) {
            const for_ = this.apnes;
            this.apnes += dt;
            if (for_ <= 0.75 && this.apnes > 0.75) this.spreng(this.her);
        }
    }
    private folg({ f }: Bygd) {
        const { s } = this,
            { sp } = s,
            d = Math.hypot(f.x - s.jeg.x, f.z - s.jeg.z);
        if (d < 85 && s.nede <= 0 && !sp.gjort[`sett:festning:${f.id}`]) {
            gjor(sp, `sett:festning:${f.id}`);
            s.tavle.nyttSted(f.navn, `Festning, nivå ${f.niva}. Ta med noen venner!`);
        }
        const sjef = s.fiender.liste.find((k) => k.verv === f.sjef);
        if (sjef && sjef.t !== 'dod') this.levdeSist = s.naa;
        // Den som falt i kampen, får også sin del når vennene slår sjefen.
        else if (sjef && s.naa - this.levdeSist < 5 && d < 90) this.vant(f);
        const kamp = !!sjef && sjef.t !== 'dod' && s.nede <= 0 && d < RINGER[2].r + 4;
        if (kamp)
            s.tavle.sett({
                sjef: {
                    navn: `${sjefen(sjef)!.navn}, nivå ${f.niva + 5}`,
                    liv: Math.ceil(sjef.liv),
                    maks: sjef.maks,
                },
            });
        else if (this.bar) s.tavle.sett({ sjef: null });
        this.bar = kamp;
        if (d > 60 || s.nede > 0) return;
        const igjen = [0, 0, 0];
        for (const k of s.fiender.liste) {
            if (k.t === 'dod') continue;
            const a = Math.hypot(k.hx - f.x, k.hz - f.z);
            if (a < RINGER[0].r + 22) igjen[a > RINGER[1].r ? 0 : a > RINGER[2].r ? 1 : 2]++;
        }
        for (const n of [0, 1]) {
            if (igjen[n]) {
                this.sett.add(n);
                if (igjen[n] > 3) this.tomme.delete(n);
            } else if (this.sett.has(n) && !this.tomme.has(n)) {
                this.tomme.add(n);
                lyd('fro');
                s.tavle.si(
                    n
                        ? `${RINGNAVN[1]} er tatt! Nå er det bare ${SJEFER[f.sjef].navn} igjen.`
                        : `${RINGNAVN[0]} er tatt! Finn veien inn i gården.`,
                    'god'
                );
            }
        }
    }
    private vant(f: Festning) {
        const { s } = this,
            { sp } = s;
        if (tattIDag(sp.gjort, f)) return;
        gjor(sp, `festning:${f.id}`);
        gjor(sp, 'festning');
        sp.gjort[`festdag:${f.id}`] = dagnummer();
        sp.gjort[`festkiste:${f.id}`] = 1;
        s.gaKamp(20);
        s.tavle.sett({ sjef: null });
        s.tavle.nyttSted(`${SJEFER[f.sjef].navn} er slått`, `${f.navn} er tom til i morgen`);
        lyd('seier');
        s.lagre?.();
        s.nett?.lagre();
    }
    private laast(f: Festning) {
        return !this.s.sp.gjort[`festkiste:${f.id}`];
    }
    bruk() {
        const { s, her } = this,
            j = s.jeg;
        if (!her || this.apnes >= 0) return null;
        const { f, kiste: k } = her;
        if (Math.hypot(k.x - j.x, k.z - j.z) > 3.8 || Math.abs(k.y - j.y) > 3) return null;
        if (!this.laast(f))
            return {
                tekst: 'Åpne den store kista',
                gjor: () => {
                    this.apnes = 0;
                    j.vilR = Math.atan2(k.x - j.x, k.z - j.z);
                    lyd('kiste');
                },
            };
        const tatt = tattIDag(s.sp.gjort, f);
        return {
            tekst: tatt ? 'Kista er tom' : 'Kista er låst',
            gjor: () => {
                lyd('nei');
                s.tavle.si(
                    tatt
                        ? 'Du har tatt festningen i dag. I morgen er den full igjen.'
                        : `${SJEFER[f.sjef].navn} har nøkkelen.`
                );
            },
        };
    }
    private spreng({ f, kiste: k }: Bygd) {
        const { s } = this,
            y = k.y + 1.2,
            [fra, til] = f.penger;
        delete s.sp.gjort[`festkiste:${f.id}`];
        for (let i = 0; i < 4; i++)
            s.effekter.sprut(k.x, y + i * 0.5, k.z, 22, ['#ffcf4a', '#fff2b0', '#8fe0ff'], {
                fart: 6,
                opp: 10,
                s: 0.2,
                liv: 1.6,
                g: 9,
                glo: true,
            });
        s.kamera.stot(0.25);
        lyd('skatt');
        s.faPenger(Math.round(fra + Math.random() * (til - fra)), k.x, y + 0.6, k.z);
        for (const [ting, n] of f.ting) s.slippTing(ting, n, k.x, y, k.z);
        s.skatter.fra(`festning:${f.id}`, k.x, y, k.z);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    tegn() {
        const { s, her, deler } = this,
            alle = [
                ...Object.values(deler ?? {}),
                this.kasse,
                this.lokk,
                this.lys,
                this.rotter,
                this.stokker,
            ];
        for (const m of alle) m.tom();
        this.royk.tom();
        if (her && deler) {
            const c = s.kamera.c.position,
                d = Math.hypot(her.f.x - c.x, her.f.z - c.z),
                // Murene synker litt i bakken, så det aldri er en glipe under dem.
                legg = (m: Mange, l: Plass[], ned: number) => {
                    for (const p of l) m.legg(p.x, p.y - ned, p.z, p.r, p.s);
                };
            legg(deler.mur, her.mur, 0.7);
            legg(deler.porter, her.porter.slice(0, 2), 0.1);
            legg(deler.hallport, her.porter.slice(2), 0.1);
            legg(deler.taarn, her.taarn, 0.1);
            legg(deler.telt, d < 200 ? her.telt : [], 0.1);
            legg(deler.soyler, her.soyler, 0.1);
            legg(deler.baal, d < 200 ? her.baal : [], 0);
            legg(deler.trone, [her.trone], 0.1);
            // Røyken fra hallen ses over hele skogen.
            for (let k = 0; k < 40; k++) {
                const g = (s.naa * 0.04 + k / 40) % 1;
                this.royk.legg(
                    her.f.x + g * g * 14 + Math.sin(k * 2.1 + g * 5) * g * 2,
                    her.baal[5].y + 2 + g * 48,
                    her.f.z + Math.cos(k * 1.7 + g * 4) * g * 2,
                    1.2 + g * 8,
                    d > 60 ? '#5f586a' : '#a79ca8',
                    0.6 * Math.min(1, g * 8) * (1 - g),
                    { r: k + g * 2 }
                );
            }
            if (d < 120) this.tegnKista(her, c);
        }
        for (const p of this.pynt) {
            if (p.stokk) {
                const l = klem(p.t / 0.6, 0, 1) * STOKKLANG,
                    x = p.x + Math.sin(p.r) * l,
                    z = p.z + Math.cos(p.r) * l;
                this.stokker.legg(
                    x,
                    bakke(x, z) + 0.8,
                    z,
                    p.r,
                    p.t > 0.6 ? 1 - (p.t - 0.6) * 6 : 1,
                    l / 0.8
                );
            } else {
                const opp = klem(p.t / 0.1, 0, 1) * (1 - klem((p.t - 0.9) / 0.6, 0, 1));
                this.rotter.legg(p.x, bakke(p.x, p.z) - (1 - opp) * 2.8, p.z, p.r, 1.05);
            }
        }
        for (const m of alle) m.ferdig();
        this.royk.ferdig();
    }
    private tegnKista({ f, kiste: k }: Bygd, c: T.Vector3) {
        const klar = !this.laast(f),
            a = this.apnes,
            aapen =
                a >= 0 ? klem((a - 0.68) * 5, 0, 1) : !klar && tattIDag(this.s.sp.gjort, f) ? 1 : 0,
            rist = a >= 0 && a < 0.75 ? Math.sin(a * 60) * 0.05 : 0,
            r = k.r + rist;
        this.kasse.legg(k.x, k.y, k.z, r, k.s);
        this.lokk.legg(
            k.x - Math.sin(r) * 0.41 * k.s,
            k.y + 0.66 * k.s,
            k.z - Math.cos(r) * 0.41 * k.s,
            r,
            k.s,
            -1.95 * (1 - (1 - aapen) ** 3)
        );
        if (klar)
            this.lys.legg(k.x, k.y + 0.3, k.z, Math.atan2(c.x - k.x, c.z - k.z), [3.4, 16, 1]);
        if (a > 2.4) this.apnes = -1;
    }
    dispose() {
        this.royk.dispose();
    }
}
