// Skygger i flere lag på Høy og Ultra: et lite, skarpt lag rundt deg og større lag utover, så hele
// skogen kaster skygge. Alle lagene ligger i ett ark, og i hvert bilde tegnes bare det som trenger det mest.

import * as T from 'three';
import { rikt } from './grafikkbiter';

const HOYRE = new T.Vector3(),
    OPP = new T.Vector3(),
    MIDT = new T.Vector3(),
    FRAM = new T.Vector3(),
    TIL01 = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
/** Hvor mange bilder det går mellom hver gang et lag tegnes. Det du står i, må følge med på føttene dine. */
const HVERT = [2, 3, 6, 9];
/** Så langt mot sola vi leter etter ting som kaster skygge inn i laget. */
const BAK = 230;

/** three sender også med nummeret på utsnittet, men typene sier det ikke. */
type Skygge = Omit<T.DirectionalLightShadow, 'updateMatrices' | 'getViewport'> & {
    updateMatrices: (l: T.Light, nr?: number) => void;
    getViewport: (nr: number) => T.Vector4;
};
export class Kaskader {
    private readonly side: number;
    private readonly ut: number[];
    private readonly ark: T.WebGLRenderTarget;
    private readonly tegner: T.WebGLRenderer;
    private sol: T.DirectionalLight;
    private c: T.PerspectiveCamera;
    /** Lagene som tegnes i dette bildet. */
    private naa: number[] = [];
    private klar = false;
    /** Hvor kameraet var og så da hvert lag ble tegnet, og hvor mange bilder siden det er. */
    private sist = Array.from({ length: 4 }, () => ({
        alder: 0,
        x: 0,
        y: 0,
        z: 0,
        fx: 0,
        fy: 0,
        fz: 0,
    }));
    private rute = new T.Vector4();

