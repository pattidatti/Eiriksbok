// Scener med monstre som holder på med sitt: tyver som krangler, et troll med en sau under armen,
// ulver på jakt. Alle kan løses på flere måter: slåss, snik deg inn, bruk krukkene, eller bare vent.
// Hva monstrene gjør, står i regler/manus.ts. Her er det dere ser og hører rundt dem.

import { lyd } from '../lyd';
import { enSom, stedstall } from '../regler/byfolk';
import { bakke } from '../regler/kart';
import { jaktet } from '../regler/manus';
import { gjor, maksLiv } from '../regler/spiller';
import type { Tingen } from '../regler/ting';
import { navngi } from '../scene/navnelapper';
import { Sovende } from '../sovende';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random,
    velg = <X>(l: X[], r = R) => l[Math.floor(r() * l.length)];

/* ---------- tyvene som krangler ---------- */
const tyvene: Scene['lag'] = (r) => {
    const s = r.s,
        kiste = r.legg('kiste', r.x, r.z, { r: r.R() * 6 });
    let snakk = 1,
        tatt = 0,
        krig = false;
    return {
        steg(dt) {
            const lever = r.levende;
            if (tatt) {
                tatt += dt;
                if (r.tomt) return true;
                if (!lever.some(jaktet) && r.naer() > 32) {
                    s.tavle.si('De så aldri hvem det var.', 'god');
                    s.gaXp('klatre', 5);
                    return true;
                }
                return tatt > 45;
            }
            kiste.rz = lever.length > 1 && !krig ? Math.sin(r.tid * 13) * 0.06 : 0;
            if (r.m.fase === 1 && !krig) {
                krig = true;
                r.si({ x: r.x, y: r.y, z: r.z }, 'NÅ ER DET NOK!', 2, 3);
            }
            if (!krig && lever.length > 1 && lever.every((k) => k.t === 'ro'))
                if ((snakk -= dt) < 0) {
                    // De samme ordene hos alle som hører på.
                    snakk = 1.7 + r.R();
                    const k = velg(lever, r.R);
                    r.lyd(R() < 0.5 ? 'fnis' : 'knurr', k.x, k.z, 0.7, 65);
                    r.si(
                        { x: k.x, y: bakke(k.x, k.z), z: k.z },
                        velg(
                            [
                                'Min!',
                                'Nei, min!',
                                'Jeg så den først!',
                                'Slipp!',
                                'Du bærer. Jeg bestemmer.',
                                'Tyv!',
                            ],
                            r.R
                        ),
                        1.7,
                        2.5
                    );
                }
            return r.tomt && r.naer() > 60;
        },
        valg() {
            if (tatt) return;
            tatt = 0.01;
            kiste.vis = 0;
            lyd('kiste');
            r.gi(r.x, r.z, {
                kobber: 24,
                ting: [[velg<Tingen>(['ild', 'olje', 'barre', 'silke']), 2]],
            });
        },
        bruk: () =>
            !tatt && r.naer() < 3.2
                ? {
                      tekst: r.levende.length ? 'Snapp kista' : 'Åpne kista',
                      gjor: () => r.velg('kiste'),
                  }
                : null,
    };
};

