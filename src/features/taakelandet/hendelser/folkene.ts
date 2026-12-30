// Scener med folk: den som sitter fast under et tre, bålet noen nettopp gikk fra, og kjøpmannen som
// roper om hjelp. Alle trenger deg, og alle har noe å gi.

import { lyd } from '../lyd';
import { bakke } from '../regler/kart';
import { veiretning } from '../regler/manus';
import { gjor, maksLiv } from '../regler/spiller';
import { MAT, antall, ta, type Tingen } from '../regler/ting';
import { erTre } from '../scene/natur';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random,
    velg = <X>(l: X[], r = R) => l[Math.floor(r() * l.length)];

/* ---------- treet som falt ---------- */
const treet: Scene['lag'] = (r) => {
    const s = r.s,
        v = r.R() * 6.28,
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
    const lx = f.x + Math.cos(v) * 0.9,
        lz = f.z - Math.sin(v) * 0.9;
    // Lykta henger på staven i bakken ved siden av, så den synes over stokken og greinene.
    const ly = bakke(lx, lz) + 2.1;
    r.legg('stav', lx, lz, { r: v });
    r.legg('lanterne', lx + Math.sin(v) * 0.42, lz + Math.cos(v) * 0.42, { s: 2, y: ly - 0.42 });
    let rop = 2.4,
        sist = r.naer(),
        loft = 0,
        fri = 0,
        /** Fra 1 til 0 rett etter et løft. Da spretter stokken opp og faller litt ned igjen. */
        dytt = 0,
        hakk = false;
    const hjelp = () => {
        loft++;
        dytt = 1;
        lyd('knak', 0.6);
        s.kamera.stot(0.06);
        s.effekter.sprut(r.x, r.y + 0.8, r.z, 8, ['#f0d2a0', '#8a5d38'], { fart: 3, opp: 4 });
        if (loft >= 3 && !fri) {
            fri = 0.01;
            r.si(f, 'Takk! Jeg trodde jeg skulle bli her i natt.', 3.6);
            r.gi(f.x, f.z, { kobber: 14, ting: [['tre', 6]], xp: ['hogge', 24] });
            gjor(s.sp, 'reddet');
        } else if (!fri) {
            // Hvert løft får et svar, så du vet at det nytter.
            r.si(f, loft < 2 ? 'Den rører seg! Løft igjen!' : 'Nesten! Én gang til!', 2.4);
            rop = 4.4;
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
            dytt = Math.max(0, dytt - dt * 1.6);
            stokk.rz = Math.sin(dytt * 9) * 0.07 * dytt;
            stokk.y =
                r.y +
                0.16 * loft +
                Math.sin(dytt * Math.PI) * 0.45 +
                Math.max(0, Math.sin(r.tid * 9)) * 0.03 * (loft ? 1 : 0);
            // Å hogge på stokken virker også.
            const slaar = s.jeg.slag >= 0.3 && r.naer() < 3.2;
            if (slaar && !hakk) r.velg('loft');
            hakk = slaar;
            if ((rop -= dt) < 0) {
                // Ropene sier om du går riktig vei: «Ja!» når du kommer nærmere, «Nei!» når du går feil.
                const d = r.naer(),
                    l =
                        d < 9
                            ? ['Her nede! Løft stokken!', 'Under stokken! Løft!']
                            : d < sist - 4
                              ? ['Ja! Den veien!', 'Jeg hører deg! Kom!']
                              : d > sist + 4
                                ? ['Nei! Andre veien!', 'Ikke gå! Her borte!']
                                : ['Hjelp! Her!', 'Jeg sitter fast!', 'Ser du lykta mi?'];
                sist = d;
                rop = d < 60 ? 4.4 : 7;
                r.rop(f, velg(l), 3.2, 3.1);
            }
            return false;
        },
        valg: hjelp,
        tegn() {
            if (!fri) r.blinklykt(lx + Math.sin(v) * 0.42, ly, lz + Math.cos(v) * 0.42);
        },
        bruk: () =>
            !fri && r.naer() < 3
                ? {
                      tekst: ['Løft stokken', 'Løft igjen', 'Løft én gang til'][Math.min(2, loft)],
                      gjor: () => r.velg('loft'),
                  }
                : null,
    };
};

