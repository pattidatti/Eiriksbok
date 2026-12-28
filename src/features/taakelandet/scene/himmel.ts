// Himmelen, sola, disen og skyene. Et døgn i spillet varer seksten minutter.

import * as T from 'three';
import { bland, jevn, klem } from '../regler/tall';
import { felles, kobleDis } from './bygg';

export const DOGN = 16 * 60;

type Stemning = {
    /** Klokka, 0-24. */
    t: number;
    sol: string;
    styrke: number;
    opp: string;
    ned: string;
    fyll: number;
    topp: string;
    dis: string;
    varm: string;
    natt: number;
};
// Dagen er klar og varm. Disen drar alltid litt mot fiolett, for der ute ligger Tåkelandet.
// prettier-ignore
const STEMNING: Stemning[] = [
    { t: 0,    sol: '#9db8ff', styrke: 0.95, opp: '#7f93dd', ned: '#3a3560', fyll: 1.25, topp: '#141338', dis: '#393570', varm: '#5a5aa0', natt: 1 },
    { t: 4.6,  sol: '#9db8ff', styrke: 0.9, opp: '#8a96dd', ned: '#3f3866', fyll: 1.25, topp: '#1f1d4f', dis: '#54498a', varm: '#8a6aa8', natt: 1 },
    { t: 6.2,  sol: '#ffb27a', styrke: 2.1, opp: '#d9c6ff', ned: '#7a6a74', fyll: 1.35, topp: '#6f86d6', dis: '#e3b9cf', varm: '#ffcf9a', natt: 0.15 },
    { t: 8.5,  sol: '#ffe2b0', styrke: 2.9, opp: '#cfe4ff', ned: '#8f9a6a', fyll: 1.35, topp: '#4f9be0', dis: '#cfd6f0', varm: '#fff0cf', natt: 0 },
    { t: 13,   sol: '#fff2d6', styrke: 3.1, opp: '#cbe6ff', ned: '#96a066', fyll: 1.4, topp: '#3f92e2', dis: '#c3d5f2', varm: '#f6f0e4', natt: 0 },
    { t: 17.2, sol: '#ffd092', styrke: 3.0, opp: '#e0d4ff', ned: '#927f62', fyll: 1.3, topp: '#5c86d8', dis: '#e2c9dc', varm: '#ffd9a0', natt: 0 },
    { t: 19.2, sol: '#ffb285', styrke: 2.0, opp: '#c4b2ec', ned: '#75607a', fyll: 1.45, topp: '#54489f', dis: '#c98bb0', varm: '#ff9d6a', natt: 0.45 },
    { t: 20.8, sol: '#9db0ff', styrke: 0.95, opp: '#8a8ade', ned: '#403862', fyll: 1.25, topp: '#221f58', dis: '#5b4a8c', varm: '#8a5f9c', natt: 0.95 },
    { t: 24,   sol: '#9db8ff', styrke: 0.95, opp: '#7f93dd', ned: '#3a3560', fyll: 1.25, topp: '#141338', dis: '#393570', varm: '#5a5aa0', natt: 1 },
];
const A = new T.Color(),
    B = new T.Color();
const farge = (a: string, b: string, t: number, ut: T.Color) => ut.copy(A.set(a)).lerp(B.set(b), t);

export class Himmel {
    readonly sol = new T.DirectionalLight('#fff', 3);
    readonly fyll = new T.HemisphereLight('#fff', '#888', 1);
    readonly dis = new T.FogExp2('#c3d5f2', 0.00023);
    /** Klokka i timer. */
    klokke = 9;
    /** 1 når du er i ei hule. Da styrer hula lyset. */
    under = 0;
    private kuppel: T.Mesh<T.SphereGeometry, T.ShaderMaterial>;
    private skyer: T.InstancedMesh;
    private skyPlass: { a: number; d: number; h: number; s: number; f: number }[] = [];
    private topp = new T.Color();
    private horisont = new T.Color();
    private varm = new T.Color();

