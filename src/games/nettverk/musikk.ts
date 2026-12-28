// En rolig lutt i bakgrunnen: korte vers med lange pauser, så den ikke blir masete.
import { type ArcadeSynth } from '../../components/microgames/arcade/synth';

const NOKKEL = 'nettverk-musikk';
/** Halvtoner over grunntonen, i dorisk. null er en pause. */
const VERS: (number | null)[][] = [
    [0, 3, 5, 7, null, 5, 3, 2, 0, null, null, null],
    [7, 10, 9, 7, 5, null, 7, 3, null, 2, 0, null],
    [0, 2, 3, 5, 3, 2, -2, null, 0, null, null, null],
    [7, 5, 3, 5, 2, 3, 0, null, -2, 0, null, null],
];
const BASS = [-12, -14, -9, -12];

export class Musikk {
    paa = true;
    private vers = 0;
    private tone = 0;
    private neste = 4;

    constructor() {
        try {
            this.paa = localStorage.getItem(NOKKEL) !== 'av';
        } catch {
            // Uten lagring er musikken på
        }
    }
    bytt() {
        this.paa = !this.paa;
        try {
            localStorage.setItem(NOKKEL, this.paa ? 'paa' : 'av');
        } catch {
            // Valget gjelder bare til siden lukkes
        }
    }
    /** `ur` er sekunder siden start. Om vinteren går det saktere og litt dypere. */
    steg(ur: number, lyd: ArcadeSynth, vinter: boolean) {
        if (!this.paa || ur < this.neste) return;
        const v = VERS[this.vers % VERS.length];
        const f = (n: number) => (vinter ? 247 : 294) * 2 ** (n / 12);
        const n = v[this.tone];
        if (n !== null) lyd.tone(f(n), f(n), 0.75, 'triangle', 0.028);
        if (this.tone % 6 === 0) {
            const b = f(BASS[(this.vers + this.tone / 6) % BASS.length]);
            lyd.tone(b, b, 1.4, 'sine', 0.035);
        }
        this.tone++;
        this.neste = ur + (vinter ? 0.5 : 0.42);
        if (this.tone < v.length) return;
        this.tone = 0;
        this.vers++;
        // Etter to vers får øret hvile
        if (this.vers % 2 === 0) this.neste = ur + 11;
    }
}
