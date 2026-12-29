// Det spillet snart trenger, bygd i små biter når det er ro: mens boka er åpen, og når eleven står stille.
// Rekker vi det ikke, lages tingen der den trengs, som før.

type Jobb = Iterator<unknown>;

export class Ledig {
    private ko: Jobb[] = [];
    /** Køen går i den rekkefølgen den er fylt. `forst` går foran, til det eleven står rett ved. */
    legg(jobb: Iterable<unknown>, forst = false) {
        const j = jobb[Symbol.iterator]();
        if (forst) this.ko.unshift(j);
        else this.ko.push(j);
    }
    get tomt() {
        return !this.ko.length;
    }
    /** Jobber i rundt `ms`. Minst én bit blir gjort, så ingenting blir liggende for alltid. */
    steg(ms: number) {
        const fra = performance.now();
        while (this.ko.length) {
            if (this.ko[0].next().done) this.ko.shift();
            if (performance.now() - fra > ms) return;
        }
    }
}
/** Én jobb for hver ting i lista. */
export const hver = function* <X>(l: Iterable<X>, f: (x: X) => unknown) {
    for (const x of l) yield f(x);
};
