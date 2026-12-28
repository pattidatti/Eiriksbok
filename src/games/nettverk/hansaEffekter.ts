// Effektene i Hansaen: mynter, piler, vannsprut, regn og måker. Bare til pynt, reglene vet ikke om dem.
// Alt er små former med kort levetid og et tak på antallet, så det går fort også på en Chromebook.
import { SEPIA } from './hansaKart';
import { tegnSkip } from './hansaTegn';
import { type Punkt } from './lerret';

type C = CanvasRenderingContext2D;
type Slag = 'mynt' | 'korn' | 'flis' | 'draape' | 'glimt' | 'roeyk';

interface Bit {
    slag: Slag;
    x: number;
    y: number;
    vx: number;
    vy: number;
    /** Høyden over bakken. Mynter og flis spretter når den når null. */
    z: number;
    vz: number;
    alder: number;
    liv: number;
    s: number;
    spinn: number;
}
interface Ring {
    x: number;
    y: number;
    r: number;
    farge: string;
    alder: number;
    liv: number;
    flat: number;
}
interface Pil {
    fra: Punkt;
    til: Punkt;
    alder: number;
    vent: number;
}
interface Vrak {
    x: number;
    y: number;
    snu: number;
    alder: number;
    synker: boolean;
}

const MAKS = 220;
const tyngde: Record<Slag, number> = {
    mynt: 420,
    korn: 420,
    flis: 330,
    draape: 380,
    glimt: 0,
    roeyk: -14,
};
const mellom = (a: number, b: number) => a + Math.random() * (b - a);

export class Effekter {
    private biter: Bit[] = [];
    private ringer: Ring[] = [];
    private piler: Pil[] = [];
    private vrak: Vrak | null = null;
    private readonly rolig: boolean;

    constructor(rolig: boolean) {
        this.rolig = rolig;
    }

    private spre(slag: Slag, p: Punkt, antall: number, kraft: number, liv: number, s = 1) {
        if (this.rolig) return;
        for (let i = 0; i < antall && this.biter.length < MAKS; i++) {
            const a = mellom(0, Math.PI * 2);
            const f = kraft * mellom(0.35, 1);
            this.biter.push({
                slag,
                x: p.x,
                y: p.y,
                vx: Math.cos(a) * f,
                vy: Math.sin(a) * f * 0.5,
                z: 6,
                vz: mellom(0.7, 1.15) * (tyngde[slag] > 0 ? 150 : 12),
                alder: 0,
                liv: liv * mellom(0.75, 1.15),
                s: s * mellom(0.8, 1.2),
                spinn: mellom(6, 13),
            });
        }
    }

    private ring(p: Punkt, r: number, farge: string, liv = 0.6, flat = 1) {
        if (!this.rolig) this.ringer.push({ ...p, r, farge, alder: 0, liv, flat });
    }

    /** Betaling: mynter spretter ut på kaia. */
    mynter(p: Punkt, antall: number) {
        this.spre('mynt', p, antall, 62, 0.95);
    }
    korn(p: Punkt, antall: number) {
        this.spre('korn', p, antall, 60, 1);
    }
    /** En by eller et kontor kommer til: støv fra byggingen og en ring av gull. */
    nyBy(p: Punkt) {
        this.spre('roeyk', { x: p.x, y: p.y + 12 }, 12, 44, 1.1, 1.3);
        this.spre('glimt', p, 10, 80, 0.9);
        this.ring(p, 78, '#f2c14e', 0.8);
    }
    glimt(p: Punkt) {
        this.spre('glimt', { x: p.x, y: p.y - 16 }, 4, 26, 0.7);
    }
    /** Ruta er festet til byen. */
    festet(p: Punkt, farge: string) {
        this.ring(p, 52, farge, 0.45);
    }
    sprut(p: Punkt, antall = 9) {
        this.spre('draape', p, antall, 46, 0.7);
        this.ring({ x: p.x, y: p.y + 8 }, 36, '#eef8ee', 0.7, 0.45);
    }
    /** Sjørøverne skyter piler og tar lasten. */
    ran(fra: Punkt, til: Punkt) {
        this.skudd(fra, til);
        this.spre('flis', til, 5, 50, 0.8);
        this.mynter(til, 4);
    }
    /** En skur av piler fra ett skip til et annet. */
    skudd(fra: Punkt, til: Punkt) {
        if (this.rolig) return;
        for (let i = 0; i < 4; i++)
            this.piler.push({
                fra: { x: fra.x + mellom(-9, 9), y: fra.y - 16 },
                til: { x: til.x + mellom(-13, 13), y: til.y - mellom(4, 20) },
                alder: 0,
                vent: i * 0.06,
            });
    }
    /** Vaktskipet har tatt dem igjen: skipet krenger og går ned. */
    senk(p: Punkt, snu: number) {
        if (this.rolig) return;
        this.vrak = { x: p.x, y: p.y, snu, alder: 0, synker: true };
        this.spre('flis', p, 20, 105, 1.3, 1.2);
        this.sprut(p, 20);
        this.mynter(p, 14);
        this.ring(p, 120, '#f2c14e', 0.9);
    }
    /** De slipper unna med byttet og forsvinner i disen. */
    seilBort(p: Punkt, snu: number) {
        if (!this.rolig) this.vrak = { x: p.x, y: p.y, snu, alder: 0, synker: false };
    }