/* ---------- bålet noen nettopp gikk fra ---------- */
const baalet: Scene['lag'] = (r) => {
    const { s, R } = r,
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
            const d = r.noen();
            if (b.brenner && d < 5) lenge += dt;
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
        valg(v) {
            if (v === 'sekk' && !tatt && !eier) {
                tatt = true;
                sekk.vis = 0;
                r.gi(ex, ez, {
                    kobber: 14,
                    ting: [[velg<Tingen>(['krukke', 'tau', 'olje', 'suppe']), 1]],
                });
            }
            if (v !== 'blaas' || b.brenner) return;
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
        bruk: () => {
            if (!tatt && !eier && r.naer(ex, ez) < 2.2)
                return {
                    tekst: 'Ta den glemte sekken',
                    gjor: () => r.velg('sekk'),
                };
            if (r.naer() > 2.6) return null;
            if (!b.brenner)
                return {
                    tekst: 'Blås liv i bålet',
                    gjor: () => r.velg('blaas'),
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
const PRIS = 12,
    overfallet: Scene['lag'] = (r) => {
        const s = r.s,
            { m } = r,
            langs = veiretning(m),
            f = r.person('kusk', r.x + 1.6, r.z, langs),
            [vx, vz] = [r.x - Math.sin(langs) * 1.4, r.z - Math.cos(langs) * 1.4];
        // Lykta henger på vogna.
        const lx = vx + Math.cos(langs) * 1.1,
            lz = vz - Math.sin(langs) * 1.1,
            ly = bakke(vx, vz) + 1.7;
        r.legg('vogn', vx, vz, { r: langs, rz: 0.13 });
        r.legg('kasse', r.x + Math.cos(langs) * 2.1, r.z - Math.sin(langs) * 2.1, {
            r: 1,
            rx: 1.57,
            s: 0.85,
        });
        r.legg('lanterne', lx, lz, { s: 1.7, y: ly });
        r.legg('tonne', r.x - Math.cos(langs) * 2.6, r.z + Math.sin(langs) * 1.6, { r: 2 });
        let liv = 60,
            takket = false,
            slutt = 0,
            t = 0,
            rop = 0.4;
        return {
            sted: () => f,
            steg(dt) {
                t += dt;
                if (m.fase && !slutt) {
                    slutt = m.fase;
                    t = 0;
                    if (slutt === 2) r.si(f, 'Ta det! Ta alt sammen!', 2.6);
                    // De er bare opptatt med noe annet. Da stikker han mens han kan.
                    else if (slutt === 1 && !r.tomt) r.si(f, 'Nå! Løp!', 2);
                }
                if (slutt === 2) {
                    r.gaa(f, f.x + Math.sin(langs) * 20, f.z + Math.cos(langs) * 20, 4.6, dt);
                    return t > 5;
                }
                if (slutt) {
                    const j = r.naermest(f.x, f.z),
                        d = Math.hypot(j.x - f.x, j.z - f.z);
                    if (d > 3.2 && t < 9) r.gaa(f, j.x, j.z, 2.4, dt);
                    else r.staa(f, dt, j);
                    if (d < 5 && !takket) {
                        takket = true;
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
                const [x, z, igjen] = m.d;
                if (igjen !== undefined) {
                    if (igjen < liv) {
                        f.blink = 0.14;
                        lyd('au', Math.max(0, 0.7 - r.naer() / 60));
                    }
                    liv = igjen;
                    f.x += (x - f.x) * Math.min(1, dt * 9);
                    f.z += (z - f.z) * Math.min(1, dt * 9);
                }
                r.staa(f, dt, r.levende[0]);
                f.kvetsj = Math.max(f.kvetsj, 0.12);
                if ((rop -= dt) < 0) {
                    rop = 3.4 + r.R() * 2;
                    r.rop(
                        f,
                        velg(['Hjelp! Tyver!', 'Slipp lasset mitt!', 'Her borte! Hjelp!']),
                        2.4
                    );
                }
                return false;
            },
            tegn() {
                if (slutt !== 2) r.blinklykt(lx, ly + 0.2, lz);
            },
            valg(_, meg) {
                if (meg) s.sp.penger -= PRIS;
                lyd('mynt');
                r.lyd('fnis', r.x, r.z, 1, 60);
                s.tavle.endret();
            },
            bruk: () =>
                m.fase || slutt || !r.levende.length || r.naer(f.x, f.z) > 7 || s.sp.penger < PRIS
                    ? null
                    : { tekst: `Betal tussene ${PRIS} kobber`, gjor: () => r.velg('betal') },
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
    [0.12, 'Et tau. Strekk det ut, så snubler de.', [['tau', 1]], 0],
];
const kramkaren: Scene['lag'] = (r) => {
    const s = r.s,
        a = r.r + Math.PI,
        f = r.person('marked', r.x, r.z, a);
    f.gjor = 'sitte';
    r.legg('benk', r.x, r.z, { r: a + 1.57 });
    r.legg('teppe', r.x + Math.sin(a) * 1.5, r.z + Math.cos(a) * 1.5, { r: a });
    r.legg('lanterne', r.x + Math.cos(a) * 1.2, r.z - Math.sin(a) * 1.2, { s: 1.5 });
    r.legg('sekk', r.x - Math.cos(a) * 1.3, r.z + Math.sin(a) * 1.3, { r: 1.2, s: 1.2 });
    r.tenn(...r.ved(1.6, 2.6), 0.75);
    // Én lapp om dagen, og den koster ingenting. Ingen skal kunne spille bort pengene sine.
    const iDag = () => s.sp.gjort.lapp === (s.sp.gjort.dager ?? 0) + 1;
    let trukket = false,
        hilst = false,
        sang = 1;
    return {
        steg(dt) {
            r.staa(f, dt, r.noen() < 14 ? r.naermest(f.x, f.z) : undefined);
            if ((sang -= dt) < 0) {
                sang = 6 + R() * 4;
                r.lyd('bjelle', r.x, r.z, 0.7, 70);
            }
            if (!hilst && r.naer() < 8) {
                hilst = true;
                r.si(
                    f,
                    iDag()
                        ? 'Du har trukket i dag. Kom igjen i morgen!'
                        : 'Trekk en lapp! Én til hver, hver dag. Helt gratis!',
                    3.6,
                    1.9
                );
            }
            return trukket && r.naer() > 30;
        },
        bruk: () => {
            if (r.naer() > 3.6 || iDag()) return null;
            return {
                tekst: 'Trekk en lapp',
                gjor: () => {
                    s.sp.gjort.lapp = (s.sp.gjort.dager ?? 0) + 1;
                    trukket = true;
                    let q = R();
                    const [, tekst, ting, kobber] =
                        PREMIER.find(([v]) => (q -= v) < 0) ?? PREMIER[1];
                    r.si(f, tekst, 3.4, 1.9);
                    r.gi(f.x + Math.sin(a), f.z + Math.cos(a), { ting, kobber });
                    setTimeout(() => r.si(f, 'Kom igjen i morgen, så får du en ny!', 3, 1.9), 3800);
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
    r.legg('benk', r.x, r.z, { r: r.r + 1.57 });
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
            r.staa(f, dt, r.noen() < 12 ? r.naermest(f.x, f.z) : undefined);
            if (!hilst && r.naer() < 8) {
                hilst = true;
                r.si(f, 'Føttene er slitne, og magen er tom.', 3.4, 1.9);
            }
            if (t < 0) return false;
            t += dt;
            if (t > 2.4 && t - dt <= 2.4) pek();
            return t > 9;
        },
        valg(v, meg) {
            if (t >= 0) return;
            if (v === 'vei') {
                t = 2.3;
                return lyd('klikk');
            }
            const m = mat();
            if (meg && m) ta(s.sp.sekk, m);
            t = 0;
            f.spiser = 1;
            lyd('spis');
            r.si(f, 'Du er snill. Ta dette, jeg har for mye å bære.', 2.6, 1.9);
            r.gi(f.x, f.z, { kobber: 16, ting: [['tau', 1]], xp: ['koke', 20] });
        },
        bruk: () =>
            t >= 0 || r.naer() > 2.8
                ? null
                : mat()
                  ? { tekst: 'Del maten din', gjor: () => r.velg('mat') }
                  : { tekst: 'Spør om veien', gjor: () => r.velg('vei') },
    };
};

export const FOLKESCENER: Record<string, Scene> = {
    treet: { plass: 4, langt: [32, 46], roper: true, lag: treet },
    baalet: { plass: 4, langt: [38, 54], lag: baalet },
    overfallet: { plass: 5, langt: [38, 54], roper: true, lag: overfallet },
    kramkaren: { plass: 4, langt: [36, 52], lag: kramkaren },
    vandreren: { plass: 3, langt: [34, 48], lag: vandreren },
};
