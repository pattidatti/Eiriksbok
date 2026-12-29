// Scener med folk: den som sitter fast under et tre, bålet noen nettopp gikk fra, og kjøpmannen som
// roper om hjelp. Alle trenger deg, og alle har noe å gi.

import { lyd } from '../lyd';
import { bakke, veiVed } from '../regler/kart';
import { gjor, maksLiv } from '../regler/spiller';
import { MAT, antall, ta, type Tingen } from '../regler/ting';
import { erTre } from '../scene/natur';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random,
    velg = <X>(l: X[]) => l[Math.floor(R() * l.length)];

/* ---------- treet som falt ---------- */
const treet: Scene['lag'] = (r) => {
    const s = r.s,
        v = R() * 6.28,
        // Ligger det et tre i nærheten, faller det på ordentlig. Du hører det før du ser det.
        t = [...s.natur.naert(r.x, r.z, 16)].find((q) => erTre(q.slag));
    if (t) s.natur.fell(t, v, s.naa + 300);
    r.lyd('knekk', r.x, r.z, 1, 160);
    setTimeout(() => {
        r.lyd('trinn', r.x, r.z, 0.9, 170);
        s.funn.dyr.letterFra(r.x, r.y + 5, r.z, 8);
        r.lyd('vinger', r.x, r.z, 0.8, 110);
    }, 1300);
    const stokk = r.legg('stokk', r.x, r.z, { r: v, vis: 0 }),
        f = r.person('snekker', r.x + Math.sin(v) * 0.9, r.z + Math.cos(v) * 0.9, v);
    f.ned = 1;
    let rop = 2.4,
        loft = 0,
        fri = 0,
        hakk = false;
    const hjelp = (n: number) => {
        loft += n;
        lyd('knak', 0.6);
        s.kamera.stot(0.06);
        s.effekter.sprut(r.x, r.y + 0.8, r.z, 8, ['#f0d2a0', '#8a5d38'], { fart: 3, opp: 4 });
        if (loft >= 3 && !fri) {
            fri = 0.01;
            r.si(f, 'Takk! Jeg trodde jeg skulle bli her i natt.', 3.6);
            r.gi(f.x, f.z, { kobber: 14, ting: [['tre', 6]], xp: ['hogge', 24] });
            gjor(s.sp, 'reddet');
        }
    };
    return {
        steg(dt) {
            stokk.vis = Math.min(1, Math.max(0, (r.tid - 1) * 4));
            if (fri) {
                fri += dt;
                stokk.rz = Math.min(0.5, fri) * 0.2;
                stokk.x += Math.cos(v) * dt * Math.max(0, 0.8 - fri) * 2;
                f.ned = Math.max(0, 1 - fri * 1.4);
                if (fri > 1) {
                    r.staa(f, dt, s.jeg);
                    f.gjor = 'vinke';
                }
                return fri > 6;
            }
            f.y = r.y;
            stokk.y = r.y + 0.12 * loft + Math.max(0, Math.sin(r.tid * 9)) * 0.03 * (loft ? 1 : 0);
            // Å hogge på stokken virker også.
            const slaar = s.jeg.slag >= 0.3 && r.naer() < 3.2;
            if (slaar && !hakk) hjelp(1);
            hakk = slaar;
            if ((rop -= dt) < 0) {
                rop = 5 + R() * 3;
                r.lyd('rop', f.x, f.z, 1, 110);
                r.si(f, velg(['Hjelp! Her!', 'Jeg sitter fast!', 'Er det noen der?']), 2.4, 1.5);
            }
            return false;
        },
        bruk: () => (!fri && r.naer() < 3 ? { tekst: 'Løft stokken', gjor: () => hjelp(1) } : null),
    };
};