    /** Det som ligger på vannet, under skip og byer. */
    tegnUnder(c: C, dt: number, px: number) {
        for (const r of this.ringer) {
            r.alder += dt;
            const t = Math.min(1, r.alder / r.liv);
            const ut = 1 - (1 - t) ** 3;
            c.save();
            c.translate(r.x, r.y);
            c.scale(1, r.flat);
            c.beginPath();
            c.arc(0, 0, 18 + (r.r - 18) * ut, 0, 7);
            c.globalAlpha = 1 - t;
            c.strokeStyle = r.farge;
            c.lineWidth = 7 * (1 - t) + 1;
            c.stroke();
            c.restore();
        }
        this.ringer = this.ringer.filter((r) => r.alder < r.liv);
        const v = this.vrak;
        if (!v) return;
        v.alder += dt;
        const varer = v.synker ? 2.1 : 1.6;
        const t = v.alder / varer;
        if (t >= 1) {
            this.vrak = null;
            return;
        }
        c.save();
        c.translate(v.x + (v.synker ? 0 : v.snu * t * t * 90), v.y);
        c.globalAlpha = v.synker ? 1 : 1 - t;
        if (v.synker) {
            // Alt under vannlinja klippes bort, så skipet går ned i sjøen
            c.beginPath();
            c.rect(-60, -70, 120, 78);
            c.clip();
            c.translate(0, t * t * 54);
            c.rotate(v.snu * Math.min(1, t * 1.6) * 0.62);
        }
        c.scale(v.snu, 1);
        tegnSkip(c, '#b41e1e', 'rover', px);
        c.restore();
        if (v.synker && Math.random() < dt * 16)
            this.spre('draape', { x: v.x + mellom(-22, 22), y: v.y + 8 }, 2, 16, 0.6);
    }

    /** Det som flyr gjennom lufta, over alt annet på kartet. */
    tegnOver(c: C, dt: number) {
        c.save();
        c.lineCap = c.lineJoin = 'round';
        for (const p of this.piler) {
            p.vent -= dt;
            if (p.vent > 0) continue;
            p.alder += dt;
            const t = Math.min(1, p.alder / 0.3);
            const sted = (u: number) => ({
                x: p.fra.x + (p.til.x - p.fra.x) * u,
                y: p.fra.y + (p.til.y - p.fra.y) * u - Math.sin(u * Math.PI) * 24,
            });
            const [a, b] = [sted(Math.max(0, t - 0.22)), sted(t)];
            c.globalAlpha = p.alder > 0.3 ? Math.max(0, 1 - (p.alder - 0.3) * 2) : 1;
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(b.x, b.y);
            c.strokeStyle = '#fdf3d6';
            c.lineWidth = 4;
            c.stroke();
            c.strokeStyle = SEPIA;
            c.lineWidth = 2;
            c.stroke();
        }
        this.piler = this.piler.filter((p) => p.alder < 0.8);
        for (const b of this.biter) {
            b.alder += dt;
            b.vz -= tyngde[b.slag] * dt;
            b.z += b.vz * dt;
            if (b.z < 0 && b.slag !== 'roeyk' && b.slag !== 'glimt') {
                if (b.slag === 'draape') b.alder = b.liv;
                b.z = 0;
                b.vz = Math.abs(b.vz) * 0.42;
                b.vx *= 0.55;
                b.vy *= 0.55;
            }
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            const igjen = 1 - b.alder / b.liv;
            if (igjen <= 0) continue;
            c.globalAlpha = Math.min(1, igjen * 3.2);
            this.bit(c, b, igjen);
        }
        this.biter = this.biter.filter((b) => b.alder < b.liv);
        c.restore();
    }

