// Folkene langs veien (regler/veifolk.ts): de jobber om dagen, sitter ved bålet om natta, vinker når du
// kommer, og har noe å si om landet rundt. Bålene deres holder ulvene unna.

import * as T from 'three';
import type { Baal } from '../hendelser/rom';
import { enSom } from '../regler/byfolk';
import { bakke } from '../regler/kart';
import { klem, lagTilfeldig } from '../regler/tall';
import { veiposter, type Veipost } from '../regler/veifolk';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';
import { felles } from './bygg';
import type { Dyr } from './dyr';
import { drei, nyFigur, tilfeldigUtseende, type Figur } from './figur';
import type { Myk } from './myk';
import { navngi } from './navnelapper';
import type { Rekvisitter } from './rekvisitter';
import { fritt } from './ri';

const LYKT = new T.Color('#ffc46a'),
    DAG: Record<Veipost['yrke'], string[]> = {
        stein: [
            'Trollet tråkker i stykker veien. Hver eneste dag!',
            'Kjenner du at bakken rister? Da kommer Skogkallen.',
            'Jeg legger stein, og trollet sparker den bort. Sånn har vi holdt på i elleve år.',
        ],
        ved: [
            'Ta med ved. Du får bruk for bål når det blir mørkt.',
            'Ulver tør ikke gå inn i lyset fra et bål.',
            'Hører du et tre knake, så gå og se. Noen kan sitte fast.',
        ],
        sauer: [
            'Jeg teller sauene hver kveld. Det mangler alltid én.',
            'Ser du et troll med en sau, så er den min!',
            'Kast åte til ulvene, så lar de sauene være.',
        ],
        hviler: [
            'Hold deg på veien når det blir mørkt.',
            'Reven kjenner landet. Følg den hvis du kan.',
            'Det bor noen små folk under haugene. De går ut om natta.',
            'Løper dyrene mot deg? Da kommer det noe bak dem.',
        ],
    },
    /** Det som står under navnet deres. */
    GJOR: Record<Veipost['yrke'], string> = {
        stein: 'Bygger veien',
        ved: 'Hogger ved',
        sauer: 'Passer sauer',
        hviler: 'På reise',
    },
    NATT = [
        'Sett deg. Det er trygt ved bålet.',
        'Hører du ulene? De er mange i natt.',
        'Vent her til det blir lyst, du.',
        'Han store med lykta leter etter noen. Ikke stå i lyset hans.',
    ];

