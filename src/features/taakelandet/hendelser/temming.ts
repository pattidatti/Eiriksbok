// Å temme et vilt dyr ute i landet. Det spiser og ser opp innimellom: gå når det spiser, stå stille når det ser
// på deg. Er du framme, gir du det mat, hopper opp og holder balansen til det roer seg. Detter du av, prøver du
// en gang til. Maten gir du bare én gang. Reglene står i regler/temming.ts, og hvor dyrene bor i regler/ridedyr.ts.

import { lyd } from '../lyd';
import { bakke, vannflate } from '../regler/kart';
import {
    REKKA,
    RIDEDYR,
    SALER,
    faaDyr,
    harDyr,
    salen,
    type Ridedyrid,
    type Temming as Hvor,
} from '../regler/ridedyr';
import { bland, klem, vinkel } from '../regler/tall';
import { balanse, nyBalanse, nyVakt, vokt, type Balanse, type Vakt } from '../regler/temming';
import { TING, antall, ta } from '../regler/ting';
import { felles } from '../scene/bygg';
import { Kropping, fritt } from '../scene/ri';
import type { Spill } from '../spill';

/** Så langt unna ser du dyret, og så nær må du være før det begynner å følge med på deg. */
const SYNES = 170,
    FOLGER = 26,
    NAER = 2.9,
    /** Lenger hjemmefra enn dette går det aldri. */
    HJEMME = 17,
    HJERTER = ['#ff8fa8', '#ffd0dc', '#fff2c4'];
type Vill = {
    id: Ridedyrid;
    q: Hvor;
    k: Kropping;
    vakt: Vakt;
    t: 'gaar' | 'flykter' | 'spiser' | 'venter' | 'kaster';
    tid: number;
    mx: number;
    mz: number;
    lytter: boolean;
};
export class Temming {
    private s: Spill;
    private v: Vill | null = null;
    /** Balansen din mens du sitter på og holder deg fast. */
    b: Balanse | null = null;
    /** Pilene på skjermen, for dem som ikke har tastatur: -1, 0 eller 1. */
    pil = 0;
    private hopp = 0;
    private klapper = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Sitter du på et dyr som prøver å riste deg av? */
    get paa() {
        return !!this.b;
    }
    /** Dyret du sitter på, til de andre elevene. */
    get id() {
        return this.b && this.v ? this.v.id : null;
    }
    /** Hvor langt du har kommet, 0-1. */
    get del() {
        return this.b && this.v ? Math.min(1, this.b.tid / this.v.q.tid) : 0;
    }
    /** Er du ved et vilt dyr nå? Da holder de små monstrene seg unna. */
    get naer() {
        return !!this.v && this.avstand(this.v) < 34;
    }
    private avstand(v: Vill) {
        const j = this.s.jeg;
        return Math.hypot(v.k.x - j.x, v.k.z - j.z);
    }
    /** Dyret som bor her i nærheten, og som du ikke har. */
    private finn() {
        const { s } = this,
            j = s.jeg;
        return REKKA.find((id) => {
            const q = RIDEDYR[id].tem;
            return (
                q &&
                Math.hypot(q.x - j.x, q.z - j.z) < SYNES + (this.v?.id === id ? 20 : 0) &&
                !harDyr(s.sp, id) &&
                (!q.natt || felles.natt.value > 0.5 || (this.v?.id === id && this.naer))
            );
        });
    }
    steg(dt: number) {
        const { s } = this,
            j = s.jeg;
        if (this.klapper > 0 && (this.klapper -= dt) <= 0 && j.gjor === 'hjelpe') j.gjor = null;
        if (s.hule || s.nede > 0 || s.baatturen.paaSjoen) {
            this.b = null;
            return void (this.v = null);
        }
        const id = this.finn();
        if (this.v?.id !== id) {
            this.v = null;
            this.b = null;
            if (!id) return;
            const q = RIDEDYR[id].tem!,
                k = new Kropping(id, null);
            k.x = q.x;
            k.z = q.z;
            k.r = q.x;
            this.v = {
                id,
                q,
                k,
                vakt: nyVakt(),
                t: this.matet(id) ? 'venter' : 'gaar',
                tid: 0,
                mx: q.x,
                mz: q.z,
                lytter: false,
            };
        }
        const { v } = this;
        if (!v) return;
        v.tid += dt;
        // Fikk du veien hit av Ragna, peker pila på selve dyret når det er her.
        const m = s.samfunn.merke;
        if (m && Math.hypot(m.x - v.q.x, m.z - v.q.z) < HJEMME + 8) {
            m.x = v.k.x;
            m.z = v.k.z;
        }
        if (v.t === 'kaster') this.kast(v, dt);
        else this.gaa(v, dt);
    }
    private matet(id: Ridedyrid) {
        return !!this.s.sp.gjort[`mat:${id}`];
    }

