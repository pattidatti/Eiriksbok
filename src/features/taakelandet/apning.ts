// De første minuttene: kista på stupet, lysringene ned mot enga, og kista med skjøtet.
// Bare den eleven det gjelder, ser dette. Ingen forklaringer: ting lyser, og eleven går dit.
// Det som skjer på enga når du lander, og resten av den første dagen, ligger i dagen.ts.

import * as T from 'three';
import { lyd } from './lyd';
import { UTKIKKEN, bakke } from './regler/kart';
import { gjor } from './regler/spiller';
import { legg } from './regler/ting';
import { jevn, klem, vinkel } from './regler/tall';
import { Mange, rent, stoff } from './scene/bygg';
import { lysstoff, soylen } from './scene/funn';
import { kistekasse, kistelokk } from './scene/funnmodeller';
import type { Spill } from './spill';

/** Kista med vingen, på kanten med byen foran seg. */
export const VINGEKISTE = { x: 22.4, z: 306.9 };
/** Enga der eleven lander. Flatt, nær elva og leira, og langt nok fra byen til å bo. */
export const ENGA = { x: -128, z: 152 };
const SPAREFART = 0.178,
    /** Så nær må du være for å åpne kista. Rommelig, for de første skrittene er aldri nøyaktige. */
    REKKE = 4.6;
/** Står du oppe på Utkikken, eller på en hylle i stupet under den? */
export const paaUtkikken = (j: { x: number; y: number; z: number }) =>
    j.y > UTKIKKEN.topp - 34 && Math.hypot(j.x - UTKIKKEN.x, j.z - UTKIKKEN.z) < 75;
