// Scener med monstre som holder på med sitt: tyver som krangler, et troll med en sau under armen,
// ulver på jakt. Alle kan løses på flere måter: slåss, snik deg inn, bruk krukkene, eller bare vent.

import { lyd } from '../lyd';
import { bakke } from '../regler/kart';
import type { Kryp } from '../regler/kryp';
import { gjor, maksLiv } from '../regler/spiller';
import type { Tingen } from '../regler/ting';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random,
    velg = <X>(l: X[]) => l[Math.floor(R() * l.length)];
/** Holder hjemmet der den er, så den ikke gir opp og går tilbake. */
const hjemHer = (k: Kryp) => {
    k.hx = k.x;
    k.hz = k.z;
};
const jaktet = (l: Kryp[]) => l.some((k) => ['jag', 'varsel', 'slag', 'pust'].includes(k.t));

/* ---------- tyvene som krangler ---------- */
const tyvene: Scene['lag'] = (r) => {
    const s = r.s,
        kiste = r.legg('kiste', r.x, r.z, { r: R() * 6 }),
        tusser = [0, 1, 2].map((i) => {
            const a = i * 2.09;
            return r.monster('tusse', r.x + Math.sin(a) * 1.9, r.z + Math.cos(a) * 1.9, {
                vaken: 0.4,
                stor: i ? 1 : 1.25,
            });
        });
    let snakk = 1,
        tatt = 0,
        krig = false;
    return {
        steg(dt) {
            const lever = r.levende;
            if (tatt) {
                tatt += dt;
                if (!lever.length) return true;
                if (!jaktet(lever) && r.naer() > 32) {
                    s.tavle.si('De så aldri hvem det var.', 'god');
                    s.gaXp('klatre', 30);
                    return true;
                }
                return tatt > 45;
            }
            lever.forEach((k, i) => {
                // De drar i kista hver sin vei.
                const a = i * 2.09 + Math.sin(r.tid * 0.7 + i) * 0.4;
                k.vei = { x: r.x + Math.sin(a) * 1.6, z: r.z + Math.cos(a) * 1.6, fart: 0.35 };
                if (k.t === 'ro' && Math.hypot(k.vei.x - k.x, k.vei.z - k.z) < 0.8)
                    k.r = Math.atan2(r.x - k.x, r.z - k.z);
            });
            kiste.rz = lever.length > 1 && !krig ? Math.sin(r.tid * 13) * 0.06 : 0;
            if (!krig && lever.length > 1 && lever.every((k) => k.t === 'ro')) {
                if ((snakk -= dt) < 0) {
                    snakk = 1.7 + R();
                    const k = velg(lever);
                    r.lyd(R() < 0.5 ? 'fnis' : 'knurr', k.x, k.z, 0.7, 65);
                    r.si(
                        { x: k.x, y: bakke(k.x, k.z), z: k.z },
                        velg([
                            'Min!',
                            'Nei, min!',
                            'Jeg så den først!',
                            'Slipp!',
                            'Du bærer. Jeg bestemmer.',
                            'Tyv!',
                        ]),
                        1.7,
                        2.5
                    );
                }
                // Venter du lenge nok, ryker de i tottene på hverandre.
                if (r.tid > 34 && r.naermest < 40) {
                    krig = true;
                    lever[0].lag = 'ulver';
                    for (const k of lever.slice(1)) k.lag = 'tusser';
                    r.si({ x: r.x, y: r.y, z: r.z }, 'NÅ ER DET NOK!', 2, 3);
                }
            }
            return !lever.length && r.naer() > 60;
        },
        bruk: () =>
            !tatt && r.naer() < 2.4
                ? {
                      tekst: r.levende.length ? 'Snapp kista' : 'Åpne kista',
                      gjor: () => {
                          tatt = 0.01;
                          kiste.vis = 0;
                          lyd('kiste');
                          r.gi(r.x, r.z, {
                              kobber: 20,
                              ting: [[velg<Tingen>(['ild', 'olje', 'barre', 'silke']), 2]],
                              xp: ['klatre', 12],
                          });
                          for (const k of tusser)
                              if (k.t !== 'dod') {
                                  k.vaken = 1;
                                  k.lag = undefined;
                                  k.vei = null;
                                  // Den som har ryggen til, merker det ikke med en gang.
                                  if (r.bakfra(k) < 1.5) k.sint = 8;
                              }
                      },
                  }
                : null,
    };
};

