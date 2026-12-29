// Kameraet bak skulderen. Det følger etter når du løper, og står stille når du drar det selv.

import * as T from 'three';
import { bakke } from '../regler/kart';
import { bland, jevn, klem, vinkel } from '../regler/tall';
import type { Modus } from '../kropp';
import type { Styring } from '../styring';
import type { Vegg } from './by';

/**
 * Det kameraet ser akkurat nå (`naa`), og det samme med god margin til sidene (`vidt`).
 * Gress, blomster og småting som ikke er i bildet, blir ikke tegnet.
 */
export const synsfelt = { klar: false, naa: new T.Frustum(), vidt: new T.Frustum() };
const SM = new T.Matrix4(),
    SP = new T.Matrix4();
const settSynsfelt = (c: T.PerspectiveCamera) => {
    synsfelt.naa.setFromProjectionMatrix(
        SM.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    );
    SP.copy(c.projectionMatrix);
    SP.elements[0] *= 0.55;
    SP.elements[5] *= 0.55;
    synsfelt.vidt.setFromProjectionMatrix(SM.multiplyMatrices(SP, c.matrixWorldInverse));
    synsfelt.klar = true;
};

export class Kamera {
    readonly c = new T.PerspectiveCamera(56, 16 / 9, 0.25, 16000);
    vend = Math.PI;
    vipp = 0.3;
    /** Hvor høyt fjellet rundt rommene er. Bare i ei hule. */
    private fjell: ((x: number, z: number) => number) | null = null;
    private over = 0;
    private nyhule = false;
    avstand = 7.4;
    /** Litt lenger unna når noe stort er i nærheten. */
    ekstra = 0;
    private lagt = 0;
    private naa = 7.4;
    private loft = 0;
    private mal = new T.Vector3();
    private rist = 0;
    private spark = 0;
    private start = true;
    /** Synsvinkelen opp og ned. Høyere på smale skjermer, så du ser nok til sidene. */
    vid = 56;

