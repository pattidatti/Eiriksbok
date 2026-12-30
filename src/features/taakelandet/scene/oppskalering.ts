// Verden tegnes i et litt mindre bilde enn skjermen når maskinen trenger det, og gjøres skarp igjen her.
// Å regne ut fargen på en piksel i verden koster mange ganger så mye som å forstørre den.
//   Forstørre   en myk kurve gjennom de fire ganger fire nærmeste (Catmull-Rom), lest med fem oppslag
//   Skjerpe     mer jo mindre bildet er, men aldri lysere eller mørkere enn naboene. Da blir det ingen glorier

import * as T from 'three';
import { felles } from './bygg';
import { Ledd } from './grafikkpass';
import { GRAD } from './stil';

/** `grad`: legg på de siste fargene her. På Høy og Ultra er de alt lagt på. */
export const oppskalerer = (grad: boolean) =>
    new Ledd(
        {
            fraT: { value: null },
            /** Størrelsen på det lille bildet, og én delt på den. */
            fraU: { value: new T.Vector4(1, 1, 1, 1) },
            skarpU: { value: 0 },
            ...(grad && { gradU: felles.grad }),
        },
        `${grad ? GRAD() : ''}
 uniform sampler2D fraT; uniform vec4 fraU; uniform float skarpU;
 void main() {
  vec2 p = vU * fraU.xy, m = floor(p - .5) + .5, f = p - m;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2;
  vec2 a = (m - 1.) * fraU.zw, b = (m + w2 / w12) * fraU.zw, c = (m + 2.) * fraU.zw;
  vec3 midt = texture2D(fraT, b).rgb, n = texture2D(fraT, vec2(b.x, a.y)).rgb, s = texture2D(fraT, vec2(b.x, c.y)).rgb, v = texture2D(fraT, vec2(a.x, b.y)).rgb, o = texture2D(fraT, vec2(c.x, b.y)).rgb;
  float gm = w12.x * w12.y, gn = w12.x * w0.y, gs = w12.x * w3.y, gv = w0.x * w12.y, go = w3.x * w12.y;
  vec3 k = (midt * gm + n * gn + s * gs + v * gv + o * go) / (gm + gn + gs + gv + go);
  vec3 lav = min(midt, min(min(n, s), min(v, o))), hoy = max(midt, max(max(n, s), max(v, o)));
  // Der det alt er stor forskjell, trengs det mindre.
  vec3 rom = sqrt(clamp(min(lav, 1. - hoy) / max(hoy, .001), 0., 1.));
  k = clamp(k + (k * 4. - n - s - v - o) * skarpU * (.35 + .65 * rom), lav, hoy);
  gl_FragColor = vec4(${grad ? 'grad(k, vU)' : 'k'}, 1.);
 }`
    );
/** Så mye skal det skjerpes når bildet er `del` av skjermen, 0-1. */
export const skarphet = (del: number) => Math.min(0.2, 0.05 + (1 - Math.min(1, del)) * 0.4);

/** Hvor mange millioner piksler vi begynner med, til vi vet hva maskinen klarer. */
const START = { sterk: [2.1, 4, 3.2, 2.9, 2.1], vanlig: [1.1, 1.7, 1.2, 0.9, 0.7] };
/** Skarpheten på det første bildet noensinne. `flate` er bredde ganger høyde på siden. */
export const startskala = (niva: number, sterk: boolean, flate: number, maks: number) => {
    const s = Math.max(
        0.7,
        Math.sqrt((START[sterk ? 'sterk' : 'vanlig'][niva] * 1e6) / Math.max(1, flate))
    );
    // Er det nesten helt skarpt, kan det like gjerne være det.
    return s > maks * 0.93 ? maks : s;
};
