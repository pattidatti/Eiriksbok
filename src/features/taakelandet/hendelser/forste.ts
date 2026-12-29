// Scenene som hører til den første timen. De kommer på faste steder i historien, og regissøren velger dem
// aldri selv. Hvem som starter dem og når, står i dagen.ts.

import { BYRADIUS, bakke } from '../regler/kart';
import type { Gard } from '../regler/gardene';
import type { Kort } from '../regler/regissor';
import { gjor } from '../regler/spiller';
import { antall } from '../regler/ting';
import { finnSti } from '../sti';
import { lyd } from '../lyd';
import type { Figur } from '../scene/figur';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random;

export const ENGTYVER: Kort = {
    id: 'engtyvene',
    stemning: 'lokkende',
    tid: 'alltid',
    vekt: 0,
    hvile: 0,
    monstre: true,
    historie: true,
};
/** To tusser har funnet kista di på enga, og får den ikke opp. Den første kampen, og den er lett. */
export const engtyvene: Scene = {
    plass: 4,
    langt: [0, 0],
    lag: (r) => {
        const s = r.s;
        for (const i of [0, 1])
            r.monster('tusse', r.x + (i ? 1.5 : -1.5), r.z + 0.4, {
                vaken: 0.35,
                stor: i ? 1.1 : 0.95,
                styrke: 0.55,
            });
        const REPLIKK = ['Åpne den!', 'Du er dum!', 'Den er min!', 'Bit i låsen!', 'Dra da!'];
        let snakk = 0.6,
            nr = 0,
            sett = false;
        return {
            steg(dt) {
                const lever = r.levende;
                if (!lever.length) {
                    if (r.tid < 0.5) return true;
                    gjor(s.sp, 'tyver');
                    lyd('fro', 0.7);
                    s.effekter.sprut(r.x, r.y + 1, r.z, 22, ['#ffe27a', '#ffffff'], {
                        fart: 3.4,
                        opp: 5,
                        s: 0.16,
                        liv: 1.1,
                        glo: true,
                    });
                    s.tavle.endret();
                    return true;
                }
                const rolig = lever.every((k) => k.t === 'ro');
                lever.forEach((k, i) => {
                    // De drar i lokket fra hver sin side.
                    const a = i * Math.PI + Math.sin(r.tid * 0.6 + i) * 0.35;
                    k.vei = {
                        x: r.x + Math.cos(a) * 1.25,
                        z: r.z + Math.sin(a) * 1.25,
                        fart: 0.35,
                    };
                    if (k.t === 'ro' && Math.hypot(k.vei.x - k.x, k.vei.z - k.z) < 0.9)
                        k.r = Math.atan2(r.x - k.x, r.z - k.z);
                });
                if (rolig && r.naer() < 70 && (snakk -= dt) < 0) {
                    snakk = 1.9 + R();
                    const k = lever[nr % lever.length];
                    r.lyd(nr % 2 ? 'knurr' : 'fnis', k.x, k.z, 0.7, 70);
                    r.si({ x: k.x, y: bakke(k.x, k.z), z: k.z }, REPLIKK[nr++ % 5], 1.7, 1.9);
                }
                // Kommer du nær, ser de deg, og da løper de mot deg begge to.
                if (!sett && r.naer() < 8.5 && s.kropp.modus !== 'sveve') {
                    sett = true;
                    for (const k of lever) k.vaken = 1;
                }
                return false;
            },
        };
    },
};

/** Står noen mellom kameraet og deg, går hen et par steg til siden. */
const vikUnna = (r: Rom, f: Figur, dt: number) => {
    const { s } = r,
        c = s.kamera.c.position,
        j = s.jeg,
        l = Math.hypot(j.x - c.x, j.z - c.z) || 1,
        ux = (j.x - c.x) / l,
        uz = (j.z - c.z) / l,
        fram = (f.x - c.x) * ux + (f.z - c.z) * uz,
        side = (f.x - c.x) * uz - (f.z - c.z) * ux;
    if (fram < -0.5 || fram > l + 0.6 || Math.abs(side) > 1.5) return false;
    const v = side < 0 ? -1 : 1;
    r.gaa(f, f.x + uz * v * 2, f.z - ux * v * 2, 2.6, dt);
    return true;
};

export const MOTTAKET: Kort = {
    id: 'mottaket',
    stemning: 'belonning',
    tid: 'alltid',
    vekt: 0,
    hvile: 0,
    historie: true,
};
/** Embla fra smia står utenfor porten og vinker. Hun viser deg veien, og gir deg det du trenger til ditt
 * første sverd. */
