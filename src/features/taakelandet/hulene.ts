// Det som skjer i hulene: bålet du våkner ved, trollet som snorker, og veien ut når hula er ferdig.

import { lyd } from './lyd';
import { inne, romVed, type Hule } from './regler/hule';
import type { Spill } from './spill';

/** Så nær må du være for at bålet blåser opp. Fra da av våkner du der. */
const VED_BAALET = 3.6;

export class Hulene {
    private s: Spill;
    /** Rommet med det siste bålet du var ved, og hula det er i. */
    private baal: { fro: number; rom: number } | null = null;
    private snork = 1;
    private hvisket = false;
    private vis = 0;
    private dor: { x: number; z: number; r: number } | null = null;
    constructor(s: Spill) {
        this.s = s;
    }
    private get h(): Hule | null {
        return this.s.hule?.h ?? null;
    }
    /** Eleven gikk inn. `rom` er det bålet eleven står ved. */
    gikkInn(rom: number) {
        const { h } = this;
        if (!h) return;
        this.baal = { fro: h.fro, rom };
        this.vis = 0;
        this.hvisket = false;
        if (this.ferdig()) this.s.hule!.scene.aapneUt();
    }
    /** Er hula ferdig for i dag? Da er veien ut åpen. */
    private ferdig() {
        const { h, s } = this;
        if (!h) return false;
        if (h.sted) return s.hule!.tatt.has('kH');
        // Innerst i Dalgrotta er det Haugkallen som må ned.
        return (
            s.hule!.dypest >= h.antall &&
            !!s.sp.gjort['kjempe:dal'] &&
            !s.fiender.liste.some((k) => k.dyr === 'kjempe' && k.t !== 'dod')
        );
    }
    /** Bålet du våkner ved når du har falt, eller null når du ikke er i ei hule. */
    get vaaknested() {
        const { h, baal } = this;
        if (!h) return null;
        const rom = baal?.fro === h.fro ? baal.rom : 1,
            p = h.pynt.find((q) => q.slag === 'baal' && q.rom === rom);
        return p ? { x: p.x, z: p.z, rom } : null;
    }
    /** Hvor mye trollet som sover, har igjen. Faller du, må du ikke begynne helt på nytt. */
    get saaret() {
        const { h, s } = this,
            k =
                h?.sted?.sover &&
                !s.fiender.speiler &&
                s.fiender.liste.find((q) => q.dyr === 'troll');
        return k && k.liv > 0 ? k.liv : 0;
    }
    set saaret(liv: number) {
        const k = liv && this.s.fiender.liste.find((q) => q.sover);
        if (k) k.liv = Math.min(k.maks, liv);
    }
    /** Rommet er tomt: gnister og et drag i lufta viser hvor du skal videre. */
    pek(rom: number) {
        const d = this.h?.dorer.find((q) => q.rom === rom);
        if (!d) return;
        this.dor = d;
        this.vis = 5;
    }
    steg(dt: number) {
        const { s, h } = this,
            j = s.jeg;
        if (!h) return;
        for (const p of h.pynt) {
            if (p.slag !== 'baal' || Math.hypot(p.x - j.x, p.z - j.z) > VED_BAALET) continue;
            if (this.baal?.fro === h.fro && this.baal.rom === p.rom) continue;
            this.baal = { fro: h.fro, rom: p.rom };
            s.tavle.si('Faller du nå, våkner du ved dette bålet.', 'god');
            lyd('brann', 0.8);
            s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 0.9, p.z, 22, ['#ffcf5a', '#ff8a3c'], {
                fart: 2,
                opp: 6,
                s: 0.14,
                g: 2,
                liv: 1.2,
                glo: true,
            });
        }
        if ((this.vis -= dt) > 0 && this.dor) this.gnister(dt, this.dor);
        if (!s.skatter.opptatt && this.ferdig() && s.hule!.scene.aapneUt()) {
            const v = h.snarvei!;
            lyd('knak', 0.8);
            setTimeout(() => lyd('dunk', 0.5), 560);
            s.tavle.si('En stige kom ned. Den går rett opp i dagen.', 'god');
            s.effekter.sprut(v.x, s.gulv(v.x, v.z) + 0.3, v.z, 16, ['#d8c8a8', '#efe6d4'], {
                fart: 3,
                opp: 2,
                s: 0.24,
                g: 3,
            });
        }
        this.snorking(dt, h);
    }
    /** Prikker av lys som driver fra deg og mot døra. */
    private gnister(dt: number, d: { x: number; z: number; r: number }) {
        const { s } = this,
            j = s.jeg;
        if (Math.random() > dt * 16) return;
        const u = Math.random(),
            x = j.x + (d.x - j.x) * u + (Math.random() - 0.5) * 0.7,
            z = j.z + (d.z - j.z) * u + (Math.random() - 0.5) * 0.7;
        if (inne(this.h!, x, z) > -0.3) return;
        s.effekter.sprut(
            x,
            s.gulv(x, z) + 0.5 + Math.random() * 0.8,
            z,
            1,
            ['#ffd98a', '#fff2c0'],
            {
                fart: 0.3,
                opp: 1.2,
                s: 0.11,
                g: -0.6,
                liv: 1.4,
                glo: true,
                sprett: false,
            }
        );
    }
    /** Trollet snorker høyere jo nærmere du kommer. Alt løst i rommet skvetter. */
    private snorking(dt: number, h: Hule) {
        const { s } = this,
            j = s.jeg;
        if (!h.sted?.sover) return;
        const k = s.fiender.liste.find(
            (q) => q.dyr === 'troll' && (s.fiender.speiler ? q.t === 'nede' : q.sover)
        );
        if (!k || (this.snork -= dt) > 0) return;
        this.snork = 3.3;
        const d = Math.hypot(k.x - j.x, k.z - j.z),
            her = romVed(h, j.x, j.z).i === romVed(h, k.x, k.z).i;
        lyd('snork', Math.max(0.12, 1.05 - d / 62));
        if (d < 45) s.kamera.stot(her ? 0.07 : 0.025);
        if (!her) return;
        if (!this.hvisket) {
            this.hvisket = true;
            s.tavle.si('Det sover! Snik deg helt inntil, så slår du hardest.', 'vanlig');
        }
        s.tall.vis('Zzz', k.x, s.gulv(k.x, k.z) + 2.4, k.z, 'ord', 1.3, 2);
        s.effekter.sprut(k.x, s.gulv(k.x, k.z) + 1.4, k.z, 5, ['#d8c8e8', '#f0e8ff'], {
            fart: 0.8,
            opp: 2.4,
            s: 0.3,
            g: -0.8,
            liv: 1.4,
            sprett: false,
        });
    }
}
