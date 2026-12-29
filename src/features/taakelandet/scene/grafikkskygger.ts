// Skygger i flere lag på Høy og Ultra: et lite, skarpt lag rundt deg og større lag utover, så hele
// skogen kaster skygge. Alle lagene ligger i ett ark, og de fjerne tegnes bare annethvert bilde.

import * as T from 'three';
import { rikt } from './grafikkbiter';

const HOYRE = new T.Vector3(),
    OPP = new T.Vector3(),
    MIDT = new T.Vector3(),
    FRAM = new T.Vector3(),
    TIL01 = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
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
    private nr = 0;
    /** Lagene som tegnes i dette bildet. */
    private naa: number[] = [];
    private klar = false;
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
    /** Kalles før hvert bilde. Det nærmeste laget tegnes alltid. */
    neste() {
        const n = this.ut.length;
        this.nr++;
        if (!this.klar) {
            this.naa = this.ut.map((_, i) => i);
            this.klar = true;
            return;
        }
        // Lag 1 kommer annethvert bilde, og de to ytterste deler på resten. Så langt unna synes det ikke.
        this.naa = n > 3 ? [0, this.nr & 1 ? 1 : 2 + ((this.nr >> 1) & 1)] : [0, 1 + (this.nr & 1)];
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
        FRAM.setFromMatrixColumn(c.matrixWorld, 2).negate();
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