/* ---------- sporene til et bol ---------- */
const sporene: Scene['lag'] = (r) => {
    const s = r.s,
        // Sporene begynner sytten meter foran den som så dem først.
        l = 34,
        [fx, fz] = r.ved(-l),
        n = Math.floor(l / 2.1);
    for (let i = 0; i < n; i++) {
        const u = i / n,
            sving = Math.sin(u * 7) * 3.2 * (1 - u),
            side = (i % 2 ? 1 : -1) * 0.6 + sving,
            x = fx + (r.x - fx) * u + Math.cos(r.r) * side,
            z = fz + (r.z - fz) * u - Math.sin(r.r) * side;
        if (r.fri(x, z)) r.legg('trollspor', x, z, { r: r.r, s: 1.15, y: bakke(x, z) + 0.05 });
    }
    const [kx, kz] = r.ved(1.8, 2.3),
        kiste = r.legg('kiste', kx, kz, { r: r.r + 2.6 });
    r.legg('knokler', ...r.ved(-1.6, -2.6), { r: 1 });
    r.legg('knokler', ...r.ved(3, -1.6), { r: 3.4, s: 0.8 });
    const sovende = new Sovende(s);
    let vaaken = false,
        zz = 0.5,
        tatt = false;
    return {
        steg(dt) {
            if (r.tomt) return tatt || r.naer() > 60;
            const l = r.levende;
            if (r.m.fase) {
                if (!vaaken) {
                    vaaken = true;
                    for (const k of l) {
                        s.tall.vis('!', k.x, r.y + 4, k.z, 'utrop', 1.6);
                        r.lyd('stonn', k.x, k.z, 1, 90);
                    }
                }
                return tatt && !l.some(jaktet) && r.naer() > 34;
            }
            const d = r.naer();
            if (l.length && sovende.steg(dt, l[0], r.l.folk, r.m.d[0]) && (zz -= dt) < 0) {
                zz = 2.6;
                r.lyd('stonn', r.x, r.z, 0.45, 60);
                for (const k of l) s.tall.vis('Zzz', k.x, r.y + 2.6, k.z, 'ord', 1.1, 2);
            }
            if (tatt && d > 24) {
                s.tavle.si('Det sover fortsatt.', 'god');
                s.gaXp('klatre', 6);
                return true;
            }
            return false;
        },
        valg() {
            if (tatt) return;
            tatt = true;
            kiste.vis = 0;
            s.vendMot({ x: kx, z: kz });
            // Et troll samler på det som skinner. Den som tør å ta det, skal merke det.
            r.gi(kx, kz, {
                kobber: 60,
                ting: [
                    ['gullskaal', 1],
                    ['suppe', 2],
                    [velg<Tingen>(['ild', 'olje', 'is']), 3],
                ],
            });
            s.hjertestein('skogtroll');
        },
        bruk: () =>
            !tatt && r.naer(kx, kz) < 3.4
                ? {
                      tekst: vaaken ? 'Åpne kista' : 'Åpne kista stille',
                      gjor: () => r.velg('kiste'),
                  }
                : null,
    };
};

