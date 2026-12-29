// De første minuttene: kista på stupet, lysringene ned mot enga, og kista med skjøtet.
// Bare den eleven det gjelder, ser dette. Ingen forklaringer: ting lyser, og eleven går dit.

import * as T from 'three';
import { lyd } from './lyd';
import { UTKIKKEN, bakke } from './regler/kart';
import { gjor } from './regler/spiller';
import { legg } from './regler/ting';
import { Mange, ny, rent, stoff } from './scene/bygg';
import { modellen } from './scene/steder';
import type { Spill } from './spill';

/** Kista med vingen, på kanten med byen foran seg. */
export const VINGEKISTE = { x: 25, z: 310 };
/** Enga der eleven lander. Flatt, nær elva og leira, og langt nok fra byen til å bo. */
export const ENGA = { x: -128, z: 152 };
const SPAREFART = 0.178;
/** Lysringene følger en myk bue fra stupet og ned til enga. */
export const RINGENE = (() => {
    const p = [
            [26, 298],
            [22, 196],
            [-24, 152],
            [-108, 152],
        ],
        ved = (t: number) => {
            const u = 1 - t,
                v = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
            return [0, 1].map((k) => v.reduce((a, q, i) => a + q * p[i][k], 0));
        },
        ut: { x: number; y: number; z: number; r: number }[] = [];
    let y = UTKIKKEN.topp - 0.2,
        [x, z] = ved(0);
    for (let i = 1; i <= 90; i++) {
        const [nx, nz] = ved(i / 90);
        y -= Math.hypot(nx - x, nz - z) * SPAREFART;
        if (i % 10 === 0)
            ut.push({
                x: nx,
                y: Math.max(y, bakke(nx, nz) + 4.2),
                z: nz,
                r: Math.atan2(nx - x, nz - z),
            });
        [x, z] = [nx, nz];
    }
    return ut;
})();
/** Vingen, slik den ser ut på bilder og når du får den. */
export const vingemodell = () => {
    const b = ny();
    for (const s of [-1, 1])
        b.kjegle(0.9, 2.2, 3, '#c8503a', s * 0.75, 0.3, 0, 0, 0, s * -1.35, [0.5, 1, 0.16])
            .kjegle(0.6, 1.5, 3, '#ffcf6a', s * 0.55, 0.42, -0.05, 0, 0, s * -1.35, [0.5, 1, 0.16])
            .ror(0.03, 0.03, 1.1, 5, '#7a4e30', s * 0.28, -0.3, 0, 0, 0, s * 0.45);
    return b.ror(0.04, 0.04, 0.62, 6, '#5e3d27', 0, -0.8, 0, 0, 0, Math.PI / 2).geo(0);
};
/** En myk lyssøyle som synes på lang avstand. */
const soyle = () => {
    const g = new T.CylinderGeometry(0.55, 1.1, 30, 16, 6, true).translate(0, 15, 0),
        c = new Float32Array(g.attributes.position.count * 4),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++)
        c.set([1, 0.8, 0.36, 0.34 * Math.max(0, 1 - p.getY(i) / 30) ** 1.7], i * 4);
    g.setAttribute('color', new T.BufferAttribute(c, 4));
    return new T.Mesh(
        g,
        new T.MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            fog: false,
            toneMapped: false,
        })
    );
};

