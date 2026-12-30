// En liten scene for å se på stilene: fire figurer på rekke, med de samme bevegelsene som i spillet.

import * as T from 'three';
import { lagTilfeldig, rutetall } from '../../../src/features/taakelandet/regler/tall';
import type { Utstyr } from '../../../src/features/taakelandet/regler/ting';
import { felles, settKvalitet, stoff } from '../../../src/features/taakelandet/scene/bygg';
import {
    Folk,
    nyFigur,
    nyRolle,
    tilfeldigUtseende,
    type Figur,
} from '../../../src/features/taakelandet/scene/figur';
import { gangtakt } from '../../../src/features/taakelandet/scene/gang';
import { lagSkyggekart } from '../../../src/features/taakelandet/scene/lettelys';
import type { Rolle } from '../../../src/features/taakelandet/scene/roller';

export type Handling = 'staa' | 'gaa' | 'lop' | 'slaa' | 'vinke' | 'hopp';

/** Spillerne: ulike hår og farger, med kjole, skinnvest, rustning og en kappe fra samlingen. */
const spillere = () =>
    (
        [
            [{ kjole: '#5ea566', hud: '#f2c9a6', haar: '#d6752f', hode: 'fletter' }, 0, 2],
            [{ kjole: '#3f78b0', hud: '#8b5738', haar: '#33262e', hode: 'kort' }, 1, 1],
            [{ kjole: '#c9533b', hud: '#ecb78e', haar: '#54392a', hode: 'skjegg' }, 2, 3],
            [{ kjole: '#7e5fb8', hud: '#673d27', haar: '#382a36', hode: 'krolle' }, 2, 2],
        ] as const
    ).map(([u, klaer, vaapen], i) => {
        const f = nyFigur({
            bukse: '#4a4a62',
            bygning: 'hogd',
            sekk: i ? '#c79a63' : undefined,
            ...u,
        });
        f.utstyr = { oks: 1, hakke: 1, vaapen, klaer } as unknown as Utstyr;
        return f;
    });
const jobber = (...r: Rolle[]) => r.map(nyRolle);
/** Fire innbyggere uten jobb, med hvert sitt ansikt. */
const innbyggere = () => {
    const r = lagTilfeldig(12);
    return [0, 1, 2, 3].map((n) => nyFigur({ ...tilfeldigUtseende(r), ansikt: n }));
};
export const GRUPPER: Record<string, () => Figur[]> = {
    spillere,
    torget: () => jobber('marked', 'vert', 'kokk', 'utroper'),
    verksted: () => jobber('smed', 'snekker', 'krukkemaker', 'kusk'),
    kontor: () => [...jobber('bank', 'tomt', 'kart'), ...innbyggere().slice(1, 2)],
    innbyggere,
};

/** Stoffene i spillet ganger med en farge i hvert hjørne. */
const hvit = (g: T.BufferGeometry) =>
    g.setAttribute(
        'color',
        new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)
    );