    /* ---------- før du sitter på ---------- */
    private gaa(v: Vill, dt: number) {
        const { s } = this,
            { k, q } = v,
            j = s.jeg,
            a = this.avstand(v),
            { den } = RIDEDYR[v.id],
            mot = Math.atan2(j.x - k.x, j.z - k.z);
        let vil = 0,
            snu = k.r,
            gress = 0,
            ser = 0;
        if (a < 60 && !s.sp.gjort[`sett:${v.id}`]) {
            s.sp.gjort[`sett:${v.id}`] = 1;
            s.tavle.si(
                `Der er ${den}! Kanskje du kan temme ${v.id === 'geit' ? 'henne' : 'den'}.`,
                'god'
            );
        }
        if (v.t === 'gaar') {
            if (a < FOLGER) {
                const skremt = vokt(v.vakt, dt, s.farten, q.vill, Math.random);
                if (v.vakt.t === 'lytter' && !v.lytter) {
                    s.tall.vis('?', k.x, this.topp(k), k.z, 'utrop', 1, 0.7);
                    lyd('lur', 0.4);
                    if (!s.sp.gjort.listet)
                        s.tavle.si(`Stå stille når ${den} ser på deg. Gå når den spiser.`);
                }
                v.lytter = v.vakt.t === 'lytter';
                gress = v.vakt.t === 'spiser' ? 1 : 0;
                ser = v.vakt.t === 'spiser' ? 0 : klem(vinkel(k.r, mot), -1.1, 1.1);
                if (v.vakt.t === 'ser') snu = k.r + klem(vinkel(k.r, mot), -0.5, 0.5);
                if (skremt) this.flykt(v);
            } else {
                // Alene går den litt fram og tilbake og spiser.
                gress = Math.sin(v.tid * 0.5) > -0.3 ? 1 : 0;
                if (v.tid > 9) {
                    v.tid = Math.random() * 3;
                    const u = Math.random() * 6.28;
                    v.mx = q.x + Math.sin(u) * 6;
                    v.mz = q.z + Math.cos(u) * 6;
                }
                if (gress === 0 && Math.hypot(v.mx - k.x, v.mz - k.z) > 0.8) {
                    vil = 1.1;
                    snu = Math.atan2(v.mx - k.x, v.mz - k.z);
                }
            }
        } else if (v.t === 'flykter') {
            const d = Math.hypot(v.mx - k.x, v.mz - k.z);
            vil = 9.5;
            snu = Math.atan2(v.mx - k.x, v.mz - k.z);
            if (d < 1 || v.tid > 2.6) {
                v.t = this.matet(v.id) ? 'venter' : 'gaar';
                v.vakt = nyVakt();
                v.tid = 0;
            }
        } else if (v.t === 'spiser') {
            gress = v.tid < 1.5 ? 0.6 : 0;
            snu = mot;
            if (v.tid > 1.9) v.t = 'venter';
        } else {
            // Den stoler på deg nå, og venter på at du skal hoppe opp.
            snu = a > 2.2 && a < 30 ? mot : k.r;
            ser = klem(vinkel(k.r, mot), -1, 1);
            if (a > 40) gress = 0.8;
        }
        k.fart = bland(k.fart, vil, Math.min(1, dt * 6));
        k.r += klem(vinkel(k.r, snu), -dt * (vil > 5 ? 9 : 2.4), dt * (vil > 5 ? 9 : 2.4));
        k.gress = bland(k.gress, gress, Math.min(1, dt * (gress ? 2.5 : 9)));
        k.ser = ser;
        this.flytt(v, dt);
        if (k.lev(dt, null) && a < 40) lyd('dunk', 0.12 * klem(1 - a / 40, 0, 1));
    }
    private topp(k: Kropping) {
        return k.y + 2.6;
    }
    /** Går den dit den vil, hvis det er bakke der. */
    private flytt(v: Vill, dt: number) {
        const { k, q } = v,
            p = { x: k.x + Math.sin(k.r) * k.fart * dt, z: k.z + Math.cos(k.r) * k.fart * dt };
        // Den går rundt trær og steiner, akkurat som du.
        this.s.kolliderer(p, 0.7);
        const { x, z } = p,
            h = bakke(x, z);
        if (
            fritt(this.s, x, z) &&
            vannflate(x, z) < h + 0.4 &&
            Math.abs(h - bakke(k.x, k.z)) < 0.6 + k.fart * dt * 1.5 &&
            Math.hypot(x - q.x, z - q.z) < HJEMME + 4
        ) {
            k.x = x;
            k.z = z;
        }
        k.y = bakke(k.x, k.z);
    }
    private flykt(v: Vill) {
        const { s } = this,
            { k, q } = v,
            j = s.jeg;
        let best = -1;
        for (let i = 0; i < 14; i++) {
            const u = (i / 14) * 6.28,
                x = q.x + Math.sin(u) * (HJEMME - 4),
                z = q.z + Math.cos(u) * (HJEMME - 4),
                // Langt fra deg, men ikke tvers gjennom deg.
                gjennom =
                    Math.cos(
                        vinkel(Math.atan2(j.x - k.x, j.z - k.z), Math.atan2(x - k.x, z - k.z))
                    ) > 0.6
                        ? 20
                        : 0,
                a = Math.hypot(x - j.x, z - j.z) - gjennom;
            if (a < best || !fritt(s, x, z) || vannflate(x, z) > bakke(x, z) + 0.4) continue;
            best = a;
            v.mx = x;
            v.mz = z;
        }
        v.t = 'flykter';
        v.tid = 0;
        s.tall.vis('!', k.x, this.topp(k), k.z, 'utrop', 1, 0.8);
        lyd('hopp', 0.7);
        s.stov(k.x, k.y, k.z, 8);
    }
    /** Det du kan gjøre når du står ved den. */
    bruk() {
        const { s, v } = this;
        if (!v || this.b || v.t === 'flykter' || v.t === 'spiser') return null;
        if (s.kropp.modus !== 'gaa' || s.funn.dyr.ri.oppe) return null;
        if (this.avstand(v) > NAER || Math.abs(v.k.y - s.jeg.y) > 1.8) return null;
        const d = RIDEDYR[v.id],
            [t, n] = v.q.mat,
            nei = (tekst: string, hjelp: string) => ({
                tekst,
                gjor: () => {
                    lyd('nei', 0.6);
                    s.tavle.si(hjelp);
                },
            });
        if (salen(s.sp) < d.sal)
            return nei(
                `Du trenger ${SALER[d.sal].navn.toLowerCase()}`,
                'Salen lager du hos Ragna i stallen'
            );
        if (this.matet(v.id)) return { tekst: 'Hopp opp', gjor: () => this.opp(v) };
        const navn = TING[t].navn.toLowerCase();
        if (antall(s.sp.sekk, t) < n)
            return nei(
                `Vil ha ${n} ${navn}`,
                `Du har ${antall(s.sp.sekk, t)} ${navn}. Kom tilbake med ${n}.`
            );
        return { tekst: `Gi ${n} ${navn}`, gjor: () => this.mat(v) };
    }
    private mat(v: Vill) {
        const { s } = this,
            [t, n] = v.q.mat;
        ta(s.sp.sekk, t, n);
        s.sp.gjort[`mat:${v.id}`] = 1;
        s.sp.gjort.listet = 1;
        s.vendMot(v.k);
        s.jeg.gjor = 'hjelpe';
        this.klapper = 1.2;
        v.t = 'spiser';
        v.tid = 0;
        lyd('spis', 0.8);
        this.hjerter(v.k, 12);
        s.nett?.lagre();
        s.tavle.endret();
    }
    private hjerter(k: Kropping, n: number) {
        this.s.effekter.sprut(k.x, k.y + 1.8, k.z, n, HJERTER, {
            fart: 1.8,
            opp: 3,
            s: 0.19,
            liv: 1.1,
            g: 2.5,
            glo: true,
        });
    }

