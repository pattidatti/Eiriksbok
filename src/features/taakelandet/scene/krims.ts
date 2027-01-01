// Tegner det som er spesielt i hula til Kong Krimskrams: porter som synker, klokker som svinger, statuer
// som sender lyset videre, steiner som ruller, og ting som faller av kongen. Reglene står i regler/krims.ts,
// og hva som skjer når, bestemmes i ../krims.ts.

import * as T from 'three';
import { gulvI, inne, type Hule } from '../regler/hule';
import {
    KLOKKER,
    SUPPA,
    SUPPEVEI,
    KRIMSPLAN,
    KURVEN,
    ROM,
    SPEIL,
    TONNER,
    type Lysvei,
    type P,
} from '../regler/krims';
import { klem } from '../regler/tall';
import { felles, rent, stoff } from './bygg';
import * as del from './krimsdeler';
import { Myk } from './myk';
import { Ildsted } from './ild';
import { stasstoff } from './stas';
import { STOR, klokkeform } from './tarnklokke';

/** Så mye rart flyter det i suppa. */
const MAT = 4,
    /** Der klokka hviler over ilden, og der suppa står i den. */
    KRONE = 0.5,
    SUPPETOPP = KRONE + 0.93 * STOR,
    /** Så lenge bruker klokka på å velte. */
    VELT = 0.9,
    DAMP = new T.Color('#b9dc8a'),
    BOBLE = new T.Color('#c8f06a');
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
    suppeklokke: () => klokkeform({ sot: true }),
    suppebaal: () => del.suppebaal().geo(0.2),
    krakk: () => del.krakk().geo(0.2),
    sleiv: () => del.sleiv().geo(0),
};
for (let n = 0; n < MAT; n++) OPPSKRIFT[`mat${n}`] = () => del.suppemat(n).geo(0);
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
        this.ild = new Ildsted(
            SUPPA.x,
            gulvI(h, SUPPA.x, SUPPA.z) + 0.5,
            SUPPA.z,
            0.95,
            0.42,
            Math.sin(SUPPEVEI) * 1.9,
            Math.cos(SUPPEVEI) * 1.9
        );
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
    /* ---------- suppa ---------- */
    private suppa = new T.Group();
    private gryta = new T.Group();
    private metall = stasstoff();
    private suppemat: T.Mesh[] = [];
    private sleiv!: T.Mesh;
    private suppen!: T.Mesh;
    private solt!: T.Mesh;
    private bobler: { x: number; z: number; t: number; s: number }[] = [];
    private damp!: Myk;
    /** Ilden under, og det grønne skinnet fra suppa. Hula tenner dem sammen med faklene. */
    readonly ild: Ildsted;
    /** Der de to kokkene står, og hvilken vei de ser. */
    readonly kokker: (P & { y: number; r: number })[] = [];
    /** Sekunder siden klokka veltet. Null mens den koker, og `borte` når du har den. */
    private velt: number | null = null;
    private tatt = false;
    /** Tårnklokka ligger opp ned over et bål, full av grønn suppe. To tusser rører. */
    private suppe() {
        const g = this.suppa,
            k = this.gryta;
        this.rot.add(g);
        this.sett(g, SUPPA.x, SUPPA.z, SUPPEVEI, 1);
        this.mesh(form('suppebaal'), g);
        const m = this.mesh(form('suppeklokke'), k, this.metall);
        m.rotation.x = Math.PI;
        m.scale.setScalar(STOR);
        k.position.y = KRONE;
        g.add(k);
        this.suppen = new T.Mesh(
            new T.CircleGeometry(0.8, 22).rotateX(-Math.PI / 2),
            rent({ color: '#7fae2e' })
        );
        this.suppen.position.y = SUPPETOPP - KRONE;
        k.add(this.suppen);
        for (let n = 0; n < MAT; n++) this.suppemat.push(this.mesh(form(`mat${n}`), k));
        this.sleiv = this.mesh(form('sleiv'), k);
        // Sølet på gulvet når den velter.
        this.solt = new T.Mesh(
            soel(),
            rent({
                color: '#5c7a24',
                transparent: true,
                opacity: 0.8,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -4,
                polygonOffsetUnits: -4,
            })
        );
        this.solt.visible = false;
        g.add(this.solt);
        const krakk = form('krakk'),
            ut = (x: number, z: number): P => {
                const c = Math.cos(SUPPEVEI),
                    n = Math.sin(SUPPEVEI);
                return { x: SUPPA.x + x * c + z * n, z: SUPPA.z - x * n + z * c };
            };
        for (const v of [-1.15, 1.15]) {
            const [x, z] = [Math.sin(v) * 1.72, Math.cos(v) * 1.72],
                o = this.mesh(krakk, g),
                p = ut(x, z);
            o.position.set(x, 0, z);
            o.rotation.y = v;
            o.scale.setScalar(1.55);
            this.kokker.push({
                ...p,
                y: gulvI(this.h, SUPPA.x, SUPPA.z) + 1.2,
                r: Math.atan2(SUPPA.x - p.x, SUPPA.z - p.z),
            });
        }
        this.damp = new Myk(this.rot, 60, { kant: 0.3 });
        this.hindre.push([SUPPA.x, SUPPA.z, 1.7]);
    }
    /** Står klokka der ennå? Når du har tatt den, er det bare bålet igjen. */
    kokes(ja: boolean) {
        this.tatt = !ja;
        this.velt = null;
        this.gryta.visible = ja;
    }
    get klokkaStaar() {
        return !this.tatt;
    }
    /** Den velter, og suppa renner ut. */
    velter() {
        if (!this.tatt && this.velt === null) this.velt = 0;
    }
    /** Der klokka ligger nå, når den skal opp på ryggen din. */
    taKlokka() {
        const p = this.gryta.localToWorld(new T.Vector3(0, 0.9, 0));
        this.tatt = true;
        this.gryta.visible = false;
        return p;
    }
    private suppesteg(dt: number, jeg: P) {
        const d = Math.hypot(SUPPA.x - jeg.x, SUPPA.z - jeg.z);
        this.damp.tom();
        if (d < LANGT) {
            const t = felles.tid.value,
                y = gulvI(this.h, SUPPA.x, SUPPA.z),
                l = this.lys;
            if (this.velt !== null) {
                this.velt += dt;
                // Den vipper, og dunker ned i gulvet med et lite sprett.
                const u = klem(this.velt / VELT, 0, 1),
                    b = this.velt > VELT ? Math.exp(-(this.velt - VELT) * 6) : 0,
                    f = u * u * u - b * 0.12 * Math.abs(Math.sin((this.velt - VELT) * 13));
                this.gryta.rotation.x = f * 1.72;
                this.gryta.position.set(0, KRONE + f * 0.35, f * 0.95);
                const s = klem((this.velt - VELT * 0.6) / 1.1, 0, 1);
                // Så trekker gulvet den til seg, så det ikke blir liggende en grønn flekk der.
                const borte = klem((this.velt - SUGES) / 5, 0, 1);
                this.solt.visible = s > 0 && borte < 1;
                (this.solt.material as T.MeshBasicMaterial).opacity = 0.85 * (1 - borte);
                this.solt.position.set(0, 0.05, 2.1 + s * 1.3);
                this.solt.scale.set(0.3 + s * 1.9, 1, 0.3 + (1 - (1 - s) ** 2) * 2.5);
                this.suppen.visible = this.velt < VELT * 0.75;
                this.sleiv.visible = this.suppen.visible;
                this.suppemat.forEach((m, i) => {
                    // Det som fløt, blir liggende i sølet.
                    if (this.velt! < VELT * 0.7) return;
                    if (m.parent !== this.suppa) this.suppa.add(m);
                    m.position.set((i - 1.5) * 0.75, 0.1, 2.5 + s * (0.7 + (i % 2) * 0.9));
                    m.rotation.set(0.3, i * 2, i % 2 ? 1.4 : 0);
                });
            } else if (!this.tatt) {
                // Suppa vugger, og det som er oppi, dupper rundt.
                this.suppen.rotation.y = t * 0.3;
                const a = t * 1.5;
                this.suppemat.forEach((m, i) => {
                    const v = (i / MAT) * Math.PI * 2 + t * 0.35,
                        r = 0.42 + (i % 2) * 0.12;
                    m.position.set(
                        Math.sin(v) * r,
                        SUPPETOPP - KRONE + Math.sin(t * 2.3 + i * 2) * 0.05,
                        Math.cos(v) * r
                    );
                    m.rotation.set(Math.sin(t * 1.7 + i) * 0.2, v, Math.sin(t * 2.1 + i) * 0.2);
                });
                this.sleiv.position.set(
                    Math.sin(a) * 0.3,
                    SUPPETOPP - KRONE + 0.02,
                    Math.cos(a) * 0.3
                );
                this.sleiv.rotation.set(0, -1.15 + Math.sin(a) * 0.15, 0);
                // Bobler vokser og sprekker.
                if (this.bobler.length < 9 && Math.random() < dt * 9) {
                    const v = Math.random() * 6.28,
                        r = Math.sqrt(Math.random()) * 0.66;
                    this.bobler.push({
                        x: Math.sin(v) * r,
                        z: Math.cos(v) * r,
                        t: 0,
                        s: 0.05 + Math.random() * 0.1,
                    });
                }
                this.bobler = this.bobler.filter((q) => {
                    q.t += dt * 1.6;
                    const s = q.s * Math.min(1, q.t * 1.4);
                    this.damp.legg(
                        SUPPA.x + q.x,
                        y + SUPPETOPP + s * 0.5,
                        SUPPA.z + q.z,
                        s,
                        BOBLE,
                        0.95
                    );
                    return q.t < 1;
                });
                for (let i = 0; i < 15; i++) {
                    const f = (t * 0.26 + i / 15) % 1,
                        v = i * 2.4 + t * 0.3;
                    this.damp.legg(
                        SUPPA.x + Math.sin(v) * (0.25 + f * 0.4),
                        y + SUPPETOPP + 0.1 + f * 2.5,
                        SUPPA.z + Math.cos(v) * (0.25 + f * 0.4),
                        0.3 + f * 0.75,
                        DAMP,
                        0.34 * Math.min(1, f * 6) * (1 - f) ** 1.2
                    );
                }
                l.legg(SUPPA.x, y + SUPPETOPP + 0.15, SUPPA.z, 1.25, BOBLE, 0.3);
            }
        }
        this.damp.ferdig();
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
        this.suppesteg(dt, jeg);
        for (const q of this.ting) {
            if (q.ro) continue;
            q.vy -= 18 * dt;
            const p = q.m.position,
                y = gulvI(this.h, p.x, p.z) + 0.12;
            // Treffer den veggen, spretter den tilbake. Ellers forsvinner den ut av rommet.
            const vegg = inne(this.h, p.x + q.vx * dt, p.z + q.vz * dt);
            if (vegg > -1.2 && vegg > inne(this.h, p.x, p.z)) {
                q.vx *= -0.5;
                q.vz *= -0.5;
            }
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
        this.damp.dispose();
        this.metall.dispose();
        for (const m of [this.suppen, this.solt]) {
            m.geometry.dispose();
            (m.material as T.Material).dispose();
        }
        this.straalemat.dispose();
        this.mat.dispose();
        this.portmat.dispose();
        // Formene ligger klare til neste gang du kommer ned.
        this.straaler[0].geometry.dispose();
        this.rot.removeFromParent();
    }
}
const V = new T.Vector3();
/** Sekunder etter at klokka veltet begynner sølet å trekke ned i gulvet. */
const SUGES = 7;
/** Et søl har ujevn kant og noen sprut utenfor, og er ikke en pen sirkel. */
const soel = () => {
    const f = new T.Shape(),
        N = 48;
    for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2,
            r =
                0.78 +
                0.13 * Math.sin(a * 3 + 1) +
                0.1 * Math.sin(a * 7) +
                0.05 * Math.sin(a * 13 + 2);
        if (i) f.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        else f.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const sprut = [
        [1.08, 0.2, 0.09],
        [0.5, 1.02, 0.07],
        [-0.98, 0.55, 0.11],
        [-0.72, -0.86, 0.06],
        [0.86, -0.74, 0.1],
    ].map(([x, z, r]) => new T.Shape().absarc(x, z, r, 0, Math.PI * 2, false));
    return new T.ShapeGeometry([f, ...sprut], 8).rotateX(-Math.PI / 2);
};
