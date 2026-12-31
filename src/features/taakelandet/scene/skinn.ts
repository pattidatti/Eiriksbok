// Stemningen rundt lys og sol: et mykt skinn rundt lykter, fakler og bål, en varm flekk på bakken under dem, og
// solstråler som står på skrå i lufta. Alt er flater lagt oppå bildet, så det går på en skolemaskin også.

import * as T from 'three';
import { bakke } from '../regler/kart';
import { jevn, klem } from '../regler/tall';
import { felles, kvalitet } from './bygg';
import { Ildsted, ILDLYS } from './ild';

/** Så mange lys får skinn, de nærmeste først. */
const MAKS = 56,
    STRAALER = 14,
    /** Så tett står strålene. */
    RUTE = 17;

export type Lys = { p: { x: number; y: number; z: number }; k: number };

const stoff = (topp: string, frag: string, uniforms: Record<string, T.IUniform> = {}) =>
    new T.ShaderMaterial({
        uniforms,
        vertexShader: topp,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        fog: false,
        side: T.DoubleSide,
    });

const lag = (g: T.PlaneGeometry, m: T.ShaderMaterial, maks: number, orden: number) => {
    const i = new T.InstancedMesh(g, m, maks);
    i.instanceColor = new T.InstancedBufferAttribute(new Float32Array(maks * 3), 3);
    i.instanceMatrix.setUsage(T.DynamicDrawUsage);
    i.frustumCulled = false;
    i.renderOrder = orden;
    i.count = 0;
    return i;
};

/** En ring av lys: vender mot kameraet, og ligger litt foran lampa så glasset ikke skjærer den i to. */
const GLORIE = `varying vec2 v; varying vec3 f; void main(){
 v = position.xy * 2.; vec4 m = viewMatrix * modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
 float st = length(instanceMatrix[0].xyz), d = length(m.xyz);
 m.xyz *= max(0., d - .8) / max(d, .001); m.xy += position.xy * st;
 f = instanceColor * (1. - smoothstep(120., 260., d)) * smoothstep(2., 7., d);
 gl_Position = projectionMatrix * m; }`;
const PRIKK = `varying vec2 v; varying vec3 f; void main(){
 float r = length(v); if (r > 1.) discard;
 float a = pow(1. - r, 2.) * .7 + pow(max(0., 1. - r * 3.5), 2.) * .5;
 gl_FragColor = vec4(f * a, 1.); }`;
const FLEKK = `varying vec2 v; varying vec3 f; void main(){
 v = position.xz; vec4 m = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.);
 f = instanceColor * (1. - smoothstep(70., 150., length(m.xyz)));
 gl_Position = projectionMatrix * m; }`;
const FLEKKFARGE = `varying vec2 v; varying vec3 f; void main(){
 float r = length(v); if (r > 1.) discard;
 gl_FragColor = vec4(f * (1. - r) * (1. - r), 1.); }`;
/** Et bånd langs solstrålen, som alltid vender bredsida til. */
const STRAALE = `uniform vec3 sol; uniform float tid; varying vec2 v; varying vec3 f; void main(){
 v = position.xy + .5; vec4 p = modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
 float br = length(instanceMatrix[0].xyz), lang = length(instanceMatrix[1].xyz);
 vec3 tverr = normalize(cross(sol, cameraPosition - p.xyz));
 vec3 q = p.xyz + tverr * position.x * br + sol * (position.y + .5) * lang;
 float d = distance(cameraPosition.xz, p.xz);
 f = instanceColor * smoothstep(7., 22., d) * (1. - smoothstep(45., 75., d)) * (.75 + .25 * sin(tid * .5 + p.x + p.z));
 gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`;
const STRAALEFARGE = `varying vec2 v; varying vec3 f; void main(){
 float b = sin(v.x * 3.14159), a = b * b * b * smoothstep(0., .3, v.y) * (1. - smoothstep(.45, 1., v.y));
 gl_FragColor = vec4(f * a, 1.); }`;

export class Skinn {
    private glorier: T.InstancedMesh;
    private flekker: T.InstancedMesh;
    private straaler: T.InstancedMesh | null = null;
    private straaleU = { sol: felles.solRetning, tid: felles.tid };
    private hjelp = new T.Object3D();
    private farge = new T.Color();
    private opp = new T.Vector3(0, 1, 0);
    private n = new T.Vector3();

    private scene: T.Scene;