    private bygger = false;
    /** Lenger unna og litt høyere når du bygger, så du ser det du lager. */
    byggesyn(paa: boolean) {
        this.bygger = paa;
        if (paa) this.vipp = Math.max(this.vipp, 0.56);
    }
    /** Små støt i bildet når noe treffer. */
    stot(n: number) {
        this.rist = Math.min(0.6, this.rist + n);
    }
    drag(n: number) {
        this.spark = n;
    }
    hopp() {
        this.start = true;
    }
    private senk = 0;
    /* ---------- speilet ---------- */
    /** Eleven velger klær: kameraet går nær og ser på figuren forfra. */
    speil = false;
    private forfra = 0;
    private seForfra(p: { x: number; y: number; z: number; r: number }, iHule: boolean) {
        const c = this.c,
            e = jevn(this.forfra, 0, 1),
            hoyt = c.aspect < 1.1,
            fra = c.quaternion.clone(),
            d = hoyt ? 5 : 3.3,
            // Figuren snur seg mot kameraet. Der er det alltid fri sikt, også ved en bod eller en vegg.
            v = this.vend + Math.PI + 0.12,
            // Vinduet dekker nederste del på en smal skjerm og høyre del på en bred.
            ned = hoyt ? 1.05 : 0,
            ut = hoyt ? 0 : 0.62 * Math.min(1.7, c.aspect);
        const mx = p.x - Math.cos(v) * -ut,
            mz = p.z + Math.sin(v) * -ut;
        c.position.lerp(
            new T.Vector3(
                mx + Math.sin(v) * d,
                Math.max(
                    p.y + 1.25 - ned * 0.6,
                    iHule ? -1e3 : bakke(mx + Math.sin(v) * d, mz + Math.cos(v) * d) + 0.4
                ),
                mz + Math.cos(v) * d
            ),
            e
        );
        const m = new T.Matrix4().lookAt(
            c.position,
            new T.Vector3(mx, p.y + 1 - ned, mz),
            new T.Vector3(0, 1, 0)
        );
        c.quaternion.copy(fra.slerp(new T.Quaternion().setFromRotationMatrix(m), e));
    }
    /* ---------- innflygingen ---------- */
    private flukt: { u: number; fart: number; p: T.Vector3[]; q: T.Quaternion } | null = null;
    get flyr() {
        return !!this.flukt;
    }
    /** Kameraet kommer flygende over landet, og lander bak eleven. */
    fly(p: [number, number, number][], mot: [number, number, number], tid: number) {
        this.flukt = {
            u: 0,
            fart: 1 / tid,
            p: p.map((k) => new T.Vector3(...k)),
            q: new T.Quaternion().setFromRotationMatrix(
                new T.Matrix4().lookAt(
                    new T.Vector3(...p[0]),
                    new T.Vector3(...mot),
                    new T.Vector3(0, 1, 0)
                )
            ),
        };
    }
    /** Eleven rørte skjermen: gjør resten av turen kort, men ikke brå. */
    landNaa() {
        const f = this.flukt;
        if (f) f.fart = Math.max(f.fart, (1 - f.u) / 0.8);
    }
    private flyvei(dt: number) {
        const f = this.flukt!,
            c = this.c;
        f.u = Math.min(1, f.u + dt * f.fart);
        const u = f.u,
            e = u * u * u * (u * (u * 6 - 15) + 10),
            l = [...f.p, c.position].map((v) => v.clone());
        // En myk bue gjennom punktene, og helt fram til der kameraet skal stå.
        for (let n = l.length - 1; n > 0; n--) for (let k = 0; k < n; k++) l[k].lerp(l[k + 1], e);
        c.position.copy(l[0]);
        c.quaternion.slerpQuaternions(f.q, c.quaternion.clone(), e);
        if (u >= 1) this.flukt = null;
    }
    oppdater(
        dt: number,
        s: Styring,
        p: { x: number; y: number; z: number; r: number; fart: number },
        vegger: Vegg[],
        hule: ((x: number, z: number) => number) | null,
        modus: Modus = 'gaa'
    ) {
        const na = performance.now() / 1000;
        this.vend -= s.blikk.x * 0.0052;
        this.vipp = klem(this.vipp + s.blikk.y * 0.0042, hule ? 0.35 : -0.12, 1.25);
        this.avstand = klem(this.avstand * Math.exp(s.blikk.zoom * 0.0011), 3.6, hule ? 11 : 15);
        s.blikk.x = s.blikk.y = s.blikk.zoom = 0;
        // Følg etter når eleven løper og ikke har rørt blikket på en stund.
        const svever = modus === 'sveve',
            klatrer = modus === 'klatre';
        if ((p.fart > 0.3 || svever || klatrer) && na - s.sistDratt > (klatrer ? 0.6 : 1.1)) {
            const d = vinkel(this.vend, p.r);
            if (Math.abs(d) < 2.5 || svever)
                this.vend += d * Math.min(1, dt * 1.25 * (0.35 + Math.abs(Math.sin(d))));
            if (!hule && !this.bygger)
                this.vipp = bland(
                    this.vipp,
                    svever ? 0.36 : klatrer ? 0.02 : 0.27,
                    Math.min(1, dt * (svever ? 0.9 : 0.5))
                );
        }
        const f = this.start ? 1 : Math.min(1, dt * 13);
        this.mal.x = bland(this.mal.x, p.x, f);
        this.mal.z = bland(this.mal.z, p.z, f);
        // Små hopp får ikke kameraet til å hoppe med.
        const vilY = p.y + 1.55,
            fy = modus === 'luft' && Math.abs(vilY - this.mal.y) < 1.7 ? 3 : 9;
        this.mal.y = bland(this.mal.y, vilY, this.start ? 1 : Math.min(1, dt * fy));
        const cv = Math.cos(this.vipp),
            ux = -Math.sin(this.vend) * cv,
            uy = Math.sin(this.vipp),
            uz = -Math.cos(this.vend) * cv;
        // Kom nærmere hvis et hus eller en bakke står i veien.
        this.lagt = bland(
            this.lagt,
            this.ekstra + (svever ? 2.6 : 0) + (this.bygger ? 2.4 : 0),
            Math.min(1, dt * 2)
        );
        const vil = this.avstand + this.lagt;
        let fri = vil,
            loft = 0,
            iBakken = false;
        /** Hvor langt kameraet kan stå unna når det løftes `l` meter. */
        const sikt = (l: number) => {
            iBakken = false;
            for (let k = 1; k <= 9; k++) {
                const d = (vil * k) / 9,
                    x = this.mal.x + ux * d,
                    y = this.mal.y + uy * d + (l * k) / 9,
                    z = this.mal.z + uz * d;
                if (
                    (iBakken = y < bakke(x, z) + (l && k > 1 ? 0.8 : 0.35)) ||
                    vegger.some((v) => iVegg(v, x, z) && y < (v.y1 ?? bakke(v.x, v.z) + 6) + 0.5)
                )
                    return Math.max(1.7, d - vil / 9);
            }
            return vil;
        };
        if (!hule) {
            fri = sikt(0);
            // Er det bare en bakke bak deg, løfter kameraet seg over den. Ellers ser du bare en nakke.
            if (iBakken && fri < vil * 0.75)
                for (const l of [1.6, 3.2, 4.8, 7]) {
                    const f = sikt(l);
                    if (f <= fri + 0.5) continue;
                    fri = f;
                    loft = l;
                    if (f === vil) break;
                }
        }
        this.loft = this.start ? loft : bland(this.loft, loft, Math.min(1, dt * 4));
        this.naa =
            fri < this.naa
                ? bland(this.naa, fri, Math.min(1, dt * 16))
                : bland(this.naa, fri, Math.min(1, dt * 3));
        if (this.start) this.naa = fri;
        this.start = false;
        // På en smal skjerm ligger byggeklossene midt på. Da ser kameraet lavere, så du står over dem.
        this.senk = bland(
            this.senk,
            this.bygger && this.c.aspect < 0.7 ? 2.1 : 0,
            Math.min(1, dt * 4)
        );
        const c = this.c,
            n = this.naa,
            // Tett inntil en vegg ser kameraet over hodet ditt, ikke rett inn i nakken.
            tett = hule ? 0 : (1 - klem((n - 1.7) / 2.4, 0, 1)) ** 2;
        c.position.set(
            this.mal.x + ux * n,
            this.mal.y + uy * n + (this.loft * n) / vil + tett * 2.1,
            this.mal.z + uz * n
        );
        // Utenfor veggen i ei hule holder kameraet seg over fjellet. Inni det er det bare mørkt.
        const oppe = hule && this.fjell ? this.fjell(c.position.x, c.position.z) + 0.9 : -1e9;
        this.over = bland(
            this.over,
            Math.max(0, oppe - c.position.y),
            this.nyhule ? 1 : Math.min(1, dt * 6)
        );
        this.nyhule = false;
        c.position.y += this.over;
        if (!hule) {
            // I bratte stup må også bakken rundt linsa være under, ellers ser du inn i fjellet.
            const { x, z } = c.position,
                y = bakke(x, z);
            c.position.y = Math.max(
                c.position.y,
                y + 0.45,
                Math.max(
                    bakke(x + 0.7, z),
                    bakke(x - 0.7, z),
                    bakke(x, z + 0.7),
                    bakke(x, z - 0.7)
                ) + 0.12
            );
        }
        c.lookAt(
            this.mal.x + Math.sin(this.vend) * tett * 0.9,
            this.mal.y + 0.35 - this.senk,
            this.mal.z + Math.cos(this.vend) * tett * 0.9
        );
        if (this.flukt) this.flyvei(dt);
        this.forfra = klem(this.forfra + (this.speil ? dt : -dt) * 2.4, 0, 1);
        if (this.forfra) this.seForfra(p, !!hule);
        if (this.rist > 0.002) {
            const t = na * 43;
            c.position.x += Math.sin(t) * this.rist * 0.35;
            c.position.y += Math.sin(t * 1.3 + 2) * this.rist * 0.35;
            c.rotation.z += Math.sin(t * 0.9) * this.rist * 0.04;
            this.rist *= Math.exp(-9 * dt);
        }
        this.spark *= Math.exp(-7 * dt);
        const syn = this.vid + p.fart * 3 + (svever ? 7 : 0) + this.spark;
        if (Math.abs(c.fov - syn) > 0.05) {
            c.fov = bland(c.fov, syn, Math.min(1, dt * 6));
            c.updateProjectionMatrix();
        }
        c.updateMatrixWorld();
        settSynsfelt(c);
    }
    /** Inn i ei hule, eller ut igjen. */
    iHule(fjell: ((x: number, z: number) => number) | null) {
        this.fjell = fjell;
        this.nyhule = true;
    }
    /** Noen har flyttet kameraet etterpå: det vi ser, må regnes ut på nytt. */
    bilde() {
        settSynsfelt(this.c);
    }
}
const iVegg = (v: Vegg, x: number, z: number) => {
    const dx = x - v.x,
        dz = z - v.z;
    if (Math.abs(dx) > 9 || Math.abs(dz) > 9) return false;
    const c = Math.cos(v.r),
        s = Math.sin(v.r);
    return Math.abs(dx * c - dz * s) < v.hl + 0.3 && Math.abs(dx * s + dz * c) < v.hb + 0.3;
};