type Her = {
    p: Veipost;
    f: Figur;
    sau: Dyr[];
    baal: Baal;
    /** Der den jobber, og der den sitter om natta. */
    jobb: [number, number];
    sete: [number, number];
    hilst: number;
    n: number;
    redd: number;
};
export class Veifolk {
    private s: Spill;
    private her: Her[] = [];
    private vent = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    private finn() {
        const { s } = this,
            { x, z } = s.jeg,
            langt = s.hoy ? 105 : 64;
        this.her = this.her.filter((h) => {
            if (Math.hypot(h.p.x - x, h.p.z - z) < langt + 18) return true;
            for (const d of h.sau) s.funn.dyr.fjern(d);
            return false;
        });
        for (const p of veiposter()) {
            if (Math.hypot(p.x - x, p.z - z) > langt || this.her.some((h) => h.p === p)) continue;
            // Ikke på tomta til noen, og ikke under ei bru.
            if (s.samfunn.alleTeiger.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 26)) continue;
            if (!fritt(s, p.x, p.z)) continue;
            this.her.push(this.sett(p));
        }
    }
    private sett(p: Veipost): Her {
        const { s } = this,
            u = lagTilfeldig(p.fro),
            c = Math.cos(p.r),
            n = Math.sin(p.r),
            ved = (side: number, fram: number): [number, number] => [
                p.x + c * side + n * fram,
                p.z - n * side + c * fram,
            ],
            f = nyFigur({
                ...tilfeldigUtseende(u),
                hode: p.yrke === 'stein' ? 'skjegg' : tilfeldigUtseende(u).hode,
            }),
            jobb =
                p.yrke === 'stein'
                    ? ved(0, 3.1)
                    : p.yrke === 'hviler'
                      ? ved(1.5, 0)
                      : ved(1.9, 1.2),
            sete = ved(1.5, 0);
        navngi(f, enSom(f.hode, p.fro, GJOR[p.yrke]));
        f.bunt = u();
        [f.x, f.z] = jobb;
        f.y = s.gulv(f.x, f.z);
        f.r = f.vilR = p.r;
        f.holder = p.yrke === 'stein' ? 'hakke' : p.yrke === 'ved' ? 'oks' : null;
        s.natur.rydd(p.x, p.z, 3.4);
        s.natur.glemGress(p.x, p.z, 4);
        return {
            p,
            f,
            jobb,
            sete,
            baal: { x: p.x, y: bakke(p.x, p.z), z: p.z, s: 0.9, brenner: false },
            sau:
                p.yrke === 'sauer'
                    ? Array.from({ length: s.hoy ? 7 : 4 }, () => {
                          const v = u() * 6.28,
                              d = s.funn.dyr.gjest(
                                  'sau',
                                  p.x - n * 9 + Math.sin(v) * 5,
                                  p.z - c * 9 + Math.cos(v) * 5,
                                  u() < 0.3 ? 0.62 : 1
                              );
                          // De lever som andre sauer, men blir her så lenge gjeteren er her.
                          d.manus = null;
                          d.hr = 6;
                          return d;
                      })
                    : [],
            hilst: 0,
            n: Math.floor(u() * 9),
            redd: 0,
        };
    }
    private si(h: Her) {
        const natt = felles.natt.value > 0.45,
            l = natt ? NATT : DAG[h.p.yrke];
        this.s.tall.vis(l[h.n++ % l.length], h.f.x, h.f.y + 2.3, h.f.z, 'tale', 1, 3.8, h.f);
        h.hilst = 5;
    }
    steg(dt: number) {
        const { s } = this,
            j = s.jeg,
            natt = felles.natt.value;
        if ((this.vent -= dt) < 0) {
            this.vent = 0.9;
            this.finn();
        }
        for (const h of this.her) {
            const { f, p } = h,
                d = Math.hypot(f.x - j.x, f.z - j.z),
                kveld = natt > 0.3;
            h.baal.brenner = kveld || p.yrke === 'hviler';
            h.hilst -= dt;
            // Kommer det et monster, dukker de seg og roper.
            const m = s.fiender.liste.find(
                (k) => k.t !== 'dod' && Math.hypot(k.x - f.x, k.z - f.z) < 13
            );
            if (m && h.redd <= 0) {
                villyd(s, 'rop', f.x, f.z, 0.8, 60);
                s.tall.vis('Pass deg!', f.x, f.y + 2.3, f.z, 'tale', 1, 2, f);
            }
            h.redd = m ? 5 : h.redd - dt;
            const [mx, mz] = kveld ? h.sete : h.jobb,
                e = Math.hypot(mx - f.x, mz - f.z);
            if (h.redd > 0) {
                f.gjor = null;
                f.kvetsj = Math.max(f.kvetsj, 0.2);
                if (m) f.vilR = Math.atan2(m.x - f.x, m.z - f.z);
                f.fart *= Math.exp(-8 * dt);
            } else if (e > 0.35) {
                f.gjor = null;
                f.vilR = Math.atan2(mx - f.x, mz - f.z);
                f.x += ((mx - f.x) / e) * Math.min(e, 1.8 * dt);
                f.z += ((mz - f.z) / e) * Math.min(e, 1.8 * dt);
                f.fart += (0.36 - f.fart) * Math.min(1, dt * 6);
                f.fase += dt * 7.5;
            } else {
                f.fart *= Math.exp(-8 * dt);
                const hilser = h.hilst > 3.4 || (d < 3.4 && h.hilst > 0),
                    sitter = kveld || p.yrke === 'hviler';
                f.gjor = sitter ? 'sitte' : hilser ? 'vinke' : p.yrke === 'sauer' ? null : 'hamre';
                f.vilR =
                    hilser || (d < 5 && !sitter)
                        ? Math.atan2(j.x - f.x, j.z - f.z)
                        : sitter
                          ? Math.atan2(p.x - f.x, p.z - f.z)
                          : p.r;
                if (f.gjor === 'hamre' && Math.random() < dt * 1.1 && d < 50)
                    villyd(s, p.yrke === 'stein' ? 'klang' : 'knekk', f.x, f.z, 0.28, 45);
            }
            drei(f, dt, 6);
            f.y = s.gulv(f.x, f.z);
            if (d < 7.5 && h.hilst < -45 && h.redd <= 0) this.si(h);
        }
    }
    bruk(): Bruk {
        const j = this.s.jeg,
            h = this.her.find((q) => Math.hypot(q.f.x - j.x, q.f.z - j.z) < 2.5);
        return h && h.redd <= 0 && h.hilst < 1.5 ? { tekst: 'Prat', gjor: () => this.si(h) } : null;
    }
    get baal() {
        return this.her.map((h) => h.baal);
    }
    tegn(ting: Rekvisitter, glo: Myk) {
        const { s } = this,
            natt = felles.natt.value;
        for (const { p, f } of this.her) {
            const c = Math.cos(p.r),
                n = Math.sin(p.r),
                ved = (
                    navn: Parameters<Rekvisitter['legg']>[0],
                    side: number,
                    fram: number,
                    r = 0,
                    k = 1
                ) => {
                    const x = p.x + c * side + n * fram,
                        z = p.z - n * side + c * fram;
                    ting.legg(navn, x, bakke(x, z), z, p.r + r, k);
                };
            s.folk.tegn(f);
            ved('lossekk', -1.5, -0.9, 0.6);
            ved('benk', 1.62, 0, 0.12);
            if (p.yrke === 'stein') {
                ved('varde', -1.3, 3.4, 0.4, 0.55);
                ved('varde', 1.5, 3.9, 2, 0.4);
                ved('kasse', -2.4, 1.2, 0.5, 0.8);
            } else if (p.yrke === 'ved') {
                ved('vedstabel', -1.2, -2.7, 0.1);
                ved('oksestubbe', 1.9, 2.3, 0.4);
            } else if (p.yrke === 'sauer') ved('gjerde', 0, -4.4, 0, 1.1);
            else ved('tonne', -1.9, 1.1, 0.3, 0.9);
        }
        // De som går på veien om natta, har lykt.
        const l = klem(natt * 2 - 0.5, 0, 1);
        for (const { f, vogn } of s.samfunn.reisende.liste) {
            const x = f.x + Math.sin(f.r) * 0.5 - Math.cos(f.r) * 0.42,
                z = f.z + Math.cos(f.r) * 0.5 + Math.sin(f.r) * 0.42;
            if (f.gjor === 'baere')
                ting.legg(
                    'kasse',
                    f.x + Math.sin(f.r) * 0.55,
                    f.y + 0.72,
                    f.z + Math.cos(f.r) * 0.55,
                    f.r,
                    0.72
                );
            if (l <= 0 || vogn || f.gjor === 'baere') continue;
            ting.legg('lanterne', x, f.y + 0.75, z, f.r, 1.2);
            glo.legg(x, f.y + 0.95, z, 3.4, LYKT, 0.4 * l, { glo: 1 });
            glo.legg(x, f.y + 0.95, z, 0.7, LYKT, 0.85 * l, { glo: 1 });
        }
    }
}