    constructor(scene: T.Scene) {
        this.scene = scene;
        this.glorier = lag(new T.PlaneGeometry(1, 1), stoff(GLORIE, PRIKK), MAKS, 4);
        const flat = new T.PlaneGeometry(2, 2, 4, 4).rotateX(-Math.PI / 2);
        const m = stoff(FLEKK, FLEKKFARGE);
        m.polygonOffset = true;
        m.polygonOffsetFactor = m.polygonOffsetUnits = -4;
        this.flekker = lag(flat, m, MAKS, 3);
        scene.add(this.glorier, this.flekker);
        // På Høy og finere lager lufta strålene selv, og de er mye finere.
        if (kvalitet.niva < 2) {
            this.straaler = lag(
                new T.PlaneGeometry(1, 1),
                stoff(STRAALE, STRAALEFARGE, this.straaleU),
                STRAALER,
                4
            );
            scene.add(this.straaler);
        }
    }
    /** Lyktene og bålene ute, nærmeste først. I hulene lyser faklene sterkt nok fra før, der er lista tom. */
    lys(alle: Lys[], stemning = 1) {
        // Der lufta og gløden alt lyser rundt lampene, holder det med litt.
        const styrke = (kvalitet.niva > 1 ? 0.45 : 1) * stemning,
            h = this.hjelp;
        let g = 0,
            f = 0;
        for (const { p, k } of alle) {
            if (g >= MAKS) break;
            if (k < 0.05) continue;
            const ild = p instanceof Ildsted,
                q = ild ? p.lampe : p,
                stor = ild ? klem(p.s, 0.4, 2) : 0.7;
            this.farge.set(ILDLYS[ild ? p.farge : 0]);
            h.position.set(q.x, q.y, q.z);
            h.quaternion.identity();
            h.scale.setScalar(2.8 + stor * 3.2);
            h.updateMatrix();
            this.glorier.setMatrixAt(g, h.matrix);
            this.glorier.setColorAt(g++, this.farge.clone().multiplyScalar(0.85 * k * styrke));
            const y = bakke(q.x, q.z);
            if (q.y - y > 6 || q.y < y - 0.5) continue;
            // Flekken legger seg etter bakken.
            this.n
                .set(
                    bakke(q.x - 1.5, q.z) - bakke(q.x + 1.5, q.z),
                    3,
                    bakke(q.x, q.z - 1.5) - bakke(q.x, q.z + 1.5)
                )
                .normalize();
            h.position.set(q.x, y + 0.14, q.z);
            h.quaternion.setFromUnitVectors(this.opp, this.n);
            h.scale.setScalar(3.2 + stor * 3);
            h.updateMatrix();
            this.flekker.setMatrixAt(f, h.matrix);
            this.flekker.setColorAt(f++, this.farge.multiplyScalar(0.5 * k * styrke));
        }
        for (const [i, n] of [
            [this.glorier, g],
            [this.flekker, f],
        ] as const) {
            i.count = n;
            i.instanceMatrix.needsUpdate = true;
            i.instanceColor!.needsUpdate = true;
        }
    }
    /**
     * Strålene står på faste steder i verden rundt eleven. `skog` er hvor mye skog det er her, 0-1, og `sol` er
     * fargen på sola. Under tak, om natta og i regn er det ingen.
     */
    sol(x: number, z: number, skog: number, sol: T.Color, under: number, stemning = 1) {
        const s = this.straaler;
        if (!s) return;
        const r = felles.solRetning.value,
            // Sterkest når sola står lavt, og inne mellom trærne.
            lavt = 1 - jevn(r.y, 0.35, 0.8),
            styrke =
                0.34 *
                Math.max(lavt, skog) *
                (1 - felles.natt.value) *
                (1 - felles.grad.value.y) *
                (1 - under) *
                stemning;
        s.visible = styrke > 0.008;
        if (!s.visible) return;
        const h = this.hjelp;
        let n = 0;
        h.quaternion.identity();
        const x0 = Math.round(x / RUTE),
            z0 = Math.round(z / RUTE);
        for (let i = -3; i <= 3 && n < STRAALER; i++)
            for (let j = -3; j <= 3 && n < STRAALER; j++) {
                const a = x0 + i,
                    b = z0 + j,
                    // Det samme tallet for samme rute, så en stråle blir stående der den står.
                    t = Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5) % 1;
                if (t > 0.42) continue;
                const px = (a + t * 2.4 - 0.5) * RUTE,
                    pz = (b + ((t * 17) % 1) - 0.5) * RUTE;
                h.position.set(px, bakke(px, pz) - 0.5, pz);
                h.scale.set(2.4 + ((t * 31) % 1) * 4, 18 + ((t * 53) % 1) * 16, 1);
                h.updateMatrix();
                s.setMatrixAt(n, h.matrix);
                s.setColorAt(n++, this.farge.copy(sol).multiplyScalar(styrke));
            }
        s.count = n;
        s.instanceMatrix.needsUpdate = true;
        s.instanceColor!.needsUpdate = true;
    }
    dispose() {
        for (const i of [this.glorier, this.flekker, this.straaler]) {
            if (!i) continue;
            this.scene.remove(i);
            i.geometry.dispose();
            (i.material as T.Material).dispose();
            i.dispose();
        }
    }
}
