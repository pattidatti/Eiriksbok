// Tegner bildene av dem som jobber i byen. Spillet bruker ferdige filer i
// public/images/taakelandet/folk/. Kjør `node scripts/taake-folk.mjs` når klærne er endret.
// Hvert bilde er mange tegninger lagt oppå hverandre, der lyset flytter seg litt hver gang.
// Det gir myke skygger som ville vært altfor tunge å regne ut mens noen spiller.

import * as T from 'three';
import { lagTilfeldig } from '../regler/tall';
import { felles, settKvalitet, slippKvalitet } from './bygg';
import { Folk, nyRolle } from './figur';
import { ROLLER, type Rolle } from './roller';

/** Størrelsen på bildet i piksler. Det vises halvparten så stort. */
const B = 420,
    H = 480,
    /** Tegnes større og krympes, så kantene blir glatte. */
    X = 2,
    /** Folk tegnes store og langt unna, for ting tett på kameraet løses opp. */
    G = 9;
export const tegnPortretter = (runder = 48, bare?: Rolle[]) => {
    // Stoffene våre spør etter tåka i spillet. Resten av bitene skal være slik three har dem, ellers blir
    // bakgrunnen ikke gjennomsiktig.
    settKvalitet(2);
    const { fog_pars_vertex, fog_vertex, fog_pars_fragment, fog_fragment } = T.ShaderChunk;
    slippKvalitet();
    Object.assign(T.ShaderChunk, { fog_pars_vertex, fog_vertex, fog_pars_fragment, fog_fragment });
    // Vinduene har sitt eget lys, så fargene fra været i spillet er av.
    felles.grad.value.x = -1;
    const g = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }),
        s = new T.Scene(),
        k = new T.PerspectiveCamera(20, B / H, 1, 200),
        r = lagTilfeldig(5),
        folk = new Folk(s, true),
        ut: Record<string, string> = {},
        w = B * X,
        h = H * X;
    g.setSize(w, h, false);
    g.toneMapping = T.NeutralToneMapping;
    g.shadowMap.enabled = true;
    g.shadowMap.type = T.PCFShadowMap;
    s.fog = new T.FogExp2('#ffffff', 0);
    const lys = (f: string, styrke: number) => {
        const l = new T.DirectionalLight(f, styrke),
            c = l.shadow.camera;
        l.castShadow = true;
        l.shadow.mapSize.set(1024, 1024);
        c.left = c.bottom = -1.1 * G;
        c.right = c.top = 1.1 * G;
        c.near = 1;
        c.far = 90;
        l.shadow.bias = -0.0006;
        l.shadow.normalBias = 0.06;
        l.target.position.set(0, 1.3 * G, 0);
        s.add(l, l.target);
        return l;
    };
    // Varmt lys forfra, kaldt lys bakfra så skuldrene får en lys kant, og himmellys rundt hele.
    const sol = lys('#ffe2b4', 2.9),
        kant = lys('#b7b0ff', 2.9),
        himmel = lys('#ffffff', 2.3),
        fyll = new T.HemisphereLight('#fff0e2', '#c08a78', 0.8);
    s.add(fyll);
    const still = (l: T.DirectionalLight, x: number, y: number, z: number, spre: number) =>
        l.position
            .set(x + (r() - 0.5) * spre, y + (r() - 0.5) * spre, z + (r() - 0.5) * spre)
            .normalize()
            .multiplyScalar(40)
            .add(l.target.position);
    const varm = new T.Color('#fff1de'),
        kald = new T.Color('#cfc8ff'),
        tid = felles.tid.value,
        sum = new Float32Array(w * h * 4),
        pix = new Uint8Array(w * h * 4),
        gl = g.getContext();
    // Blikket flytter seg med klokka. Her ser alle rett fram, med åpne øyne.
    felles.tid.value = 0;
    k.position.set(0, 1.74 * G, 3.3 * G);
    k.lookAt(0, 1.57 * G, 0);
    for (const navn of bare ?? (Object.keys(ROLLER) as Rolle[])) {
        const f = nyRolle(navn);
        f.stor *= G;
        f.r = f.vilR = 0.3;
        f.id = 1;
        folk.tom();
        folk.tegn(f);
        folk.ferdig();
        s.traverse((q) => {
            if (q instanceof T.InstancedMesh) q.castShadow = q.receiveShadow = true;
        });
        sum.fill(0);
        for (let i = 0; i < runder; i++) {
            still(sol, 2.4, 3.2, 3.7, 1.5);
            still(kant, -3.6, 2.2, -3.2, 1.6);
            // Himmelen: jevnt fordelt over halvkula mot oss.
            const a = i * 2.39996,
                y = -0.25 + (1.2 * (i + 0.5)) / runder,
                q = Math.sqrt(Math.max(0, 1 - y * y));
            himmel.color.lerpColors(kald, varm, 0.5 + 0.5 * Math.sin(a));
            still(himmel, Math.sin(a) * q, y + 0.1, Math.cos(a) * q * 0.6 + 0.55, 0.1);
            k.setViewOffset(w, h, r() - 0.5, r() - 0.5, w, h);
            g.render(s, k);
            gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pix);
            for (let j = 0; j < pix.length; j++) sum[j] += pix[j];
        }
        const c = document.createElement('canvas'),
            d = new ImageData(w, h);
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const fra = ((h - 1 - y) * w + x) * 4,
                    til = (y * w + x) * 4,
                    alfa = sum[fra + 3] / runder;
                if (alfa < 0.5) continue;
                for (let n = 0; n < 3; n++)
                    d.data[til + n] = ((sum[fra + n] / runder) * 255) / alfa;
                d.data[til + 3] = alfa;
            }
        c.width = w;
        c.height = h;
        c.getContext('2d')!.putImageData(d, 0, 0);
        const lite = document.createElement('canvas');
        lite.width = B;
        lite.height = H;
        const x = lite.getContext('2d')!;
        x.imageSmoothingQuality = 'high';
        x.drawImage(c, 0, 0, B, H);
        ut[navn] = lite.toDataURL('image/webp', 0.9);
    }
    felles.tid.value = tid;
    folk.dispose();
    g.dispose();
    g.forceContextLoss();
    slippKvalitet();
    felles.grad.value.x = 0;
    return ut;
};
