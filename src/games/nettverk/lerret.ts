// Felles scene for kapitlene: lerret i full størrelse, kamera, fast tidssteg og kartet i bunnen.
// Kartet tegnes én gang til et eget lerret, så Chromebooken bare tegner ruter, skip og byer hvert bilde.
import { punktPaa, STEG, type Sjokart, type Vei } from './felles';

export const BLEKK = '#2a2833';
export const SKRIFT = "'Schibsted Grotesk Variable', system-ui, sans-serif";

export interface Kartfarger {
    sjo: string;
    sjoKyst: string;
    land: string;
    kyst: string;
}

/** Egen maler for bunnen. Får hele flata som synes, i kartenheter. */
export type Bunnmaler = (
    c: CanvasRenderingContext2D,
    land: Path2D,
    u: { x0: number; y0: number; x1: number; y1: number },
    dpr: number
) => void;

interface Flyter {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    t: number;
}

export interface Punkt {
    x: number;
    y: number;
}

export abstract class Lerret {
    protected readonly lerret: HTMLCanvasElement;
    private readonly sjokart: Sjokart;
    private readonly farger: Kartfarger | Bunnmaler;
    protected readonly c: CanvasRenderingContext2D;
    private readonly bunn = document.createElement('canvas');
    private readonly landSti: Path2D;
    private raf = 0;
    private sist = 0;
    private rest = 0;
    private readonly ro: ResizeObserver;
    protected skala = 1;
    protected ox = 0;
    protected oy = 0;
    protected ur = 0;
    private dpr = 1;
    private klar = false;
    protected peker: Punkt = { x: -999, y: -999 };
    protected ledPeker = false;
    /** Kartenheter per piksel på skjermen, så treffområdene er like store på en liten skjerm. */
    protected perPiksel = 1;
    /** Plass til butikken på høyre side. */
    protected luftHoyre = 0;
    pause = false;
    fart = 1;
    private flytere: Flyter[] = [];
    /** Sprett per by eller skip: 1 rett etter noe skjedde, ned mot 0. */
    protected sprett = new Map<string, number>();
    protected readonly rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    constructor(lerret: HTMLCanvasElement, sjokart: Sjokart, farger: Kartfarger | Bunnmaler) {
        this.lerret = lerret;
        this.sjokart = sjokart;
        this.farger = farger;
        this.c = lerret.getContext('2d', { alpha: false })!;
        this.landSti = new Path2D(sjokart.kart.land);
        this.ro = new ResizeObserver(() => this.tilpass(true));
        this.ro.observe(lerret);
        lerret.addEventListener('pointerdown', this.ned);
        lerret.addEventListener('pointermove', this.flytt);
        lerret.addEventListener('pointerup', this.opp);
        lerret.addEventListener('pointercancel', this.opp);
        lerret.addEventListener('pointerleave', this.ut);
    }

    start() {
        this.tilpass();
        this.sist = performance.now();
        this.raf = requestAnimationFrame(this.bilde);
    }

    dispose() {
        cancelAnimationFrame(this.raf);
        clearTimeout(this.maleVent);
        this.ro.disconnect();
        this.lerret.removeEventListener('pointerdown', this.ned);
        this.lerret.removeEventListener('pointermove', this.flytt);
        this.lerret.removeEventListener('pointerup', this.opp);
        this.lerret.removeEventListener('pointercancel', this.opp);
        this.lerret.removeEventListener('pointerleave', this.ut);
    }

    protected abstract steg(dt: number): void;
    protected abstract tegn(): void;
    protected abstract etterBilde(): void;
    protected trykk(_p: Punkt) {}
    protected dra(_p: Punkt) {}
    protected slipp(_p: Punkt) {}
    /** Musa forlot kartet, for eksempel inn på en knapp. */
    protected forlot() {}

