// Enden på tråden i Rothulen: du hører henne nynne hele veien inn, og innerst henger huset til Rusk i silke. Åtte øyne
// ser på deg fra mørket bak det. Resten av historien står i huset.ts.

import * as T from 'three';
import { lyd } from '../lyd';
import type { P } from '../regler/fortelling';
import { H, HUSBOKA, SIER, traadNede } from '../regler/husfolk';
import { romVed, veienI, type Hule } from '../regler/hule';
import { nyttKryp } from '../regler/kryp';
import { trinnet } from '../regler/fortelling';
import { HUSMODELLER } from '../scene/husdeler';
import { SKOGMODELLER, skogstoff } from '../scene/skogfolk';
import type { Bruk, Spill } from '../spill';
import { villyd } from '../villyd';

const L = (a: P, b: P) => Math.hypot(a.x - b.x, a.z - b.z),
    /** Så langt unna hører du henne. */
    HOERES = 150;

export class Rothula {
    private s: Spill;
    private h: Hule | null = null;
    private rot = new T.Group();
    private mat: T.Material | null = null;
    /** Øynene lyser av seg selv. */
    private glo = new T.MeshBasicMaterial({ color: new T.Color(1, 0.3, 0.04), fog: false });
    private enden: T.Mesh | null = null;
    private oyne: T.Mesh | null = null;
    private maalet: P = { x: 0, z: 0 };
    private hus: P = { x: 0, z: 0 };
    private nynn = 2;
    private nr = 0;
    private sett = new Set<string>();
    /** Sekunder siden du tok tråden, eller -1. */
    private tatt = -1;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Det siste rommet i hula. */
    private get inni() {
        return this.h!.rom.reduce((a, b) => (b.slag === 'sal' ? b : a));
    }
    gikkInn() {
        this.gikkUt();
        const { s } = this,
            h = s.hule?.h,
            t = trinnet(s.sp, HUSBOKA, 'hus');
        if (!h || h.sted?.id !== 'rot' || t < H.porten || t > H.drar) return;
        this.h = h;
        const q = this.inni,
            inn = h.dorer.reduce((a, d) => (L(d, q) < L(a, q) ? d : a)),
            // Rett overfor døra, og litt til siden for den store kista.
            a = Math.atan2(q.x - inn.x, q.z - inn.z) - 0.75,
            ved = (r: number, v = a): P => ({
                x: q.x + Math.sin(v) * r,
                z: q.z + Math.cos(v) * r,
            });
        this.hus = ved(q.r - 4.2);
        this.maalet = ved(q.r - 8.6);
        this.mat = skogstoff();
        const legg = (g: T.BufferGeometry, p: P, r: number, y: number, s1 = 1) => {
            const o = new T.Mesh(g, this.mat!);
            o.castShadow = o.receiveShadow = true;
            o.position.set(p.x, s.gulv(p.x, p.z) + y, p.z);
            o.rotation.set(0, r, 0, 'YXZ');
            o.scale.setScalar(s1);
            this.rot.add(o);
            return o;
        };
        const huset = SKOGMODELLER.huset();
        for (const g of [huset, HUSMODELLER.silke(huset)])
            legg(g, this.hus, a + Math.PI + 0.3, 0.1, 0.82).rotation.z = -0.24;
        this.enden = legg(HUSMODELLER.enden(), this.maalet, a, 0);
        this.oyne = legg(HUSMODELLER.oyne(), ved(q.r - 1.4, a + 0.42), a + Math.PI + 0.4, 3.1, 1.1);
        this.oyne.material = this.glo;
        this.oyne.castShadow = false;
        this.enden.visible = this.oyne.visible = traadNede(s.sp);
        s.hule!.scene.rot.add(this.rot);
        this.nynn = 1.5;
        this.tatt = -1;
        this.sett.clear();
    }
    gikkUt() {
        if (!this.h) return;
        this.h = null;
        this.rot.traverse((o) => {
            if (o instanceof T.Mesh) o.geometry.dispose();
        });
        this.rot.clear();
        this.rot.removeFromParent();
        this.mat?.dispose();
        this.mat = null;
    }
    private get iSalen() {
        const { h, s } = this;
        return !!h && romVed(h, s.jeg.x, s.jeg.z).i === this.inni.i;
    }
    private get venter() {
        return !!this.h && traadNede(this.s.sp);
    }