    constructor(scene: T.Scene, skygge: number) {
        scene.fog = this.dis;
        const s = this.sol;
        if (skygge) {
            s.castShadow = true;
            s.shadow.mapSize.setScalar(skygge);
            const c = s.shadow.camera;
            c.left = c.bottom = -46;
            c.right = c.top = 46;
            c.near = 10;
            c.far = 260;
            s.shadow.bias = -0.0006;
            s.shadow.normalBias = 0.05;
        }
        scene.add(s, s.target, this.fyll);
        this.kuppel = new T.Mesh(
            new T.SphereGeometry(1, 24, 16),
            new T.ShaderMaterial({
                side: T.BackSide,
                depthWrite: false,
                depthTest: false,
                fog: false,
                uniforms: {
                    topp: { value: new T.Vector3() },
                    dis: { value: new T.Vector3() },
                    varm: { value: new T.Vector3() },
                    sol: felles.solRetning,
                    natt: felles.natt,
                    tid: felles.tid,
                    hule: { value: 0 },
                },
                vertexShader:
                    'varying vec3 r; void main(){ r = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10., 1.); gl_Position = p.xyww; }',
                fragmentShader: `varying vec3 r; uniform vec3 topp, dis, varm, sol; uniform float natt, tid, hule;
 float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
 void main(){ vec3 d = normalize(r); float y = max(0., d.y);
 vec3 f = mix(dis, topp, 1. - exp(-y * 3.4));
 float s = max(dot(d, sol), 0.);
 f = mix(f, varm, pow(s, 5.) * .75 * exp(-y * 1.6));
 f += varm * (smoothstep(.9988, .9993, s) * (1. - natt) * 1.2 + pow(s, 180.) * .35);
 float maane = smoothstep(.99925, .9995, s) * natt; f = mix(f, vec3(1., .98, .9), maane);
 vec3 g = floor(d * 140.); float st = step(.9968, h(g)) * smoothstep(.02, .3, y) * natt;
 f += st * (.55 + .45 * sin(tid * 2. + h(g + 3.) * 40.));
 gl_FragColor = vec4(mix(f, dis, hule), 1.); }`,
            })
        );
        this.kuppel.frustumCulled = false;
        this.kuppel.renderOrder = -10;
        scene.add(this.kuppel);
        const g = new T.IcosahedronGeometry(1, 1),
            m = new T.MeshLambertMaterial({
                color: '#fff',
                flatShading: true,
                transparent: true,
                opacity: 0.94,
                emissive: '#b9b4dd',
                emissiveIntensity: 0.28,
            });
        m.onBeforeCompile = kobleDis;
        this.skyer = new T.InstancedMesh(g, m, 90);
        this.skyer.frustumCulled = false;
        for (let i = 0; i < 18; i++) {
            const a = Math.random() * 6.283,
                d = 500 + Math.random() * 2300,
                h = 330 + Math.random() * 190,
                s = 45 + Math.random() * 60;
            for (let k = 0; k < 5; k++)
                this.skyPlass.push({
                    a: a + ((k - 2) * s * 0.85) / d,
                    d: d + (Math.random() - 0.5) * s,
                    h: h + (Math.random() - 0.3) * s * 0.25,
                    s: s * (1 - Math.abs(k - 2) * 0.24),
                    f: 0.4,
                });
        }
        scene.add(this.skyer);
    }
    get natt() {
        return felles.natt.value;
    }
    oppdater(dt: number, mal: T.Vector3) {
        this.klokke = (this.klokke + (dt * 24) / DOGN) % 24;
        const k = this.klokke;
        let i = 0;
        while (STEMNING[i + 1].t < k) i++;
        const a = STEMNING[i],
            b = STEMNING[i + 1],
            t = jevn(k, a.t, b.t),
            u = this.under;
        felles.natt.value = bland(a.natt, b.natt, t);
        farge(a.sol, b.sol, t, this.sol.color);
        this.sol.intensity = bland(a.styrke, b.styrke, t) * (1 - u);
        farge(a.opp, b.opp, t, this.fyll.color);
        farge(a.ned, b.ned, t, this.fyll.groundColor);
        this.fyll.intensity = bland(a.fyll, b.fyll, t);
        farge(a.topp, b.topp, t, this.topp);
        farge(a.dis, b.dis, t, this.horisont);
        farge(a.varm, b.varm, t, this.varm);
        if (u > 0) {
            felles.natt.value = 1;
            this.fyll.color.lerp(A.set('#8f7fe0'), u);
            this.fyll.groundColor.lerp(A.set('#4a2f5e'), u);
            this.fyll.intensity = bland(this.fyll.intensity, 1.15, u);
            this.horisont.lerp(A.set('#150e26'), u);
        }
        // Sola går fra øst til vest. Om natta står månen på samme sted på himmelen.
        const dag = k > 5.4 && k < 20,
            v = dag ? klem((k - 5.4) / 14.6, 0, 1) : ((k + 4) % 24) / 9.4,
            h = Math.sin(v * Math.PI),
            r = felles.solRetning.value
                .set(Math.cos(v * Math.PI), 0.16 + h * (dag ? 0.95 : 0.7), 0.52)
                .normalize();
        this.sol.position.copy(mal).addScaledVector(r, 130);
        this.sol.target.position.copy(mal);
        this.dis.color.copy(this.horisont);
        this.dis.density = bland(0.00023, 0.021, u);
        const s = (c: T.Color, v: T.Vector3) => {
            A.copy(c).convertLinearToSRGB();
            v.set(A.r, A.g, A.b);
        };
        const un = this.kuppel.material.uniforms;
        s(this.topp, un.topp.value);
        s(this.horisont, un.dis.value);
        s(this.varm, un.varm.value);
        un.hule.value = u;
        s(u > 0.5 ? this.horisont : this.varm, felles.disSol.value);
        this.skyer.visible = u < 0.5;
        if (this.skyer.visible) {
            const mm = new T.Matrix4();
            this.skyPlass.forEach((p, i) => {
                const an = p.a + felles.tid.value * 0.0009;
                mm.makeScale(p.s, p.s * p.f, p.s * 0.7);
                mm.setPosition(mal.x + Math.cos(an) * p.d, p.h, mal.z + Math.sin(an) * p.d);
                this.skyer.setMatrixAt(i, mm);
            });
            this.skyer.instanceMatrix.needsUpdate = true;
        }
    }
    dispose() {
        this.kuppel.geometry.dispose();
        this.kuppel.material.dispose();
        this.skyer.geometry.dispose();
        (this.skyer.material as T.Material).dispose();
        this.sol.shadow.map?.dispose();
    }
}
