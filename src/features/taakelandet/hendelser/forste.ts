// Scenene som hører til den første timen. De kommer på faste steder i historien, og regissøren velger dem
// aldri selv. Hvem som starter dem og når, står i dagen.ts.

import { enSom, hvemEr } from '../regler/byfolk';
import { BYRADIUS, bakke } from '../regler/kart';
import type { Gard } from '../regler/gardene';
import type { Kort } from '../regler/regissor';
import { gjor } from '../regler/spiller';
export { ENGTYVER } from '../regler/scener';
import { antall } from '../regler/ting';
import { finnSti } from '../sti';
import { lyd } from '../lyd';
import type { Figur } from '../scene/figur';
import { navngi } from '../scene/navnelapper';
import type { Spill } from '../spill';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random;

/** To tusser har funnet kista di på enga, og får den ikke opp. Den første kampen, og den er lett. Hva de gjør,
 * står i regler/manus.ts, så dere kan være flere om dem. */
export const engtyvene: Scene = {
    plass: 4,
    langt: [0, 0],
    lag: (r) => {
        const s = r.s,
            REPLIKK = ['Åpne den!', 'Du er dum!', 'Den er min!', 'Bit i låsen!', 'Dra da!'];
        let snakk = 0.6,
            nr = 0;
        return {
            steg(dt) {
                const lever = r.levende;
                if (r.tomt || (r.m.over && !lever.length)) {
                    if (!s.sp.gjort.tyver) gjor(s.sp, 'tyver');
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
                if (!r.m.fase && lever.length && r.naer() < 70 && (snakk -= dt) < 0) {
                    snakk = 1.9 + R();
                    const k = lever[nr % lever.length];
                    r.lyd(nr % 2 ? 'knurr' : 'fnis', k.x, k.z, 0.7, 70);
                    r.si({ x: k.x, y: bakke(k.x, k.z), z: k.z }, REPLIKK[nr++ % 5], 1.7, 1.9);
                }
                return !!r.m.over;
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
/** Står det et hus mellom deg og den som viser vei? */
const bakHus = (s: Spill, f: { x: number; y: number; z: number }) => {
    const { x, y, z } = s.jeg,
        n = Math.ceil(Math.hypot(f.x - x, f.z - z) / 0.6);
    for (let i = 1; i < n; i++) {
        const t = i / n,
            h = y + 1.5 + (f.y - y) * t;
        if (s.hoyder.sperrer(x + (f.x - x) * t, h, z + (f.z - z) * t, h)) return true;
    }
    return false;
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
        // Navnet hennes skimtes også gjennom vegger, så lenge hun viser deg vei.
        navngi(f, { ...hvemEr('smed')!, viktig: true });
        let vei: [number, number][] = [],
            borte = 0;
        // Plassen hennes ved ambolten. Der tar byens egen smed over når hun er framme.
        const plass = s.by.arbeid.find((q) => q.slag === 'smed')!;
        type Fase = 'vink' | 'snakk' | 'gaa' | 'hent' | 'smi' | 'ferdig' | 'hjem';
        let fase: Fase = 'vink',
            t = 0,
            rop = 0,
            sier = 0,
            sist = 1e9,
            staar = 0,
            ropt = 0,
            hentet = 0;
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
            },
            finn = (til: [number, number]) => {
                // Er du ute på jordet, går hun ut porten først.
                const l = Math.hypot(...til),
                    k = Math.min(1, (BYRADIUS + 11) / l),
                    q: [number, number] = [til[0] * k, til[1] * k];
                vei = finnSti(s, [f.x, f.z], q, BYRADIUS + 14) ?? [q];
                if (k < 1) vei.push(til);
                sist = 1e9;
                staar = 0;
            },
            /** Går langs veien sin. Svarer ja når hun er framme. */
            gaar = (dt: number, fart: number) => {
                const m = vei[0];
                if (!m) return true;
                const l = Math.hypot(m[0] - f.x, m[1] - f.z) || 1;
                r.gaa(f, m[0], m[1], fart, dt);
                // Står hun fast i et hjørne, går hun rundt det uten at du merker noe.
                staar = l > sist - 1.2 * dt ? staar + dt : 0;
                sist = l;
                if (staar > 0.7) {
                    f.x += ((m[0] - f.x) / l) * dt * fart;
                    f.z += ((m[1] - f.z) / l) * dt * fart;
                }
                if (l < 1.1) {
                    vei.shift();
                    sist = 1e9;
                }
                return !vei.length;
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
                        finn(maal);
                        bytt('gaa');
                    }
                    return false;
                }
                if (fase === 'gaa') {
                    // Hun går aldri fra deg. Blir du igjen, eller er hun kommet rundt et hjørne, står hun og
                    // vinker. Kommer du ikke, henter hun deg.
                    borte = d > 4.5 && bakHus(s, f) ? borte + dt : 0;
                    if (d > 11 || borte > 0.5) {
                        r.staa(f, dt, s.jeg);
                        f.gjor = 'vinke';
                        if ((rop -= dt) > 0) return false;
                        // Vil du noe annet først, maser hun ikke. Hun blir der hun er til du kommer.
                        if (hentet >= 2) {
                            r.si(f, 'Kom når du vil. Jeg venter her!', 2.6);
                            rop = 14;
                            return false;
                        }
                        if (ropt >= 2 && d < 60) {
                            hentet++;
                            finn([s.jeg.x, s.jeg.z]);
                            bytt('hent');
                            return false;
                        }
                        r.si(f, ropt % 2 ? 'Smia er like borti her.' : 'Denne veien!', 2.4);
                        ropt++;
                        rop = 4;
                        return false;
                    }
                    f.gjor = null;
                    if (d < 7) ropt = rop = 0;
                    if (gaar(dt, 4.3)) bytt('smi');
                    return false;
                }
                if (fase === 'hent') {
                    f.gjor = null;
                    if (d < 4.5) {
                        r.si(f, 'Der er du! Bli med.', 2.2);
                        finn(maal);
                        ropt = rop = 0;
                        bytt('gaa');
                    } else if (gaar(dt, 5.4) || t > 5) {
                        finn([s.jeg.x, s.jeg.z]);
                        t = 0;
                        // Er du langt av sted, blir hun stående til du kommer tilbake.
                        if (d > 60) bytt('gaa');
                    }
                    return false;
                }
                // Tilbake til ambolten.
                if (fase === 'hjem') {
                    navngi(f, hvemEr('smed')!);
                    f.gjor = null;
                    if (!gaar(dt, 2.6) && t < 14) return false;
                    r.folk = r.folk.filter((q) => q !== f);
                    return true;
                }
                if (!s.feiring.naa && vikUnna(r, f, dt)) f.gjor = null;
                else {
                    r.staa(f, dt, s.jeg);
                    f.gjor = 'prate';
                }
                if (g['lagd:sverd1'] || s.sp.utstyr.vaapen > 1) {
                    if (fase === 'smi') bytt('ferdig');
                    // La feiringen være ferdig før hun snakker.
                    if (s.feiring.naa) t = 0;
                    etter(0.6, 0, 'Se på deg! Nå får trollene bare komme.', 3);
                    etter(3.8, 1, 'Les tavla på torget. Noen trenger deg.', 3.4);
                    f.vilR = t > 3.8 ? Math.atan2(tavla.x - f.x, tavla.z - f.z) : f.vilR;
                    if (t > 7.5) {
                        finn([plass.x, plass.z]);
                        bytt('hjem');
                    }
                    return false;
                }
                // Hun venter ved smia til du kommer.
                if (!sier && d > 9) t = 0;
                etter(0.2, 0, 'Vent, jeg har noe til deg.', 2.4);
                if (sier === 1 && t > 1.8) {
                    sier = 2;
                    gjor(s.sp, 'mottatt');
                    // Har du barrer fra før, får du likevel disse. Sier hun at du får noe, så får du det,
                    // og det skal synes. Den lille linja i kanten er lett å gå glipp av.
                    s.slippTing('barre', 3, f.x, f.y + 1.2, f.z);
                    s.tavle.nyttSted('Tre kobberbarrer', 'En gave fra Embla', 'barre');
                    if (!antall(s.sp.sekk, 'tre')) s.slippTing('tre', 2, f.x, f.y + 1.2, f.z);
                    lyd('skatt', 0.6);
                }
                etter(5, 2, 'Smi deg et sverd! Smia er varm.', 4);
                if (sier === 3 && t > 18) {
                    sier = 2;
                    t = 5;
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
        navngi(f, { ...enSom(f.hode, g.navn.length, 'Fra gården'), viktig: true });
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
