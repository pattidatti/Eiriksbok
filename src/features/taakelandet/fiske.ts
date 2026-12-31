// Fiske: kast ut, vent til duppen går under, og dra i rett øyeblikk.

import * as T from 'three';
import { lyd } from './lyd';
import { kan } from './regler/evner';
import { bakke, vannflate } from './regler/kart';
import { gjor, niva } from './regler/spiller';
import { vinkel } from './regler/tall';
import type { Tingen } from './regler/ting';
import { Mange, ny, stoff } from './scene/bygg';
import type { Spill } from './spill';

const duppen = () =>
    ny()
        .kule(0.13, '#e0523f', 0, 0.05, 0, 0, 0, 0, 1, 1)
        .kule(0.128, '#fff6e8', 0, 0.01, 0, 0, 0, 0, [1, 0.9, 1], 1)
        .ror(0.02, 0.02, 0.26, 5, '#5e3d27', 0, 0.2, 0)
        .geo(0);

/** Så langt til siden for det du ser på, kan vannet ligge. */
const FORAN = [0, 0.5, -0.5, 1, -1],
    RUNDT = [...FORAN, 1.6, -1.6, 2.3, -2.3, Math.PI];

export class Fiske {
    private s: Spill;
    private dupp: Mange;
    private snor: T.Line;
    private p = { x: 0, y: 0, z: 0 };
    private fra = { x: 0, z: 0 };
    private t = 0;
    private bitt = 0;
    private nykk = 0;
    /** 0 er ute av bruk, 1 kaster, 2 venter, 3 biter, 4 drar inn. */
    fase = 0;
    constructor(s: Spill) {
        this.s = s;
        this.dupp = new Mange(s.ute, duppen(), 1, stoff());
        this.snor = new T.Line(
            new T.BufferGeometry().setFromPoints([
                new T.Vector3(),
                new T.Vector3(),
                new T.Vector3(),
            ]),
            new T.LineBasicMaterial({ color: '#fff6e8', transparent: true, opacity: 0.75 })
        );
        this.snor.frustumCulled = false;
        this.snor.visible = false;
        s.ute.add(this.snor);
    }
    /** Finner vann foran eleven. På øya lærer du å fiske, og da holder det å stå på brygga. */
    private vannet() {
        const j = this.s.jeg,
            vinkler = this.s.oya.egen ? RUNDT : FORAN;
        for (const d of [4.6, 3.6, 2.8])
            for (const v of vinkler) {
                const x = j.x + Math.sin(j.r + v) * d,
                    z = j.z + Math.cos(j.r + v) * d,
                    y = vannflate(x, z);
                if (y - bakke(x, z) > 0.45 && Math.abs(y - j.y) < 3.5) return { x, y, z };
            }
        return null;
    }
    bruk() {
        const { s } = this;
        if (this.fase)
            return { tekst: this.fase === 3 ? 'Dra!' : 'Slutt å fiske', gjor: () => this.dra() };
        // Stanga får du låne av Nils på øya.
        if (!s.sp.gjort.stang) return null;
        if (s.hule || s.kropp.modus !== 'gaa' || s.fiender.fare > 0.3) return null;
        return this.vannet() ? { tekst: 'Fisk', gjor: () => this.kast() } : null;
    }
    private kast() {
        const v = this.vannet(),
            j = this.s.jeg;
        if (!v) return;
        this.p = v;
        this.fra = { x: j.x, z: j.z };
        j.vilR = Math.atan2(v.x - j.x, v.z - j.z);
        j.fisker = 0;
        this.fase = 1;
        this.t = 0;
        lyd('sving', 0.6);
    }
    /** Knappen trykkes. Midt i et bitt får du fisken. */
    dra() {
        if (this.fase === 3) return this.fikk();
        if (this.fase === 2 && this.bitt < 0.5)
            this.s.tavle.si('For tidlig. Vent til duppen går under.');
        this.stopp();
    }
    stopp() {
        this.fase = 0;
        this.s.jeg.fisker = -1;
        this.snor.visible = false;
        this.dupp.tom();
        this.dupp.ferdig();
    }
    private fikk() {
        const { s, p } = this,
            sp = s.sp,
            r = s.rgn();
        let t: Tingen = 'fisk',
            n = kan(sp, 'storfisk') && s.rgn() < 0.3 ? 2 : 1;
        if (kan(sp, 'skattefiske') && r < 0.12) {
            t = r < 0.02 ? 'gullskaal' : r < 0.07 ? 'iskrystall' : 'kobbermalm';
            n = t === 'gullskaal' ? 1 : 2;
        }
        if (kan(sp, 'gullfisk') && r > 0.9) {
            sp.penger += 30;
            gjor(sp, 'gullfisk');
            lyd('skatt');
            s.tavle.si('En gullfisk! 30 kobber', 'god');
            s.effekter.sprut(p.x, p.y + 0.8, p.z, 26, ['#ffd45e', '#fff2a8', '#ffffff'], {
                fart: 3,
                opp: 7,
                s: 0.16,
                glo: true,
            });
        }
        this.plask(1);
        lyd('plukk');
        s.slippTing(t, n, p.x, p.y + 0.3, p.z);
        s.gaXp('fiske', 16 + n * 4);
        gjor(sp, 'fisket', n);
        // Havet er alt vann på høyde null. Tjern og elver ligger høyere.
        if (p.y < 0.2) gjor(sp, 'fisket:kyst', n);
        s.kamera.stot(0.06);
        s.jeg.fisker = 0.95;
        this.fase = 4;
        this.t = 0;
    }
    private plask(v: number) {
        const { p } = this;
        this.s.effekter.sprut(p.x, p.y + 0.1, p.z, 5 + v * 12, ['#e8fbff', '#9fdcf0', '#ffffff'], {
            fart: 1.2 + v * 2,
            opp: 2 + v * 3,
            s: 0.12,
            liv: 0.6,
        });
        lyd('skvulp', 0.25 + v * 0.5);
    }
    steg(dt: number) {
        if (!this.fase) return;
        const { s, p } = this,
            j = s.jeg;
        this.t += dt;
        // Kameraet går litt til siden, så du ser duppen.
        if (this.fase < 3 && this.t < 1.4)
            s.kamera.vend += vinkel(s.kamera.vend, j.vilR + 0.62) * Math.min(1, dt * 2.6);
        if (
            Math.hypot(j.x - this.fra.x, j.z - this.fra.z) > 0.5 ||
            s.kropp.modus !== 'gaa' ||
            s.styring.gaa.x ||
            s.styring.gaa.y ||
            s.nede > 0 ||
            s.hule
        )
            return this.stopp();
        let ned = Math.sin(s.naa * 2.6) * 0.03,
            x = p.x,
            y = p.y,
            z = p.z;
        if (this.fase === 1) {
            const k = Math.min(1, this.t / 0.75);
            j.fisker = k * 0.2;
            const u = Math.max(0, (k - 0.45) / 0.55);
            x = j.x + (p.x - j.x) * u;
            z = j.z + (p.z - j.z) * u;
            y = p.y + Math.sin(u * Math.PI) * 2 + (1 - u) * 1.6;
            if (k >= 1) {
                this.fase = 2;
                // Høyt nivå får bitt fortere.
                this.bitt = 1.6 + s.rgn() * 4 * (1 - niva(s.sp, 'fiske') / 140);
                this.nykk = 0.9;
                this.plask(0.3);
            }
        } else if (this.fase === 2) {
            j.fisker = 0.5;
            this.bitt -= dt;
            // Små nykk først, så den som følger med, vet hva som kommer.
            if ((this.nykk -= dt) < 0 && this.bitt > 0.5) {
                this.nykk = 0.7 + s.rgn() * 1.1;
                this.plask(0);
            }
            if (this.nykk > 0.55) ned -= 0.1;
            if (this.bitt <= 0) {
                this.fase = 3;
                this.t = 0;
                this.plask(0.8);
                s.tall.vis('!', p.x, p.y + 0.9, p.z, 'utrop', 1.5, 1);
            }
        } else if (this.fase === 3) {
            ned = -0.32 + Math.sin(s.naa * 34) * 0.05;
            if (this.t > 1.15) {
                s.tavle.si('Den slapp unna.');
                this.stopp();
                return;
            }
        } else {
            j.fisker = Math.min(1, 0.92 + this.t * 0.15);
            if (this.t > 0.45) return this.stopp();
        }
        this.dupp.tom();
        if (this.fase < 4) this.dupp.legg(x, y + ned, z, 0, 1);
        this.dupp.ferdig();
        this.snor.visible = this.fase < 4;
        const a = this.snor.geometry.attributes.position as T.BufferAttribute,
            tx = j.x + Math.sin(j.r) * 1.75,
            tz = j.z + Math.cos(j.r) * 1.75,
            ty = j.y + 2.35 - (this.fase === 3 ? 0.3 : 0);
        a.setXYZ(0, tx, ty, tz);
        a.setXYZ(1, (tx + x) / 2, (ty + y) / 2 - (this.fase === 3 ? 0 : 0.35), (tz + z) / 2);
        a.setXYZ(2, x, y + ned + 0.2, z);
        a.needsUpdate = true;
    }
}
