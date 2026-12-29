// Bestiller byer fra maletråden. Finnes ikke den, som i en gammel nettleser, males de her i små biter.
import type { P } from '../byPlan';
import type { Flate } from '../byTegn';
import { nyttLerret } from '../flate';
import { malFlekk } from '../sildTegn';
import { Bybilde, type Byutseende, flater, type Hus } from './storbyTegn';

/** Det spillet ber maletråden om. */
export interface Byord {
    nr: number;
    id: string;
    px: number;
    utseende: Byutseende;
    /** Så mange hus som kan komme eller gå. Uten tall males hele byen. */
    voks?: number;
}
export interface Flekk {
    x: number;
    y: number;
    l: ImageBitmap | null;
    vinter: ImageBitmap | null;
}
export interface Nytt {
    p: Hus;
    ny: boolean;
}
export interface Bysvar {
    nr: number;
    hele: {
        l: ImageBitmap;
        vinter: ImageBitmap;
        utenom: ImageBitmap;
        hus: Hus[];
        dyr: P[];
    } | null;
    flekker: Flekk[];
    nye: Nytt[];
    antall: number;
    stein: number;
    tomter: number;
    mur: number;
}

/** En malt by, enten den kommer fra maletråden eller er malt her. */
export interface Bymaleri {
    readonly id: string;
    readonly l: CanvasImageSource;
    /** Den samme byen med snø, skumring og lys i vinduene. */
    readonly vinter: CanvasImageSource;
    /** Landet og vannet et stykke utenfor kartet, grovt malt. */
    readonly utenom: CanvasImageSource;
    readonly u: Flate;
    readonly vidde: Flate;
    readonly hus: Hus[];
    readonly antall: number;
    readonly dyr: P[];
    readonly ferdig: boolean;
    /** Teller opp hver gang noe i byen er malt på nytt. */
    readonly utgave: number;
    /** Skalaen på skjermen da byen ble malt. */
    skala: number;
    /** Maler litt, eller venter på maletråden. Sant når byen er ferdig. */
    steg: () => boolean;
    /** Lar byen vokse mot slik den skal se ut. Gir null når den er der. */
    voks: (ut: Byutseende, antall: number) => Nytt[] | null;
}

let traad: Worker | null | undefined;
const venter = new Map<number, Fjernby>();
let sisteNr = 0;

function hentTraad() {
    if (traad !== undefined) return traad;
    traad = null;
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return traad;
    try {
        // Eldre Safari har OffscreenCanvas, men kan ikke tegne på det
        if (!new OffscreenCanvas(1, 1).getContext('2d')) return traad;
        const w = new Worker(new URL('./bymaler.worker.ts', import.meta.url), { type: 'module' });
        w.onmessage = ({ data }: MessageEvent<Bysvar>) => venter.get(data.nr)?.motta(data);
        w.onerror = () => {
            // Tråden kom aldri i gang. Byene males her i stedet
            traad = null;
            for (const b of venter.values()) b.traadBorte();
            venter.clear();
        };
        traad = w;
    } catch {
        traad = null;
    }
    return traad;
}

class Fjernby implements Bymaleri {
    l: CanvasImageSource;
    vinter: CanvasImageSource;
    utenom: CanvasImageSource;
    readonly u: Flate;
    readonly vidde: Flate;
    hus: Hus[] = [];
    dyr: P[] = [];
    antall = 0;
    stein = 0;
    ferdig = false;
    utgave = 0;
    skala = 0;
    readonly id: string;
    /** Tråden falt ut. */
    borte = false;
    private tomter = 0;
    private mur = 0;
    private readonly nr = ++sisteNr;
    private readonly px: number;
    private vokser = false;
    private nye: Nytt[] = [];

    constructor(id: string, px: number, utseende: Byutseende) {
        [this.id, this.px] = [id, px];
        const f = flater(id);
        [this.u, this.vidde] = [f.u, f.vidde];
        this.l = this.vinter = this.utenom = nyttLerret(1, 1);
        venter.set(this.nr, this);
        this.send({ nr: this.nr, id, px, utseende });
    }
    private send(ord: Byord) {
        traad?.postMessage(ord);
    }
    traadBorte() {
        this.borte = true;
    }
    steg() {
        return this.ferdig;
    }
    /** Byen er ute av minnet. */
    glem() {
        venter.delete(this.nr);
        for (const b of [this.l, this.vinter, this.utenom]) if (b instanceof ImageBitmap) b.close();
    }
    motta({ hele, flekker, nye, antall, stein, tomter, mur }: Bysvar) {
        if (hele) {
            for (const b of [this.l, this.vinter, this.utenom])
                if (b instanceof ImageBitmap) b.close();
            Object.assign(this, hele);
            this.ferdig = true;
        }
        for (const f of flekker) {
            this.l = this.lapp(this.l, f.l, f);
            this.vinter = this.lapp(this.vinter, f.vinter, f);
        }
        Object.assign(this, { antall, stein, tomter, mur });
        this.nye.push(...nye);
        this.vokser = false;
        this.utgave++;
    }
    /** Legger en ny flekk inn i bildet. Første gang gjøres bildet om til et lerret. */
    private lapp(paa: CanvasImageSource, ny: ImageBitmap | null, { x, y }: Flekk) {
        if (!ny) return paa;
        let l = paa as HTMLCanvasElement | ImageBitmap;
        if (l instanceof ImageBitmap) {
            const k = nyttLerret(l.width, l.height);
            k.getContext('2d')!.drawImage(l, 0, 0);
            l.close();
            l = k;
        }
        const c = l.getContext('2d')!;
        c.clearRect(x, y, ny.width, ny.height);
        c.drawImage(ny, x, y);
        ny.close();
        return l;
    }
    voks(ut: Byutseende, antall: number) {
        if (!this.ferdig) return null;
        const nye = this.nye.splice(0);
        if (nye.length) return nye;
        if (this.vokser) return [];
        const a = Math.round(this.hus.length * Math.min(1, ut.hus));
        const s = Math.round(a * Math.min(1, ut.stein));
        if (
            a === this.antall &&
            s === this.stein &&
            ut.tomter === this.tomter &&
            ut.mur === this.mur
        )
            return null;
        this.vokser = true;
        this.send({ nr: this.nr, id: this.id, px: this.px, utseende: ut, voks: antall });
        return [];
    }
}

let kant: HTMLCanvasElement | null = null;
export function nyttBymaleri(id: string, px: number, ut: Byutseende): Bymaleri {
    return hentTraad() ? new Fjernby(id, px, ut) : new Bybilde(id, px, ut, (kant ??= malFlekk()));
}
/** Males byen i maletråden? */
export const erFjern = (b: Bymaleri) => b instanceof Fjernby;
/** Falt maletråden ut mens byen ventet? Da må den bestilles på nytt. */
export const erBorte = (b: Bymaleri) => b instanceof Fjernby && b.borte;
export const glemBymaleri = (b: Bymaleri) => void (b instanceof Fjernby && b.glem());
