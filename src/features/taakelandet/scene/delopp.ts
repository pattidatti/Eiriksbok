import * as T from 'three';

/** Deler en stor modell i ruter, så bare det du ser mot, tegnes. */
export const delOpp = (g: T.BufferGeometry, m: number): T.BufferGeometry[] => {
    const p = g.attributes.position,
        r = new Map<string, number[]>();
    for (let i = 0; i < p.count; i += 3) {
        const k = `${Math.floor(p.getX(i) / m)},${Math.floor(p.getZ(i) / m)}`;
        (r.get(k) ?? r.set(k, []).get(k)!).push(i, i + 1, i + 2);
    }
    if (r.size < 2) return [g];
    const ut = [...r.values()].map((l) => {
        const q = new T.BufferGeometry();
        for (const [navn, a] of Object.entries(g.attributes) as [string, T.BufferAttribute][]) {
            const n = a.itemSize,
                d = new (a.array.constructor as Float32ArrayConstructor)(l.length * n);
            for (let i = 0; i < l.length; i++)
                for (let k = 0; k < n; k++) d[i * n + k] = a.array[l[i] * n + k];
            q.setAttribute(navn, new T.BufferAttribute(d, n, a.normalized));
        }
        q.computeBoundingSphere();
        return q;
    });
    g.dispose();
    return ut;
};