    private maleVent = 0;
    protected tilpass(rolig = false) {
        const { clientWidth: w, clientHeight: h } = this.lerret;
        if (!w || !h) return;
        // Et malt kart tar litt tid. Dras vinduet i, strekkes det gamle til det blir ro.
        clearTimeout(this.maleVent);
        const malt = typeof this.farger === 'function';
        if (rolig && malt && this.klar) {
            if (Math.round(w * this.dpr) === this.bunn.width && h * this.dpr === this.bunn.height)
                return;
            this.maleVent = window.setTimeout(() => this.tilpass(), 160);
            return;
        }
        const dpr = (this.dpr = Math.min(window.devicePixelRatio || 1, 1.5));
        this.klar = true;
        const { bredde, hoyde } = this.sjokart.kart;
        this.lerret.width = this.bunn.width = Math.round(w * dpr);
        this.lerret.height = this.bunn.height = Math.round(h * dpr);
        // Toppen og bunnen har knapper, så selve spillkartet får litt luft der
        const s = Math.min(w / bredde, (h - 56) / hoyde);
        this.skala = s * dpr;
        this.perPiksel = 1 / s;
        const ledig = w - bredde * s;
        this.ox = Math.max(Math.min(0, ledig / 2), (ledig - this.luftHoyre) / 2) * dpr;
        this.oy = ((h - 56 - hoyde * s) / 2) * dpr;

        const b = this.bunn.getContext('2d', { alpha: false })!;
        const farger = this.farger;
        if (typeof farger === 'function') {
            b.setTransform(this.skala, 0, 0, this.skala, this.ox, this.oy);
            const [x0, y0] = [-this.ox / this.skala, -this.oy / this.skala];
            farger(
                b,
                this.landSti,
                {
                    x0,
                    y0,
                    x1: x0 + this.bunn.width / this.skala,
                    y1: y0 + this.bunn.height / this.skala,
                },
                dpr
            );
            b.setTransform(1, 0, 0, 1, 0, 0);
            return;
        }
        b.fillStyle = farger.sjo;
        b.fillRect(0, 0, this.bunn.width, this.bunn.height);
        b.setTransform(this.skala, 0, 0, this.skala, this.ox, this.oy);
        const sti = this.landSti;
        b.lineJoin = 'round';
        b.strokeStyle = farger.sjoKyst;
        for (const br of [26, 13]) {
            b.globalAlpha = 0.5;
            b.lineWidth = br;
            b.stroke(sti);
        }
        b.globalAlpha = 1;
        b.fillStyle = farger.land;
        b.fill(sti);
        b.strokeStyle = farger.kyst;
        b.lineWidth = 1.6;
        b.stroke(sti);
        b.setTransform(1, 0, 0, 1, 0, 0);
    }

    private bilde = (naa: number) => {
        this.raf = requestAnimationFrame(this.bilde);
        const dt = Math.min(0.1, (naa - this.sist) / 1000);
        this.sist = naa;
        this.ur += dt;
        if (!this.pause) {
            this.rest += dt * this.fart;
            while (this.rest >= STEG) {
                this.steg(STEG);
                this.rest -= STEG;
            }
        }
        for (const [k, v] of this.sprett) {
            if (v <= dt * 3) this.sprett.delete(k);
            else this.sprett.set(k, v - dt * 3);
        }
        const c = this.c;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(this.bunn, 0, 0);
        c.setTransform(this.skala, 0, 0, this.skala, this.ox, this.oy);
        c.lineCap = c.lineJoin = 'round';
        this.tegn();
        this.tegnFlytere(dt);
        this.etterBilde();
    };

    private tilKart(e: PointerEvent): Punkt {
        const r = this.lerret.getBoundingClientRect();
        const k = this.lerret.width / r.width;
        return {
            x: ((e.clientX - r.left) * k - this.ox) / this.skala,
            y: ((e.clientY - r.top) * k - this.oy) / this.skala,
        };
    }

    /** Fra kartet til piksler i lerretet, for det som tegnes i HTML oppå. */
    protected tilSkjerm(p: Punkt): Punkt {
        const k = this.lerret.clientWidth / this.lerret.width;
        return { x: (p.x * this.skala + this.ox) * k, y: (p.y * this.skala + this.oy) * k };
    }

