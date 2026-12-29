// Det som skjer i hulene: bålet du våkner ved, trollet som snorker, og veien ut når hula er ferdig.

import { lyd } from './lyd';
import { PORTEN, inne, romVed, type Hule } from './regler/hule';
import { antall, legg, plassTil } from './regler/ting';
import { Sovende } from './sovende';
import type { Spill } from './spill';

/** Så mange boller suppe får du med deg fra gryta foran Haugkallen. Hver gang du kommer tilbake. */
export const SUPPE = 2;

export class Hulene {
    private s: Spill;
    /** Rommet med det siste bålet du var ved, og hula det er i. */
    private baal: { fro: number; rom: number } | null = null;
    /** Sekunder siden eleven kom inn i hula. */
    inne = 0;
    private snork = 1;
    private sovende: Sovende | null = null;
    /** Til neste gang Haugkallen slår i gulvet der inne. */
    private slag = 1.6;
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
        this.vis = this.inne = 0;
        this.sovende = null;
        this.senket = false;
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
        this.inne += dt;
        // Det er nok å komme inn i rommet. Bålet blåser opp, og fra da av våkner du der.
        const her = romVed(h, j.x, j.z);
        for (const p of h.pynt) {
            if (p.slag !== 'baal' || p.rom !== her.i) continue;
            if (Math.hypot(her.x - j.x, her.z - j.z) > her.r) continue;
            if (this.baal?.fro === h.fro && this.baal.rom === p.rom) continue;
            this.baal = { fro: h.fro, rom: p.rom };
            s.tavle.si('Et bål! Faller du nå, våkner du her.', 'god');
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
        this.venter(dt);
    }
    /** Står du foran porten, og Haugkallen er der inne? Da tier musikken. */
    get forPorten() {
        const { h, s } = this;
        return (
            !!h &&
            !h.sted &&
            s.fiender.fare < 0.15 &&
            romVed(h, s.jeg.x, s.jeg.z).i === PORTEN &&
            s.fiender.liste.some((k) => k.dyr === 'kjempe' && k.t !== 'dod')
        );
    }
    private senket = false;
    /** Kameraet synker foran porten, så du ser hvor stor den er. Rører eleven blikket, får det være i fred. */
    private blikket(dt: number) {
        const { s } = this,
            K = s.kamera,
            her = this.forPorten;
        if (!her && !this.senket) return;
        this.senket = true;
        const vil = her ? 0.46 : 0.72;
        if (performance.now() / 1000 - s.styring.sistDratt > 3)
            K.vipp += (vil - K.vipp) * Math.min(1, dt * 1.1);
        if (!her && Math.abs(K.vipp - vil) < 0.02) this.senket = false;
    }
    /** Han sitter der inne og slår klubba i gulvet. Støv drysser fra taket, og runene blaffer. */
    private venter(dt: number) {
        this.blikket(dt);
        if (!this.forPorten || (this.slag -= dt) > 0) return;
        const { s } = this,
            j = s.jeg,
            p = s.hule!.scene.porten;
        if (!p) return;
        this.slag = 3.4;
        const naer = Math.max(0.25, 1 - Math.hypot(p.x - j.x, p.z - j.z) / 26);
        p.puls = 1;
        lyd('dunk', 0.75 * naer);
        lyd('stein', 0.12 * naer);
        s.kamera.stot(0.05 + 0.1 * naer);
        for (let i = 0; i < 5; i++) {
            const x = p.x + Math.sin(p.r) * (1 + i) + (Math.random() - 0.5) * 7,
                z = p.z + Math.cos(p.r) * (1 + i) + (Math.random() - 0.5) * 7;
            if (inne(this.h!, x, z) > -0.4) continue;
            s.effekter.sprut(x, s.gulv(x, z) + 4.6, z, 3, ['#cfc4d8', '#a89cb4'], {
                fart: 0.5,
                opp: 0,
                s: 0.13,
                g: 5,
                liv: 1.1,
                sprett: false,
            });
        }
    }
    /** Står du ved gryta foran porten? */
    get vedGryta() {
        const j = this.s.jeg;
        return !!this.h?.pynt.some(
            (p) => p.slag === 'gryte' && Math.hypot(p.x - j.x, p.z - j.z) < 2.8
        );
    }
    /** Fyller opp med suppe, så hvert forsøk begynner med noe å spise. */
    suppe() {
        const { s } = this,
            { sekk } = s.sp,
            n = SUPPE - antall(sekk, 'suppe');
        if (n < 1) return;
        if (!plassTil(sekk, 'suppe')) {
            lyd('nei');
            return s.tavle.si('Sekken er full.', 'varsel');
        }
        const rest = legg(sekk, 'suppe', n);
        lyd('plukk', 1, 4);
        s.jeg.kvetsj = 0.2;
        s.tavle.si(
            rest < n ? 'Du tok med suppe. Spis når det røyner på.' : 'Sekken er full.',
            'god'
        );
        s.tavle.endret();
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
        if (!k) return;
        const d = Math.hypot(k.x - j.x, k.z - j.z),
            her = romVed(h, j.x, j.z).i === romVed(h, k.x, k.z).i,
            rolig =
                !her ||
                (this.sovende ??= new Sovende(s)).steg(dt, k, [{ x: j.x, z: j.z, fart: s.braak }]);
        if (!rolig || (this.snork -= dt) > 0) return;
        this.snork = 3.3;
        lyd('snork', Math.max(0.12, 1.05 - d / 62));
        if (d < 45) s.kamera.stot(her ? 0.07 : 0.025);
        if (!her) return;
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
