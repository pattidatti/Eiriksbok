// Byen i midten, og landsbyene ute ved stedene.

import * as T from 'three';
import { BYRADIUS, DALGROTTA, STED, VEI, alleBruer, bakke, linjene } from '../regler/kart';
import type { Vegg } from '../regler/flater';
import { lagTilfeldig } from '../regler/tall';
import { ny, stoff, type Bygg } from './bygg';
import * as mod from './modeller';

export type Benk = 'arbeidsbenk' | 'ovn' | 'smie' | 'gryte';
export type Sone =
    | { slag: 'benk'; benk: Benk; x: number; z: number; r: number }
    | {
          slag:
              | 'marked'
              | 'tavle'
              | 'tomt'
              | 'bank'
              | 'kartrom'
              | 'vertshus'
              | 'grotte'
              | 'skyss'
              | 'teig'
              | 'kiste';
          x: number;
          z: number;
          r: number;
      };
export type { Vegg };

const paa = (a: number, d: number): [number, number] => [Math.sin(a) * d, Math.cos(a) * d];

export class By {
    readonly soner: Sone[] = [];
    readonly vegger: Vegg[] = [];
    readonly lykter: T.Vector3[] = [];
    readonly baal: T.Vector3[] = [];
    readonly portene: number[] = [];
    private ting: T.Mesh[] = [];
    private mat = stoff();
    private til: T.Object3D;

