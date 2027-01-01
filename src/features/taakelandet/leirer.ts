// Leirene ute i landet. Bare de store har ei kiste, og nøkkelen har høvdingen. De små er bare monstre.

import * as T from 'three';
import { lyd } from './lyd';
import { FESTNINGER } from './regler/festninger';
import { bakke, type Land } from './regler/kart';
import { REIR, reirI, reirvend, type Reir } from './regler/reir';
import {
    PALISADE,
    LEIRTID,
    aapninger,
    palisaden,
    storleirI,
    type Storleir,
} from './regler/storleirer';
import { erLeder, nivaAv } from './regler/kryp';
import { slekten } from './regler/slekter';
import { gjor } from './regler/spiller';
import type { Vegg } from './regler/flater';
import { klem, lagTilfeldig } from './regler/tall';
import type { Tingen } from './regler/ting';
import { Mange, stoff } from './scene/bygg';
import { lysstoff, soylen } from './scene/funn';
import { kistekasse, kistelokk } from './scene/funnmodeller';
import { Ildsted } from './scene/ild';
import {
    HINDER,
    LEIRDYR,
    baalmodell,
    leirdyr,
    leirmodell,
    type Leirdyr,
} from './scene/leirmodeller';
import { palisade, totem, trolltelt } from './scene/modeller2';
import { Myk } from './scene/myk';
import type { Spill } from './spill';

/** Det som ligger i kista: kobber fra og til, og ting med antall. */
const SKATT: Record<Land, { penger: [number, number]; ting: [Tingen, number][] }> = {
    // prettier-ignore
    dal: { penger: [25, 32], ting: [['ild', 2], ['suppe', 1], ['tau', 1], ['aate', 2], ['royk', 1], ['olje', 1]] },
    // prettier-ignore
    skog: { penger: [27, 36], ting: [['ild', 2], ['royk', 2], ['suppe', 1], ['tau', 2], ['silke', 3]] },
    // prettier-ignore
    kyst: { penger: [28, 40], ting: [['fiskesuppe', 2], ['olje', 2], ['is', 1], ['aate', 2], ['barre', 2]] },
    // prettier-ignore
    fjell: { penger: [30, 46], ting: [['is', 2], ['suppe', 2], ['ild', 2], ['jern', 3], ['jernbarre', 1]] },
    // prettier-ignore
    ild: { penger: [36, 54], ting: [['olje', 3], ['is', 2], ['suppe', 2], ['varmestein', 2], ['jernbarre', 2]] },
    // prettier-ignore
    taake: { penger: [36, 54], ting: [['royk', 3], ['suppe', 2], ['ild', 3], ['stjernemalm', 1], ['gullskaal', 1]] },
};
/** Metallet i kista til en høvding. */
const METALL: Record<Land, [Tingen, number]> = {
    dal: ['barre', 3],
    skog: ['barre', 4],
    kyst: ['barre', 5],
    fjell: ['jernbarre', 3],
    ild: ['jernbarre', 4],
    taake: ['stjernemalm', 2],
};
type Leir = {
    r: Reir;
    /** En stor leir, der høvdingen har nøkkelen. */
    stor: Storleir | null;
    dyr: Leirdyr;
    y: number;
    vend: number;
    kx: number;
    kz: number;
    /** Har noen sett vaktene her siden sist kista var stengt? */
    voktet: boolean;
    klar: boolean;
    tatt: number;
    apnes: number;
    alene: number;
};
const TRE = new T.Color('#8a4f3a'),
    KLAR = new T.Color('#a8683a');

/** I en stor leir står kista bak høvdingen. */
const STORKISTE: [number, number] = [Math.sin(2.4) * 6, Math.cos(2.4) * 6];
const rundt = (l: Storleir, v: number, d: number) => ({
    x: l.x + Math.sin(l.vend + v) * d,
    z: l.z + Math.cos(l.vend + v) * d,
    r: l.vend + v + Math.PI,
});
const teltene = (l: Storleir) => [0.55, 1.1, 2.36, 3.75, 5.2].map((v) => rundt(l, v, 10.9));
const totemet = (l: Storleir) => rundt(l, 3.05, 6.6);
/** Et lite bål ved hver åpning der det står en vakt. */
const vaktbaal = (l: Storleir) =>
    aapninger(l)
        .slice(0, l.vakter)
        .map((v) => {
            const { x, z } = rundt(l, v - l.vend + 0.17, PALISADE + 4.5);
            return { x, z, y: bakke(x, z) };
        });
