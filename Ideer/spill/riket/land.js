// Landet: sekskantede teiger, terreng med grenser tegnet i skyggeleggeren, vann, gress og skyer over det ukjente.
import * as T from 'three';
import { klem, jevn, bland, rnd } from './modeller.js';

export const R = 11,
    B = 280,
    H = 230; // teigens radius og kartets mål i meter
const gitter = Array.from({ length: 4096 }, rnd),
    g = (x, y) => gitter[((x & 63) * 64 + (y & 63)) & 4095];
export function stoy(x, y) {
    const xi = Math.floor(x),
        yi = Math.floor(y),
        u = x - xi,
        v = y - yi,
        a = u * u * (3 - 2 * u),
        b = v * v * (3 - 2 * v);
    return bland(bland(g(xi, yi), g(xi + 1, yi), a), bland(g(xi, yi + 1), g(xi + 1, yi + 1), a), b);
}
const elv = (z) => 31 + 13 * Math.sin(z * 0.05 + 0.4) + 3.5 * Math.sin(z * 0.14);
const hjem = (x, z) => jevn(26 - Math.hypot(x, z), 0, 14);
export const fjellhet = (x, z) => stoy(x * 0.031 + 40, z * 0.031 + 3) * (1 - 0.5 * hjem(x, z));
export const skoghet = (x, z) => stoy(x * 0.036 + 9, z * 0.036 + 60) * (1 - 0.35 * hjem(x, z));
export function hoyde(x, z) {
    const e =
            1 - (x / 124) ** 2 - (z / 101) ** 2 + (stoy(x * 0.035 + 5, z * 0.035 + 5) - 0.5) * 0.62,
        c = jevn(e, 0.02, 0.24);
    let h =
        -2.8 +
        3.9 * c +
        1.5 * c * (stoy(x * 0.055 + 30, z * 0.055) - 0.5) * (1 - 0.7 * hjem(x, z)) +
        2.2 * c * jevn(fjellhet(x, z), 0.58, 0.8);
    return h - 1.75 * c * jevn(3.1 - Math.abs(x - elv(z)), 0, 2.4);
}

/* ---------- teigene ---------- */
export const teiger = new Map(),
    key = (q, r) => q * 100 + r,
    NABO = [
        [1, 0],
        [0, 1],
        [-1, 1],
        [-1, 0],
        [0, -1],
        [1, -1],
    ];
export const midt = (q, r) => [R * Math.sqrt(3) * (q + r / 2), R * 1.5 * r];
export function hex(x, z) {
    const q = (0.57735 * x - z / 3) / R,
        r = (0.66667 * z) / R,
        s = -q - r;
    let a = Math.round(q),
        b = Math.round(r);
    const c = Math.round(s),
        dq = Math.abs(a - q),
        dr = Math.abs(b - r),
        ds = Math.abs(c - s);
    if (dq > dr && dq > ds) a = -b - c;
    else if (dr > ds) b = -a - c;
    return teiger.get(key(a, b));
}
for (let r = -6; r <= 6; r++)
    for (let q = -11; q <= 11; q++) {
        const [x, z] = midt(q, r);
        if (Math.abs(x) > 121 || Math.abs(z) > 99) continue;
        const h = hoyde(x, z);
        if (h < -1.4) continue;
        const f = fjellhet(x, z);
        teiger.set(key(q, r), {
            q,
            r,
            x,
            z,
            land: h > 0.35,
            type: f > 0.66 ? 'fjell' : skoghet(x, z) > 0.5 ? 'skog' : 'eng',
            eier: null,
            sett: 0,
            trer: [],
            berg: [],
            bygg: [],
            spes: null,
        });
    }
export const naboer = (t) =>
    NABO.map(([a, b]) => teiger.get(key(t.q + a, t.r + b))).filter(Boolean);
