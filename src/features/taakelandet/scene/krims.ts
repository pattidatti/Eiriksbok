// Tegner det som er spesielt i hula til Kong Krimskrams: porter som synker, klokker som svinger, statuer
// som sender lyset videre, steiner som ruller, og ting som faller av kongen. Reglene står i regler/krims.ts,
// og hva som skjer når, bestemmes i ../krims.ts.

import * as T from 'three';
import { gulvI, type Hule } from '../regler/hule';
import {
    KLOKKER,
    SUPPA,
    KRIMSPLAN,
    KURVEN,
    ROM,
    SPEIL,
    TONNER,
    type Lysvei,
    type P,
} from '../regler/krims';
import { klem } from '../regler/tall';
import { felles, stoff } from './bygg';
import * as del from './krimsdeler';
import { Myk } from './myk';

const HVITT = new T.Color('#dff4ff'),
    BLAATT = new T.Color('#8fd8ff'),
    GULT = new T.Color('#ffd98a'),
    F = new T.Color(),
    LANGT = 44,
    /** Så lenge rister porten, og så lenge bruker den ned. */
    RIST = 0.55,
    SYNK = 1.7;
type Portbilde = {
    id: number;
    g: T.Group;
    y: number;
    x: number;
    z: number;
    /** Der lampene sitter, og hvor mange som lyser. */
    lamper: T.Object3D[];
    tent: number;
    /** Sekunder siden den ble åpnet, eller null når den er stengt. */
    t: number | null;
};
const KLOKKESTOR = [1.05, 0.9, 0.76, 0.62],
    /** Fargen på hver klokke, så du husker melodien både med øret og øyet. Sterkere enn lyset de gir. */
    KLOKKERAND = ['#d8301f', '#f0a800', '#1f9e4a', '#2272d8'],
    portslag = ['klokker', 'bakhold', 'speil', 'lunta', 'skjult'] as const;
/** Alt som står i hula. Formene lages én gang, mens du står stille ute, så du aldri venter på dem. */
const OPPSKRIFT: Record<string, () => T.BufferGeometry> = {
    stein: () => del.rullestein(1.65).geo(0.2),
    lampe: () => del.lampe().geo(),
    lampelys: () => del.lampelys().geo(),
    sokkel: () => del.sokkel().geo(),
    statue: () => del.statue().geo(0.25),
    tonne: () => del.tonne().geo(),
    kurv: () => del.kurv().geo(),
    trone: () => del.trone().geo(0.35),
    gryte: () => del.gryta().geo(),
    kappe: () => del.kappa().geo(),
    lita: () => del.kolv(0.5).geo(),
    suppeklokke: () => del.klokke(undefined, 2, undefined, false).geo(0.2),
    suppebaal: () => del.suppebaal().geo(0.2),
};
portslag.forEach((slag, i) => {
    OPPSKRIFT[`port-${slag}`] = () =>
        del.port(KRIMSPLAN.ganger[KRIMSPLAN.porter[i].gang][2] + 1.1, slag).geo(0.35);
});
for (let n = 0; n < 5; n++) OPPSKRIFT[`skrot${n}`] = () => del.skrot(n).geo(0.35);
KLOKKESTOR.forEach((s, i) => {
    OPPSKRIFT[`stativ${i}`] = () => del.klokkestativ(i).geo();
    OPPSKRIFT[`klokke${i}`] = () => del.klokke(undefined, s, KLOKKERAND[i]).geo(0.2);
});
const lager = new Map<string, T.BufferGeometry>();
const form = (navn: string) => {
    let g = lager.get(navn);
    if (!g) lager.set(navn, (g = OPPSKRIFT[navn]()));
    return g;
};
export function* forberedKrims() {
    for (const navn of Object.keys(OPPSKRIFT)) {
        form(navn);
        yield;
    }
}
/** Spillet lukkes. */
export const glemKrims = () => {
    for (const g of lager.values()) g.dispose();
    lager.clear();
};
export type Fallting = {
    m: T.Object3D;
    vx: number;
    vy: number;
    vz: number;
    r: number;
    ro: boolean;
};

