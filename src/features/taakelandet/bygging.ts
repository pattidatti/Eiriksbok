// Byggingen: hva du peker på, hvor klossen havner, og det som skjer når du setter den ned.
// Du kan trykke rett i verden, eller gå rundt og bruke den store knappen.

import * as T from 'three';
import { kosen } from './regler/kos';
import { lyd } from './lyd';
import { bakke } from './regler/kart';
import {
    KLOSS,
    KLOSSER,
    MAKS_KLOSSER,
    erGulv,
    erTrapp,
    finnPlass,
    pakk,
    pakkOpp,
    plass,
    takene,
    oppaaVegg,
    vedSiden,
    type Kloss,
    type Klosslag,
    type Pek,
} from './regler/klosser';
import { mine } from './regler/prover';
import { gjor, niva } from './regler/spiller';
import { klem } from './regler/tall';
import {
    BYGG,
    TEIGSIDE,
    hvorforIkkeBygge,
    innenfor,
    type Bygd,
    type Byggting,
} from './regler/teig';
import { antall, legg, ta, type Tingen } from './regler/ting';
import { skrittet } from './regler/veien';
import type { Spill } from './spill';

export type Valg = Klosslag | Byggting | 'riv';
export const erKloss = (v: Valg | null): v is Klosslag => !!v && (KLOSSER as string[]).includes(v);
const V = new T.Vector3();
type Gjort = { k?: Kloss; b?: Bygd; for_?: string };