const storvegger = (l: Storleir): Vegg[] => {
    const t = totemet(l);
    return [
        ...palisaden(l).map((q) => ({ x: q.x, z: q.z, hl: 2, hb: 0.35, r: q.r, h: 3 })),
        ...teltene(l).map((q) => ({ x: q.x, z: q.z, hl: 1.5, hb: 1.5, r: q.r, h: 3 })),
        { x: t.x, z: t.z, hl: 0.5, hb: 0.5, r: 0, h: 6 },
    ].map(({ h, ...q }) => {
        const y = bakke(q.x, q.z);
        return { ...q, y0: y - 2, y1: y + h };
    });
};
export class Leirer {
    private s: Spill;
    private naere = new Map<string, Leir>();
    /** Kister du har tømt, og når. De fylles igjen etter en stund. */
    private tomt = new Map<string, number>();
    private modell: Partial<Record<Leirdyr, Mange>> = {};
    private baalene: Mange;
    private kasse: Mange;
    private lokk: Mange;
    private lys: Mange;
    private mur: Mange;
    private telt: Mange;
    private totem: Mange;
    private sjef = false;
    private royk: Myk;
    /** Løses opp når den står mellom kameraet og eleven. */
    private vegg = stoff({}, 'vegg');
    private vent = 0;
    private glitter = 0;
    readonly baal: Ildsted[] = [];
    constructor(s: Spill) {
        this.s = s;
        const m = stoff();
        this.baalene = new Mange(s.ute, baalmodell(), 28, m).hvert();
        this.kasse = new Mange(s.ute, kistekasse(), 12, m).hvert();
        this.lokk = new Mange(s.ute, kistelokk(), 12, m).hvert();
        this.mur = new Mange(s.ute, palisade(), 48, this.vegg).hvert();
        this.telt = new Mange(s.ute, trolltelt(), 16, this.vegg).hvert();
        this.totem = new Mange(s.ute, totem(), 4, this.vegg).hvert();
        this.lys = new Mange(
            s.ute,
            new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
            6,
            lysstoff(soylen()),
            false
        );
        this.lys.m.renderOrder = 3;
        // Der de holder til, er gresset tråkket ned.
        const ellers = s.natur.utenGress;
        s.natur.utenGress = (x, z) => {
            for (const l of this.naere.values()) {
                const d = Math.hypot(l.r.x - x, l.r.z - z);
                const g = l.stor ? PALISADE - 2 : 3.1;
                if (d < g + 2.3 && d < g + ((x * 7.3 + z * 3.1) % 1) * 2.3) return true;
            }
            return ellers?.(x, z) ?? false;
        };
        this.royk = new Myk(s.ute, 170, { kant: 0 });
    }
    /** Finner leirene rundt eleven og fjerner dem som er langt unna. */
    private finn() {
        const { s, naere } = this,
            j = s.jeg,
            i0 = Math.floor(j.x / REIR),
            j0 = Math.floor(j.z / REIR);
        let nytt = false;
        for (const [id, l] of naere)
            if (Math.hypot(l.r.x - j.x, l.r.z - j.z) > 270) {
                naere.delete(id);
                s.hoyder.sett(`leir:${id}`, null);
                nytt = true;
            }
        for (let a = -2; a <= 2; a++)
            for (let b = -2; b <= 2; b++) {
                const i = i0 + a,
                    k = j0 + b,
                    id = `${i},${k}`;
                if (naere.has(id)) continue;
                const r = reirI(i, k, s.trykkVed(i * REIR, k * REIR));
                // Bygger noen der, har monstrene flyttet.
                if (
                    !r ||
                    r.gard ||
                    s.samfunn.alleTeiger.some((t) => Math.hypot(t.x - r.x, t.z - r.z) < 32)
                )
                    continue;
                const stor = r.stor ? storleirI(i, k) : null,
                    dyr = leirdyr(r.dyr),
                    vend = reirvend(i, k),
                    [kx, kz] = stor ? this.ut(r, vend, ...STORKISTE) : [r.x, r.z];
                naere.set(id, {
                    r,
                    stor,
                    dyr,
                    y: bakke(r.x, r.z),
                    vend,
                    kx,
                    kz,
                    voktet: false,
                    klar: false,
                    tatt: this.tomt.get(id) ?? -1e9,
                    apnes: -1,
                    alene: 0,
                });
                nytt = true;
                s.natur.rydd(r.x, r.z, stor ? PALISADE + 6 : 6.5);
                s.natur.glemGress(r.x, r.z, stor ? PALISADE + 6 : 7);
                const vegger: Vegg[] = (stor ? HINDER.tusse.slice(0, 1) : HINDER[dyr]).map(
                    ([x, z, hr, h]) => {
                        const [wx, wz] = this.ut(r, vend, x, z),
                            y = bakke(wx, wz);
                        return {
                            x: wx,
                            z: wz,
                            hl: hr,
                            hb: hr,
                            r: 0,
                            y0: y - 1,
                            y1: y + h,
                            rund: true,
                        };
                    }
                );
                if (stor)
                    vegger.push(...storvegger(stor), {
                        x: kx,
                        z: kz,
                        hl: 0.6,
                        hb: 0.6,
                        r: 0,
                        y0: -99,
                        y1: bakke(kx, kz) + 0.9,
                        rund: true,
                    });
                s.hoyder.sett(`leir:${id}`, { vegger });
            }
        if (nytt) {
            this.baal.length = 0;
            for (const l of naere.values()) {
                if (l.stor)
                    for (const q of vaktbaal(l.stor))
                        this.baal.push(new Ildsted(q.x, q.y + 0.4, q.z, 0.7, 0.4));
                if (l.stor || l.dyr === 'tusse' || l.dyr === 'troll')
                    this.baal.push(
                        new Ildsted(l.r.x, l.y + 0.7, l.r.z, l.dyr === 'troll' ? 1.5 : 1.15, 0.5)
                    );
            }
        }
    }
    private ut(r: Reir, vend: number, x: number, z: number): [number, number] {
        const c = Math.cos(vend),
            n = Math.sin(vend);
        return [r.x + x * c + z * n, r.z - x * n + z * c];
    }
    /** De som må slås før kista åpner seg. I en stor leir er det høvdingen, for han har nøkkelen. */
    private vaktene(l: Leir) {
        if (l.stor)
            return this.s.fiender.liste.filter(
                (k) =>
                    k.t !== 'dod' &&
                    k.dyr === l.stor!.folk &&
                    erLeder(k) &&
                    Math.hypot(k.hx - l.r.x, k.hz - l.r.z) < 65
            );
        return this.s.fiender.liste.filter(
            (k) => k.t !== 'dod' && Math.hypot(k.hx - l.r.x, k.hz - l.r.z) < 14
        );
    }
    /** Er det ingen å slåss med her? Enten er de slått, eller så er du så nær at du ville sett dem. */
    private folketomt(l: Leir, x: number, z: number) {
        return (
            this.s.fiender.vakt.tom(l.r.id, this.s.naa) ||
            (Math.hypot(l.r.x - x, l.r.z - z) < 60 && !this.vaktene(l).length)
        );
    }
    /** Nærmeste leir der det bor noen. Pila viser hit når du skal jage monstre. */
    naermest(x: number, z: number, dyr?: string) {
        let best: Leir | null = null,
            d = 1e9;
        for (const l of this.naere.values()) {
            const a = Math.hypot(l.r.x - x, l.r.z - z);
            // De store leirene må du finne selv. Pila skal ikke lede noen rett inn i en overmakt.
            if (l.stor || (dyr && l.r.dyr !== dyr)) continue;
            if (a < d && !this.ferdig(l) && !this.folketomt(l, x, z)) {
                d = a;
                best = l;
            }
        }
        if (best) return { x: best.kx, z: best.kz, y: bakke(best.kx, best.kz) + 2 };
        // Ingen her. Let videre utover.
        const i0 = Math.floor(x / REIR),
            j0 = Math.floor(z / REIR);
        for (let n = 3; n < 12; n++)
            for (let a = -n; a <= n; a++)
                for (const [i, k] of [
                    [i0 + a, j0 - n],
                    [i0 + a, j0 + n],
                    [i0 - n, j0 + a],
                    [i0 + n, j0 + a],
                ]) {
                    const r = reirI(i, k, this.s.trykkVed(i * REIR, k * REIR));
                    if (
                        r &&
                        !r.gard &&
                        !r.stor &&
                        (!dyr || r.dyr === dyr) &&
                        this.s.naa - (this.tomt.get(`${i},${k}`) ?? -1e9) > 200 &&
                        !this.s.fiender.vakt.tom(r.id, this.s.naa)
                    )
                        return { x: r.x, z: r.z, y: bakke(r.x, r.z) + 2 };
                }
        return null;
    }
    private ferdig(l: Leir) {
        return this.s.naa - l.tatt < (l.stor ? LEIRTID : 200);
    }
    bruk() {
        const j = this.s.jeg;
        for (const l of this.naere.values()) {
            if (
                !l.stor ||
                this.ferdig(l) ||
                l.apnes >= 0 ||
                Math.hypot(l.kx - j.x, l.kz - j.z) > 3.6
            )
                continue;
            // Du når den også fra taket på hiet.
            if (Math.abs(bakke(l.kx, l.kz) - j.y) > 4.5) continue;
            return l.klar
                ? { tekst: 'Åpne kista', gjor: () => this.apne(l) }
                : {
                      tekst: 'Kista er låst',
                      gjor: () => {
                          lyd('nei');
                          this.s.tavle.si('Høvdingen har nøkkelen. Slå ham først.');
                      },
                  };
        }
        return null;
    }
    private apne(l: Leir) {
        l.apnes = 0;
        this.s.jeg.vilR = Math.atan2(l.kx - this.s.jeg.x, l.kz - this.s.jeg.z);
        lyd('kiste');
    }
    private spreng(l: Leir) {
        const s = this.s,
            y = bakke(l.kx, l.kz) + 0.8,
            r = lagTilfeldig(Math.floor(l.r.x * 3 + l.r.z * 7 + s.naa)),
            { penger, ting } = SKATT[l.r.land],
            n = Math.round((penger[0] + r() * (penger[1] - penger[0]) + l.r.n) * 3);
        for (let i = 0; i < 2; i++)
            s.effekter.sprut(l.kx, y + i * 0.4, l.kz, 18, ['#ffcf4a', '#fff2b0', '#8fe0ff'], {
                fart: 5,
                opp: 8,
                s: 0.17,
                liv: 1.3,
                g: 9,
                glo: true,
            });
        s.kamera.stot(0.14);
        lyd('skatt', 0.9);
        s.faPenger(n, l.kx, y + 0.6, l.kz);
        // To ulike ting hver gang.
        const a = Math.floor(r() * ting.length),
            to = (a + 1 + Math.floor(r() * (ting.length - 1))) % ting.length;
        for (const i of [a, to]) s.slippTing(ting[i][0], ting[i][1], l.kx, y, l.kz);
        const [metall, antall] = METALL[l.r.land];
        s.slippTing(metall, antall, l.kx, y, l.kz);
        gjor(s.sp, 'storleir');
        this.kartet(l.r.land);
        gjor(s.sp, 'leir');
        s.gaKamp(6);
        s.tavle.endret();
        s.lagre?.();
    }
    steg(dt: number) {
        const s = this.s;
        if (s.hule) return;
        const j = s.jeg;
        if ((this.vent -= dt) < 0) {
            this.vent = 0.3;
            this.finn();
            this.visSjef();
            for (const l of this.naere.values()) {
                const d = Math.hypot(l.r.x - j.x, l.r.z - j.z);
                if (l.stor && d < 48) this.oppdag(l.stor);
                if (d > 60 || l.apnes >= 0) continue;
                const n = this.vaktene(l).length;
                if (n) {
                    // Nye vakter: kista er stengt og full igjen.
                    l.alene = 0;
                    if (!l.voktet || (l.klar && d > 20)) {
                        l.voktet = true;
                        l.klar = false;
                    }
                } else if (!l.klar && !this.ferdig(l)) {
                    l.alene += 0.3;
                    // Var det ingen her da du kom, har andre vært her først. Da er kista din likevel.
                    // En liten leir må du ha slåss i selv.
                    if (
                        l.voktet
                            ? l.alene > 0.5 && (!l.stor || d < 45)
                            : l.stor && d < 30 && l.alene > 6
                    )
                        this.seier(l);
                }
            }
        }
        for (const [id, l] of this.naere) {
            if (l.apnes < 0) continue;
            const f = l.apnes;
            l.apnes += dt;
            if (f <= 0.75 && l.apnes > 0.75) this.spreng(l);
            if (l.apnes > 2.4) {
                l.apnes = -1;
                l.klar = l.voktet = false;
                l.tatt = s.naa;
                this.tomt.set(id, s.naa);
            }
        }
    }
    /** Første gang du ser leiren, kommer den på kartet ditt. */
    private oppdag(l: Storleir) {
        const { sp, tavle } = this.s,
            id = `storleir:${l.i},${l.j}`;
        if (sp.gjort[id]) return;
        gjor(sp, id);
        tavle.nyttSted(
            l.folk === 'ork' ? 'Orkeleir' : 'Tusseleir',
            `Nivå ${l.niva}. Slå høvdingen og ta kista`
        );
    }
    /** Livet til høvdingen øverst på skjermen mens dere slåss. */
    private visSjef() {
        const { s } = this,
            k = s.fiender.liste.find(
                (q) =>
                    (q.dyr === 'tusse' || q.dyr === 'ork') &&
                    erLeder(q) &&
                    ['jag', 'varsel', 'slag', 'pust', 'nede'].includes(q.t) &&
                    Math.hypot(q.x - s.jeg.x, q.z - s.jeg.z) < 25
            );
        if (k && nivaAv(k) > 8)
            s.tavle.sett({
                sjef: {
                    navn: `${slekten(k)?.leder ?? (k.dyr === 'ork' ? 'Orkehøvding' : 'Tussehøvding')}, nivå ${nivaAv(k)}`,
                    liv: Math.ceil(k.liv),
                    maks: k.maks,
                },
            });
        else if (this.sjef) s.tavle.sett({ sjef: null });
        this.sjef = !!k && nivaAv(k) > 8;
    }
    /** I kista til en høvding ligger det et kart til festningen i landet. */
    private kartet(land: Land) {
        const { sp, tavle } = this.s,
            f = FESTNINGER.find((q) => q.land === land);
        if (!f || sp.gjort[`sett:festning:${f.id}`] || sp.gjort[`kart:festning:${f.id}`]) return;
        gjor(sp, `kart:festning:${f.id}`);
        tavle.si(`Et kart! ${f.navn} er tegnet inn på kartet ditt.`, 'god');
    }
    private seier(l: Leir) {
        if (l.stor) {
            this.s.tavle.si('Du fant nøkkelen til kista!', 'god');
            l.klar = true;
        } else {
            // Ingen kiste her. Leiren er tom til monstrene kommer tilbake.
            l.voktet = false;
            l.tatt = this.s.naa;
            this.tomt.set(l.r.id, this.s.naa);
            gjor(this.s.sp, 'leir');
            this.s.gaKamp(2);
            this.s.tavle.endret();
            this.s.lagre?.();
        }
        const y = bakke(l.kx, l.kz);
        lyd('fro');
        this.s.effekter.sprut(l.kx, y + 0.9, l.kz, 26, ['#ffe27a', '#ffffff'], {
            fart: 4,
            opp: 6,
            s: 0.16,
            liv: 1.1,
            glo: true,
        });
    }
    private lagModell(d: Leirdyr) {
        return (this.modell[d] = new Mange(this.s.ute, leirmodell(d), 10, this.vegg).hvert());
    }
    /** Lager leirene på forhånd, én om gangen. */
    *forbered() {
        for (const d of LEIRDYR) if (!this.modell[d]) yield void this.lagModell(d).ferdig();
    }
    tegn(dt: number) {
        const s = this.s,
            c = s.kamera.c.position,
            t = s.naa;
        for (const d of LEIRDYR) this.modell[d]?.tom();
        const alle = [
            this.baalene,
            this.kasse,
            this.lokk,
            this.lys,
            this.mur,
            this.telt,
            this.totem,
        ];
        for (const m of alle) m.tom();
        this.royk.tom();
        this.glitter -= dt;
        for (const l of this.naere.values()) {
            const d = Math.hypot(l.r.x - c.x, l.r.z - c.z);
            if (d > 250) continue;
            const m = this.modell[l.dyr] ?? this.lagModell(l.dyr),
                brenner = !!l.stor || l.dyr === 'tusse' || l.dyr === 'troll';
            if (l.stor) this.tegnStor(l.stor);
            else m.legg(l.r.x, l.y - 0.04, l.r.z, l.vend);
            if (brenner) {
                this.baalene.legg(l.r.x, l.y, l.r.z, l.vend, l.dyr === 'troll' ? 1.5 : 1.15);
                // Røyken ses langt over trærne.
                const n = d > 45 ? 26 : 12;
                for (let k = 0; k < n; k++) {
                    const f = (t * 0.06 + k / n) % 1;
                    this.royk.legg(
                        l.r.x + f * f * 7 + Math.sin(k * 2.1 + f * 5) * f * 1.4,
                        l.y + 1.6 + f * 26,
                        l.r.z + Math.cos(k * 1.7 + f * 4) * f * 1.4,
                        0.7 + f * 4.6,
                        d > 45 ? '#6f6678' : '#a79ca8',
                        0.62 * Math.min(1, f * 8) * (1 - f),
                        { r: k + f * 2 }
                    );
                }
            }
            // Kista: rister litt mens den er vaktet, lyser når den er klar.
            const aa = l.apnes,
                rist = aa >= 0 && aa < 0.75 ? Math.sin(aa * 60) * 0.06 * Math.min(1, aa * 3) : 0,
                aapen = this.ferdig(l) ? 1 : aa < 0 ? 0 : klem((aa - 0.68) * 5, 0, 1),
                r = l.vend + rist,
                y = bakke(l.kx, l.kz),
                f = l.klar || aapen ? KLAR : TRE,
                sprett = l.klar && aa < 0 ? Math.max(0, Math.sin(t * 5)) ** 8 * 0.07 : 0;
            if (d > 120 || !l.stor) continue;
            this.kasse.legg(l.kx, y + sprett, l.kz, r, 1, 0, 0, f);
            this.lokk.legg(
                l.kx - Math.sin(r) * 0.41,
                y + 0.66 + sprett,
                l.kz - Math.cos(r) * 0.41,
                r,
                1,
                -1.95 * (1 - (1 - aapen) ** 3),
                0,
                f
            );
            if (l.klar && aa < 1) {
                this.lys.legg(l.kx, y + 0.2, l.kz, Math.atan2(c.x - l.kx, c.z - l.kz), [2.2, 9, 1]);
                if (this.glitter < 0)
                    s.effekter.sprut(l.kx, y + 0.5, l.kz, 1, ['#ffe27a', '#ffffff'], {
                        fart: 0.8,
                        opp: 1.6,
                        s: 0.12,
                        g: -0.6,
                        liv: 1.4,
                        spred: 0.7,
                        glo: true,
                    });
            }
        }
        if (this.glitter < 0) this.glitter = 0.16;
        for (const d of LEIRDYR) this.modell[d]?.ferdig();
        for (const m of alle) m.ferdig();
        this.royk.ferdig();
    }
    private tegnStor(l: Storleir) {
        for (const q of palisaden(l)) this.mur.legg(q.x, bakke(q.x, q.z) - 0.3, q.z, q.r);
        for (const q of teltene(l)) this.telt.legg(q.x, bakke(q.x, q.z) - 0.1, q.z, q.r);
        for (const q of vaktbaal(l)) this.baalene.legg(q.x, q.y, q.z, q.x, 0.6);
        const t = totemet(l);
        this.totem.legg(t.x, bakke(t.x, t.z), t.z, t.r);
    }
    dispose() {
        this.royk.dispose();
    }
}
