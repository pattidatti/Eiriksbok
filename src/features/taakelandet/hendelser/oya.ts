// Øya der alle begynner: folkene som lærer deg ett håndverk hver, og hindrene du kommer forbi ved å lage noe.
//
// Alt her er ditt eget. Er en hel klasse på øya samtidig, har hver elev sin bru, sitt ras og sine tusser. Det
// som er gjort, står i `sp.gjort` med «oy:» foran, så alt er som før når siden lastes på nytt:
//   oy:planke   hvor mange biter av brua som er lagt       oy:bru     brua er hel
//   oy:stein:1  stein nummer 1 i raset er borte            oy:ras     du kom gjennom
//   oy:dukke    slag på halmdukkene                        oy:tusse:1 tusse nummer 1 er jaget
//   oy:seil     du har seilet                              oy:baat    seilet henger på masta
//
// Ingen forklarer mye. Læreren sier én kort ting, peker, og gjør det gjerne selv. Er du ferdig med øya, og
// kommer tilbake på besøk, er alt åpent, og de vinker til deg.

import * as T from 'three';
import { lyd } from '../lyd';
import { HENT, type Ting } from '../regler/natur';
import { plukkbart } from '../plukkbart';
import { nyttKryp, type Kryp } from '../regler/kryp';
import {
    BRUA,
    KAIA,
    OYA,
    OYSTED,
    RASET,
    SKAR,
    SKYLT,
    SLITEN,
    STOKKEN,
    TJERNET,
    TRENGER,
    aapne,
    delen,
    innPaaLand,
    paa,
    ryggen,
    sundet,
    vedOya,
    type Del,
} from '../regler/oya';
import { gjor, maksLiv, naaMaal, paaOya, type Maal } from '../regler/spiller';
import { klem, vinkel } from '../regler/tall';
import { MAT, antall, harTil, OPPSKRIFTER, type Tingen } from '../regler/ting';
import {
    ELLERS,
    ETTER,
    KLOKKA,
    OYFOLK,
    ROPER,
    SIER,
    TUSSEPRAT,
    type Gest,
    type Linje,
    type Oyrolle,
} from '../regler/oyprat';
import type { Flate, Vegg } from '../regler/flater';
import { drei, nyRolle, type Figur } from '../scene/figur';
import { navngi, navnPaa } from '../scene/navnelapper';
import { BIT, DUKKER, Oyscene, SEILET, TJERNBRYGGE } from '../scene/oya';
import type { Bruk, Spill } from '../spill';
import { styrkeVed, villyd } from '../villyd';

type P = { x: number; z: number; y?: number };
/** Øya fra sør til nord. */
const DELER: Del[] = ['sor', 'tun', 'nord'];
const FLIS = ['#ecca98', '#d9ad73', '#ffffff'],
    GULL = ['#ffe27a', '#ffffff', '#ffb35c'],
    VANN = ['#ffffff', '#9fdcf0', '#d8f3fa'],
    HALM = ['#e7c56a', '#f0d487', '#d9b255'],
    /** Så lenge kan du stå i strømmen før bølgen tar deg, i sekunder. */
    STROM = 2.1,
    /** De tre små er 1 til 3. */
    SJEFEN = 4,
    TUSSETELT = { u: 60.6, v: -83 };

class Laerer {
    readonly id: Oyrolle;
    readonly f: Figur;
    /** Hvor hen går nå, og hvilken vei hen vil stå. */
    til: P | null = null;
    vend = 0;
    gest: Gest = null;
    constructor(id: Oyrolle, p: P, r: number, y: number) {
        this.id = id;
        this.f = nyRolle(id);
        Object.assign(this.f, { x: p.x, z: p.z, y, r, vilR: r });
        const { navn, jobb } = OYFOLK.find((q) => q.id === id)!;
        navngi(this.f, { id: `oy:${id}`, navn, rolle: jobb });
        this.vend = r;
    }
}
const L = (p: P, x: number, z: number) => Math.hypot(p.x - x, p.z - z);

export class Oya {
    private s: Spill;
    private scene: Oyscene | null = null;
    folk: Laerer[] = [];
    private bolge: HTMLDivElement;
    constructor(s: Spill, overlegg: HTMLElement) {
        this.s = s;
        this.bolge = document.createElement('div');
        this.bolge.className = 'taake-bolge';
        overlegg.appendChild(this.bolge);
        const g = s.sp.gjort;
        if (this.egen && !g['oy:sliten']) {
            // Du har drevet i havet ei hel natt. Maten hos Nils gir deg resten av livet.
            g['oy:sliten'] = 1;
            if (!g.fisket) s.sp.liv = Math.round(maksLiv(s.sp) * SLITEN);
        }
    }
    /** Er eleven ny, og fortsatt på øya? Da er det bare øya som skjer. */
    get egen() {
        return paaOya(this.s.sp) && !this.s.baatturen.paaSjoen;
    }
    get naer() {
        const { x, z } = this.s.jeg;
        return !this.s.hule && Math.hypot(x - OYA.x, z - OYA.z) < OYA.r + 240;
    }
    private get g() {
        return this.s.sp.gjort;
    }
    /** Den som har vært gjennom øya før, har alt åpent. */
    private har(k: string) {
        return !!this.g.iland || !!this.g[k];
    }
    get baal() {
        return this.scene && this.naer ? this.scene.baal : [];
    }
    get lykter() {
        return this.scene && this.naer ? this.scene.lykter : [];
    }

    /** Musikken på øya: bare hav og måker til du møter Tora, varmt på stranda og tunet, og det store temaet
     * når seilet er oppe. */
    get stemning(): { oyeblikk?: 'stort' | 'stille'; helst?: 'hjem' | 'by' | 'dag' } {
        const id = this.egen ? this.maalid : '';
        if (!id) return {};
        if (id === 'tora') return { oyeblikk: 'stille' };
        if (id === 'reis') return { oyeblikk: 'stort' };
        if (['siv', 'sekk', 'fisk', 'mat', 'hakke'].includes(id)) return { helst: 'by' };
        return { helst: this.g['oy:bru'] ? 'dag' : 'hjem' };
    }

    /* ---------- når øya kommer og går ---------- */
    begynn() {
        if (this.scene || !this.naer) return;
        const { s } = this,
            sc = (this.scene = new Oyscene(s.ute, s.hoy));
        s.hoyder.sett('oya', sc.former);
        const p = (n: string) => OYSTED[n],
            y = (q: P) => this.golv(q, 9);
        this.folk = (
            [
                ['tora', 'tora', 0.1],
                ['ask', 'ask', -0.6],
                ['runa', 'runa', -0.5],
                ['nils', 'nils', 2.3],
                ['sverre', 'sverre', 0],
                ['kaptein', 'vilja', 0.3],
            ] as [Oyrolle, string, number][]
        ).map(([id, n, r]) => new Laerer(id, p(n), r, y(p(n))));
        const lagt = this.har('oy:bru') ? BRUA.planker : (this.g['oy:planke'] ?? 0);
        sc.biter.fill(0).fill(1, 0, lagt);
        this.brua();
        this.raset(true);
        this.stillSeilet();
        this.klokke = this.egen ? (KLOKKA[this.maalid] ?? 9) : -1;
    }
    private stillSeilet() {
        const sc = this.scene!;
        sc.seil.visible = !this.har('oy:seil');
        sc.rull.visible = this.har('oy:seil') && !this.har('oy:baat');
        const min = !this.g.iland;
        sc.ferdigbaat.visible = min && !!this.g['oy:baat'];
        sc.skroget.visible = min && !this.g['oy:baat'];
    }
    private get maalid() {
        return naaMaal(this.s.sp)?.id ?? '';
    }