    constructor(til: T.Object3D) {
        this.til = til;
        const r = lagTilfeldig(99),
            b0 = ny(),
            biter = new Map<string, [number, number, number, number][]>();
        // Hver modell én gang, så mange plasser som trengs.
        const sett = (navn: string, x: number, z: number, ry = 0, s = 1) => {
            const l = biter.get(navn);
            if (l) l.push([x, z, ry, s]);
            else biter.set(navn, [[x, z, ry, s]]);
        };
        const vegg = (x: number, z: number, l: number, b: number, ry: number) =>
            this.vegger.push({ x, z, hl: l / 2, hb: b / 2, r: ry });
        const husPaa = (
            navn: string,
            a: number,
            d: number,
            l: number,
            b: number,
            vri = 0
        ): [number, number, number] => {
            const [x, z] = paa(a, d),
                ry = a + Math.PI + vri;
            sett(navn, x, z, ry);
            vegg(x, z, l, b, ry);
            return [x, z, ry];
        };
        const foran = ([x, z, ry]: [number, number, number], d: number): [number, number] => [
            x + Math.sin(ry) * d,
            z + Math.cos(ry) * d,
        ];

        // Portene ligger der veiene går ut.
        const { veier } = linjene();
        VEI.forEach(([a], i) => {
            if (a !== 0) return;
            const v = veier[i],
                k = v.x.findIndex((x, n) => Math.hypot(x, v.z[n]) > BYRADIUS);
            this.portene.push(Math.atan2(v.x[k], v.z[k]));
        });
        // Den søndre porten, der stien fra Utkikken kommer inn.
        const sti = veier[veier.length - 1],
            k0 = sti.x.findIndex((x, n) => Math.hypot(x, sti.z[n]) > BYRADIUS);
        this.portene.push(Math.atan2(sti.x[k0], sti.z[k0]));
        const vedPort = (a: number, d: number) =>
            this.portene.some((p) => Math.abs(Math.atan2(Math.sin(a - p), Math.cos(a - p))) < d);
        for (const p of this.portene) {
            const [x, z] = paa(p, BYRADIUS);
            sett('port', x, z, p);
            for (const s of [-1, 1])
                vegg(x + Math.cos(p) * s * 4.6, z - Math.sin(p) * s * 4.6, 3.1, 3.1, p);
        }
        const antall = Math.round((BYRADIUS * Math.PI * 2) / 4.05);
        for (let i = 0; i < antall; i++) {
            const a = (i / antall) * Math.PI * 2;
            if (vedPort(a, 0.088)) continue;
            const [x, z] = paa(a, BYRADIUS);
            sett('mur', x, z, a);
            vegg(x, z, 4.3, 0.9, a);
        }

        // Torget i midten med brønn, boder og tavle.
        sett('bytre', 0, 0);
        vegg(0, 0, 3.4, 3.4, 0);
        sett('bronn', -6.5, 5.5);
        vegg(-6.5, 5.5, 2.3, 2.3, 0);
        for (const [a, d] of [
            [0.62, 15],
            [0.95, 16],
            [1.28, 15.5],
        ]) {
            const [x, z] = paa(a, d);
            sett('bod', x, z, a + Math.PI);
            vegg(x, z, 3.2, 1.4, a + Math.PI);
        }
        const [mx, mz] = paa(0.95, 12.6);
        this.soner.push({ slag: 'marked', x: mx, z: mz, r: 5 });
        const [tx, tz] = paa(-0.62, 14);
        sett('tavle', tx, tz, -0.62 + Math.PI);
        vegg(tx, tz, 2.9, 0.4, -0.62 + Math.PI);
        this.soner.push({ slag: 'tavle', x: tx * 0.84, z: tz * 0.84, r: 2.6 });

        // De store husene rundt torget.
        const stort = (
            navn: string,
            a: number,
            d: number,
            l: number,
            b: number,
            slag: 'bank' | 'tomt' | 'kartrom' | 'vertshus',
            ut: number
        ) => {
            const [x, z] = foran(husPaa(navn, a, d, l, b), ut);
            this.soner.push({ slag, x, z, r: 2.6 });
        };
        stort('vertshus', 2.45, 25.5, 10, 6.8, 'vertshus', 5.4);
        stort('bank', -2.35, 25, 8, 7, 'bank', 5.2);
        stort('kartrom', -1.2, 24.5, 5.6, 5.6, 'kartrom', 4.6);
        stort('tomtekontor', 0.12, 24, 5.8, 5, 'tomt', 4.4);
        const [vx, vz, vr] = husPaa('verksted', 1.86, 27, 0, 0);
        this.vegger.pop();
        const iVerk = (navn: string, dx: number, dz: number, l: number, b: number, benk: Benk) => {
            const x = vx + Math.cos(vr) * dx + Math.sin(vr) * dz,
                z = vz - Math.sin(vr) * dx + Math.cos(vr) * dz;
            sett(navn, x, z, vr);
            vegg(x, z, l, b, vr);
            this.soner.push({
                slag: 'benk',
                benk,
                x: x + Math.sin(vr) * 2,
                z: z + Math.cos(vr) * 2,
                r: 2.1,
            });
            if (benk !== 'arbeidsbenk')
                this.baal.push(
                    new T.Vector3(x + Math.sin(vr) * 0.4, bakke(x, z) + 1, z + Math.cos(vr) * 0.4)
                );
        };
        iVerk('ovn', -3.6, -0.9, 2.2, 2, 'ovn');
        iVerk('smie', -0.2, -1.2, 1.8, 1.4, 'smie');
        iVerk('benk', 3.4, -1.4, 2.2, 1, 'arbeidsbenk');
        vegg(vx - Math.sin(vr) * 2.8, vz - Math.cos(vr) * 2.8, 11, 0.4, vr);
        const [gx, gz] = paa(3.0, 14);
        sett('gryte', gx, gz, 3);
        vegg(gx, gz, 1.6, 1.4, 0);
        this.soner.push({ slag: 'benk', benk: 'gryte', x: gx * 0.86, z: gz * 0.86, r: 2.3 });
        this.baal.push(new T.Vector3(gx, bakke(gx, gz) + 0.4, gz));

        // Bolighus i en ring innenfor muren, og litt rot mellom dem.
        for (let i = 0; i < 20; i++) {
            const a = (i / 20) * Math.PI * 2 + 0.1,
                d = 43 + (i % 2) * 6;
            if (vedPort(a, 0.17)) continue;
            husPaa(i % 3 === 1 ? 'hoyt' : 'lite', a, d, 5.4, 4.8, (r() - 0.5) * 0.3);
        }
        for (let i = 0; i < 26; i++) {
            const a = r() * 6.283,
                d = 33 + r() * 5;
            if (vedPort(a, 0.16)) continue;
            const [x, z] = paa(a, d),
                n = ['tonne', 'kasse', 'tonne', 'kasse', 'vogn'][Math.floor(r() * 5)];
            sett(n, x, z, r() * 6);
            vegg(x, z, n === 'vogn' ? 2 : 0.9, n === 'vogn' ? 3 : 0.9, 0);
        }
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * 6.283 + 0.26,
                [x, z] = paa(a, i % 2 ? 18.5 : 37);
            sett('lykt', x, z, a);
            this.lykter.push(new T.Vector3(x, bakke(x, z) + 2.9, z));
        }
        for (const p of this.portene)
            for (const s of [-1, 1]) {
                const [x, z] = paa(p + s * 0.06, BYRADIUS + 9);
                sett('lykt', x, z, p);
                this.lykter.push(new T.Vector3(x, bakke(x, z) + 2.9, z));
            }

        const MODELL: Record<string, () => T.BufferGeometry> = {
            ...mod.HUSENE,
            ovn: mod.ovn,
            smie: mod.smie,
            gryte: mod.gryte,
            benk: mod.benk,
            bod: mod.bod,
            bronn: mod.bronn,
            bytre: mod.bytre,
            tavle: mod.tavle,
            lykt: mod.lykt,
            mur: mod.mur,
            port: mod.port,
            tonne: mod.tonne,
            kasse: mod.kasse,
            vogn: mod.vogn,
        };
        const q = new T.Quaternion(),
            M = new T.Matrix4(),
            opp = new T.Vector3(0, 1, 0),
            TAKFARGE = ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63'].map((c) => new T.Color(c));
        for (const [navn, l] of biter) {
            const m = new T.InstancedMesh(MODELL[navn](), this.mat, l.length);
            m.castShadow = m.receiveShadow = true;
            l.forEach(([x, z, ry, s], i) => {
                m.setMatrixAt(
                    i,
                    M.compose(
                        new T.Vector3(x, bakke(x, z), z),
                        q.setFromAxisAngle(opp, ry),
                        new T.Vector3(s, s, s)
                    )
                );
                m.setColorAt(i, TAKFARGE[i % 4]);
            });
            m.computeBoundingSphere();
            til.add(m);
            this.ting.push(m);
        }
        b0.geo().dispose();
        this.lagVimpler();

