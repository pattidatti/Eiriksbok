// Bildevalget, og lyskjeden på Høy og Ultra: verden tegnes til et bilde som husker lys sterkere enn hvitt.
// Så kommer kroker, våt bakke, vann som speiler, stråler gjennom tåka, glød og farger oppå.
//
// Hva det koster, per bilde i skjermens størrelse (full = 1, målt i piksler som regnes ut):
//   verden         full, 4 prøver per piksel, 16 bit per farge       (44 byte per piksel, 91 MB i 1920x1080)
//   skyggelag      Høy 3 lag à 1536, Ultra 4 lag à 2048, som regel ett om gangen. 72 / 134 MB
//   kroker         1/4, og to runder jevning i 1/4                    (12 byte per 4 piksler)
//   våt bakke      1/4, bare når det er vått
//   stråler        Høy 1/9 med 12 steg, Ultra 1/4 med 16, Ultra+ 1/4 med 28, dobbelt så mange i skogen, og to runder jevning
//   glød           1/4 + 1/16 + ... , ned og opp, til sammen ca. 2/3
//   linse          1/4, bare når et vindu er åpent
//   sammensetting  full, én runde
//   oppskalering   skjermen, fem oppslag. Bare denne og nettsiden er i full størrelse når maskinen strever

import * as T from 'three';
import { BILDEVALG, type Bildevalg } from '../bildevalg';
import { bakke, markI } from '../regler/kart';
import { bland, jevn, klem } from '../regler/tall';
import { felles, kvalitet } from './bygg';
import { rikt } from './grafikkbiter';
import {
    LAMPER,
    PAALEGG,
    glodNed,
    glodOpp,
    glodvalg,
    jevner,
    kroker,
    linse,
    sammen,
    straaler,
    synsverdier,
    vaatspeil,
    type Ledd,
} from './grafikkpass';
import { fartsprove } from './fartsprove';
import { oppskalerer, skarphet, startskala } from './oppskalering';
import { Kaskader } from './grafikkskygger';
import type { Himmel } from './himmel';
import { syn } from './syn';

export { BILDEVALG, type Bildevalg };
export const nivaAv = (v: Bildevalg) => BILDEVALG.indexOf(v);

/* ---------- hva maskinen tåler ---------- */
/**
 * Hvor mange ganger hver kant glattes. På en telefon er pikslene så små at to ganger holder, og målt på en Fold
 * kostet fire ganger 5 ms mer per bilde. Den tida gir mer igjen som flere piksler.
 */
const GLATT =
    typeof matchMedia === 'function' &&
    matchMedia('(pointer: coarse)').matches &&
    devicePixelRatio >= 2
        ? 2
        : 4;
type Maskin = { kort: string; kjerner: number; minne: number; flyt: boolean; finger: boolean };
let maskinen: Maskin | null = null;
/** Hvilket skjermkort maskinen har, og om det kan tegne til bilder med flyttall. */
export const maskin = (): Maskin => {
    if (maskinen) return maskinen;
    let kort = '',
        flyt = false;
    try {
        const c = document.createElement('canvas'),
            g = c.getContext('webgl2', { powerPreference: 'high-performance' });
        if (g) {
            const i = g.getExtension('WEBGL_debug_renderer_info');
            kort = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER));
            flyt =
                !!g.getExtension('EXT_color_buffer_float') &&
                (g.getInternalformatParameter(g.RENDERBUFFER, g.RGBA16F, g.SAMPLES)?.[0] ?? 0) >= 4;
            g.getExtension('WEBGL_lose_context')?.loseContext();
        }
    } catch {
        // Ingen 3D her. Det sier siden fra om selv.
    }
    return (maskinen = {
        kort,
        flyt,
        kjerner: navigator.hardwareConcurrency ?? 4,
        minne: (navigator as { deviceMemory?: number }).deviceMemory ?? 8,
        finger: matchMedia('(pointer: coarse)').matches,
    });
};
/** Skjermkort laget for spill. Integrerte kort og telefoner er ikke med. */
const STERKT =
    /RTX|GTX (?:1[06]\d0|9[78]0)|Radeon (?:RX|Pro) ?(?:[5-9]\d{2,3}|Vega)|Radeon RX|Arc(?:\(TM\))? [AB]\d{3}|Apple M\d(?: Pro| Max| Ultra)|Quadro RTX/i;