export class Krimsscene {
    readonly rot = new T.Group();
    /** Alt du støter borti: x, z og radius. */
    readonly hindre: [number, number, number][] = [];
    private h: Hule;
    private mat = stoff();
    /** Portene kan stå mellom deg og kameraet. Da blir det hull i dem. */
    private portmat = stoff({}, 'vegg');
    private lys: Myk;
    private porter: Portbilde[] = [];
    private klokker: { pivot: T.Object3D; sving: number; v: number; gnist: number; f: T.Color }[] =
        [];
    private statuer: { m: T.Object3D; r: number }[] = [];
    private straaler: T.Mesh[] = [];
    private straalemat = new T.MeshBasicMaterial({
        color: '#bfe8ff',
        transparent: true,
        opacity: 0.85,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
    });
    private steiner: T.Mesh[] = [];
    private tonner = new T.Group();
    private ting: Fallting[] = [];
    private borte: { o: T.Object3D; x: number; z: number }[] = [];

    constructor(h: Hule) {
        this.h = h;
        this.lys = new Myk(this.rot, 260, { lys: true, kant: 0 });
        this.portene();
        this.klokkene();
        this.lyshallen();
        this.lunta();
        this.skrotet();
        this.suppe();
        const g = form('stein');
        for (let i = 0; i < 2; i++) {
            const m = this.mesh(g, this.rot);
            m.visible = false;
            this.steiner.push(m);
        }
    }
    private mesh(g: T.BufferGeometry, til: T.Object3D, mat: T.Material = this.mat) {
        const m = new T.Mesh(g, mat);
        m.castShadow = m.receiveShadow = true;
        til.add(m);
        return m;
    }
    /** Setter noe på gulvet. Det tegnes bare når du er i nærheten. */
    private sett(o: T.Object3D, x: number, z: number, r = 0, s = 1) {
        o.position.set(x, gulvI(this.h, x, z), z);
        o.rotation.y = r;
        o.scale.setScalar(s);
        this.borte.push({ o, x, z });
        return o;
    }
    private portene() {
        const lampe = form('lampe'),
            lys = form('lampelys');
        for (const q of this.h.porter) {
            const slag =
                    q.id === ROM.klokker
                        ? 'klokker'
                        : q.id === ROM.bakhold
                          ? 'bakhold'
                          : q.id === ROM.speil
                            ? 'speil'
                            : q.id === ROM.lunta
                              ? 'lunta'
                              : 'skjult',
                g = new T.Group(),
                y = gulvI(this.h, q.x, q.z),
                lamper: T.Object3D[] = [];
            this.mesh(form(`port-${slag}`), g, this.portmat);
            if (slag === 'klokker')
                for (const i of [-1, 0, 1]) {
                    this.mesh(lampe, g).position.set(i * 0.85, 3.72, 0.5);
                    const m = this.mesh(lys, g);
                    m.position.set(i * 0.85, 3.72, 0.54);
                    m.visible = false;
                    lamper.push(m);
                }
            g.position.set(q.x, y, q.z);
            g.rotation.y = q.r + Math.PI;
            this.rot.add(g);
            this.porter.push({ id: q.id, g, y, x: q.x, z: q.z, lamper, tent: 0, t: null });
        }
    }
    private klokkene() {
        KLOKKER.forEach((k, i) => {
            const g = new T.Group(),
                pivot = new T.Group();
            this.mesh(form(`stativ${i}`), g);
            pivot.position.y = del.OPPHENG;
            this.mesh(form(`klokke${i}`), pivot);
            g.add(pivot);
            this.rot.add(this.sett(g, k.x, k.z, k.r));
            this.hindre.push([k.x, k.z, 0.95]);
            this.klokker.push({
                pivot,
                sving: 0,
                v: 0,
                gnist: 0,
                f: new T.Color(del.KLOKKEFARGE[i]),
            });
        });
    }
    private lyshallen() {
        const sokkel = form('sokkel'),
            statue = form('statue'),
            g = new T.CylinderGeometry(1, 1, 1, 7, 1, true)
                .rotateX(Math.PI / 2)
                .translate(0, 0, 0.5);
        for (const q of SPEIL) {
            const o = new T.Group();
            this.mesh(sokkel, o);
            const m = this.mesh(statue, o);
            this.rot.add(this.sett(o, q.x, q.z));
            this.hindre.push([q.x, q.z, 1.05]);
            const r = (q.vei * Math.PI) / 4;
            m.rotation.y = r;
            this.statuer.push({ m, r });
        }
        for (let i = 0; i < 5; i++) {
            const m = new T.Mesh(g, this.straalemat);
            m.visible = m.frustumCulled = false;
            m.renderOrder = 6;
            this.rot.add(m);
            this.straaler.push(m);
        }
    }
    private lunta() {
        const g = form('tonne'),
            port = this.h.porter.find((p) => p.id === ROM.lunta)!,
            sx = Math.cos(port.r),
            sz = -Math.sin(port.r);
        for (const [u, f, y, r] of [
            [-1.15, 0, 0, 0.3],
            [0, 0.1, 0, 2],
            [1.15, 0, 0, 4],
            [-0.55, 0.02, 1.13, 1],
            [0.6, 0, 1.13, 5],
        ]) {
            const m = this.mesh(g, this.tonner),
                x = TONNER.x + Math.sin(port.r) * (1.1 + f) + sx * u,
                z = TONNER.z + Math.cos(port.r) * (1.1 + f) + sz * u;
            m.position.set(x, gulvI(this.h, x, z) + y, z);
            m.rotation.y = r;
        }
        this.rot.add(this.tonner);
        this.borte.push({ o: this.tonner, x: TONNER.x, z: TONNER.z });
        this.rot.add(this.sett(this.mesh(form('kurv'), this.rot), KURVEN.x, KURVEN.z, 0.4, 1.25));
        this.hindre.push([KURVEN.x, KURVEN.z, 0.8]);
    }
    private suppa = new T.Group();
    private suppen!: T.Mesh;
    /** Tårnklokka ligger opp ned over et bål, full av grønn suppe. */
    private suppe() {
        const g = this.suppa;
        this.rot.add(g);
        this.sett(g, SUPPA.x, SUPPA.z, 0, 1);
        this.mesh(form('suppebaal'), g);
        const k = this.mesh(form('suppeklokke'), g);
        k.rotation.x = Math.PI;
        k.position.y = 0.62;
        this.suppen = new T.Mesh(
            new T.CircleGeometry(0.97, 20).rotateX(-Math.PI / 2),
            new T.MeshBasicMaterial({ color: '#8fc23a' })
        );
        g.add(this.suppen);
        this.suppen.position.y = 2.44;
        const flamme = new T.ConeGeometry(0.24, 0.8, 5).translate(0, 0.4, 0);
        ['#ff7a2c', '#ffb32c', '#ff5a1e', '#ffc94a', '#ff7a2c', '#ffa02c', '#ff5a1e'].forEach(
            (farge, i) => {
                const m = new T.Mesh(flamme, new T.MeshBasicMaterial({ color: farge })),
                    v = (i / 7) * Math.PI * 2;
                g.add(m);
                m.position.set(Math.sin(v) * 0.78, 0.1, Math.cos(v) * 0.78);
                m.scale.setScalar(i % 2 ? 1 : 0.75);
            }
        );
        this.hindre.push([SUPPA.x, SUPPA.z, 1.5]);
    }
    /** Står klokka der ennå? Når du har tatt den, er det bare bålet igjen. */
    kokes(ja: boolean) {
        if (this.suppa.children.length < 3) return;
        this.suppa.children[1].visible = this.suppen.visible = ja;
    }
    private skrotet() {
        for (const q of this.h.hauger)
            this.sett(
                this.mesh(form(q.n < 0 ? 'trone' : `skrot${q.n}`), this.rot),
                q.x,
                q.z,
                q.v,
                q.s
            );
    }

