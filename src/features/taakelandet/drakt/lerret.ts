// Alt i drakta tegnes i kode, på små lerreter. Her er det alle tegningene bruker.

export type G = CanvasRenderingContext2D;
export type Punkt = [number, number];
export type Sti = (t: number) => Punkt;
/** Hvor skarpt det tegnes. Over to ser ingen forskjell, og det koster bare minne. */
export const skarphet = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1));
export const lerret = (b: number, h: number, tegn: (g: G) => void, skala = skarphet()) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(b * skala));
    c.height = Math.max(1, Math.round(h * skala));
    const g = c.getContext('2d')!;
    g.scale(skala, skala);
    g.lineCap = g.lineJoin = 'round';
    tegn(g);
    return c;
};
/** Samme frø gir samme strek hver gang. */
export const terning = (fro: number) => () => (fro = (fro * 16807) % 2147483647) / 2147483647;
/** Adressen til et lerret som bilde. Blob, så teksten i stilen blir kort. */
export const adresse = (c: HTMLCanvasElement) =>
    new Promise<string>((ut) => c.toBlob((b) => ut(b ? URL.createObjectURL(b) : '')));
export const bez =
    (...q: Punkt[]): Sti =>
    (t) => {
        let l = q;
        while (l.length > 1)
            l = l
                .slice(1)
                .map((v, i): Punkt => [
                    l[i][0] + (v[0] - l[i][0]) * t,
                    l[i][1] + (v[1] - l[i][1]) * t,
                ]);
        return l[0];
    };
export const flate = (g: G, p: readonly (readonly [number, number])[], f: string) => {
    g.fillStyle = f;
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.fill();
};
export const prikk = (g: G, x: number, y: number, r: number, f: string) => {
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
};
/** Legger en myk, mørk skygge bak strekene, så de kan leses både mot snø og mot natt. */
export const medSkygge = (b: number, h: number, tegn: (g: G) => void, sterk = 5) => {
    const strek = lerret(b, h, tegn),
        s = skarphet();
    return lerret(b, h, (g) => {
        g.shadowColor = 'rgba(16,11,17,0.85)';
        g.shadowBlur = sterk * s;
        g.shadowOffsetY = 0.7 * s;
        g.drawImage(strek, 0, 0, b, h);
        g.shadowBlur = sterk * 0.35 * s;
        g.drawImage(strek, 0, 0, b, h);
    });
};
const ko: (() => void)[] = [];
let gaar = false;
const neste = () => {
    const t = performance.now();
    gaar = true;
    try {
        // Små ting går fort, så da rekker vi flere i det samme bildet.
        do ko.shift()?.();
        while (ko.length && performance.now() - t < 5);
    } finally {
        gaar = ko.length > 0;
        if (gaar) requestAnimationFrame(neste);
    }
};
/** Tegner litt i hvert bilde, så et vindu kan åpne uten å vente på tegningene i det. `forst` går foran køen. */
export const etterTur = (f: () => void, forst = false) => {
    if (forst) ko.unshift(f);
    else ko.push(f);
    if (!gaar) requestAnimationFrame(neste);
    gaar = true;
};
/** Punkter skrevet kort: '3,4 5,6'. Kan flyttes til et sted på tegningen. */
export const pkt = (s: string, x = 0, y = 0) =>
    s.split(' ').map((q): Punkt => {
        const [a, b] = q.split(',');
        return [x + +a, y + +b];
    });