/**
 * Firefox skriver «or similar» og nevner et kort som ligner. Et svakt kort inni en bærbar kan da få navnet til et
 * ekte spillkort, så det navnet stoler vi ikke på.
 */
const erSterkt = (kort: string) => STERKT.test(kort) && !/or similar/i.test(kort);
/** Millisekunder på fartsprøven. En vanlig bærbar bruker under 1. */
const FOR_TREGT = 2.2;
const PROGRAMVARE = /SwiftShader|llvmpipe|Software|Basic Render/i;
export const taalerRikt = () => maskin().flyt;
/**
 * Det første valget, før vi vet noe. Forsiktig: heller litt for enkelt enn hakkete.
 * Ultra velges aldri av seg selv, og Høy bare når kortet er laget for spill.
 */
export const gjettBilde = (m = maskin(), prove = fartsprove): Bildevalg => {
    if (PROGRAMVARE.test(m.kort) || m.kjerner <= 4 || m.minne < 4) return 'enkel';
    if (m.flyt && !m.finger && erSterkt(m.kort) && m.kjerner >= 6) return 'hoy';
    // Kortet og kjernene sier ikke alt. Mange skolemaskiner er tregere enn de ser ut til.
    return prove() > FOR_TREGT ? 'enkel' : 'vanlig';
};

const W = new Float32Array(6),
    FARGE = new T.Color(),
    MOT = new T.Vector3(),
    A = new T.Vector3();
/**
 * Et lite drag av farge i hver landsdel: kontrast, metning, farge i skyggene (3), farge i lyset (3), hinne av
 * glød. Resten av utseendet ligger i stil.ts, så her skal det være lite.
 */
const TONE = [
    [0, 1, -0.004, 0, 0.005, 0.006, 0.004, -0.004, 0.03],
    [0.04, 1, -0.006, 0.002, 0.004, 0.01, 0.007, -0.008, 0.055],
    [0, 1.02, -0.003, 0.002, 0.006, 0.005, 0.004, 0, 0.04],
    [0.04, 0.98, -0.004, -0.001, 0.008, 0.003, 0.003, 0.003, 0.03],
    [0.1, 1.04, 0.004, -0.004, -0.002, 0.016, 0.004, -0.01, 0.05],
    [0.03, 1, 0.001, -0.004, 0.01, 0.002, 0.003, 0.008, 0.09],
];

/** Så skarpt bildet er før vi vet hva maskinen klarer. */
export const forsteSkala = (v: Bildevalg, flate: number, maks: number, m = maskin()) =>
    startskala(nivaAv(v), erSterkt(m.kort), flate, maks);

/** Et land som er et annet sted enn eleven: kameraet der borte, og det som må skjules og vises for hver omgang. */
export type Fjernt = {
    readonly c: T.PerspectiveCamera;
    foer(scene: T.Scene): void;
    etter(scene: T.Scene): void;
};

/**
 * Tegner bildet. På Enkel går det rett til skjermen. På de andre tegnes verden i et bilde for seg, som kan være
 * mindre enn skjermen og gjøres skarpt til slutt.
 */
