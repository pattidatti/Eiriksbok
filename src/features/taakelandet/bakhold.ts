// Bakholdene slik eleven merker dem: stokken over veien, vev i veikanten, ulv som uler, øyne mellom trærne, jord
// som er rotet opp, og hauger med bein.
// Hvor de er, og hvem som ligger der, står i regler/bakhold.ts.

import * as T from 'three';
import { bakholdene, friskNok, iBakhold, passerBakhold, type Bakhold } from './regler/bakhold';
import { bakke } from './regler/kart';
import type { Kryp } from './regler/kryp';
import { nykommer } from './regler/rolig';
import { felles } from './scene/bygg';
import type { Spill } from './spill';
import { villyd } from './villyd';

const GUL = new T.Color('#ffc23a'),
    SILKE = new T.Color('#f4f1ff'),
    /** Så langt unna ser du det. */
    SYNLIG = 170,
    /** Så høyt oppe slipper edderkoppene seg fra, i meter, og hvor fort de faller. */
    OPPE = 8.5,
    FALL = 11;

export class Bakholdene {
    private s: Spill;
    private naere = new Map<string, Bakhold>();
    private vent = 0;
    /** Ulvene som følger deg nå, og når de sist ga lyd fra seg. */
    private folger: Kryp[] = [];
    private ult = new Set<string>();
    private knekk = 0;
    /** Edderkopper på vei ned, og hvor høyt over bakken de er. */
    private faller = new Map<number, number>();
    constructor(s: Spill) {
        this.s = s;
    }
    /** Er eleven klar for et bakhold? Ikke den første dagen, ikke i lufta, og ikke midt i en historie. */
    klar = (_: unknown, b: Bakhold) => {
        const { s } = this;
        return (
            passerBakhold(s.sp, b) &&
            friskNok(s.sp) &&
            !s.villmark.leder.naa?.k.historie &&
            !s.villmark.leder.regissor.fredet &&
            s.kropp.over() < 6
        );
    };
    /** En ny edderkopp rett ved deg kommer ovenfra. */
    ny(k: Kryp) {
        const { s } = this;
        if (
            s.hule ||
            k.dyr !== 'edderkopp' ||
            k.t !== 'pust' ||
            Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z) > 16
        )
            return;
        if (!this.faller.size) villyd(s, 'knekk', k.x, k.z, 1, 40);
        this.faller.set(k.id, OPPE + (k.id % 4) * 0.7);
    }
    /** Hvor høyt over bakken den henger akkurat nå. */
    hoyde = (k: Kryp) => this.faller.get(k.id) ?? 0;
    steg(dt: number) {
        const { s } = this;
        if (s.hule) return;
        for (const [id, h] of this.faller) {
            const k = s.fiender.liste.find((q) => q.id === id),
                n = h - FALL * dt;
            if (k && k.t !== 'dod' && n > 0) {
                this.faller.set(id, n);
                continue;
            }
            this.faller.delete(id);
            if (k)
                s.effekter.sprut(k.x, s.gulv(k.x, k.z) + 0.1, k.z, 8, ['#d8c8a8', '#efe6d4'], {
                    fart: 2.6,
                    opp: 1.6,
                    s: 0.2,
                });
        }
        if ((this.vent -= dt) < 0) {
            this.vent = 0.4;
            this.finn();
        }
        if (this.folger.length && (this.knekk -= dt) < 0) {
            this.knekk = 1.4 + Math.random() * 1.6;
            const k = this.folger[Math.floor(Math.random() * this.folger.length)];
            villyd(s, 'knekk', k.x, k.z, 0.9, 45);
        }
    }
    private finn() {
        const { s, naere } = this,
            j = s.jeg;
        for (const [id, b] of naere)
            if (Math.hypot(b.x - j.x, b.z - j.z) > SYNLIG + 40) {
                naere.delete(id);
                s.hoyder.sett(`bakhold:${id}`, null);
            }
        if (!nykommer(s.sp))
            for (const b of bakholdene(Date.now())) {
                if (naere.has(b.id) || Math.hypot(b.x - j.x, b.z - j.z) > SYNLIG) continue;
                if (!passerBakhold(s.sp, b)) continue;
                naere.set(b.id, b);
                if (b.slag !== 'stokk') continue;
                const p = iBakhold(b, 0, 0),
                    y = bakke(p.x, p.z);
                s.hoyder.sett(`bakhold:${b.id}`, {
                    vegger: [{ ...p, hl: 3.4, hb: 0.45, r: b.r, y0: y - 1, y1: y + 0.95 }],
                });
            }
        // Ulver som går rolig i nærheten av et slikt sted, følger etter deg.
        const ved = [...naere.values()].filter((b) => b.slag === 'ulver');
        this.folger = ved.length
            ? s.fiender.liste.filter(
                  (k) =>
                      k.dyr === 'ulv' &&
                      k.t === 'ro' &&
                      !k.rolle &&
                      k.fart > 0.3 &&
                      Math.hypot(k.x - j.x, k.z - j.z) < 32
              )
            : [];
        const b = this.folger.length && ved.find((q) => Math.hypot(q.x - j.x, q.z - j.z) < 110);
        if (b && !this.ult.has(b.id)) {
            this.ult.add(b.id);
            villyd(s, 'ul', this.folger[0].x, this.folger[0].z, 1, 120);
        }
    }
    tegn() {
        const { s } = this,
            l = s.villmark.leder,
            t = felles.tid.value;
        for (const b of this.naere.values()) {
            const legg = (
                navn: 'stokk' | 'vevfelle' | 'trollspor' | 'knokler' | 'rotet',
                fram: number,
                ut: number,
                r = 0,
                stor = 1
            ) => {
                const p = iBakhold(b, fram, ut);
                l.rekvisitt(navn, p.x, bakke(p.x, p.z), p.z, b.r + r, stor);
            };
            if (b.slag === 'stokk') legg('stokk', 0, 0);
            else if (b.slag === 'spinn') {
                legg('vevfelle', 1.5, 4.6, -0.5);
                legg('vevfelle', -2, -4.6, 0.6, 0.9);
            } else if (b.slag === 'troll') {
                for (let i = 0; i < 6; i++)
                    legg('trollspor', 7 + i * 2.2, i % 2 ? 0.7 : -0.7, Math.PI, 1.1);
                legg('knokler', -1.5, 3.4, 1);
            } else if (b.slag === 'soer')
                for (let i = 0; i < 5; i++)
                    legg('rotet', i * 3.4 - 6.8, i % 2 ? 1.5 : -1.3, i * 1.9, 0.8 + (i % 3) * 0.2);
        }
        // Øynene i skogkanten, som glir med deg.
        for (const k of this.folger) {
            if (Math.sin(t * 1.3 + k.id * 2.1) > 0.95) continue;
            const v = Math.atan2(s.jeg.x - k.x, s.jeg.z - k.z),
                y = bakke(k.x, k.z) + 1.05;
            for (const e of [-0.13, 0.13]) {
                const x = k.x + Math.sin(v) * 0.7 + Math.cos(v) * e,
                    z = k.z + Math.cos(v) * 0.7 - Math.sin(v) * e;
                l.glo.legg(x, y, z, 0.22, GUL, 0.9, { glo: 1 });
            }
        }
        // Trådene de henger i.
        for (const [id, h] of this.faller) {
            const k = s.fiender.liste.find((q) => q.id === id);
            if (!k) continue;
            const y = s.gulv(k.x, k.z) + h + 0.8;
            l.glo.legg(k.x, y + 2.6, k.z, 0.05, SILKE, 0.9, { glo: 0.6, lang: 52 });
        }
    }
}
