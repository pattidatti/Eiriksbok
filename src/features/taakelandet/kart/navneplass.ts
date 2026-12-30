// Hvor navnene på kartet får stå. To skrifter oppå hverandre kan ingen lese, så hvert navn leter etter en
// ledig plass ved siden av det det hører til. Bare regning, så det kan prøves uten å tegne.

/** Venstre, topp, høyre og bunn på skjermen, i piksler. */
export type Boks = [x0: number, y0: number, x1: number, y1: number];

export const ledig = (l: Boks[], [a, b, c, d]: Boks) =>
    !l.some((k) => a < k[2] && c > k[0] && b < k[3] && d > k[1]);
/** Hvor mye av en tekst som ligger oppå noe annet. */
export const dekket = (l: Boks[], [a, b, c, d]: Boks) =>
    l.reduce(
        (n, k) =>
            n +
            Math.max(0, Math.min(c, k[2]) - Math.max(a, k[0])) *
                Math.max(0, Math.min(d, k[3]) - Math.max(b, k[1])),
        0
    );
/** Navnet på en landsdel: hvor bokstavene står langs buen når midten er i (0, 0). */
export const bokstavene = (bredder: number[], st: number, vri: number, bue: number) => {
    const luft = st * 0.32,
        hel = bredder.reduce((a, b) => a + b + luft, 0) - luft,
        c = Math.cos(vri),
        n = Math.sin(vri);
    let p = -hel / 2;
    return bredder.map((b) => {
        const m = p + b / 2,
            u = m / hel,
            y = bue * hel * 0.25 * (u * u * 4 - 1);
        p += b + luft;
        return { x: m * c - y * n, y: m * n + y * c, r: vri + Math.atan(bue * u * 2), b };
    });
};
/** Så langt et navn på en landsdel kan flytte seg, i skriftstørrelser. Det skal fortsatt stå midt i landet. */
const FLYTT: [number, number][] = [0, 1.1, -1.1, 2.2, -2.2, 3.3, -3.3]
    .flatMap((y) => [0, 1.6, -1.6, 3.2, -3.2].map((x): [number, number] => [x, y]))
    .sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
/** Flytter et stort navn til det nærmeste stedet der ingen bokstav ligger oppå noe. */
export const landeplass = (bokstaver: Boks[], opptatt: Boks[], st: number): [number, number] => {
    let best: [number, number] = [0, 0],
        minst = 1e9;
    for (const [fx, fy] of FLYTT) {
        const dx = fx * st,
            dy = fy * st,
            n = bokstaver.reduce(
                (a, [x0, y0, x1, y1]) => a + dekket(opptatt, [x0 + dx, y0 + dy, x1 + dx, y1 + dy]),
                0
            );
        if (n < minst) {
            minst = n;
            best = [dx, dy];
        }
        if (!n) break;
    }
    return best;
};
export type Navn = {
    /** Der stedet er, på skjermen. */
    x: number;
    y: number;
    /** Halve bredden, høyden på hele teksten, og høyden på skrifta. */
    b: number;
    h: number;
    st: number;
    /** Størrelsen på tegningen. En er 48 piksler. */
    s: number;
    /** Lav `pri` prøver flere plasser. Under 1 får navnet alltid plass. */
    pri: number;
};
/** Plassen til navnet på et sted: under tegningen først, så over, så til siden, og så litt lenger unna. */
export const stedsplass = (q: Navn, andre: Boks[], bred: number): Boks | null => {
    const { x, y, b, h, st } = q,
        // Teksten skal ikke gå ut av arket.
        midt = Math.max(b + 6, Math.min(bred - b - 6, x)),
        ned = y + st * 0.62 + 3,
        opp = y - 50 * q.s - 4 - (h - st),
        plasser: [number, number][] = [
            [midt, ned],
            [midt, opp],
            [x + b + 24, y - 14],
            [x - b - 24, y - 14],
            [midt, ned + 21],
            [midt, opp - 21],
            [x + b + 26, y + 12],
            [x - b - 26, y + 12],
            [midt, ned + 42],
            [midt, opp - 42],
        ],
        paaArk = plasser
            .filter(([a, c]) => a - b > 2 && a + b < bred - 2 && c - st / 2 > 2)
            .map(([a, c]): Boks => [a - b - 3, c - st / 2, a + b + 3, c - st / 2 + h]),
        p = paaArk.slice(0, q.pri < 5 ? 10 : 4).find((k) => ledig(andre, k));
    if (p || q.pri >= 1 || !paaArk.length) return p ?? null;
    // Det du leter etter, må ha navnet sitt. Da står det der det dekker minst.
    return paaArk.reduce((a, k) => (dekket(andre, k) < dekket(andre, a) ? k : a));
};
export type Brikke = { x: number; y: number; b: number; h: number };
/**
 * Skyver brikker fra hverandre til ingen ligger oppå en annen, men så nær der de hører til som mulig.
 * `x` og `y` er midten, `b` og `h` halve bredden og høyden. `rundt` er feltet de skal holde seg i.
 */
export const spre = <X extends Brikke>(l: X[], rundt: Boks, luft = 2): X[] => {
    const ut = l.map((q) => ({ ...q }));
    for (let n = 0; n < 220; n++) {
        let rort = false;
        for (let i = 0; i < ut.length; i++)
            for (let j = i + 1; j < ut.length; j++) {
                const p = ut[i],
                    q = ut[j],
                    ox = p.b + q.b + luft - Math.abs(p.x - q.x),
                    oy = p.h + q.h + luft - Math.abs(p.y - q.y);
                if (ox <= 0.01 || oy <= 0.01) continue;
                rort = true;
                // Den korteste veien ut. De flytter seg like mye.
                if (ox < oy) {
                    const d = (p.x === q.x ? 1 : Math.sign(q.x - p.x)) * (ox / 2);
                    p.x -= d;
                    q.x += d;
                } else {
                    const d = (p.y === q.y ? 1 : Math.sign(q.y - p.y)) * (oy / 2);
                    p.y -= d;
                    q.y += d;
                }
            }
        for (const q of ut) {
            q.x = Math.max(rundt[0] + q.b, Math.min(rundt[2] - q.b, q.x));
            q.y = Math.max(rundt[1] + q.h, Math.min(rundt[3] - q.h, q.y));
        }
        if (!rort) break;
    }
    return ut;
};
