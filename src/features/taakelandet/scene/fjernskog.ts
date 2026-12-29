// Skogen flere kilometer unna. Der er hvert tre mindre enn en håndfull piksler, så et helt holt er
// ett bilde. Da ser du fra stupet at skogene er høye og mørke, og ikke bare grønn maling på bakken.

import { hoyde, landIPunkt } from '../regler/kart';
import { RUTE, kjempeI, tetthet } from '../regler/natur';
import { rutetall, stoy } from '../regler/tall';

const w = new Float32Array(6),
    nokkel = (i: number, j: number) => (i + 2048) * 4096 + j + 2048,
    TOM = new Float32Array(0);
/** Hvilket bilde et holt bruker: eik, gran, bjørk, tåketrær, smalt granholt, kystfuru eller døde trær. */
const slaget = (x: number, z: number, bratt: number) => {
    landIPunkt(x, z, w);
    if (w[5] > 0.4) return 3;
    if (w[4] > 0.4) return 6;
    if (bratt > 0.3 || w[3] > 0.4) return 4;
    if (w[2] > 0.5) return 5;
    if (w[1] > 0.4) return 1;
    const felt = stoy(x / 170 + 70, z / 170 - 30);
    return felt > 0.2 ? 2 : felt < -0.24 ? 1 : 0;
};
export class Fjernskog {
    /** Rutene i ringen, de nærmeste først. */
    private ring: [number, number][] = [];
    /** Holtene i hver rute, og når de først ble vist. 0 er alltid vært der, og -1 er ikke vist ennå. */
    private minne = new Map<number, { a: Float32Array; kom: number }>();
    private neste = 0;
    private i0 = 1e9;
    private j0 = 1e9;
    private vent = 0;
    private readonly nr: number;
    private readonly hoyder: number[];
    private readonly kjempe: (x: number, z: number) => [bilde: number, hoyde: number];

    /** Fra `fra` til `til` ruter unna. `nr` er det første holtbildet, og `hoyder` hvor høye bildene er. */
    constructor(
        fra: number,
        til: number,
        nr: number,
        hoyder: number[],
        kjempe: (x: number, z: number) => [bilde: number, hoyde: number]
    ) {
        this.kjempe = kjempe;
        this.nr = nr;
        this.hoyder = hoyder;
        for (let j = -til; j <= til; j++)
            for (let i = -til; i <= til; i++) {
                const d = i * i + j * j;
                if (d > (fra + 0.5) ** 2 && d < til * til) this.ring.push([i, j]);
            }
        this.ring.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);
    }
    private lag(i: number, j: number) {
        const ut: number[] = [],
            stor = kjempeI(i, j);
        // Landemerkene rager over skogen, og synes like langt som den.
        if (stor && stor[2] > 1.1) {
            const [n, h] = this.kjempe(stor[0], stor[1]);
            ut.push(stor[0], hoyde(stor[0], stor[1]) - 0.1, stor[1], h * stor[2], n);
        }
        for (let k = 0; k < 4; k++) {
            const x = (i + ((k % 2) + 0.15 + 0.7 * rutetall(i, j, 71 + k)) / 2) * RUTE,
                z = (j + (Math.floor(k / 2) + 0.15 + 0.7 * rutetall(i, j, 75 + k)) / 2) * RUTE,
                // Høyden trengs bare i fjellet, og er dyr å regne ut.
                t0 = tetthet(x, z, 0);
            if (t0 < 0.26) continue;
            const h = hoyde(x, z),
                t = tetthet(x, z, h);
            if (h < 1.5 || t < 0.26) continue;
            const bratt = Math.hypot(hoyde(x + 9, z) - h, hoyde(x, z + 9) - h) / 9;
            if (bratt > 0.8) continue;
            const n = slaget(x, z, bratt);
            ut.push(
                x,
                h - 1.5,
                z,
                this.hoyder[n] * (0.72 + 0.22 * t + 0.2 * rutetall(i, j, 79 + k)),
                this.nr + n
            );
        }
        return ut.length ? new Float32Array(ut) : TOM;
    }
    /** Er alle holtene på plass? */
    get ferdig() {
        return this.neste >= this.ring.length;
    }
    /** Regner litt hver gang. Svarer med alle holtene når noe er nytt, ellers ingenting. De nye kom nå, klokka `tid`. */
    oppdater(
        i0: number,
        j0: number,
        ms: number,
        tid: number
    ): [number, number, Float32Array, number][] | null {
        if (i0 !== this.i0 || j0 !== this.j0) {
            this.i0 = i0;
            this.j0 = j0;
            this.neste = 0;
            if (this.minne.size > 40000) {
                const ut = this.ring[this.ring.length - 1],
                    langt = Math.hypot(ut[0], ut[1]) + 4;
                for (const n of this.minne.keys())
                    if (
                        Math.hypot(Math.floor(n / 4096) - 2048 - i0, (n % 4096) - 2048 - j0) > langt
                    )
                        this.minne.delete(n);
            }
        }
        if (this.neste >= this.ring.length) return null;
        const t = performance.now(),
            { ring, minne } = this;
        for (; this.neste < ring.length; this.neste++) {
            const [i, j] = ring[this.neste],
                k = nokkel(i0 + i, j0 + j);
            if (minne.has(k)) continue;
            minne.set(k, { a: this.lag(i0 + i, j0 + j), kom: -1 });
            if ((this.neste & 7) === 0 && performance.now() - t > ms) break;
        }
        // Mens den første ringen fylles, vises det som er klart noen ganger i sekundet.
        if (this.neste < ring.length && ++this.vent % 12) return null;
        const ut: [number, number, Float32Array, number][] = [];
        for (const [i, j] of ring) {
            const q = minne.get(nokkel(i0 + i, j0 + j));
            if (!q) continue;
            if (q.kom < 0) q.kom = tid;
            if (q.a.length) ut.push([i, j, q.a, q.kom]);
        }
        return ut;
    }
}
