// Jukset dybde: flate bilder som ser ut som 3D. Ingen 3D regnes ut mens filmen rendres.
// 1. Rom: et kamera på papiret. Ting langt bak (liten z) blir mindre og flytter seg mindre, så bildet får parallakse.
// 2. Lag: et ferdig bilde med en uskarp skygge som er laget på forhånd. Skyggen faller på det som er bak, og flatt på gulvet.
// 3. gulv(): et flatt bilde lagt i perspektiv, rad for rad.
import { W, H, lerret, klem } from './kunst.js';
export class Rom {
    /** f: brennvidde i piksler, y0: horisonten på skjermen */
    constructor(f = 2340, y0 = 232) { Object.assign(this, { f, y0, x: 0, y: 7.6, z: 24.6 }); }
    s(z) { return this.f / (this.z - z); }
    p(x, y, z) { const s = this.s(z); return [W / 2 + (x - this.x) * s, this.y0 + (this.y - y) * s, s]; }
}
/** Et bilde som kan flyttes, vris og klemmes. ax, ay er festepunktet i bildet, k er piksler per enhet. */
export class Lag {
    constructor(c, ax, ay, k, { slor = 9, tykk = 0 } = {}) {
        Object.assign(this, { c, ax, ay, k, w: c.width, h: c.height, tykk }); const m = (this.m = slor * 3), q = (this.q = 0.25);
        const [sk, g] = lerret(Math.ceil((c.width + 2 * m) * q), Math.ceil((c.height + 2 * m) * q)); g.filter = `blur(${slor * q}px)`; g.drawImage(c, m * q, m * q, c.width * q, c.height * q); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0a1e'; g.fillRect(0, 0, sk.width, sk.height); this.sk = sk;
        if (tykk) { const [k2, h] = lerret(c.width, c.height); h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#a98d62'; h.fillRect(0, 0, c.width, c.height); this.kant = k2; }
    }
    /** o: rot, sx, sy, sk [dx, dy, styrke] (skygge bakover), al. s er skjermpiksler per enhet. */
    tegn(g, x, y, s, { rot = 0, sx = 1, sy = 1, sk = [0.14, 0.1, 0.42], al = 1 } = {}) {
        if (al <= 0 || Math.abs(sy) < 0.01) return; const u = s / this.k; g.save(); g.globalAlpha = al;
        if (sk) { g.save(); g.globalAlpha = al * sk[2]; g.translate(x + sk[0] * s, y + sk[1] * s); g.rotate(rot); g.scale(u * sx, u * sy); g.drawImage(this.sk, -this.ax - this.m, -this.ay - this.m, this.sk.width / this.q, this.sk.height / this.q); g.restore(); }
        g.translate(x, y); g.rotate(rot); g.scale(u * sx, u * sy); if (this.kant) g.drawImage(this.kant, -this.ax + this.tykk, -this.ay + this.tykk * 0.8); g.drawImage(this.c, -this.ax, -this.ay); g.restore();
    }
    /** Skyggen som ligger på gulvet, fra foten og bakover mot høyre. */
    paaGulv(g, x, y, s, { sy = 1, al = 0.4, flat = 0.22, skraa = 0.75 } = {}) { const u = s / this.k; g.save(); g.globalAlpha = al; g.transform(1, 0, -skraa * flat, flat * sy, x, y); g.scale(u, u); g.drawImage(this.sk, -this.ax - this.m, -this.ay - this.m, this.sk.width / this.q, this.sk.height / this.q); g.restore(); }
}
/** Legger et flatt bilde i perspektiv. boks: [x0, z0, x1, z1] i rommet, y er høyden. */
export function gulv(g, rom, c, [x0, z0, x1, z1], y = 0, steg = 2) {
    const h = rom.y - y, topp = Math.max(0, Math.floor(rom.y0 + h * rom.s(z0))), bunn = Math.min(H, Math.ceil(rom.y0 + h * rom.s(z1)));
    for (let r = topp; r < bunn; r += steg) { const s = (r + steg / 2 - rom.y0) / h, z = rom.z - rom.f / s, v = klem((z - z0) / (z1 - z0)) * (c.height - 1), n = Math.max(1, (rom.f / (s * s) / h) * steg * c.height / (z1 - z0)); g.drawImage(c, 0, v, c.width, Math.min(n, c.height - v), W / 2 + (x0 - rom.x) * s, r, (x1 - x0) * s, steg + 0.6); }
}