    private ned = (e: PointerEvent) => {
        if (e.button !== 0) return;
        this.lerret.setPointerCapture(e.pointerId);
        this.peker = this.tilKart(e);
        this.ledPeker = true;
        this.trykk(this.peker);
    };
    private flytt = (e: PointerEvent) => {
        this.peker = this.tilKart(e);
        this.dra(this.peker);
    };
    private ut = () => {
        if (!this.ledPeker) this.forlot();
    };
    private opp = (e: PointerEvent) => {
        if (!this.ledPeker) return;
        this.ledPeker = false;
        this.peker = this.tilKart(e);
        this.slipp(this.peker);
    };

    protected flyt(x: number, y: number, tekst: string, farge: string) {
        this.flytere.push({ x, y, tekst, farge, t: 0 });
    }

    private tegnFlytere(dt: number) {
        for (const f of this.flytere) {
            f.t += dt;
            this.c.globalAlpha = Math.max(0, Math.min(1, (1.3 - f.t) * 2));
            this.tekst(f.tekst, f.x, f.y - f.t * 30, 22, f.farge, 800);
        }
        this.c.globalAlpha = 1;
        this.flytere = this.flytere.filter((f) => f.t < 1.3);
    }

    /** Tekst med lys kant, så den leses både over sjø, land og ruter. */
    protected tekst(
        t: string,
        x: number,
        y: number,
        str: number,
        farge = BLEKK,
        vekt = 700,
        kant = '#fffdf6',
        skrift = SKRIFT
    ) {
        const c = this.c;
        c.font = `${vekt} ${str}px ${skrift}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.strokeStyle = kant;
        c.lineWidth = str / 3.5;
        c.strokeText(t, x, y);
        c.fillStyle = farge;
        c.fillText(t, x, y);
    }

    /** En sjøvei, skjøvet litt til siden så ruter som følges ad, ligger ved siden av hverandre. */
    protected veiSti(v: Vei, skyv: number): Path2D {
        const p = new Path2D();
        const n = v.p.length / 2;
        const side = veiSide(v);
        for (let i = 0; i < n; i++) {
            const a = Math.max(0, i - 1);
            const b = Math.min(n - 1, i + 1);
            const dx = v.p[b * 2] - v.p[a * 2];
            const dy = v.p[b * 2 + 1] - v.p[a * 2 + 1];
            const l = Math.hypot(dx, dy) || 1;
            const k = skyv * side * Math.min(1, Math.min(v.l[i], v.lengde - v.l[i]) / 40);
            const x = v.p[i * 2] - (dy / l) * k;
            const y = v.p[i * 2 + 1] + (dx / l) * k;
            if (i) p.lineTo(x, y);
            else p.moveTo(x, y);
        }
        return p;
    }

    protected skipPunkt(v: Vei, d: number, skyv: number) {
        const a = punktPaa(v, d - 6);
        const b = punktPaa(v, d + 6);
        const vinkel = Math.atan2(b.y - a.y, b.x - a.x);
        const p = punktPaa(v, d);
        const side = veiSide(v);
        const k = skyv * side * Math.min(1, Math.min(d, v.lengde - d) / 40);
        return { x: p.x - Math.sin(vinkel) * k, y: p.y + Math.cos(vinkel) * k, vinkel };
    }

    /** Et skip sett ovenfra. Baugen peker mot høyre før det dreies. */
    protected skrog(lengde: number, bredde: number, farge: string, kant: string) {
        const c = this.c;
        c.beginPath();
        c.moveTo(lengde / 2, 0);
        c.quadraticCurveTo(lengde / 5, -bredde / 2, -lengde / 3, -bredde / 2);
        c.quadraticCurveTo(-lengde / 2, -bredde / 2, -lengde / 2, 0);
        c.quadraticCurveTo(-lengde / 2, bredde / 2, -lengde / 3, bredde / 2);
        c.quadraticCurveTo(lengde / 5, bredde / 2, lengde / 2, 0);
        c.closePath();
        c.fillStyle = farge;
        c.fill();
        c.strokeStyle = kant;
        c.lineWidth = 2.5;
        c.stroke();
    }
}

/** Hvilken side en rute skyves til. Snus med retningen, så a-b og b-a havner på samme sted. */
function veiSide(v: Vei): 1 | -1 {
    const dx = v.p[v.p.length - 2] - v.p[0];
    const dy = v.p[v.p.length - 1] - v.p[1];
    return dx + dy * 0.01 >= 0 ? 1 : -1;
}