    /* ---------- hvert bilde ---------- */
    private forrige = '';
    private sagt = new Set<string>();
    private ko: Linje[] = [];
    private boble: { l: Laerer; igjen: number } | null = null;
    private klokke = -1;
    private rop = 1.2;
    private stille = 0;
    steg(dt: number) {
        const { s } = this;
        this.begynn();
        const sc = this.scene;
        if (!sc) return;
        sc.g.visible = this.naer;
        if (!this.naer) {
            if (this.flokk.length) this.jagTussene();
            return;
        }
        const id = this.g.iland ? '' : this.maalid;
        if (id !== this.forrige) {
            const e = ETTER[this.forrige];
            this.forrige = id;
            this.sagt.clear();
            this.ko.length = 0;
            this.stille = 0;
            if (e && L(this.laerer(e[0]).f, s.jeg.x, s.jeg.z) < 26) this.ko.push(e);
        }
        if (this.egen) {
            this.tida(dt, id);
            this.lytt(dt, id);
            this.hjelp(dt, id);
            this.strommen(dt);
            this.stedene();
            this.sperret();
            this.tussene(dt);
            this.dukkene();
        }
        this.snakk(dt);
        // Navnet på den du skal til nå, synes langt unna.
        const naa =
            id === 'tora'
                ? 'tora'
                : id && !this.sagt.has(id)
                  ? (this.linjer(id)?.[0][0] ?? null)
                  : null;
        for (const l of this.folk) {
            navnPaa(l.f)!.viktig = l.id === naa;
            l.f.helt = s.baatturen.paaSjoen;
            this.lev(l, dt, id);
        }
        this.bygg(dt);
        this.baer(dt);
        sc.tegn(dt, s.naa, this.egen && !this.g['oy:bru'], s.kamera.c.position);
        if (this.s.baatturen.paaSjoen) {
            sc.skroget.visible = sc.ferdigbaat.visible = false;
            this.skjulKaptein = true;
        }
    }
    private skjulKaptein = false;
    tegn() {
        if (!this.scene || !this.naer) return;
        for (const l of this.folk)
            if (l.id !== 'kaptein' || (!this.g.iland && !this.skjulKaptein)) this.s.folk.tegn(l.f);
    }
    /** Klokka går bare så langt som historien har kommet. */
    private tida(dt: number, id: string) {
        const til = KLOKKA[id];
        if (til === undefined || this.s.tavle.s.flyr === 'bok') return;
        if (this.klokke < 0) this.klokke = til;
        // Rolig, men aldri så sakte at sola henger etter når du er rask.
        const d = til - this.klokke;
        this.klokke += klem(d, 0, dt * (0.012 + Math.abs(d) * 0.05));
        this.s.himmel.klokke = this.klokke;
    }

    /* ---------- det de sier ---------- */
    /** Har du alt lånt stanga, tilbyr ikke Nils den en gang til. */
    private linjer(id: string): Linje[] | undefined {
        return id === 'fisk' && this.g.stang ? SIER.fisk.slice(1) : SIER[id];
    }
    private laerer(id: Oyrolle) {
        return this.folk.find((l) => l.id === id)!;
    }
    /** Læreren begynner når du kommer bort til hen. Hver linje sies én gang, og igjen hvis du spør. */
    private lytt(dt: number, id: string) {
        const { s } = this,
            j = s.jeg,
            tora = this.laerer('tora');
        if (s.kamera.flyr || s.nede > 0) return;
        if (id === 'tora') {
            const d = L(tora.f, j.x, j.z);
            if (d < 5.2) {
                gjor(s.sp, 'mott:tora');
                if (this.boble) this.boble.igjen = 0;
                lyd('fro', 0.5);
                s.tavle.endret();
                return;
            }
            if ((this.rop -= dt) < 0) {
                this.rop = 5.5;
                villyd(s, 'rop', tora.f.x, tora.f.z, 1, 90);
                this.vis(tora, 'Hei! Her borte!', 2.6);
            }
            return;
        }
        const l = this.linjer(id);
        if (!l || this.sagt.has(id)) return;
        const hvem = this.laerer(l[0][0]),
            d = L(hvem.f, j.x, j.z),
            // De som venter på deg, roper når du kommer i syne.
            naer = id === 'seil' || id === 'baat' ? 16 : 8.5;
        if (d < naer) {
            this.sagt.add(id);
            this.ko.push(...l);
        } else if (d < 34 && !this.boble && (this.rop -= dt) < 0 && ROPER[id]) {
            this.rop = 9;
            villyd(s, 'rop', hvem.f.x, hvem.f.z, 1, 90);
            this.vis(hvem, ROPER[id], 2.8);
        }
    }
    /** Hen sier noe: ei boble over navnet, så lenge det tar å lese det. */
    private vis(l: Laerer, tekst: string, sek: number) {
        navnPaa(l.f)!.sier = tekst;
        this.boble = { l, igjen: sek };
    }
    private snakk(dt: number) {
        const b = this.boble;
        // Når du tar på deg noe nytt, er øyeblikket ditt. Læreren sier sitt etterpå.
        if (this.s.feiring.naa || this.s.tavle.s.sted?.fest) {
            if (b) {
                navnPaa(b.l.f)!.sier = '';
                b.l.gest = null;
            }
            this.boble = null;
            return;
        }
        if (b) {
            if ((b.igjen -= dt) <= 0) navnPaa(b.l.f)!.sier = '';
            if (b.igjen > -0.2) return;
            b.l.gest = null;
            this.boble = null;
        }
        // Navnet på et nytt sted står der replikken kommer. Da venter læreren litt.
        if (this.s.tavle.s.sted) return;
        const n = this.ko.shift();
        if (!n) return;
        const [hvem, tekst, gest = 'prate', mot] = n,
            l = this.laerer(hvem);
        this.vis(l, tekst, 1.7 + tekst.length * 0.052);
        l.gest = gest;
        this.pek = mot ? this.punkt(mot) : null;
    }
    private pek: P | null = null;
    private snakkMed(l: Laerer) {
        const id = this.maalid,
            mine = this.egen ? (this.linjer(id) ?? []).filter((q) => q[0] === l.id) : [];
        this.s.vendMot(l.f);
        if (this.boble || this.ko.length) return;
        if (mine.length) return void this.ko.push(...mine);
        const e = ELLERS[l.id];
        this.ko.push([l.id, e[(l.f.bunt = (l.f.bunt | 0) + 1) % e.length]]);
    }
    /** Står du lenge uten å komme videre, sier læreren det en gang til. */
    private hjelp(dt: number, id: string) {
        const { s } = this;
        this.stille = s.farten < 0.3 && s.jeg.slag < 0 && !s.tavle.s.vindu ? this.stille + dt : 0;
        if (this.stille < 14 || !this.sagt.has(id) || this.boble) return;
        this.stille = 0;
        const l = this.linjer(id)?.at(-1);
        if (l && L(this.laerer(l[0]).f, s.jeg.x, s.jeg.z) < 14) this.ko.push(l);
    }

