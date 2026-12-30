// Trekantene i en bit av bakken. Der bakken er flat og har én farge, holder det med noen få store. Punktene er de
// samme, så ingenting flytter seg. Bare de som ikke gjør noen forskjell, hoppes over.

/** Så store ruter kan slås sammen, i antall små ruter bortover. Bitene er 24 eller 32 ruter brede. */
const STORST = 8;

/**
 * `holder(i, j, k)` svarer på om ruta fra (i, j) med `k` små ruter bortover kan være to trekanter.
 * Svarer med punktene i trekantene, og punktene langs kanten som er i bruk, i samme rekkefølge som `kant`.
 * En stor rute ved siden av en liten får trekanter ut til hvert punkt på den felles kanten. Da blir det aldri hull.
 */
export const bakkenett = (n: number, holder: (i: number, j: number, k: number) => boolean) => {
    const m = n + 1,
        ruter: number[] = [],
        brukt = new Uint8Array(m * m),
        del = (i: number, j: number, k: number) => {
            if (k > 1 && !holder(i, j, k)) {
                const h = k / 2;
                del(i, j, h);
                del(i + h, j, h);
                del(i, j + h, h);
                del(i + h, j + h, h);
                return;
            }
            const a = j * m + i;
            ruter.push(a, k);
            brukt[a] = brukt[a + k] = brukt[a + k * m] = brukt[a + k * m + k] = 1;
        };
    for (let j = 0; j < n; j += STORST) for (let i = 0; i < n; i += STORST) del(i, j, STORST);
    const ix: number[] = [],
        rundt: number[] = [];
    for (let r = 0; r < ruter.length; r += 2) {
        const a = ruter[r],
            k = ruter[r + 1],
            b = a + k,
            c = a + k * m,
            d = c + k;
        rundt.length = 0;
        for (let q = 0; q < k; q++) if (brukt[a + q * m]) rundt.push(a + q * m);
        for (let q = 0; q < k; q++) if (brukt[c + q]) rundt.push(c + q);
        for (let q = 0; q < k; q++) if (brukt[d - q * m]) rundt.push(d - q * m);
        for (let q = 0; q < k; q++) if (brukt[b - q]) rundt.push(b - q);
        // Samme diagonal som bakke() i kart.ts, ellers ville føttene sunket ned.
        if (rundt.length === 4) ix.push(a, c, b, b, c, d);
        else {
            const midt = a + (k / 2) * (m + 1);
            rundt.forEach((p, i) => ix.push(midt, p, rundt[(i + 1) % rundt.length]));
        }
    }
    return { ix, brukt };
};