export class Grafikk {
    /** Er lyskjeden i gang? */
    readonly rik: boolean;
    /** Tegnes verden i et bilde for seg? Da er lerretet alltid like stort som skjermen. */
    readonly egetBilde: boolean;
    private stor: Ledd | null = null;
    /** Det ferdige bildet på Høy og Ultra, når det er mindre enn skjermen. */
    private ferdig: T.WebGLRenderTarget | null = null;
    private del = 1;
    private readonly tegner: T.WebGLRenderer;
    private readonly scene: T.Scene;
    private readonly c: T.PerspectiveCamera;
    private readonly himmel: Himmel;
    private kask: Kaskader | null = null;
    private hoved!: T.WebGLRenderTarget;
    private halv: T.WebGLRenderTarget[] = [];
    private vaat!: T.WebGLRenderTarget;
    private lys: T.WebGLRenderTarget[] = [];
    private glod: T.WebGLRenderTarget[] = [];
    private uklar!: T.WebGLRenderTarget;
    private ledd!: Record<
        'kroker' | 'jevner' | 'vaat' | 'straaler' | 'valg' | 'ned' | 'opp' | 'linse' | 'sammen',
        Ledd
    >;
    private paalegg!: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    private tone = new Float32Array(9);
    private land = new Float32Array(6);
    private vent = 0;
    private lavest = 0;
    private taakeY = 0;
    private fokusmal = { d: 5, mye: 0 };
    private readonly lysdel: number;
    /** Hvor mye lys og tåke det er i lufta. Høy er 1. */
    luftstyrke = [0, 1, 1, 1.5, 2.2][kvalitet.luft];
    /** Lyktene, faklene og bålene som er tent rundt eleven. De lyser opp tåka. */
    lamper: readonly T.PointLight[] = [];
    /** Tegnes ikke lyset i lufta nå? I hulene er det bare med på de fineste valgene. */
    private get utenLuft() {
        return this.spart >= 2 || !kvalitet.luft || (this.himmel.under > 0 && kvalitet.luft < 3);
    }
    /** Ledd som er slått av fordi maskinen strever: 1 våt bakke og linse, 2 stråler, 3 kroker. */
    spart = 0;

