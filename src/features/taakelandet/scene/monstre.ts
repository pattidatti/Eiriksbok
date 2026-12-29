// Monstrene beveger seg. Delene ligger i `monsterdeler.ts`, og hver del tegnes for alle dyr i ett kall.

import * as T from 'three';
import type { Land } from '../regler/kart';
import { ARTER, type Dyr, type Kryp } from '../regler/kryp';
import { bland, jevn, klem } from '../regler/tall';
import { felles, stoff } from './bygg';
import { monsterdeler } from './monsterdeler';
import { Myk } from './myk';

const base = new T.Matrix4(),
    lok = new T.Matrix4(),
    ut = new T.Matrix4(),
    haand = new T.Matrix4(),
    hodet = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3(),
    C = new T.Color(),
    HVIT = new T.Color(1, 1, 1),
    VARSEL = new T.Color('#ff5a24'),
    GLIMT = new T.Color('#fff2c4');
/** Hvor øynene sitter på hodet, hvor store de er, og fargen de lyser med. */
const OYNE: Record<Dyr, [number, number, number, number, T.Color]> = {
    ulv: [0.115, 0.085, 0.3, 0.2, new T.Color('#ffb52e')],
    tusse: [0.14, 0.2, 0.34, 0.26, new T.Color('#ffd23a')],
    edderkopp: [0.115, 0.1, 0.54, 0.3, new T.Color('#ff3350')],
    troll: [0.215, 0.27, 0.54, 0.3, new T.Color('#ff9a24')],
    kjempe: [0.21, 0.27, 0.54, 0.42, new T.Color('#46d6ff')],
};
export type Syn = { y: number; fase: number; vis: number; helling: number };