    /* ---------- det som skjer ---------- */
    lamper(id: number, n: number) {
        const p = this.porter.find((q) => q.id === id);
        if (p) p.tent = n;
    }
    /** Porten går ned i gulvet. Med `straks` var den åpen fra før. */
    aapne(id: number, straks = false) {
        const p = this.porter.find((q) => q.id === id);
        if (!p || p.t !== null) return;
        p.t = straks ? 99 : 0;
        if (id !== ROM.lunta) return;
        // Denne sprenges. Det er ingenting igjen å senke.
        p.t = 99;
        this.tonner.visible = false;
        this.borte = this.borte.filter((q) => q.o !== this.tonner);
    }
    slaaKlokke(i: number) {
        const k = this.klokker[i];
        k.v += 6.5;
        k.gnist = 1;
    }
    /** Tingen flyr av kongen og blir liggende. */
    fall(slag: 'gryte' | 'kappe' | 'klokke', p: P & { y: number }, v: number) {
        const g = form(slag === 'klokke' ? 'lita' : slag),
            m = this.mesh(g, this.rot);
        m.position.set(p.x, p.y, p.z);
        m.scale.setScalar(slag === 'klokke' ? 1.6 : 1.9);
        this.ting.push({ m, vx: Math.sin(v) * 3.6, vy: 7, vz: Math.cos(v) * 3.6, r: 5, ro: false });
    }
    /** Der steinene er nå. Null er borte. `rullet` er hvor langt den har gått. */
    stein(i: number, p: { x: number; z: number; rullet: number; vis: number } | null) {
        const m = this.steiner[i];
        m.visible = !!p;
        if (!p) return;
        m.position.set(p.x, gulvI(this.h, p.x, p.z) + 1.6 + (1 - p.vis) * 2.5, p.z);
        m.rotation.x = p.rullet / 1.65;
        m.scale.setScalar(0.2 + 0.8 * p.vis);
    }
    steg(dt: number, jeg: P, o: { veier: number[]; lys: Lysvei | null; lyser: boolean }) {
        const l = this.lys,
            t = felles.tid.value;
        l.tom();
        for (const q of this.borte) q.o.visible = Math.hypot(q.x - jeg.x, q.z - jeg.z) < LANGT;
        for (const p of this.porter) {
            if (p.t !== null) p.t += dt;
            const u = p.t === null ? 0 : klem((p.t - RIST) / SYNK, 0, 1);
            p.g.visible = u < 1 && Math.hypot(p.x - jeg.x, p.z - jeg.z) < LANGT;
            if (!p.g.visible) continue;
            const rist = p.t !== null ? 0.05 : 0;
            p.g.position.set(
                p.x + Math.sin(t * 71) * rist,
                p.y - u * u * (del.PORTHOYDE + 0.3),
                p.z + Math.sin(t * 83) * rist
            );
            p.lamper.forEach((m, i) => {
                m.visible = i < p.tent;
                if (!m.visible) return;
                m.getWorldPosition(V);
                l.legg(V.x, V.y, V.z, 0.75 + Math.sin(t * 5 + i) * 0.05, GULT, 0.8);
            });
        }
        this.klokker.forEach((k, i) => {
            // En pendel som roer seg.
            k.v += (-k.sving * 26 - k.v * 1.5) * dt;
            k.sving += k.v * dt;
            k.pivot.rotation.x = k.sving * 0.32;
            k.gnist = Math.max(0, k.gnist - dt * 1.4);
            if (k.gnist <= 0) return;
            const q = KLOKKER[i],
                y = gulvI(this.h, q.x, q.z) + 1.75,
                ut = 1 - k.gnist;
            l.legg(q.x, y, q.z, 1.9, k.f, k.gnist);
            // Lyden synes som ringer i lufta.
            for (let n = 0; n < 16; n++) {
                const a = (n / 16) * Math.PI * 2,
                    d = 0.7 + ut * 2.3;
                l.legg(q.x + Math.sin(a) * d, y, q.z + Math.cos(a) * d, 0.2, k.f, k.gnist * 0.9);
            }
        });
        this.statuer.forEach((q, i) => {
            const til = (o.veier[i] * Math.PI) / 4;
            q.r += (til - q.r) * Math.min(1, dt * 9);
            q.m.rotation.y = q.r;
        });
        this.lyset(l, t, o.lys, o.lyser);
        for (const q of this.ting) {
            if (q.ro) continue;
            q.vy -= 18 * dt;
            const p = q.m.position,
                y = gulvI(this.h, p.x, p.z) + 0.12;
            p.x += q.vx * dt;
            p.y += q.vy * dt;
            p.z += q.vz * dt;
            q.m.rotation.x += q.r * dt;
            if (p.y > y) continue;
            p.y = y;
            q.vy *= -0.35;
            q.vx *= 0.5;
            q.vz *= 0.5;
            q.r *= 0.4;
            q.ro = Math.abs(q.vy) < 0.8;
        }
        l.ferdig();
    }
    private lyset(l: Myk, t: number, vei: Lysvei | null, fram: boolean) {
        const p = vei?.punkter ?? [];
        this.straaler.forEach((m, i) => (m.visible = i < p.length - 1));
        if (!vei || !p.length) return;
        const y = gulvI(this.h, p[0].x, p[0].z) + del.LYSHOYDE,
            puls = 0.8 + 0.2 * Math.sin(t * 7);
        this.straalemat.opacity = 0.62 + 0.2 * puls;
        // Lyset kommer ned fra et hull i taket og treffer den første statuen.
        for (let i = 0; i < 9; i++) l.legg(p[0].x, y + 0.4 + i * 0.75, p[0].z, 0.75, HVITT, 0.35);
        for (let i = 0; i < p.length - 1; i++) {
            const a = p[i],
                b = p[i + 1],
                siste = i === p.length - 2,
                m = this.straaler[i],
                v = Math.atan2(b.x - a.x, b.z - a.z),
                // Den siste går helt inn i øyet.
                d = Math.hypot(b.x - a.x, b.z - a.z) + (siste && vei.oye >= 0 ? 1.2 : 0),
                r = 0.055 * (0.85 + 0.15 * puls);
            m.position.set(a.x, y, a.z);
            m.rotation.y = v;
            m.scale.set(r, r, d);
            const n = Math.min(26, Math.ceil(d / 0.55));
            for (let k = 0; k <= n; k++) {
                const u = k / n;
                l.legg(a.x + Math.sin(v) * d * u, y, a.z + Math.cos(v) * d * u, 0.36, BLAATT, 0.42);
            }
            // Prikker som viser hvilken vei det går.
            for (let k = 0; k < 3; k++) {
                const u = ((t * 6 + (k * d) / 3) % d) / d;
                l.legg(a.x + Math.sin(v) * d * u, y, a.z + Math.cos(v) * d * u, 0.22, HVITT, 1);
            }
            l.legg(a.x, y, a.z, 1.1, BLAATT, 0.7);
            if (siste) {
                const e = vei.oye >= 0 ? (fram ? 2.6 : 1.8) : 0.7;
                l.legg(
                    a.x + Math.sin(v) * d,
                    y,
                    a.z + Math.cos(v) * d,
                    e,
                    F.copy(HVITT),
                    0.8 * puls
                );
            }
        }
    }
    dispose() {
        this.lys.dispose();
        this.straalemat.dispose();
        this.mat.dispose();
        this.portmat.dispose();
        // Formene ligger klare til neste gang du kommer ned.
        this.straaler[0].geometry.dispose();
        this.rot.removeFromParent();
    }
}
const V = new T.Vector3();