    /* ---------- det de gjør ---------- */
    /** Hvor hver av dem vil stå nå. Tallet er veien de ser når de ikke ser på deg. */
    private plassen(l: Laerer, id: string): [P, number] {
        const o = (n: string): P => OYSTED[n],
            etter = (...m: string[]) => m.includes(id),
            igjen = this.g.iland || etter('baat', 'reis');
        if (igjen && !this.g.iland)
            // Alle kommer til brygga for å vinke deg av gårde.
            switch (l.id) {
                case 'tora':
                    return [paa(KAIA.u + 3.4, KAIA.fra + 0.6), Math.PI];
                case 'ask':
                    return [paa(KAIA.u + 5.2, KAIA.fra + 1.4), Math.PI + 0.3];
                case 'runa':
                    return [paa(KAIA.u - 3.6, KAIA.fra + 1), Math.PI - 0.2];
                case 'nils':
                    return [paa(KAIA.u - 5.4, KAIA.fra + 0.4), Math.PI - 0.4];
                case 'sverre':
                    return [paa(KAIA.u + 6.8, KAIA.fra + 0.2), Math.PI + 0.4];
            }
        switch (l.id) {
            case 'tora':
                return id === 'oks'
                    ? [paa(-3.7, 95.6), -1.9]
                    : id === 'hogg'
                      ? [paa(-1.6, 88.5), Math.PI + 0.5]
                      : [o('tora'), 0.1];
            case 'ask': {
                const n = this.lagt;
                return id === 'bru' && n > 0
                    ? [paa(BRUA.u + 0.8, BRUA.sor - n * BIT + 1.1), Math.PI]
                    : id === 'siv' || id === 'sekk'
                      ? [paa(BRUA.u + 3, BRUA.nord - 2.4), Math.PI]
                      : id === 'bru' || id === 'hogg'
                        ? [paa(BRUA.u + 2.9, BRUA.sor + 2.4), 0.2]
                        : [paa(BRUA.u + 7.7, BRUA.sor + 4.6), Math.PI - 0.5];
            }
            case 'runa':
                return id === 'siv' ? [paa(12.6, 19.4), 0.2] : [o('runa'), -2.4];
            case 'nils':
                // Han blir med bort til bålet for å se at det går bra.
                return id === 'mat' ? [paa(3.8, 8), -2.2] : [o('nils'), 2.3];
            case 'sverre':
                return id === 'dukke'
                    ? [paa(14.6, -62), -2.6]
                    : id === 'seil'
                      ? [paa(37.5, -80.5), 2.2]
                      : [o('sverre'), 0];
            case 'kaptein':
                return [o('vilja'), 0.3];
        }
    }
    private lev(l: Laerer, dt: number, id: string) {
        const { s } = this,
            { f } = l,
            j = s.jeg,
            [til, r] = this.plassen(l, id),
            d = L(til as P, f.x, f.z),
            deg = L(f, j.x, j.z);
        f.holder = null;
        f.slag = -1;
        f.fisker = -1;
        f.gjor = null;
        // Står du der hen skal stå, blir hen stående ved siden av deg.
        const gaar = d > (deg < 1.6 ? 1.1 : 0.35);
        if (gaar && d > 24 && deg > 26 && !this.synlig(f) && !this.synlig(til)) {
            // Langt unna deg er hen bare framme. Ingen skal vente på at noen går over øya.
            f.x = til.x;
            f.z = til.z;
        } else if (gaar) {
            // Sverre viser vei og venter når du blir hengende etter.
            const venter = l.id === 'sverre' && id === 'seil' && deg > 13 && d > 3;
            if (venter) {
                f.fart *= Math.exp(-7 * dt);
                f.vilR = Math.atan2(j.x - f.x, j.z - f.z);
                f.gjor = 'vinke';
            } else {
                const fart = Math.min(4.6, 1.5 + d);
                f.vilR = Math.atan2(til.x - f.x, til.z - f.z);
                const p = {
                    x: f.x + Math.sin(f.vilR) * Math.min(d, fart * dt),
                    z: f.z + Math.cos(f.vilR) * Math.min(d, fart * dt),
                };
                s.kolliderer(p, 0.3, f.y);
                f.x = p.x;
                f.z = p.z;
                f.fart += (fart / 5 - f.fart) * Math.min(1, dt * 6);
                f.fase += dt * (5 + fart * 1.4);
            }
        } else {
            f.fart *= Math.exp(-8 * dt);
            if (l.id === 'sverre' && id === 'seil' && deg < 10 && !this.sagt.has('utkikk')) {
                this.sagt.add('utkikk');
                this.ko.push(['sverre', 'Der er de. Rull unna når de slår!', 'peke', 'leir']);
            }
            this.syssel(l, id, r, deg);
        }
        // Folk går til side for deg, så du aldri står inni noen.
        const dx = f.x - j.x,
            dz = f.z - j.z,
            naer = Math.hypot(dx, dz);
        if (naer < 0.85 && Math.abs(f.y - j.y) < 1.5) {
            const v = naer > 0.05 ? Math.atan2(dx, dz) : j.r + 1.6,
                p = {
                    x: f.x + Math.sin(v) * Math.min(0.85 - naer, dt * 5),
                    z: f.z + Math.cos(v) * Math.min(0.85 - naer, dt * 5),
                };
            s.kolliderer(p, 0.3, f.y);
            f.x = p.x;
            f.z = p.z;
        }
        f.y = this.golv(f, f.y + 0.7);
        drei(f, dt, 7);
    }
    /** Bakken, eller brua og brygga når hen står der. */
    private golv(p: P, under: number) {
        const { s } = this;
        // Ingen går under brua. Kommer hen dit fra den lave bredden, løftes hen opp på den.
        const u = p.x - OYA.x - BRUA.u,
            v = p.z - OYA.z,
            bru = Math.abs(u) < BRUA.bred && v < BRUA.sor && v > BRUA.nord ? BRUA.hoyde + 1 : -99;
        return Math.max(s.gulv(p.x, p.z), s.hoyder.stotte(p.x, p.z, Math.max(under, bru)) ?? -99);
    }
    private synlig(p: P) {
        const c = this.s.kamera.c,
            v = V.set(p.x - c.position.x, 0, p.z - c.position.z);
        c.getWorldDirection(V2);
        return v.lengthSq() < 60 * 60 && v.dot(V2) > 0;
    }
    /** Det hen holder på med når hen er framme: snakker, peker, vinker, eller jobber. */
    private syssel(l: Laerer, id: string, r: number, deg: number) {
        const { s } = this,
            { f } = l,
            j = s.jeg,
            mot = Math.atan2(j.x - f.x, j.z - f.z),
            t = s.naa;
        if (this.boble?.l === l && l.gest) {
            const peker = l.gest === 'peke' && this.pek;
            f.vilR = peker ? Math.atan2(this.pek!.x - f.x, this.pek!.z - f.z) : mot;
            f.gjor = l.gest;
            return;
        }
        if (id === 'tora' && l.id === 'tora') {
            f.vilR = mot;
            f.gjor = 'vinke';
            return;
        }
        if (s.baatturen.paaSjoen) {
            // Avskjeden. Alle står på stranda og vinker til du er borte i disen.
            f.vilR = mot;
            f.gjor = (t + f.id * 1.7) % 6 < 5 ? 'vinke' : null;
            return;
        }
        if (this.g.iland || id === 'reis' || id === 'baat') {
            f.vilR = deg < 40 ? mot : r;
            if (deg < 22 && (t + f.id * 1.7) % 6 < 3.4) f.gjor = 'vinke';
            return;
        }
        const min = (this.linjer(id) ?? []).some((q) => q[0] === l.id);
        // Er det hens tur til å lære deg noe, ser hen på deg når du er nær.
        if (deg < 6 && min) {
            f.vilR = mot;
            return;
        }
        f.vilR = r;
        switch (l.id) {
            case 'ask':
                // Banker i vei på brua eller på bukken.
                f.holder = 'hammer';
                f.slag = this.hamrer > 0 || id !== 'bru' ? (t * 1.15) % 1 : -1;
                if (f.slag > 0.4 && f.slag < 0.45 && deg < 45) this.bank(f);
                return;
            case 'nils': {
                const q = (t % 15) / 15;
                f.fisker = q < 0.93 ? q : -1;
                return;
            }
            case 'sverre':
                if (id === 'dukke') f.vilR = Math.PI + 0.7;
                return;
            case 'tora':
                if (deg > 14) f.vilR = 0.1;
                else if (deg < 5) f.vilR = mot;
        }
    }
    private banket = 0;
    private bank(f: Figur) {
        const { s } = this;
        if (s.naa - this.banket < 0.5) return;
        this.banket = s.naa;
        lyd('hugg', 0.5 * styrkeVed(L(f, s.jeg.x, s.jeg.z), 45));
        s.effekter.sprut(f.x + Math.sin(f.r) * 0.6, f.y + 0.6, f.z + Math.cos(f.r) * 0.6, 3, FLIS, {
            fart: 1.8,
            opp: 2.4,
            s: 0.09,
        });
    }

