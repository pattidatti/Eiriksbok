// Kappene av lys på stjernerustningen: ett bånd fra hver skulder, som blafrer på hver sin side av sekken.
// De er bare lys, så de legges oppå det som er bak, og dekker aldri noe.

import * as T from 'three';
import type { Figur } from './figur';
import { kvalitet } from './bygg';
import { ETTER_OYET } from './frisikt';

const MAKS = 24,
    BRED = 6,
    LANG = 12;
/** Ei duk der u går over båndet og v går nedover. Plassen regnes ut i skjermkortet. */
const form = () => {
    const g = new T.InstancedBufferGeometry(),
        p: number[] = [],
        u: number[] = [],
        ix: number[] = [];
    for (const s of [-1, 1]) {
        const fra = p.length / 3;
        for (let j = 0; j <= LANG; j++)
            for (let i = 0; i <= BRED; i++) {
                p.push(s, 0, 0);
                u.push(i / BRED, j / LANG);
            }
        for (let j = 0; j < LANG; j++)
            for (let i = 0; i < BRED; i++) {
                const a = fra + j * (BRED + 1) + i,
                    c = a + BRED + 1;
                ix.push(a, c, a + 1, a + 1, c, c + 1);
            }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    return g;
};
export class Lyskappe {
    private m: T.InstancedMesh;
    private data: T.InstancedBufferAttribute;
    private tid = { value: 0 };
    constructor(til: T.Object3D) {
        const g = form();
        this.data = new T.InstancedBufferAttribute(new Float32Array(MAKS * 4), 4);
        this.data.setUsage(T.DynamicDrawUsage);
        g.setAttribute('liv', this.data);
        const mat = new T.MeshBasicMaterial({
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
            // Lyset legges til, men demper det bak så vidt. Ellers ble det grønt over gress.
            blending: T.CustomBlending,
            blendSrc: T.OneFactor,
            blendDst: T.OneMinusSrcAlphaFactor,
            fog: false,
        });
        mat.forceSinglePass = true;
        mat.onBeforeCompile = (s) => {
            s.uniforms.tidK = this.tid;
            s.vertexShader =
                `attribute vec4 liv; varying vec2 vDuk; varying float vTakt; uniform float tidK;\n` +
                s.vertexShader.replace(
                    '#include <begin_vertex>',
                    `float sideK = position.x, uK = uv.x, vK = uv.y; vDuk = uv; vTakt = liv.x;
 // Smalt og festet på skulderen, bredere nedover, og løftet bakover av farten.
 float bolgeK = sin(tidK * 2.6 - vK * 6.5 + liv.x + sideK) * .055 + sin(tidK * 4.7 - vK * 11. + liv.x * 2.) * .02;
 float lK = 1.02 + .1 * sin(tidK * 1.1 + liv.x + sideK), vinkK = (.2 + liv.y * .85) * (.35 + .65 * vK);
 float bredK = mix(.06, .21, pow(vK, .7)) * (1. - .55 * smoothstep(.72, 1., vK));
 vec3 transformed = vec3(sideK * (.225 + .1 * vK + (uK - .5) * bredK * 2. + bolgeK * .55),
  .63 - lK * vK * cos(vinkK) + .035 * sin(uK * 3.14),
  -.13 - lK * vK * sin(vinkK) - .05 * vK - abs(uK - .5) * .1 * vK + bolgeK * (.4 + vK));`
                );
            s.fragmentShader =
                `varying vec2 vDuk; varying float vTakt; uniform float tidK;\n` +
                s.fragmentShader.replace(
                    '#include <opaque_fragment>',
                    `float kantK = 1. - abs(vDuk.x - .5) * 2., nedK = vDuk.y;
 // Striper av lys som renner nedover, lysest i kantene og ved skulderen.
 float strK = .5 + .5 * sin(vDuk.x * 21. + sin(nedK * 5. - tidK * 1.6 + vTakt) * 1.4);
 float renK = .6 + .4 * sin(nedK * 13. - tidK * 3.4 + vTakt + vDuk.x * 4.);
 float aK = smoothstep(0., .3, kantK) * pow(1. - nedK, .75) * (.3 + .32 * strK * renK) + smoothstep(.34, .05, abs(kantK - .16)) * .4 * (1. - nedK);
 vec2 ruteK = vec2(vDuk.x * 5., nedK * 17. - tidK * .5); vec2 idK = floor(ruteK);
 float tilK = fract(sin(dot(idK + floor(vTakt * 9.), vec2(12.99, 78.23))) * 43758.5);
 float stjK = step(.8, tilK) * smoothstep(.34, .0, length(fract(ruteK) - .5)) * (.5 + .5 * sin(tidK * 3. + tilK * 60.));
 vec3 farK = mix(vec3(.5, .86, 1.), vec3(.5, .52, 1.), nedK);
 outgoingLight = (farK * aK * .85 + vec3(1., .96, .8) * stjK * (1. - nedK)) * ${kvalitet.niva > 1 ? '1.25' : '1.'};
 diffuseColor.a = clamp(aK * .8, 0., .7);
#include <opaque_fragment>`
                );
        };
        mat.customProgramCacheKey = () => 'taake-lyskappe';
        this.m = new T.InstancedMesh(g, mat, MAKS);
        this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.m.frustumCulled = false;
        this.m.renderOrder = ETTER_OYET + 1;
        this.m.count = 0;
        this.m.visible = false;
        til.add(this.m);
    }
    tom() {
        this.m.count = 0;
    }
    legg(bryst: T.Matrix4, f: Figur) {
        const n = this.m.count;
        if (n >= MAKS) return;
        this.m.setMatrixAt(n, bryst);
        this.data.setXYZW(n, f.id * 1.7, Math.min(1.3, f.fart + f.luft * 0.7), 0, 0);
        this.m.count++;
    }
    ferdig(t: number) {
        this.tid.value = t;
        this.m.visible = this.m.count > 0;
        if (!this.m.count) return;
        this.m.instanceMatrix.needsUpdate = true;
        this.data.needsUpdate = true;
    }
    dispose() {
        this.m.removeFromParent();
        this.m.geometry.dispose();
        (this.m.material as T.Material).dispose();
        this.m.dispose();
    }
}