export class Apning {
    private s: Spill;
    private kister: Mange;
    private ringer: { m: T.Mesh; tatt: number }[] = [];
    private lys = soyle();
    private apnes: { x: number; z: number; t: number; hva: 'vinge' | 'skjote' } | null = null;
    private paaRad = 0;
    private g = new T.Group();
    private glitter = 0;
    constructor(s: Spill) {
        this.s = s;
        this.kister = new Mange(this.g, modellen('kiste').clone(), 4, stoff());
        this.g.add(this.lys);
        const geo = new T.TorusGeometry(3.6, 0.24, 8, 44);
        for (const r of RINGENE) {
            const m = new T.Mesh(
                geo,
                rent({ color: '#ffd95e', transparent: true, fog: false, depthWrite: false })
            );
            m.position.set(r.x, r.y, r.z);
            m.rotation.y = r.r;
            this.ringer.push({ m, tatt: 0 });
            this.g.add(m);
        }
        s.ute.add(this.g);
    }
    /** Kista eleven kan åpne nå. */
    get kista() {
        const g = this.s.sp.gjort;
        if (!g.vinge) return { ...VINGEKISTE, r: 0.25, hva: 'vinge' as const };
        if (!g.skjote && !g.teig && !this.s.sp.teig)
            return { ...ENGA, r: 1.2, hva: 'skjote' as const };
        return null;
    }
    bruk() {
        const k = this.kista,
            j = this.s.jeg;
        return k && !this.apnes && Math.hypot(k.x - j.x, k.z - j.z) < 3
            ? { tekst: 'Åpne kista', gjor: () => this.apne(k) }
            : null;
    }
    private apne(k: { x: number; z: number; hva: 'vinge' | 'skjote' }) {
        this.apnes = { ...k, t: 0 };
        this.s.jeg.vilR = Math.atan2(k.x - this.s.jeg.x, k.z - this.s.jeg.z);
        lyd('kiste');
    }
    steg(dt: number) {
        const s = this.s,
            j = s.jeg,
            k = this.kista,
            aa = this.apnes,
            v = aa ?? k;
        this.g.visible = !s.hule && (!!v || this.ringer.some((r) => r.tatt > 0 && r.tatt < 1));
        if (!this.g.visible) return;
        this.kister.tom();
        this.lys.visible = !!v;
        if (v) {
            const y = bakke(v.x, v.z),
                r = k?.r ?? 0.25,
                rist = aa ? Math.sin(aa.t * 60) * 0.06 * Math.min(1, aa.t * 3) : 0;
            this.lys.position.set(v.x, y, v.z);
            this.lys.scale.setScalar(1 + Math.sin(s.naa * 2.2) * 0.06);
            if (!aa || aa.t < 0.75)
                this.kister.legg(
                    v.x,
                    y + Math.abs(rist),
                    v.z,
                    r + rist,
                    1.25 + (aa ? aa.t * 0.25 : 0)
                );
            if (!aa && (this.glitter -= dt) < 0 && Math.hypot(v.x - j.x, v.z - j.z) < 70) {
                this.glitter = 0.16;
                s.effekter.sprut(v.x, y + 0.5, v.z, 1, ['#ffe27a', '#ffffff'], {
                    fart: 0.8,
                    opp: 1.6,
                    s: 0.12,
                    g: -0.6,
                    liv: 1.5,
                    spred: 0.8,
                    glo: true,
                });
            }
        }
        this.kister.ferdig();
        if (aa) {
            aa.t += dt;
            if (aa.t > 0.75 && aa.t - dt <= 0.75) this.sprett(aa);
            if (aa.t > 1.1) this.apnes = null;
        }
        const paa = !!s.sp.gjort.vinge && !!k;
        this.ringer.forEach((r, i) => {
            const q = RINGENE[i];
            if (r.tatt) r.tatt = Math.min(1, r.tatt + dt * 2.4);
            r.m.visible = (paa || r.tatt > 0) && r.tatt < 1;
            if (!r.m.visible) return;
            const m = r.m.material as T.MeshBasicMaterial;
            m.opacity = (0.8 + Math.sin(s.naa * 3 - i * 0.7) * 0.2) * (1 - r.tatt);
            r.m.scale.setScalar(1 + r.tatt * 1.3);
            r.m.rotation.z = s.naa * 0.4;
            if (r.tatt || Math.hypot(q.x - j.x, q.y - j.y - 1, q.z - j.z) > 4) return;
            r.tatt = 0.01;
            this.paaRad++;
            lyd('ring', 0.8, this.paaRad);
            s.effekter.sprut(q.x, q.y, q.z, 18, ['#ffe27a', '#ffffff', '#ffb35c'], {
                fart: 6,
                opp: 3,
                s: 0.16,
                g: 2,
                liv: 0.9,
                glo: true,
            });
            s.kropp.skyv(1.45);
            s.gaXpStille('klatre', 6);
        });
        // Alle ringene kommer tilbake når du står på stupet igjen.
        if (paa && Math.hypot(j.x - UTKIKKEN.x, j.z - UTKIKKEN.z) < 26 && s.kropp.modus === 'gaa')
            for (const r of this.ringer) r.tatt = this.paaRad = 0;
    }
    private sprett(k: { x: number; z: number; hva: 'vinge' | 'skjote' }) {
        const s = this.s,
            sp = s.sp,
            y = bakke(k.x, k.z) + 0.8;
        for (let i = 0; i < 3; i++)
            s.effekter.sprut(
                k.x,
                y + i * 0.5,
                k.z,
                18,
                ['#ffcf4a', '#fff2b0', '#ff9fb0', '#8fe0ff'],
                {
                    fart: 5,
                    opp: 9,
                    s: 0.17,
                    liv: 1.5,
                    g: 9,
                    glo: true,
                }
            );
        s.kamera.stot(0.2);
        lyd('seier', 0.8);
        if (k.hva === 'vinge') {
            gjor(sp, 'vinge');
            s.tavle.nyttSted('Glidevinge', 'Hopp ut fra stupet, og hopp en gang til i lufta');
        } else {
            sp.skjote = true;
            gjor(sp, 'skjote');
            legg(sp.sekk, 'tre', 16);
            legg(sp.sekk, 'stek', 2);
            s.tavle.nyttSted('Et eget sted', 'Skjøtet er ditt. Finn et sted du vil bo');
        }
        s.tavle.endret();
        s.lagre?.();
    }
    dispose() {
        this.lys.geometry.dispose();
        this.ringer[0].m.geometry.dispose();
        this.g.removeFromParent();
    }
}
