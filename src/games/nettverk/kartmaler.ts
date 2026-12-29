// Ber karttråden om kartet i den størrelsen skjermen trenger. Å skalere hele kartet tar tid, og
// slik merker ikke eleven det. Finnes ikke tråden, gir `lagKartmaler` null, og spillet tegner kartet selv.

/** Det karttråden får beskjed om. */
export type Kartord =
    | ({ slag: 'tegn' } & Bestilling)
    /** Et kart som er malt i spillet. Uten det brukes det ferdige kartet over verdenen. */
    | { slag: 'kilde'; bilde: ImageBitmap; s: number; ox: number; oy: number }
    /** Snøen eller tåka, og feltet på kartet den dekker. Uten bilde hentes den ferdige snøen. */
    | { slag: 'snoe' | 'taake'; bilde: ImageBitmap | null; felt: Felt };

export interface Felt {
    x: number;
    y: number;
    b: number;
    h: number;
}
export interface Bestilling {
    nr: number;
    /** Størrelsen på bildet i piksler. */
    b: number;
    h: number;
    /** Kameraet: piksler per kartenhet, og hvor kartets nullpunkt ligger i bildet. */
    skala: number;
    ox: number;
    oy: number;
    /** Hvor tett snøen og tåka ligger, fra 0 til 1. */
    snoe: number;
    taake: number;
    /** Endres når snøen eller tåka ser annerledes ut. */
    nokkel: string;
}
export type Kartsvar = Bestilling & { bilde: ImageBitmap };

export class Kartmaler {
    /** Det siste kartet som er kommet. `utgave` teller opp hver gang. */
    svar: Kartsvar | null = null;
    utgave = 0;
    /** Det siste spillet ba om. */
    bestilt: Bestilling | null = null;
    opptatt = false;
    /** Tråden falt ut, så spillet må tegne kartet selv. */
    borte = false;
    private nr = 0;
    /** Svar til og med dette nummeret gjelder et kart som er byttet ut. */
    private gammelt = 0;
    private readonly traad: Worker;

    constructor(traad: Worker) {
        this.traad = traad;
        traad.onmessage = ({ data }: MessageEvent<Kartsvar>) => {
            if (data.nr <= this.gammelt) return data.bilde.close();
            if (data.nr === this.nr) this.opptatt = false;
            this.svar?.bilde.close();
            this.svar = data;
            this.utgave++;
        };
        traad.onerror = () => {
            this.borte = true;
        };
    }
    send(ord: Kartord) {
        const gi = 'bilde' in ord && ord.bilde ? [ord.bilde] : [];
        this.traad.postMessage(ord, gi);
    }
    bestill(o: Omit<Bestilling, 'nr'>) {
        this.bestilt = { ...o, nr: ++this.nr };
        this.opptatt = true;
        this.send({ slag: 'tegn', ...this.bestilt });
    }
    /** Et kart som er malt i spillet, skal skaleres heretter. */
    nyKilde({ l, s, ox, oy }: { l: HTMLCanvasElement; s: number; ox: number; oy: number }) {
        this.glem();
        const nr = ++this.kildenr;
        this.opptatt = true;
        void createImageBitmap(l).then((bilde) => {
            if (nr !== this.kildenr) return bilde.close();
            this.send({ slag: 'kilde', bilde, s, ox, oy });
            this.opptatt = false;
        });
    }
    private kildenr = 0;
    /** Kartet er byttet, så det som er bestilt og mottatt, gjelder ikke lenger. */
    private glem() {
        this.svar?.bilde.close();
        this.svar = this.bestilt = null;
        this.opptatt = false;
        this.gammelt = this.nr;
    }
    dispose() {
        this.traad.terminate();
        this.svar?.bilde.close();
        this.svar = null;
    }
}

export function lagKartmaler(): Kartmaler | null {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return null;
    try {
        // Eldre Safari har OffscreenCanvas, men kan ikke tegne på det
        if (!new OffscreenCanvas(1, 1).getContext('2d')) return null;
        return new Kartmaler(
            new Worker(new URL('./kartmaler.worker.ts', import.meta.url), { type: 'module' })
        );
    } catch {
        return null;
    }
}
