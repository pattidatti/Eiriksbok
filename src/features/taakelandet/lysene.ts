// Slutten på den første hula: du kommer ut av Dalgrotta idet sola står opp, og langt borte tennes tre lys.
// De viser hvor det er noe stort å finne. Etterpå står de på himmelen til du har vært der.

import * as T from 'three';
import { lyd } from './lyd';
import { DALGROTTA, STED, bakke } from './regler/kart';
import { LYSENE, gjor } from './regler/spiller';
import { klem, vinkel } from './regler/tall';
import { lysstoff, soylen } from './scene/funn';
import type { Spill } from './spill';

const FARGE = { rim: '#5cc4ff', glo: '#ff5326', taake: '#b06aff' } as const,
    NAVN = {
        rim: ['Det blå lyset', 'Under Isen ligger Rimkallen og sover'],
        glo: ['Det røde lyset', 'Ved Krateret smir Glokallen noe'],
        taake: ['Det fiolette lyset', 'I Vesttåka har ingen vært'],
    } as const,
    /** Så lenge ser du på hvert av dem. */
    BLIKK = 4.6,
    /** Lengst unna et lys tegnes. Ligger stedet lenger borte, står det i samme retning. */
    REKKE = 2100,
    /** Så lenge får du se soloppgangen først. */
    FOR = 5,
    FRA = new T.Vector3(),
    MOT = new T.Vector3();

export class Lysene {
    private s: Spill;
    private g = new T.Group();
    private l = LYSENE.map((q) => {
        const p = STED.find((r) => r.navn === q.sted)!,
            m = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), lysstoff(soylen()));
        m.material.color.set(FARGE[q.id]);
        m.material.blending = T.NormalBlending;
        m.renderOrder = 3;
        m.frustumCulled = false;
        m.visible = false;
        this.g.add(m);
        return { ...q, x: p.x, z: p.z, m, tent: 0 };
    });
    /** Sekunder siden visningen begynte. Under null er den ikke i gang. */
    private t = -1;
    constructor(s: Spill) {
        this.s = s;
        s.ute.add(this.g);
    }
    /** Holder den på akkurat nå? */
    get viser() {
        return this.t >= 0;
    }
    steg(dt: number) {
        const { s } = this,
            g = s.sp.gjort,
            j = s.jeg;
        // Går eleven inn igjen midt i visningen, må kameraet bli med. Da kommer den på nytt neste gang.
        if (this.viser && s.hule) {
            this.t = -1;
            s.kamera.fram = null;
        }
        if (!g['kjempe:dal'] || s.hule) return void (this.g.visible = false);
        this.g.visible = true;
        if (!g.lysvist && this.t < 0 && s.nede <= 0) {
            // Den som slo Haugkallen for lenge siden, og er et helt annet sted, får bare lysene.
            if (Math.hypot(j.x - DALGROTTA.x, j.z - DALGROTTA.z) > 60) g.lysvist = 1;
            else this.begynn();
        }
        if (this.viser) this.vis(dt);
        const c = s.kamera.c.position;
        for (const q of this.l) {
            const d = Math.hypot(q.x - j.x, q.z - j.z),
                paa = !g[`lys:${q.id}`] && (!!g.lysvist || q.tent > 0);
            q.tent = klem(q.tent + (paa ? dt : -dt) * (g.lysvist ? 1 : 0.45), 0, 1);
            q.m.visible = q.tent > 0.01 && d > 60;
            if (!q.m.visible) continue;
            const k = Math.min(1, REKKE / d),
                x = j.x + (q.x - j.x) * k,
                z = j.z + (q.z - j.z) * k,
                // Den tennes nedenfra og vokser rett opp.
                stor = Math.max(0.5, Math.min(d, REKKE) / 620),
                hoy = 620 * stor * (1 - (1 - q.tent) ** 3);
            q.m.position.set(x, Math.min(bakke(x, z), j.y) - 30, z);
            q.m.rotation.y = Math.atan2(c.x - x, c.z - z);
            q.m.scale.set((this.viser ? 190 : 110) * (0.3 + 0.7 * q.tent) * stor, hoy, 1);
            q.m.material.opacity =
                (0.62 + Math.sin(s.naa * 1.3 + q.x) * 0.08) *
                (this.viser ? 1.6 : 1) *
                klem((d - 60) / 160, 0, 1);
        }
    }
    private begynn() {
        const { s } = this;
        this.t = 0;
        this.retning = s.kamera.vend;
        // Natta er over når du kommer ut.
        s.himmel.klokke = 5.2;
        s.usaarbar = Math.max(s.usaarbar, FOR + BLIKK * 3 + 4);
        lyd('fro', 0.6);
        s.tavle.nyttSted('Sola står opp', 'Du kom ut igjen. Det gjorde ikke Haugkallen');
    }
    private retning = 0;
    /** Kameraet løfter seg over haugen, og ser på det ene lyset etter det andre. */
    private vis(dt: number) {
        const { s } = this,
            j = s.jeg,
            K = s.kamera,
            for_ = this.t - FOR;
        // Den som løper videre med en gang, får se alle tre likevel, bare fortere.
        this.t += dt * (s.farten > 3 ? 2 : 1);
        const t = this.t - FOR,
            nr = Math.max(0, Math.floor(t / BLIKK)),
            ro = matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Himmelen er mørk nok til at lysene skinner, og først til slutt blir det dag.
        s.himmel.klokke = Math.min(5.85, s.himmel.klokke + dt * 0.035);
        if (nr >= this.l.length) return this.ferdig();
        const q = this.l[nr];
        if (t >= 0 && for_ < nr * BLIKK) {
            q.tent = Math.max(q.tent, 0.02);
            lyd('lur', 0.7);
            K.stot(0.12);
            s.tavle.nyttSted(NAVN[q.id][0], NAVN[q.id][1]);
        }
        const a = Math.atan2(q.x - j.x, q.z - j.z);
        this.retning += vinkel(this.retning, a) * Math.min(1, dt * 1.7);
        const v = ro ? a : this.retning,
            y = Math.max(bakke(DALGROTTA.x, DALGROTTA.z), j.y) + 78;
        FRA.set(DALGROTTA.x - Math.sin(v) * 34, y, DALGROTTA.z - Math.cos(v) * 34);
        MOT.set(FRA.x + Math.sin(v) * 400, y + 34, FRA.z + Math.cos(v) * 400);
        if (this.t > 1.6) K.fram = { fra: FRA, mot: MOT };
        K.vend = v;
        j.vilR = v;
    }
    private ferdig() {
        const { s } = this;
        this.t = -1;
        s.kamera.fram = null;
        s.himmel.klokke = Math.max(s.himmel.klokke, 5.9);
        gjor(s.sp, 'lysvist');
        for (const q of this.l) q.tent = Math.max(q.tent, 0.02);
        s.gaXp('klatre', 60);
        s.tavle.si('Følg det lyset du vil. Kusken i byen kjører deg et stykke.', 'nyhet');
        s.tavle.endret();
        s.lagre?.();
    }
    dispose() {
        for (const q of this.l) {
            q.m.geometry.dispose();
            q.m.material.dispose();
        }
        this.s.ute.remove(this.g);
    }
}