/* ---------- sporene til et bol ---------- */
const sporene: Scene['lag'] = (r) => {
    const s = r.s,
        j = s.jeg,
        fx = j.x + Math.sin(r.r) * 17,
        fz = j.z + Math.cos(r.r) * 17,
        l = Math.hypot(r.x - fx, r.z - fz),
        n = Math.floor(l / 2.1);
    for (let i = 0; i < n; i++) {
        const u = i / n,
            sving = Math.sin(u * 7) * 3.2 * (1 - u),
            side = (i % 2 ? 1 : -1) * 0.6 + sving,
            x = fx + (r.x - fx) * u + Math.cos(r.r) * side,
            z = fz + (r.z - fz) * u - Math.sin(r.r) * side;
        if (r.fri(x, z)) r.legg('trollspor', x, z, { r: r.r, s: 1.15, y: bakke(x, z) + 0.05 });
    }
    const k = r.monster('troll', r.x, r.z, { stor: 1.15 }),
        [kx, kz] = r.ved(1.8, 2.3),
        kiste = r.legg('kiste', kx, kz, { r: r.r + 2.6 });
    r.legg('knokler', ...r.ved(-1.6, -2.6), { r: 1 });
    r.legg('knokler', ...r.ved(3, -1.6), { r: 3.4, s: 0.8 });
    k.t = 'nede';
    let vaaken = 0,
        zz = 0.5,
        uro = 0,
        tatt = false;
    return {
        steg(dt) {
            if (k.t === 'dod' || !s.fiender.liste.includes(k)) return tatt;
            if (vaaken) {
                vaaken += dt;
                return tatt && !jaktet([k]) && r.naer(k.x, k.z) > 34;
            }
            k.t = 'nede';
            k.tid = 1;
            k.vx = k.vz = 0;
            const d = r.naer(k.x, k.z);
            if ((zz -= dt) < 0) {
                zz = 2.6;
                r.lyd('stonn', k.x, k.z, 0.45, 60);
                s.tall.vis('Zzz', k.x, r.y + 2.6, k.z, 'ord', 1.1, 2);
            }
            // Løper du, våkner det. Går du sakte, sover det videre.
            const braak = d < 11 && !r.stille ? (11 - d) / 5 : 0;
            uro = Math.max(0, uro + (braak ? braak * dt : -dt * 0.5));
            if (uro > 1.1 || k.liv < k.maks) {
                vaaken = 0.01;
                k.tid = 0;
                k.t = 'pust';
                k.sint = 12;
                s.tall.vis('!', k.x, r.y + 4, k.z, 'utrop', 1.6);
                r.lyd('stonn', k.x, k.z, 1, 90);
            }
            if (tatt && d > 24) {
                s.tavle.si('Det sover fortsatt.', 'god');
                s.gaXp('klatre', 40);
                return true;
            }
            return false;
        },
        bruk: () =>
            !tatt && r.naer(kx, kz) < 2.2
                ? {
                      tekst: vaaken || k.t === 'dod' ? 'Åpne kista' : 'Åpne kista stille',
                      gjor: () => {
                          tatt = true;
                          kiste.vis = 0;
                          uro += 0.45;
                          r.gi(kx, kz, {
                              kobber: 24,
                              ting: [
                                  [velg<Tingen>(['barre', 'olje', 'suppe']), 1],
                                  ['fett', 1],
                              ],
                              xp: ['klatre', 16],
                          });
                      },
                  }
                : null,
    };
};

