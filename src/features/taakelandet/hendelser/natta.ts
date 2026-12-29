// Scener som bare skjer i mørket. Først hører du noe. Så ser du øynene. Så er de borte igjen.

import * as T from 'three';
import { bakke } from '../regler/kart';
import type { Kryp } from '../regler/kryp';
import { gjor } from '../regler/spiller';
import { klem, vinkel } from '../regler/tall';
import { nyFigur } from '../scene/figur';
import type { Scene } from './leder';

const R = Math.random,
    GUL = new T.Color('#ffc23a'),
    BLEK = new T.Color('#bfeaff'),
    LYS = new T.Color('#ffe29a'),
    HETTER = ['#c94f43', '#4f8fb8', '#7fae48', '#e0a63c', '#8a6ab8', '#d98ab0'].map(
        (c) => new T.Color(c)
    );

/* ---------- følgeren ---------- */
const folgeren: Scene['lag'] = (r) => {
    const s = r.s,
        venn = (s.sp.gjort.ulvevenn ?? 0) > 0 && R() < 0.6,
        forste = !s.sp.gjort.folgeren,
        n = forste ? 1 : Math.min(3, 1 + Math.floor(r.l.utetid / 1200)),
        oyne = Array.from({ length: 5 }, (_, i) => ({
            v: (i - 2) * 0.62 + R() * 0.3,
            d: 27 + R() * 8,
            vis: 0,
            sett: 0,
            blunk: R() * 4,
        }));
    let fase: 'ul' | 'oyne' | 'folger' | 'angrep' | 'gir seg' = 'ul',
        t = 0,
        knekk = 2,
        ulver: Kryp[] = [],
        hjerte = 0;
    const j = s.jeg,
        bak = () => s.kamera.vend + Math.PI,
        rundt = (v: number, d: number): [number, number] => [
            j.x + Math.sin(v) * d,
            j.z + Math.cos(v) * d,
        ],
        v0 = R() * 6.28;
    r.lyd('ul', ...rundt(v0, 85), 0.9, 170);
    const bytt = (f: typeof fase) => {
        fase = f;
        t = 0;
    };
    return {
        sted: () => ulver.find((k) => k.t !== 'dod') ?? j,
        steg(dt) {
            t += dt;
            const ild = s.fiender.lys.some((b) => Math.hypot(b.x - j.x, b.z - j.z) < b.r);
            if (fase === 'ul') {
                // Den ene uler. Så svarer en annen fra den andre siden.
                if (t > 4.2 && t - dt <= 4.2) r.lyd('ul', ...rundt(v0 + 2.6, 70), 1, 170);
                if (t > 7.5 && t - dt <= 7.5) r.lyd('ul', ...rundt(v0 + 1.2, 48), 1, 170);
                if (t > 9) bytt('oyne');
            } else if (fase === 'oyne') {
                for (const o of oyne) {
                    const v = v0 + o.v,
                        // Ser du rett på dem, slukner de.
                        ser = Math.abs(vinkel(s.kamera.vend, v)) < 0.42;
                    o.sett = ser ? o.sett + dt : Math.max(0, o.sett - dt * 0.6);
                    o.vis = klem(o.vis + (o.sett > 0.9 ? -dt * 5 : dt * 0.9), 0, 1);
                }
                if ((knekk -= dt) < 0) {
                    knekk = 2.6 + R() * 2;
                    r.lyd('knekk', ...rundt(v0 + R(), 16), 0.9, 40);
                }
                if (t > 9) {
                    bytt('folger');
                    ulver = [r.monster('ulv', ...rundt(bak(), 27), { vaken: 0, stor: 1.12 })];
                }
            } else if (fase === 'folger') {
                const k = ulver[0];
                if (!s.fiender.liste.includes(k) || k.t === 'dod') return true;
                if (k.sint > 0) {
                    k.vaken = 1;
                    bytt('angrep');
                    return false;
                }
                // Den holder seg bak deg. Snur du deg, stopper den. Går du mot den, rygger den.
                const v = Math.atan2(k.x - j.x, k.z - j.z),
                    d = Math.hypot(k.x - j.x, k.z - j.z),
                    ser = Math.abs(vinkel(s.kamera.vend, v)) < 0.5,
                    til = v + klem(vinkel(v, bak()), -0.5, 0.5),
                    ut = ser ? Math.max(d, 17) : 15;
                const [x, z] = rundt(til, ut);
                k.vei =
                    ser && d > 16
                        ? null
                        : { x, z, fart: d < 13 ? 0.9 : klem(s.farten / 5.4, 0.35, 1) };
                if (!k.vei) {
                    k.mx = k.x;
                    k.mz = k.z;
                    k.r += Math.sin(Math.atan2(j.x - k.x, j.z - k.z) - k.r) * dt * 5;
                }
                k.hx = k.x;
                k.hz = k.z;
                k.t = 'ro';
                if ((knekk -= dt) < 0) {
                    knekk = 1.8 + R() * 2;
                    r.lyd('knekk', k.x, k.z, 1, 45);
                }
                if ((hjerte -= dt) < 0) {
                    hjerte = Math.max(0.5, 1.3 - t * 0.05);
                    r.lyd('hjerte', j.x, j.z, 0.45, 40);
                }
                if (venn && t > 9) {
                    s.tavle.nyttSted('Ulvene passer på deg', 'De husker ungen du hjalp');
                    r.lyd('ul', k.x, k.z, 1, 150);
                    r.gi(k.x, k.z, { kobber: 10, ting: [['kjott', 1]] });
                    bytt('gir seg');
                } else if (ild && t > 5) {
                    s.tavle.si('Lyset holder dem unna.', 'god');
                    s.gaXp('slaas', 10);
                    bytt('gir seg');
                } else if (t > (forste ? 17 : 13)) {
                    r.lyd('knurr', k.x, k.z, 1, 60);
                    for (let i = 1; i < n; i++)
                        ulver.push(
                            r.monster('ulv', ...rundt(v + (i === 1 ? 0.9 : -0.9), 21), { vaken: 0 })
                        );
                    bytt('angrep');
                }
            } else if (fase === 'angrep') {
                // Knurringa kommer først, så du rekker å snu deg.
                if (t > 1.1 && t - dt <= 1.1)
                    for (const k of ulver) {
                        k.vaken = 1;
                        k.vei = null;
                        k.t = 'jag';
                    }
                const l = ulver.filter((k) => k.t !== 'dod' && s.fiender.liste.includes(k));
                if (!l.length) {
                    gjor(s.sp, 'folgeren');
                    r.gi(j.x + Math.sin(j.r) * 2, j.z + Math.cos(j.r) * 2, {
                        kobber: 6 * n,
                        xp: ['slaas', 14],
                    });
                    return true;
                }
                if (ild && t > 12) bytt('gir seg');
                return t > 60;
            } else {
                for (const k of ulver) {
                    const [x, z] = rundt(Math.atan2(k.x - j.x, k.z - j.z), 90);
                    k.vaken = 0;
                    k.vei = { x, z, fart: 0.8 };
                    k.hx = k.x;
                    k.hz = k.z;
                    if (k.t !== 'dod') k.t = 'ro';
                }
                gjor(s.sp, 'folgeren');
                return t > 6;
            }
            return false;
        },
        tegn() {
            if (fase !== 'oyne') return;
            for (const o of oyne) {
                const [x, z] = rundt(v0 + o.v, o.d),
                    y = bakke(x, z) + 1.3,
                    b = Math.sin(r.tid * 1.3 + o.blunk) > 0.96 ? 0 : o.vis,
                    w = v0 + o.v;
                for (const e of [-0.19, 0.19]) {
                    r.l.glo.legg(x + Math.cos(w) * e, y, z - Math.sin(w) * e, 0.25, GUL, b, {
                        glo: 1,
                    });
                    r.l.glo.legg(x + Math.cos(w) * e, y, z - Math.sin(w) * e, 0.5, GUL, b * 0.35, {
                        glo: 1,
                    });
                }
            }
        },
    };
};