/* ---------- bålet noen nettopp gikk fra ---------- */
const baalet: Scene['lag'] = (r) => {
    const s = r.s,
        b = r.tenn(r.x, r.z, 0.95, false),
        v = r.r + (R() - 0.5) * 2.2,
        lang = 24 + R() * 10,
        ex = r.x + Math.sin(v) * lang,
        ez = r.z + Math.cos(v) * lang;
    if (!r.fri(ex, ez) || Math.abs(bakke(ex, ez) - r.y) > 7) return null;
    r.legg('ferdsel', r.x, r.z, { r: R() * 6 });
    // Fotsporene viser hvor eieren gikk.
    for (let i = 2; i < lang / 0.85; i++) {
        const u = i * 0.85,
            sving = Math.sin(u * 0.22) * 1.6,
            side = (i % 2 ? 1 : -1) * 0.18 + sving;
        r.legg(
            'folkespor',
            r.x + Math.sin(v) * u + Math.cos(v) * side,
            r.z + Math.cos(v) * u - Math.sin(v) * side,
            { r: v, s: 1.35 }
        );
    }
    for (const t of r.ting) if (t.navn === 'folkespor') t.y += 0.05;
    const sekk = r.legg('lossekk', ex, ez, { r: R() * 6 }),
        kommer = R() < 0.5;
    let spist = false,
        tatt = false,
        eier: ReturnType<Rom['person']> | null = null,
        snakket = 0,
        lenge = 0;
    return {
        steg(dt) {
            const d = r.naer();
            if (b.brenner && d < 5) {
                lenge += dt;
                s.sp.liv = Math.min(maksLiv(s.sp), s.sp.liv + dt * 6);
            }
            if (b.brenner && kommer && !eier && lenge > 5 && !tatt) {
                eier = r.person('noen', ex, ez, v + Math.PI);
                sekk.vis = 0;
            }
            if (eier) {
                const e = Math.hypot(eier.x - r.x, eier.z - r.z);
                if (e > 2.4) r.gaa(eier, r.x, r.z, 2.6, dt);
                else {
                    r.staa(eier, dt, s.jeg);
                    snakket += dt;
                    if (snakket - dt <= 0.2 && snakket > 0.2)
                        r.si(eier, 'Du fikk fyr på det igjen! Sett deg.', 3.4);
                    if (snakket - dt <= 4 && snakket > 4) {
                        r.si(eier, 'Ta dette. Det er kaldt her ute om natta.', 3.4);
                        r.gi(eier.x, eier.z, {
                            kobber: 9,
                            ting: [[velg<Tingen>(['ild', 'stek', 'royk']), 2]],
                            xp: ['koke', 14],
                        });
                    }
                    eier.gjor = snakket > 7 ? 'sitte' : null;
                    if (snakket > 9) return true;
                }
            }
            return (tatt && r.naer() > 40) || (tatt && spist && r.tid > 30);
        },
        bruk: () => {
            if (!tatt && !eier && r.naer(ex, ez) < 2.2)
                return {
                    tekst: 'Ta den glemte sekken',
                    gjor: () => {
                        tatt = true;
                        sekk.vis = 0;
                        r.gi(ex, ez, {
                            kobber: 10,
                            ting: [[velg<Tingen>(['krukke', 'tau', 'olje', 'suppe']), 1]],
                            xp: ['klatre', 14],
                        });
                    },
                };
            if (r.naer() > 2.6) return null;
            if (!b.brenner)
                return {
                    tekst: 'Blås liv i bålet',
                    gjor: () => {
                        b.brenner = true;
                        lyd('brann', 0.7);
                        s.effekter.sprut(r.x, r.y + 0.4, r.z, 20, ['#ffb63c', '#ff7a2e'], {
                            fart: 2,
                            opp: 5,
                            s: 0.16,
                            g: 1,
                            liv: 1.2,
                            glo: true,
                        });
                    },
                };
            if (!spist)
                return {
                    tekst: 'Spis av gryta',
                    gjor: () => {
                        spist = true;
                        lyd('spis');
                        s.jeg.spiser = 1;
                        s.sp.liv = Math.min(maksLiv(s.sp), s.sp.liv + 40);
                        s.kropp.pust = 1e9;
                        s.gaXp('koke', 8);
                        s.tavle.endret();
                    },
                };
            return null;
        },
    };
};