/** Hvert land har sin egen farge på monstrene. */
const TONE: Partial<Record<Land, [number, number, number]>> = {
    kyst: [0.55, 1.05, 1.15],
    fjell: [0.92, 0.98, 1.12],
    ild: [1.45, 0.62, 0.45],
    taake: [0.55, 0.45, 0.95],
};
export class Flokk {
    private del: Record<string, T.InstancedMesh> = {};
    private til: T.Object3D;
    /** Lyset fra øynene, og glimtet som sier at slaget kommer. */
    private blikk: Myk;
    constructor(til: T.Object3D, grov = false) {
        this.til = til;
        this.blikk = new Myk(til, 200, { lys: true, kant: 0 });
        this.blikk.m.renderOrder = 7;
        const mat = stoff();
        for (const [k, g] of Object.entries(monsterdeler(grov))) {
            const m = new T.InstancedMesh(
                g,
                mat,
                k.startsWith('kj')
                    ? 4
                    : k === 'eddbein'
                      ? 96
                      : /bein|arm|fram|bak/.test(k)
                        ? 48
                        : 24
            );
            m.castShadow = m.receiveShadow = true;
            m.frustumCulled = false;
            m.instanceMatrix.setUsage(T.DynamicDrawUsage);
            m.setColorAt(0, HVIT);
            m.count = 0;
            til.add(m);
            this.del[k] = m;
        }
    }
    private legg(
        k: string,
        b: T.Matrix4,
        x: number,
        y: number,
        z: number,
        rx = 0,
        ry = 0,
        rz = 0,
        s = 1,
        sx = 1
    ) {
        const n = this.del[k];
        if (n.count >= n.instanceMatrix.count) return;
        lok.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(s * sx, s, s));
        n.setMatrixAt(n.count, ut.multiplyMatrices(b, lok));
        n.setColorAt(n.count, C);
        n.count++;
    }
    tom() {
        for (const k in this.del) this.del[k].count = 0;
        this.blikk.tom();
    }
    ferdig() {
        this.blikk.ferdig();
        for (const k in this.del) {
            const n = this.del[k];
            n.visible = n.count > 0;
            if (!n.count) continue;
            n.instanceMatrix.needsUpdate = true;
            n.instanceColor!.needsUpdate = true;
        }
    }
    /** Lys i øynene når det er mørkt, og sterkere når den skal til å slå. */
    private oyelys(k: Kryp, m: T.Matrix4, s: number, varsel: number) {
        const [x, y, z, r, farge] = OYNE[k.dyr],
            styrke = Math.max(0, felles.natt.value - 0.25) * 0.85 + varsel * 0.75;
        if (styrke < 0.05 || k.t === 'dod' || k.t === 'nede') return;
        for (const e of [-x, x]) {
            P.set(e, y, z).applyMatrix4(m);
            this.blikk.legg(
                P.x,
                P.y,
                P.z,
                r * s * (1 + varsel * 0.7),
                F2.copy(farge).lerp(VARSEL, varsel),
                styrke
            );
        }
    }
    /** Et stjerneglimt der slaget kommer fra. Det er størst midt i oppladningen. */
    private glimt(p: T.Vector3, s: number, raa: number) {
        const g = Math.sin(klem(raa * 1.7, 0, 1) * Math.PI);
        if (g < 0.03) return;
        this.blikk.legg(p.x, p.y, p.z, 0.75 * s * g, VARSEL, 0.8);
        for (const r of [0.35, 0.35 + Math.PI / 2])
            this.blikk.legg(p.x, p.y, p.z, 0.1 * s * g, GLIMT, 1, { r: r + raa * 0.6, lang: 9 });
    }
    tegn(k: Kryp, v: Syn) {
        const a = ARTER[k.dyr],
            t = felles.tid.value + k.id * 1.7,
            raa = k.t === 'varsel' ? klem(1 - k.tid / a.varsel, 0, 1) : 0,
            /** Går fort opp og holder. Da rekker øyet å se det før slaget kommer. */
            varsel = jevn(raa, 0, 0.55),
            slag =
                k.t === 'slag' ? 1 : k.t === 'pust' ? klem((k.tid / a.pust - 0.55) * 2.3, 0, 1) : 0,
            /** Etter slaget er den sliten, og det er da du skal slå. */
            sliten = k.t === 'pust' ? 1 - slag : 0,
            nede = k.t === 'nede' ? 1 : 0,
            dod = k.t === 'dod' ? k.tid : 0,
            spis = k.t === 'spis' ? 1 : 0,
            f = klem(k.fart, 0, 1.3),
            gaa = Math.sin(v.fase),
            tramp = k.dyr === 'kjempe' && k.slag === 1,
            tung = a.tung > 2;
        const s =
            v.vis *
            (k.stor ?? 1 + (k.styrke - 1) * 0.12) *
            (dod ? 1 + jevn(dod, 0.28, 0.42) * 0.12 - jevn(dod, 0.4, 0.6) * 1.12 : 1);
        if (s <= 0.01) return;
        // Blinker raskere og raskere mot slutten av oppladningen.
        const blink = raa > 0.5 ? 0.5 + 0.5 * Math.sin(raa * raa * 42) : 0;
        if (k.truffet > 0 || (dod && dod < 0.09)) C.setRGB(3.4, 3.4, 3.4);
        else if (k.brenner > 0) C.setRGB(1.7 + 0.4 * Math.sin(t * 23), 0.8, 0.45);
        else if (k.olje > 0) C.setRGB(0.42, 0.36, 0.4);
        else if (k.kald > 0) C.setRGB(0.75, 1.1, 1.5);
        else {
            C.setRGB(1, 1, 1);
            const f = k.land && TONE[k.land];
            if (f) C.setRGB(f[0], f[1], f[2]);
            C.r = bland(C.r, 1.75 + blink * 0.9, varsel * 0.75);
            C.g = bland(C.g, 0.72 + blink * 0.6, varsel * 0.7);
            C.b = bland(C.b, 0.55 + blink * 0.3, varsel * 0.7);
            if (dod) C.multiplyScalar(1 - jevn(dod, 0.1, 0.5) * 0.7);
        }
        const pust = Math.sin(t * (sliten ? 7 : 2.1)) * (sliten ? 0.045 : 0.014),
            // Klem sammen, og så strekk ut: positivt tall er bred og lav.
            kv =
                (k.truffet > 0 ? Math.sin((k.truffet / 0.16) * Math.PI) * 0.24 : 0) +
                pust +
                (k.t === 'slag' ? -0.08 : slag * 0.2),
            dirr = raa > 0.45 ? Math.sin(t * 74) * 0.022 * raa : 0,
            sprell = nede ? Math.sin(t * 15) * 0.09 : 0;
        /** `lad` er hvor mye den kryper sammen (pluss) eller reiser seg (minus) før slaget. */
        const settBase = (hoyde: number, stor: number, lean: number, lad = 0, strekk = 0) => {
            const veltet = nede * 1.35 + jevn(dod, 0, 0.26) * 1.5,
                q = kv + lad;
            base.compose(
                P.set(
                    k.x + dirr * Math.cos(k.r),
                    v.y +
                        (hoyde * (1 - q) * (1 - Math.min(1, veltet)) +
                            0.45 * Math.min(1, veltet) +
                            Math.sin(jevn(dod, 0, 0.3) * Math.PI) * 0.6) *
                            stor *
                            s,
                    k.z - dirr * Math.sin(k.r)
                ),
                Q.setFromEuler(E.set(lean - v.helling, k.r, veltet + sprell, 'YXZ')),
                S.set(
                    stor * s * (1 + q * 0.8),
                    stor * s * (1 - q),
                    stor * s * (1 + q * 0.8 + strekk)
                )
            );
        };
        if (k.dyr === 'ulv') {
            const byks = k.t === 'slag' ? 1 : 0;
            settBase(
                0.6 + byks * 0.42 + Math.abs(gaa) * 0.1 * f,
                1.32,
                varsel * 0.3 - byks * 0.32 + gaa * 0.09 * f + sliten * 0.08,
                varsel * 0.2,
                byks * 0.24
            );
            this.legg('ulvkropp', base, 0, 0, 0);
            const nikk = spis * 0.75 + Math.sin(t * 9) * 0.14 * spis;
            this.legg(
                'ulvhode',
                base,
                0,
                0.27 - spis * 0.42 - varsel * 0.1 - f * 0.06 - sliten * 0.12,
                0.6 + varsel * -0.06 + byks * 0.1,
                nikk - varsel * 0.42 + byks * 0.25 - gaa * 0.08 * f + sliten * 0.25,
                Math.sin(t * 0.8) * 0.3 * (1 - f) * (1 - varsel) * (1 - spis),
                Math.sin(t * 0.5) * 0.08 * (1 - f)
            );
            hodet.copy(ut);
            // Kjeften åpner seg når den lader opp, og henger når den er sliten.
            this.legg(
                'ulvkjeve',
                hodet,
                0,
                -0.1,
                0.13,
                0.08 +
                    varsel * 0.6 +
                    byks * 0.75 +
                    sliten * (0.35 + Math.sin(t * 12) * 0.08) +
                    spis * (0.3 + 0.3 * Math.sin(t * 14))
            );
            this.oyelys(k, hodet, s, varsel);
            if (raa) this.glimt(P.set(0.13, 0.1, 0.34).applyMatrix4(hodet), s * 0.8, raa);
            for (const [navn, x, z, p] of [
                ['ulvfram', -0.19, 0.38, 0],
                ['ulvfram', 0.19, 0.38, 0.7],
                ['ulvbak', -0.17, -0.5, 3.2],
                ['ulvbak', 0.17, -0.5, 3.9],
            ] as [string, number, number, number][])
                this.legg(
                    navn,
                    base,
                    x,
                    -0.06,
                    z + (z > 0 ? varsel * 0.14 : varsel * -0.08),
                    Math.sin(v.fase + p) * 0.95 * f +
                        byks * (z > 0 ? -1.35 : 1.15) -
                        varsel * (z > 0 ? 0.5 : -0.2),
                    0,
                    Math.sign(x) * (0.06 + varsel * 0.16)
                );
            this.legg(
                'ulvhale',
                base,
                0,
                0.13,
                -0.7,
                0.5 + varsel * 0.75 - f * 0.45 - byks * 0.5 - sliten * 0.7,
                Math.sin(t * (varsel ? 14 : 3)) * (0.22 + varsel * 0.12) + gaa * 0.2 * f
            );
        } else if (k.dyr === 'tusse') {
            const hopp =
                Math.abs(gaa) * 0.13 * f +
                (raa ? Math.sin(klem(raa * 2, 0, 1) * Math.PI) * 0.22 : 0);
            settBase(
                0.42 + hopp + (k.t === 'slag' ? 0.12 : 0),
                1.1,
                f * 0.2 - varsel * 0.32 + slag * 0.5 + sliten * 0.12,
                varsel * -0.1,
                k.t === 'slag' ? 0.15 : 0
            );
            const vrikk = gaa * 0.22 * f;
            this.legg('tussekropp', base, 0, 0, 0, 0, vrikk, gaa * 0.07 * f);
            this.legg(
                'tussehode',
                base,
                0,
                0.62 + Math.sin(t * 3) * 0.015,
                0.05 + slag * 0.1,
                spis * 0.7 - varsel * 0.12 + slag * 0.2 + sliten * 0.3,
                Math.sin(t * 1.3) * 0.35 * (1 - f) * (1 - varsel) - vrikk * 0.6,
                Math.sin(t * 1.9) * 0.1 * (1 - f) - gaa * 0.12 * f
            );
            hodet.copy(ut);
            this.oyelys(k, hodet, s, varsel);
            this.legg('tussebein', base, -0.15, -0.06, 0, gaa * 1.1 * f - varsel * 0.3);
            this.legg('tussebein', base, 0.15, -0.06, 0, -gaa * 1.1 * f + varsel * 0.35);
            const ax = varsel
                ? bland(-0.4, -2.95, varsel)
                : slag
                  ? bland(-0.3, 0.55, slag)
                  : gaa * 0.8 * f - 0.45;
            this.legg(
                'tussearm',
                base,
                -0.31,
                0.47,
                0.02,
                varsel ? -1.5 * varsel : -gaa * 0.9 * f - slag * 0.8,
                0,
                -0.45 - varsel * 0.5
            );
            this.legg('tussearm', base, 0.31, 0.47, 0.02, ax, 0, 0.38 - varsel * 0.2);
            haand.copy(ut);
            this.legg('tusseklubbe', haand, 0, -0.42, 0.05, 0.45 - varsel * 0.35);
            if (raa) this.glimt(P.set(0, 0, 0.75).applyMatrix4(ut), s, raa);
        } else if (k.dyr === 'edderkopp') {
            const byks = k.t === 'slag' ? 1 : 0;
            settBase(
                0.56 + Math.sin(t * 6) * 0.018 + byks * 0.42,
                1.15,
                varsel * -0.52 + byks * 0.3 + sliten * 0.12,
                varsel * 0.02 + sliten * 0.12,
                byks * 0.15
            );
            this.legg(
                'eddkropp',
                base,
                0,
                0,
                0,
                spis * 0.3,
                0,
                gaa * 0.05 * f,
                1 + varsel * 0.04 * Math.sin(t * 20)
            );
            hodet.copy(ut);
            this.oyelys(k, hodet, s, varsel);
            if (raa) this.glimt(P.set(0, -0.36, 0.55).applyMatrix4(hodet), s, raa);
            for (let i = 0; i < 8; i++) {
                const side = i % 2 ? 1 : -1,
                    n = Math.floor(i / 2),
                    fase = v.fase * 1.3 + n * 1.57 + (side > 0 ? 3.14 : 0),
                    sving = Math.sin(fase) * 0.36 * f,
                    // De fremste beina reises høyt mens den lader opp.
                    opp = n === 0 ? 1.15 : n === 1 ? 0.5 : -0.18,
                    loft =
                        Math.max(0, Math.cos(fase)) * 0.32 * f +
                        varsel * opp +
                        (byks ? 0.35 : 0) +
                        Math.sin(t * 2 + n) * 0.02;
                this.legg(
                    'eddbein',
                    base,
                    side * 0.24,
                    -0.04,
                    0.34 - n * 0.17,
                    0,
                    (side > 0 ? 0 : Math.PI) + side * (0.85 - n * 0.56) * -1 + sving,
                    loft,
                    1.04
                );
            }
        } else {
            const sjef = k.dyr === 'kjempe',
                stor = sjef ? 1.75 : 1.05,
                [kropp, hode, arm, bein, vaapen] = sjef ? KJEMPE : TROLL,
                // Kjempa hopper med begge beina når hele bakken skal riste.
                hopp = tramp ? Math.sin(klem((raa - 0.35) * 1.5, 0, 1) * Math.PI) * 0.75 : 0,
                truer = sjef && !varsel && !slag ? Math.max(0, Math.sin(t * 0.7) - 0.9) * 6 : 0;
            settBase(
                1.42 + Math.abs(gaa) * 0.09 * f + hopp,
                stor,
                f * 0.1 - varsel * 0.24 + slag * 0.46 + sliten * 0.14,
                varsel * (raa < 0.3 && tung ? 0.1 : -0.09),
                k.t === 'slag' ? 0.12 : 0
            );
            const vri = varsel && !tramp ? varsel * -0.7 : slag * 0.45;
            this.legg(kropp, base, 0, 0, 0, 0, gaa * 0.13 * f + vri, gaa * 0.06 * f);
            const hy = 1.0 - spis * 0.5 - slag * 0.15 - sliten * 0.12;
            this.legg(
                hode,
                base,
                0,
                hy,
                0.52 + spis * 0.4 + slag * 0.12,
                spis * 0.8 + Math.sin(t * 8) * 0.12 * spis - varsel * 0.2 + sliten * 0.25,
                Math.sin(t * 0.9) * 0.26 * (1 - f) * (1 - varsel) + vri * 0.3,
                Math.sin(t * 1.1) * 0.05 - gaa * 0.05 * f
            );
            hodet.copy(ut);
            this.oyelys(k, hodet, s * (sjef ? 1.5 : 1), varsel);
            this.legg(
                bein,
                base,
                -0.44,
                -0.72,
                0,
                gaa * 0.68 * f - (tramp ? varsel * 0.35 : varsel * -0.15)
            );
            this.legg(
                bein,
                base,
                0.44,
                -0.72,
                0,
                -gaa * 0.68 * f - (tramp ? varsel * 0.35 : varsel * 0.25)
            );
            const ax = varsel
                ? bland(-0.3, tramp ? -2.75 : -2.95, varsel)
                : slag
                  ? bland(-0.4, 0.7, slag)
                  : gaa * 0.5 * f - 0.25 - truer * 0.8 + sliten * 0.25;
            this.legg(
                arm,
                base,
                -1.02,
                0.55,
                0.05,
                tramp ? ax : -gaa * 0.55 * f - slag * 0.6 - varsel * 0.9 - truer * 0.8,
                0,
                -0.3 - (tramp ? 0 : varsel * 0.6) - truer * 0.5
            );
            this.legg(
                arm,
                base,
                1.02,
                0.55,
                0.05,
                ax,
                0,
                0.28 - (tramp ? varsel * 0.35 : 0) + truer * 0.4
            );
            haand.copy(ut);
            this.legg(vaapen, haand, 0, -1.4, 0.05, varsel ? 0.35 : slag ? 0.55 : 1.05 - f * 0.1);
            if (raa) this.glimt(P.set(0, 0, 1.8).applyMatrix4(ut), s * (sjef ? 3.4 : 1.9), raa);
            // Rune og krone på Haugkallen lyser alltid litt, også om dagen.
            if (sjef && k.t !== 'dod') {
                const g = 0.32 + 0.12 * Math.sin(t * 2) + varsel * 0.5;
                this.blikk.legg(P.set(0, 0, 1.75).applyMatrix4(ut).x, P.y, P.z, 1.5 * s, ISLYS, g);
                this.blikk.legg(
                    P.set(0, 0.95, 0).applyMatrix4(hodet).x,
                    P.y,
                    P.z,
                    1.35 * s,
                    ISLYS,
                    g
                );
            }
        }
    }
    dispose() {
        this.blikk.dispose();
        for (const k in this.del) {
            this.til.remove(this.del[k]);
            this.del[k].geometry.dispose();
            this.del[k].dispose();
        }
        (Object.values(this.del)[0].material as T.Material).dispose();
    }
}
const TROLL = ['trollkropp', 'trollhode', 'trollarm', 'trollbein', 'trollkolle'],
    KJEMPE = ['kjkropp', 'kjhode', 'kjarm', 'kjbein', 'kjhammer'],
    ISLYS = new T.Color('#3aa8e8'),
    F2 = new T.Color();
/** Hvor høyt livsstripa henger. */
export const HOYDE: Record<Dyr, number> = {
    ulv: 2.1,
    tusse: 2.35,
    edderkopp: 2.05,
    troll: 4.2,
    kjempe: 6.6,
};