/** Antall tuer på bakken. Uten dem ser det ut som figurene går på stedet. */
const TUER = 90;
export class Visning {
    readonly scene = new T.Scene();
    readonly kamera = new T.PerspectiveCamera(26, 1, 0.5, 60);
    readonly tegner: T.WebGLRenderer;
    figurer: Figur[] = [];
    vend = 0.35;
    handling: Handling = 'staa';
    /** Tett på de to til venstre, for å se detaljene. */
    naer = false;
    private folk: Folk;
    private sol = new T.DirectionalLight('#fff0d8', 4.2);
    private t = 0;
    private fart = 0;
    /** Der figurene er kommet. */
    private her = new T.Vector3();
    private plate: T.Mesh;
    private tuer: T.InstancedMesh;
    constructor(el: HTMLCanvasElement, bakke = '#6fa24a') {
        settKvalitet(1);
        // Uten fargene fra været i spillet.
        felles.grad.value.x = -1;
        const g = (this.tegner = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true }));
        g.toneMapping = T.NeutralToneMapping;
        g.shadowMap.enabled = true;
        g.shadowMap.type = T.PCFShadowMap;
        this.scene.fog = new T.FogExp2('#ffffff', 0);
        const s = this.sol,
            c = s.shadow.camera;
        s.position.set(4, 7.5, 6);
        s.castShadow = true;
        c.left = c.bottom = -4;
        c.right = c.top = 4;
        s.shadow.bias = -0.0004;
        s.shadow.normalBias = 0.02;
        lagSkyggekart(s.shadow, 2048);
        const k = new T.DirectionalLight('#b9c8ff', 0.9);
        k.position.set(-5, 4, -6);
        this.scene.add(s, k, new T.HemisphereLight('#cfe0ff', '#9a8a6c', 2.6));
        const plate = (this.plate = new T.Mesh(
            hvit(new T.CylinderGeometry(60, 60, 0.22, 48)),
            stoff({ color: bakke })
        ));
        plate.position.y = -0.11;
        plate.receiveShadow = true;
        this.scene.add(plate, s.target);
        this.tuer = new T.InstancedMesh(
            hvit(new T.CylinderGeometry(0.16, 0.2, 0.012, 7)),
            stoff({ color: '#7fb257' }),
            TUER
        );
        this.tuer.frustumCulled = false;
        this.tuer.receiveShadow = true;
        this.scene.add(this.tuer);
        this.folk = new Folk(this.scene, false, true);
    }
    vis(gruppe: string) {
        this.figurer = GRUPPER[gruppe]();
    }
    passe(b: number, h: number, tetthet: number) {
        this.tegner.setPixelRatio(tetthet);
        this.tegner.setSize(b, h, false);
        const k = this.kamera,
            f = b / h;
        k.aspect = f;
        // Smale skjermer må lenger unna for å få med alle.
        const ut = this.naer ? Math.max(3.3, 5.4 / f) : Math.max(7.2, 11.8 / f),
            x = this.naer ? -1.28 : 0,
            ned = this.naer ? 0.28 : 0;
        k.position.set(this.her.x + x, 1.15 + ned * 1.4, this.her.z + ut);
        k.lookAt(this.her.x + x, 1.06 + ned, this.her.z);
        k.updateProjectionMatrix();
    }
    steg(dt: number) {
        this.t += dt;
        felles.tid.value += dt;
        const c = Math.cos(this.vend),
            s = Math.sin(this.vend);
        const vil = this.handling === 'gaa' ? 0.4 : this.handling === 'lop' ? 1 : 0;
        this.fart += (vil * 6 - this.fart) * Math.min(1, dt * 9);
        this.flytt(s * this.fart * dt, c * this.fart * dt);
        this.figurer.forEach((f, i) => {
            const x = (i - 1.5) * 1.28,
                z = i === 1 || i === 2 ? 0.12 : -0.1,
                h = this.handling;
            f.r = f.vilR = Math.atan2(s, c);
            f.fart += (vil - f.fart) * Math.min(1, dt * 9);
            f.fase += dt * gangtakt(f.fart) * (f.fart > 0.03 ? 1 : 0);
            // De flytter seg på ordentlig, og kameraet følger med.
            f.x = x + this.her.x;
            f.z = z + this.her.z;
            f.gjor = h === 'vinke' ? 'vinke' : null;
            f.holder = h === 'slaa' && f.utstyr ? 'sverd' : null;
            if (h === 'slaa' && f.utstyr) {
                f.slag = f.slag < 0 ? 0 : f.slag + dt / 0.5;
                if (f.slag > 1.25) {
                    f.slag = 0;
                    f.kombo = (f.kombo % 3) + 1;
                }
            } else f.slag = -1;
            const u = (this.t + i * 0.13) % 1.6;
            f.luft = h === 'hopp' && u < 0.75 ? 1 : 0;
            f.y = f.luft ? Math.sin((u / 0.75) * Math.PI) * 0.85 : 0;
            f.vy = f.luft ? Math.cos((u / 0.75) * Math.PI) * 4 : 0;
        });
        const { folk } = this;
        folk.tom();
        for (const f of this.figurer) folk.tegn(f.slag > 1 ? { ...f, slag: -1 } : f);
        folk.ferdig();
        this.tegner.render(this.scene, this.kamera);
    }
    /** Flytter kameraet, sola og bakken dit figurene går. */
    private flytt(dx: number, dz: number) {
        const { her } = this;
        her.x += dx;
        her.z += dz;
        this.kamera.position.x += dx;
        this.kamera.position.z += dz;
        this.sol.position.set(her.x + 4, 7.5, her.z + 6);
        this.sol.target.position.copy(her);
        this.plate.position.set(her.x, -0.11, her.z);
        // De samme tuene brukes om igjen: de som havner bak, dukker opp foran.
        const m = new T.Matrix4(),
            rundt = (n: number, midt: number) => midt + ((((n - midt + 9) % 18) + 18) % 18) - 9;
        for (let i = 0; i < TUER; i++) {
            const k = 0.5 + rutetall(i, 3, 1) * 0.8;
            m.makeScale(k, 1, k * 0.8).setPosition(
                rundt(rutetall(i, 1, 1) * 18, her.x),
                0.006,
                rundt(rutetall(i, 2, 1) * 18, her.z)
            );
            this.tuer.setMatrixAt(i, m);
        }
        this.tuer.instanceMatrix.needsUpdate = true;
    }
    /** Trekanter og tegnekall for figurene, uten bakken. */
    tall() {
        let trekanter = 0,
            kall = 0;
        this.scene.traverse((o) => {
            if (!(o instanceof T.InstancedMesh) || !o.count || !o.visible) return;
            trekanter +=
                ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) * o.count;
            kall++;
        });
        return { trekanter: Math.round(trekanter / this.figurer.length), kall };
    }
}