/* ---------- jakten: ulver etter en hjort ---------- */
const jakten: Scene['lag'] = (r) => {
    const s = r.s,
        side = R() < 0.5 ? -1 : 1,
        h = r.dyret('hjort', ...r.ved(4, side * 26), 1.2),
        n = r.l.utetid > 1500 ? 3 : 2,
        ulver = Array.from({ length: n }, (_, i) =>
            r.monster('ulv', ...r.ved(4 + i * 2.4 - 2, side * (34 + i * 2)), {
                lag: 'jegere',
                vaken: 0.45,
            })
        );
    let liv = 46,
        v = side > 0 ? 0 : Math.PI,
        fri = 0,
        ro = 0,
        dod = 0;
    const mal = r.maal(h, 'jegere', (skade) => {
        liv -= skade * 0.8;
        r.lyd('brol', h.x, h.z, 0.7, 80);
        s.effekter.sprut(h.x, h.y + 1.2, h.z, 6, ['#ffffff', '#d8c8a8'], {
            fart: 3,
            opp: 3,
            s: 0.13,
            liv: 0.4,
        });
    });
    r.lyd('ul', ulver[0].x, ulver[0].z, 0.9, 150);
    return {
        sted: () => h,
        steg(dt) {
            mal.x = h.x;
            mal.z = h.z;
            const lever = r.levende;
            for (const k of lever) {
                if (k.t === 'ro' || k.t === 'let' || k.t === 'hjem') hjemHer(k);
                if (k.t === 'let' || k.t === 'hjem') k.t = 'ro';
                k.vei = { x: h.x, z: h.z, fart: 1 };
            }
            if (dod) {
                dod += dt;
                h.ligger = Math.min(1, dod * 3);
                r.lop(h, h.x, h.z, 0);
                // De spiser, og lar deg være hvis du holder avstand.
                for (const k of lever) {
                    k.vaken = 0.3;
                    k.vei = {
                        x: h.x + Math.sin(k.id) * 1.4,
                        z: h.z + Math.cos(k.id) * 1.4,
                        fart: 0.4,
                    };
                }
                return dod > 16;
            }
            if (fri) {
                // Den stopper, ser på deg og bøyer hodet.
                fri += dt;
                r.lop(h, s.jeg.x, s.jeg.z, fri < 1 && r.naer(h.x, h.z) > 9 ? 4 : 0);
                h.r += Math.sin(Math.atan2(s.jeg.x - h.x, s.jeg.z - h.z) - h.r) * dt * 5;
                if (h.manus) h.manus.nikk = fri > 1.4 && fri < 3 ? 1.3 : 0;
                if (fri > 2 && fri - dt <= 2) {
                    r.gi(h.x, h.z, { kobber: 8, ting: [['urt', 3]], xp: ['slaas', 20] });
                    s.sp.liv = Math.max(s.sp.liv, Math.min(maksLiv(s.sp), s.sp.liv + 20));
                    s.effekter.sprut(h.x, h.y + 1.6, h.z, 22, ['#b8ffd9', '#fff6b0'], {
                        fart: 2.4,
                        opp: 4,
                        s: 0.14,
                        g: 1,
                        liv: 1.6,
                        glo: true,
                    });
                    if (gjor(s.sp, 'hjortereddet') % 3 === 1) s.faLysfro(h.x, h.y + 1.6, h.z);
                }
                return fri > 4;
            }
            // Hjorten løper i en stor bue rundt deg, så du rekker å gripe inn.
            v += dt * (side > 0 ? 0.24 : -0.24);
            const j = s.jeg,
                [mx, mz] =
                    r.tid < 3
                        ? [r.x, r.z]
                        : [j.x + Math.sin(v + r.r) * 19, j.z + Math.cos(v + r.r) * 19];
            r.lop(h, mx, mz, liv < 20 ? 4.3 : 6);
            if (liv <= 0) {
                dod = 0.01;
                mal.skjult = true;
                return false;
            }
            const vekk = lever.every(
                (k) =>
                    ['aate', 'spis', 'nede'].includes(k.t) ||
                    k.blind > 0 ||
                    k.brenner > 0 ||
                    k.sint > 0
            );
            ro = vekk ? ro + dt : 0;
            if (!lever.length || ro > 3) {
                fri = 0.01;
                mal.skjult = true;
            }
            return r.tid > 50;
        },
    };
};