export class Bygging {
    valgt: Valg | null = null;
    /** Kvarte omdreininger for klosser, åttendedeler for møbler. */
    vridd = 0;
    grunn = '';
    private s: Spill;
    private kloss: Kloss | null = null;
    private ting: Bygd | null = null;
    private maal: Kloss | Bygd | null = null;
    private sist: Gjort[] = [];
    /** Der du sist pekte på skjermen, fra -1 til 1. Uten peker brukes midten. */
    private punkt: { x: number; y: number } | null = null;
    private usendt = 0;
    private holdt = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    private forLangt = false;
    /** Hvor du siktet da du satte forrige kloss. Har du ikke flyttet på siktet, vil du ikke bygge oppå den. */
    private satt: { x: number; y: number; v: number; h: number } | null = null;
    get teig() {
        return this.s.sp.teig;
    }
    /** Er eleven hjemme, så hammeren kan brukes? */
    get hjemme() {
        const t = this.teig,
            j = this.s.jeg;
        return (
            !!t &&
            !this.s.hule &&
            Math.max(Math.abs(t.x - j.x), Math.abs(t.z - j.z)) < TEIGSIDE / 2 + 7
        );
    }
    /** Har du kiste hjemme, brukes det som ligger der også. */
    har(t: Tingen) {
        const sp = this.s.sp;
        return (
            antall(sp.sekk, t) +
            (sp.teig?.bygg.some((b) => b.t === 'kiste') ? antall(sp.bank, t) : 0)
        );
    }
    vare(v: Exclude<Valg, 'riv'>) {
        return erKloss(v) ? KLOSS[v] : BYGG[v];
    }
    laast(v: Exclude<Valg, 'riv'>) {
        const q = this.vare(v);
        return niva(this.s.sp, 'snekre') < q.niva ? q.niva : 0;
    }
    raad(v: Exclude<Valg, 'riv'>) {
        return this.vare(v).koster.every(([q, n]) => this.har(q) >= n);
    }
    /** Målet er borte fra skjermen mens du bygger. Da står det i lista hva huset til Tyra mangler. */
    get neste() {
        const { sp } = this.s,
            p = mine(sp).find((q) => q.id === 'snekker3');
        // Før teltet står, er det teltet det gjelder.
        return p && this.forste !== 'telt' ? skrittet(sp, p).tekst : '';
    }
    /* ---------- av og på ---------- */
    /** Det første du bygger er teltet, så da er det det du får i hendene. */
    private get forste(): Valg {
        const g = this.s.sp.gjort;
        return g['bygd:telt'] || g.sovet || g.bygd ? 'gulv' : 'telt';
    }
    begynn(v: Valg = this.valgt ?? this.forste) {
        if (!this.hjemme) return lyd('nei');
        this.valgt = v;
        this.sist = [];
        this.s.tavle.sett({ bygger: v, vindu: null });
        this.s.styring.sperret = false;
        this.s.samfunn.teiger.kant(this.teig);
        this.s.kamera.byggesyn(true);
        lyd('klikk');
    }
    velg(v: Valg) {
        this.valgt = v;
        this.vridd = 0;
        this.s.tavle.sett({ bygger: v });
        lyd('klikk');
    }
    slutt() {
        if (!this.valgt) return;
        this.valgt = null;
        this.s.samfunn.klosser.skygge(null, null);
        this.s.samfunn.teiger.skygge(null);
        this.s.samfunn.teiger.kant(null);
        this.s.kamera.byggesyn(false);
        this.s.tavle.sett({ bygger: null, tips: '' });
        this.send(true);
        lyd('klikk');
    }
    vri() {
        this.vridd = (this.vridd + 1) % 8;
        lyd('klikk');
    }
    /* ---------- hva du peker på ---------- */
    pekTil(x: number, y: number) {
        this.punkt = { x, y };
    }
    /** Skyggen av klossen holder seg på teigen og nær deg, selv om du ser mot himmelen. */
    private pek(): (Pek & { y: number }) | null {
        const p = this.straale();
        if (this.punkt || this.valgt === 'riv' || (p && p.paa !== 'bakke')) return p;
        const t = this.teig!,
            j = this.s.jeg,
            v = this.s.kamera.vend,
            dx = p ? p.x - j.x : Math.sin(v) * 7,
            dz = p ? p.z - j.z : Math.cos(v) * 7,
            l = Math.hypot(dx, dz) || 1,
            n = Math.min(l, 11) / l,
            kant = TEIGSIDE / 2 - 0.8,
            x = klem(j.x + dx * n, t.x - kant, t.x + kant),
            z = klem(j.z + dz * n, t.z - kant, t.z + kant);
        if (p && x === p.x && z === p.z) return p;
        return { x, y: bakke(x, z), z, fx: x, fz: z, paa: 'bakke', dx: dx / l, dz: dz / l };
    }
    private straale(): (Pek & { y: number }) | null {
        const s = this.s,
            c = s.kamera.c,
            o = c.position,
            j = s.jeg,
            m = s.styring.peker,
            q =
                this.punkt ??
                (m && performance.now() / 1000 - m.tid < 6 && !s.beroring ? m : { x: 0, y: 0.02 }),
            r = V.set(q.x, q.y, 0.5).unproject(c).sub(o).normalize(),
            fra = Math.max(1, Math.hypot(o.x - j.x, o.y - j.y - 1.2, o.z - j.z) * 0.72),
            h = s.hoyder,
            l = Math.hypot(r.x, r.z) || 1;
        let fx = o.x + r.x * fra,
            fy = o.y + r.y * fra,
            fz = o.z + r.z * fra;
        const svar = (x: number, y: number, z: number, paa: Pek['paa']) => ({
            x,
            y,
            z,
            fx,
            fz,
            paa,
            dx: r.x / l,
            dz: r.z / l,
        });
        for (let d = fra; d < fra + 24; d += 0.14) {
            const x = o.x + r.x * d,
                y = o.y + r.y * d,
                z = o.z + r.z * d;
            if (h.inni(x, y, z)) {
                // Toppen av en vegg eller et golv er noe annet enn siden.
                const topp = !h.inni(x, fy, z) && fy > y;
                return svar(x, y, z, topp && h.stotte(x, z, fy) !== null ? 'gulv' : 'vegg');
            }
            for (const f of h.over(x, z)) {
                const u = f.stig ? null : f.y;
                if (u !== null && ((fy >= u && y < u) || (fy <= u && y > u && r.y > 0)))
                    return svar(x, u, z, 'gulv');
                if (f.stig && Math.abs(y - f.y - f.stig / 2) < 0.4) return svar(x, y, z, 'gulv');
            }
            if (y < bakke(x, z)) return svar(x, bakke(x, z), z, 'bakke');
            fx = x;
            fy = y;
            fz = z;
        }
        return null;
    }
    steg(dt: number) {
        this.usendt -= dt;
        if (this.usendt < 0 && this.usendt > -dt * 1.5) this.send(true);
        if (!this.valgt) return;
        if (!this.hjemme) return this.slutt();
        this.finn();
        // Hold knappen inne og gå, så legger du klosser etter hverandre.
        if (this.s.styring.holdSlag) {
            this.holdt += dt;
            if (this.holdt > 0.32 && !this.grunn && erKloss(this.valgt)) {
                this.holdt = 0.16;
                this.sett();
            }
        } else this.holdt = 0;
    }
    private finn() {
        const s = this.s,
            t = this.teig!,
            v = this.valgt!,
            K = s.samfunn.klosser,
            p = this.pek(),
            l = K.klosser(t);
        this.kloss = this.ting = this.maal = null;
        this.grunn = '';
        if (v === 'riv') {
            this.maal = p && this.finnTing(l, p);
            const k = this.maal && 'i' in this.maal ? this.maal : null;
            K.skygge(k && t, k, true, true);
            s.samfunn.teiger.skygge(this.maal && !k ? (this.maal as Bygd) : null, false);
            if (!this.maal) this.grunn = 'Pek på det du vil ta bort.';
            return s.tavle.sett({ tips: '' });
        }
        const laast = this.laast(v);
        if (erKloss(v)) {
            s.samfunn.teiger.skygge(null);
            // Trapper går oppover dit du ser.
            const r = erTrapp(v)
                ? (Math.round((s.kamera.vend / Math.PI) * 2) + 8 + this.vridd) % 4
                : v === 'tak'
                  ? this.vridd % 3
                  : this.vridd % 4;
            this.kloss = p && finnPlass(t, l, v, p, r);
            // Peker du på en vegg som står, vil du ha plassen ved siden av. Er alt fullt, sier vi hva du kan gjøre.
            let fullt = false;
            if (p && this.kloss && oppaaVegg(l, this.kloss) && !this.vilOpp(p, this.kloss)) {
                const ved = vedSiden(l, this.kloss);
                if (ved) this.kloss = ved;
                else fullt = true;
            }
            const k = this.kloss,
                langt = (this.forLangt = !!k && this.langtUnna(plass(t, k)));
            if (laast) this.grunn = `Du lærer det på nivå ${laast} i Snekre`;
            else if (!this.raad(v)) this.grunn = this.mangler(v);
            else if (!k)
                this.grunn =
                    v === 'tak'
                        ? 'Tak trenger en vegg under seg.'
                        : p && Math.max(Math.abs(p.x - t.x), Math.abs(p.z - t.z)) > TEIGSIDE / 2
                          ? 'Det er utenfor tomta di.'
                          : 'Pek nærmere.';
            else if (langt) this.grunn = 'Gå litt nærmere.';
            else if (fullt)
                this.grunn =
                    v === 'dor' || v === 'steindor'
                        ? 'Ta bort en vegg der døra skal stå.'
                        : 'Pek på toppen for å bygge høyere.';
            else if (l.length >= MAKS_KLOSSER) this.grunn = 'Tomta er full.';
            K.skygge(t, k, !this.grunn);
        } else {
            K.skygge(null, null);
            if (p) {
                // På bakken holder det seg innenfor kanten, så teltet ikke havner utenfor når du står ytterst.
                const h = p.paa === 'bakke' ? innenfor(v) : 1e9,
                    rund = (q: number, o: number) => klem(Math.round((q - o) * 4) / 4, -h, h) + o,
                    x = rund(p.paa === 'vegg' ? p.fx : p.x, t.x),
                    z = rund(p.paa === 'vegg' ? p.fz : p.z, t.z),
                    b: Bygd = {
                        t: v,
                        x,
                        z,
                        // Møbler vender mot deg.
                        r:
                            (((Math.round(((s.kamera.vend + Math.PI) / Math.PI) * 4) + this.vridd) %
                                8) *
                                Math.PI) /
                            4,
                    },
                    y = s.hoyder.stotte(x, z, p.y + 0.4);
                if (y !== null && y > bakke(x, z) + 0.05) b.y = +y.toFixed(2);
                this.ting = b;
            }
            const b = this.ting;
            if (laast) this.grunn = `Du lærer det på nivå ${laast} i Snekre`;
            else if (!this.raad(v)) this.grunn = this.mangler(v);
            else if (!b) this.grunn = 'Pek nærmere.';
            else if (this.langtUnna(b)) this.grunn = 'Gå litt nærmere.';
            else this.grunn = hvorforIkkeBygge(t, b);
            s.samfunn.teiger.skygge(b, !this.grunn);
        }
        s.tavle.sett({ tips: '' });
    }
    private get sikte() {
        const { kamera: k, styring } = this.s,
            q = this.punkt ?? styring.peker ?? { x: 0, y: 0 };
        return { x: q.x, y: q.y, v: k.vend, h: k.vipp };
    }
    /** Skal en vegg stå oppå en annen, må du peke på toppen av den, og ha flyttet siktet dit selv. */
    private vilOpp(p: { y: number }, k: Kloss) {
        const a = this.satt,
            b = this.sikte;
        if (
            a &&
            Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.v - b.v) + Math.abs(a.h - b.h) < 0.05
        )
            return false;
        return p.y > plass(this.teig!, k).y - 0.8;
    }
    private langtUnna(p: { x: number; z: number }) {
        return Math.hypot(p.x - this.s.jeg.x, p.z - this.s.jeg.z) > 17;
    }
    private mangler(v: Exclude<Valg, 'riv'>) {
        const q = this.vare(v).koster.find(([t, n]) => this.har(t) < n)!;
        return q ? `Du mangler ${q[0] === 'tre' ? 'tre' : q[0]}.` : '';
    }
    /** Det du peker på når du vil rive. */
    private finnTing(l: Kloss[], p: Pek): Kloss | Bygd | null {
        const t = this.teig!;
        let best: Kloss | Bygd | null = null,
            d = 1.1;
        for (const b of t.bygg) {
            const v = BYGG[b.t],
                a =
                    Math.max(0, Math.hypot(b.x - p.x, b.z - p.z) - Math.max(v.l, v.b) * 0.45) +
                    Math.max(0, Math.abs((b.y ?? bakke(b.x, b.z)) + v.h / 2 - p.y) - v.h / 2 - 0.3);
            if (a < d - 0.35) {
                d = a;
                best = b;
            }
        }
        const tak = takene(l);
        for (const k of l) {
            const v = KLOSS[k.t],
                q = plass(t, k);
            let a: number;
            if (v.sort === 'kant') {
                const c = Math.cos(q.r),
                    n = Math.sin(q.r),
                    dx = p.x - q.x,
                    dz = p.z - q.z,
                    langs = Math.abs(dx * c - dz * n),
                    ut = Math.abs(dx * n + dz * c);
                a =
                    Math.max(0, langs - 1.5) * 3 +
                    ut +
                    Math.max(0, q.y - p.y, p.y - q.y - v.hoy * 0.5) * 2;
            } else {
                const inne = Math.max(Math.abs(p.x - q.x), Math.abs(p.z - q.z));
                let y = q.y;
                if (erTrapp(k.t)) y += 1.5;
                if (k.t === 'spir') y += 1.5;
                if (k.t === 'tak') {
                    const h = tak
                        .find((f) => f.h === k.h && f.halve.has(k.i * 128 + k.j * 2))
                        ?.hoyder.get(k.i * 128 + k.j * 2);
                    if (h) y += (h[0] + h[1] + h[2] + h[3]) / 4 + 0.2;
                }
                a =
                    Math.max(0, inne - 1.5) * 3 +
                    Math.max(0, Math.abs(p.y - y) - (erGulv(k.t) ? 0.1 : 1.3)) +
                    0.05;
            }
            if (a < d) {
                d = a;
                best = k;
            }
        }
        return best;
    }
    /* ---------- det som skjer ---------- */
    /** Et kort trykk rett i verden: pek dit, og bygg med en gang. */
    trykkI(x: number, y: number) {
        if (!this.valgt || !this.hjemme) return;
        this.punkt = { x, y };
        this.finn();
        // Trykker du for langt unna, bygges den grønne skyggen du ser foran deg.
        if (this.valgt !== 'riv' && this.grunn && (!this.kloss || this.forLangt)) {
            this.punkt = null;
            this.finn();
        }
        this.sett();
        this.punkt = null;
    }
    private betal(v: { koster: [Tingen, number][] }) {
        const sp = this.s.sp;
        for (const [k, n] of v.koster) {
            const iSekk = Math.min(n, antall(sp.sekk, k));
            ta(sp.sekk, k, iSekk);
            if (n > iSekk) ta(sp.bank, k, n - iSekk);
        }
    }
    private faaIgjen(v: { koster: [Tingen, number][] }) {
        const s = this.s,
            sp = s.sp;
        for (const [k, n] of v.koster) {
            let rest = legg(sp.sekk, k, n);
            if (rest && sp.teig?.bygg.some((b) => b.t === 'kiste')) rest = legg(sp.bank, k, rest);
            if (rest) s.leggHaug(s.jeg.x, s.jeg.z, [{ t: k, n: rest }]);
        }
    }
    sett() {
        const s = this.s,
            t = this.teig,
            v = this.valgt;
        if (!t || !v) return;
        if (this.grunn) {
            lyd('nei', 0.6);
            return s.tavle.si(this.grunn, 'varsel');
        }
        if (v === 'riv') return this.riv(this.maal);
        const l = s.samfunn.klosser.klosser(t),
            vare = this.vare(v);
        let x: number, y: number, z: number;
        if (erKloss(v)) {
            const k = this.kloss!;
            this.sist.push({ k, for_: t.klosser ?? '' });
            this.betal(vare);
            const alle = [...l, k];
            // Hele taket får samme form som den siste ruta du la.
            if (v === 'tak') {
                const f = takene(alle).find((q) => q.h === k.h && q.halve.has(k.i * 128 + k.j * 2));
                for (const q of alle)
                    if (q.t === 'tak' && q.h === k.h && f?.halve.has(q.i * 128 + q.j * 2))
                        q.r = k.r;
            }
            t.klosser = pakk(alle);
            this.satt = this.sikte;
            const p = plass(t, k);
            ({ x, y, z } = p);
            y += vare === KLOSS.tak ? 0.4 : KLOSS[v].hoy * 0.25;
            s.natur.rydd(x, z, 2.4);
        } else {
            const b = { ...this.ting!, tid: s.samfunn.w.dag };
            this.sist.push({ b });
            this.betal(vare);
            const kos = kosen(t);
            t.bygg.push(b);
            if (kosen(t) > kos) s.tavle.si('Huset ditt ble koseligere!', 'god');
            ({ x, z } = b);
            y = (b.y ?? bakke(x, z)) + 0.4;
            s.natur.rydd(x, z, Math.max(BYGG[v].l, BYGG[v].b) / 2);
            if (BYGG[v].benk) gjor(s.sp, 'benkbygd');
        }
        gjor(s.sp, `bygd:${v}`);
        gjor(s.sp, 'bygd');
        s.gaXp('snekre', vare.xp);
        lyd('bygg', 1);
        s.kamera.stot(0.035);
        s.effekter.sprut(x, y, z, 14, ['#d8c8a8', '#f0d2a0', '#ffffff'], {
            fart: 3.4,
            opp: 2.6,
            s: 0.2,
            spred: 1.3,
            liv: 0.6,
        });
        this.endret();
        this.lofteUt();
        // Det første teltet står. Da er det bålet som er neste, ikke mer bygging.
        if (v === 'telt' && s.sp.gjort['bygd:telt'] === 1 && !s.sp.gjort.sovet)
            setTimeout(() => this.valgt === 'telt' && this.slutt(), 700);
    }
    /** Står eleven inni det nye gulvet, løftes eleven opp på det. */
    private lofteUt() {
        const s = this.s,
            j = s.jeg,
            y = s.hoyder.stotte(j.x, j.z, j.y + 1.6);
        if (y !== null && y > j.y && y - j.y < 1.7) j.y = y;
    }
    private riv(m: Kloss | Bygd | null) {
        const s = this.s,
            t = this.teig!;
        if (!m) return lyd('nei');
        let p: { x: number; z: number; y: number };
        if ('i' in m) {
            const l = s.samfunn.klosser.klosser(t).filter((k) => k !== m);
            t.klosser = pakk(l);
            p = plass(t, m);
            this.faaIgjen(KLOSS[m.t]);
        } else {
            t.bygg.splice(t.bygg.indexOf(m), 1);
            p = { x: m.x, z: m.z, y: m.y ?? bakke(m.x, m.z) };
            this.faaIgjen(BYGG[m.t]);
        }
        this.maal = null;
        lyd('knak', 0.7);
        s.effekter.sprut(p.x, p.y + 0.8, p.z, 16, ['#a87848', '#d8c8a8', '#ffffff'], {
            fart: 4,
            opp: 4,
            s: 0.2,
            spred: 1.1,
        });
        this.endret();
    }
    /** Tar bort det siste du satte ned. */
    angre() {
        const t = this.teig,
            g = this.sist.pop();
        if (!t || !g) return lyd('nei');
        if (g.k) {
            const k = g.k,
                m = this.s.samfunn.klosser
                    .klosser(t)
                    .find((q) => q.t === k.t && q.i === k.i && q.j === k.j && q.h === k.h);
            if (m) this.riv(m);
        } else if (g.b && t.bygg.includes(g.b)) this.riv(g.b);
    }
    private endret() {
        const s = this.s;
        s.samfunn.visTeiger();
        s.nyeVegger();
        s.tavle.endret();
        s.lagre?.();
        // Klosser kommer ofte tett. De andre får dem samlet.
        if (this.usendt <= 0) this.usendt = 1.6;
    }
    private send(naa: boolean) {
        const t = this.teig;
        if (!naa || !t) return;
        this.usendt = 0;
        const n = `${t.klosser ?? ''}|${t.bygg.map((b) => `${b.t}${b.x},${b.z},${b.r},${b.y ?? ''}`).join()}`;
        if (n === this.sendt) return;
        this.sendt = n;
        this.s.nett?.si(['bygg', t.bygg, t.klosser ?? ''], true);
    }
    private sendt = '';
    /** Så mange klosser og ting du har hjemme. */
    get antall() {
        const t = this.teig;
        return t ? pakkOpp(t.klosser).length + t.bygg.length : 0;
    }
}