    private bit(c: C, b: Bit, igjen: number) {
        const v = b.alder * b.spinn;
        const y = b.y - b.z;
        c.beginPath();
        switch (b.slag) {
            case 'mynt': {
                const w = Math.max(0.22, Math.abs(Math.cos(v)));
                c.ellipse(b.x, y, 5.6 * b.s * w, 5.6 * b.s, 0, 0, 7);
                c.fillStyle = w > 0.6 ? '#ffd766' : '#d99a24';
                c.fill();
                c.strokeStyle = '#6b431c';
                c.lineWidth = 1.5;
                c.stroke();
                break;
            }
            case 'korn':
                c.ellipse(b.x, y, 4.4 * b.s, 2.4 * b.s, v, 0, 7);
                c.fillStyle = '#efb734';
                c.fill();
                c.strokeStyle = '#6b431c';
                c.lineWidth = 1.2;
                c.stroke();
                break;
            case 'flis': {
                const [a, d] = [Math.cos(v) * 7 * b.s, Math.sin(v) * 7 * b.s];
                c.moveTo(b.x - a, y - d);
                c.lineTo(b.x + a, y + d);
                c.strokeStyle = SEPIA;
                c.lineWidth = 5;
                c.stroke();
                c.strokeStyle = '#a5713a';
                c.lineWidth = 2.6;
                c.stroke();
                break;
            }
            case 'draape':
                c.arc(b.x, y, 2.7 * b.s, 0, 7);
                c.fillStyle = '#eef8ee';
                c.fill();
                break;
            case 'glimt': {
                const r = 9 * b.s * Math.sin(igjen * Math.PI);
                const k = r * 0.24;
                for (let i = 0; i < 8; i++) {
                    const a = (i * Math.PI) / 4;
                    const l = i % 2 ? k : r;
                    c.lineTo(b.x + Math.cos(a) * l, y + Math.sin(a) * l);
                }
                c.closePath();
                c.fillStyle = '#fff1b8';
                c.fill();
                c.strokeStyle = '#c98a22';
                c.lineWidth = 1;
                c.stroke();
                break;
            }
            case 'roeyk':
                c.globalAlpha *= 0.6;
                c.arc(b.x, y, (5 + (1 - igjen) * 9) * b.s, 0, 7);
                c.fillStyle = '#efdcb0';
                c.fill();
                break;
        }
    }
}

/** Lave skyer og regn over kornlandet. `styrke` går fra 0 til 1 når uværet trekker inn. */
export function tegnRegn(c: C, x: number, y: number, ur: number, styrke: number, rolig: boolean) {
    const k = c.globalAlpha;
    c.save();
    c.translate(x, y);
    const g = c.createRadialGradient(0, 10, 10, 0, 10, 125);
    g.addColorStop(0, 'rgba(24,36,52,.5)');
    g.addColorStop(1, 'rgba(24,36,52,0)');
    c.globalAlpha = k * styrke;
    c.fillStyle = g;
    c.fillRect(-130, -120, 260, 260);
    // Regnet
    c.beginPath();
    for (let i = 0; i < 44; i++) {
        const fx = ((i * 61.8) % 150) - 60;
        const t = rolig ? (i * 0.37) % 1 : (ur * 1.9 + i * 0.377) % 1;
        const bx = fx - t * 16;
        const by = -62 + t * 122;
        c.moveTo(bx, by);
        c.lineTo(bx - 2.6, by + 17);
    }
    c.strokeStyle = 'rgba(20,44,66,.5)';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = 'rgba(226,243,250,.9)';
    c.lineWidth = 1.7;
    c.stroke();
    c.restore();
}

/** Skyene for seg, så de kan ligge over byen mens regnet faller bak. */
export function tegnTordensky(c: C, x: number, y: number, ur: number, styrke: number) {
    c.save();
    c.translate(x, y - 78);
    c.globalAlpha *= styrke;
    const lag: [number, number, number][] = [
        [-62, 6, 21],
        [-34, -6, 27],
        [2, -13, 33],
        [38, -5, 27],
        [68, 7, 20],
    ];
    for (const [tillegg, farge, dy] of [
        [3, SEPIA, 0],
        [0, '#525d70', 0],
        [-7, '#77849a', -6],
    ] as const) {
        c.beginPath();
        lag.forEach(([a, b, r], i) => {
            const o = Math.sin(ur * 0.8 + i * 1.9) * 2.2;
            c.moveTo(a + r + tillegg, b + o + dy);
            c.arc(a, b + o + dy, Math.max(2, r + tillegg), 0, 7);
        });
        c.fillStyle = farge;
        c.fill();
    }
    c.restore();
}

/** Tre små måkeflokker som sirkler over havet. */
const FLOKKER = [
    [250, 500, 70, 0.21],
    [560, 60, 60, -0.17],
    [905, 300, 48, 0.24],
];
/** Hver flokk er x, y, hvor stor sirkel de flyr i, og farten. */
export function tegnMaaker(c: C, ur: number, flokker = FLOKKER) {
    c.save();
    c.lineCap = 'round';
    for (const [fx, fy, r, fart] of flokker)
        for (let i = 0; i < 3; i++) {
            const a = ur * fart + i * 0.42;
            const x = fx + Math.cos(a) * (r + i * 9);
            const y = fy + Math.sin(a) * (r + i * 9) * 0.55;
            const v = Math.sin(ur * 6 + i * 2) * 3;
            for (const [dx, dy, f, b] of [
                [7, 17, 'rgba(10,34,40,.25)', 2],
                [0, 0, SEPIA, 3.6],
                [0, 0, '#fffaf0', 2],
            ] as const) {
                c.beginPath();
                c.moveTo(x - 8 + dx, y - v + dy);
                c.quadraticCurveTo(x - 3 + dx, y - 4 + dy, x + dx, y + dy);
                c.quadraticCurveTo(x + 3 + dx, y - 4 + dy, x + 8 + dx, y - v + dy);
                c.strokeStyle = f;
                c.lineWidth = b;
                c.stroke();
            }
        }
    c.restore();
}