    /* ---------- brua ---------- */
    private get lagt() {
        return this.har('oy:bru') ? BRUA.planker : (this.g['oy:planke'] ?? 0);
    }
    /** Gulvet på brua så langt den er lagt, tauene på sidene, og sperra der den slutter. */
    private brua() {
        const n = this.lagt,
            flater: Flate[] = [],
            vegger: Vegg[] = [],
            y = BRUA.hoyde,
            slutt = BRUA.sor - n * BIT;
        if (n > 0) {
            const midt = paa(BRUA.u, (BRUA.sor + slutt) / 2);
            flater.push({
                ...midt,
                r: 0,
                hl: BRUA.bred + 0.1,
                hb: (BRUA.sor - slutt) / 2 + 0.02,
                y,
            });
            for (const k of [-1, 1])
                vegger.push({
                    ...paa(BRUA.u + k * (BRUA.bred + 0.12), (BRUA.sor + slutt) / 2),
                    r: 0,
                    hl: 0.08,
                    hb: (BRUA.sor - slutt) / 2,
                    y0: y - 0.3,
                    y1: y + 0.8,
                    glatt: true,
                });
        }
        if (n < BRUA.planker)
            vegger.push({
                ...paa(BRUA.u, slutt - 0.15),
                r: 0,
                hl: BRUA.bred + 0.25,
                hb: 0.1,
                y0: y - 1,
                y1: y + 6,
                glatt: true,
            });
        this.s.hoyder.sett('oya:bru', { flater, vegger });
    }
    private hamrer = 0;
    private leggPlanke() {
        const { s } = this,
            g = this.g;
        if (!this.ta('planke', 1)) return;
        const n = gjor(s.sp, 'oy:planke'),
            v = BRUA.sor - (n - 0.5) * BIT,
            p = paa(BRUA.u, v);
        s.vendMot(p);
        s.jeg.kvetsj = 0.14;
        this.hamrer = 1.6;
        this.brua();
        lyd('dunk', 0.5);
        s.effekter.sprut(p.x, BRUA.hoyde + 0.3, p.z, 16, FLIS, { fart: 3, opp: 4, s: 0.12 });
        if (n >= BRUA.planker) {
            gjor(s.sp, 'oy:bru');
            this.brua();
            setTimeout(() => {
                if (s.sp.gjort !== g) return;
                lyd('seier', 0.8);
                s.tall.vis('Brua er hel!', p.x, BRUA.hoyde + 2.4, p.z, 'ord', 1.6, 2);
                s.effekter.sprut(p.x, BRUA.hoyde + 1, p.z, 40, GULL, {
                    fart: 4,
                    opp: 7,
                    s: 0.17,
                    liv: 1.4,
                    glo: true,
                });
                // Først det som står over brua, og så det Ask sier.
                setTimeout(() => {
                    if (s.sp.gjort === g)
                        this.ko.unshift(['ask', 'Takk! Ta skinnet og steinene mine.', 'prate']);
                }, 1300);
                this.gave(this.laerer('ask').f, [
                    ['skinn', 1],
                    ['stein', 2],
                ]);
            }, 1100);
        }
        this.lagre();
    }
    /** Læreren gir deg noe, og det spretter over til deg. */
    private gave(f: { x: number; z: number }, l: [Tingen, number][]) {
        const { s } = this,
            j = s.jeg;
        // Er du langt unna, kommer det til deg der du er.
        const fra = L(f, j.x, j.z) < 14 ? f : j;
        for (const [t, n] of l) s.slippTing(t, n, fra.x, s.gulv(fra.x, fra.z) + 1.3, fra.z);
    }
    private bygg(dt: number) {
        const sc = this.scene!,
            n = this.lagt;
        this.hamrer = Math.max(0, this.hamrer - dt);
        for (let i = 0; i < BRUA.planker; i++) {
            if (i >= n) continue;
            const for_ = sc.biter[i];
            if (for_ >= 1) continue;
            sc.biter[i] = Math.min(1, for_ + dt / 1.25);
            // Et smell for hver planke som lander.
            const k = (t: number) => Math.floor((t - 0.2) / 0.085);
            if (sc.biter[i] > 0.2 && k(sc.biter[i]) !== k(for_)) lyd('steg', 0.7);
        }
    }

    /* ---------- raset ---------- */
    private rasting(i: number): Ting | undefined {
        const p = paa(RASET[i][0], RASET[i][1]);
        return [...this.s.natur.naert(p.x, p.z, 0.6)].find((t) => t.slag === 'stein');
    }
    private borte(i: number) {
        return this.har('oy:ras') || !!this.g[`oy:stein:${i + 1}`];
    }
    /** Steinene du har hakket bort, blir borte. De andre er for høye og glatte til å komme over. */
    private raset(alt = false) {
        const { s } = this,
            vegger: Vegg[] = [];
        RASET.forEach(([u, v], i) => {
            const t = this.rasting(i);
            if (this.borte(i)) {
                if (t && alt) s.natur.ta(t, 1e9);
                this.scene!.ras[i] ||= alt ? 1 : 0.001;
                return;
            }
            vegger.push({
                ...paa(u, v - 1.1),
                r: 0,
                hl: 1.75,
                hb: 1.75,
                rund: true,
                y1: 13,
                glatt: true,
            });
        });
        if (!this.har('oy:ras'))
            for (const k of [-1, 1])
                vegger.push({
                    ...paa(SKAR + k * 6.3, -30),
                    r: 0,
                    hl: 2.6,
                    hb: 5,
                    y1: 13,
                    glatt: true,
                });
        s.hoyder.sett('oya:ras', { vegger });
    }
    /** Du fikk løs noe. Spillet kaller denne for alt du hogger, hakker og plukker. */
    hentet(t: Ting) {
        if (!this.egen || t.slag !== 'stein') return;
        const { s } = this,
            i = RASET.findIndex(([u, v]) => L(paa(u, v), t.x, t.z) < 0.6);
        if (i < 0 || this.borte(i)) return;
        this.g[`oy:stein:${i + 1}`] = 1;
        gjor(s.sp, 'oy:stein');
        s.natur.borte.set(t.id, 1e9);
        lyd('fall', 1);
        lyd('dunk', 0.6);
        s.kamera.stot(0.3);
        for (let k = 0; k < 3; k++)
            s.effekter.sprut(
                t.x,
                t.y + 0.4 + k * 0.8,
                t.z - 1,
                12,
                ['#a9a4ba', '#d6d1e2', '#b8a68a'],
                {
                    fart: 4,
                    opp: 4 + k,
                    s: 0.26,
                    liv: 1.1,
                    spred: 1.3,
                }
            );
        this.raset();
        if (RASET.every((_, k) => this.borte(k))) this.gjennom();
        this.lagre();
    }
    private gjennom() {
        const { s } = this;
        if (this.g['oy:ras']) return;
        gjor(s.sp, 'oy:ras');
        this.raset();
        lyd('seier', 0.7);
        const p = OYSTED.ras;
        s.tall.vis('Veien er åpen!', p.x, s.gulv(p.x, p.z) + 3, p.z, 'ord', 1.6, 2);
        this.lagre();
    }

