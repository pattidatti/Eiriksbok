// Felles scene for kapitlene: lerret i full størrelse, kamera, fast tidssteg og kartet i bunnen.
// Kartet tegnes én gang til et eget lerret, så Chromebooken bare tegner ruter, skip og byer hvert bilde.
import type { Ferdigkart } from './ferdigkart';
import type { Kartmaler, Kartsvar } from './kartmaler';
import { bilde, erUskarpt, nyttSkjermbilde } from './hansaTegn';
import { punktPaa, STEG, type Sjokart, type Vei } from './felles';

export const BLEKK = '#2a2833';
/** Så langt kartet kan dras før det må tegnes på nytt, i piksler på skjermen. */
const LAGKANT = 200;
/** Piksler per kartenhet, og hvor kartets nullpunkt ligger. */
interface Kamera {
    s: number;
    ox: number;
    oy: number;
}
const kamera = (b: { skala: number; ox: number; oy: number }): Kamera => ({
    s: b.skala,
    ox: b.ox,
    oy: b.oy,
});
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
    private sjokart: Sjokart;
    private readonly farger: Kartfarger | Bunnmaler;
    protected c: CanvasRenderingContext2D;
    private readonly bunn = document.createElement('canvas');
    protected landSti: Path2D;
    private raf = 0;
    private sist = 0;
    private rest = 0;
    private readonly ro: ResizeObserver;
    protected skala = 1;
    protected ox = 0;
    protected oy = 0;
    /** Malt kart i høyere oppløsning, til bruk når eleven zoomer inn. */
    private stor: { l: HTMLCanvasElement; s: number; ox: number; oy: number } | null = null;
    /** Hele kartet, slik det passer på skjermen. Zoomen regnes ut fra dette. */
    private grunn = { s: 1, ox: 0, oy: 0 };
    /** Hvor langt ut det går an å zoome. Under 1 bare på små skjermer, der kartet er større enn skjermen. */
    protected zMin = 1;
    /** Det malte feltet og det feltet eleven kan flytte seg i (venstre, topp, høyre, bunn i kartenheter). */
    private malt = [0, 0, 0, 0];
    private felt = [0, 0, 0, 0];
    /** Et kart som er malt på forhånd. Da males ingenting her. */
    protected ferdig: Ferdigkart | null = null;
    /** Punktet på kartet som skal bli i midten når skjermen brettes eller snus. */
    private bliVed: Punkt | null = null;
    private z = 1;
    private zMaal = 1;
    /** Punktet på skjermen som står stille mens det zoomes. */
    private anker = { sx: 0, sy: 0, x: 0, y: 0 };
    /** Kameraet er på vei til et bestemt sted. Farten måles i zoom, så den kan snu uten å rykke. */
    protected flukt: { p: Punkt; fra: number; f: Punkt; til: number; t: Punkt } | null = null;
    private zFart = 0;
    /** Kameraet følger noe som flytter seg. Gir null når det ikke er mer å følge. */
    private folger: (() => Punkt | null) | null = null;
    /** Pekeren i lerretets piksler, og fingrene som er nede. */
    private pekerPx: Punkt = { x: 0, y: 0 };
    private fingre = new Map<number, Punkt>();
    private klyp: { avstand: number; z: number } | null = null;
    /** Punktet på kartet eleven holder i for å flytte utsnittet. */
    private holder: Punkt | null = null;
    protected ur = 0;
    protected dpr = 1;
    private klar = false;
    protected peker: Punkt = { x: -999, y: -999 };
    protected ledPeker = false;
    /** Kartenheter per piksel på skjermen, så treffområdene er like store på en liten skjerm. */
    protected perPiksel = 1;
    /** Størrelsen på skjermbildet i vanlige piksler. Å spørre nettleseren hver gang er dyrt. */
    protected skjerm = { w: 1, h: 1 };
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
        lerret.addEventListener('wheel', this.hjul, { passive: false });
    }

    start() {
        this.tilpass();
        this.sist = performance.now();
        this.raf = requestAnimationFrame(this.bilde);
    }

    dispose() {
        cancelAnimationFrame(this.raf);
        this.maler?.dispose();
        clearTimeout(this.maleVent);
        this.ro.disconnect();
        this.lerret.removeEventListener('pointerdown', this.ned);
        this.lerret.removeEventListener('pointermove', this.flytt);
        this.lerret.removeEventListener('pointerup', this.opp);
        this.lerret.removeEventListener('pointercancel', this.opp);
        this.lerret.removeEventListener('pointerleave', this.ut);
        this.lerret.removeEventListener('wheel', this.hjul);
    }

    protected abstract steg(dt: number): void;
    protected abstract tegn(): void;
    protected abstract etterBilde(): void;
    protected trykk(_p: Punkt) {}
    protected dra(_p: Punkt) {}
    protected slipp(_p: Punkt) {}
    /** Sant når trykket tok tak i noe. Ellers flytter draget utsnittet. */
    protected harTak() {
        return true;
    }
    /** Sant når kartet skal følge med et drag mot kanten av skjermen. */
    protected kantdrag() {
        return this.harTak();
    }
    /** To fingre på skjermen: slipp det som var i gang. */
    protected avbrytTrykk() {}
    /** På en liten skjerm: hvor mye kartet skal forstørres, og hvor det skal begynne. Ellers null. */
    protected naerbilde(): {
        s: number;
        ved: Punkt;
        /** Hele feltet eleven kan flytte seg i. */
        felt?: number[];
    } | null {
        return null;
    }
    /** Utsnittet er zoomet eller flyttet. */
    protected nyttUtsnitt() {}
    /** Musa forlot kartet, for eksempel inn på en knapp. */
    protected forlot() {}

    /** Bestemmer hvor stort felt eleven kan flytte seg i. */
    protected settFelt(f: number[]) {
        const g = this.grunn.s / this.dpr;
        const { w, h } = this.skjerm;
        this.felt = this.malt = f;
        if (w && h) this.zMin = Math.min(1, Math.max(w / (f[2] - f[0]), h / (f[3] - f[1])) / g);
    }
    /** Bytter til et annet kart og maler det med en gang. Utsnittet begynner på nytt. */
    protected byttKart(kart: Sjokart) {
        this.sjokart = kart;
        this.landSti = new Path2D(kart.kart.land);
        this.tilpass();
    }

    /**
     * Det som ligger stille på kartet, tegnes én gang til et eget lerret og brukes til noe endrer seg.
     * Gir null når det må tegnes på nytt hvert bilde.
     */
    protected lagNokkel(): string | null {
        return null;
    }
    /** Snø og tåke, rett oppå kartet. */
    protected tegnBunn() {}
    /** Hvor tett snøen og tåka er, til karttråden, og en nøkkel som endres når de gjør det. */
    protected bunntekst() {
        return { snoe: 0, taake: 0, nokkel: '' };
    }
    /** Tegner det som ligger stille, oppå kartet og snøen. */
    protected tegnLag() {}
    private lag: {
        /** Det som vises, og det forrige, som det neste tegnes på. */
        l: HTMLCanvasElement;
        bak: HTMLCanvasElement;
        k: string;
        s: number;
        ox: number;
        oy: number;
        /** Når laget skal tegnes en gang til, fordi noe manglet. */
        igjen: number;
        /** Utgaven av kartet fra karttråden som ligger i laget. 0 er oversikten. */
        utgave: number;
        /** Når laget sist ble tegnet. */
        tid: number;
    } | null = null;
    /** Tråden som skalerer kartet. Null når spillet må gjøre det selv. */
    protected maler: Kartmaler | null = null;
    /** Når kameraet stoppet, og når det sist fikk et nytt mål. */
    private roFra = 0;
    private maalFra = 0;
    private maalZ = 1;
    /** Hvor fort kartet flyttes, i piksler per sekund. */
    private driv = { x: 0, y: 0, ox: 0, oy: 0 };
    /** Hvor fort tida går i spillet. */
    protected get tempo() {
        return 1;
    }
    /** Maskinen er treg. Da tegnes det sjeldnere og med mindre pynt. */
    protected lett = false;
    private treg = { fra: 0, bilder: 0, sist: 0 };
    private hopp = false;
    /** Sekunder siden forrige bilde. */
    protected dt = 1 / 60;
    /** Et drag med musa som venter på neste bilde. Musa kan melde fra mange ganger mellom to bilder. */
    private flyttet = false;

    /** Kameraet begynner på nytt etter at kartet er byttet eller skjermen har fått ny størrelse. */
    private nyttKart() {
        this.grunn = { s: this.skala, ox: this.ox, oy: this.oy };
        this.flukt = this.folger = null;
        this.zFart = 0;
        this.z = this.zMaal = 1;
        if (this.zMin < 1) this.settUtsnitt(1, this.ox, this.oy, 0, 0);
        this.nyttUtsnitt();
    }
    /** Er kartet et bilde det går an å zoome i? */
    private get kanZoome() {
        return !!this.ferdig || !!this.stor;
    }
    /** Laget med det som ligger stille, må tegnes om. */
    protected tegnOm() {
        if (this.lag) this.lag.k = '';
    }

    private maleVent = 0;
    protected tilpass(rolig = false) {
        const { clientWidth: w, clientHeight: h } = this.lerret;
        if (!w || !h) return;
        if (!this.klar) this.skjerm = { w, h };
        // Et malt kart tar litt tid. Dras vinduet i, strekkes det gamle til det blir ro.
        clearTimeout(this.maleVent);
        const malt = typeof this.farger === 'function';
        if (rolig && malt && this.klar) {
            if (
                Math.round(w * this.dpr) === this.lerret.width &&
                Math.round(h * this.dpr) === this.lerret.height
            )
                return;
            this.maleVent = window.setTimeout(() => {
                this.bliVed = this.fraSkjerm(0.5, 0.5);
                this.tilpass();
            }, 160);
            return;
        }
        const dpr = (this.dpr = Math.min(window.devicePixelRatio || 1, this.lett ? 1 : 1.5));
        this.klar = true;
        this.skjerm = { w, h };
        if (this.lag) this.lag.k = '';
        const { bredde, hoyde } = this.sjokart.kart;
        this.lerret.width = Math.round(w * dpr);
        this.lerret.height = Math.round(h * dpr);
        // Toppen og bunnen har knapper, så selve spillkartet får litt luft der
        const s = Math.min(w / bredde, (h - 56) / hoyde);
        this.skala = s * dpr;
        this.perPiksel = 1 / s;
        const ledig = w - bredde * s;
        this.ox = Math.max(Math.min(0, ledig / 2), (ledig - this.luftHoyre) / 2) * dpr;
        this.oy = ((h - 56 - hoyde * s) / 2) * dpr;
        const [mx, my] = [-this.ox / this.skala, -this.oy / this.skala];
        this.malt = [
            mx,
            my,
            mx + this.lerret.width / this.skala,
            my + this.lerret.height / this.skala,
        ];
        this.zMin = 1;
        const naer = malt ? this.naerbilde() : null;
        if (naer?.felt) {
            // Et kart som er større enn skjermen. Lengst ute fyller det malte feltet akkurat skjermen
            const [x0, y0, x1, y1] = (this.felt = this.malt = naer.felt);
            const minst = Math.max(s, w / (x1 - x0), h / (y1 - y0));
            const vanlig = Math.max(naer.s, minst * 1.05);
            this.zMin = minst / vanlig;
            this.skala = vanlig * dpr;
            this.perPiksel = 1 / vanlig;
            const ved = this.bliVed ?? naer.ved;
            this.ox = this.lerret.width / 2 - ved.x * this.skala;
            this.oy = this.lerret.height / 2 - ved.y * this.skala;
        } else if (naer && naer.s > s * 1.04) {
            // Hele kartet ville blitt for lite, så eleven ser en del av det og kan flytte seg
            this.zMin = s / naer.s;
            this.skala = naer.s * dpr;
            this.perPiksel = 1 / naer.s;
            this.felt = [-60, -250, bredde + 60, hoyde + 390];
            const ved = this.bliVed ?? naer.ved;
            this.ox = this.lerret.width / 2 - ved.x * this.skala;
            this.oy = this.lerret.height / 2 - ved.y * this.skala;
        }
        this.bliVed = null;

        if (this.ferdig) return this.nyttKart();
        this.bunn.width = this.lerret.width;
        this.bunn.height = this.lerret.height;
        const b = this.bunn.getContext('2d', { alpha: false })!;
        const farger = this.farger;
        if (typeof farger === 'function') {
            // Males én gang i høy oppløsning. Utgaven for hele kartet er den samme, krympet.
            const [x0, y0, x1, y1] = this.malt;
            const [b0, h0] = [(x1 - x0) * this.skala, (y1 - y0) * this.skala];
            const k = Math.max(
                this.zMin < 1 ? 0.6 : 1,
                Math.min(2, Math.sqrt(6_500_000 / (b0 * h0)))
            );
            const l = document.createElement('canvas');
            l.width = Math.round(b0 * k);
            l.height = Math.round(h0 * k);
            const g = l.getContext('2d', { alpha: false })!;
            g.setTransform(
                this.skala * k,
                0,
                0,
                this.skala * k,
                -x0 * this.skala * k,
                -y0 * this.skala * k
            );
            farger(
                g,
                this.landSti,
                {
                    x0,
                    y0,
                    x1,
                    y1,
                },
                dpr * k
            );
            this.stor = {
                l,
                s: this.skala * k,
                ox: -x0 * this.skala * k,
                oy: -y0 * this.skala * k,
            };
            this.maler?.nyKilde(this.stor);
            if (this.zMin === 1) {
                b.setTransform(1, 0, 0, 1, 0, 0);
                b.imageSmoothingQuality = 'high';
                b.drawImage(l, 0, 0, this.bunn.width, this.bunn.height);
            }
            return this.nyttKart();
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

    // --- Zoom og flytting ----------------------------------------------------------------

    get zoom() {
        return this.zMaal;
    }
    /** Hvor langt ut og inn det går an å zoome akkurat nå. */
    protected get zGrense(): [number, number] {
        return [this.zMin, 3];
    }
    /** Holder kartet innenfor et eget felt. Gir null når det er de vanlige kantene som gjelder. */
    protected klem(_ox: number, _oy: number, _skala: number): Punkt | null {
        return null;
    }
    /** Zoomen da eleven satte to fingre på skjermen. */
    protected get klypFra() {
        return this.klyp?.z ?? this.z;
    }
    /** Zoomen akkurat nå, mens kameraet er i bevegelse. */
    protected get zoomNaa() {
        return this.z;
    }
    /** Piksler per kartenhet når hele kartet synes. */
    protected get grunnskala() {
        return this.grunn.s;
    }

    /** Lar kameraet gli til kartpunktet `p` ligger på `t` i lerretet. Uten `t`: der kartet selv har det. */
    protected flyTil(z: number, p: Punkt, t?: Punkt) {
        const g = this.grunn;
        if (this.zMin < 1) t ??= { x: this.lerret.width / 2, y: this.lerret.height / 2 };
        t ??= { x: p.x * g.s + g.ox, y: p.y * g.s + g.oy };
        const f = { x: p.x * this.skala + this.ox, y: p.y * this.skala + this.oy };
        this.holder = this.folger = null;
        this.zMaal = z;
        this.flukt = { p, fra: Math.log(this.z), f, til: Math.log(z), t };
        if (this.rolig) this.land();
    }
    /** Kameraet glir bort til noe som flytter seg, og blir med videre. */
    protected folgMed(hvor: () => Punkt | null, z: number) {
        this.flukt = this.holder = null;
        this.zFart = 0;
        this.zMaal = z;
        this.folger = hvor;
    }
    protected slippFolge() {
        if (!this.folger) return;
        this.folger = null;
        this.zMaal = this.z;
    }
    /** Nærmere eller lenger unna det kameraet følger. */
    protected zoomFolge(faktor: number) {
        this.zMaal = Math.max(this.zMin, Math.min(3, this.zMaal * faktor));
    }
    private folg(dt: number, p: Punkt) {
        const k = this.rolig ? 1 : 1 - Math.exp(-dt * 3.4);
        const { width: w, height: h } = this.lerret;
        const m = this.fraSkjerm(0.5, 0.5);
        this.settUtsnitt(
            this.z * (this.zMaal / this.z) ** k,
            w / 2,
            h / 2,
            m.x + (p.x - m.x) * k,
            m.y + (p.y - m.y) * k
        );
    }
    protected land() {
        const f = this.flukt;
        if (!f) return;
        this.flukt = null;
        this.zFart = 0;
        this.settUtsnitt(this.zMaal, f.t.x, f.t.y, f.p.x, f.p.y);
    }
    private fly(dt: number) {
        const f = this.flukt!;
        let x = Math.log(this.z);
        for (let n = Math.ceil(dt / 0.012), i = 0; i < n; i++) {
            this.zFart += ((f.til - x) * 58 - this.zFart * 15.2) * (dt / n);
            x += this.zFart * (dt / n);
        }
        if (Math.abs(x - f.til) < 0.002 && Math.abs(this.zFart) < 0.03) return this.land();
        const hele = f.til - f.fra;
        const u = Math.abs(hele) < 0.01 ? 1 : (x - f.fra) / hele;
        this.settUtsnitt(
            Math.exp(x),
            f.f.x + (f.t.x - f.f.x) * u,
            f.f.y + (f.t.y - f.f.y) * u,
            f.p.x,
            f.p.y
        );
    }
    /** To fingre endrer avstanden. Sant når noen andre tar seg av det. */
    protected klypet(_faktor: number, _z: number, _midt: Punkt) {
        return false;
    }
    /** Sant når noe annet dekker hele kartet, så det ikke trenger å tegnes. */
    protected get dekket() {
        return false;
    }

    /** Zoomer rundt et punkt i lerretet. Uten punkt: midten av skjermen. */
    zoomMed(faktor: number, p?: Punkt) {
        if (!this.kanZoome) return;
        const q = p ?? { x: this.lerret.width / 2, y: this.lerret.height / 2 };
        this.flukt = null;
        this.zFart = 0;
        const [min, maks] = this.zGrense;
        this.zMaal = Math.max(min, Math.min(maks, this.zMaal * faktor));
        if (this.zMaal < min * 1.04) this.zMaal = min;
        this.anker = {
            sx: q.x,
            sy: q.y,
            x: (q.x - this.ox) / this.skala,
            y: (q.y - this.oy) / this.skala,
        };
    }

    visAlt() {
        this.zoomMed(0.01);
    }

    /** Setter utsnittet så kartpunktet (x, y) ligger på (sx, sy), men aldri utenfor kanten av kartet. */
    private settUtsnitt(z: number, sx: number, sy: number, x: number, y: number) {
        const { skala, ox, oy } = this.kameraVed(z, sx, sy, x, y);
        [this.z, this.skala, this.ox, this.oy] = [z, skala, ox, oy];
        this.perPiksel = this.dpr / skala;
        this.peker = this.fraPx(this.pekerPx);
        this.nyttUtsnitt();
    }
    /** Regner ut kameraet for et utsnitt uten å flytte det. */
    private kameraVed(z: number, sx: number, sy: number, x: number, y: number) {
        const g = this.grunn;
        const s = g.s * z;
        const { width: w, height: h } = this.lerret;
        const fast = this.klem(sx - x * s, sy - y * s, s);
        if (fast) return { skala: s, ox: fast.x, oy: fast.y };
        if (this.zMin < 1) {
            // Feltet eleven kan flytte seg i. Er det mindre enn skjermen, ligger det midt på.
            const hold = (o: number, side: number, i: 0 | 1) => {
                const [a, b, a0, b0] = [
                    this.felt[i],
                    this.felt[i + 2],
                    this.malt[i],
                    this.malt[i + 2],
                ];
                const n =
                    (b - a) * s >= side
                        ? Math.max(side - b * s, Math.min(-a * s, o))
                        : side / 2 - ((a + b) / 2) * s;
                return Math.max(side - b0 * s, Math.min(-a0 * s, n));
            };
            return { skala: s, ox: hold(sx - x * s, w, 0), oy: hold(sy - y * s, h, 1) };
        }
        // Øverst kan kartet dras litt forbi kanten, så byene i nord ikke blir liggende bak kortene
        const luft = Math.min(1, (z - 1) * 2) * 100 * this.dpr;
        const kant = (o: number, o0: number, side: number, ekstra = 0) =>
            Math.max(side - (side - o0) * z, Math.min(o0 * z + ekstra, o));
        return { skala: s, ox: kant(sx - x * s, g.ox, w), oy: kant(sy - y * s, g.oy, h, luft) };
    }

    private fraPx(p: Punkt): Punkt {
        return { x: (p.x - this.ox) / this.skala, y: (p.y - this.oy) / this.skala };
    }

    /** Kartpunktet i en del av skjermen: (0, 0) er øverst til venstre, (1, 1) nederst til høyre. */
    protected fraSkjerm(u: number, v: number) {
        return this.fraPx({ x: u * this.lerret.width, y: v * this.lerret.height });
    }

    private flyttKamera(dt: number) {
        const mot = this.folger?.();
        if (this.folger && !mot) this.slippFolge();
        if (mot) this.folg(dt, mot);
        else if (this.flukt) this.fly(dt);
        else if (this.z !== this.zMaal) {
            const a = this.anker;
            const n = this.z + (this.zMaal - this.z) * (this.rolig ? 1 : Math.min(1, dt * 14));
            this.settUtsnitt(
                Math.abs(n - this.zMaal) < 0.004 ? this.zMaal : n,
                a.sx,
                a.sy,
                a.x,
                a.y
            );
        }
        // Dras en rute mot kanten av skjermen, følger kartet med
        if (this.z > this.zMin && this.ledPeker && !this.holder && !this.klyp && this.kantdrag()) {
            const [p, m] = [this.pekerPx, 56 * this.dpr];
            const fart = (v: number, side: number) =>
                v < m ? 1 - Math.max(0, v) / m : v > side - m ? (side - v) / m - 1 : 0;
            const dx = fart(p.x, this.lerret.width);
            const dy = fart(p.y, this.lerret.height);
            if (dx || dy) {
                const v = 620 * this.dpr * dt;
                this.settUtsnitt(this.z, this.ox + dx * v, this.oy + dy * v, 0, 0);
                this.dra(this.peker);
            }
        }
    }

    private hjul = (e: WheelEvent) => {
        if (!this.kanZoome) return;
        e.preventDefault();
        const d = Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1)));
        // Klyping på en styreflate kommer som hjul med ctrl, i mye mindre steg
        this.zoomMed(Math.exp(-d * (e.ctrlKey ? 0.012 : 0.0022)), this.tilPx(e));
    };

    private klypMidt() {
        const [a, b] = [...this.fingre.values()];
        return {
            avstand: Math.hypot(a.x - b.x, a.y - b.y) || 1,
            x: (a.x + b.x) / 2,
            y: (a.y + b.y) / 2,
        };
    }

    private bilde = (naa: number) => {
        this.raf = requestAnimationFrame(this.bilde);
        const ro = this.iRo();
        if (!ro) this.roFra = this.ur;
        this.maalFart(naa);
        // Annethvert bilde er nok på en treg maskin så lenge kameraet står stille
        this.hopp = this.lett && ro && !this.ledPeker && !this.hopp;
        if (this.hopp) return;
        const dt = (this.dt = Math.max(0, Math.min(0.1, (naa - this.sist) / 1000)));
        this.sist = naa;
        this.ur += dt;
        this.flyttNaa();
        this.flyttKamera(dt);
        if (!this.pause) {
            this.rest += dt * this.fart * this.tempo;
            while (this.rest >= STEG) {
                this.steg(STEG);
                this.rest -= STEG;
            }
        }
        for (const [k, v] of this.sprett) {
            if (v <= dt * 3) this.sprett.delete(k);
            else this.sprett.set(k, v - dt * 3);
        }
        // I fart brukes tegningene som er der. Står kameraet stille, blir alt skarpt i løpet av noen få bilder
        nyttSkjermbilde(this.iRo() ? 5 : 0, 7);
        if (this.maler?.borte) {
            this.maler.dispose();
            this.maler = null;
        }
        const nokkel = this.dekket ? null : this.lagNokkel();
        const c = this.c;
        // I starten ligger det pergament over kartet til karttråden har svart, og så toner det fram
        if (nokkel !== null && this.maler && !this.maler.svar && this.ur < 1.5) {
            this.bestillFoerste();
            this.pergament(1);
            this.slor = 1;
            this.etterBilde();
            return;
        }
        if (nokkel !== null) this.visLag(nokkel);
        else if (!this.dekket) {
            this.tegnKartet();
            this.tegnBunn();
            this.tegnLag();
        }
        if (this.slor === 1) {
            // Kartet er klart. Byer og skip tegnes først i neste bilde
            this.slor = 0.999;
            this.pergament(1);
            return this.etterBilde();
        }
        c.setTransform(this.skala, 0, 0, this.skala, this.ox, this.oy);
        c.lineCap = c.lineJoin = 'round';
        this.tegn();
        this.tegnFlytere(dt);
        if (this.slor > 0) this.pergament((this.slor -= Math.min(dt, 0.05) * 3));
        // Det som tegnes ellers, som ikonene på kortene, skal alltid være skarpt
        nyttSkjermbilde(Infinity);
        this.etterBilde();
    };

    /**
     * Kartet og det som ligger stille på det, ferdig tegnet med god kant rundt skjermen. Når eleven drar
     * eller zoomer, flyttes og strekkes det samme bildet, og det tegnes først på nytt når det trengs.
     */
    private visLag(nokkel: string) {
        const c = this.c;
        const { width: w, height: h } = this.lerret;
        const { kant } = this;
        const [b, t] = [w + kant * 2, h + kant * 2];
        const l = (this.lag ??= {
            l: document.createElement('canvas'),
            bak: document.createElement('canvas'),
            k: '',
            s: 1,
            ox: 0,
            oy: 0,
            igjen: 0,
            utgave: -1,
            tid: -9,
        });
        // Eleven zoomer ofte i flere små rykk. Laget tegnes ikke om mellom dem
        const stille = this.iRo() && this.ur - this.roFra > 0.1;
        const m = this.maler;
        // Uten karttråden må laget også tegnes om når snøen eller tåka endrer seg
        const k = `${nokkel}|${b}x${t}|${m ? '' : this.bunntekst().nokkel}`;
        const dekker = this.dekkes(l, b, t);
        const nytt = l.k !== k || (l.igjen > 0 && this.ur > l.igjen);
        if (m) {
            this.bestillKart(m, b, t, kant, stille);
            const svar = m.svar;
            const god = !!svar && svar.b === b && svar.h === t;
            const ferskt = god && l.utgave !== m.utgave && this.dekkes(kamera(svar), b, t);
            // Ligger alt på plass, er det bare snø eller skarpere fliser som er nytt. Det haster ikke
            const haster = !dekker || svar?.skala !== this.skala || l.s !== this.skala;
            const passer =
                ferskt &&
                (haster ? stille || !dekker || svar.skala === l.s : this.ur - l.tid > 0.35);
            if (nytt || passer) this.tegnLaget(l, k, b, t, kant, god ? svar : null);
        } else {
            const q = this.skala / l.s;
            const greit = dekker && (q === 1 || (!stille && q > 0.4 && q < 2.6));
            if (nytt || !greit) this.tegnLaget(l, k, b, t, kant, null);
        }
        const q = this.skala / l.s;
        const [x, y] = [this.ox - l.ox * q, this.oy - l.oy * q];
        if (m && !this.dekkes(l, b, t)) this.fyllKanten(x, y, b * q, t * q);
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (q === 1) c.drawImage(l.l, Math.round(x), Math.round(y));
        else {
            c.imageSmoothingEnabled = !this.lett;
            c.drawImage(l.l, x, y, b * q, t * q);
            c.imageSmoothingEnabled = true;
        }
    }
    private slor = 0;
    protected pergament(styrke: number) {
        const { c } = this;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = Math.max(0, Math.min(1, styrke));
        c.fillStyle = '#d3c18e';
        c.fillRect(0, 0, c.canvas.width, c.canvas.height);
        c.restore();
    }
    private get kant() {
        return this.ferdig || this.zMin < 1 || this.z > 1 ? Math.round(LAGKANT * this.dpr) : 0;
    }
    private bestillFoerste() {
        const { width: w, height: h } = this.lerret;
        const { kant } = this;
        this.bestillKart(this.maler!, w + kant * 2, h + kant * 2, kant, true);
    }
    /** Dekker et bilde på b x t piksler, tegnet med kameraet `k`, hele skjermen nå? `luft` er ekstra kant. */
    private dekkes(k: Kamera, b: number, t: number, luft = 0, naa: Kamera = this.kameraet) {
        const { width: w, height: h } = this.lerret;
        const q = naa.s / k.s;
        const [x, y] = [naa.ox - k.ox * q, naa.oy - k.oy * q];
        return x < 1 - luft && y < 1 - luft && x + b * q > w - 1 + luft && y + t * q > h - 1 + luft;
    }
    private get kameraet(): Kamera {
        return { s: this.skala, ox: this.ox, oy: this.oy };
    }
    /** Dit kameraet er på vei. Er det inn i en by, trengs det ikke noe nytt kart. */
    private get maalet(): Kamera {
        const [f, a] = [this.flukt, this.anker];
        if (this.zMaal > 4 || this.folger || this.klyp || this.zMaal === this.z)
            return this.kameraet;
        const { skala, ox, oy } = f
            ? this.kameraVed(this.zMaal, f.t.x, f.t.y, f.p.x, f.p.y)
            : this.kameraVed(this.zMaal, a.sx, a.sy, a.x, a.y);
        return { s: skala, ox, oy };
    }
    /** Bestiller kartet dit kameraet skal, så det er klart når det kommer fram. */
    private bestillKart(m: Kartmaler, b: number, t: number, kant: number, stille: boolean) {
        const d = this.driv;
        const dt = Math.max(this.dt, 0.008);
        d.x += ((this.holder ? (this.ox - d.ox) / dt : 0) - d.x) * 0.4;
        d.y += ((this.holder ? (this.oy - d.oy) / dt : 0) - d.y) * 0.4;
        [d.ox, d.oy] = [this.ox, this.oy];
        if (this.zMaal !== this.maalZ) [this.maalZ, this.maalFra] = [this.zMaal, this.ur];
        if (m.opptatt) return;
        const naa = this.maalet;
        const o = m.bestilt;
        const bunn = this.bunntekst();
        const luft = Math.max(0, kant - 120 * this.dpr);
        const likt = !!o && o.b === b && o.h === t && o.nokkel === bunn.nokkel;
        if (likt) {
            const dekker = this.dekkes(kamera(o), b, t, naa.s === o.skala ? luft : 0, naa);
            const skarpt = naa.s === o.skala || (!stille && naa.s < o.skala * 4);
            // Mens eleven zoomer, ventes det til målet har stått stille litt
            const venter = !stille && this.ur - this.maalFra < 0.06;
            if (dekker && (skarpt || venter)) return;
        }
        // Dras kartet fort, legges det mest kant den veien det er på vei
        const foran = (v: number) => {
            const maks = Math.max(0, kant - 60 * this.dpr);
            return Math.round(Math.max(-maks, Math.min(maks, v * 0.35)));
        };
        this.foerBestilling(m);
        m.bestill({
            b,
            h: t,
            skala: naa.s,
            ox: naa.ox + kant + foran(d.x),
            oy: naa.oy + kant + foran(d.y),
            ...bunn,
        });
    }
    /** Siste sjanse til å gi karttråden ny snø eller tåke. */
    protected foerBestilling(_m: Kartmaler) {}

    /** Tegner laget på nytt: kartet fra tråden, eller malt her når `svar` mangler, og så det som ligger på det. */
    private tegnLaget(
        l: NonNullable<Lerret['lag']>,
        k: string,
        b: number,
        t: number,
        kant: number,
        svar: Kartsvar | null
    ) {
        // Det forrige bildet er fortsatt i bruk på skjermen. Derfor tegnes det nye på det andre lerretet
        [l.l, l.bak] = [l.bak, l.l];
        if (l.l.width !== b) l.l.width = b;
        if (l.l.height !== t) l.l.height = t;
        const { c, ox, oy, skala, z, perPiksel } = this;
        this.c = l.l.getContext('2d', { alpha: false })!;
        if (svar) {
            [this.skala, this.ox, this.oy] = [svar.skala, svar.ox, svar.oy];
            this.z = svar.skala / this.grunn.s;
            this.perPiksel = this.dpr / svar.skala;
        } else [this.ox, this.oy] = [ox + kant, oy + kant];
        const ro = this.iRo();
        if (ro) nyttSkjermbilde(this.maler ? 14 : 40);
        if (svar) {
            this.c.setTransform(1, 0, 0, 1, 0, 0);
            this.c.drawImage(svar.bilde, 0, 0);
            this.bordet();
            this.tilKartenheter();
        } else {
            this.tegnKartet(!!this.maler);
            this.tegnBunn();
        }
        this.tegnLag();
        Object.assign(l, { k, s: this.skala, ox: this.ox, oy: this.oy });
        l.utgave = svar ? this.maler!.utgave : 0;
        l.tid = this.ur;
        [this.c, this.ox, this.oy, this.skala, this.z, this.perPiksel] = [
            c,
            ox,
            oy,
            skala,
            z,
            perPiksel,
        ];
        // Fikk ikke alt tid til å bli skarpt, tegnes laget en gang til om litt
        l.igjen = erUskarpt() ? this.ur + 0.25 : 0;
        nyttSkjermbilde(ro ? 5 : 0, 7);
    }
    /** Det nye kartet er ikke kommet ennå, og det gamle dekker ikke hele skjermen. Kanten tegnes grovt. */
    private fyllKanten(x: number, y: number, b: number, t: number) {
        const { c } = this;
        const { width: w, height: h } = this.lerret;
        const [x0, y0] = [Math.max(0, Math.ceil(x) + 1), Math.max(0, Math.ceil(y) + 1)];
        const [x1, y1] = [Math.min(w, Math.floor(x + b) - 1), Math.min(h, Math.floor(y + t) - 1)];
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.beginPath();
        c.rect(0, 0, w, h);
        if (x1 > x0 && y1 > y0) c.rect(x0, y0, x1 - x0, y1 - y0);
        c.clip('evenodd');
        this.tegnKartet(true);
        this.tegnBunn();
        this.tegnLag();
        c.restore();
    }

    /** Står kameraet stille? */
    protected iRo() {
        return (
            !this.flukt &&
            !this.folger &&
            !this.holder &&
            !this.klyp &&
            Math.abs(this.z - this.zMaal) < 1e-6
        );
    }
    /** Tar tida på bildene. Går det tregt lenge, tegnes det enklere resten av økta. */
    private maalFart(naa: number) {
        const m = this.treg;
        const gikk = naa - m.sist;
        m.sist = naa;
        // Fanen var skjult, eller kartet ble malt. Det sier ikke noe om farten
        if (this.lett || gikk > 400 || this.ur < 6) return void (m.bilder = 0);
        if (!m.bilder++) m.fra = naa;
        if (m.bilder < 90) return;
        const snitt = (naa - m.fra) / (m.bilder - 1);
        m.bilder = 0;
        if (snitt < 27) return;
        this.lett = true;
        // Mange punkter på skjermen koster mest
        if (this.dpr > 1 && !this.dekket && this.iRo() && this.z === 1) {
            this.bliVed = this.fraSkjerm(0.5, 0.5);
            this.tilpass();
        }
    }

    /** Over og under kartet ligger bordet, når hele kartet vises på en telefon som står. */
    private bordet() {
        if (this.zMin >= 1) return;
        const c = this.c;
        c.setTransform(this.skala, 0, 0, this.skala, this.ox, this.oy);
        const [x0, y0, x1, y1] = this.malt;
        const [topp, bunn] = [this.felt[1], this.felt[3]];
        c.fillStyle = '#2f1c0d';
        c.fillRect(x0, y0, x1 - x0, topp - y0);
        c.fillRect(x0, bunn, x1 - x0, y1 - bunn);
    }

    /** Selve kartet, i den oppløsningen som passer til zoomen. Etterpå tegnes det i kartenheter. */
    private tegnKartet(grovt = false) {
        const c = this.c;
        c.setTransform(1, 0, 0, 1, 0, 0);
        const st = this.stor;
        if (this.ferdig) {
            this.ferdig.tegn(c, this.skala, this.ox, this.oy, grovt);
            this.bordet();
        } else {
            if (st && (this.z > 1 || this.zMin < 1)) {
                const f = this.skala / st.s;
                if (this.oy > st.oy * f) {
                    c.fillStyle = '#2f1c0d';
                    c.fillRect(0, 0, c.canvas.width, this.oy - st.oy * f + 1);
                }
                c.setTransform(f, 0, 0, f, this.ox - st.ox * f, this.oy - st.oy * f);
                c.drawImage(st.l, 0, 0);
                this.bordet();
            } else c.drawImage(this.bunn, 0, 0);
        }
        this.tilKartenheter();
    }
    private tilKartenheter() {
        this.c.setTransform(this.skala, 0, 0, this.skala, this.ox, this.oy);
        this.c.lineCap = this.c.lineJoin = 'round';
    }

    private tilPx(e: MouseEvent): Punkt {
        const r = this.lerret.getBoundingClientRect();
        const k = this.lerret.width / r.width;
        return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
    }
    private tilKart(e: PointerEvent): Punkt {
        this.pekerPx = this.tilPx(e);
        return this.fraPx(this.pekerPx);
    }

    /** Fra kartet til piksler i lerretet, for det som tegnes i HTML oppå. */
    protected tilSkjerm(p: Punkt): Punkt {
        const k = this.skjerm.w / this.lerret.width;
        return { x: (p.x * this.skala + this.ox) * k, y: (p.y * this.skala + this.oy) * k };
    }

    private ned = (e: PointerEvent) => {
        if (e.button !== 0) return;
        this.flyttNaa();
        this.lerret.setPointerCapture(e.pointerId);
        this.fingre.set(e.pointerId, this.tilPx(e));
        if (this.kanZoome && this.fingre.size === 2) {
            this.avbrytTrykk();
            this.ledPeker = false;
            this.holder = null;
            this.klyp = { avstand: this.klypMidt().avstand, z: this.z };
            const m = this.klypMidt();
            this.anker = { sx: m.x, sy: m.y, ...this.fraPx(m) };
            return;
        }
        if (this.fingre.size > 1) return;
        this.peker = this.tilKart(e);
        this.ledPeker = true;
        this.trykk(this.peker);
        if (this.z > this.zMin && !this.folger && !this.harTak()) {
            this.holder = this.peker;
            this.zMaal = this.z;
            this.lerret.style.cursor = 'grabbing';
        }
    };
    private flytt = (e: PointerEvent) => {
        if (this.fingre.has(e.pointerId)) this.fingre.set(e.pointerId, this.tilPx(e));
        if (this.klyp) {
            if (this.fingre.size < 2) return;
            const m = this.klypMidt();
            const faktor = m.avstand / this.klyp.avstand;
            const [min, maks] = this.zGrense;
            const z = Math.max(min, Math.min(maks, this.klyp.z * faktor));
            if (this.klypet(faktor, z, m)) return;
            this.flukt = null;
            this.zMaal = z;
            this.settUtsnitt(z, m.x, m.y, this.anker.x, this.anker.y);
            return;
        }
        this.peker = this.tilKart(e);
        this.flyttet = true;
    };
    private flyttNaa() {
        if (!this.flyttet) return;
        this.flyttet = false;
        if (this.holder) {
            const p = this.pekerPx;
            this.settUtsnitt(this.z, p.x, p.y, this.holder.x, this.holder.y);
            return;
        }
        this.dra(this.peker);
    }
    private ut = () => {
        this.flyttet = false;
        if (!this.ledPeker) this.forlot();
    };
    private opp = (e: PointerEvent) => {
        this.fingre.delete(e.pointerId);
        if (this.klyp) {
            // Klypet er over først når begge fingrene er borte, så den siste ikke tegner en rute
            if (!this.fingre.size) this.klyp = null;
            if (this.zMaal < this.zMin * 1.04) this.visAlt();
            return;
        }
        if (!this.ledPeker) return;
        this.flyttNaa();
        this.ledPeker = false;
        this.peker = this.tilKart(e);
        if (this.holder) {
            this.holder = null;
            this.lerret.style.cursor = 'default';
        }
        this.slipp(this.peker);
    };

    protected flyt(x: number, y: number, tekst: string, farge: string) {
        // Kommer to beløp på samme sted rett etter hverandre, legges de sammen i stedet for oppå hverandre
        const samme = this.flytere.find((f) => Math.hypot(f.x - x, f.y - y) < 12 && f.t < 0.8);
        const tall = /^\+\d+$/;
        if (samme && tall.test(tekst) && tall.test(samme.tekst))
            samme.tekst = `+${+samme.tekst + +tekst}`;
        else this.flytere.push({ x, y, tekst, farge, t: 0 });
    }

    /** Størrelsen på beløpene som stiger opp fra byene. */
    protected get flytst() {
        return 1;
    }
    private tegnFlytere(dt: number) {
        for (const f of this.flytere) {
            f.t += dt;
            this.c.globalAlpha = Math.max(0, Math.min(1, (1.3 - f.t) * 2));
            const s = this.flytst;
            this.c.save();
            this.c.translate(f.x, f.y - f.t * 30 * s);
            this.c.scale(s, s);
            this.tekstbilde(f.tekst, 0, 0, 22, this.skala * s, f.farge);
            this.c.restore();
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

    /** Tekst som vises i mange bilder på rad, som et ferdig bilde. `px` er piksler per enhet akkurat nå. */
    protected tekstbilde(
        t: string,
        x: number,
        y: number,
        str: number,
        px: number,
        farge = BLEKK,
        kant = '#fffdf6'
    ) {
        const { c } = this;
        c.save();
        c.translate(x, y);
        const mal = (k: CanvasRenderingContext2D) => {
            this.c = k;
            this.tekst(t, 0, 0, str, farge, 800, kant);
            this.c = c;
        };
        const halv = (t.length * 0.36 + 0.4) * str;
        bilde(c, `t-${t}-${str}-${farge}-${kant}`, halv, px, mal, str * 0.8);
        c.restore();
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
