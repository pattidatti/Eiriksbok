// Kartet ditt. Bare det du har sett selv, har farger, og de males rute for rute mens du går.

import { KANT, hoyde } from './regler/kart';
import { tetthet } from './regler/natur';
import { jevn, klem, stoy } from './regler/tall';
import { bakkefarge } from './scene/land';
import { Grunnlag } from './kart/grunnlag';

/** Meter per rute, og piksler per rute i bildet. */
export const KARTRUTE = 100;
const PX = 10;
export const KNX = Math.ceil((KANT.x1 - KANT.x0) / KARTRUTE),
    KNZ = Math.ceil((KANT.z1 - KANT.z0) / KARTRUTE);
export class Kartet {
    /** Vannfargene over det du har sett, klare til å legges på arket. */
    readonly bilde = document.createElement('canvas');
    /** Fargene i hver rute, så kanten kan endres når naboen blir sett. */
    private felt = new Map<number, ImageData>();
    /** Kysten og landskapet. Det er likt for alle. */
    readonly grunn = new Grunnlag();
    /** Øker hver gang noe nytt er malt. */
    versjon = 0;
    private sett = new Uint8Array(Math.ceil((KNX * KNZ) / 8));
    /** Rutene som er tegnet. Naboene tegnes også, så kanten av tåka blir myk. */
    private malt = new Uint8Array(KNX * KNZ);
    private ko: number[] = [];
    private c: CanvasRenderingContext2D;
    constructor(tekst: string) {
        this.bilde.width = KNX * PX;
        this.bilde.height = KNZ * PX;
        this.c = this.bilde.getContext('2d')!;
        try {
            const b = atob(tekst);
            for (let i = 0; i < b.length && i < this.sett.length; i++)
                this.sett[i] = b.charCodeAt(i);
        } catch {
            // Et ødelagt kart blir et tomt kart.
        }
        for (let n = 0; n < KNX * KNZ; n++) if (this.er(n)) this.synlig(n);
    }
    private er(n: number) {
        return (this.sett[n >> 3] >> (n & 7)) & 1;
    }
    private synlig(n: number) {
        for (let j = -1; j <= 1; j++)
            for (let i = -1; i <= 1; i++) {
                const a = (n % KNX) + i,
                    b = Math.floor(n / KNX) + j;
                if (a < 0 || b < 0 || a >= KNX || b >= KNZ) continue;
                this.kanter.add(b * KNX + a);
                if (this.malt[b * KNX + a]) continue;
                this.malt[b * KNX + a] = 1;
                this.ko.push(b * KNX + a);
            }
    }
    /** Rutene som må få ny kant, fordi naboen er sett. */
    private kanter = new Set<number>();
    private kant(n: number) {
        const d = this.felt.get(n);
        if (!d) return;
        const i = n % KNX,
            j = Math.floor(n / KNX),
            er = (p: number, q: number) =>
                p < 0 || q < 0 || p >= KNX || q >= KNZ ? 0 : this.er(q * KNX + p);
        for (let q = 0; q < PX; q++)
            for (let p = 0; p < PX; p++) {
                const x = i + (p + 0.5) / PX - 0.5,
                    y = j + (q + 0.5) / PX - 0.5,
                    a = Math.floor(x),
                    c = Math.floor(y),
                    u = x - a,
                    v = y - c,
                    s =
                        (er(a, c) * (1 - u) + er(a + 1, c) * u) * (1 - v) +
                        (er(a, c + 1) * (1 - u) + er(a + 1, c + 1) * u) * v +
                        stoy(x * 1.3, y * 1.3) * 0.26 +
                        stoy(x * 4.1 + 5, y * 4.1) * 0.12;
                // Vannfargen samler seg i kanten før den tørker.
                d.data[(q * PX + p) * 4 + 3] =
                    255 * jevn(s, 0.32, 0.44) * (1 - jevn(s, 0.46, 0.8) * 0.22);
            }
        this.c.putImageData(d, i * PX, j * PX);
    }
    /** Kartet som tekst, én bit per rute. */
    tekst() {
        return btoa(String.fromCharCode(...this.sett));
    }
    /** Høyt oppe ser du lenger. Gir antall nye ruter. */
    avslor(x: number, z: number, y: number) {
        const r = klem(230 + y * 3, 230, 1100),
            i0 = Math.floor((x - r - KANT.x0) / KARTRUTE),
            i1 = Math.floor((x + r - KANT.x0) / KARTRUTE),
            j0 = Math.floor((z - r - KANT.z0) / KARTRUTE),
            j1 = Math.floor((z + r - KANT.z0) / KARTRUTE);
        let nye = 0;
        for (let j = Math.max(0, j0); j <= Math.min(KNZ - 1, j1); j++)
            for (let i = Math.max(0, i0); i <= Math.min(KNX - 1, i1); i++) {
                const n = j * KNX + i;
                if (
                    this.er(n) ||
                    Math.hypot(
                        KANT.x0 + (i + 0.5) * KARTRUTE - x,
                        KANT.z0 + (j + 0.5) * KARTRUTE - z
                    ) > r
                )
                    continue;
                this.sett[n >> 3] |= 1 << (n & 7);
                this.synlig(n);
                nye++;
            }
        return nye;
    }
    harSett(x: number, z: number) {
        return !!this.er(
            Math.floor((z - KANT.z0) / KARTRUTE) * KNX + Math.floor((x - KANT.x0) / KARTRUTE)
        );
    }
    /** Tegner noen ruter til, høyst så mange millisekunder. */
    tegn(ms: number) {
        const t = performance.now();
        if (this.kanter.size) {
            for (const n of this.kanter) {
                this.kant(n);
                this.kanter.delete(n);
                if (performance.now() - t > ms) break;
            }
            this.versjon++;
        }
        while (this.ko.length && performance.now() - t < ms) {
            this.rute(this.ko.shift()!);
            this.versjon++;
        }
        if (!this.ko.length) this.grunn.steg(ms - (performance.now() - t));
    }
    private rute(n: number) {
        const i = n % KNX,
            j = Math.floor(n / KNX),
            b = this.c.createImageData(PX, PX),
            f = [0, 0, 0],
            m = KARTRUTE / PX,
            h: number[] = [];
        for (let q = 0; q <= PX; q++)
            for (let p = 0; p <= PX; p++)
                h.push(hoyde(KANT.x0 + i * KARTRUTE + p * m, KANT.z0 + j * KARTRUTE + q * m));
        for (let q = 0; q < PX; q++)
            for (let p = 0; p < PX; p++) {
                const k = q * (PX + 1) + p,
                    y = h[k],
                    dx = (h[k + 1] - y) / m,
                    dz = (h[k + PX + 1] - y) / m,
                    o = (q * PX + p) * 4;
                if (y < 0.05) {
                    const d = klem(-y / 14, 0, 1);
                    f[0] = 0.3 - d * 0.1;
                    f[1] = 0.5 - d * 0.1;
                    f[2] = 0.56 - d * 0.08;
                } else {
                    bakkefarge(
                        KANT.x0 + i * KARTRUTE + p * m,
                        KANT.z0 + j * KARTRUTE + q * m,
                        y,
                        Math.hypot(dx, dz) * 0.8,
                        f
                    );
                    const skog =
                            y > 1.6
                                ? klem(
                                      tetthet(
                                          KANT.x0 + i * KARTRUTE + p * m,
                                          KANT.z0 + j * KARTRUTE + q * m,
                                          y
                                      ),
                                      0,
                                      0.8
                                  )
                                : 0,
                        lys =
                            klem(0.86 + (dx * 0.75 + dz * 0.6) * 1.5, 0.3, 1.4) * (1 - skog * 0.62);
                    f[0] *= lys;
                    f[1] *= lys;
                    f[2] *= lys;
                }
                // Tynnet ut med vann. Papiret skal skinne gjennom.
                for (let c = 0; c < 3; c++)
                    b.data[o + c] = 255 * (1 - (1 - klem(f[c], 0, 1) ** (1 / 2.2)) * 0.7);
            }
        this.felt.set(n, b);
        this.kant(n);
    }
}
