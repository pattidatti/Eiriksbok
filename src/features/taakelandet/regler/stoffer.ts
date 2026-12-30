// Krukkene og det de gjør med bakken: få regler, men alt virker på alt.
// Bakken er delt i ruter på én meter. Hver rute kan ha olje, ild, is, vann og røyk.

import type { Krukke } from './ting';
import { rutetall } from './tall';

export type Rute = {
    x: number;
    z: number;
    olje: number;
    ild: number;
    is: number;
    vann: number;
    royk: number;
    kald: number;
    gress: number;
};
export type Aate = {
    id: number;
    x: number;
    z: number;
    liv: number;
    olje: boolean;
    stekt: boolean;
    frossen: boolean;
    igjen: number;
};
export type Tau = {
    id: number;
    ax: number;
    az: number;
    bx: number;
    bz: number;
    liv: number;
    brenner: number;
    stivt: boolean;
};
export type Hendelse = { slag: 'tenn' | 'damp' | 'frys' | 'smell' | 'lunte'; x: number; z: number };

const N = 65536;
const nokkel = (x: number, z: number) => (x + N / 2) * N + (z + N / 2);
export const STEG = 0.1;

export class Stoffer {
    readonly ruter = new Map<number, Rute>();
    aate: Aate[] = [];
    tau: Tau[] = [];
    hendelser: Hendelse[] = [];
    private nr = 1;
    private rest = 0;
    private runde = 0;
    /** Kan det brenne her av seg selv? Gress brenner, stein gjør ikke. */
    private brennbart: (x: number, z: number) => boolean;
    constructor(brennbart: (x: number, z: number) => boolean) {
        this.brennbart = brennbart;
    }
    rute(x: number, z: number): Rute | undefined {
        return this.ruter.get(nokkel(Math.floor(x), Math.floor(z)));
    }
    private lag(x: number, z: number): Rute {
        const i = Math.floor(x),
            j = Math.floor(z),
            k = nokkel(i, j);
        let r = this.ruter.get(k);
        if (!r)
            this.ruter.set(
                k,
                (r = { x: i, z: j, olje: 0, ild: 0, is: 0, vann: 0, royk: 0, kald: 0, gress: 0 })
            );
        return r;
    }
    private rundt(x: number, z: number, d: number, f: (r: Rute, d: number) => void) {
        for (let j = Math.floor(z - d); j <= z + d; j++)
            for (let i = Math.floor(x - d); i <= x + d; i++) {
                const a = Math.hypot(i + 0.5 - x, j + 0.5 - z);
                if (a <= d) f(this.lag(i, j), a);
            }
    }
    private si(slag: Hendelse['slag'], x: number, z: number) {
        if (this.hendelser.length < 40) this.hendelser.push({ slag, x, z });
    }
    private tenn(r: Rute, tid: number) {
        if (r.is > 0) {
            // Ild og is blir til vann og damp.
            r.is = 0;
            r.vann = Math.max(r.vann, 9);
            r.royk = Math.max(r.royk, 1.6);
            this.si('damp', r.x + 0.5, r.z + 0.5);
            return;
        }
        if (r.vann > 0 && r.olje <= 0) {
            r.vann = Math.max(0, r.vann - 5);
            r.royk = Math.max(r.royk, 0.8);
            return;
        }
        if (r.ild <= 0) this.si('tenn', r.x + 0.5, r.z + 0.5);
        r.ild = Math.max(r.ild, r.olje > 0 ? 7 : tid);
    }
    ild(x: number, z: number, d = 1.9) {
        this.rundt(x, z, d, (r) => {
            r.gress = 0;
            this.tenn(r, 3.2);
        });
    }
    olje(x: number, z: number, d = 2.7) {
        this.rundt(x, z, d, (r) => (r.olje = 45));
        for (const a of this.aate) if (Math.hypot(a.x - x, a.z - z) < d) a.olje = true;
    }
    is(x: number, z: number, d = 2.8) {
        this.rundt(x, z, d, (r) => {
            if (r.ild > 0) {
                r.ild = 0;
                r.vann = 9;
                r.royk = Math.max(r.royk, 1.6);
                this.si('damp', r.x + 0.5, r.z + 0.5);
                return;
            }
            // Is oppå olje holder dobbelt så lenge. Den er også glattere.
            r.is = r.olje > 0 ? 28 : 14;
            if (r.royk > 0) r.kald = r.royk;
        });
        // Vann fryser videre utover.
        const ko = [...this.ruter.values()].filter(
            (r) => r.vann > 0 && Math.hypot(r.x + 0.5 - x, r.z + 0.5 - z) < d + 1.5
        );
        while (ko.length) {
            const r = ko.pop()!;
            if (r.vann <= 0) continue;
            r.vann = 0;
            r.is = 14;
            for (const [a, b] of [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
            ]) {
                const n = this.ruter.get(nokkel(r.x + a, r.z + b));
                if (n && n.vann > 0) ko.push(n);
            }
        }
        for (const a of this.aate) if (Math.hypot(a.x - x, a.z - z) < d) a.frossen = true;
        for (const t of this.tau) if (naerLinje(t, x, z) < d) t.stivt = true;
        this.si('frys', x, z);
    }
    /** Dammer som har ligget i hula hele tida. */
    dam(x: number, z: number, d: number, slag: 'olje' | 'vann') {
        this.rundt(x, z, d, (r) => (r[slag] = 99999));
    }
    /** Ilden kveles, og det ryker litt etter den. */
    kvel(x: number, z: number, d: number) {
        this.rundt(x, z, d, (r) => {
            if (r.ild <= 0) return;
            r.ild = 0;
            r.royk = Math.max(r.royk, 1.2);
        });
    }
    royk(x: number, z: number, d = 3.4) {
        this.rundt(x, z, d, (r) => {
            // Olje gjør røyken til sot, som henger lenger.
            r.royk = Math.max(r.royk, r.olje > 0 ? 18 : 10);
            if (r.is > 0) r.kald = r.royk;
        });
    }
    leggAate(x: number, z: number) {
        const r = this.rute(x, z);
        this.aate.push({
            id: this.nr++,
            x,
            z,
            liv: 25,
            olje: !!r && r.olje > 0,
            stekt: false,
            frossen: !!r && r.is > 0,
            igjen: 6,
        });
    }
    leggTau(ax: number, az: number, bx: number, bz: number) {
        this.tau.push({ id: this.nr++, ax, az, bx, bz, liv: 60, brenner: 0, stivt: false });
    }
    kast(
        slag: 'ild' | 'olje' | 'is' | 'aate' | 'royk' | 'tau',
        x: number,
        z: number,
        fraX: number,
        fraZ: number
    ) {
        if (slag === 'aate') this.leggAate(x, z);
        else if (slag === 'tau') {
            // Tauet strekkes på tvers av kastet.
            const l = Math.hypot(x - fraX, z - fraZ) || 1,
                nx = (-(z - fraZ) / l) * 2.6,
                nz = ((x - fraX) / l) * 2.6;
            this.leggTau(x - nx, z - nz, x + nx, z + nz);
        } else this[slag](x, z);
    }
    steg(dt: number) {
        this.rest += dt;
        while (this.rest >= STEG) {
            this.rest -= STEG;
            this.ett(STEG);
        }
    }
    private ett(dt: number) {
        this.runde++;
        const nye: [Rute, number, number][] = [];
        for (const [k, r] of this.ruter) {
            if (r.ild > 0) {
                r.ild -= dt;
                // Røyken forsvinner i varmen, og oljen brenner opp.
                r.royk = Math.max(0, r.royk - dt * 4);
                if (r.olje > 0) r.olje = Math.max(0, r.olje - dt * 7);
                const p = rutetall(r.x, r.z, this.runde);
                for (const [a, b] of [
                    [1, 0],
                    [-1, 0],
                    [0, 1],
                    [0, -1],
                ]) {
                    const n = this.ruter.get(nokkel(r.x + a, r.z + b));
                    if (n && n.olje > 0 && n.ild <= 0 && p < 0.55) nye.push([n, 7, 0]);
                    else if (
                        r.gress < 4 &&
                        p < 0.05 &&
                        (!n || (n.ild <= 0 && n.gress === 0)) &&
                        this.brennbart(r.x + a, r.z + b)
                    )
                        nye.push([n ?? this.lag(r.x + a, r.z + b), 2.6, r.gress + 1]);
                }
            } else if (r.olje > 0) r.olje -= dt;
            if (r.is > 0) r.is -= dt;
            if (r.vann > 0) r.vann -= dt;
            if (r.royk > 0) r.royk -= dt;
            if (r.kald > 0) r.kald -= dt;
            if (r.ild <= 0 && r.olje <= 0 && r.is <= 0 && r.vann <= 0 && r.royk <= 0) {
                // Svidd gress tar ikke fyr igjen med det samme.
                if (r.gress > 0 && r.gress < 90) r.gress = 90;
                if (r.gress >= 90) r.gress += dt;
                if (r.gress <= 0 || r.gress > 110) this.ruter.delete(k);
            }
        }
        for (const [r, tid, gress] of nye) {
            if (gress) r.gress = Math.max(r.gress, gress);
            this.tenn(r, tid);
        }
        for (const a of this.aate) {
            a.liv -= a.frossen ? dt * 0.4 : dt;
            const r = this.rute(a.x, a.z);
            if (r && r.ild > 0) {
                a.stekt = true;
                a.frossen = false;
                if (a.olje) {
                    a.liv = 0;
                    this.si('smell', a.x, a.z);
                    this.ild(a.x, a.z, 2.4);
                }
            }
            if (r && r.olje > 0) a.olje = true;
        }
        this.aate = this.aate.filter((a) => a.liv > 0 && a.igjen > 0);
        for (const t of this.tau) {
            t.liv -= dt;
            const n = Math.ceil(Math.hypot(t.bx - t.ax, t.bz - t.az));
            for (let i = 0; i <= n; i++) {
                const x = t.ax + ((t.bx - t.ax) * i) / n,
                    z = t.az + ((t.bz - t.az) * i) / n,
                    r = this.rute(x, z);
                if (t.brenner > 0) {
                    // Tauet er en lunte: ilden løper langs hele og tenner olje i begge ender.
                    if (Math.abs(i / n - 0.5) * 2 < t.brenner) this.tenn(this.lag(x, z), 1.4);
                } else if (r && r.ild > 0) {
                    t.brenner = 0.01;
                    this.si('lunte', x, z);
                }
            }
            if (t.brenner > 0) {
                t.brenner += dt * 2.2;
                if (t.brenner > 1.3) t.liv = 0;
            }
        }
        this.tau = this.tau.filter((t) => t.liv > 0);
    }
}
export const naerLinje = (t: Tau, x: number, z: number) => {
    const dx = t.bx - t.ax,
        dz = t.bz - t.az,
        k = Math.max(
            0,
            Math.min(1, ((x - t.ax) * dx + (z - t.az) * dz) / (dx * dx + dz * dz || 1))
        );
    return Math.hypot(t.ax + dx * k - x, t.az + dz * k - z);
};