/* ---------- kjøpmannen som blir overfalt ---------- */
const overfallet: Scene['lag'] = (r) => {
    const s = r.s,
        langs = (() => {
            const e = veiVed(r.x, r.z).d,
                a = veiVed(r.x + 4, r.z).d - e,
                b = veiVed(r.x, r.z + 4).d - e;
            return Math.atan2(-b, a) + (R() < 0.5 ? 0 : Math.PI);
        })(),
        f = r.person('kusk', r.x + 1.6, r.z, langs),
        [vx, vz] = [r.x - Math.sin(langs) * 1.4, r.z - Math.cos(langs) * 1.4];
    r.legg('vogn', vx, vz, { r: langs, rz: 0.13 });
    r.legg('kasse', r.x + Math.cos(langs) * 2.1, r.z - Math.sin(langs) * 2.1, {
        r: 1,
        rx: 1.57,
        s: 0.85,
    });
    r.legg('tonne', r.x - Math.cos(langs) * 2.6, r.z + Math.sin(langs) * 1.6, { r: 2 });
    let liv = 60,
        fri = 0,
        slutt: 'reddet' | 'tapt' | null = null,
        t = 0,
        rop = 0.4;
    const n = r.l.utetid > 1500 ? 4 : 3,
        mal = r.maal(f, 'tusser', (skade, k) => {
            liv -= skade * 0.55;
            f.blink = 0.14;
            lyd('au', Math.max(0, 0.7 - r.naer() / 60));
            f.x += Math.sin(k.r) * 0.3;
            f.z += Math.cos(k.r) * 0.3;
        }),
        tusser = Array.from({ length: n }, (_, i) => {
            const a = (i / n) * 6.28;
            return r.monster('tusse', r.x + Math.sin(a) * 4.4, r.z + Math.cos(a) * 4.4, {
                lag: 'tusser',
                vaken: 0.55,
            });
        }),
        ferdig = (hvordan: 'reddet' | 'tapt') => {
            slutt = hvordan;
            t = 0;
            mal.skjult = true;
            for (const k of tusser) k.vaken = 1;
        };
    return {
        sted: () => f,
        steg(dt) {
            t += dt;
            mal.x = f.x;
            mal.z = f.z;
            const lever = r.levende;
            if (slutt === 'tapt') {
                r.gaa(f, f.x + Math.sin(langs) * 20, f.z + Math.cos(langs) * 20, 4.6, dt);
                return t > 5;
            }
            if (slutt) {
                const d = r.naer(f.x, f.z);
                if (d > 3.2 && t < 9) r.gaa(f, s.jeg.x, s.jeg.z, 2.4, dt);
                else r.staa(f, dt, s.jeg);
                if (d < 5 && !fri) {
                    fri = -1;
                    r.si(
                        f,
                        velg(['Du reddet både meg og lasset!', 'Uten deg hadde de tatt alt.']),
                        3.4
                    );
                    r.gi(f.x, f.z, {
                        kobber: 22,
                        ting: [[velg<Tingen>(['stek', 'ild', 'royk', 'barre', 'suppe']), 2]],
                        xp: ['slaas', 28],
                    });
                    gjor(s.sp, 'reddet');
                    f.gjor = 'vinke';
                }
                return t > 11;
            }
            // De danser rundt vogna og plukker ned ting.
            tusser.forEach((k, i) => {
                const a = r.tid * 0.5 + (i / n) * 6.28;
                k.vei = { x: r.x + Math.sin(a) * 2.6, z: r.z + Math.cos(a) * 2.6, fart: 0.6 };
                k.hx = k.x;
                k.hz = k.z;
            });
            r.staa(f, dt, lever[0]);
            f.kvetsj = Math.max(f.kvetsj, 0.12);
            if ((rop -= dt) < 0) {
                rop = 3.4 + R() * 2;
                r.lyd('rop', f.x, f.z, 1, 130);
                r.si(f, velg(['Hjelp! Tyver!', 'Slipp lasset mitt!', 'Noen! Vær så snill!']), 2.2);
            }
            if (!lever.length) ferdig('reddet');
            // Er alle opptatt med noe annet, stikker han av med lasset. Åte og røyk virker like godt som sverd.
            const opptatt = lever.every(
                (k) => ['aate', 'spis', 'nede', 'let'].includes(k.t) || k.blind > 0 || k.brenner > 0
            );
            fri = opptatt && lever.length ? fri + dt : 0;
            if (fri > 1.6) {
                r.si(f, 'Nå! Løp!', 2);
                fri = 0;
                ferdig('reddet');
            } else if (liv <= 0) {
                r.si(f, 'Ta det! Ta alt sammen!', 2.6);
                ferdig('tapt');
            }
            return false;
        },
        bruk: () => {
            const pris = 12;
            if (
                slutt ||
                r.naer(f.x, f.z) > 7 ||
                s.sp.penger < pris ||
                r.levende.some((k) => k.sint > 0)
            )
                return null;
            return {
                tekst: `Betal tussene ${pris} kobber`,
                gjor: () => {
                    s.sp.penger -= pris;
                    lyd('mynt');
                    r.lyd('fnis', r.x, r.z, 1, 60);
                    for (const k of tusser) {
                        k.vaken = 0;
                        k.lag = undefined;
                        const a = Math.atan2(k.x - s.jeg.x, k.z - s.jeg.z);
                        k.t = 'ro';
                        k.hx = k.x + Math.sin(a) * 40;
                        k.hz = k.z + Math.cos(a) * 40;
                        k.vei = { x: k.hx, z: k.hz, fart: 1.1 };
                    }
                    slutt = 'reddet';
                    t = 0;
                    mal.skjult = true;
                    s.tavle.endret();
                },
            };
        },
    };
};

