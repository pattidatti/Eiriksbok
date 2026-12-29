// Det store kartet ligger ferdig malt i fliser, så elevens maskin slipper å male det.
// Lages av scripts/nettverk-kartbilder.mjs når kartet eller tegningene er endret.

export const FERDIG = {
    /** Venstre, topp, høyre og bunn i kartenheter. */
    felt: [-400, -300, 3100, 2820],
    /** Piksler per kartenhet i flisene. */
    skala: 1,
    /** Så stor er hver flis, i kartenheter. */
    flis: 700,
    /** Så mye mindre er oversikten, som kommer først og brukes når hele kartet vises. */
    oversikt: 0.4,
};

/** Feltet snøen dekker: hele kartet og litt til. */
export const vinterfelt = (kart: { bredde: number; hoyde: number }) => ({
    x: -450,
    y: -350,
    b: kart.bredde + 900,
    h: kart.hoyde + 700,
});

const adresser = import.meta.glob<string>('./kart/verden/*.webp', {
    query: '?url',
    import: 'default',
    eager: true,
});
const bilder = new Map<string, ImageBitmap>();
const paaVei = new Map<string, Promise<ImageBitmap | null>>();
/** Så mange fliser hentes samtidig, så nettet i klasserommet ikke blir fullt. */
const SAMTIDIG = 3;

/** Henter en flis, oversikten eller snøen. Nettleseren pakker den ut utenfor spillets egen tråd. */
export function hentKartbilde(navn: string): Promise<ImageBitmap | null> {
    const venter = paaVei.get(navn);
    if (venter) return venter;
    const hent = async () => {
        const url = adresser[`./kart/verden/${navn}.webp`];
        for (let i = 0; i < 5; i++) {
            try {
                const svar = await fetch(url);
                if (!svar.ok) throw new Error(String(svar.status));
                const b = await createImageBitmap(await svar.blob());
                bilder.set(navn, b);
                return b;
            } catch {
                // Nettet falt ut. Oversikten vises så lenge
                await new Promise((f) => setTimeout(f, 1500 * (i + 1)));
            }
        }
        paaVei.delete(navn);
        return null;
    };
    const p = hent();
    paaVei.set(navn, p);
    return p;
}

type C = CanvasRenderingContext2D;

/** Tegner det ferdige kartet og henter flisene rundt det eleven ser. */
export class Ferdigkart {
    private henter = 0;
    /** Så mange bilder manglet sist kartet ble tegnet. */
    mangler = 0;
    private vent: ReturnType<typeof setTimeout> | undefined;
    private readonly nytt: () => void;
    /** `nytt` kalles når en ny flis er kommet, så kartet kan tegnes om. */
    constructor(nytt: () => void) {
        this.nytt = nytt;
        void hentKartbilde('oversikt').then(nytt);
    }
    /** `skala`, `ox` og `oy` er kameraet: piksler per kartenhet, og hvor kartets nullpunkt ligger. `grovt` bruker bare oversikten. */
    tegn(c: C, skala: number, ox: number, oy: number, grovt = false) {
        const { felt, flis, oversikt } = FERDIG;
        const { width: b, height: h } = c.canvas;
        const [x0, y0, x1, y1] = felt;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = '#dec796';
        c.fillRect(0, 0, b, h);
        // Hele piksler, så det ikke blir en strek der to fliser møtes
        const px = (x: number) => Math.round(ox + x * skala);
        const py = (y: number) => Math.round(oy + y * skala);
        const kol = (x: number) =>
            Math.max(0, Math.min(Math.ceil((x1 - x0) / flis) - 1, Math.floor((x - x0) / flis)));
        const rad = (y: number) =>
            Math.max(0, Math.min(Math.ceil((y1 - y0) / flis) - 1, Math.floor((y - y0) / flis)));
        const [i0, i1] = [kol(-ox / skala), kol((b - ox) / skala)];
        const [j0, j1] = [rad(-oy / skala), rad((h - oy) / skala)];
        this.mangler = 0;
        const fin = !grovt && skala > oversikt * 1.15;
        const her: { navn: string; i: number; j: number; bilde?: ImageBitmap }[] = [];
        for (let j = j0; j <= j1; j++)
            for (let i = i0; i <= i1; i++)
                her.push({ navn: `${i}-${j}`, i, j, bilde: bilder.get(`${i}-${j}`) });
        const liten = bilder.get('oversikt');
        this.mangler = fin ? her.filter((f) => !f.bilde).length : liten ? 0 : 1;
        if (liten && (!fin || her.some((f) => !f.bilde)))
            c.drawImage(liten, px(x0), py(y0), px(x1) - px(x0), py(y1) - py(y0));
        if (!fin) return;
        for (const { i, j, bilde } of her) {
            if (!bilde) continue;
            const [a, e] = [x0 + i * flis, y0 + j * flis];
            const [x, y] = [px(a), py(e)];
            c.drawImage(
                bilde,
                x,
                y,
                px(Math.min(x1, a + flis)) - x,
                py(Math.min(y1, e + flis)) - y
            );
        }
        this.hent(her.filter((f) => !f.bilde && !paaVei.has(f.navn)).map((f) => f.navn));
    }
    /** Henter de som mangler, noen få om gangen. Resten kommer når kartet tegnes neste gang. */
    private hent(navn: string[]) {
        for (const n of navn) {
            if (this.henter >= SAMTIDIG) return;
            this.henter++;
            void hentKartbilde(n).then(() => {
                this.henter--;
                // Kommer det flere tett, tegnes kartet om én gang for alle
                clearTimeout(this.vent);
                this.vent = setTimeout(this.nytt, 90);
            });
        }
    }
}
