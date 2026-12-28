// Det svarte kartet. Det viser bare det du har sett selv, og tegnes rute for rute mens du går.

import { KANT, hoyde } from './regler/kart';
import { tetthet } from './regler/natur';
import { klem } from './regler/tall';
import { bakkefarge } from './scene/land';

/** Meter per rute, og piksler per rute i bildet. */
export const KARTRUTE = 100;
const PX = 10;
export const KNX = Math.ceil((KANT.x1 - KANT.x0) / KARTRUTE),
    KNZ = Math.ceil((KANT.z1 - KANT.z0) / KARTRUTE);
export class Kartet {
    readonly bilde = document.createElement('canvas');
    readonly taake = document.createElement('canvas');
    private sett = new Uint8Array(Math.ceil((KNX * KNZ) / 8));
    /** Rutene som er tegnet. Naboene tegnes også, så kanten av tåka blir myk. */
    private malt = new Uint8Array(KNX * KNZ);
    private ko: number[] = [];
    private c: CanvasRenderingContext2D;
    private t: CanvasRenderingContext2D;
    constructor(tekst: string) {
        this.bilde.width = KNX * PX;
        this.bilde.height = KNZ * PX;
        this.taake.width = KNX;
        this.taake.height = KNZ;
        this.c = this.bilde.getContext('2d')!;
        this.t = this.taake.getContext('2d')!;
        this.t.fillStyle = '#120b20';
        this.t.fillRect(0, 0, KNX, KNZ);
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
        this.t.clearRect(n % KNX, Math.floor(n / KNX), 1, 1);
        for (let j = -1; j <= 1; j++)
            for (let i = -1; i <= 1; i++) {
                const a = (n % KNX) + i,
                    b = Math.floor(n / KNX) + j;
                if (a < 0 || b < 0 || a >= KNX || b >= KNZ || this.malt[b * KNX + a]) continue;
                this.malt[b * KNX + a] = 1;
                this.ko.push(b * KNX + a);
            }
    }
    /** Kartet som tekst, én bit per rute. */
    tekst() {
        return btoa(String.fromCharCode(...this.sett));
    }
    /** Høyt oppe ser du lenger. Gir antall nye ruter. */
    avslor(x: number, z: number, y: number) {
        const r = klem(230 + y * 1.1, 230, 700),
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
        while (this.ko.length && performance.now() - t < ms) this.rute(this.ko.shift()!);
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
                    f[0] = 0.09 - d * 0.05;
                    f[1] = 0.3 - d * 0.2;
                    f[2] = 0.42 - d * 0.2;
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
                for (let c = 0; c < 3; c++) b.data[o + c] = 255 * klem(f[c], 0, 1) ** (1 / 2.2);
                b.data[o + 3] = 255;
            }
        this.c.putImageData(b, i * PX, j * PX);
    }
}