/* ---------- kramkaren ---------- */
const PREMIER: [sjanse: number, tekst: string, ting: [Tingen, number][], kobber: number][] = [
    [0.05, 'Gullskåla! Den har jeg båret på i ti år!', [['gullskaal', 1]], 0],
    [0.2, 'Ild på krukke. Pek den vekk fra skjegget.', [['ild', 2]], 0],
    [0.17, 'Røyk! Når du helst vil være et annet sted.', [['royk', 2]], 0],
    [0.17, 'Åte. Lukter vondt, virker godt.', [['aate', 2]], 0],
    [0.16, 'Varm suppe. Spis mens du kan.', [['suppe', 1]], 0],
    [0.13, 'Mynter! Det var ikke meningen.', [], 13],
    [0.12, 'En krukke uten noe i. Beklager.', [['krukke', 1]], 0],
];
const kramkaren: Scene['lag'] = (r) => {
    const s = r.s,
        a = r.r + Math.PI,
        f = r.person('marked', r.x, r.z, a);
    f.gjor = 'sitte';
    r.legg('teppe', r.x + Math.sin(a) * 1.5, r.z + Math.cos(a) * 1.5, { r: a });
    r.legg('lanterne', r.x + Math.cos(a) * 1.2, r.z - Math.sin(a) * 1.2, { s: 1.5 });
    r.legg('sekk', r.x - Math.cos(a) * 1.3, r.z + Math.sin(a) * 1.3, { r: 1.2, s: 1.2 });
    const b = r.tenn(...r.ved(1.6, 2.6), 0.75);
    let trukket = 0,
        hilst = false,
        sang = 1;
    return {
        steg(dt) {
            r.staa(f, dt, r.naer() < 14 ? s.jeg : undefined);
            if ((sang -= dt) < 0) {
                sang = 6 + R() * 4;
                r.lyd('bjelle', r.x, r.z, 0.7, 70);
            }
            if (!hilst && r.naer() < 8) {
                hilst = true;
                r.si(f, 'Trekk en lapp! Den første er gratis.', 3.6, 1.9);
            }
            if (r.naer(b.x, b.z) < 5) s.sp.liv = Math.min(maksLiv(s.sp), s.sp.liv + dt * 6);
            return trukket >= 4 && r.naer() > 30;
        },
        bruk: () => {
            if (r.naer() > 3.6 || trukket >= 4) return null;
            const pris = trukket ? 2 + trukket * 2 : 0;
            return {
                tekst: pris ? `Trekk en lapp til (${pris} kobber)` : 'Trekk en lapp',
                gjor: () => {
                    if (s.sp.penger < pris) {
                        lyd('nei');
                        r.si(f, 'Kom igjen når du har mynter.', 2.4, 1.9);
                        return;
                    }
                    s.sp.penger -= pris;
                    trukket++;
                    let q = R();
                    const [, tekst, ting, kobber] =
                        PREMIER.find(([v]) => (q -= v) < 0) ?? PREMIER[1];
                    r.si(f, tekst, 3.4, 1.9);
                    r.gi(f.x + Math.sin(a), f.z + Math.cos(a), { ting, kobber });
                    if (trukket === 4)
                        setTimeout(() => r.si(f, 'Nå må jeg ha noe igjen å selge!', 3, 1.9), 2600);
                },
            };
        },
    };
};