        // Bruene og inngangen til hula.
        for (const br of alleBruer()) this.settMesh(mod.bru(br.lengde), br.x, br.h, br.z, br.r);
        this.settMesh(
            mod.grotteport(),
            DALGROTTA.x,
            bakke(DALGROTTA.x, DALGROTTA.z + 3),
            DALGROTTA.z,
            0
        );
        for (const s of [-1, 1])
            this.lykter.push(
                new T.Vector3(
                    DALGROTTA.x + s * 2.7,
                    bakke(DALGROTTA.x, DALGROTTA.z + 3) + 3,
                    DALGROTTA.z + 2.2
                )
            );
        this.soner.push({ slag: 'grotte', x: DALGROTTA.x, z: DALGROTTA.z + 0.6, r: 2.4 });
        for (const s of STED) if (s.i) this.lagSted(s.x, s.z, s.i);
    }
    /** Vimpler fra treet på torget og ut til lyktene. */
    private lagVimpler() {
        const b = ny(),
            F = ['#c8503a', '#ffcf5a', '#5f9a63', '#3f7fa8', '#fff4dc'],
            y0 = bakke(0, 0);
        for (let k = 0; k < 6; k++) {
            const a = ((k * 2 + 1) / 12) * 6.283 + 0.26,
                n = 17;
            for (let i = 1; i < n; i++) {
                const t = i / n,
                    d = 1 + 17.4 * t,
                    y = y0 + 7.2 * (1 - t) + 3 * t - Math.sin(t * Math.PI) * 1.5;
                b.legg(
                    new T.ConeGeometry(0.2, 0.5, 3, 1),
                    F[(i + k) % 5],
                    Math.sin(a) * d,
                    y - 0.24,
                    Math.cos(a) * d,
                    Math.PI,
                    a,
                    0,
                    [1, 1, 0.25]
                );
                b.boks(0.03, 0.03, 1.12, '#5a3823', Math.sin(a) * d, y, Math.cos(a) * d, 0, a);
            }
        }
        const m = new T.Mesh(b.geo(), this.mat);
        m.castShadow = true;
        this.til.add(m);
        this.ting.push(m);
    }
    settMesh(g: T.BufferGeometry, x: number, y: number, z: number, r = 0) {
        const m = new T.Mesh(g, this.mat);
        m.position.set(x, y, z);
        m.rotation.y = r;
        m.castShadow = m.receiveShadow = true;
        this.til.add(m);
        this.ting.push(m);
        return m;
    }
    /** Et veiskilt og en lykt der veiene møtes. Resten bygger folk selv. */
    private lagSted(x: number, z: number, i: number) {
        const b: Bygg = ny()
            .boks(0.2, 3, 0.2, '#74492c', 0, 1.5, 0)
            .stein(0.5, '#938da3', 0.1, 0.1, 0.1);
        const naboer = VEI.filter((v) => v.includes(i)).map((v) => STED[v[0] === i ? v[1] : v[0]]);
        naboer.forEach((n, k) => {
            const a = Math.atan2(n.x - x, n.z - z);
            b.boks(
                0.09,
                0.36,
                1.5,
                k % 2 ? '#c08a58' : '#a87443',
                Math.sin(a) * 0.7,
                2.7 - k * 0.45,
                Math.cos(a) * 0.7,
                0,
                a
            ).kjegle(
                0.25,
                0.3,
                4,
                k % 2 ? '#c08a58' : '#a87443',
                Math.sin(a) * 1.58,
                2.7 - k * 0.45,
                Math.cos(a) * 1.58,
                Math.PI / 2,
                a
            );
        });
        this.settMesh(b.geo(), x + 6, bakke(x + 6, z), z);
    }
    kolliderer(p: { x: number; z: number }, r: number) {
        skyvUt(this.vegger, p, r);
    }
    dispose() {
        for (const m of this.ting) m.geometry.dispose();
        this.mat.dispose();
    }
}
/** Skyver punktet ut av rette vegger. */
export const skyvUt = (vegger: Vegg[], p: { x: number; z: number }, r: number, y = -1e9) => {
    for (const v of vegger) {
        const dx = p.x - v.x,
            dz = p.z - v.z;
        if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue;
        // Høyt over taket går du klar.
        if (y > -1e8 && y > (v.y1 ?? bakke(v.x, v.z) + 7)) continue;
        const c = Math.cos(v.r),
            s = Math.sin(v.r),
            l = dx * c - dz * s,
            b = dx * s + dz * c,
            hl = v.hl + r,
            hb = v.hb + r;
        if (Math.abs(l) >= hl || Math.abs(b) >= hb) continue;
        const ul = hl - Math.abs(l),
            ub = hb - Math.abs(b),
            nl = ul < ub ? Math.sign(l) * hl : l,
            nb = ul < ub ? b : Math.sign(b) * hb;
        p.x = v.x + nl * c + nb * s;
        p.z = v.z - nl * s + nb * c;
    }
};