    /* ---------- strømmen ---------- */
    private uti = 0;
    private skyller = 0;
    /** I sundet og langt ute er strømmen for sterk. En bølge tar deg med og legger deg på land igjen. */
    private strommen(dt: number) {
        const { s } = this,
            j = s.jeg,
            u = j.x - OYA.x,
            v = j.z - OYA.z;
        if (this.skyller > 0) {
            const for_ = this.skyller;
            this.skyller -= dt;
            // Midt i bølgen, når skjermen er dekket, flytter vi deg.
            if (for_ > 0.75 && this.skyller <= 0.75) this.iLand();
            return;
        }
        // Et hopp opp av vannet slipper deg ikke løs.
        const uti = s.kropp.modus === 'svom' || (this.uti > 0 && s.kropp.modus === 'luft');
        if (!uti || s.nede > 0) return void (this.uti = 0);
        const aapent = aapne(this.g),
            her = delen(j.x, j.z),
            inn = innPaaLand(j.x, j.z),
            sund = Math.abs(v - sundet(u)) < 19 && Math.abs(u) < 150,
            tjern = L(TJERNET, j.x, j.z) < TJERNET.r + 8;
        if (tjern) return void (this.uti = 0);
        if (!sund && inn > -16 && her && aapent.includes(her)) return void (this.uti = 0);
        this.uti += dt;
        // Først drar den i deg, mot det siste stedet du slapp til.
        const m = SKYLT[this.sisteDel],
            q = L(m, j.x, j.z) || 1,
            k = dt * (5 + this.uti * 6);
        s.kropp.dytt(((m.x - j.x) / q) * k, ((m.z - j.z) / q) * k);
        if (Math.random() < dt * 24)
            s.effekter.sprut(j.x, j.y + 1, j.z, 2, VANN, { fart: 3, opp: 2.6, s: 0.17, liv: 0.6 });
        if (this.uti > STROM) this.skyll();
    }
    private skyll() {
        const { s } = this;
        if (this.skyller > 0) return;
        this.uti = 0;
        this.skyller = 1.45;
        this.bolge.classList.remove('paa');
        void this.bolge.offsetWidth;
        this.bolge.classList.add('paa');
        lyd('skvulp', 1);
        s.kamera.stot(0.3);
    }
    /** Den siste delen av øya du har kommet til. */
    private get sisteDel(): Del {
        const j = this.s.jeg,
            her = delen(j.x, j.z),
            l = aapne(this.g);
        return her && l.includes(her) ? her : l[l.length - 1];
    }
    private iLand() {
        const { s } = this,
            m = SKYLT[this.sisteDel];
        s.flyttTil(m.x, m.z, m.r);
        s.jeg.kvetsj = 0.3;
        s.effekter.sprut(m.x, s.jeg.y + 0.6, m.z, 30, VANN, { fart: 4, opp: 5, s: 0.18, liv: 0.9 });
        s.tavle.si('Strømmen er for sterk. En bølge tok deg i land.');
    }
    /** Er du et sted du ikke skulle kunne komme til ennå? Da tar havet deg tilbake. */
    private vent = 0;
    private sperret() {
        const { s } = this,
            j = s.jeg,
            her = delen(j.x, j.z);
        if (!vedOya(j.x, j.z) || s.kropp.modus !== 'gaa' || s.nede > 0 || this.skyller > 0)
            return void (this.vent = 0);
        const paaBrua = Math.abs(j.x - OYA.x - BRUA.u) < 3 && j.y > BRUA.hoyde - 1;
        // Gjennom raset, uten å ta hver eneste stein.
        if (
            her === 'nord' &&
            !this.g['oy:ras'] &&
            (this.g['oy:stein'] ?? 0) >= 2 &&
            Math.abs(j.x - OYA.x - SKAR) < 10
        )
            return this.gjennom();
        if (!her || paaBrua || aapne(this.g).includes(her)) return void (this.vent = 0);
        // På grensa skal ingen ting skje. Først et stykke inn på den andre siden.
        const v = j.z - OYA.z,
            u = j.x - OYA.x;
        if (Math.min(Math.abs(v - sundet(u)), Math.abs(v - ryggen(u))) < 5) return;
        if (++this.vent > 20) this.skyll();
    }

    /* ---------- nye steder ---------- */
    private stedene() {
        const { s } = this,
            j = s.jeg,
            her = delen(j.x, j.z);
        if (!her || s.kropp.modus !== 'gaa') return;
        const v = j.z - OYA.z;
        if (!this.g['oy:hopp'] && her === 'sor' && v < STOKKEN.v - 0.6 && v > STOKKEN.v - 4)
            this.g['oy:hopp'] = 1;
        if (her === 'tun' && v < BRUA.nord - 1 && !this.g['oy:tun']) {
            this.g['oy:tun'] = 1;
            s.tavle.nyttSted('Tunet', 'Her bor Runa og Nils');
            lyd('lur', 0.5);
        }
        if (her === 'nord' && this.g['oy:ras'] && !this.g['oy:nord']) {
            this.g['oy:nord'] = 1;
            s.tavle.nyttSted('Nordsida', 'Herfra ser du fastlandet');
            lyd('lur', 0.5);
        }
    }

    /* ---------- halmdukkene ---------- */
    private slo = -1;
    private dukkene() {
        const { s } = this,
            j = s.jeg,
            for_ = this.slo;
        this.slo = j.slag;
        if (for_ >= 0.38 || j.slag < 0.38 || !this.har('oy:ras')) return;
        const i = this.dukkeVed(3.4);
        if (i < 0) return;
        const [u, v] = DUKKER[i],
            p = paa(u, v),
            r = Math.atan2(p.x - j.x, p.z - j.z);
        if (Math.abs(vinkel(j.r, r)) > 1.1) return;
        const q = this.scene!.gynger[i],
            hardt = j.kombo === 3 ? 1.5 : 1;
        q.r = r;
        q.f += 5.2 * hardt;
        lyd('treff', 0.8);
        s.kamera.stot(0.1 * hardt);
        s.frys = 0.05;
        const y = s.gulv(p.x, p.z);
        s.effekter.sprut(p.x, y + 1.1, p.z, 12, HALM, { fart: 4, opp: 4, s: 0.13, liv: 1.1, g: 5 });
        s.tall.vis(hardt > 1 ? 'Bra!' : 'Dunk!', p.x, y + 2.1, p.z, 'stort', hardt);
        if (!this.g['lagd:klubbe']) return;
        gjor(s.sp, 'oy:dukke');
        s.tavle.endret();
        if (this.g['oy:dukke'] === 3) {
            lyd('fro', 0.7);

            this.lagre();
        }
    }
    /** Dukka du står ved, eller -1. */
    private dukkeVed(d: number) {
        const { x, z } = this.s.jeg;
        return DUKKER.findIndex(([u, v]) => L(paa(u, v), x, z) < d);
    }