export const mottaket: Scene = {
    plass: 2,
    langt: [0, 0],
    lag: (r) => {
        const s = r.s,
            g = s.sp.gjort,
            smia = s.by.soner.find((q) => q.slag === 'benk' && q.benk === 'smie')!,
            tavla = s.by.soner.find((q) => q.slag === 'tavle')!,
            f = r.person('smed', r.x, r.z, Math.atan2(r.x, r.z)),
            v = Math.atan2(smia.x, smia.z),
            // Foran smia, på den siden som vender mot torget.
            maal: [number, number] = [
                smia.x - Math.sin(v) * 1.6 - Math.cos(v) * 3,
                smia.z - Math.cos(v) * 1.6 + Math.sin(v) * 3,
            ];
        let vei: [number, number][] = [];
        type Fase = 'vink' | 'snakk' | 'gaa' | 'smi' | 'ferdig';
        let fase: Fase = 'vink',
            t = 0,
            rop = 0,
            sier = 0,
            sist = 1e9,
            staar = 0,
            ropt = 0;
        const bytt = (n: Fase) => {
                fase = n;
                t = sier = 0;
            },
            /** Sier det som skal sies ved dette tidspunktet, én gang. */
            etter = (tid: number, nr: number, tekst: string, sek = 3) => {
                if (sier !== nr || t < tid) return;
                sier++;
                r.si(f, tekst, sek);
                r.s.tavle.endret();
            };
        return {
            sted: () => f,
            steg(dt) {
                const d = r.naer(f.x, f.z);
                t += dt;
                if (fase === 'vink') {
                    r.staa(f, dt, s.jeg);
                    f.gjor = 'vinke';
                    f.hopp = d < 60 ? Math.abs(Math.sin(r.tid * 6)) * 0.22 : 0;
                    if (d < 55 && (rop -= dt) < 0) {
                        r.si(
                            f,
                            ['Hei! Du der!', 'Kom hit!', 'Her borte!'][Math.floor(r.tid) % 3],
                            2.2,
                            2.5
                        );
                        rop = 3.4;
                    }
                    if (d < 6.5) {
                        f.hopp = 0;
                        gjor(s.sp, 'hilst');
                        lyd('fro', 0.7);
                        s.tavle.endret();
                        bytt('snakk');
                    }
                    return false;
                }
                if (fase === 'snakk') {
                    r.staa(f, dt, s.jeg);
                    f.gjor = 'prate';
                    etter(0.1, 0, 'Der er du! Vi så deg sveve over skogen.', 3.2);
                    etter(
                        3.4,
                        1,
                        g['lagd:sverd1']
                            ? 'Kom inn! Du trengs her.'
                            : 'Jeg er Embla. Kom, du skal få noe av meg.',
                        3.2
                    );
                    if (t > 6) {
                        vei = finnSti(s, [f.x, f.z], maal, BYRADIUS + 14) ?? [maal];
                        bytt('gaa');
                    }
                    return false;
                }
                if (fase === 'gaa') {
                    f.gjor = null;
                    const m = vei[0];
                    if (!m) {
                        bytt('smi');
                        return false;
                    }
                    // Hun venter litt hvis du blir igjen. Så går hun i forveien, og tar imot deg i smia.
                    if (d > 13 && ropt < 3) {
                        r.staa(f, dt, s.jeg);
                        f.gjor = 'vinke';
                        if ((rop -= dt) < 0) {
                            r.si(
                                f,
                                ropt < 2 ? 'Denne veien!' : 'Kom når du vil. Jeg er i smia!',
                                2.4
                            );
                            ropt++;
                            rop = 4;
                        }
                        return false;
                    }
                    const l = Math.hypot(m[0] - f.x, m[1] - f.z);
                    r.gaa(f, m[0], m[1], 4.3, dt);
                    // Står hun fast i et hjørne, går hun rundt det uten at du merker noe.
                    staar = l > sist - 1.2 * dt ? staar + dt : 0;
                    sist = l;
                    if (staar > 0.7) {
                        f.x += ((m[0] - f.x) / l) * dt * 4.3;
                        f.z += ((m[1] - f.z) / l) * dt * 4.3;
                    }
                    if (l < 1.1) {
                        vei.shift();
                        sist = 1e9;
                    }
                    return false;
                }
                if (!s.feiring.naa && vikUnna(r, f, dt)) f.gjor = null;
                else {
                    r.staa(f, dt, s.jeg);
                    f.gjor = 'prate';
                }
                if (g['lagd:sverd1'] || s.sp.utstyr.vaapen) {
                    if (fase === 'smi') bytt('ferdig');
                    // La feiringen være ferdig før hun snakker.
                    if (s.feiring.naa) t = 0;
                    etter(0.6, 0, 'Se på deg! Nå får trollene bare komme.', 3);
                    etter(3.8, 1, 'Les tavla på torget. Noen trenger deg.', 3.4);
                    f.vilR = t > 3.8 ? Math.atan2(tavla.x - f.x, tavla.z - f.z) : f.vilR;
                    return t > 7.5;
                }
                // Hun venter ved smia til du kommer.
                if (!sier && d > 9) t = 0;
                etter(0.2, 0, 'Tre kobberbarrer. De er dine.', 2.6);
                if (sier === 1 && t > 1) {
                    sier = 2;
                    gjor(s.sp, 'mottatt');
                    const mangler = Math.max(0, 3 - antall(s.sp.sekk, 'barre'));
                    if (mangler) s.slippTing('barre', mangler, f.x, f.y + 1.2, f.z);
                    if (!antall(s.sp.sekk, 'tre')) s.slippTing('tre', 2, f.x, f.y + 1.2, f.z);
                    lyd('skatt', 0.6);
                }
                etter(3, 2, 'Smi deg et sverd! Smia er varm.', 4);
                if (sier === 3 && t > 16) {
                    sier = 2;
                    t = 3;
                }
                return false;
            },
        };
    },
};