/** De femten parene, sagt med vanlige ord. Vises i krukkeboka. */
export const PAR: [Krukke, Krukke, string][] = [
    ['ild', 'olje', 'Stor brann som varer.'],
    ['ild', 'is', 'Isen blir vann, og dampen skjuler deg.'],
    ['ild', 'aate', 'Stekt åte lukter dobbelt så langt.'],
    ['ild', 'royk', 'Varmen løfter røyken bort.'],
    ['ild', 'tau', 'Tauet blir en lunte.'],
    ['olje', 'is', 'Isen holder dobbelt så lenge og er enda glattere.'],
    ['olje', 'aate', 'Den som spiser, blir full av olje. Da mangler du bare en gnist.'],
    ['olje', 'royk', 'Røyken blir til sot og henger mye lenger.'],
    ['olje', 'tau', 'Tenn i den ene enden, så brenner det i den andre.'],
    ['is', 'aate', 'Frossen åte holder seg mer enn dobbelt så lenge.'],
    ['is', 'royk', 'Kald tåke. Monstre inne i den går sakte.'],
    ['is', 'tau', 'Stivt tau. Den som faller, blir liggende lenger.'],
    ['aate', 'royk', 'De kommer på lukta, men finner deg ikke.'],
    ['aate', 'tau', 'Den som går etter åta, vikler seg inn.'],
    ['royk', 'tau', 'I røyken ser ingen tauet.'],
];
