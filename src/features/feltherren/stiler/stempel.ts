// Ferdigtegnede figurer. Hver figur males én gang i riktig størrelse og stemples siden.

export interface Stempel {
    bilde: HTMLCanvasElement;
    x: number;
    y: number;
    b: number;
    h: number;
}

/** Venstre, topp, høyre og bunn i kartenheter, målt fra punktet figuren står på. */
export type Ramme = [number, number, number, number];

export class Stempler {
    private skala = 0;
    private lager = new Map<string, Stempel>();

    /** Piksler per kartenhet på skjermen. Endrer den seg, males figurene på nytt. */
    settSkala(skala: number) {
        if (Math.abs(skala - this.skala) < 0.01) return;
        this.skala = skala;
        this.lager.clear();
    }

    hent(nokkel: string, ramme: Ramme, mal: (c: CanvasRenderingContext2D) => void): Stempel {
        let s = this.lager.get(nokkel);
        if (!s) {
            // Dobbel oppløsning, så figurene er skarpe også mellom to piksler.
            const px = Math.max(1, this.skala) * 2;
            const [x, y, x2, y2] = ramme;
            const bilde = document.createElement('canvas');
            bilde.width = Math.ceil((x2 - x) * px);
            bilde.height = Math.ceil((y2 - y) * px);
            const c = bilde.getContext('2d')!;
            c.scale(px, px);
            c.translate(-x, -y);
            c.lineJoin = 'round';
            c.lineCap = 'round';
            mal(c);
            s = { bilde, x, y, b: bilde.width / px, h: bilde.height / px };
            this.lager.set(nokkel, s);
        }
        return s;
    }
}

export const stemple = (ctx: CanvasRenderingContext2D, s: Stempel, x: number, y: number) =>
    ctx.drawImage(s.bilde, x + s.x, y + s.y, s.b, s.h);
