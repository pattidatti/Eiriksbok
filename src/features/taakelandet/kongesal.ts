// Salen til Haugkallen når han er borte. Da er gullet og tronen dine: du kan bade i det ene og sitte på det
// andre. Første gang blir det med noen mynter ut igjen.

import * as T from 'three';
import { lyd } from './lyd';
import { inne } from './regler/hule';
import { bland, jevn, klem, vinkel } from './regler/tall';
import type { Bruk, Spill } from './spill';

/** Hvor gullhaugene, setet og stedet du hopper ned igjen er, målt fra midten av tronen. */
const HAUG = { side: 2.9, fram: 1.35 },
    SETE = { opp: 2.02, fram: 0.5 },
    /** Så mye blir med deg første gang. */
    MYNTER = 25,
    HOPP = 0.55,
    /** Så lenge kameraet bruker på å finne plassen sin. */
    INN = 1.3,
    GULL = ['#ffcf4a', '#fff2b0', '#e8a33a'],
    P = new T.Vector3(),
    F = new T.Vector3(),
    M = new T.Matrix4(),
    OPP = new T.Vector3(0, 1, 0);

type Lek = { hva: 'gull' | 'trone'; side: number; t: number; fx: number; fz: number; tak: number };
/** Der kameraet kan stå, målt fra midten av tronen. Det første stedet uten noe i veien blir brukt. */
const SYN: Record<Lek['hva'], [side: number, fram: number][]> = {
    // prettier-ignore
    trone: [[-1.9, 6.4], [1.9, 6.4], [0, 6.6], [-3.8, 5.8], [3.8, 5.8], [-5.4, 5], [5.4, 5]],
    // prettier-ignore
    gull: [[4.6, 6.2], [2.9, 6.6], [1.2, 6.4], [6, 5], [-0.6, 6.2]],
};

