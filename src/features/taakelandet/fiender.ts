// Hvem som bor hvor ute i verden, og hva som skjer når de slår, faller og dør.

import { utfor } from './regler/haug';
import { trygtHer } from './regler/baser';
import {
    ARTER,
    alarm,
    lederFalt,
    blaaser,
    langt,
    storslag,
    tungAv,
    treffesAv,
    breddeAv,
    sikter,
    steinmaal,
    virkning,
    rekkeAv,
    xpAv,
    nyId,
    nyttKryp,
    skad,
    spre,
    stegKryp,
    stormlop,
    uro,
    URO,
    type Kryp,
    type Mal,
    type Treff,
} from './regler/kryp';
import { bukken } from './regler/bukk';
import { krigsmaal, manusmaal, slossKryp, treffManus, type Manus } from './regler/manus';
import { pakkUt, type Krypdata } from './nett/pakker';
import { gjor, paaOya } from './regler/spiller';
import { Reirvakt } from './regler/reir';
import { klem, lagTilfeldig } from './regler/tall';
import { tattIDag } from './regler/festninger';
import { sperretUte, veienUte } from './regler/murer';
import { lyd } from './lyd';
import { FALL, hoydenTil, STORRELSE, type Syn } from './scene/monstre';
import type { Spill } from './spill';

const R = lagTilfeldig(17),
    STOV = ['#d8c8a8', '#b8a68a', '#8a6f58'];