/* ---------- trollet med sauen ---------- */
const sauetroll: Scene['lag'] = (r) => {
    const s = r.s,
        v = r.r + (R() < 0.5 ? 1.35 : -1.35),
        k = r.monster('troll', r.x, r.z, { vaken: 0.5, stor: 1.08 }),
        sau = r.legg('sau', r.x, r.z);
    let braek = 0.3,
        t = 0,
        dyr: ReturnType<Rom['dyret']> | null = null,
        gjeter: ReturnType<Rom['person']> | null = null,
        takk = 0;
    const slipp = () => {
        if (dyr) return;
        sau.vis = 0;
        dyr = r.dyret('sau', sau.x, sau.z, 1);
        r.lyd('braek', sau.x, sau.z, 1, 70);
        const a = Math.atan2(sau.x - k.x, sau.z - k.z);
        gjeter = r.person('noen', sau.x + Math.sin(a) * 34, sau.z + Math.cos(a) * 34, a + Math.PI);
        s.gaXp('klatre', 14);
    };
    return {
        sted: () => dyr ?? k,
        steg(dt) {
            if (!dyr) {
                // Sauen henger under armen og spreller.
                const c = Math.cos(k.r),
                    n = Math.sin(k.r);
                sau.x = k.x + c * 1.35 + n * 0.5;
                sau.z = k.z - n * 1.35 + c * 0.5;
                sau.y = bakke(k.x, k.z) + 2.25 + Math.sin(r.tid * 6) * 0.08;
                sau.r = k.r;
                sau.rz = Math.sin(r.tid * 17) * 0.14;
                sau.rx = Math.sin(r.tid * 11) * 0.12;
                if (k.t === 'ro') hjemHer(k);
                k.vei = { x: k.x + Math.sin(v) * 20, z: k.z + Math.cos(v) * 20, fart: 0.5 };
                if ((braek -= dt) < 0) {
                    braek = 1.6 + R() * 1.6;
                    r.lyd('braek', k.x, k.z, 1, 100);
                }
                // Den slipper sauen når den spiser, faller, dør eller får nok juling.
                if (
                    k.t === 'dod' ||
                    k.t === 'spis' ||
                    k.t === 'nede' ||
                    k.liv < k.maks * 0.55 ||
                    !s.fiender.liste.includes(k)
                )
                    slipp();
                return r.tid > 60 && r.naer(k.x, k.z) > 50;
            }
            t += dt;
            const g = gjeter!;
            if (takk) {
                takk += dt;
                r.staa(g, dt, s.jeg);
                r.lop(dyr, g.x + 1, g.z, 0);
                return takk > 5;
            }
            // Sauen løper etter deg til gjeteren kommer.
            const j = s.jeg,
                d = r.naer(dyr.x, dyr.z);
            r.lop(dyr, j.x, j.z, d > 3 ? Math.min(6.4, 2 + d * 0.5) : 0);
            const e = Math.hypot(g.x - j.x, g.z - j.z);
            if (e > 4) r.gaa(g, j.x, j.z, 5.2, dt);
            else if (!jaktet([k])) {
                takk = 0.01;
                r.si(g, 'Rosa! Du fant henne!', 3.2);
                r.gi(g.x, g.z, {
                    kobber: 26,
                    ting: [
                        ['skinn', 1],
                        ['stek', 1],
                    ],
                    xp: ['slaas', 24],
                });
                gjor(s.sp, 'reddet');
                g.gjor = 'vinke';
            } else r.staa(g, dt, k);
            return t > 60;
        },
        bruk: () =>
            !dyr && r.naer(k.x, k.z) < 3.2 && r.bakfra(k) > 1.4 && !jaktet([k])
                ? {
                      tekst: 'Dra løs sauen',
                      gjor: () => {
                          slipp();
                          k.vaken = 1;
                          setTimeout(() => (k.sint = 8), 900);
                      },
                  }
                : null,
    };
};

/* ---------- krigen mellom ulver og tusser ---------- */
const krigen: Scene['lag'] = (r) => {
    const sekk = r.legg('lossekk', r.x, r.z, { s: 1.4 }),
        o = { vaken: 0.38 };
    for (let i = 0; i < 3; i++)
        r.monster('ulv', ...r.ved(-3 + i * 3, -8 - (i % 2)), { ...o, lag: 'ulver' });
    for (let i = 0; i < 4; i++)
        r.monster('tusse', ...r.ved(-4 + i * 2.6, 8 + (i % 2)), { ...o, lag: 'tusser' });
    let ul = 0.4,
        tatt = false;
    return {
        steg(dt) {
            const l = r.levende;
            for (const k of l) {
                if (k.t === 'hjem' || k.t === 'let') k.t = 'ro';
                hjemHer(k);
                k.vei = { x: r.x, z: r.z, fart: 0.6 };
            }
            if (l.length > 1 && (ul -= dt) < 0) {
                ul = 2 + R() * 2;
                const k = velg(l);
                r.lyd(k.dyr === 'ulv' ? 'knurr' : 'fnis', k.x, k.z, 0.9, 90);
            }
            return tatt && (!l.length || r.naer() > 30);
        },
        bruk: () =>
            !tatt && r.naer() < 2.2
                ? {
                      tekst: 'Ta det de slåss om',
                      gjor: () => {
                          tatt = true;
                          sekk.vis = 0;
                          r.gi(r.x, r.z, {
                              kobber: 18,
                              ting: [
                                  ['kobbermalm', 2],
                                  ['kjott', 2],
                              ],
                              xp: ['klatre', 18],
                          });
                      },
                  }
                : null,
    };
};