/** Så lenge viser du fram vingen, i sekunder. */
const VISETID = 2.2;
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
export class Apning {
    private s: Spill;
    private kister: Mange;
    private ringer: { m: T.Mesh; tatt: number }[] = [];
    private lokk: Mange;
    private lys = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), lysstoff(soylen()));
    private gull = new T.Color('#ffd257');
    private tre = new T.Color('#a8683a');
    private apnes: { x: number; z: number; r: number; t: number; hva: 'vinge' | 'skjote' } | null =
        null;
    private paaRad = 0;
    private g = new T.Group();
    private glitter = 0;
    constructor(s: Spill) {
        this.s = s;
        this.kister = new Mange(this.g, kistekasse(), 2, stoff());
        this.lokk = new Mange(this.g, kistelokk(), 2, stoff());
        this.lys.material.color.copy(this.gull);
        this.lys.renderOrder = 3;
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
    /**
     * Den første turen skal ende på enga, også når du styrer litt feil. Svarer med hvilken vei vinden
     * trekker, og hvor fort du skal synke for å komme fram. Etterpå flyr du som du vil.
     */
    medvind(fart: number) {
        const { sp, jeg: j } = this.s,
            g = sp.gjort,
            igjen = Math.hypot(ENGA.x - j.x, ENGA.z - j.z);
        if (!g.vinge || g.tyver || g.skjote || g.teig || igjen < 12) return null;
        // Den neste ringen, eller enga når det ikke er flere foran deg.
        let naer = 55,
            til = { x: ENGA.x, y: bakke(ENGA.x, ENGA.z), z: ENGA.z };
        for (const q of RINGENE) {
            const d = Math.hypot(q.x - j.x, q.z - j.z);
            if (d > naer || d < 5 || Math.hypot(ENGA.x - q.x, ENGA.z - q.z) > igjen - 5) continue;
            naer = d;
            til = q;
        }
        const dx = til.x - j.x,
            dz = til.z - j.z,
            r = Math.atan2(dx, dz);
        // Vil du heller bort derfra, slipper vinden taket.
        if (Math.abs(vinkel(j.r, r)) > 1.7) return null;
        const foran = bakke(j.x + Math.sin(j.r) * 14, j.z + Math.cos(j.r) * 14),
            // Det siste stykket går det rett ned, så du ikke seiler forbi.
            naerme = igjen < 34,
            vy = klem(
                (til.y - 1 - j.y) / (Math.max(3, Math.hypot(dx, dz) - (naerme ? 10 : 0)) / fart),
                -4.6,
                2.2
            );
        // Over skogen skal du aldri bli lavere enn trærne.
        return { r, vy: !naerme && j.y - foran < 9 ? Math.max(vy, 2.4) : vy };
    }
    /** Kista eleven kan åpne nå. */
    get kista() {
        const g = this.s.sp.gjort;
        // Vingen får du hos Falk, langt ute i spillet.
        if (!g.vinge) return null;
        if (!g.skjote && !g.teig && !this.s.sp.teig)
            return { ...ENGA, r: 1.2, hva: 'skjote' as const };
        return null;
    }
    bruk() {
        const k = this.kista,
            j = this.s.jeg;
        if (!k || this.apnes || Math.hypot(k.x - j.x, k.z - j.z) > REKKE) return null;
        // Tyvene på enga slipper den ikke før de er jaget.
        if (k.hva === 'skjote' && this.s.dagen.tyveneHolder) return null;
        return { tekst: 'Åpne kista', gjor: () => this.apne(k) };
    }
    private apne(k: { x: number; z: number; r: number; hva: 'vinge' | 'skjote' }) {
        this.apnes = { ...k, t: 0 };
        this.s.jeg.vilR = Math.atan2(k.x - this.s.jeg.x, k.z - this.s.jeg.z);
        lyd('kiste');
    }
    /** Vingen slår seg ut på ryggen din med en gang du får den, så du ser hva du har fått. */
    private viser = 0;
    private visVingen(dt: number) {
        if (this.viser <= 0) return;
        const { jeg: j, kropp } = this.s,
            t = VISETID - this.viser;
        this.viser -= dt;
        if (kropp.modus !== 'gaa') return void (this.viser = 0);
        j.svever = Math.max(j.svever, jevn(t, 0.1, 0.4) * jevn(this.viser, 0, 0.45));
        // To tak, som en fugl som kjenner etter om vingene holder.
        for (const tak of [0.75, 1.35])
            if (t < tak && t + dt >= tak) {
                lyd('puff', 0.9);
                j.kvetsj = -0.16;
                this.s.stov(j.x, j.y, j.z, 6);
            }
    }
    /** Er du nede på bakken et annet sted, har du fløyet. Da skal målet aldri stå og vente på det. */
    private landet() {
        const { sp, jeg: j, kropp, hule } = this.s;
        if (!sp.gjort.vinge || sp.gjort.landet || hule || paaUtkikken(j)) return;
        if (kropp.modus !== 'gaa' && kropp.modus !== 'svom') return;
        gjor(sp, 'landet');
        this.s.tavle.endret();
    }
    steg(dt: number) {
        this.visVingen(dt);
        this.landet();
        const s = this.s,
            j = s.jeg,
            k = this.kista,
            aa = this.apnes,
            // Hjelper du en ny en mot tyvene, ser du kista de drar i.
            v =
                aa ??
                k ??
                (s.dagen.tyveneHolder ? { ...ENGA, r: 1.2, hva: 'skjote' as const } : null);
        this.g.visible = !s.hule && (!!v || this.ringer.some((r) => r.tatt > 0 && r.tatt < 1));
        if (!this.g.visible) return;
        this.kister.tom();
        this.lokk.tom();
        this.lys.visible = !!(aa ?? k);
        if (v) {
            const y = bakke(v.x, v.z),
                c = s.kamera.c.position,
                d = Math.hypot(v.x - j.x, v.z - j.z),
                st = 1.15,
                // Først rister den, så slår lokket opp.
                rist = aa && aa.t < 0.75 ? Math.sin(aa.t * 60) * 0.06 * Math.min(1, aa.t * 3) : 0,
                opp = aa ? klem((aa.t - 0.68) * 5, 0, 1) : 0,
                r = v.r + rist;
            this.lys.position.set(v.x, y + 0.2, v.z);
            this.lys.rotation.y = Math.atan2(c.x - v.x, c.z - v.z);
            // Fra stupet skal du se den over hele skogen. Nær deg er den bare et skjær over kista.
            this.lys.scale.set(2.6 + d * 0.036, 12 + Math.max(0, d - 20) * 0.42, 1);
            this.lys.material.opacity = aa
                ? klem(2.4 - aa.t, 0, 1)
                : // Rett ved kista tar den ikke sikten.
                  (0.9 + Math.sin(s.naa * 2) * 0.1) * klem((d - 1) / 14, 0.25, 1);
            this.kister.legg(v.x, y + Math.abs(rist), v.z, r, st, 0, 0, this.tre);
            this.lokk.legg(
                v.x - Math.sin(r) * 0.41 * st,
                y + 0.66 * st + Math.abs(rist),
                v.z - Math.cos(r) * 0.41 * st,
                r,
                st,
                -1.95 * (1 - (1 - opp) ** 3),
                0,
                this.tre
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
        this.lokk.ferdig();
        if (aa) {
            aa.t += dt;
            if (aa.t > 0.75 && aa.t - dt <= 0.75) this.sprett(aa);
            if (aa.t > 2.4) this.apnes = null;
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
            this.viser = VISETID;
            s.kamera.drag(9);
            s.tavle.nyttSted('Glidevingen er din', 'Løp utfor stupet. Den bærer deg', 'vinge');
        } else {
            sp.skjote = true;
            gjor(sp, 'skjote');
            legg(sp.sekk, 'tre', 16);
            legg(sp.sekk, 'skinn', 1);
            legg(sp.sekk, 'ild', 3);
            legg(sp.sekk, 'stek', 2);
            s.tavle.nyttSted('Et stykke land', 'Du velger selv hvor. Der bor du');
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