    constructor(tegner: T.WebGLRenderer, scene: T.Scene, c: T.PerspectiveCamera, himmel: Himmel) {
        this.tegner = tegner;
        this.scene = scene;
        this.c = c;
        this.himmel = himmel;
        this.rik = kvalitet.niva > 1;
        this.egetBilde = kvalitet.niva > 0;
        this.lysdel = kvalitet.luft > 2 ? 2 : 3;
        if (!this.egetBilde) return;
        this.stor = oppskalerer(!this.rik);
        if (!this.rik) {
            this.hoved = new T.WebGLRenderTarget(4, 4, {
                samples: GLATT,
                colorSpace: T.SRGBColorSpace,
                resolveDepthBuffer: false,
            });
            // Fargene er gjort klare for skjermen i skyggeleggerne. Skjermkortet skal ikke gjøre det en gang til.
            this.hoved.texture.internalFormat = 'RGBA8';
            (this.hoved as { isXRRenderTarget?: boolean }).isXRRenderTarget = true;
            return;
        }
        this.ferdig = new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
        const n = kvalitet.niva;
        this.kask = new Kaskader(
            tegner,
            himmel.sol,
            c,
            kvalitet.skygge > 2 ? [17, 54, 165, 480] : [22, 82, 260],
            [1536, 2048, 3072][kvalitet.skygge - 2]
        );
        const flyt = { type: T.HalfFloatType, depthBuffer: false };
        this.hoved = new T.WebGLRenderTarget(4, 4, {
            type: T.HalfFloatType,
            samples: GLATT,
            colorSpace: T.SRGBColorSpace,
            depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType),
        });
        // Skyggeleggerne skal skrive de samme fargene som til skjermen. Det gjør three bare for slike mål.
        (this.hoved as { isXRRenderTarget?: boolean }).isXRRenderTarget = true;
        // Glatte kanter må gå gjennom egne buffere, for vannet leser bildet mens det tegnes.
        (this.egne(this.hoved) as { __useRenderToTexture?: boolean }).__useRenderToTexture = false;
        rikt.bildeT.value = this.hoved.texture;
        rikt.dybdeT.value = this.hoved.depthTexture;
        this.halv = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }));
        this.vaat = new T.WebGLRenderTarget(4, 4, flyt);
        this.lys = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, flyt));
        this.glod = Array.from({ length: 6 }, () => new T.WebGLRenderTarget(4, 4, flyt));
        this.uklar = new T.WebGLRenderTarget(4, 4, flyt);
        this.ledd = {
            kroker: kroker(n),
            jevner: jevner(),
            vaat: vaatspeil(n),
            straaler: straaler(kvalitet.luft, kvalitet.skygge),
            valg: glodvalg(),
            ned: glodNed(),
            opp: glodOpp(),
            linse: linse(),
            sammen: sammen(n),
        };
        this.lagPaalegg();
    }
    private egne(o: object) {
        return (
            this.tegner as unknown as { properties: { get(o: object): Record<string, unknown> } }
        ).properties.get(o);
    }
    /**
     * En trekant som tegnes etter alt som er tett, og før vann og røyk. Rett før den tegnes, tar vi vare på
     * bildet og dybden så langt, og regner ut krokene og strålene.
     */
    private lagPaalegg() {
        const g = new T.BufferGeometry();
        g.setAttribute(
            'position',
            new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)
        );
        const m = (this.paalegg = new T.Mesh(
            g,
            new T.ShaderMaterial({
                uniforms: {
                    dybdeT: rikt.dybdeT,
                    skjermU: rikt.skjerm,
                    aoT: { value: this.halv[0].texture },
                    vaatT: { value: this.vaat.texture },
                    bildeT: rikt.bildeT,
                    /** Hvor mørke krokene er, hvor sterk kontaktskyggen er, disen, og om det er vått. */
                    aoU: { value: new T.Vector4(1.5, 0.4, 0.0002, 0) },
                    aoPx: { value: new T.Vector2() },
                },
                vertexShader:
                    'varying vec2 vU; void main(){ vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }',
                fragmentShader: PAALEGG,
                depthTest: false,
                depthWrite: false,
                toneMapped: false,
                blending: T.CustomBlending,
                blendSrc: T.OneFactor,
                blendDst: T.SrcAlphaFactor,
                blendSrcAlpha: T.ZeroFactor,
                blendDstAlpha: T.OneFactor,
            })
        ));
        m.frustumCulled = false;
        m.renderOrder = 1e5;
        m.onBeforeRender = () => this.midtveis();
        this.scene.add(m);
    }
    /** `b` og `h` er piksler i bildet av verden, og `skjermB` er piksler bortover i lerretet. */
    storrelse(b: number, h: number, skjermB = b) {
        if (!this.egetBilde) return;
        b = Math.max(8, Math.floor(b));
        h = Math.max(8, Math.floor(h));
        this.del = b / skjermB;
        this.stor!.u.fraU.value.set(b, h, 1 / b, 1 / h);
        this.stor!.u.skarpU.value = skarphet(this.del);
        if (!this.rik) return this.hoved.setSize(b, h);
        const s = (r: T.WebGLRenderTarget, d: number) =>
            r.setSize(Math.max(2, Math.ceil(b / d)), Math.max(2, Math.ceil(h / d)));
        s(this.hoved, 1);
        // Et bilde som får ny størrelse, er tomt. Er krokene slått av, må det fylles med hvitt igjen.
        if (this.spart > 3) this.spart = 3;
        s(this.ferdig!, this.del < 0.99 ? 1 : 1e4);
        for (const r of [...this.halv, this.vaat, this.uklar]) s(r, 2);
        for (const r of this.lys) s(r, this.lysdel);
        this.glod.forEach((r, i) => s(r, 2 ** (i + 1)));
        this.paalegg.material.uniforms.aoPx.value.set(
            1 / this.halv[0].width,
            1 / this.halv[0].height
        );
        this.ledd.sammen.u.lysPx.value.set(1 / this.lys[0].width, 1 / this.lys[0].height);
    }
    /** Hold noe skarpt `d` meter unna, og la resten bli uskarpt. 0 slår det av. */
    fokus(d: number, mye: number) {
        this.fokusmal.d = d;
        this.fokusmal.mye = mye;
    }
    /** Slår av ett ledd til når maskinen strever. Sant så lenge det var noe å ta av. */
    spar() {
        if (!this.rik || this.spart > 2) return false;
        this.spart++;
        return true;
    }
    /**
     * Siste utvei på Enkel. Lyset beholder skyggekartet sitt, for uten det måtte hvert program lages på nytt.
     * Vi visker det bare ut, og tegner det aldri mer.
     */
    utenSkygger() {
        const g = this.tegner,
            kart = this.himmel.sol.shadow.map;
        g.shadowMap.autoUpdate = false;
        if (!kart) return;
        const farge = g.getClearColor(new T.Color()),
            a = g.getClearAlpha();
        g.setRenderTarget(kart);
        g.setClearColor('#ffffff', 1);
        g.clear();
        g.setClearColor(farge, a);
        g.setRenderTarget(null);
    }
    /** Alt må tegnes på nytt når eleven har flyttet seg langt på en gang. */
    hopp() {
        this.kask?.altPaaNytt();
        this.vent = 0;
    }
    private oppdater(dt: number) {
        const c = this.c,
            H = this.himmel,
            t = Math.tan((c.fov * Math.PI) / 360),
            natt = felles.natt.value,
            sol = felles.solRetning.value,
            under = H.under,
            u = this.ledd;
        rikt.skjerm.value.set(1 / this.hoved.width, 1 / this.hoved.height, c.near, c.far);
        rikt.skyggeM.value = 1 - 0.5 * natt;
        rikt.proj.value.copy(c.projectionMatrix);
        rikt.projInv.value.copy(c.projectionMatrixInverse);
        synsverdier.tanU.value.set(t * c.aspect, t);
        synsverdier.kameraM.value.copy(c.matrixWorld);
        // Landsdelen du er i, bestemmer fargene.
        const hopp = this.vent === 0 && !this.tone[1];
        if ((this.vent -= dt) <= 0) {
            this.vent = 0.4;
            markI(felles.jeg.value.x, felles.jeg.value.z, W);
            let sum = 0;
            for (const w of W) sum += w;
            for (let i = 0; i < 6; i++) this.land[i] = sum > 0.01 ? W[i] / sum : i === 2 ? 1 : 0;
            // Tåka ligger ved føttene dine. Står du på et stup eller svever, ligger den nede i dalen,
            // ellers ble all lufta under deg full av den.
            const { x, y, z } = felles.jeg.value;
            let ned = y;
            for (let i = 0; i < 6; i++)
                ned = Math.min(
                    ned,
                    bakke(x + Math.cos(i * 1.047) * 80, z + Math.sin(i * 1.047) * 80)
                );
            this.lavest = bland(y, ned, jevn(y - ned, 14, 30));
        }
        for (let k = 0; k < 9; k++) {
            let v = 0;
            for (let i = 0; i < 6; i++) v += this.land[i] * TONE[i][k];
            if (under) v = TONE[4][k] * 0.7;
            this.tone[k] = bland(this.tone[k], v, hopp ? 1 : Math.min(1, dt * 1.2));
        }
        const T_ = this.tone,
            s = u.sammen.u,
            // 1 når sola står lavt, morgen og kveld.
            lavt = jevn(-sol.y, -0.62, -0.2) * (1 - natt),
            skog = this.land[1],
            taake = this.land[5],
            ild = this.land[4];
        s.tone.value.set(
            // Under trærne om natta må monstrene synes. Der er bildet mykere og lysere.
            T_[0] * (1 - 0.6 * natt * skog),
            T_[1],
            1 + 0.02 * lavt + 0.14 * natt * skog,
            0.16 * under
        );
        s.skyggeF.value.set(T_[2] - 0.008 * natt, T_[3] - 0.004 * natt, T_[4] + 0.014 * natt);
        s.hoylysF.value.set(
            T_[5] + 0.03 * lavt - 0.02 * natt,
            T_[6] + 0.008 * lavt,
            T_[7] - 0.02 * lavt + 0.02 * natt
        );
        s.mengder.value.set(0.42, 0, under ? 0 : ild * (1 - H.regn) * 0.9, 0.012 + 0.012 * natt);
        s.ildU.value.set(under ? 0 : ild, 1 - natt * 0.6);
        u.valg.u.hinneU.value = T_[8] + 0.03 * lavt + 0.02 * natt;
        /* strålene */
        const r = u.straaler.u,
            dag = 1 - H.sky * 0.85,
            styrke =
                (bland(1, 0.34, natt) * (0.55 + 0.6 * lavt + 0.5 * skog) + taake * 0.3) *
                dag *
                H.stemning;
        A.copy(felles.disSol.value);
        r.solF.value
            .copy(A)
            .lerp(MOT.set(0.55, 0.68, 1), natt * 0.7)
            .lerp(MOT.set(0.72, 0.62, 1), taake * 0.85 * (1 - natt * 0.4));
        r.taakeF.value.copy(felles.lavfarge.value);
        const lav = felles.lavtaake.value;
        this.taakeY = bland(this.taakeY, this.lavest, hopp ? 1 : Math.min(1, dt * 1.5));
        r.tettU.value.set(
            (0.0006 + 0.0008 * skog + 0.0006 * lavt + H.regn * 0.0006) * (1 - under),
            (klem(lav.x * 1.5, 0, 0.016) + 0.002 * skog * (0.4 + lavt)) * (1 - under),
            this.taakeY + 0.2,
            bland(0.34, 0.12, taake)
        );
        r.mengdeU.value.set(styrke * 1.5, [170, 170, 170, 230, 420][kvalitet.luft]);
        // Ute er det mest tåke i lufta om natta og i regn. Inne i hulene ligger røyken fra faklene.
        const dugg =
            (0.0022 + 0.0026 * natt + 0.003 * H.regn + klem(lav.x, 0, 0.01) * 0.3) *
            // Rommene i hulene er små og fulle av fakler. Der skal det lite til.
            (1 - 0.72 * under);
        let n = 0;
        for (const p of this.lamper) {
            if (n >= LAMPER || !(p.intensity > 0.05)) continue;
            (r.lampeP.value as T.Vector4[])[n].set(
                p.position.x,
                p.position.y,
                p.position.z,
                p.distance || 17
            );
            (r.lampeF.value as T.Vector3[])[n++]
                .set(p.color.r, p.color.g, p.color.b)
                .multiplyScalar(p.intensity * dugg * H.stemning);
        }
        r.lamperU.value = n;
        r.myeU.value = this.luftstyrke;
        r.skogU.value = under ? 0 : klem(skog * 1.15, 0, 1) * (1 - natt * 0.35);
        /* krokene */
        const p = this.paalegg.material.uniforms;
        p.aoU.value.set(
            bland(bland(1.2, 0.95, natt), 1.5, under),
            0.42 * (1 - natt * 0.6) * (1 - H.sky * 0.7),
            this.himmel.dis.density,
            felles.vaat.value > 0.03 && !this.spart && !under ? 1 : 0
        );
        A.copy(sol).transformDirection(c.matrixWorldInverse);
        u.kroker.u.solU.value.set(A.x, A.y, A.z, under ? 0 : 1);
        u.vaat.u.regnU.value = H.regn;
        /* linsa */
        const f = s.fokusU.value as T.Vector2;
        f.x = bland(f.x, this.fokusmal.d, Math.min(1, dt * 5));
        f.y = klem(f.y + Math.sign(this.fokusmal.mye - f.y) * dt * 2.2, 0, 1);
        if (Math.abs(this.fokusmal.mye - f.y) < dt * 2.3) f.y = this.fokusmal.mye;
        u.linse.u.fokusU.value.copy(f);
        s.mengder.value.y = f.y > 0.01 && this.spart < 1 ? 1 : 0;
    }
    /** Kalles av three rett før pålegget tegnes: alt som er tett, er på plass. */
    private midtveis() {
        const g = this.tegner,
            gl = g.getContext() as WebGL2RenderingContext,
            { hoved, halv, lys, ledd: L } = this,
            q = this.egne(hoved) as {
                __webglMultisampledFramebuffer: WebGLFramebuffer;
                __webglFramebuffer: WebGLFramebuffer;
            },
            b = hoved.width,
            h = hoved.height;
        // Uten glatte kanter (bare i målingen) tegnes verden rett til bildet, og det er ingenting å flytte.
        if (q.__webglMultisampledFramebuffer) {
            g.state.bindFramebuffer(gl.READ_FRAMEBUFFER, q.__webglMultisampledFramebuffer);
            g.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, q.__webglFramebuffer);
            g.state.setScissorTest(false);
            gl.blitFramebuffer(
                0,
                0,
                b,
                h,
                0,
                0,
                b,
                h,
                gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
                gl.NEAREST
            );
            g.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
        }
        const auto = g.autoClear;
        g.autoClear = false;
        const jevnUt = (l: T.WebGLRenderTarget[], runder: number) => {
            for (let i = 0; i < runder; i++)
                for (const k of [0, 1]) {
                    L.jevner.u.fraT.value = l[k].texture;
                    L.jevner.u.vei.value.set(k ? 0 : 1 / l[0].width, k ? 1 / l[0].height : 0);
                    L.jevner.tegn(g, l[1 - k]);
                }
        };
        if (this.spart < 3) {
            L.kroker.tegn(g, halv[0]);
            jevnUt(halv, 1);
        } else if (this.spart === 3) {
            const farge = g.getClearColor(FARGE),
                a = g.getClearAlpha();
            g.setRenderTarget(halv[0]);
            g.setClearColor('#fff', 1);
            g.clear(true, false, false);
            g.setClearColor(farge, a);
            this.spart = 3.5;
        }
        if (this.paalegg.material.uniforms.aoU.value.w > 0) {
            L.vaat.tegn(g, this.vaat);
            jevnUt([this.vaat, this.uklar], 1);
        }
        if (!this.utenLuft) {
            L.straaler.tegn(g, lys[0]);
            jevnUt(lys, 1);
        }
        g.autoClear = auto;
        g.setRenderTarget(hoved);
    }
    /**
     * Til målingen med ?fart: ting vi kan slå av for å se hva de koster. Hver bryter har et navn, en som slår av
     * og en som slår på igjen. Bildet blir ikke riktig mens noe er av, men tida stemmer.
     */
    prover(): [navn: string, av: () => void, paa: () => void][] {
        if (!this.egetBilde) return [];
        const h = this.hoved,
            glatt = (n: number) => () => {
                if (h.samples === n) return;
                h.samples = n;
                h.dispose();
                if (this.rik)
                    (this.egne(h) as { __useRenderToTexture?: boolean }).__useRenderToTexture =
                        false;
            },
            // Helt uten glatting får ikke vannet og krokene lest bildet mens det tegnes, så de faller ut av
            // den raden. Raden med 2 er den som viser et bilde vi kunne brukt.
            ut: [string, () => void, () => void][] = [
                [
                    `glatte kanter: ${6 - GLATT} i stedet for ${GLATT}`,
                    glatt(6 - GLATT),
                    glatt(GLATT),
                ],
                ['uten glatte kanter', glatt(0), glatt(GLATT)],
            ];
        if (!this.rik) return ut;
        const L = this.ledd as unknown as Record<string, { tegn: unknown }>,
            ekte = Object.fromEntries(Object.entries(L).map(([k, l]) => [k, l.tegn])),
            ledd = (...navn: string[]): [() => void, () => void] => [
                () => navn.forEach((k) => (L[k].tegn = () => {})),
                () => navn.forEach((k) => (L[k].tegn = ekte[k])),
            ],
            kask = this.kask!,
            neste = kask.neste;
        ut.push(
            ['uten skygge i krokene', ...ledd('kroker')],
            ['uten lysstråler', ...ledd('straaler')],
            ['uten glød', ...ledd('valg', 'ned', 'opp')],
            ['uten nye skyggekart', () => (kask.neste = () => {}), () => (kask.neste = neste)]
        );
        return ut;
    }
    /** Bildet verden tegnes til. Null er rett på skjermen. */
    get maal() {
        return this.egetBilde ? this.hoved : null;
    }
    /** Sant til skjermkortet er klart. Da legges alt på plass, men ingenting tegnes. */
    venter = false;
    /** Et land langt borte som tegnes bak alt annet, når eleven går på noe som beveger seg. Se ../haug.ts. */
    fjern: Fjernt | null = null;
    /** Tegner verden. Er landet et annet sted enn eleven, tegnes det først, og så det som er her. */
    private alt() {
        const { tegner: g, scene, c, fjern: f } = this;
        if (!f) return g.render(scene, c);
        const sk = g.shadowMap,
            foer = [sk.autoUpdate, sk.needsUpdate, g.autoClear, !!this.paalegg?.visible];
        // Skyggene her nede hører ikke til der borte, og kartet deres skal ikke tegnes to ganger.
        sk.autoUpdate = sk.needsUpdate = false;
        if (this.paalegg) this.paalegg.visible = false;
        f.foer(scene);
        g.render(scene, f.c);
        f.etter(scene);
        [sk.autoUpdate, sk.needsUpdate] = foer;
        if (this.paalegg) this.paalegg.visible = foer[3];
        g.autoClear = false;
        g.render(scene, c);
        g.autoClear = foer[2];
    }
    tegn(dt: number) {
        const g = this.tegner;
        if (this.venter) return;
        if (!this.egetBilde) return this.alt();
        if (!this.rik) {
            g.setRenderTarget(this.hoved);
            this.alt();
            return this.paaSkjermen(this.hoved);
        }
        this.oppdater(dt);
        this.kask!.neste();
        const { hoved, glod, lys, ledd: L } = this;
        g.setRenderTarget(hoved);
        this.alt();
        const auto = g.autoClear;
        g.autoClear = false;
        /* glød: ned i mindre og mindre bilder, og opp igjen */
        L.valg.u.fraT.value = hoved.texture;
        L.valg.u.px.value.set(1 / hoved.width, 1 / hoved.height);
        L.valg.tegn(g, glod[0]);
        for (let i = 1; i < glod.length; i++) {
            L.ned.u.fraT.value = glod[i - 1].texture;
            L.ned.u.px.value.set(1 / glod[i - 1].width, 1 / glod[i - 1].height);
            L.ned.tegn(g, glod[i]);
        }
        for (let i = glod.length - 1; i > 0; i--) {
            L.opp.u.fraT.value = glod[i].texture;
            L.opp.u.px.value.set(1 / glod[i].width, 1 / glod[i].height);
            L.opp.u.mye.value = 0.74;
            L.opp.tegn(g, glod[i - 1]);
        }
        const s = L.sammen.u;
        if (s.mengder.value.y) {
            L.linse.u.fraT.value = hoved.texture;
            L.linse.tegn(g, this.uklar);
        }
        if (this.utenLuft) {
            g.setRenderTarget(lys[0]);
            g.setClearColor(0, 1);
            g.clear(true, false, false);
        }
        s.fraT.value = hoved.texture;
        s.lysT.value = lys[0].texture;
        s.glodT.value = glod[0].texture;
        s.linseT.value = this.uklar.texture;
        const mindre = this.del < 0.99;
        L.sammen.tegn(g, mindre ? this.ferdig : null);
        g.autoClear = auto;
        if (mindre) this.paaSkjermen(this.ferdig!);
    }
    private paaSkjermen(fra: T.WebGLRenderTarget) {
        const g = this.tegner,
            auto = g.autoClear;
        g.autoClear = false;
        this.stor!.u.fraT.value = fra.texture;
        this.stor!.tegn(g, null);
        g.autoClear = auto;
    }
    dispose() {
        this.stor?.dispose();
        this.ferdig?.dispose();
        if (this.egetBilde && !this.rik) this.hoved.dispose();
        if (!this.rik) return;
        this.kask!.dispose();
        this.hoved.depthTexture?.dispose();
        for (const r of [
            this.hoved,
            ...this.halv,
            this.vaat,
            ...this.lys,
            ...this.glod,
            this.uklar,
        ])
            r.dispose();
        for (const l of Object.values(this.ledd)) l.dispose();
        this.paalegg.removeFromParent();
        this.paalegg.geometry.dispose();
        this.paalegg.material.dispose();
        rikt.bildeT.value = rikt.dybdeT.value = null;
        syn.skygge.set(0, 0, 0);
    }
}
