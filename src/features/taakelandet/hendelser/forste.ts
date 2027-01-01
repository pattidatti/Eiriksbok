// Scenene som hører til den første timen. De kommer på faste steder i historien, og regissøren velger dem
// aldri selv. Hvem som starter dem og når, står i dagen.ts.

import { enSom, hvemEr } from '../regler/byfolk';
import { BYRADIUS, bakke } from '../regler/kart';
import type { Gard } from '../regler/gardene';
import type { Kort } from '../regler/regissor';
import { gjor } from '../regler/spiller';
export { ENGTYVER } from '../regler/scener';
import { klart, proven } from '../regler/prover';
import { antall } from '../regler/ting';
import { klem } from '../regler/tall';
import { skrittet } from '../regler/veien';
import { porten } from '../maalene';
import { finnSti } from '../sti';
import { lyd } from '../lyd';
import { drei, type Figur } from '../scene/figur';
import { navngi } from '../scene/navnelapper';
import type { Spill } from '../spill';
import type { Scene } from './leder';
import type { Rom } from './rom';

const R = Math.random;

/** To tusser har stjålet pengekassa til byen, og får den ikke opp. Den første kampen, og den er lett. Hva de gjør,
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

/** Edderkoppene som spant inn Vetle. Det som henger i treet, hører til hver elev og står i skogen.ts. */
export const vevvakta: Scene = {
    plass: 4,
    langt: [0, 0],
    lag: (r) => ({ steg: () => r.tomt || !!r.m.over }),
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
/** Her står Embla: ved kobberet på knausen, ved veien fra brygga til byen. */
export const EMBLAPLASS = { x: -101.6, z: 17.6 };
/** Embla fra smia hakker kobber på knausen utenfor byen, og ser deg komme fra brygga. Hun lar deg hakke det du
 * trenger til ditt første sverd, går sammen med deg til smia, og der smir du det selv. */
export const mottaket: Scene = {
    plass: 2,
    langt: [0, 0],
    lag: (r) => {
        const s = r.s,
            g = s.sp.gjort,
            sverdet = proven('smed1')!,
            benken = (b: 'ovn' | 'smie') =>
                s.by.soner.find((q) => q.slag === 'benk' && q.benk === b)!,
            sigrun = s.by.arbeid.find((q) => q.rolle === 'vaktsjef')!,
            f = r.person('smed', r.x, r.z, Math.atan2(r.x, r.z)),
            // Foran benken, på den siden som vender mot torget, så hun ikke står i veien for deg.
            foran = (b: 'ovn' | 'smie'): [number, number] => {
                const q = benken(b),
                    v = Math.atan2(q.x, q.z);
                return [
                    q.x - Math.sin(v) * 2.6 - Math.cos(v) * 2.2,
                    q.z - Math.cos(v) * 2.6 + Math.sin(v) * 2.2,
                ];
            },
            // Hun hakker på den steinen som er nærmest henne.
            stein = [...s.natur.naert(r.x, r.z, 6)].find((q) => q.slag === 'kobber');
        // Navnet hennes skimtes også gjennom vegger, så lenge hun viser deg vei.
        navngi(f, { ...hvemEr('smed')!, viktig: true });
        let vei: [number, number][] = [],
            borte = 0,
            // Benken hun går til, eller står ved.
            ved: 'ovn' | 'smie' = 'ovn';
        // Plassen hennes ved ambolten. Der tar byens egen smed over når hun er framme.
        const plass = s.by.arbeid.find((q) => q.slag === 'smed')!;
        type Fase = 'vink' | 'snakk' | 'malm' | 'gaa' | 'hent' | 'smi' | 'ferdig' | 'hjem';
        // Lastet du siden på nytt mens du hakket, vet hun hvem du er.
        let fase: Fase = g.hilst ? 'malm' : 'vink',
            t = 0,
            rop = 0,
            sier = 0,
            sist = 1e9,
            staar = 0,
            gjennom = 0,
            ropt = 0,
            hentet = 0,
            slag = 0,
            sagt = 0;
        const bytt = (n: Fase) => {
                fase = n;
                t = sier = sagt = 0;
                s.dagen.viserVei =
                    n !== 'gaa' && n !== 'hent' ? '' : ved === 'ovn' ? 'ovnen' : 'smia';
                s.tavle.endret();
            },
            /** Har du et sverd alt, er det bare å bli med. */
            harSverd = () => s.sp.utstyr.vaapen > 1 || !!g['lagd:sverd1'],
            /** Det du må gjøre nå for å få sverdet ditt. */
            neste = () => (skrittet(s.sp, sverdet).sted ?? '').split(':'),
            /** Benken du trenger nå. Skal malmen smeltes, er det ovnen, ellers smia. */
            benkNaa = (): 'ovn' | 'smie' => {
                const [, b] = neste();
                if (harSverd() || b === 'smie') return 'smie';
                return b === 'ovn' ? 'ovn' : ved;
            },
            dit = () => (ved === 'ovn' ? 'ovnen' : 'smia'),
            /** Sier det som skal sies ved dette tidspunktet, én gang. */
            etter = (tid: number, nr: number, tekst: string, sek = 3) => {
                if (sier !== nr || t < tid) return;
                sier++;
                r.si(f, tekst, sek);
                r.s.tavle.endret();
            },
            /** Sier noe én gang i denne fasen, når det passer med det du gjør. */
            si1 = (nr: number, tekst: string, sek = 3) => {
                if (sagt & (1 << nr) || rop > 0) return;
                sagt |= 1 << nr;
                rop = sek + 0.4;
                r.si(f, tekst, sek);
            },
            finn = (til: [number, number]) => {
                sist = 1e9;
                staar = gjennom = 0;
                const ute = (p: [number, number]) => Math.hypot(...p) > BYRADIUS + 6;
                // Mellom muren og knausen er det åpent. Der går hun rett fram, og gjennom porten.
                if (ute([f.x, f.z]) && ute(til)) return void (vei = [til]);
                const p = porten(s),
                    q: [number, number] = [p.x, p.z],
                    inne = finnSti(
                        s,
                        ute([f.x, f.z]) ? q : [f.x, f.z],
                        ute(til) ? q : til,
                        BYRADIUS + 14
                    ) ?? [ute(til) ? q : til];
                vei = [...(ute([f.x, f.z]) ? [q] : []), ...inne, ...(ute(til) ? [til] : [])];
            },
            /** Går langs veien sin. Svarer ja når hun er framme. */
            gaar = (dt: number, fart: number) => {
                const m = vei[0];
                if (!m) return true;
                const l = Math.hypot(m[0] - f.x, m[1] - f.z) || 1;
                // Står hun fast i et hjørne eller mellom to steiner, går hun rett gjennom et lite stykke. Ingen
                // skal vente på en som aldri kommer.
                if (gjennom > 0) {
                    gjennom -= dt;
                    f.vilR = Math.atan2(m[0] - f.x, m[1] - f.z);
                    f.x += ((m[0] - f.x) / l) * Math.min(l, fart * dt);
                    f.z += ((m[1] - f.z) / l) * Math.min(l, fart * dt);
                    f.y = s.gulv(f.x, f.z);
                    f.fart += (fart / 5 - f.fart) * Math.min(1, dt * 6);
                    f.fase += dt * (5 + fart * 1.4);
                    drei(f, dt, 7);
                } else r.gaa(f, m[0], m[1], fart, dt);
                staar = l > sist - 0.3 * fart * dt && gjennom <= 0 ? staar + dt : 0;
                sist = l;
                if (staar > 0.7) {
                    staar = 0;
                    gjennom = 1;
                }
                if (l < 1.1) {
                    vei.shift();
                    sist = 1e9;
                }
                return !vei.length;
            };
        return {
            sted: () => f,
            slutt() {
                s.dagen.viserVei = '';
            },
            /** Du kan snakke med henne der hun står, så du får vist fram sverdet. */
            bruk() {
                if (fase !== 'smi' && fase !== 'ferdig' && fase !== 'hjem') return null;
                const j = s.jeg,
                    d = Math.hypot(j.x - f.x, j.z - f.z);
                // Står du nærmere benken enn henne, er det benken du vil bruke.
                const q = benken(ved);
                if (d > 3.2 || Math.hypot(j.x - q.x, j.z - q.z) < Math.min(d, q.r)) return null;
                // Har du ingenting å vise henne ennå, skal hun ikke ta knappen fra ovnen.
                if (fase === 'smi' && !harSverd()) return null;
                return {
                    tekst: s.mestrene.tilbud('smed') || 'Snakk med Embla',
                    gjor: () => {
                        s.vendMot(f);
                        s.medMester = true;
                        s.vindu('smie');
                    },
                };
            },
            steg(dt) {
                const j = s.jeg,
                    d = r.naer(f.x, f.z),
                    iByen = Math.hypot(j.x, j.z) < BYRADIUS - 4;
                t += dt;
                rop -= dt;
                // Gikk du rett forbi henne og inn i byen, tar hun imot deg ved ambolten i stedet.
                if (iByen && (fase === 'vink' || fase === 'snakk' || fase === 'malm')) return true;
                // Smidde du sverdet uten å vente på henne, er det ingenting mer å vise deg. Hun går hjem.
                if (
                    fase !== 'smi' &&
                    fase !== 'ferdig' &&
                    fase !== 'hjem' &&
                    klart(s.sp, sverdet)
                ) {
                    gjor(s.sp, 'mottatt');
                    finn([plass.x, plass.z]);
                    bytt('hjem');
                }
                if (fase === 'vink') {
                    // Hun hakker til hun får øye på deg.
                    if (d > 52 && stein) {
                        r.staa(f, dt, stein);
                        f.gjor = 'hamre';
                        return false;
                    }
                    r.staa(f, dt, j);
                    f.gjor = 'vinke';
                    f.hopp = d < 60 ? Math.abs(Math.sin(r.tid * 6)) * 0.22 : 0;
                    if (rop < 0) {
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
                        s.mestrene.moet('smed');
                        bytt('snakk');
                    }
                    return false;
                }
                if (fase === 'snakk') {
                    r.staa(f, dt, j);
                    f.gjor = 'prate';
                    etter(0.1, 0, 'Velkommen i land! Jeg er Embla, smeden i Klokkeheim.', 3.2);
                    if (harSverd()) {
                        etter(3.4, 1, 'Fint sverd! Bli med, du trengs her.', 2.8);
                        if (t > 6) {
                            ved = 'smie';
                            finn(foran(ved));
                            bytt('gaa');
                        }
                        return false;
                    }
                    etter(3.5, 1, 'Klubba di er fin. Men den biter ikke.', 3);
                    etter(6.7, 2, 'Hakk løs kobber, så lager vi et sverd!', 3.2);
                    // Begynner du å hakke med en gang, slipper du å vente på henne.
                    if (t > 8.5 || antall(s.sp.sekk, 'kobbermalm') > 1) bytt('malm');
                    return false;
                }
                if (fase === 'malm') {
                    const [slaget, hva] = neste();
                    if (harSverd() || slaget === 'benk' || slaget === 'mester') {
                        if (d > 14) {
                            r.staa(f, dt, j);
                            f.gjor = 'vinke';
                            if (rop < 0) {
                                r.si(f, 'Det holder! Kom hit.', 2.4);
                                rop = 4;
                            }
                            return false;
                        }
                        ved = benkNaa();
                        r.si(f, `Det holder! Bli med til ${dit()}.`, 2.8);
                        rop = 5;
                        finn(foran(ved));
                        bytt('gaa');
                        return false;
                    }
                    // Hun hakker sammen med deg, og sier fra om det du trenger.
                    if (stein && !s.natur.borte.has(stein.id)) {
                        r.staa(f, dt, stein);
                        f.gjor = 'hamre';
                        if ((slag -= dt) < 0) {
                            slag = 1.35;
                            lyd('stein', 0.4 * klem(1 - d / 34, 0, 1));
                        }
                    } else {
                        r.staa(f, dt, j);
                        f.gjor = null;
                    }
                    if (antall(s.sp.sekk, 'kobbermalm') > 1)
                        si1(0, 'Ja, slik! Vi trenger seks.', 2.6);
                    if (slaget === 'tre' || hva === 'tre')
                        si1(1, 'Ovnen må ha ved. Hogg et tre!', 3);
                    if (d > 30) si1(2, 'Jeg venter her!', 2.4);
                    return false;
                }
                if (fase === 'gaa') {
                    // Hun går aldri fra deg. Blir du igjen, eller er hun kommet rundt et hjørne, står hun og
                    // vinker. Kommer du ikke, henter hun deg.
                    borte = d > 4.5 && bakHus(s, f) ? borte + dt : 0;
                    if (d > 11 || borte > 0.5) {
                        r.staa(f, dt, j);
                        f.gjor = 'vinke';
                        if (rop > 0) return false;
                        // Vil du noe annet først, maser hun ikke. Hun blir der hun er til du kommer.
                        if (hentet >= 2) {
                            r.si(f, 'Kom når du vil. Jeg venter her!', 2.6);
                            rop = 14;
                            return false;
                        }
                        if (ropt >= 2 && d < 60) {
                            hentet++;
                            finn([j.x, j.z]);
                            bytt('hent');
                            return false;
                        }
                        r.si(
                            f,
                            ropt % 2
                                ? `${ved === 'ovn' ? 'Ovnen' : 'Smia'} er like borti her.`
                                : 'Denne veien!',
                            2.4
                        );
                        ropt++;
                        rop = 4;
                        return false;
                    }
                    f.gjor = null;
                    if (d < 7) ropt = 0;
                    const inn = Math.hypot(f.x, f.z);
                    if (inn < BYRADIUS - 6) si1(0, 'Her bor vi. Alle hjelper hverandre.', 3);
                    if (inn < 38) si1(1, 'Der er torget. Alt skjer der.', 2.6);
                    if (gaar(dt, 4.3)) {
                        gjor(s.sp, 'mottatt');
                        bytt('smi');
                    }
                    return false;
                }
                if (fase === 'hent') {
                    f.gjor = null;
                    if (d < 4.5) {
                        r.si(f, 'Der er du! Bli med.', 2.2);
                        finn(foran(ved));
                        ropt = 0;
                        rop = 3;
                        bytt('gaa');
                    } else if (gaar(dt, 5.4) || t > 5) {
                        finn([j.x, j.z]);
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
                // Når malmen er smeltet, går hun med deg fra ovnen til smia.
                if (fase === 'smi' && benkNaa() !== ved) {
                    ved = benkNaa();
                    finn(foran(ved));
                }
                if (vei.length) {
                    f.gjor = null;
                    gaar(dt, 3.5);
                } else if (!s.feiring.naa && vikUnna(r, f, dt)) f.gjor = null;
                else {
                    r.staa(f, dt, j);
                    f.gjor = 'prate';
                }
                if (fase === 'smi') {
                    if (s.feiring.naa || s.lager.naa || s.tavle.s.vindu) t = 0;
                    if (klart(s.sp, sverdet)) bytt('ferdig');
                    else if (harSverd()) {
                        if (t > 0.6) si1(3, 'Se på deg! Det glimter helt hit.', 3);
                    } else {
                        const [, benk] = neste();
                        if (benk === 'ovn') si1(0, 'Smelt malmen i ovnen her.', 3);
                        if (benk === 'smie') si1(1, 'Fint! Nå smir du sverdet i smia.', 3.2);
                        if (benk === 'tre' || benk === undefined)
                            si1(2, 'Ovnen må ha mer ved.', 2.8);
                    }
                    // Går du din vei, tar hun fatt på sitt eget igjen.
                    if (d < 26) return false;
                    finn([plass.x, plass.z]);
                    bytt('hjem');
                    return false;
                }
                // La feiringen være ferdig før hun snakker.
                if (s.feiring.naa) t = 0;
                etter(0.7, 0, 'Sigrun trenger noen med sverd!', 3);
                etter(3.9, 1, 'Hun passer på Klokkeheim, ved porten der borte.', 2.8);
                if (t > 0.7) f.vilR = Math.atan2(sigrun.x - f.x, sigrun.z - f.z);
                if (t > 6.6) {
                    finn([plass.x, plass.z]);
                    bytt('hjem');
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