export class Kongesal {
    private s: Spill;
    private lek: Lek | null = null;
    /** Hvor mye av bildet stunden styrer. Går mykt ut igjen etterpå. */
    private e = 0;
    private sist = { hva: 'trone' as Lek['hva'], side: 0, fra: [0, 7] as [number, number] };
    constructor(s: Spill) {
        this.s = s;
    }
    private get tronen() {
        return this.s.hule?.scene.tronen ?? null;
    }
    /** Tronen er ledig: det finnes en, og ingen konge som passer på den. */
    get ledig() {
        return (
            !!this.tronen &&
            this.s.fiender.fare < 0.2 &&
            !this.s.fiender.liste.some((k) => k.dyr === 'kjempe' && k.t !== 'dod')
        );
    }
    /** Eleven bader eller sitter, og kroppen går ikke selv. */
    get opptatt() {
        return !!this.lek;
    }
    /** Et punkt i salen, målt fra midten av tronen: mot høyre og framover. */
    private sted(side: number, fram: number) {
        const t = this.tronen!,
            c = Math.cos(t.r),
            s = Math.sin(t.r);
        return {
            x: t.x + (c * side + s * fram) * t.s,
            z: t.z + (c * fram - s * side) * t.s,
        };
    }
    /** Sitter noen i setet her? Det må de andre elevene også se. */
    iSetet(f: { x: number; y: number; z: number }) {
        const t = this.tronen;
        if (!t || f.y < t.y + 1.2) return false;
        const p = this.sted(0, SETE.fram);
        return Math.hypot(p.x - f.x, p.z - f.z) < 0.9;
    }
    /** Tronen og gullet er tunge. Du går rundt dem. */
    skyvUt(rundt: (x: number, z: number, m: number) => void) {
        if (!this.ledig || this.lek) return;
        for (const [side, fram, m] of [
            [0, -0.2, 2.35],
            [HAUG.side, HAUG.fram, 1.15],
            [-HAUG.side, HAUG.fram, 1.15],
            [3.6, -0.6, 1.2],
            [-3.6, -0.6, 1.2],
        ]) {
            const p = this.sted(side, fram);
            rundt(p.x, p.z, m * this.tronen!.s);
        }
    }
    bruk(): Bruk {
        if (this.lek || !this.ledig) return null;
        const j = this.s.jeg,
            naer = (side: number, fram: number) => {
                const p = this.sted(side, fram);
                return Math.hypot(p.x - j.x, p.z - j.z);
            },
            v = naer(-HAUG.side, HAUG.fram),
            h = naer(HAUG.side, HAUG.fram),
            side = v < h ? -1 : 1;
        // Setet er høyt og midt imellom, så det får litt forsprang.
        if (naer(0, 1.6) < Math.min(v, h) + 0.5 && naer(0, 0) < 6.4)
            return { tekst: 'Sitt på tronen', gjor: () => this.begynn('trone', 0) };
        if (Math.min(v, h) < 3.8)
            return { tekst: 'Bad i gullet', gjor: () => this.begynn('gull', side) };
        return null;
    }
    private begynn(hva: Lek['hva'], side: number) {
        const { s } = this,
            j = s.jeg;
        this.lek = { hva, side, t: 0, fx: j.x, fz: j.z, tak: 0 };
        this.sist = { hva, side, fra: this.friside(hva, side) };
        s.kropp.stopp();
        j.fart = 0;
        j.kvetsj = 0.3;
        lyd('hopp');
    }
    /** Et sted å se fra der ingen krystall, stige eller vegg står foran. */
    private friside(hva: Lek['hva'], side: number) {
        const h = this.s.hule!,
            mot = side ? this.sted(side * HAUG.side, HAUG.fram) : this.sted(0, SETE.fram),
            hoyt = this.s.kamera.c.aspect < 1.1 ? 1.35 : 1,
            ting = [
                ...h.h.skatter.filter((q) => !h.tatt.has(q.id)),
                ...h.h.pynt.filter((q) => q.slag !== 'bein' && q.slag !== 'stein'),
                ...(h.scene.ute && h.h.snarvei ? [h.h.snarvei] : []),
            ];
        let ut: [number, number] = [0, 0],
            best = 1e9;
        SYN[hva].forEach(([a, f], i) => {
            const q: [number, number] = [a * (side || 1), f * hoyt],
                p = this.sted(...q),
                dx = mot.x - p.x,
                dz = mot.z - p.z,
                l2 = dx * dx + dz * dz;
            let sum = i * 0.1 + (inne(h.h, p.x, p.z) > -0.8 ? 5 : 0);
            for (const t of ting) {
                const u = klem(((t.x - p.x) * dx + (t.z - p.z) * dz) / l2, 0, 1);
                if (Math.hypot(p.x + dx * u - t.x, p.z + dz * u - t.z) < 1.1) sum += 1;
            }
            if (sum >= best) return;
            best = sum;
            ut = q;
        });
        return ut;
    }
    /** Mynter som spretter, og lyden av dem. */
    private spruten(n: number, styrke: number) {
        const { s } = this,
            j = s.jeg;
        s.effekter.sprut(j.x, j.y + 0.7, j.z, n, GULL, {
            fart: 1.6 + styrke * 2.4,
            opp: 2.5 + styrke * 5,
            s: 0.14,
            liv: 1,
            g: 13,
            spred: 0.6,
            glo: true,
        });
        lyd('mynt', 0.35 + styrke * 0.6);
    }
    /** Første gang ligger det noe løst der. Svarer med om det var nå. */
    private forste(navn: string) {
        const { s } = this,
            j = s.jeg;
        if (s.sp.gjort[navn]) return false;
        s.sp.gjort[navn] = 1;
        s.faPenger(MYNTER, j.x, j.y + 1.2, j.z);
        s.lagre?.();
        return true;
    }
    private slutt() {
        const { s, lek } = this,
            j = s.jeg;
        if (!lek) return;
        this.lek = null;
        const p = this.tronen ? this.sted(lek.side * HAUG.side, lek.side ? 3.5 : 3.1) : j;
        if (lek.hva === 'gull') this.spruten(16, 0.5);
        if (j.gjor === 'sitte') j.gjor = null;
        j.svommer = j.luft = j.hopp = 0;
        j.x = p.x;
        j.z = p.z;
        j.y = s.gulv(p.x, p.z);
        j.kvetsj = 0.3;
        s.kropp.stopp();
        lyd('lande', 0.6);
    }
    steg(dt: number) {
        const { s, lek } = this,
            j = s.jeg;
        this.e = klem(this.e + (lek ? dt / INN : -dt / 0.7), 0, 1);
        if (!lek) return;
        const t0 = lek.t,
            t = (lek.t += dt),
            tr = this.tronen,
            gaar = Math.hypot(s.styring.gaa.x, s.styring.gaa.y) > 0.4;
        if (!tr || s.nede > 0 || s.fiender.fare > 0.4 || (t > 0.9 && gaar)) return this.slutt();
        const forbi = (n: number) => t0 < n && t >= n,
            u = klem(t / HOPP, 0, 1),
            trone = lek.hva === 'trone',
            sving = Math.max(0, t - HOPP),
            // I gullet svømmer du i en liten ring.
            ring = trone ? 0 : 0.34 * klem(sving / 0.6, 0, 1),
            v = sving * 0.85,
            til = trone
                ? this.sted(0, SETE.fram)
                : this.sted(
                      lek.side * HAUG.side + (Math.sin(v) * ring) / tr.s,
                      HAUG.fram + (Math.cos(v) * ring) / tr.s
                  ),
            gulvet = s.gulv(lek.fx, lek.fz),
            oppe = tr.y + (trone ? SETE.opp : -0.08) * tr.s;
        s.usaarbar = Math.max(s.usaarbar, 0.2);
        // Kroppen står stille imens, så det er her smellet må gi seg. Ellers satt du flatklemt.
        j.kvetsj *= Math.exp(-9 * dt);
        j.x = bland(lek.fx, til.x, jevn(u, 0, 1));
        j.z = bland(lek.fz, til.z, jevn(u, 0, 1));
        j.y = bland(gulvet, oppe, jevn(u, 0, 1)) + Math.sin(u * Math.PI) * (trone ? 1.3 : 2);
        j.fart = 0;
        j.luft = u < 1 ? 1 : 0;
        const vil =
            u < 1
                ? Math.atan2(til.x - lek.fx, til.z - lek.fz)
                : trone
                  ? tr.r
                  : // Du svømmer mot den som ser på, litt til den ene siden og litt til den andre.
                    tr.r + lek.side * 0.35 + Math.sin(sving * 0.8) * 0.9;
        j.r += vinkel(j.r, vil) * Math.min(1, dt * 12);
        j.vilR = j.r;
        s.front.sett(j.r);
        if (trone) this.sitt(forbi, u);
        else this.bad(forbi, u, sving, dt);
    }
    private sitt(forbi: (n: number) => boolean, u: number) {
        const { s } = this,
            j = s.jeg;
        if (u >= 1) j.gjor ??= 'sitte';
        if (forbi(HOPP)) {
            j.kvetsj = 0.4;
            lyd('dunk', 0.7);
            s.kamera.stot(0.08);
            s.effekter.sprut(j.x, j.y + 0.2, j.z, 12, ['#ffffff', '#dfe8ff'], {
                fart: 2,
                opp: 1.6,
                s: 0.22,
                g: 2,
                liv: 0.9,
            });
        }
        if (forbi(1.5)) {
            const forste = this.forste('trone');
            lyd(forste ? 'lur' : 'fro', forste ? 0.9 : 0.6);
            s.tavle.nyttSted(
                'Tronen er din',
                forste
                    ? 'Den er litt stor. Det lå mynter under skinnet.'
                    : 'Beina når fortsatt ikke ned.'
            );
        }
    }
    private bad(forbi: (n: number) => boolean, u: number, sving: number, dt: number) {
        const { s, lek } = this,
            j = s.jeg;
        if (u >= 1) j.svommer += (1 - j.svommer) * Math.min(1, dt * 9);
        // Litt fart, så armene tar ordentlige svømmetak.
        j.fart = sving > 0.3 ? 0.42 : 0;
        if (forbi(HOPP)) {
            this.spruten(46, 1);
            lyd('skatt', 0.8);
            s.kamera.stot(0.1);
        }
        for (const n of [0.12, 0.26, 0.44]) if (forbi(HOPP + n)) this.spruten(10, 0.55);
        if (sving > 0.7 && (lek!.tak -= dt) < 0) {
            lek!.tak = 0.6;
            this.spruten(6, 0.15);
        }
        if (forbi(1.5))
            s.tavle.si(
                this.forste('gullbad')
                    ? 'Mynter i håret og mynter i skoene. 25 av dem ble med deg.'
                    : 'Det kiler like mye hver gang.',
                'god'
            );
    }
    /** Lavt og foran, så du ser hvor stor tronen er. Kalles etter at det vanlige kameraet har stilt seg. */
    kamera() {
        const t = this.tronen;
        if (!t || this.e <= 0) return;
        const c = this.s.kamera.c,
            e = jevn(this.e, 0, 1),
            trone = this.sist.hva === 'trone',
            { side } = this.sist,
            fra = this.sted(...this.sist.fra),
            mot = trone ? this.sted(0, 0) : this.sted(side * 2.3, 1);
        c.getWorldDirection(F).multiplyScalar(6).add(c.position);
        c.position.lerp(P.set(fra.x, t.y + (trone ? 1.35 : 2.5), fra.z), e);
        F.lerp(P.set(mot.x, t.y + (trone ? 2.9 : 1.15), mot.z), e);
        c.quaternion.setFromRotationMatrix(M.lookAt(c.position, F, OPP));
        c.updateMatrixWorld();
        this.s.kamera.bilde();
    }
}