/* ---------- lyktetoget ---------- */
const lyktetog: Scene['lag'] = (r) => {
    const s = r.s,
        v = r.r + (R() < 0.5 ? 1.1 : -1.1),
        lang = 46,
        ex = r.x + Math.sin(v) * lang,
        ez = r.z + Math.cos(v) * lang;
    if (
        !r.fri(ex, ez) ||
        !r.fri((r.x + ex) / 2, (r.z + ez) / 2) ||
        Math.abs(bakke(ex, ez) - r.y) > 9
    )
        return null;
    r.legg('gravhaug', ex, ez, { r: v + Math.PI, s: 1.25 });
    const n = 7,
        punkt = (u: number): [number, number] => {
            const w = Math.sin(u * 0.16) * 2.2;
            return [
                r.x + Math.sin(v) * u + Math.cos(v) * w,
                r.z + Math.cos(v) * u - Math.sin(v) * w,
            ];
        };
    let gaatt = 0,
        borte = 0,
        inne = 0,
        syng = 0.4,
        tatt = false;
    const sted = () => punkt(Math.min(gaatt, lang - 4));
    return {
        sted: () => ({ x: sted()[0], z: sted()[1] }),
        steg(dt) {
            const d = r.naer(...sted());
            if (borte) {
                borte += dt;
                return tatt || borte > 30;
            }
            if (inne) {
                inne += dt;
                return tatt || inne > 60;
            }
            gaatt += dt * 1.55;
            if ((syng -= dt) < 0) {
                syng = 3.2;
                r.lyd(R() < 0.6 ? 'mumling' : 'klang', ...sted(), 0.55, 75);
            }
            if (d < 6.5 && gaatt < lang) {
                // For nær! De blåser ut lyktene og er borte.
                borte = 0.01;
                r.lyd('fnis', ...sted(), 1, 60);
                for (let i = 0; i < n; i++) {
                    const [x, z] = punkt(gaatt - i * 1.7);
                    s.effekter.sprut(x, bakke(x, z) + 0.5, z, 8, ['#ffe29a', '#ffffff'], {
                        fart: 2,
                        opp: 3,
                        s: 0.12,
                        g: 1,
                        liv: 1,
                        glo: true,
                    });
                }
                const [x, z] = sted();
                r.legg('lanterne', x, z, { s: 1.5 });
                r.gi(x, z, { kobber: 6 });
                s.tavle.si('De så deg. Hold litt større avstand neste gang.', 'vanlig');
                tatt = true;
            }
            if (gaatt > lang + n * 1.7) {
                inne = 0.01;
                r.lyd('klang', ex, ez, 1, 90);
            }
            return false;
        },
        bruk: () =>
            inne && !tatt && r.naer(ex, ez) < 5
                ? {
                      tekst: 'Se hva de la igjen',
                      gjor: () => {
                          tatt = true;
                          const x = ex - Math.sin(v) * 3.2,
                              z = ez - Math.cos(v) * 3.2;
                          r.gi(x, z, { kobber: 28, ting: [['iskrystall', 1]], xp: ['klatre', 30] });
                          if (gjor(s.sp, 'lyktetog') % 3 === 1) s.faLysfro(x, bakke(x, z) + 1.5, z);
                      },
                  }
                : null,
        tegn() {
            const t = r.tid;
            if (!borte)
                for (let i = 0; i < n; i++) {
                    const u = gaatt - i * 1.7;
                    if (u < 0 || u > lang - 2) continue;
                    const [x, z] = punkt(u),
                        [x2, z2] = punkt(u + 0.4),
                        y = bakke(x, z),
                        w = Math.atan2(x2 - x, z2 - z),
                        hopp = Math.abs(Math.sin(t * 7 + i * 2)) * 0.09,
                        lx = x + Math.cos(w) * 0.36,
                        lz = z - Math.sin(w) * 0.36,
                        ly = y + 0.62 + hopp + Math.sin(t * 3 + i) * 0.03;
                    r.l.rekvisitt(
                        'underjordisk',
                        x,
                        y + hopp,
                        z,
                        w,
                        1.25,
                        0,
                        Math.sin(t * 7 + i * 2) * 0.09,
                        HETTER[i % HETTER.length]
                    );
                    r.l.rekvisitt('lanterne', lx, ly, lz, w, 1);
                    r.l.glo.legg(lx, ly + 0.15, lz, 2.4, LYS, 0.34, { glo: 1 });
                    r.l.glo.legg(lx, ly + 0.15, lz, 0.5, LYS, 0.8, { glo: 1 });
                }
            // Haugen lyser innenfra når de er kommet hjem.
            const h = inne ? klem(inne, 0, 1) : klem((gaatt - lang + 14) / 14, 0, 1) * 0.6;
            if (!borte && !tatt && h > 0) {
                const x = ex - Math.sin(v) * 2.9,
                    z = ez - Math.cos(v) * 2.9;
                r.l.glo.legg(x, bakke(x, z) + 0.6, z, 3 + Math.sin(t * 2) * 0.3, LYS, 0.6 * h, {
                    glo: 1,
                });
            }
        },
    };
};