/* ---------- jakten: ulver etter en hjort ---------- */
const jakten: Scene['lag'] = (r) => {
    const s = r.s,
        { m } = r;
    let hjort: ReturnType<Rom['dyret']> | null = null,
        liv = 46,
        fri = 0;
    return {
        sted: () => hjort ?? r,
        steg(dt) {
            const { d, fase } = m;
            // Plassen til hjorten kommer fra manuset.
            if (d.length < 5) return false;
            if (!hjort) {
                liv = d[2];
                r.lyd('ul', ...r.ved(4, d[4] * 34), 0.9, 150);
            }
            const h = (hjort ??= r.dyret('hjort', d[0], d[1], 1.2));
            if (d[2] < liv) {
                liv = d[2];
                r.lyd('brol', h.x, h.z, 0.7, 80);
                s.effekter.sprut(h.x, h.y + 1.2, h.z, 6, ['#ffffff', '#d8c8a8'], {
                    fart: 3,
                    opp: 3,
                    s: 0.13,
                    liv: 0.4,
                });
            }
            if (fase === 2) {
                h.ligger = Math.min(1, m.ft * 3);
                r.lop(h, h.x, h.z, 0);
                return m.over;
            }
            if (fase === 1) {
                // Den stopper, ser på deg og bøyer hodet.
                fri += dt;
                r.lop(h, s.jeg.x, s.jeg.z, fri < 1 && r.naer(h.x, h.z) > 9 ? 4 : 0);
                h.r += Math.sin(Math.atan2(s.jeg.x - h.x, s.jeg.z - h.z) - h.r) * dt * 5;
                if (h.manus) h.manus.nikk = fri > 1.4 && fri < 3 ? 1.3 : 0;
                if (fri > 2 && fri - dt <= 2 && r.naer(h.x, h.z) < 60) {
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
            // Den løper dit manuset sier. Er den langt fra, tar den igjen litt og litt.
            const e = Math.hypot(d[0] - h.x, d[1] - h.z),
                q = Math.min(1, dt * (e > 6 ? 3 : 1.2));
            r.lop(h, d[0] + (d[0] - h.x) * 3, d[1] + (d[1] - h.z) * 3, d[2] < 20 ? 4.3 : 6);
            h.x += (d[0] - h.x) * q;
            h.z += (d[1] - h.z) * q;
            return !!m.over;
        },
    };
};

/* ---------- trollet med sauen ---------- */
const sauetroll: Scene['lag'] = (r) => {
    const s = r.s,
        sau = r.legg('sau', r.x, r.z);
    let braek = 0.3,
        t = 0,
        dyr: ReturnType<Rom['dyret']> | null = null,
        gjeter: ReturnType<Rom['person']> | null = null,
        takk = 0,
        sist = { x: r.x, z: r.z };
    const slipp = () => {
        if (dyr) return;
        sau.vis = 0;
        dyr = r.dyret('sau', sau.x, sau.z, 1);
        r.lyd('braek', sau.x, sau.z, 1, 70);
        const a = Math.atan2(sau.x - sist.x, sau.z - sist.z);
        gjeter = r.person('noen', sau.x + Math.sin(a) * 34, sau.z + Math.cos(a) * 34, a + Math.PI);
        navngi(gjeter, enSom(gjeter.hode, stedstall(r.x, r.z), 'Gjeter'));
    };
    return {
        sted: () => dyr ?? sist,
        steg(dt) {
            const k = r.k(0);
            if (k) sist = k;
            if (!dyr) {
                // Sauen henger under armen og spreller.
                if (k) {
                    const c = Math.cos(k.r),
                        n = Math.sin(k.r);
                    sau.x = k.x + c * 1.35 + n * 0.5;
                    sau.z = k.z - n * 1.35 + c * 0.5;
                    sau.y = bakke(k.x, k.z) + 2.25 + Math.sin(r.tid * 6) * 0.08;
                    sau.r = k.r;
                    sau.rz = Math.sin(r.tid * 17) * 0.14;
                    sau.rx = Math.sin(r.tid * 11) * 0.12;
                    if ((braek -= dt) < 0) {
                        braek = 1.6 + R() * 1.6;
                        r.lyd('braek', k.x, k.z, 1, 100);
                    }
                }
                if (r.m.fase === 1) slipp();
                // Trollet gikk sin vei med sauen.
                return !!r.m.over && !dyr;
            }
            t += dt;
            const g = gjeter!;
            if (takk) {
                takk += dt;
                r.staa(g, dt, s.jeg);
                r.lop(dyr, g.x + 1, g.z, 0);
                return takk > 5;
            }
            // Sauen løper etter den nærmeste av dere til gjeteren kommer.
            const j = r.naermest(dyr.x, dyr.z),
                d = Math.hypot(j.x - dyr.x, j.z - dyr.z);
            r.lop(dyr, j.x, j.z, d > 3 ? Math.min(6.4, 2 + d * 0.5) : 0);
            const e = Math.hypot(g.x - j.x, g.z - j.z);
            if (e > 4) r.gaa(g, j.x, j.z, 5.2, dt);
            else if (!k || !jaktet(k)) {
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
        valg: slipp,
        bruk: () => {
            const k = r.k(0);
            return !dyr &&
                !r.m.over &&
                k &&
                k.t !== 'dod' &&
                r.naer(k.x, k.z) < 3.2 &&
                r.bakfra(k) > 1.4 &&
                !jaktet(k)
                ? { tekst: 'Dra løs sauen', gjor: () => r.velg('dra') }
                : null;
        },
    };
};

/* ---------- krigen mellom ulver og tusser ---------- */
const krigen: Scene['lag'] = (r) => {
    const sekk = r.legg('lossekk', r.x, r.z, { s: 1.4 });
    let ul = 0.4,
        tatt = false;
    return {
        steg(dt) {
            const l = r.levende;
            if (l.length > 1 && (ul -= dt) < 0) {
                ul = 2 + R() * 2;
                const k = velg(l);
                r.lyd(k.dyr === 'ulv' ? 'knurr' : 'fnis', k.x, k.z, 0.9, 90);
            }
            return tatt && (r.tomt || r.naer() > 30);
        },
        valg() {
            if (tatt) return;
            tatt = true;
            sekk.vis = 0;
            r.gi(r.x, r.z, {
                kobber: 18,
                ting: [
                    ['kobbermalm', 2],
                    ['kjott', 2],
                ],
            });
        },
        bruk: () =>
            !tatt && r.naer() < 3.2
                ? { tekst: 'Ta det de slåss om', gjor: () => r.velg('sekk') }
                : null,
    };
};

/* ---------- tussen med skatten ---------- */
const skattetusse: Scene['lag'] = (r) => {
    const s = r.s,
        sekk = r.legg('lossekk', r.x, r.z, { s: 1.25 });
    let sett = false,
        liv = 0,
        dropp = 0,
        ro = 0,
        sist = { x: r.x, z: r.z };
    // Hver av dere ser sine egne mynter, så ingen må slåss om dem.
    const mynter: { x: number; z: number; t: number }[] = [];
    return {
        sted: () => sist,
        steg(dt) {
            const j = s.jeg,
                k = r.k(0),
                { fase } = r.m;
            // Myntene du løper over, er dine.
            for (const m of mynter)
                if (Math.hypot(m.x - j.x, m.z - j.z) < 1.5) {
                    m.t = -1;
                    s.faPenger(2, m.x, bakke(m.x, m.z) + 0.5, m.z);
                }
            for (let i = mynter.length; i--;) if ((mynter[i].t -= dt) < 0) mynter.splice(i, 1);
            if (k && k.t !== 'dod') {
                sist = k;
                sekk.x = k.x - Math.sin(k.r) * 0.5;
                sekk.z = k.z - Math.cos(k.r) * 0.5;
                sekk.y = bakke(k.x, k.z) + 0.8 + Math.abs(Math.sin(r.tid * 12)) * 0.12 * k.fart;
                sekk.r = k.r;
                if (k.liv < liv)
                    for (let i = 0; i < 4; i++)
                        mynter.push({ x: k.x + R() * 3 - 1.5, z: k.z + R() * 3 - 1.5, t: 14 });
                liv = k.liv;
            }
            if (fase === 2) {
                // Den gravde seg ned og er borte.
                if (sekk.vis) {
                    sekk.vis = 0;
                    r.lyd('fnis', sist.x, sist.z, 1, 80);
                    s.effekter.sprut(
                        sist.x,
                        bakke(sist.x, sist.z) + 0.3,
                        sist.z,
                        26,
                        ['#8a7a62', '#cbb68f'],
                        { fart: 4, opp: 6, s: 0.24 }
                    );
                }
                return !mynter.length;
            }
            if (r.tomt) {
                if (sekk.vis) {
                    sekk.vis = 0;
                    r.gi(sist.x, sist.z, {
                        kobber: 30,
                        ting: R() < 0.12 ? [['gullskaal', 1]] : [['barre', 1]],
                    });
                    gjor(s.sp, 'skattetusse');
                }
                return !mynter.length;
            }
            if (!k) return !!r.m.over;
            if (!fase) {
                // Den sitter og teller, til den får øye på deg.
                if ((ro -= dt) < 0) {
                    ro = 1.5;
                    lyd('mynt', Math.max(0, 0.5 - r.naer(k.x, k.z) / 60));
                    r.si(
                        { x: k.x, y: r.y, z: k.z },
                        velg(
                            [
                                'Fire, fem, sju … Nei, vent.',
                                'Alt dette er mitt! Mitt!',
                                'En mynt til meg. Og en til meg.',
                            ],
                            r.R
                        ),
                        1.4,
                        2.4
                    );
                }
                return false;
            }
            if (!sett) {
                sett = true;
                s.tall.vis('!', k.x, r.y + 2.8, k.z, 'utrop', 1.5);
                r.lyd('fnis', k.x, k.z, 1, 80);
            }
            // Den mister mynter på veien.
            if ((dropp -= dt) < 0 && mynter.length < 16) {
                dropp = 0.9;
                mynter.push({ x: k.x, z: k.z, t: 16 });
            }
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
