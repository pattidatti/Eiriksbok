// Svermer av ildfluer som står på faste steder om natta. De lyser langt, så det er alltid et lys å gå
// etter i mørket. Går du inn i en sverm, følger den deg en stund, og da kommer natta saktere.
// Hvor de er, er likt for alle.

import * as T from 'three';
import { BYRADIUS, bakke, landsdel, vannflate, veiVed } from '../regler/kart';
import { gjor } from '../regler/spiller';
import { jevn, klem, rutetall } from '../regler/tall';
import { lyd } from '../lyd';
import type { Spill } from '../spill';
import { felles } from './bygg';
import type { Myk } from './myk';

const RUTE = 46,
    /** Så langt unna ser du dem, og så lenge følger de deg, i sekunder. */
    SER = 64,
    FOLGER = 40,
    /** Så lenge er det til neste sverm vil bli med. Natta skal fortsatt være farlig. */
    HVILER = 80,
    GRONN = new T.Color('#d9ff8a'),
    GULL = new T.Color('#ffd36a'),
    BLAA = new T.Color('#8fe6ff');
type Sverm = {
    x: number;
    z: number;
    y: number;
    /** Der den hører til, og sekundene den fortsatt følger deg. */
    hx: number;
    hz: number;
    folger: number;
    fro: number;
    farge: T.Color;
};
const steder = new Map<string, { x: number; z: number; fro: number } | null>();
/** Svermen i denne ruta. Helst ved en vei, for der trengs den mest. */
const svermI = (i: number, j: number) => {
    const n = `${i},${j}`;
    let q = steder.get(n);
    if (q !== undefined) return q;
    const x = (i + 0.15 + rutetall(i, j, 71) * 0.7) * RUTE,
        z = (j + 0.15 + rutetall(i, j, 72) * 0.7) * RUTE,
        land = landsdel(x, z),
        naerVei = veiVed(x, z).d < 34;
    q =
        land === 'hav' ||
        land === 'ild' ||
        Math.hypot(x, z) < BYRADIUS + 16 ||
        vannflate(x, z) > bakke(x, z) - 0.2 ||
        rutetall(i, j, 73) > (naerVei ? 0.95 : 0.7)
            ? null
            : { x, z, fro: rutetall(i, j, 74) * 99 };
    if (steder.size > 900) steder.clear();
    steder.set(n, q);
    return q;
};

export class Ildfluer {
    private s: Spill;
    private her = new Map<string, Sverm>();
    private vent = 0;
    private hviler = 0;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Lyser noen av dem rundt deg akkurat nå? */
    get folger() {
        for (const q of this.her.values()) if (q.folger > 0) return true;
        return false;
    }
    get liste(): readonly { x: number; z: number; fro: number }[] {
        return felles.natt.value > 0.5 ? [...this.her.values()] : [];
    }
    private finn() {
        const { x, z } = this.s.jeg,
            sett = new Set<string>();
        for (let i = Math.floor((x - SER) / RUTE); i <= Math.floor((x + SER) / RUTE); i++)
            for (let j = Math.floor((z - SER) / RUTE); j <= Math.floor((z + SER) / RUTE); j++) {
                const p = svermI(i, j),
                    n = `${i},${j}`;
                if (!p || Math.hypot(p.x - x, p.z - z) > SER + 12) continue;
                sett.add(n);
                if (this.her.has(n)) continue;
                const land = landsdel(p.x, p.z);
                this.her.set(n, {
                    ...p,
                    y: bakke(p.x, p.z),
                    hx: p.x,
                    hz: p.z,
                    folger: 0,
                    farge: land === 'taake' || land === 'fjell' ? BLAA : p.fro > 60 ? GULL : GRONN,
                });
            }
        for (const [n, q] of this.her) if (!sett.has(n) && q.folger <= 0) this.her.delete(n);
    }
    steg(dt: number) {
        const { s } = this,
            j = s.jeg;
        if (felles.natt.value < 0.4) return void this.her.clear();
        if ((this.vent -= dt) < 0) {
            this.vent = 0.7;
            this.finn();
        }
        this.hviler -= dt;
        for (const q of this.her.values()) {
            const d = Math.hypot(j.x - q.x, j.z - q.z);
            if (q.folger <= 0 && d < 3.2 && s.kropp.modus === 'gaa' && this.hviler <= 0) {
                q.folger = FOLGER;
                this.hviler = FOLGER + HVILER;
                lyd('fro', 0.35);
                s.effekter.sprut(q.x, q.y + 1.3, q.z, 16, ['#d9ff8a', '#fff6c0'], {
                    fart: 2,
                    opp: 2.4,
                    s: 0.1,
                    g: -0.4,
                    liv: 1.3,
                    glo: true,
                });
                if (gjor(s.sp, 'ildfluer') === 1)
                    s.tavle.si('Ildfluene blir med deg en stund.', 'god');
            }
            q.folger = Math.max(0, q.folger - dt);
            // De som følger deg, ligger litt etter. Når de er ferdige, flyr de hjem igjen.
            const f = q.folger > 0,
                mx = f ? j.x : q.hx,
                mz = f ? j.z : q.hz,
                k = Math.min(1, dt * (f ? 1.9 : 0.35));
            q.x += (mx - q.x) * k;
            q.z += (mz - q.z) * k;
            q.y += (bakke(q.x, q.z) - q.y) * Math.min(1, dt * 4);
        }
    }
    tegn(glo: Myk) {
        const t = felles.tid.value,
            styrke = jevn(felles.natt.value, 0.45, 0.8),
            j = this.s.jeg,
            n = this.s.hoy ? 16 : 9;
        if (styrke <= 0) return;
        for (const q of this.her.values()) {
            const d = Math.hypot(q.x - j.x, q.z - j.z),
                vis = styrke * klem((SER - d) / 14, 0, 1),
                bred = q.folger > 0 ? 1.5 : 2.6,
                // Langt unna tegnes de litt større, ellers blir de for små til å se.
                stor = 1 + klem((d - 12) / 45, 0, 1) * 1.1;
            if (vis <= 0) continue;
            // Et svakt skjær rundt hele svermen, så du ser den på lang avstand.
            glo.legg(q.x, q.y + 1.5, q.z, 4.2 * stor, q.farge, 0.24 * vis, { glo: 1 });
            for (let i = 0; i < n; i++) {
                const a = q.fro + i * 2.4 + t * (0.35 + (i % 4) * 0.13),
                    r = bred * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + t * 0.23))),
                    b = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.6 + i * 1.9 + q.fro)) ** 2,
                    x = q.x + Math.sin(a) * r,
                    z = q.z + Math.cos(a) * r,
                    y = q.y + 1.4 + Math.sin(a * 1.3 + i) * 0.9;
                glo.legg(x, y, z, 0.42 * stor, q.farge, b * 0.5 * vis, { glo: 1 });
                glo.legg(x, y, z, 0.11 * stor, q.farge, Math.min(1, b * 1.6) * vis, { glo: 1 });
            }
        }
    }
}
