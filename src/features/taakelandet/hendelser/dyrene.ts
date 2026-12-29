// Scener med dyr: flokken som krysser stien, hjorter som slåss, kråkene over noe dødt.

import * as T from 'three';
import { gjor } from '../regler/spiller';
import { klem, lagTilfeldig } from '../regler/tall';
import { antall, ta, type Tingen } from '../regler/ting';
import { lyd } from '../lyd';
import { Mange, rent } from '../scene/bygg';
import type { Dyr } from '../scene/dyr';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random,
    KRAAKE = new T.Color('#2b2733');

/** Lyden av mange klover. */
const klover = (r: Rom, d: Dyr[], dt: number, v = 0.22) => {
    if (R() > dt * 7) return;
    const q = d[Math.floor(R() * d.length)];
    if (!q) return;
    r.lyd('trinn', q.x, q.z, v, 55);
    r.s.effekter.sprut(q.x, q.y + 0.1, q.z, 3, ['#cbb68f', '#a9cf6a'], {
        fart: 1.6,
        opp: 1.8,
        s: 0.16,
        liv: 0.5,
    });
};
/** Et dyr som løper, viker litt unna eleven så dere ikke går i hverandre. */
const vik = (r: Rom, d: Dyr, x: number, z: number): [number, number] => {
    const j = r.s.jeg,
        dx = d.x - j.x,
        dz = d.z - j.z,
        a = Math.hypot(dx, dz);
    if (a > 7) return [x, z];
    const k = ((7 - a) / 7) * 14;
    return [x + (dx / (a || 1)) * k, z + (dz / (a || 1)) * k];
};

const flokken: Scene['lag'] = (r) => {
    const { R } = r,
        side = R() < 0.5 ? -1 : 1,
        n = r.s.hoy ? 15 : 9,
        [tx, tz] = r.ved(12, side * 78),
        d = Array.from({ length: n }, (_, i) => {
            const [x, z] = r.ved((i % 4) * 3.4 - 5 + R() * 2, -side * (46 + i * 3.2 + R() * 3)),
                q = r.dyret(
                    i % 7 === 1 ? 'hjort' : 'hind',
                    x,
                    z,
                    i % 5 === 3 ? 0.62 : 1 + R() * 0.15
                );
            q.r = Math.atan2(tx - x, tz - z);
            return q;
        });
    if (!r.fri(...r.ved(0, -side * 30)) || !r.fri(...r.ved(6, side * 34))) return null;
    return {
        sted: () => d[Math.floor(n / 3)] ?? r,
        steg(dt) {
            klover(r, d, dt);
            let framme = 0;
            d.forEach((q, i) => {
                const [x, z] = vik(r, q, tx + (i % 4) * 3 - 5, tz + (i % 3) * 3);
                if (r.lop(q, x, z, 7.6 + (i % 4) * 0.35) || r.naer(q.x, q.z) > 95) framme++;
            });
            return framme > n * 0.6 || r.tid > 26;
        },
    };
};