export const avstand = (a, b) =>
    (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;

/* ---------- data til skyggeleggeren: eier, rike og stier ---------- */
const data = (w, h, f) => {
    const t = new T.DataTexture(new Uint8Array(w * h * 4), w, h);
    t.magFilter = t.minFilter = f;
    t.needsUpdate = true;
    return t;
};
export const texA = data(32, 32, T.NearestFilter),
    texB = data(32, 32, T.NearestFilter);
export function malTeig(t) {
    const i = ((t.r + 16) * 32 + t.q + 16) * 4,
        A = texA.image.data,
        D = texB.image.data,
        e = t.eier;
    if (e) {
        A[i] = e.farge.r * 255;
        A[i + 1] = e.farge.g * 255;
        A[i + 2] = e.farge.b * 255;
        A[i + 3] = 255;
        D[i] = (e.herre ?? e).id * 10;
        D[i + 2] = e.id * 10;
    } else {
        A[i + 3] = 0;
        D[i] = D[i + 2] = 0;
    }
    D[i + 1] = t.sett ? 255 : 0;
    D[i + 3] = e && (e.herre || e.vasaller.size) ? 255 : 0;
    texA.needsUpdate = texB.needsUpdate = true;
}
export const SW = 187,
    SH = 153,
    spor = new Float32Array(SW * SH),
    stiTex = new T.DataTexture(new Uint8Array(SW * SH), SW, SH, T.RedFormat);
stiTex.magFilter = stiTex.minFilter = T.LinearFilter;
stiTex.unpackAlignment = 1;
/** Der folk går, blir det sti. Ingen tegner veiene. */
export function traakk(x, z, n) {
    const i = Math.floor(((x + B / 2) / B) * SW),
        j = Math.floor(((z + H / 2) / H) * SH);
    if (i >= 0 && j >= 0 && i < SW && j < SH) {
        const k = j * SW + i;
        spor[k] = Math.min(1.25, spor[k] + n);
    }
}
export function stiverdi(x, z) {
    return spor[Math.floor(((z + H / 2) / H) * SH) * SW + Math.floor(((x + B / 2) / B) * SW)] ?? 0;
}
export function lagreStier(dt) {
    const d = stiTex.image.data,
        k = Math.exp(-dt * 0.0045);
    for (let i = 0; i < d.length; i++) {
        spor[i] *= k;
        d[i] = Math.min(255, spor[i] * 255);
    }
    stiTex.needsUpdate = true;
}
const hoydeTex = (() => {
    const w = B,
        h = H,
        d = new Uint16Array(w * h);
    for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
            d[j * w + i] = T.DataUtils.toHalfFloat(hoyde(i + 0.5 - B / 2, j + 0.5 - H / 2));
    const t = new T.DataTexture(d, w, h, T.RedFormat, T.HalfFloatType);
    t.magFilter = t.minFilter = T.LinearFilter;
    t.needsUpdate = true;
    return t;
})();
export const kart = { value: 0 },
    fokus = { value: new T.Vector2() },
    puls = { value: 0 };

export function lagTerreng() {
    const geo0 = new T.PlaneGeometry(B + 20, H + 20, 150, 125);
    geo0.rotateX(-Math.PI / 2);
    const q = geo0.attributes.position;
    for (let i = 0; i < q.count; i++) q.setY(i, hoyde(q.getX(i), q.getZ(i)));
    const geo = geo0.toNonIndexed();
    geo.computeVertexNormals();
    const a = geo.attributes.position,
        col = new Float32Array(a.count * 3),
        c = new T.Color(),
        d = new T.Color();
    for (let i = 0; i < a.count; i += 3) {
        const x = (a.getX(i) + a.getX(i + 1) + a.getX(i + 2)) / 3,
            z = (a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2)) / 3,
            h = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3,
            s = stoy(x * 0.22, z * 0.22),
            f = stoy(x * 0.9, z * 0.9);
        c.set('#8fb548')
            .lerp(d.set('#b4c65a'), s)
            .lerp(d.set('#5d8c3c'), jevn(skoghet(x, z), 0.42, 0.6) * 0.75)
            .lerp(d.set('#6d9a40'), f * 0.3)
            .lerp(d.set('#9aa08c'), jevn(fjellhet(x, z), 0.6, 0.72) * 0.8)
            .lerp(d.set('#e2cf98'), jevn(0.55 - h + f * 0.15, 0, 0.3));
        for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const m = new T.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, {
            hexA: { value: texA },
            hexB: { value: texB },
            sti: { value: stiTex },
            kart,
            puls,
        });
        s.vertexShader =
            'varying vec3 vW;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\n vW = position;'
            );
        s.fragmentShader =
            `varying vec3 vW; uniform sampler2D hexA, hexB, sti; uniform float kart, puls;
            vec2 rund(vec2 a){ vec3 c=vec3(a.x,a.y,-a.x-a.y), r=floor(c+.5), d=abs(r-c); if(d.x>d.y&&d.x>d.z) r.x=-r.y-r.z; else if(d.y>d.z) r.y=-r.x-r.z; return r.xy; }
            ` +
            s.fragmentShader.replace(
                '#include <color_fragment>',
                `#include <color_fragment>
            { vec2 p=vW.xz; float st=texture2D(sti,(p+vec2(${B / 2}.,${H / 2}.))/vec2(${B}.,${H}.)).r; diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.42,.27,.13), smoothstep(.12,.62,st)*.82*step(.05,vW.y));
              vec2 h=rund(vec2(.57735*p.x-.33333*p.y,.66667*p.y)/${R}.); vec2 d=p-vec2(1.73205*(h.x+h.y*.5),1.5*h.y)*${R}.; float best=-1.; vec2 nb=vec2(0.);
              float k; k=d.x; if(k>best){best=k;nb=vec2(1.,0.);} k=dot(d,vec2(.5,.866)); if(k>best){best=k;nb=vec2(0.,1.);} k=dot(d,vec2(-.5,.866)); if(k>best){best=k;nb=vec2(-1.,1.);} k=-d.x; if(k>best){best=k;nb=vec2(-1.,0.);} k=dot(d,vec2(-.5,-.866)); if(k>best){best=k;nb=vec2(0.,-1.);} k=dot(d,vec2(.5,-.866)); if(k>best){best=k;nb=vec2(1.,-1.);}
              float kant=${(R * 0.866025).toFixed(3)}-best; vec4 A=texture2D(hexA,(h+16.5)/32.), D=texture2D(hexB,(h+16.5)/32.), D2=texture2D(hexB,(h+nb+16.5)/32.);
              float land=step(-.1,vW.y);
              if(A.a>.5){ diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*1.15,kart*.55*land); diffuseColor.rgb=mix(diffuseColor.rgb,A.rgb,land*(kart*.5+.05+.16*smoothstep(2.6,0.,kant))); float br=mix(.2,.85,kart); if(abs(D2.b-D.b)>.01){ float l=1.-smoothstep(br*.7,br,kant); diffuseColor.rgb=mix(diffuseColor.rgb,A.rgb*1.25+.06,l*land); } if(D.a>.5&&abs(D2.r-D.r)>.01){ float l=smoothstep(br*.7,br,kant)*(1.-smoothstep(br*1.5,br*1.9,kant)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.72,.12),l*land); } }
              else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.09*land*(1.-smoothstep(.06,.14,kant))*(1.-kart*.5));
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.86,.92),(1.-D.g)*.8*land); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.22,.11),smoothstep(.1,.5,st)*.62*kart*step(.05,vW.y)*D.g); }`
            );
    };
    const mesh = new T.Mesh(geo, m);
    mesh.receiveShadow = true;
    return mesh;
}
export function lagVann(tid) {
    const geo = new T.PlaneGeometry(500, 440, 176, 156);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position,
        d = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) d[i] = -hoyde(p.getX(i), p.getZ(i));
    geo.setAttribute('dyp', new T.BufferAttribute(d, 1));
    return new T.Mesh(
        geo,
        new T.ShaderMaterial({
            transparent: true,
            uniforms: {
                tid,
                lys: { value: new T.Color('#fff') },
                taake: { value: new T.Color() },
                sol: { value: new T.Color('#fff') },
                tn: { value: 34 },
                tf: { value: 95 },
            },
            vertexShader:
                'attribute float dyp; uniform float tid; varying float d,a; varying vec3 v; void main(){ d=dyp; vec3 p=position; p.y=.02+.05*sin(p.x*.9+tid*1.3)*step(.1,dyp); v=p; vec4 m=modelViewMatrix*vec4(p,1.); a=-m.z; gl_Position=projectionMatrix*m; }',
            fragmentShader: `uniform float tid,tn,tf; uniform vec3 lys,taake,sol; varying float d,a; varying vec3 v;
            float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
            void main(){ float s=n(v.xz*.4+vec2(tid*.25,tid*.12)), s2=n(v.xz*1.5-vec2(tid*.35,0.)); vec3 c=mix(vec3(.24,.66,.68),vec3(.06,.32,.50),smoothstep(.1,2.4,d)); c+=.06*step(.62,s2)*step(.45,s);
              float b=d*3.2-tid*.55+s*1.6; float skum=smoothstep(.82,.95,sin(b*3.14159)*.5+.5)*smoothstep(1.,.1,d)+smoothstep(.14+.1*s,.04,d); c=mix(c,vec3(.95,.98,1.),clamp(skum,0.,1.)*.8)*lys; c+=sol*step(.94,n(v.xz*vec2(3.,7.)+tid*vec2(.6,.3)))*.4;
              gl_FragColor=vec4(mix(c,taake,smoothstep(tn,tf,a)),mix(.7,.97,smoothstep(0.,.8,d)));
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`,
        })
    );
}
/** Gress som alltid ligger rundt deg: tuene flyttes av skjermkortet, så 6000 dekker hele verden. */
export function lagGress(tid, n = 6000) {
    const V = 54,
        p = [],
        no = [],
        c = [];
    for (let i = 0; i < 4; i++) {
        const a = i * 1.7,
            x = (rnd() - 0.5) * 0.24,
            z = (rnd() - 0.5) * 0.24,
            h = 0.24 + rnd() * 0.2,
            dx = Math.cos(a) * 0.05,
            dz = Math.sin(a) * 0.05;
        p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + 0.05, h, z + 0.04);
        for (let k = 0; k < 3; k++) {
            no.push(0, 1, 0);
            c.push(1, 1, 1);
        }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(no, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, {
            tid,
            fokus,
            hoydeT: { value: hoydeTex },
            sti: { value: stiTex },
            hexB: { value: texB },
            kart,
        });
        s.vertexShader =
            'uniform float tid,kart; uniform vec2 fokus; uniform sampler2D hoydeT, sti;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `vec3 t0=instanceMatrix[3].xyz; vec2 w=mod(t0.xz-fokus+${V / 2}.,${V}.)-${V / 2}.+fokus; vec2 uv0=(w+vec2(${B / 2}.,${H / 2}.))/vec2(${B}.,${H}.); float hh=texture2D(hoydeT,uv0).r;
            float r0=fract(sin(dot(floor(t0.xz*7.),vec2(12.9,78.2)))*437.5), kant=smoothstep(${V / 2}.,${V / 2 - 5}.,length(w-fokus)); float k=(.7+r0*.8)*step(.5,hh)*(1.-smoothstep(.1,.35,texture2D(sti,uv0).r))*kant*(1.-smoothstep(.12,.3,kart));
            float a0=r0*6.28; vec3 q=position; q.xz=mat2(cos(a0),-sin(a0),sin(a0),cos(a0))*q.xz; q*=k; float v=sin(tid*1.6+w.x*.35+w.y*.2)+.5*sin(tid*3.7+w.x*.9); q.x+=v*.13*q.y; vec3 transformed=q+vec3(w.x,hh-.02,w.y)-t0;`
            );
        s.fragmentShader = s.fragmentShader.replace(
            '#include <normal_fragment_begin>',
            '#include <normal_fragment_begin>\n normal = normalize(vNormal);'
        );
    };
    const im = new T.InstancedMesh(geo, m, n),
        M4 = new T.Matrix4(),
        k = new T.Color(),
        k2 = new T.Color();
    for (let i = 0; i < n; i++) {
        im.setMatrixAt(i, M4.makeTranslation(rnd() * V, 0, rnd() * V));
        k.set('#9cbd4c').lerp(k2.set('#ddd873'), rnd() * 0.5);
        if (rnd() < 0.04) k.set(['#fff6ff', '#ee9abb', '#f7d14e', '#9db8f5'][(rnd() * 4) | 0]);
        im.setColorAt(i, k);
    }
    im.receiveShadow = true;
    im.frustumCulled = false;
    return im;
}
export { klem };