    /* ---------- tussene ---------- */
    private flokk: Kryp[] = [];
    /** Hvilken av de fire hver tusse er. */
    private nr = new Map<number, number>();
    private get tusserIgjen() {
        let n = 0;
        for (let i = 1; i <= SJEFEN; i++) if (!this.g[`oy:tusse:${i}`]) n++;
        return n;
    }
    private leir = paa(SEILET.u - 3.4, SEILET.v + 3.8);
    private prat = 3;
    private stilt = 1.1;
    private tussene(dt: number) {
        const { s } = this,
            j = s.jeg,
            skal = !!this.g['oy:ras'] && !this.g['oy:seil'] && s.nede <= 0,
            lever = this.flokk.filter((k) => s.fiender.liste.includes(k));
        if (!skal) return void (lever.length && s.nede <= 0 && this.jagTussene());
        // Et øyeblikks stillhet før sjefen kommer.
        if (!this.flokk.length) this.lagTussene();
        else if (lever.length || !this.tusserIgjen) this.stilt = 1.1;
        else if ((this.stilt -= dt) < 0) this.lagTussene();
        const roen = this.flokk.every((k) => k.t === 'ro' || k.t === 'dod');
        this.flokk.forEach((k, i) => {
            const nr = this.nr.get(k.id)!;
            if (k.t === 'dod') {
                if (!this.g[`oy:tusse:${nr}`]) {
                    this.g[`oy:tusse:${nr}`] = 1;
                    s.tavle.endret();
                    if (!this.tusserIgjen) this.vunnet();
                    this.lagre();
                }
                return;
            }
            // De danser rundt bålet sitt og er stolte av seilet, helt til de ser deg.
            if (k.t === 'ro') {
                const v = s.naa * 0.55 + (i / 3) * 6.283;
                k.vei = {
                    x: this.leir.x + Math.sin(v) * 2.5,
                    z: this.leir.z + Math.cos(v) * 2.5,
                    fart: 0.5,
                };
            }
        });
        if (roen && (this.prat -= dt) < 0) {
            this.prat = 3.4;
            const k = this.flokk.find((q) => q.t === 'ro');
            const d = k ? L(k, j.x, j.z) : 99;
            if (k && d < 40) {
                villyd(s, 'fnis', k.x, k.z, 0.7, 50);
                s.tall.vis(
                    TUSSEPRAT[this.nrPrat++ % TUSSEPRAT.length],
                    k.x,
                    s.gulv(k.x, k.z) + 1.9,
                    k.z,
                    'tale',
                    1,
                    2.2,
                    k
                );
            }
        }
    }
    private nrPrat = 0;
    /** Først de tre små. Sjefen sover i teltet sitt til de er borte, og kommer ut når det blir stille. */
    private lagTussene() {
        const { s } = this,
            smaa = [1, 2, 3].filter((i) => !this.g[`oy:tusse:${i}`]);
        this.flokk = [];
        for (const i of smaa) {
            const v = (i / 3) * 6.283;
            this.tusse(i, this.leir.x + Math.sin(v) * 2.4, this.leir.z + Math.cos(v) * 2.4);
        }
        if (smaa.length) return;
        const p = paa(TUSSETELT.u, TUSSETELT.v),
            k = this.tusse(SJEFEN, p.x, p.z);
        k.t = 'jag';
        k.sint = 1;
        s.kamera.stot(0.25);
        villyd(s, 'brol', p.x, p.z, 0.8, 90);
        s.tall.vis('Hvem vekket meg?!', p.x, s.gulv(p.x, p.z) + 3.1, p.z, 'tale rop', 1.2, 2.6, p);
        for (let n = 0; n < 3; n++) s.stov(p.x + n - 1, s.gulv(p.x, p.z), p.z, 6);
    }
    private tusse(i: number, x: number, z: number) {
        const sjef = i === SJEFEN,
            k = nyttKryp('tusse', x, z, sjef ? 1.2 : 0.5);
        // De slår svakt, men tåler litt, så du rekker å lære deg å rulle unna.
        k.liv = k.maks = sjef ? 74 : 26;
        if (sjef) k.stor = 1.45;
        this.nr.set(k.id, i);
        k.bo = 'oya';
        k.vaken = 0.55;
        k.hx = this.leir.x;
        k.hz = this.leir.z;
        this.flokk.push(this.s.fiender.legg(k));
        return k;
    }
    private jagTussene() {
        this.s.fiender.fjern(this.flokk);
        this.flokk = [];
    }
    private vunnet() {
        const { s } = this;
        lyd('seier', 0.9);
        s.tavle.si('Tussene er slått. Ta seilet!', 'god');
    }
    private taSeilet() {
        const { s } = this,
            sc = this.scene!;
        s.vendMot(paa(SEILET.u, SEILET.v));
        gjor(s.sp, 'oy:seil');
        this.stillSeilet();
        sc.rull.visible = true;
        this.jagTussene();
        s.effekter.sprut(s.jeg.x, s.jeg.y + 1.6, s.jeg.z, 30, GULL, {
            fart: 4,
            opp: 6,
            s: 0.16,
            liv: 1.3,
            glo: true,
        });
        lyd('seier', 0.7);
        s.tavle.nyttSted('Seilet til Vilja', 'Båten ligger ved brygga i nord');
        this.lagre();
    }
    /** Seilet ligger rullet over skulderen din til det henger på masta. */
    private baer(dt: number) {
        const sc = this.scene!,
            { jeg: j } = this.s;
        if (this.heiser > 0) {
            this.heiser -= dt;
            const k = 1 - klem(this.heiser / 1.2, 0, 1),
                m = OYSTED.baat;
            sc.rull.position.set(
                j.x - OYA.x + (m.x - j.x) * k,
                j.y + 1.4 + Math.sin(k * Math.PI) * 2.4 + k * 1.4,
                j.z - OYA.z + (m.z - j.z) * k
            );
            sc.rull.rotation.set(0, j.r + k * 6, Math.PI / 2);
            if (this.heiser <= 0) this.seilOppe();
            return;
        }
        if (!sc.rull.visible) return;
        const c = Math.cos(j.r),
            q = Math.sin(j.r);
        sc.rull.position.set(j.x - OYA.x - q * 0.34, j.y + 1.12 + j.hopp, j.z - OYA.z - c * 0.34);
        sc.rull.rotation.set(0, j.r, Math.PI / 2 - 0.35);
        sc.rull.scale.setScalar(0.8);
    }
    private heiser = 0;
    private hengOpp() {
        if (this.heiser > 0) return;
        this.s.vendMot(OYSTED.baat);
        this.s.jeg.kast = 0.34;
        this.heiser = 1.2;
        lyd('sving', 0.8);
    }
    private seilOppe() {
        const { s } = this,
            m = OYSTED.baat;
        this.heiser = 0;
        gjor(s.sp, 'oy:baat');
        this.stillSeilet();
        lyd('seier', 0.9);
        s.kamera.stot(0.12);
        s.effekter.sprut(m.x, 3, m.z, 34, ['#d9553f', '#fbf1da', '#f2c04e'], {
            fart: 7,
            opp: 6,
            s: 0.13,
            liv: 1.4,
        });
        s.tall.vis('Seilet er oppe!', m.x, 5.6, m.z, 'ord', 1.7, 2.2);
        this.lagre();
    }