const hjortekamp: Scene['lag'] = (r) => {
    const [ax, az] = r.ved(0, -4.4),
        [bx, bz] = r.ved(0, 4.4),
        a = r.dyret('hjort', ax, az, 1.25),
        b = r.dyret('hjort', bx, bz, 1.18);
    a.r = Math.atan2(bx - ax, bz - az);
    b.r = a.r + Math.PI;
    let fase: 'ruste' | 'storme' | 'laas' | 'slutt' = 'ruste',
        t = 1.4,
        smell = 0,
        sett = 0,
        gevir: { x: number; z: number } | null = null,
        tatt = false;
    const mot = (d: Dyr, m: { x: number; z: number }, fart: number, nikk: number) => {
        if (!d.manus) return;
        r.lop(d, m.x, m.z, fart);
        d.manus.nikk = nikk;
        if (fart < 0.1) d.r += Math.sin(Math.atan2(m.x - d.x, m.z - d.z) - d.r) * 0.2;
    };
    return {
        steg(dt) {
            t -= dt;
            const naer = Math.min(r.noen(a.x, a.z), r.noen(b.x, b.z));
            if (naer < 18 && r.stille) sett += dt;
            if (fase !== 'slutt' && naer < (r.stille ? 4.5 : 8)) t = -1;
            if (fase !== 'slutt' && (smell >= 6 || (naer < 8 && t < 0 && !r.stille))) {
                // Den ene gir seg. Et stykke av geviret ligger igjen.
                fase = 'slutt';
                t = 3;
                gevir = { x: r.x, z: r.z };
                r.legg('gevir', r.x, r.z, { r: r.R() * 6 });
                r.lyd('brol', a.x, a.z, 1, 110);
                r.s.funn.dyr.slipp(b, a.x, a.z);
            }
            if (fase === 'ruste') {
                for (const [d, v] of [
                    [a, -1],
                    [b, 1],
                ] as const) {
                    const [x, z] = r.ved(0, v * 5.6);
                    const e = Math.hypot(x - d.x, z - d.z);
                    // De rygger, skraper i bakken og senker hodet.
                    mot(d, v < 0 ? b : a, 0, 0.55 + 0.2 * Math.sin(r.tid * 9));
                    if (e > 0.3) {
                        d.x += ((x - d.x) / e) * dt * 1.6;
                        d.z += ((z - d.z) / e) * dt * 1.6;
                    }
                }
                if (t < 0) {
                    fase = 'storme';
                    if (R() < 0.6) r.lyd('brol', a.x, a.z, 0.9, 110);
                }
            } else if (fase === 'storme') {
                mot(a, b, 8, 0.8);
                mot(b, a, 8, 0.8);
                if (Math.hypot(a.x - b.x, a.z - b.z) < 3.1) {
                    fase = 'laas';
                    t = 0.8 + R();
                    smell++;
                    r.lyd('knekk', r.x, r.z, 1, 90);
                    lyd('hugg', klem(1 - naer / 40, 0, 0.8));
                    r.s.effekter.sprut(
                        (a.x + b.x) / 2,
                        r.y + 1.7,
                        (a.z + b.z) / 2,
                        10,
                        ['#fff2b0', '#e8dcc0'],
                        { fart: 4, opp: 3, s: 0.12, liv: 0.5 }
                    );
                }
            } else if (fase === 'laas') {
                // Låst sammen, og dytter fram og tilbake.
                const w = Math.sin(r.tid * 5) * 0.8 * dt;
                for (const d of [a, b]) {
                    d.x += Math.sin(a.r) * w;
                    d.z += Math.cos(a.r) * w;
                }
                mot(a, b, 0, 0.9);
                mot(b, a, 0, 0.9);
                if (t < 0) {
                    fase = 'ruste';
                    t = 1.1 + R() * 0.9;
                }
            } else {
                // Vinneren står igjen med hodet høyt.
                mot(a, r.s.jeg, 0, -0.25);
                if (t < 0 && a.gjest) r.s.funn.dyr.slipp(a);
                return tatt || (t < -30 && r.naer() > 20);
            }
            return false;
        },
        valg() {
            if (tatt) return;
            tatt = true;
            r.ting = [];
            r.gi(r.x, r.z, { kobber: 12, xp: ['klatre', sett > 5 ? 30 : 12] });
            if (sett > 5) r.s.tavle.si('Du satt stille, og fikk se alt sammen.', 'god');
        },
        bruk: () =>
            gevir && !tatt && r.naer(gevir.x, gevir.z) < 2
                ? { tekst: 'Ta geviret', gjor: () => r.velg('gevir') }
                : null,
    };
};

/* ---------- stærene ---------- */
const fuglform = () => {
    const g = new T.BufferGeometry();
    g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
            [0, 0, 0.5, -0.9, 0.18, -0.2, 0, 0, -0.25, 0, 0, 0.5, 0, 0, -0.25, 0.9, 0.18, -0.2],
            3
        )
    );
    return g;
};
let sverm: Mange | null = null;
/** Nesten tusen stærer som former seg som røyk på himmelen. */
const staerene: Scene['lag'] = (r) => {
    const n = r.s.hoy ? 900 : 220,
        u = lagTilfeldig(9),
        m = (sverm ??= new Mange(
            r.s.ute,
            fuglform(),
            900,
            rent({ color: '#2a2433', side: T.DoubleSide }),
            false
        )),
        q = Array.from({ length: n }, () => ({
            a: u() * 6.283,
            b: u() * 6.283,
            k: 0.35 + u() * 0.65,
            sen: u() * 0.55,
        })),
        hoyde = r.y + 26,
        sentrum = (t: number): [number, number, number] => [
            r.x + Math.sin(t * 0.23) * 27 + Math.sin(t * 0.61 + 1) * 9,
            hoyde + Math.sin(t * 0.37) * 6 + Math.sin(t * 0.9) * 2.4,
            r.z + Math.cos(t * 0.19) * 27 + Math.cos(t * 0.53) * 9,
        ];
    let sus = 0;
    return {
        steg(dt) {
            if ((sus -= dt) < 0) {
                sus = 1.6 + R() * 1.4;
                const [x, , z] = sentrum(r.tid);
                r.lyd('vinger', x, z, 0.3, 90);
            }
            return r.tid > 46;
        },
        slutt() {
            m.tom();
            m.ferdig();
        },
        tegn() {
            const t = r.tid,
                inn = klem(t / 5, 0, 1) * klem((46 - t) / 5, 0, 1);
            m.tom();
            for (const f of q) {
                const w = t - f.sen * 2.4,
                    [cx, cy, cz] = sentrum(w),
                    // Skyen strekkes og klemmes som en levende ting.
                    str = 1 + 0.55 * Math.sin(w * 0.7),
                    a = f.a + w * (0.7 + f.k * 0.35),
                    x = cx + Math.sin(a) * 17 * f.k * str,
                    y = cy + Math.sin(f.b + w * 1.1) * 6.6 * f.k * (1.7 - str * 0.6),
                    z = cz + Math.cos(a + f.b * 0.3) * 17 * f.k * (1.8 - str * 0.7);
                m.legg(
                    x,
                    y + (1 - inn) * 30,
                    z,
                    a + 1.57,
                    0.5,
                    0,
                    Math.sin(t * 17 + f.a * 9) * 0.7
                );
            }
            m.ferdig();
        },
    };
};