    /* ---------- mål og pil ---------- */
    get gjoremaal(): { tekst: string; om: string; har: number; av: number } | null {
        const { h, s } = this;
        if (!h) return null;
        if (!this.venter)
            return trinnet(s.sp, HUSBOKA, 'hus') === H.traad
                ? { tekst: 'Kom deg ut til Rusk!', om: '', har: 0, av: 1 }
                : null;
        if (this.iSalen) return { tekst: 'Ta enden på tråden', om: '', har: 0, av: 1 };
        const av = this.inni.i,
            i = romVed(h, s.jeg.x, s.jeg.z).i;
        return { tekst: 'Følg nynningen innover', om: '', har: i <= av ? i - 1 : 1, av };
    }
    get punkt(): (P & { y?: number }) | null {
        const { h, s } = this;
        if (!h) return null;
        const j = s.jeg,
            // Innerst er det en snarvei rett ut.
            til = this.venter
                ? this.maalet
                : this.iSalen && h.snarvei && s.hule!.scene.ute
                  ? h.snarvei
                  : h.pynt.find((p) => p.slag === 'stige');
        return til ? veienI(h, j.x, j.z, til.x, til.z, 0.5) : null;
    }

    /* ---------- det som skjer ---------- */
    bruk(): Bruk {
        const { s } = this;
        if (!this.venter || s.nede > 0 || L(this.maalet, s.jeg) > 3) return null;
        return {
            tekst: 'Ta enden på tråden',
            gjor: () => {
                s.vendMot(this.maalet);
                s.huset.traad();
                this.enden!.visible = false;
                this.tatt = 0;
                lyd('sving', 0.9);
                s.kamera.stot(0.45);
                villyd(s, 'brol', this.hus.x, this.hus.z, 1, 90);
                this.rop(SIER.traadTatt[0], this.hus, 5, 3);
                s.effekter.sprut(
                    this.maalet.x,
                    s.gulv(this.maalet.x, this.maalet.z) + 0.8,
                    this.maalet.z,
                    24,
                    ['#c8432f', '#e8b04a', '#efeaf6'],
                    { fart: 4, opp: 6, s: 0.2 }
                );
                // Snarveien ut er åpen nå, så du slipper å gå hele veien tilbake.
                s.hule!.scene.aapneUt();
                this.barna();
            },
        };
    }
    /** Ungene hennes hører at hun roper. Er dere flere, har tjeneren sine egne i hula. */
    private barna() {
        const { s } = this,
            q = this.inni,
            andre = s.fiender.liste.find((k) => k.t !== 'dod');
        if (s.fiender.speiler) return;
        for (const v of [-0.9, 0.9, 2.6]) {
            const k = nyttKryp(
                'edderkopp',
                q.x + Math.sin(v) * q.r * 0.7,
                q.z + Math.cos(v) * q.r * 0.7,
                andre?.styrke ?? s.hule!.h.sted!.dyp * 0.14 + 1
            );
            k.sint = 20;
            s.fiender.legg(k);
        }
    }
    private rop(tekst: string, p: P, h = 2.4, sek = 2.4) {
        this.s.tall.vis(tekst, p.x, this.s.gulv(p.x, p.z) + h, p.z, 'tale', 1, sek, p);
    }
    private tenk(id: string, tekst: string) {
        if (this.sett.has(id)) return;
        this.sett.add(id);
        const j = this.s.jeg;
        this.s.tall.vis(tekst, j.x, j.y + 2.5, j.z, 'tale', 1, 3.8, j);
    }
    steg(dt: number) {
        const { h, s } = this;
        if (!h || s.hule?.h !== h) return;
        const { oyne } = this;
        if (this.tatt >= 0) {
            const foer = this.tatt;
            this.tatt += dt;
            if (foer < 3.2 && this.tatt >= 3.2) this.tenk('ut', SIER.traadTatt[1]);
            // Øynene kommer nærmere, og så er de borte.
            oyne!.visible = this.tatt < 2.6;
            oyne!.scale.setScalar(1.1 + this.tatt * 0.35);
        }
        if (!this.venter) return;
        // Hun blunker nå og da.
        oyne!.scale.y = s.naa % 4.3 < 0.16 ? 0.1 : 1.1;
        oyne!.position.y = s.gulv(this.hus.x, this.hus.z) + 3.1 + Math.sin(s.naa * 1.3) * 0.12;
        const i = romVed(h, s.jeg.x, s.jeg.z).i;
        if (i > 1) this.tenk('nynn', SIER.nynnSer);
        if (this.iSalen) this.tenk('huset', SIER.huletSer);
        if ((this.nynn -= dt) > 0) return;
        this.nynn = 7.5;
        villyd(s, 'nynn', this.hus.x, this.hus.z, 1, HOERES);
        // Ordene kommer ut av døra foran deg. Slik hører du hvor hun er.
        const p = this.punkt;
        if (p) this.rop(SIER.nynn[this.nr++ % SIER.nynn.length], p, 3, 3.4);
    }
}