    /* ---------- på ryggen ---------- */
    private opp(v: Vill) {
        const { s } = this;
        this.b = nyBalanse();
        this.pil = 0;
        this.hopp = 0;
        v.t = 'kaster';
        v.tid = 0;
        v.k.gress = 0;
        v.k.ser = 0;
        s.kropp.v.x = s.kropp.v.z = 0;
        s.kamera.ekstra = 2.6;
        lyd('hopp', 0.8);
        s.tavle.si('Hold balansen!', 'god');
        s.tavle.endret();
    }
    private kast(v: Vill, dt: number) {
        const { s } = this,
            { k, q } = v,
            b = this.b!,
            st = s.styring,
            // Du henger en liten stund i lufta før det begynner.
            inn = klem(st.snu + st.gaa.x + this.pil, -1, 1),
            ut = v.tid < 0.5 ? null : balanse(b, dt, inn, q, Math.random);
        s.usaarbar = Math.max(s.usaarbar, 0.6);
        // Spranget: opp med ryggen, så bakbeina, så forbeina.
        const takt = 1.05 + 0.22 * q.vill,
            for_ = Math.floor(this.hopp),
            rolig = 1 - klem((this.del - 0.86) / 0.14, 0, 1) * 0.6;
        this.hopp += dt * takt;
        const p = this.hopp % 1,
            sprang = Math.sin(p * Math.PI) * rolig,
            kraft = 0.26 + 0.1 * q.vill;
        k.kast.loft = sprang * kraft * 1.5;
        k.kast.vipp = Math.sin(p * Math.PI * 2) * kraft * rolig * (for_ % 2 ? 1 : -0.7);
        k.kast.krenk = b.b * 0.25;
        // Den snurrer den veien den kaster deg, men holder seg rundt der den bor.
        const hjem = Math.atan2(q.x - k.x, q.z - k.z),
            langt = Math.hypot(q.x - k.x, q.z - k.z) > 7;
        k.r += dt * (langt ? klem(vinkel(k.r, hjem), -1.5, 1.5) : b.side * (0.7 + 0.45 * q.vill));
        k.fart = bland(k.fart, 3.4 * rolig, Math.min(1, dt * 4));
        this.flytt(v, dt);
        k.lev(dt, p < 0.8 ? Math.cos(p * Math.PI) * 3.4 : null);
        if (Math.floor(this.hopp) !== for_) {
            lyd('dunk', 0.5);
            s.stov(k.x, k.y, k.z, 7);
            s.kamera.stot(0.1 * rolig);
        }
        this.sitt(k, b);
        if (ut === 'av') this.dett(v);
        else if (ut === 'tam') this.tam(v);
    }
    private sitt(k: Kropping, b: Balanse) {
        const j = this.s.jeg,
            w = k.sete();
        j.x = k.x + Math.sin(k.r) * w.fram;
        j.z = k.z + Math.cos(k.r) * w.fram;
        j.y = k.y;
        j.r = j.vilR = k.r;
        j.gjor = 'ri';
        j.fart = j.luft = j.vy = j.svommer = 0;
        j.hopp = w.y - 0.74;
        // Du henger ut til siden, og armene flagrer når det er like før.
        j.lener = b.b * 0.75;
    }
    private ferdig() {
        const j = this.s.jeg;
        this.b = null;
        this.s.kamera.ekstra = 0;
        j.gjor = null;
        j.hopp = 0;
        j.lener = 0;
        if (this.v) this.v.k.kast = { loft: 0, vipp: 0, krenk: 0 };
        this.s.tavle.endret();
    }
    private dett(v: Vill) {
        const { s } = this,
            j = s.jeg,
            side = Math.sign(this.b!.b) || 1,
            del = this.del;
        this.ferdig();
        // Du ruller av i gresset. Det gjør ikke vondt.
        const x = j.x - Math.cos(j.r) * side * 1.2,
            z = j.z + Math.sin(j.r) * side * 1.2;
        if (fritt(s, x, z)) {
            j.x = x;
            j.z = z;
        }
        j.y = s.gulv(j.x, j.z);
        j.kvetsj = 0.35;
        j.rull = 0.38;
        s.kropp.v.x = -Math.cos(j.r) * side * 5;
        s.kropp.v.z = Math.sin(j.r) * side * 5;
        s.stov(j.x, j.y, j.z, 14);
        lyd('fall', 0.5);
        this.flykt(v);
        s.tavle.si(del > 0.7 ? 'Så nær! Prøv en gang til' : 'Du datt av. Prøv en gang til');
    }
    private tam(v: Vill) {
        const { s } = this;
        this.ferdig();
        this.v = null;
        faaDyr(s.sp, v.id);
        v.k.sal = salen(s.sp);
        this.hjerter(v.k, 30);
        s.funn.dyr.ri.overta(v.k);
        s.nyttDyr(v.id);
        s.gaXp('dyrke', 40 * RIDEDYR[v.id].sjelden);
    }
    tegn() {
        if (this.v) this.s.funn.dyr.ri.gjest(this.v.k);
    }
}