export class Fiender {
    liste: Kryp[] = [];
    readonly syn = new Map<number, Syn>();
    private s: Spill;
    readonly vakt = new Reirvakt();
    /** Hendelsen som er i gang. Folk og dyr i den kan monstrene også gå etter. */
    manus: Manus | null = null;
    /** Bål som brenner. De små monstrene holder seg utenfor lyset. */
    lys: { x: number; z: number; r: number }[] = [];
    /** Hjemmene i nærheten. Der tør de seg ikke inn. */
    hjem: { x: number; z: number; r: number }[] = [];
    private vent = 0;
    fare = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    legg(k: Kryp) {
        this.liste.push(k);
        this.s.bakhold.ny(k);
        this.syn.set(k.id, { y: this.s.gulv(k.x, k.z), fase: R() * 6, vis: 0, helling: 0 });
        return k;
    }
    tom() {
        this.liste = [];
        this.syn.clear();
        this.vakt.glem();
    }
    fjern(l: Kryp[]) {
        this.liste = this.liste.filter((k) => !l.includes(k));
        for (const k of l) this.syn.delete(k.id);
    }
    /** Fyller reirene nær eleven og tømmer dem langt unna. */
    private reirene() {
        const s = this.s;
        this.vakt.steg(
            s.naa,
            [s.jeg],
            this.liste,
            (x, z) => s.trykkVed(x, z),
            (k) => this.legg(k),
            (l) => this.fjern(l),
            (f) => tattIDag(s.sp.gjort, f),
            s.bakhold.klar
        );
    }
    /* ---------- når tjeneren styrer monstrene ---------- */
    speiler = false;
    private nyss = false;
    private maal = new Map<number, { x: number; z: number; vx: number; vz: number }>();
    begynnSpeil() {
        this.speiler = this.nyss = true;
        this.maal.clear();
    }
    /** Tjeneren slipper dem. Får vi en liste, er det de som er igjen her. */
    sluttSpeil(l?: Kryp[]) {
        if (!this.speiler) return;
        this.speiler = false;
        if (l) {
            const gamle = this.liste;
            this.liste = [];
            this.vakt.glem();
            for (const k of l) {
                const g = gamle.find((q) => q.id === k.id),
                    syn = g && this.syn.get(g.id);
                k.id = nyId();
                if (g) {
                    k.x = g.x;
                    k.z = g.z;
                }
                if (k.bo) this.vakt.overta(k.bo);
                this.legg(k);
                if (syn) this.syn.set(k.id, syn);
            }
        } else {
            this.vakt.glem();
            for (const k of this.liste) {
                k.id = nyId();
                k.hx = k.x;
                k.hz = k.z;
            }
            this.liste.forEach((k) => this.legg2(k));
        }
        const j = this.s.jeg;
        if (!this.s.hule) this.vakt.ro(this.s.naa, j.x, j.z);
        const her = new Set(this.liste.map((k) => k.id));
        for (const id of this.syn.keys()) if (!her.has(id)) this.syn.delete(id);
    }
    private legg2(k: Kryp) {
        this.syn.set(k.id, { y: this.s.gulv(k.x, k.z), fase: R() * 6, vis: 1, helling: 0 });
    }
    speile(l: Krypdata[]) {
        const forste = this.nyss,
            gamle = this.liste,
            ledige = [...gamle],
            syn = new Map<number, Syn>(),
            nye: Kryp[] = [];
        this.nyss = false;
        for (const d of l) {
            const x = d[2] / 20,
                z = d[3] / 20,
                i = ledige.findIndex((q) =>
                    // Første gang har de nye numre, så da kjenner vi dem igjen på plassen.
                    forste ? Math.hypot(q.x - x, q.z - z) < 5 : q.id === d[0]
                );
            const k = i < 0 ? nyttKryp('ulv', x, z, 1, d[0]) : ledige.splice(i, 1)[0],
                v = i < 0 ? undefined : this.syn.get(k.id);
            if (!forste && k.t === 'dod') {
                nye.push(k);
                if (v) syn.set(k.id, v);
                continue;
            }
            pakkUt(d, k);
            const m = this.maal.get(k.id);
            this.maal.set(k.id, {
                x,
                z,
                vx: m ? (m.vx + klem((x - m.x) / 0.125 + m.vx, -14, 14)) / 2 : 0,
                vz: m ? (m.vz + klem((z - m.z) / 0.125 + m.vz, -14, 14)) / 2 : 0,
            });
            nye.push(k);
            if (!v && !forste) this.s.bakhold.ny(k);
            syn.set(k.id, v ?? { y: this.s.gulv(x, z), fase: R() * 6, vis: 0, helling: 0 });
        }
        // De døde får falle ferdig.
        if (!forste)
            for (const k of ledige)
                if (k.t === 'dod') {
                    nye.push(k);
                    syn.set(k.id, this.syn.get(k.id)!);
                }
        this.liste = nye;
        this.syn.clear();
        for (const [id, v] of syn) this.syn.set(id, v);
        for (const id of this.maal.keys()) if (!syn.has(id)) this.maal.delete(id);
    }
    /** Mellom pakkene går de videre dit de var på vei. */
    private stegSpeil(dt: number) {
        for (const k of this.liste) {
            k.truffet = Math.max(0, k.truffet - dt);
            if (k.t === 'dod') {
                k.tid += dt;
                k.fart = 0;
                continue;
            }
            k.tid -= dt;
            const m = this.maal.get(k.id);
            if (!m) continue;
            m.x += m.vx * dt;
            m.z += m.vz * dt;
            const f = Math.min(1, dt * 11);
            k.x += (m.x - k.x) * f;
            k.z += (m.z - k.z) * f;
        }
    }
    /** Er noe ute etter deg i nærheten? */
    jaget(m: number) {
        const j = this.s.jeg;
        return this.liste.some(
            (k) =>
                ['jag', 'varsel', 'slag', 'pust'].includes(k.t) &&
                Math.hypot(k.x - j.x, k.z - j.z) < m
        );
    }
    fraTjener(slag: Exclude<Treff['slag'], 'treff'>, id: number, delaktig: boolean) {
        const k = this.liste.find((q) => q.id === id);
        if (!k) return;
        if (slag === 'dod') {
            k.t = 'dod';
            k.tid = 0;
            k.liv = 0;
            // Alle som var med på å slå det, får like mye.
            if (!delaktig) {
                this.s.andreDrepte(k);
                return lyd('fall', 0.4);
            }
        }
        this.hendte({ slag, fra: k });
    }
    /** Er det trygt for de små monstrene her? */
    trygt(x: number, z: number) {
        const inne = (b: { x: number; z: number; r: number }) => Math.hypot(b.x - x, b.z - z) < b.r;
        // Bjørnen holder de små monstrene unna.
        return (
            this.lys.some(inne) ||
            this.hjem.some(inne) ||
            this.s.funn.dyr.ri.evne('skremmer') ||
            // Når du temmer et dyr, får du være i fred.
            this.s.temming.naer
        );
    }
    rekke(k: Kryp) {
        return rekkeAv(k);
    }
    /** Du treffer et monster. Svarer med hvor mye det gjorde. */
    slaa(k: Kryp, skade: number, x: number, z: number, dytt: number, hendt: Treff[]) {
        k.avAndre = false;
        if (!this.speiler) return skad(k, skade, x, z, dytt, hendt);
        k.truffet = 0.16;
        this.s.nett?.si(['t', k.id, +skade.toFixed(1), +x.toFixed(1), +z.toFixed(1), dytt], true);
        return virkning(k, skade, x, z, dytt);
    }
    private stegSelv(dt: number, hendt: Treff[]) {
        const s = this.s,
            j = s.jeg;
        if (!s.hule && (this.vent -= dt) <= 0) {
            this.vent = 0.6;
            this.reirene();
        }
        const mal: Mal[] = [
                {
                    id: 0,
                    x: j.x,
                    z: j.z,
                    r: 0.35,
                    fart: s.braak,
                    ute: j.rull > 0.04 || s.usaarbar > 0,
                    skjult:
                        s.nede > 0 ||
                        s.trygg > 0 ||
                        (!s.hule && trygtHer(j.x, j.z)) ||
                        (s.stoffer.rute(j.x, j.z)?.royk ?? 0) > 0.4,
                },
            ],
            o = {
                stoffer: s.stoffer,
                mal,
                r: R,
                kolliderer: s.kolliderer,
                seer: s.hule?.seer,
                sperret: s.hule ? undefined : sperretUte,
                veien: s.hule ? s.hule.veien : veienUte,
                utfor: s.haug.her ? utfor : undefined,
                bru: s.brutroll.brua,
                lengst: s.hule ? 70 : 42,
                lys: s.hule ? undefined : [...this.lys, ...this.hjem],
            };
        if (this.manus) mal.push(...manusmaal(this.manus));
        mal.push(...krigsmaal(this.liste));
        for (const k of this.liste) stegKryp(k, dt, o, hendt);
        for (const h of hendt) if (h.slag === 'horn') alarm(this.liste, h.fra);
        spre(this.liste);
    }
    /** En som er slått ut, flyr bakover, lander med et dunk og blir liggende litt. */
    fall(k: Kryp, v: Syn, dt: number) {
        const s = this.s,
            { land } = FALL[k.dyr],
            sjef = k.dyr === 'kjempe',
            tung = tungAv(k) > 2;
        if (s.haug.falt(k, v, dt) || s.brutroll.falt(k, v)) return;
        if (v.fx === undefined) {
            // Kom støtet fra et sted vi vet om, faller den den veien. Ellers bort fra eleven.
            const vet = Math.hypot(k.vx, k.vz) > 0.8,
                x = vet ? k.vx : k.x - s.jeg.x,
                z = vet ? k.vz : k.z - s.jeg.z,
                l = Math.hypot(x, z) || 1;
            v.fx = x / l;
            v.fz = z / l;
        }
        if (k.tid < land + 0.2 && !sjef) {
            const fart = k.tid < land ? (tung ? 1.3 : 5.2) : tung ? 0 : 1.6;
            k.x += v.fx * fart * dt;
            k.z += v.fz! * fart * dt;
            s.kolliderer(k, 0.4);
        }
        if (k.tid < land || k.tid - dt >= land) return;
        const y = s.gulv(k.x, k.z),
            f = sjef ? 2.2 : 0,
            x = k.x + Math.sin(k.r) * f,
            z = k.z + Math.cos(k.r) * f,
            v0 = klem(1.3 - Math.hypot(x - s.jeg.x, z - s.jeg.z) / 26, 0, 1);
        lyd('dunk', v0 * (sjef ? 1 : tung ? 0.8 : 0.25));
        s.effekter.sprut(
            x,
            y + 0.15,
            z,
            sjef ? 40 : tung ? 18 : 7,
            ['#d8c8a8', '#b8a68a', '#efe6d4'],
            {
                fart: sjef ? 7 : tung ? 4.5 : 2.6,
                opp: sjef ? 3 : 1.6,
                s: sjef ? 0.5 : tung ? 0.36 : 0.22,
                g: 2,
                liv: 0.7,
                sprett: false,
                spred: tung ? 1.2 : 0.4,
            }
        );
        if (!tung) return;
        s.kamera.stot((sjef ? 0.6 : 0.24) * v0);
        s.smellring.vis(x, y + 0.12, z, sjef ? 6 : 2.6);
    }
    /** Holder noen på å slå mot deg akkurat nå? */
    truer(x: number, z: number) {
        return this.liste.some(
            (k) =>
                k.t === 'varsel' &&
                !blaaser(k) &&
                (langt(k)
                    ? !sikter(k) && treffesAv(k, x, z, 0.4)
                    : Math.hypot(k.x - x, k.z - z) < rekkeAv(k) + 1.6)
        );
    }
    steg(dt: number) {
        const s = this.s,
            j = s.jeg,
            hendt: Treff[] = [];
        if (this.speiler) this.stegSpeil(dt);
        else this.stegSelv(dt, hendt);
        let fare = 0;
        for (const k of this.liste) {
            const v = this.syn.get(k.id)!,
                y = s.gulv(k.x, k.z);
            if (k.t === 'dod') this.fall(k, v, dt);
            const oppe = s.bakhold.hoyde(k);
            if (oppe) v.y = y + oppe;
            else if (!v.utfor) v.y += (y - v.y) * Math.min(1, dt * 14);
            v.vis = Math.min(1, v.vis + dt * 3);
            v.fase +=
                (dt * k.fart * (k.dyr === 'troll' || k.dyr === 'kjempe' ? 5.2 : 13)) /
                STORRELSE[k.dyr] ** 0.6;
            const a = ARTER[k.dyr],
                d = Math.hypot(k.x - j.x, k.z - j.z);
            // Haugen med bein begynner å skjelve når noen løper forbi.
            if (k.sover && k.dyr === 'draug')
                v.uro = klem(
                    (v.uro ?? 0) + (uro([{ x: j.x, z: j.z, fart: s.braak }], k) * dt) / URO.vaakner,
                    0,
                    1
                );
            // Støv etter glosoa som stormer.
            if (k.t === 'slag' && stormlop(k) && R() < dt * 30)
                s.effekter.sprut(k.x, y + 0.15, k.z, 1, STOV, {
                    fart: 1.5,
                    opp: 1.6,
                    s: 0.28,
                    liv: 0.6,
                });
            v.helling = Math.atan2(s.gulv(k.x + Math.sin(k.r), k.z + Math.cos(k.r)) - y, 1);
            if (['jag', 'varsel', 'slag', 'pust'].includes(k.t))
                fare = Math.max(fare, klem(1.4 - d / 18, 0, 1));
            // Store dyr rister bakken når de går.
            if (
                a.tung > 2 &&
                k.fart > 0.3 &&
                k.t !== 'dod' &&
                Math.sin(v.fase) * Math.sin(v.fase - dt * k.fart * 5.2) < 0 &&
                d < 18
            ) {
                s.kamera.stot((k.dyr === 'kjempe' ? 0.09 : 0.03) * (1 - d / 18));
                lyd('dunk', (k.dyr === 'kjempe' ? 0.35 : 0.16) * (1 - d / 18));
            }
        }
        this.fare += (fare - this.fare) * Math.min(1, dt * 2);
        this.hendt(hendt);
        this.liste = this.liste.filter((k) => {
            if (k.t !== 'dod' || k.tid < FALL[k.dyr].ut) return true;
            this.syn.delete(k.id);
            if (bukken(k)) return false;
            const y = s.gulv(k.x, k.z);
            s.effekter.sprut(k.x, y + 0.5, k.z, 12, ['#efe6ff', '#c9b8ee'], {
                fart: 2.5,
                opp: 3,
                s: 0.3,
                g: 1,
                liv: 0.8,
                sprett: false,
            });
            return false;
        });
        /* eleven går ikke gjennom dem */
        for (const k of this.liste) {
            if (k.t === 'dod' || j.rull > 0) continue;
            const m = breddeAv(k) + 0.3,
                dx = j.x - k.x,
                dz = j.z - k.z,
                d = Math.hypot(dx, dz);
            if (d < m && d > 0.01) {
                j.x += (dx / d) * (m - d);
                j.z += (dz / d) * (m - d);
            }
        }
    }
    hendt(l: Treff[]) {
        for (const h of l) this.hendte(h);
    }
    private hendte(h: Treff) {
        const s = this.s,
            k = h.fra,
            y = s.gulv(k.x, k.z),
            d = Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z),
            v = klem(1.3 - d / 26, 0, 1),
            tung = tungAv(k) > 2;
        if (h.slag !== 'treff' && s.brutroll.hendte(k, h.slag)) return;
        switch (h.slag) {
            case 'treff':
                if (h.mal === 0) s.skadet(h.skade, k.x, k.z, h.kast, false, k);
                else this.traffAndre(h.mal, h.skade, k);
                break;
            case 'varsel':
                if (stormlop(k)) lyd('hvin', v);
                else lyd('varsel', v * (tung ? 1 : 0.5));
                break;
            case 'oppdaget':
                s.tall.vis('!', k.x, y + hoydenTil(k) + 0.6, k.z, 'utrop', 1.4);
                if (k.dyr === 'kjempe') lyd('brol', 1);
                else lyd('varsel', v * 0.5);
                break;
            case 'horn':
                lyd('horn', klem(1.5 - d / 60, 0.2, 1));
                s.tall.vis('TUUUT!', k.x, y + 2.4, k.z, 'tale', 1.3, 1.6, k);
                break;
            case 'blokk':
                lyd('blokk', v);
                s.tall.vis('Klang!', k.x, y + 2, k.z, 'ord', 1);
                break;
            case 'slam':
                if (storslag(k)) s.festningene.smell(k);
                else if (sikter(k)) {
                    const m = steinmaal(k);
                    lyd('dunk', 0.5 * v);
                    s.effekter.sprut(m.x, s.gulv(m.x, m.z) + 0.1, m.z, 12, ['#b8a68a', '#8f8296'], {
                        fart: 4,
                        opp: 4,
                        s: 0.2,
                    });
                } else if (tung) {
                    // Et tramp rister rundt hele kjempa. Ellers er det foran, der våpenet lander.
                    const f = k.dyr === 'kjempe' && k.slag === 1 ? 0 : rekkeAv(k) * 0.6;
                    lyd('dunk', v);
                    s.kamera.stot((k.dyr === 'kjempe' ? 0.5 : 0.28) * v);
                    s.knusIs(k.x + Math.sin(k.r) * f, k.z + Math.cos(k.r) * f, rekkeAv(k) * 0.75);
                    s.effekter.sprut(
                        k.x + Math.sin(k.r) * f,
                        s.gulv(k.x, k.z) + 0.1,
                        k.z + Math.cos(k.r) * f,
                        k.dyr === 'kjempe' ? 34 : 20,
                        ['#b8a68a', '#8f8296', '#d8c8a8'],
                        { fart: 7, opp: 5, s: 0.26 }
                    );
                    if (k.dyr === 'kjempe') this.merkeGulvet(k, f);
                    s.smellring.vis(
                        k.x + Math.sin(k.r) * f,
                        y + 0.12,
                        k.z + Math.cos(k.r) * f,
                        rekkeAv(k) * 0.8
                    );
                } else lyd('sving', v);
                break;
            case 'snublet':
            case 'sklir':
                lyd('snubl', v);
                s.kamera.stot(tung ? 0.2 * v : 0);
                s.tall.vis(
                    h.slag === 'snublet' ? 'Snublet!' : 'Skled!',
                    k.x,
                    y + 1.6,
                    k.z,
                    'ord',
                    1
                );
                s.effekter.sprut(k.x, y + 0.2, k.z, 12, ['#ffffff', '#d8c8a8'], {
                    fart: 4,
                    opp: 3,
                });
                break;
            case 'svimmel':
                if (k.dyr === 'gloso') {
                    lyd('dunk', v);
                    s.kamera.stot(0.2 * v);
                    s.tall.vis('Bang!', k.x, y + 2, k.z, 'ord', 1.3);
                    s.effekter.sprut(k.x + Math.sin(k.r), y + 0.7, k.z + Math.cos(k.r), 16, STOV, {
                        fart: 5,
                        opp: 4,
                        s: 0.26,
                    });
                } else if (k.tvist) s.haug.veltet(k);
                else s.krims.svimmel(k);
                break;
            case 'smuldrer':
                lyd('skrangle', v);
                s.effekter.sprut(k.x, y + 0.5, k.z, 12, ['#dfe3cf', '#b4bda6', '#5aa877'], {
                    fart: 3,
                    opp: 3.5,
                    s: 0.16,
                });
                break;
            case 'reiser':
                lyd('skrangle', v, 1);
                s.effekter.sprut(k.x, y + 0.3, k.z, 14, ['#7dffd0', '#dfe3cf'], {
                    fart: 1.4,
                    opp: 4,
                    s: 0.14,
                    g: -0.5,
                    liv: 0.9,
                    glo: true,
                });
                break;
            case 'spiser':
                lyd('gurgl', v);
                if (!k.avAndre) gjor(s.sp, 'lurt');
                s.tall.vis('Nam!', k.x, y + 1.8, k.z, 'ord', 1);
                break;
            case 'tent':
                lyd('brann', v);
                s.effekter.sprut(k.x, y + 0.8, k.z, 16, ['#ffb63c', '#ff7a2e'], {
                    fart: 3,
                    opp: 5,
                    s: 0.2,
                    g: 2,
                    glo: true,
                });
                break;
            case 'dod': {
                const a = ARTER[k.dyr];
                lyd('fall', v);
                // Er det tjeneren som styrer dem, har den gjort dette alt.
                if (!this.speiler && lederFalt(this.liste, k))
                    s.tall.vis('Flokken nøler!', k.x, y + 2.2, k.z, 'ord', 1.4);
                // Den ble tatt av noen andre. Det den hadde på seg, ligger igjen.
                if (k.avAndre) {
                    if (R() < 0.6) s.slippTing(a.slipp[0][0], 1, k.x, y + 0.8, k.z);
                    break;
                }
                s.gaXp('slaas', xpAv(k));
                gjor(s.sp, 'drept');
                gjor(s.sp, `drept:${k.dyr}`);
                // Det du lærte av krukkemakeren: ild, is, og olje som brenner.
                if (k.brenner > 0) gjor(s.sp, k.olje > 0 ? 'oljet' : 'brent');
                if (k.kald > 0) gjor(s.sp, 'knust');
                s.drepte(k);
                // På øya er seilet det eneste de har.
                if (paaOya(s.sp)) break;
                for (const [t, sjanse] of a.slipp)
                    if (R() < sjanse) s.slippTing(t, 1, k.x, y + 0.8, k.z);
                const kobber = Math.round(
                    (1 + R()) * k.styrke ** 0.5 * (k.dyr === 'kjempe' ? 55 : tung ? 3 : 1)
                );
                s.faPenger(kobber, k.x, y + 1, k.z);
                break;
            }
        }
    }
    private traffAndre(id: number, skade: number, fra: Kryp) {
        if (id < 0) return void (this.manus && treffManus(this.manus, skade, fra));
        const hendt: Treff[] = [],
            k = slossKryp(this.liste, id, skade, fra, hendt);
        if (!k) return;
        const s = this.s;
        s.effekter.sprut(k.x, s.gulv(k.x, k.z) + 1, k.z, 7, ['#ffffff', '#ffd23f'], {
            fart: 4,
            opp: 3,
            s: 0.14,
            liv: 0.4,
        });
        lyd('treff', klem(0.6 - Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z) / 50, 0, 1));
        this.hendt(hendt);
    }
    /** Rimkallen lager is der han slår, og Glokallen setter fyr på gulvet. */
    private merkeGulvet(k: Kryp, f: number) {
        const s = this.s,
            slag = s.hule?.h.sted?.sjef?.slag,
            x = k.x + Math.sin(k.r) * f,
            z = k.z + Math.cos(k.r) * f;
        if (slag === 'is') s.stoffer.is(x, z, f ? 3 : 5.2);
        if (slag !== 'ild') return;
        s.sjefsild = s.naa;
        // Ilden ligger i en ring utenfor beina hans.
        if (f) return s.stoffer.ild(x + Math.sin(k.r) * 1.6, z + Math.cos(k.r) * 1.6, 1.7);
        for (let i = 0; i < 7; i++)
            s.stoffer.ild(x + Math.sin(i * 0.898) * 5, z + Math.cos(i * 0.898) * 5, 1.3);
    }
}
