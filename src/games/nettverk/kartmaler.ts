// Ber karttråden om kartet i den størrelsen skjermen trenger. Å skalere hele kartet tar tid, og
// slik merker ikke eleven det. Finnes ikke tråden, gir `lagKartmaler` null, og spillet tegner kartet selv.

/** Det karttråden får beskjed om. */
export type Kartord =
    | ({ slag: 'tegn' } & Bestilling)
    /** Tåka, og feltet på kartet den dekker. */
    | { slag: 'taake'; bilde: ImageBitmap; felt: Felt }
    /** Feltet snøen dekker. Bildet av den er malt ferdig. */
    | { slag: 'snoe'; felt: Felt };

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
    private readonly traad: Worker;

    constructor(traad: Worker) {
        this.traad = traad;
        traad.onmessage = ({ data }: MessageEvent<Kartsvar>) => {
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
        const gi = 'bilde' in ord ? [ord.bilde] : [];
        this.traad.postMessage(ord, gi);
    }
    bestill(o: Omit<Bestilling, 'nr'>) {
        this.bestilt = { ...o, nr: ++this.nr };
        this.opptatt = true;
        this.send({ slag: 'tegn', ...this.bestilt });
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