/* ---------- tussen med skatten ---------- */
const skattetusse: Scene['lag'] = (r) => {
    const s = r.s,
        k = r.monster('tusse', r.x, r.z, { vaken: 0, stor: 1.05, styrke: 1.6 }),
        sekk = r.legg('lossekk', r.x, r.z, { s: 1.25 });
    let sett = 0,
        liv = k.liv,
        dropp = 0,
        ro = 0;
    const mynter: { x: number; z: number; t: number }[] = [];
    return {
        sted: () => k,
        steg(dt) {
            const j = s.jeg,
                d = r.naer(k.x, k.z),
                ute = !s.fiender.liste.includes(k);
            sekk.x = k.x - Math.sin(k.r) * 0.5;
            sekk.z = k.z - Math.cos(k.r) * 0.5;
            sekk.y = bakke(k.x, k.z) + 0.8 + Math.abs(Math.sin(r.tid * 12)) * 0.12 * k.fart;
            sekk.r = k.r;
            // Myntene du løper over, er dine.
            for (const m of mynter)
                if (Math.hypot(m.x - j.x, m.z - j.z) < 1.5) {
                    m.t = -1;
                    s.faPenger(2, m.x, bakke(m.x, m.z) + 0.5, m.z);
                }
            for (let i = mynter.length; i--;) if ((mynter[i].t -= dt) < 0) mynter.splice(i, 1);
            if (k.t === 'dod' || ute) {
                if (sekk.vis) {
                    sekk.vis = 0;
                    r.gi(k.x, k.z, {
                        kobber: 30,
                        ting: R() < 0.12 ? [['gullskaal', 1]] : [['barre', 1]],
                        xp: ['klatre', 24],
                    });
                    gjor(s.sp, 'skattetusse');
                }
                return !mynter.length;
            }
            if (['jag', 'varsel', 'slag', 'let', 'hjem', 'pust'].includes(k.t)) k.t = 'ro';
            hjemHer(k);
            k.sint = 0;
            if (k.liv < liv) {
                liv = k.liv;
                for (let i = 0; i < 4; i++)
                    mynter.push({ x: k.x + R() * 3 - 1.5, z: k.z + R() * 3 - 1.5, t: 14 });
            }
            if (!sett) {
                // Den sitter og teller, til den får øye på deg.
                k.vei = null;
                k.mx = k.x;
                k.mz = k.z;
                if ((ro -= dt) < 0) {
                    ro = 1.5;
                    lyd('mynt', Math.max(0, 0.5 - d / 60));
                    r.si(
                        { x: k.x, y: r.y, z: k.z },
                        velg(['Én til meg …', 'To til meg …', 'Tre til meg …']),
                        1.4,
                        2.4
                    );
                }
                if (d > (r.stille ? 6 : 15)) return false;
                sett = 0.01;
                s.tall.vis('!', k.x, r.y + 2.8, k.z, 'utrop', 1.5);
                r.lyd('fnis', k.x, k.z, 1, 80);
            }
            sett += dt;
            // Løper fra deg i sikksakk og mister mynter på veien.
            const v = Math.atan2(k.x - j.x, k.z - j.z) + Math.sin(sett * 1.7) * 0.75;
            let ut = v;
            for (const q of [0, 0.7, -0.7, 1.4, -1.4, 2.2])
                if (r.fri(k.x + Math.sin(v + q) * 6, k.z + Math.cos(v + q) * 6)) {
                    ut = v + q;
                    break;
                }
            k.vei = {
                x: k.x + Math.sin(ut) * 8,
                z: k.z + Math.cos(ut) * 8,
                fart: d < 14 ? 1.5 : 1.1,
            };
            if ((dropp -= dt) < 0 && mynter.length < 16) {
                dropp = 0.9;
                mynter.push({ x: k.x, z: k.z, t: 16 });
            }
            if (sett < 32 && d < 60) return false;
            // Den graver seg ned og er borte.
            r.lyd('fnis', k.x, k.z, 1, 80);
            s.effekter.sprut(k.x, bakke(k.x, k.z) + 0.3, k.z, 26, ['#8a7a62', '#cbb68f'], {
                fart: 4,
                opp: 6,
                s: 0.24,
            });
            sekk.vis = 0;
            s.fiender.fjern([k]);
            return false;
        },
        tegn: () => {
            for (const m of mynter)
                r.l.mynt(m.x, bakke(m.x, m.z) + 0.35 + Math.sin(r.tid * 4 + m.x) * 0.06, m.z);
        },
    };
};

export const MONSTERSCENER: Record<string, Scene> = {
    tyvene: { plass: 4, langt: [40, 56], lag: tyvene },
    sporene: { plass: 5, langt: [54, 70], lag: sporene },
    jakten: { plass: 5, langt: [26, 36], lag: jakten },
    sauetroll: { plass: 5, langt: [38, 52], lag: sauetroll },
    krigen: { plass: 7, langt: [44, 58], lag: krigen },
    skattetusse: { plass: 3, langt: [30, 44], lag: skattetusse },
};