/* ---------- gjengangeren ---------- */
const BLEKK = '#bfe4ee',
    gjenganger: Scene['lag'] = (r) => {
        const s = r.s,
            v = r.r + (R() - 0.5) * 1.6,
            gx = r.x + Math.sin(v) * 30,
            gz = r.z + Math.cos(v) * 30;
        if (!r.fri(gx, gz) || Math.abs(bakke(gx, gz) - r.y) > 6) return null;
        const f = nyFigur({
                kjole: BLEKK,
                bukse: '#8fb4c6',
                hud: '#dff6fb',
                haar: '#a9ccd8',
                hode: 'skjegg',
                kappe: '#9fc8d8',
            }),
            stein = r.legg('grav', gx, gz, { r: v + 2.9 });
        Object.assign(f, { x: r.x, z: r.z, y: r.y, r: r.r + Math.PI, vilR: r.r + Math.PI });
        stein.rz = 0.16;
        r.folk.push(f);
        let hvisk = 0.5,
            fred = 0,
            t = 0;
        return {
            sted: () => f,
            steg(dt) {
                const d = r.naer(f.x, f.z),
                    framme = Math.hypot(f.x - gx, f.z - gz) < 2.6;
                if (fred) {
                    fred += dt;
                    r.staa(f, dt, s.jeg);
                    stein.rz *= Math.exp(-3 * dt);
                    f.y = bakke(f.x, f.z) + Math.max(0, fred - 1.6) * 1.5;
                    f.stor = Math.max(0.02, 1 - Math.max(0, fred - 1.8) * 0.7);
                    if (fred < 3) return false;
                    r.folk = [];
                    return true;
                }
                if ((hvisk -= dt) < 0) {
                    hvisk = 4 + R() * 3;
                    r.lyd('mumling', f.x, f.z, 0.8, 60);
                    if (d < 26)
                        r.si(
                            f,
                            framme
                                ? 'Steinen … står skjevt …'
                                : ['Kom …', 'Denne veien …', 'Så kaldt …'][Math.floor(R() * 3)],
                            2.6
                        );
                }
                t += dt;
                // Den går foran deg og venter når du blir igjen.
                if (framme || d > 15 || t < 2) {
                    r.staa(f, dt, s.jeg);
                    f.gjor = framme ? null : 'vinke';
                } else {
                    f.gjor = null;
                    r.gaa(f, gx - Math.sin(v) * 2, gz - Math.cos(v) * 2, 2.5, dt);
                }
                f.y += 0.22 + Math.sin(r.tid * 1.6) * 0.09;
                return false;
            },
            bruk: () =>
                !fred && r.naer(gx, gz) < 3
                    ? {
                          tekst: 'Rett opp gravsteinen',
                          gjor: () => {
                              fred = 0.01;
                              r.si(f, 'Takk. Nå kan jeg sove.', 2.8);
                              r.lyd('klang', gx, gz, 1, 80);
                              r.gi(gx, gz, { kobber: 18, xp: ['klatre', 24] });
                              if (gjor(s.sp, 'gjenganger') % 3 === 1)
                                  s.faLysfro(gx, bakke(gx, gz) + 1.6, gz);
                          },
                      }
                    : null,
            tegn() {
                if (!r.folk.length) return;
                const p = 0.8 + 0.2 * Math.sin(r.tid * 2.1);
                r.l.glo.legg(f.x, f.y + 1, f.z, 3 * f.stor, BLEK, 0.42 * p, { glo: 1 });
                for (let i = 0; i < 6; i++) {
                    const u = (r.tid * 0.4 + i / 6) % 1;
                    r.l.glo.legg(
                        f.x + Math.sin(i * 2.4 + r.tid) * 0.6,
                        f.y + u * 2.4,
                        f.z + Math.cos(i * 2.4 + r.tid) * 0.6,
                        0.16,
                        BLEK,
                        (1 - u) * f.stor,
                        { glo: 1 }
                    );
                }
            },
        };
    };

export const NATTSCENER: Record<string, Scene> = {
    folgeren: { plass: 2, langt: [24, 34], lag: folgeren },
    lyktetog: { plass: 3, langt: [34, 46], nok: 50, lag: lyktetog },
    gjenganger: { plass: 3, langt: [30, 42], nok: 40, lag: gjenganger },
};
