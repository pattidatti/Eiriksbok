// En liten scene for å se på stilene: fire figurer på rekke, med de samme bevegelsene som i spillet.

import * as T from 'three';
import { felles } from '../bygg';
import { Folk, nyFigur, nyRolle, type Figur } from '../figur';
import type { Utstyr } from '../../regler/ting';
import { medBlekk } from './blekk';
import type { Stil } from './felles';

export type Handling = 'staa' | 'gaa' | 'lop' | 'slaa' | 'vinke' | 'hopp';
const utstyr = (o: Partial<Utstyr>) => ({ oks: 1, hakke: 1, vaapen: 1, klaer: 0, ...o }) as Utstyr;

export const oppstilling = (): Figur[] => {
    const a = nyFigur({
            kjole: '#5ea566',
            bukse: '#6a5644',
            hud: '#f7cfae',
            haar: '#d6752f',
            hode: 'fletter',
            kappe: '#b8433a',
        }),
        b = nyFigur({
            kjole: '#3f78b0',
            bukse: '#4a4a62',
            hud: '#8a5a3c',
            haar: '#33262e',
            hode: 'kort',
            sekk: '#c79a63',
        }),
        c = nyRolle('smed'),
        d = nyRolle('marked');
    a.utstyr = utstyr({ vaapen: 2 });
    b.utstyr = utstyr({ vaapen: 3, klaer: 2 });
    a.holder = 'sverd';
    c.holder = 'hammer';
    return [a, b, c, d];
};

export class Visning {
    readonly scene = new T.Scene();
    readonly kamera = new T.PerspectiveCamera(26, 1, 0.5, 60);
    readonly tegner: T.WebGLRenderer;
    readonly figurer = oppstilling();
    vend = 0.35;
    handling: Handling = 'staa';
    /** Tett på de to til venstre, for å se detaljene. */
    naer = false;
    private folk = new Map<string, Folk>();
    private naa = '';
    private sol = new T.DirectionalLight('#fff0d2', 3.1);
    private t = 0;
    constructor(el: HTMLCanvasElement, bakke = '#6fa24a') {
        const g = (this.tegner = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: true }));
        g.toneMapping = T.NeutralToneMapping;
        g.shadowMap.enabled = true;
        g.shadowMap.type = T.PCFSoftShadowMap;
        this.scene.fog = new T.FogExp2('#ffffff', 0);
        const s = this.sol,
            c = s.shadow.camera;
        s.position.set(4, 7.5, 6);
        s.castShadow = true;
        s.shadow.mapSize.set(2048, 2048);
        c.left = c.bottom = -4;
        c.right = c.top = 4;
        s.shadow.bias = -0.0004;
        s.shadow.normalBias = 0.02;
        const k = new T.DirectionalLight('#b9c8ff', 0.9);
        k.position.set(-5, 4, -6);
        this.scene.add(s, k, new T.HemisphereLight('#cfe0ff', '#7d8a5c', 1.7));
        const plate = new T.Mesh(
            new T.CylinderGeometry(60, 60, 0.22, 48),
            new T.MeshLambertMaterial({ color: bakke })
        );
        plate.position.y = -0.11;
        plate.receiveShadow = true;
        this.scene.add(plate);
    }
    /** Med `strek` får stilen blekkstrek og harde skygger, og med `detaljer` malte klær, metall og hår. */
    vis(stil: Stil | null, strek = false, detaljer = false) {
        stil &&= medBlekk(stil, strek, detaljer);
        const id = stil?.id ?? 'naa';
        if (!this.folk.has(id)) this.folk.set(id, new Folk(this.scene, false, stil));
        this.folk.get(this.naa)?.tom();
        this.folk.get(this.naa)?.ferdig();
        this.naa = id;
    }
    passe(b: number, h: number, tetthet: number) {
        this.tegner.setPixelRatio(tetthet);
        this.tegner.setSize(b, h, false);
        const k = this.kamera,
            f = b / h;
        k.aspect = f;
        // Smale skjermer må lenger unna for å få med alle.
        const ut = this.naer ? Math.max(3.3, 5.4 / f) : Math.max(7.2, 11.8 / f),
            x = this.naer ? -1.28 : 0;
        k.position.set(x, this.naer ? 1.4 : 1.15, ut);
        k.lookAt(x, this.naer ? 1.22 : 1.02, 0);
        k.updateProjectionMatrix();
    }
    steg(dt: number) {
        this.t += dt;
        felles.tid.value += dt;
        const c = Math.cos(this.vend),
            s = Math.sin(this.vend);
        this.figurer.forEach((f, i) => {
            const x = (i - 1.5) * 1.28,
                z = i === 1 || i === 2 ? 0.12 : -0.1,
                h = this.handling;
            f.x = x;
            f.z = z;
            f.r = f.vilR = Math.atan2(s, c);
            const vil = h === 'gaa' ? 0.45 : h === 'lop' ? 1 : 0;
            f.fart += (vil - f.fart) * Math.min(1, dt * 6);
            f.fase += dt * (h === 'gaa' ? 6.2 : 11) * (f.fart > 0.03 ? 1 : 0);
            f.gjor = h === 'vinke' ? 'vinke' : i === 2 && h === 'staa' ? 'hamre' : null;
            if (h === 'slaa') {
                f.slag = f.slag < 0 ? 0 : f.slag + dt / 0.62;
                if (f.slag > 1.25) {
                    f.slag = 0;
                    f.kombo = (f.kombo % 3) + 1;
                }
            } else f.slag = -1;
            const u = (this.t * 1.15 + i * 0.13) % 1.5;
            f.luft = h === 'hopp' && u < 0.75 ? 1 : 0;
            f.y = f.luft ? Math.sin((u / 0.75) * Math.PI) * 0.85 : 0;
            f.vy = f.luft ? Math.cos((u / 0.75) * Math.PI) * 4 : 0;
        });
        const folk = this.folk.get(this.naa);
        if (!folk) return;
        folk.tom();
        for (const f of this.figurer) folk.tegn(f.slag > 1 ? { ...f, slag: -1 } : f);
        folk.ferdig();
        this.tegner.render(this.scene, this.kamera);
    }
    /** Trekanter og tegnekall for de fire figurene, uten bakken. */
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