/* ---------- den gamle vandreren ---------- */
const vandreren: Scene['lag'] = (r) => {
    const s = r.s,
        f = r.person('vert', r.x, r.z, r.r + Math.PI);
    f.gjor = 'sitte';
    r.legg('stokk', ...r.ved(0.8, 0.6), { r: r.r + 1.57, s: 0.62 });
    r.legg('lossekk', ...r.ved(-0.3, 1.7));
    let t = -1,
        hilst = false;
    const mat = () =>
            MAT.map(([m]) => m).find((m) => antall(s.sp.sekk, m)) ??
            (['fisk', 'kjott'] as Tingen[]).find((m) => antall(s.sp.sekk, m)),
        pek = () => {
            const m = r.l.visVei(f.x, f.y + 1.6, f.z);
            r.si(f, m ? `${m} er rart. Følg lyset!` : 'Du har sett mer av landet enn meg.', 4, 1.9);
        };
    return {
        steg(dt) {
            r.staa(f, dt, r.naer() < 12 ? s.jeg : undefined);
            if (!hilst && r.naer() < 8) {
                hilst = true;
                r.si(f, 'Føttene er slitne, og magen er tom.', 3.4, 1.9);
            }
            if (t < 0) return false;
            t += dt;
            if (t > 2.4 && t - dt <= 2.4) pek();
            return t > 9;
        },
        bruk: () => {
            if (t >= 0 || r.naer() > 2.8) return null;
            const m = mat();
            return m
                ? {
                      tekst: 'Del maten din',
                      gjor: () => {
                          ta(s.sp.sekk, m);
                          t = 0;
                          f.spiser = 1;
                          lyd('spis');
                          r.si(f, 'Du er snill. Ta dette, jeg har for mye å bære.', 2.6, 1.9);
                          r.gi(f.x, f.z, { kobber: 16, ting: [['tau', 1]], xp: ['koke', 20] });
                      },
                  }
                : {
                      tekst: 'Spør om veien',
                      gjor: () => {
                          t = 2.3;
                          lyd('klikk');
                      },
                  };
        },
    };
};

export const FOLKESCENER: Record<string, Scene> = {
    treet: { plass: 4, langt: [44, 60], lag: treet },
    baalet: { plass: 4, langt: [38, 54], lag: baalet },
    overfallet: { plass: 5, langt: [44, 62], lag: overfallet },
    kramkaren: { plass: 4, langt: [36, 52], lag: kramkaren },
    vandreren: { plass: 3, langt: [34, 48], lag: vandreren },
};
