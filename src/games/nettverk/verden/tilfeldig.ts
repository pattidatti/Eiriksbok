/** Et tall fra 0 til 1 som alltid blir det samme for det samme frøet og det samme kastet. */
export function kast(fro: number, n: number) {
    let t = (Math.imul(fro, 0x9e3779b1) + Math.imul(n + 1, 0x6d2b79f5)) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** Et tall ut av en tekst, så «riga» alltid gir sitt eget kast. */
export function merke(tekst: string) {
    let h = 2166136261;
    for (let i = 0; i < tekst.length; i++) h = Math.imul(h ^ tekst.charCodeAt(i), 16777619);
    return h >>> 0;
}
/** Lista i tilfeldig rekkefølge. */
export function stokk<T>(liste: readonly T[], tall: () => number) {
    const ut = [...liste];
    for (let i = ut.length - 1; i > 0; i--) {
        const j = Math.floor(tall() * (i + 1));
        [ut[i], ut[j]] = [ut[j], ut[i]];
    }
    return ut;
}