export const BUDET: Kort = {
    id: 'budet',
    stemning: 'lokkende',
    tid: 'alltid',
    vekt: 0,
    hvile: 0,
    historie: true,
};
/** Noen som rømte fra gården, møter deg på veien, forteller hva som skjedde, og løper foran deg dit. */
export const budet = (g: Gard): Scene => ({
    plass: 2,
    langt: [0, 0],
    lag: (r) => {
        const s = r.s,
            f = r.person('noen', r.x, r.z, Math.atan2(s.jeg.x - r.x, s.jeg.z - r.z));
        let fase: 'mot' | 'snakk' | 'foran' | 'borte' = 'mot',
            t = 0,
            nr = 0,
            rop = 0.5;
        const si = (tid: number, n: number, tekst: string, sek = 3) => {
            if (nr !== n || t < tid) return;
            nr++;
            r.si(f, tekst, sek);
        };
        return {
            sted: () => f,
            steg(dt) {
                const j = s.jeg,
                    d = r.naer(f.x, f.z),
                    igjen = Math.hypot(f.x - g.x, f.z - g.z);
                t += dt;
                if (s.sp.gjort[`gard:${g.id}`]) return true;
                if (fase === 'mot') {
                    r.gaa(f, j.x, j.z, 5, dt);
                    if ((rop -= dt) < 0 && d < 45) {
                        rop = 3.2;
                        r.si(f, 'Vent! Vent på meg!', 2);
                    }
                    if (d < 4.5) {
                        fase = 'snakk';
                        t = 0;
                    }
                    return t > 40;
                }
                if (fase === 'snakk') {
                    // Hen løper ved siden av deg og snakker, litt foran, så du ser hvem det er.
                    const v = Math.atan2(g.x - j.x, g.z - j.z),
                        mx = j.x + Math.sin(v + 0.45) * 4.2,
                        mz = j.z + Math.cos(v + 0.45) * 4.2,
                        l = Math.hypot(mx - f.x, mz - f.z);
                    if (l > 1.2) r.gaa(f, mx, mz, Math.min(9.5, 3 + l * 2), dt);
                    else r.staa(f, dt, j);
                    si(0.1, 0, `Er det du som skal til ${g.navn}?`, 2.6);
                    si(2.8, 1, g.bud, 3.2);
                    si(6.1, 2, 'Jeg viser deg veien. Kom!', 2.4);
                    if (t > 7) {
                        fase = 'foran';
                        t = rop = 0;
                    }
                    return false;
                }
                if (fase === 'foran') {
                    if (igjen < 58) {
                        fase = 'borte';
                        t = 0;
                        r.si(f, 'Der er det. Jeg venter her!', 3.4);
                        return false;
                    }
                    if (d > 17) {
                        r.staa(f, dt, j);
                        f.gjor = 'vinke';
                        if ((rop -= dt) < 0) {
                            rop = 6;
                            r.si(f, 'Denne veien!', 2);
                        }
                        return t > 150;
                    }
                    f.gjor = null;
                    r.gaa(f, g.x, g.z, d < 7 ? 7.4 : 5.6, dt);
                    return false;
                }
                r.staa(f, dt, { x: g.x, z: g.z });
                f.gjor = t > 1.5 ? 'sitte' : null;
                return t > 8;
            },
        };
    },
});
