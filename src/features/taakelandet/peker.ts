// Har eleven mus eller bare trackpad? Nettleseren sier det ikke, men hjulet røper det: ei mus ruller i faste
// hakk, og to fingre glir. Gjetter vi feil, kan eleven velge selv under «Slik styrer du».

const VALG = 'taakelandet:peker';
export type Peker = 'mus' | 'trackpad';
export const hentPeker = (): Peker | null => {
    try {
        const v = localStorage.getItem(VALG);
        return v === 'mus' || v === 'trackpad' ? v : null;
    } catch {
        return null;
    }
};
export const lagrePeker = (v: Peker) => {
    try {
        localStorage.setItem(VALG, v);
    } catch {
        // Sperret. Da gjelder valget bare nå.
    }
};
export const erMac = () => /Mac/.test(navigator.userAgent);
/** Før eleven har rørt noe: en Chromebook har nesten alltid bare trackpad. */
export const gjettPeker = (): Peker => (/CrOS/.test(navigator.userAgent) ? 'trackpad' : 'mus');

export type Hjul = Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode' | 'timeStamp'> & {
    wheelDeltaX?: number;
    wheelDeltaY?: number;
};
/** Ett hakk på et musehjul. */
const HAKK = 120;
/** Så lenge kan det gå mellom to meldinger i samme bevegelse, i millisekunder. */
const SAMME = 250;
/** Glir dette, eller går det i hakk? */
export const glir = (e: Hjul, mac = false) => {
    // Må leses først. Ellers later Firefox som om hjulet også glir.
    if (e.deltaMode) return false;
    if (e.deltaX && e.deltaY) return true;
    // En mus på Mac ruller ujevnt, med mange desimaler.
    if (mac && !Number.isInteger(e.deltaY)) return false;
    const w = (e.deltaX ? e.wheelDeltaX : e.wheelDeltaY) ?? 0;
    return w % HAKK !== 0;
};
/** Følger med på hjulet og svarer hva det kommer fra. Ett hakk kan være et uhell, så musa må vise seg to ganger. */
export class Hjulvakt {
    private glei = -1e9;
    private hakk = 0;
    /** Kom denne meldingen fra to fingre? */
    fingre(e: Hjul, mac = false) {
        if (glir(e, mac)) {
            this.glei = e.timeStamp;
            this.hakk = 0;
            return true;
        }
        // Midt i en bevegelse kan tallet tilfeldigvis passe med et hakk.
        if (e.timeStamp - this.glei < SAMME) {
            this.glei = e.timeStamp;
            return true;
        }
        this.hakk++;
        return false;
    }
    get erMus() {
        return this.hakk > 1;
    }
}
/** Går fingrene nesten rett bortover, skal ikke blikket gli opp eller ned også. */
export const rettUt = (x: number, y: number): [number, number] =>
    Math.abs(y) < Math.abs(x) * 0.45 ? [x, 0] : Math.abs(x) < Math.abs(y) * 0.3 ? [0, y] : [x, y];