    /* ---------- ting ---------- */
    /** Det du har på deg, og det folk på øya tar vare på for deg. */
    private antall(t: Tingen) {
        const { sekk, bank } = this.s.sp;
        return antall(sekk, t) + antall(bank, t);
    }
    private ta(t: Tingen, n: number) {
        const { sekk, bank } = this.s.sp;
        if (this.antall(t) < n) return false;
        for (const l of [sekk, bank])
            l.forEach((p, i) => {
                if (!p || p.t !== t || n <= 0) return;
                const k = Math.min(p.n, n);
                n -= k;
                p.n -= k;
                if (!p.n) l[i] = null;
            });
        this.s.tavle.endret();
        return true;
    }
    private lagre() {
        const { s } = this;
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    /** Pinner og siv kommer igjen fort, så ingen blir stående og vente. */
    tilbake(slag: string, sek: number) {
        if (!this.egen) return sek;
        return HENT[slag as keyof typeof HENT]?.redskap === 'hand'
            ? Math.min(sek, 30)
            : Math.min(sek, 80);
    }
    /** Er strømmen eller en bølge i ferd med å ta deg? */
    get skylles() {
        return this.skyller > 0;
    }

    /* ---------- målet ---------- */
    /** Mangler du noe til det du skal lage, er det dét du skal finne først. */
    maalet(m: Maal): Maal {
        if (!this.egen) return m;
        const nytt = (tillegg: string, tekst: string, sted: string, ikon = m.ikon): Maal => ({
            ...m,
            id: `${m.id}:${tillegg}`,
            tekst,
            ikon,
            sted: `oy:${sted}`,
            n: ['oy:-', 1],
        });
        // Brua trenger en planke for hver bit som er igjen. Har du begynt å legge, bruker du opp det du har.
        if (m.id === 'bru') {
            const igjen = BRUA.planker - this.lagt,
                har = this.antall('planke');
            if (har >= igjen || (this.lagt && har)) return m;
            const { inn } = OPPSKRIFTER.find((o) => o.id === 'planke')!,
                ved = inn[0][1];
            return this.antall('tre') >= ved
                ? {
                      ...nytt('sag', 'Sag planker på bukken', 'bukk', 'planke'),
                      n: ['har:planke', igjen],
                  }
                : {
                      ...nytt('tre', 'Hogg ved til planker', 'skog', 'tre'),
                      n: ['har:tre', ved * (igjen - har)],
                  };
        }
        const trenger = TRENGER[m.id] ?? [];
        for (const [t, n] of trenger) {
            const har = this.antall(t);
            if (har >= n) continue;
            const q = nytt(
                t,
                `${t === 'tre' ? (this.g['lagd:oks1'] ? 'Hogg ved' : 'Finn pinner') : t === 'stein' ? 'Finn stein' : 'Plukk siv'} til ${TIL[m.id]}`,
                t === 'tre'
                    ? this.g['lagd:oks1']
                        ? 'skog'
                        : 'pinner'
                    : t === 'stein'
                      ? 'stein'
                      : 'siv',
                t
            );
            return { ...q, n: [`har:${t}`, n] };
        }
        if (m.id === 'fisk' && !this.g.stang) return nytt('stang', 'Lån stanga til Nils', 'nils');
        if (m.id === 'mat') {
            if (MAT.some(([t]) => antall(this.s.sp.sekk, t)))
                return nytt('spis', 'Spis fisken', '');
            if (!this.antall('fisk')) return nytt('fisk', 'Få en fisk til', 'dupp', 'fisk');
        }
        if (m.id === 'baat') return { ...m, tekst: 'Heng seilet på masta' };
        if (m.id === 'seil' && !this.tusserIgjen) return nytt('ta', 'Ta seilet', 'seilet');
        return m;
    }
    private naermest(d: number, f: (t: Ting) => boolean): P | null {
        const { x, z } = this.s.jeg,
            aapent = aapne(this.g);
        let best: Ting | null = null,
            q = d;
        for (const t of this.s.natur.naert(x, z, d)) {
            if (!f(t)) continue;
            const l = L(t, x, z);
            if (l >= q || !aapent.includes(delen(t.x, t.z)!)) continue;
            q = l;
            best = t;
        }
        return best;
    }
    private get paaBrua() {
        const u = this.s.jeg.x - OYA.x,
            v = this.s.jeg.z - OYA.z;
        return Math.abs(u - BRUA.u) < 1.9 && v < BRUA.sor && v > BRUA.nord;
    }
    /** Der pila peker nå. Er det sund eller berg imellom, går den først til brua eller skaret. */
    pila(navn: string): P | null {
        const { s } = this,
            p = this.punkt(navn),
            der = p && delen(p.x, p.z);
        let her = delen(s.jeg.x, s.jeg.z);
        // Midt på brua peker pila rett fram til du er over, og ikke skrått ut over tauet.
        if (this.g['oy:bru'] && p && this.paaBrua) her = p.z < s.jeg.z ? 'sor' : 'tun';
        if (!p || !this.scene || !her || !der || her === der) return p;
        // Mens du bygger brua eller hakker i raset, er det nettopp der du skal være.
        if (!aapne(this.g).includes(der)) return p;
        const nord = DELER.indexOf(der) > DELER.indexOf(her),
            // Fra tunet er det brua sørover og skaret nordover.
            bru = her === 'sor' || (her === 'tun' && !nord),
            [naer, borte] = (
                bru
                    ? [paa(BRUA.u, BRUA.sor + 1), paa(BRUA.u, BRUA.nord - 1.5)]
                    : [paa(SKAR, ryggen(SKAR) + 9), paa(SKAR, ryggen(SKAR) - 10)]
            ).sort((a, b) => (nord ? b.z - a.z : a.z - b.z)),
            // Er du framme ved den ene enden, eller på vei over, er det den andre som gjelder.
            forbi = nord ? s.jeg.z < naer.z + 2.5 : s.jeg.z > naer.z - 2.5,
            q = forbi && Math.abs(s.jeg.x - naer.x) < 4 ? borte : naer;
        return { ...q, y: s.gulv(q.x, q.z) + 2.4 };
    }
    /** Det målet gjelder: det nærmeste du faktisk kan plukke, læreren slik hen står nå, eller benken. */
    punkt(navn: string): P | null {
        const { s } = this,
            fast = OYSTED[navn] ?? null,
            opp = (p: P | null, h: number): P | null =>
                p && { x: p.x, z: p.z, y: s.gulv(p.x, p.z) + h },
            hode = (id: Oyrolle) => {
                const f = this.folk.find((l) => l.id === id)?.f;
                return f ? { x: f.x, z: f.z, y: f.y + 2.7 } : null;
            };
        if (!this.scene) return fast;
        switch (navn) {
            case '':
                return null;
            case 'tora':
            case 'nils':
            case 'sverre':
                return hode(navn);
            case 'pinner': {
                const pinne = this.antall('tre') < 3;
                return opp(
                    this.naermest(60, (t) => t.slag === (pinne ? 'pinne' : 'smaastein')),
                    1.1
                );
            }
            case 'stein':
                return opp(this.naermest(70, (t) => t.slag === 'smaastein') ?? OYSTED.benk, 1.1);
            case 'skog':
                return opp(this.naermest(60, (t) => HENT[t.slag]?.redskap === 'oks') ?? fast, 3.2);
            case 'siv':
                return opp(this.naermest(90, (t) => t.slag === 'siv') ?? fast, 2);
            case 'bru': {
                // Står du ikke rett foran brua, går veien om enden av den. Ellers går du ut i elva.
                const { x, z } = s.jeg,
                    skjevt = Math.abs(x - OYA.x - BRUA.u) > BRUA.bred * 0.8;
                if (skjevt && z - OYA.z > BRUA.sor - 1)
                    return { ...paa(BRUA.u, BRUA.sor + 1.6), y: BRUA.hoyde + 1.8 };
                const p = paa(BRUA.u, BRUA.sor - this.lagt * BIT + 0.7);
                return { ...p, y: BRUA.hoyde + 1.8 };
            }
            case 'runa':
                return opp(OYSTED.benk, 2.4);
            case 'stubbe':
            case 'bukk':
                return opp(fast, 1.8);
            case 'baal':
                return opp(fast, 2.6);
            case 'dupp': {
                const { u, v, r } = TJERNBRYGGE,
                    p = paa(u + Math.sin(r) * 1.4, v + Math.cos(r) * 1.4);
                return opp(p, 1.9);
            }
            case 'ras': {
                const { x, z } = s.jeg,
                    l = RASET.map(([u, v], i) => ({ ...paa(u, v), i }))
                        .filter((p) => !this.borte(p.i))
                        .sort((a, b) => L(a, x, z) - L(b, x, z));
                return opp(l[0] ?? fast, 2.2);
            }
            case 'dukker': {
                const { x, z } = s.jeg,
                    l = DUKKER.map(([u, v]) => paa(u, v)).sort((a, b) => L(a, x, z) - L(b, x, z));
                return opp(l[0], 2.5);
            }
            case 'leir': {
                const { x, z } = s.jeg,
                    l = this.flokk
                        .filter((k) => k.t !== 'dod')
                        .sort((a, b) => L(a, x, z) - L(b, x, z));
                return opp(l[0] ?? fast, 2.2);
            }
            case 'seilet':
                return opp(paa(SEILET.u, SEILET.v), 3);
            case 'baat': {
                // Først til foten av brygga, så ingen vasser rett ut i sjøen.
                const u = s.jeg.x - OYA.x,
                    v = s.jeg.z - OYA.z,
                    ute = Math.abs(u - KAIA.u) < 2.4 && v < KAIA.fra + 1.6;
                return opp(ute ? OYSTED.mast : paa(KAIA.u, KAIA.fra + 0.4), 2.4);
            }
            case 'land':
                return paa(KAIA.u, -900);
        }
        return fast;
    }
    /** Stedet du våkner hvis du faller: ved det bålet som er nærmest det du holdt på med. */
    get vaaknested(): P {
        return this.g['oy:ras'] ? paa(8.2, -72.4) : OYSTED.vaakne;
    }

    /* ---------- knappen ---------- */
    /** Oppskriftene som er til nytte akkurat nå, ved benken du står ved. Resten venter på fastlandet. */
    oppskrifter(): string[] | null {
        if (!this.egen) return null;
        const g = this.g,
            l = ['stekfisk'];
        // Ved sagbukken er det bare planker.
        if (this.benken()?.op === 'planke') return ['planke'];
        if (!g['lagd:oks1']) l.push('oks1');
        else if (!g['lagd:sekk1']) l.push('sekk1');
        else if (!g['oy:ras']) l.push('hakke1');
        else l.push(g['lagd:klubbe'] ? 'skjold1' : 'klubbe');
        return l;
    }
    /** Benken du står ved: hvor den er, og om den er til noe nytte nå. */
    private benken(): { navn: string; tekst: string; op: string } | null {
        const g = this.g,
            { x, z } = this.s.jeg,
            ved = (n: string, d = 2.3) => L(OYSTED[n], x, z) < d;
        if (ved('stubbe', 2) && !g['lagd:oks1'] && g['mott:tora'])
            return { navn: 'Hoggestubben', tekst: 'Lag noe på stubben', op: 'oks1' };
        if (
            ved('bukk') &&
            g['lagd:oks1'] &&
            !g['oy:bru'] &&
            this.antall('planke') < BRUA.planker - this.lagt
        )
            return { navn: 'Sagbukken til Ask', tekst: 'Bruk sagbukken', op: 'planke' };
        if (ved('benk')) {
            if (!g['lagd:sekk1'])
                return { navn: 'Benken til Runa', tekst: 'Bruk benken', op: 'sekk1' };
            // Først mat, så hakka. Ellers står benken der med noe du ikke skjønner hva du skal med.
            if (!g['lagd:hakke1'] && g.spist)
                return { navn: 'Benken til Runa', tekst: 'Bruk benken', op: 'hakke1' };
        }
        if (ved('sverrebenk')) {
            if (!g['lagd:klubbe'])
                return { navn: 'Benken til Sverre', tekst: 'Bruk benken', op: 'klubbe' };
            if (!g['lagd:skjold1'])
                return { navn: 'Benken til Sverre', tekst: 'Bruk benken', op: 'skjold1' };
        }
        return null;
    }
    get benknavn() {
        return this.benken()?.navn ?? null;
    }
    bruk(): Bruk {
        if (!this.scene || !this.egen || this.skyller > 0) return null;
        const { s, g } = { s: this.s, g: this.g },
            j = s.jeg,
            ved = (p: P, d: number) => L(p, j.x, j.z) < d;
        if (s.kropp.modus !== 'gaa' && s.kropp.modus !== 'svom') return null;
        // Slåss du, er det slagknappen som gjelder.
        if (s.fiender.fare > 0.3) return null;
        const mast = OYSTED.mast;
        if (g['oy:baat'] && ved(mast, 3.4))
            return { tekst: 'Seil til fastlandet', gjor: () => this.seil() };
        if (g['oy:seil'] && !g['oy:baat'] && ved(mast, 3.4) && this.heiser <= 0)
            return { tekst: 'Heng opp seilet', gjor: () => this.hengOpp() };
        if (g['oy:ras'] && !g['oy:seil'] && !this.tusserIgjen && ved(paa(SEILET.u, SEILET.v), 3.2))
            return { tekst: 'Ta seilet', gjor: () => this.taSeilet() };
        if (!g['oy:bru'] && g['lagd:oks1']) {
            const p = paa(BRUA.u, BRUA.sor - this.lagt * BIT + 0.5);
            if (ved(p, 2.7)) {
                if (this.antall('planke') > 0)
                    return { tekst: 'Legg på en planke', gjor: () => this.leggPlanke() };
                return {
                    tekst: 'Du mangler en planke',
                    gjor: () => this.nei('ask', 'Sag flere planker på bukken min.'),
                };
            }
        }
        if (g['lagd:sekk1'] && !g.stang && ved(this.laerer('nils').f, 3))
            return { tekst: 'Lån stanga', gjor: () => this.laanStang() };
        const b = this.benken();
        if (b) {
            const op = OPPSKRIFTER.find((o) => o.id === b.op)!;
            return {
                tekst: harTil(s.sp.sekk, op, s.sp.bank) ? OPPTEKST[b.op] : b.tekst,
                gjor: () => s.vindu('arbeidsbenk'),
            };
        }
        if (ved(OYSTED.baal, 2.6) && this.antall('fisk'))
            return { tekst: 'Stek fisken', gjor: () => s.vindu('gryte') };
        // Det som ligger på bakken, tar du med hånda.
        const plukk = plukkbart(s);
        if (plukk) return plukk;
        const l = this.folk.find((q) => L(q.f, j.x, j.z) < 2.6 && Math.abs(q.f.y - j.y) < 1.5);
        if (l && !(g.stang && l.id === 'nils' && this.maalid === 'fisk')) {
            const { navn } = OYFOLK.find((q) => q.id === l.id)!;
            if (!this.boble) return { tekst: `Snakk med ${navn}`, gjor: () => this.snakkMed(l) };
        }
        return null;
    }
    private nei(hvem: Oyrolle, tekst: string) {
        lyd('nei', 0.5);
        if (!this.boble && !this.ko.length) this.ko.push([hvem, tekst, 'prate']);
    }
    private laanStang() {
        const { s } = this;
        gjor(s.sp, 'stang');
        s.vendMot(this.laerer('nils').f);
        // Den er ikke din, og du tar den ikke på deg. Da holder det med navnet og litt gnister.
        s.tavle.nyttSted('Fiskestang', 'Du låner den av Nils', 'tegn:stang');
        lyd('seier', 0.7);
        s.effekter.sprut(s.jeg.x, s.jeg.y + 1.3, s.jeg.z, 14, ['#ffcf4a', '#fff2b0'], {
            fart: 3.4,
            opp: 5,
            s: 0.12,
            liv: 1.1,
            glo: true,
        });
        this.sagt.add('fisk');
        this.ko.push(
            ['nils', 'Prøv fra brygga mi.', 'peke', 'dupp'],
            ['nils', 'Dra når duppen går under!', 'prate']
        );
        this.lagre();
    }
    private seil() {
        const { s } = this;
        this.ko.length = 0;
        lyd('fro', 0.8);
        s.baatturen.start();
    }
    /** Knappen eleven trenger å få vist akkurat nå på øya. */
    vink(): { knapp: 'gaa' | 'hopp' | 'slag' | 'rull' | 'bruk' | 'spis'; tekst: string } | null {
        const { s } = this,
            g = this.g,
            id = this.maalid;
        if (!this.egen || !this.scene || s.kamera.flyr || s.tavle.s.vindu) return null;
        if (id === 'tora' && s.farten < 1 && this.gikk < 8) return { knapp: 'gaa', tekst: 'Gå' };
        if (!g['oy:hopp'] && L(paa(STOKKEN.u, STOKKEN.v + 1), s.jeg.x, s.jeg.z) < 2.6)
            return { knapp: 'hopp', tekst: 'Hopp over' };
        if (s.fiender.truer(s.jeg.x, s.jeg.z)) return { knapp: 'rull', tekst: 'Rull unna' };
        if (
            id === 'hogg' ||
            (id === 'bru' &&
                this.lagt + this.antall('planke') + Math.floor(this.antall('tre') / 2) <
                    BRUA.planker)
        )
            if (this.naermest(3, (t) => HENT[t.slag]?.redskap === 'oks'))
                return { knapp: 'slag', tekst: 'Hogg' };
        if (id === 'ras' && (g['oy:stein'] ?? 0) < 2 && this.naermest(3, (t) => t.slag === 'stein'))
            return { knapp: 'slag', tekst: 'Hakk' };
        if (id === 'dukke' && this.dukkeVed(3.2) >= 0) return { knapp: 'slag', tekst: 'Slå' };
        if (id === 'mat' && !g.spist && MAT.some(([t]) => antall(s.sp.sekk, t)))
            return { knapp: 'spis', tekst: 'Spis fisken' };
        return null;
    }
    private get gikk() {
        return L(this.laerer('tora').f, this.s.jeg.x, this.s.jeg.z) < 11 ? 9 : 0;
    }
    dispose() {
        this.bolge.remove();
        this.scene?.dispose();
    }
}
const V = new T.Vector3(),
    V2 = new T.Vector3(),
    /** Det du er i ferd med å lage. */
    TIL: Record<string, string> = {
        oks: 'øksa',
        bru: 'brua',
        sekk: 'sekken',
        hakke: 'hakka',
        klubbe: 'klubba',
        skjold: 'skjoldet',
    },
    OPPTEKST: Record<string, string> = {
        oks1: 'Lag ei øks',
        planke: 'Sag en planke',
        sekk1: 'Flett en sekk',
        hakke1: 'Lag ei hakke',
        klubbe: 'Lag ei klubbe',
        skjold1: 'Lag et skjold',
    };