/* ---------- kråkene ---------- */
const kraakene: Scene['lag'] = (r) => {
    const kad = r.dyret('hind', r.x, r.z, 1.05);
    kad.ligger = 1;
    kad.r = r.R() * 6;
    r.legg('knokler', ...r.ved(2.2, 1.6), { r: r.R() * 6, s: 0.8 });
    const paa = Array.from({ length: 5 }, (_, i) => {
        const v = i * 1.3,
            f = r.dyret(
                'fugl',
                r.x + Math.sin(v) * (0.7 + i * 0.28),
                r.z + Math.cos(v) * (0.7 + i * 0.28),
                1.75
            );
        f.farge = KRAAKE;
        f.r = R() * 6;
        return f;
    });
    let lettet = false,
        kra = 1,
        tatt = false,
        varslet = false,
        venter = 0;
    return {
        steg(dt) {
            if ((kra -= dt) < 0) {
                kra = (lettet ? 3 : 2.2) + R() * 3;
                r.lyd('kra', r.x + R() * 8 - 4, r.z, 0.8, 105);
            }
            for (const f of paa)
                if (f.manus) {
                    f.manus.nikk = Math.max(0, Math.sin(r.tid * 5 + f.x * 9)) * 1.1;
                    f.vinge = -1.25;
                }
            const d = r.noen();
            if (!lettet && d < (r.stille ? 5 : 11)) {
                lettet = true;
                for (const f of paa) r.s.funn.dyr.slipp(f);
                r.s.funn.dyr.letterFra(r.x, r.y + 1, r.z, 7, KRAAKE, 1.6);
                r.lyd('vinger', r.x, r.z, 1, 60);
                for (let i = 0; i < 3; i++)
                    setTimeout(() => r.lyd('kra', r.x, r.z, 1, 90), 250 + i * 330);
            }
            if (!tatt) return false;
            venter += dt;
            // Den som la dyret her, er kanskje ikke langt unna.
            const k = r.levende[0];
            if (k && !varslet) {
                varslet = true;
                r.lyd('knurr', k.x, k.z, 1, 60);
                r.s.tavle.si('Noen vil ha maten sin tilbake!', 'varsel');
            }
            return venter > 2;
        },
        tegn() {
            // Noen sirkler alltid over. Dem ser du langt unna.
            const t = r.tid;
            for (let i = 0; i < 6; i++) {
                const v = t * (0.5 + (i % 3) * 0.06) + i * 1.05,
                    a = 5 + (i % 3) * 1.8;
                r.s.funn.dyr.tegnFugl(
                    r.x + Math.sin(v) * a,
                    r.y + 11 + (i % 4) * 1.6 + Math.sin(t + i),
                    r.z + Math.cos(v) * a,
                    v + 1.57,
                    2,
                    0.1 + Math.sin(t * 8 + i * 5) * (Math.sin(t * 0.8 + i) > 0 ? 0.7 : 0.08),
                    KRAAKE
                );
            }
        },
        valg() {
            if (tatt) return;
            tatt = true;
            r.gi(r.x, r.z, {
                kobber: 7,
                ting: [
                    ['kjott', 2],
                    ['skinn', 1],
                ],
            });
        },
        bruk: () =>
            !tatt && r.naer() < 2.6
                ? { tekst: 'Let rundt dyret', gjor: () => r.velg('let') }
                : null,
    };
};