    /** `ut` er hvor mange meter fra kameraet hvert lag rekker, `side` er piksler per lag. */
    constructor(
        tegner: T.WebGLRenderer,
        sol: T.DirectionalLight,
        c: T.PerspectiveCamera,
        ut: number[],
        side: number
    ) {
        this.tegner = tegner;
        this.sol = sol;
        this.c = c;
        this.ut = ut;
        this.side = side = Math.min(side, tegner.capabilities.maxTextureSize / 2);
        const dybde = new T.DepthTexture(side * 2, side * 2, T.UnsignedIntType);
        dybde.compareFunction = T.LessEqualCompare;
        dybde.minFilter = dybde.magFilter = T.LinearFilter;
        this.ark = new T.WebGLRenderTarget(side * 2, side * 2, {
            minFilter: T.NearestFilter,
            magFilter: T.NearestFilter,
            // Skyggen leses fra dybden. Fargebildet må finnes, men ingen ser på det, så det er så lite som
            // det kan bli: én byte per piksel i stedet for fire. På Ultra+ er det 108 MB spart.
            format: T.RedFormat,
            depthTexture: dybde,
        });
        // three visker hele arket før hver tegning. Et tomt utsnitt hindrer det, så de fjerne lagene blir stående.
        this.ark.scissorTest = true;
        this.ark.scissor.set(0, 0, 0, 0);
        rikt.kaskT.value = dybde;
        const s = sol.shadow as unknown as Skygge,
            storrelse = new T.Vector2(2, 2);
        sol.castShadow = true;
        s.mapSize.setScalar(side);
        s.map = this.ark;
        s.bias = 0;
        s.normalBias = 0;
        s.getFrameExtents = () => storrelse;
        s.getViewportCount = () => this.naa.length;
        s.getViewport = (i) => {
            const l = this.naa[i];
            return this.rute.set(l & 1, l >> 1, 1, 1);
        };
        s.updateMatrices = (_l: T.Light, i = 0) => this.siktInn(this.naa[i]);
        s.camera.matrixAutoUpdate = false;
        s.camera.matrixWorldAutoUpdate = false;
    }
    /**
     * Kalles før hvert bilde, og velger laget som trenger det mest. Som regel holder det med ett: det nærmeste
     * annethvert bilde, og de andre etter tur. Snur du deg fort, kommer de du ser mot, foran i køen.
     */
    neste() {
        if (!this.klar) {
            this.naa = this.ut.map((_, i) => i);
            this.klar = true;
            return;
        }
        const e = this.c.matrixWorld.elements;
        let best = 0,
            nest = 0,
            topp = -1,
            nesttopp = -1;
        for (let l = 0; l < this.ut.length; l++) {
            const s = this.sist[l],
                snudd = Math.hypot(e[8] - s.fx, e[9] - s.fy, e[10] - s.fz),
                flyttet = Math.hypot(e[12] - s.x, e[13] - s.y, e[14] - s.z),
                haster = ++s.alder / HVERT[l] + snudd * 4 + flyttet / (this.ut[l] * 0.12);
            if (haster > topp) [nest, nesttopp, best, topp] = [best, topp, l, haster];
            else if (haster > nesttopp) [nest, nesttopp] = [l, haster];
        }
        this.naa = nesttopp > 1.7 ? [best, nest] : [best];
    }
    /** Alt må tegnes på nytt, for eksempel når eleven har flyttet seg langt. */
    altPaaNytt() {
        this.klar = false;
    }
    private siktInn(l: number) {
        const s = this.sol.shadow,
            k = s.camera,
            c = this.c,
            til = this.ut[l],
            fra = l ? this.ut[l - 1] * 0.8 : 0.2,
            tan = Math.tan((c.fov * Math.PI) / 360),
            q = tan * tan * (1 + c.aspect * c.aspect);
        // Den minste kula som rommer denne delen av det kameraet ser.
        const m = Math.min(til, ((til + fra) / 2) * (1 + q)),
            r = Math.ceil(Math.hypot(til - m, til * Math.sqrt(q)) * 4) / 4;
        FRAM.setFromMatrixColumn(c.matrixWorld, 2);
        const h = this.sist[l],
            e = c.matrixWorld.elements;
        Object.assign(h, {
            alder: 0,
            x: e[12],
            y: e[13],
            z: e[14],
            fx: FRAM.x,
            fy: FRAM.y,
            fz: FRAM.z,
        });
        FRAM.negate();
        MIDT.setFromMatrixPosition(c.matrixWorld).addScaledVector(FRAM, m);
        const mot = this.sol.position.clone().sub(this.sol.target.position).normalize();
        HOYRE.set(mot.z, 0, -mot.x).normalize();
        OPP.crossVectors(mot, HOYRE);
        // Laget flyttes i hele piksler, ellers kryper kantene når du går.
        const t = (2 * r) / this.side,
            a = Math.round(MIDT.dot(HOYRE) / t) * t - MIDT.dot(HOYRE),
            b = Math.round(MIDT.dot(OPP) / t) * t - MIDT.dot(OPP);
        MIDT.addScaledVector(HOYRE, a).addScaledVector(OPP, b);
        k.left = k.bottom = -r;
        k.right = k.top = r;
        k.near = 0;
        k.far = r * 2 + BAK;
        k.updateProjectionMatrix();
        MIDT.addScaledVector(mot, r + BAK);
        k.matrixWorld.makeBasis(HOYRE, OPP, mot).setPosition(MIDT);
        k.matrixWorldInverse.copy(k.matrixWorld).invert();
        const M = rikt.kaskM.value[l].multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse);
        s.getFrustum().setFromProjectionMatrix(M);
        M.premultiply(TIL01);
        rikt.kaskI.value[l].set(t, 1 / (this.side * 2), k.far, 1 / (2 * r));
        // Visk bare denne ruta.
        const st = this.tegner.state,
            n = this.side;
        st.setScissorTest(true);
        st.scissor(new T.Vector4((l & 1) * n, (l >> 1) * n, n, n));
        this.tegner.clear(true, true, false);
    }
    dispose() {
        this.ark.depthTexture?.dispose();
        this.ark.dispose();
        rikt.kaskT.value = null;
    }
}