/* ---------- ulveungen ---------- */
const GODT: Tingen[] = ['kjott', 'fisk', 'stek', 'aate', 'urt'];
const ungen: Scene['lag'] = (r) => {
    let pip = 0.5,
        knurr = 0,
        ulte = false,
        sint = false,
        hjulpet = false,
        gave: Tingen | null = null;
    const ung = () => r.k(0) ?? { x: r.x, z: r.z };
    return {
        steg(dt) {
            const { fase, ft, over } = r.m,
                u = r.k(0),
                mor = r.k(1);
            if (fase === 2) {
                if (ft > 8 && !ulte && mor) {
                    ulte = true;
                    r.lyd('ul', mor.x, mor.z, 0.8, 140);
                }
                return !!over;
            }
            if (fase === 1) {
                if (!sint && mor) r.lyd('knurr', mor.x, mor.z, 1, 60);
                sint = true;
                return !!over;
            }
            if (!u || !mor) return !!over;
            if ((pip -= dt) < 0) {
                pip = 2.2 + R() * 1.6;
                r.lyd('ul', u.x, u.z, 0.35, 70);
            }
            if (r.noen(u.x, u.z) < 12 && (knurr -= dt) < 0) {
                knurr = 3;
                r.lyd('knurr', mor.x, mor.z, 0.8, 40);
            }
            return false;
        },
        sted: ung,
        valg(_, meg) {
            if (hjulpet) return;
            hjulpet = true;
            const u = ung(),
                mor = r.k(1) ?? u;
            if (meg && gave) ta(r.s.sp.sekk, gave);
            gjor(r.s.sp, 'ulvevenn');
            lyd('spis');
            r.s.effekter.sprut(u.x, r.s.gulv(u.x, u.z) + 0.8, u.z, 14, ['#ff9fb0', '#ff5d73'], {
                fart: 1.4,
                opp: 3.4,
                g: 1.5,
                s: 0.16,
                liv: 1.3,
                glo: true,
            });
            r.gi(mor.x, mor.z, { kobber: 14, ting: [['skinn', 1]], xp: ['slaas', 26] });
            r.s.tavle.nyttSted('Ulvene husker deg', 'Flokken lar deg være i fred i natt');
        },
        bruk: () => {
            const u = r.k(0);
            if (r.m.fase || !u || r.naer(u.x, u.z) > 2.7) return null;
            const g = GODT.find((t) => antall(r.s.sp.sekk, t));
            if (!g)
                return {
                    tekst: 'Ungen er skadet',
                    gjor: () => {
                        lyd('nei');
                        r.s.tavle.si(
                            'Den trenger mat eller urter. Du har ingen av delene.',
                            'vanlig'
                        );
                    },
                };
            return {
                tekst: g === 'urt' ? 'Legg urter på såret' : 'Gi ungen mat',
                gjor: () => {
                    gave = g;
                    r.velg('hjelp');
                },
            };
        },
    };
};

/* ---------- raset: alt løper, og så kommer det som jager ---------- */
const raset: Scene['lag'] = (r) => {
    const flykt = (r.s.hoy ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5]).map((i) => {
            const [x, z] = r.ved(i * 1.6 + 6, (i % 5) * 4.6 - 9),
                slag = (['hind', 'kanin', 'sau', 'hind', 'kanin'] as const)[i % 5];
            return r.dyret(slag, x, z, slag === 'sau' ? 0.95 : 1);
        }),
        [bx, bz] = r.ved(-90, 0);
    let kom = false,
        sist = { x: r.x, z: r.z };
    r.lyd('vinger', r.x, r.z, 1, 110);
    r.s.funn.dyr.letterFra(r.x, r.y + 6, r.z, 9);
    return {
        sted: () => (kom ? sist : (flykt[0] ?? r)),
        steg(dt) {
            klover(r, flykt, dt, 0.3);
            flykt.forEach((q, i) => {
                const [x, z] = vik(r, q, bx + (i % 5) * 5 - 10, bz + (i % 3) * 5);
                r.lop(q, x, z, 8 + (i % 3) * 0.6);
            });
            if (r.tid > 1.6 && r.tid - dt <= 1.6) r.lyd('trinn', r.x, r.z, 0.8, 120);
            if (r.tid > 2.9 && r.tid - dt <= 2.9) r.lyd('stonn', r.x, r.z, 0.9, 120);
            // Står du stille, eller går du til side, ser det deg kanskje ikke.
            const troll = r.levende[0];
            if (troll) {
                sist = troll;
                if (!kom) r.s.kamera.stot(0.12);
                kom = true;
            }
            if (!r.m.over) return false;
            if (!r.tomt && r.kortest < 22) r.s.gaXp('klatre', 20);
            return true;
        },
    };
};

export const DYRESCENER: Record<string, Scene> = {
    flokken: { plass: 5, langt: [34, 46], lag: flokken },
    hjortekamp: { plass: 6, langt: [38, 52], lag: hjortekamp },
    staerene: { plass: 1, langt: [46, 60], lag: staerene },
    kraakene: { plass: 3.5, langt: [44, 60], lag: kraakene },
    ungen: { plass: 5, langt: [36, 50], lag: ungen },
    raset: { plass: 6, langt: [48, 60], lag: raset },
};
/** Når spillet lukkes, må svermen lages på nytt neste gang. */
export const glemSverm = () => {
    sverm = null;
};
