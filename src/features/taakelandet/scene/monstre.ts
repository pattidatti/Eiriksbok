// Monstrene beveger seg. Delene ligger i `monsterdeler.ts`, og hver del tegnes for alle dyr i ett kall.

import * as T from 'three';
import { bukken } from '../regler/bukk';
import { bakke, type Land } from '../regler/kart';
import {
    erFlokkleder,
    ARTER,
    HAUG,
    SPRANGTID,
    STORM,
    STUP,
    blaaser,
    harGryta,
    harKappa,
    sikter,
    sjefen,
    steinmaal,
    stormlop,
    storslag,
    varseltid,
    type Dyr,
    type Kryp,
    type Sjef,
    type Storslag,
} from '../regler/kryp';
import { bland, jevn, klem } from '../regler/tall';
import { felles, helt, klarstoff, stoff } from './bygg';
import { monsterdeler } from './monsterdeler';
import { SJEFSDELER } from './sjefsdeler';
import { Myk } from './myk';
import { syn, synes } from './syn';

const base = new T.Matrix4(),
    lok = new T.Matrix4(),
    ut = new T.Matrix4(),
    haand = new T.Matrix4(),
    hodet = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    Q2 = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3(),
    C = new T.Color(),
    HVIT = new T.Color(1, 1, 1),
    VARSEL = new T.Color('#ff5a24'),
    GLIMT = new T.Color('#fff2c4');
/** Hvor øynene sitter på hodet, hvor store de er, og fargen de lyser med. */
const OYNE: Record<Dyr, [number, number, number, number, T.Color]> = {
    ulv: [0.115, 0.085, 0.3, 0.2, new T.Color('#ffb52e')],
    tusse: [0.14, 0.2, 0.34, 0.26, new T.Color('#ffd23a')],
    edderkopp: [0.115, 0.1, 0.54, 0.3, new T.Color('#ff3350')],
    troll: [0.215, 0.27, 0.54, 0.3, new T.Color('#ff9a24')],
    kjempe: [0.21, 0.27, 0.54, 0.42, new T.Color('#46d6ff')],
    gloso: [0.17, 0.12, 0.3, 0.26, new T.Color('#ff8a2a')],
    draug: [0.1, 0.185, 0.25, 0.24, new T.Color('#6dffc8')],
};
export type Syn = {
    y: number;
    fase: number;
    vis: number;
    helling: number;
    /** Retningen den ble slått i da den falt. */
    fx?: number;
    fz?: number;
    /** Hvor urolig den sover, fra 0 til 1. */
    uro?: number;
    /** Sekunder siden den ble dyttet utfor en kant, pluss én. */
    utfor?: number;
    /** Gammelulven er lys og grå, så den ikke ligner på dem du slåss mot. */
    farge?: [number, number, number];
    baand?: boolean;
};

/** Når kroppen lander etter at den er slått ut, når den løser seg opp, og når den er helt borte. */
export const FALL: Record<Dyr, { land: number; los: number; ut: number }> = {
    ulv: { land: 0.36, los: 0.66, ut: 1 },
    tusse: { land: 0.4, los: 0.68, ut: 1 },
    edderkopp: { land: 0.38, los: 0.78, ut: 1.1 },
    troll: { land: 0.72, los: 1.25, ut: 1.6 },
    kjempe: { land: 1.5, los: 2.35, ut: 2.8 },
    gloso: { land: 0.4, los: 0.75, ut: 1.1 },
    draug: { land: 0.34, los: 0.6, ut: 0.95 },
};
/** Hvor mye større de tegnes enn de er bygd. Størrelsen skal si hvor farlig den er: en ulv når deg til hofta, og et troll rager over deg. */
export const STORRELSE: Record<Dyr, number> = {
    ulv: 0.73,
    tusse: 0.65,
    edderkopp: 0.77,
    troll: 1.52,
    kjempe: 1,
    gloso: 0.92,
    draug: 0.95,
};
/** Kongen er en tusse som er så mye større enn de andre. */
const KONGE = 2.55;
/** De sterkeste er litt større enn de svake av samme slag. */
const vokst = (k: Kryp) =>
    1 + klem((k.styrke - 1) / 7, 0, 1) * (ARTER[k.dyr].tung > 2 ? 0.12 : 0.3);
/** Slagene der hele kroppen reiser seg og hamrer ned, i stedet for å svinge våpenet til siden. */
const TRAMP = new Set<Storslag>(['rot', 'glohagl', 'sprekk']);
/** Så langt ut i slaget (0-1) treffer det. Det samme øyeblikket som reglene bruker. */
const TREFFER = 0.364,
    /** Så langt ut i siktingen slipper kasteren steinen. */
    SLIPP = 0.5,
    STEINEN = new T.Matrix4();
/** Det kroppen husker fra forrige bilde, så den gynger etter et slag og reiser seg mykt. */
type Minne = {
    t: number;
    truffet: number;
    /** Hvor mye den svaier fram og til siden, og farten i svaiet. */
    p: number;
    vp: number;
    q: number;
    vq: number;
    nede: number;
    spis: number;
    sliten: number;
    /** Der våpenspissen har vært de siste bildene. */
    spor: number[];
};

type SettBase = (
    hoyde: number,
    stor: number,
    lean: number,
    lad?: number,
    strekk?: number,
    ligg?: number,
    rundt?: number
) => void;
/** Tallene `tegn` har regnet ut om hva den gjør nå, til dem som har sin egen tegnemåte. */
type Bevegelse = Record<
    | 't'
    | 'f'
    | 'gaa'
    | 'lad'
    | 'slag'
    | 'smell'
    | 'sliten'
    | 'spis'
    | 'varsel'
    | 'raa'
    | 's'
    | 'sleng'
    | 'dod',
    number
> & { storm: boolean; m: Minne };

/** Hvert land har sin egen farge på monstrene. */
const TONE: Partial<Record<Land, [number, number, number]>> = {
    kyst: [0.55, 1.05, 1.15],
    fjell: [0.92, 0.98, 1.12],
    ild: [1.45, 0.62, 0.45],
    taake: [0.55, 0.45, 0.95],
};
export class Flokk {
    private del: Record<string, T.InstancedMesh> = {};
    /** De samme delene til dem som står mellom deg og kameraet. Der ser du tvers gjennom. */
    private klar: Record<string, T.InstancedMesh> = {};
    private naa = this.del;
    private tetthet = 1;
    private til: T.Object3D;
    private minner = new WeakMap<Kryp, Minne>();
    /** Fargene til kjempa i den hula du er i. */
    kjempe: { farge: [number, number, number]; oye: T.Color } | null = null;
    /** Lyset fra øynene, og glimtet som sier at slaget kommer. */
    private blikk: Myk;
    constructor(til: T.Object3D, grov = false) {
        this.til = til;
        this.blikk = new Myk(til, 360, { lys: true, kant: 0 });
        this.blikk.m.renderOrder = 7;
        const mat = helt(stoff({}, 'fast', 0.6)),
            klarmat = klarstoff();
        for (const [k, g] of Object.entries(monsterdeler(grov))) {
            const m = new T.InstancedMesh(
                g,
                mat,
                k.startsWith('kj')
                    ? 4
                    : k === 'eddbein'
                      ? 240
                      : /bein|arm|fram|bak/.test(k)
                        ? 96
                        : 48
            );
            m.castShadow = m.receiveShadow = true;
            m.frustumCulled = false;
            m.instanceMatrix.setUsage(T.DynamicDrawUsage);
            m.setColorAt(0, HVIT);
            m.count = 0;
            til.add(m);
            this.del[k] = m;
            // Samme form, men hver av dem har sin egen tetthet.
            const h = new T.BufferGeometry(),
                plass = m.instanceMatrix.count / 2;
            for (const a in g.attributes) h.setAttribute(a, g.attributes[a]);
            h.setIndex(g.index);
            h.setAttribute(
                'klar',
                new T.InstancedBufferAttribute(new Float32Array(plass), 1).setUsage(
                    T.DynamicDrawUsage
                )
            );
            const q = new T.InstancedMesh(h, klarmat, plass);
            q.castShadow = q.receiveShadow = true;
            q.frustumCulled = q.visible = false;
            q.renderOrder = 6;
            q.instanceMatrix.setUsage(T.DynamicDrawUsage);
            q.setColorAt(0, HVIT);
            q.count = 0;
            til.add(q);
            this.klar[k] = q;
        }
    }
    /** Alt som er gjennomsiktig nå. */
    klare = () => Object.values(this.klar);
    /** Kjempa får fargene til hula si. Ildkjempa har glør i krona der de andre har is. */
    settKjempe(sjef: { farge: [number, number, number]; oye: string; slag: string } | null) {
        this.kjempe = sjef && { farge: sjef.farge, oye: new T.Color(sjef.oye) };
        const glo = sjef?.slag === 'ild';
        for (const [k, { geometry: g }] of Object.entries(this.del)) {
            if (!k.startsWith('kj') || !!g.userData.glo === glo) continue;
            g.userData.glo = glo;
            const c = g.getAttribute('color'),
                is = (g.userData.is ??= c.array.slice()) as Float32Array;
            for (let i = 0; i < is.length; i += 3) {
                const [r, gr, b] = [is[i], is[i + 1], is[i + 2]];
                // Bare de klare krystallene bytter. Gullet og steinen er som før.
                if (glo && b > 0.6 && b > r * 1.6) c.setXYZ(i / 3, b, gr * 0.5, r * 0.3);
                else c.setXYZ(i / 3, r, gr, b);
            }
            c.needsUpdate = true;
        }
    }
    private legg(
        k: string,
        b: T.Matrix4,
        x: number,
        y: number,
        z: number,
        rx = 0,
        ry = 0,
        rz = 0,
        s = 1,
        sx = 1
    ) {
        const n = this.naa[k];
        if (n.count >= n.instanceMatrix.count) return;
        if (this.naa === this.klar) n.geometry.attributes.klar.setX(n.count, this.tetthet);
        lok.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(s * sx, s, s));
        n.setMatrixAt(n.count, ut.multiplyMatrices(b, lok));
        n.setColorAt(n.count, C);
        n.count++;
    }
    tom() {
        for (const k in this.del) this.del[k].count = this.klar[k].count = 0;
        this.blikk.tom();
    }
    ferdig() {
        this.blikk.ferdig();
        for (const l of [this.del, this.klar])
            for (const k in l) {
                const n = l[k];
                n.visible = n.count > 0;
                if (!n.count) continue;
                n.instanceMatrix.needsUpdate = true;
                n.instanceColor!.needsUpdate = true;
                if (l === this.klar) n.geometry.attributes.klar.needsUpdate = true;
            }
    }
    /** Lys i øynene når det er mørkt, og sterkere når den skal til å slå. */
    private oyelys(k: Kryp, m: T.Matrix4, s: number, varsel: number) {
        const [x, y, z, r, vanlig] = OYNE[k.konge ? 'tusse' : k.dyr],
            farge = (k.dyr === 'kjempe' && this.kjempe?.oye) || vanlig,
            styrke = Math.max(0, felles.natt.value - 0.25) * 0.85 + varsel * 0.75;
        // Lyset i øynene til draugen slokner ikke når han faller. Han er ikke ferdig.
        if (styrke < 0.05 || k.t === 'dod' || (k.t === 'nede' && k.dyr !== 'draug')) return;
        for (const e of [-x, x]) {
            P.set(e, y, z).applyMatrix4(m);
            // Langt unna i mørket er øynene det eneste du ser. Derfor krymper de ikke som resten.
            const fjern =
                1 + klem((Math.hypot(P.x - syn.x, P.z - syn.z) - 9) / 16, 0, 3) * felles.natt.value;
            this.blikk.legg(
                P.x,
                P.y,
                P.z,
                r * s * (1 + varsel * 0.7) * fjern,
                F2.copy(farge).lerp(VARSEL, varsel),
                styrke
            );
        }
    }
    /** Et stjerneglimt der slaget kommer fra. Det er størst midt i oppladningen. */
    private glimt(p: T.Vector3, s: number, raa: number) {
        const g = Math.sin(klem(raa * 1.7, 0, 1) * Math.PI);
        if (g < 0.03) return;
        this.blikk.legg(p.x, p.y, p.z, 0.75 * s * g, VARSEL, 0.8);
        for (const r of [0.35, 0.35 + Math.PI / 2])
            this.blikk.legg(p.x, p.y, p.z, 0.1 * s * g, GLIMT, 1, { r: r + raa * 0.6, lang: 9 });
    }
    /** Svaiet etter et treff er en fjær: støtet setter fart, og kroppen gynger tilbake. */
    private husk(k: Kryp, tung: boolean) {
        let m = this.minner.get(k);
        const naa = felles.tid.value;
        if (!m)
            this.minner.set(
                k,
                (m = {
                    t: naa,
                    truffet: 0,
                    p: 0,
                    vp: 0,
                    q: 0,
                    vq: 0,
                    nede: 0,
                    spis: 0,
                    sliten: 0,
                    spor: [],
                })
            );
        const dt = klem(naa - m.t, 0, 0.05);
        m.t = naa;
        if (k.truffet > m.truffet + 0.02) {
            // Skyves den, svaier den samme vei. Ellers rykker den bakover.
            const l = Math.hypot(k.vx, k.vz),
                x = l > 0.8 ? k.vx / l : -Math.sin(k.r),
                z = l > 0.8 ? k.vz / l : -Math.cos(k.r),
                stot = tung ? 4.6 : 11;
            m.vp += (x * Math.sin(k.r) + z * Math.cos(k.r)) * stot;
            m.vq -= (x * Math.cos(k.r) - z * Math.sin(k.r)) * stot;
        }
        m.truffet = k.truffet;
        const stiv = tung ? 130 : 210,
            demp = tung ? 9 : 12;
        for (let i = 0; i < 2; i++) {
            m.vp += (-m.p * stiv - m.vp * demp) * dt * 0.5;
            m.vq += (-m.q * stiv - m.vq * demp) * dt * 0.5;
            m.p += m.vp * dt * 0.5;
            m.q += m.vq * dt * 0.5;
        }
        const mot = (a: number, til: number, opp: number, ned: number) =>
            a + (til - a) * Math.min(1, dt * (til > a ? opp : ned));
        m.nede = mot(m.nede, k.t === 'nede' ? 1 : 0, 13, 6);
        m.spis = mot(m.spis, k.t === 'spis' ? 1 : 0, 9, 9);
        return m;
    }
    /** En lysende stripe etter våpenet i det det kommer ned. Den følger buen rundt skulderen `om`. */
    private svisj(m: Minne, p: T.Vector3 | null, om: T.Matrix4, r: number, farge: T.Color) {
        const l = m.spor;
        if (p) l.push(p.x, p.y, p.z);
        if (!p || l.length > 18) l.splice(0, 3);
        const n = l.length / 3;
        if (n < 2) return;
        const [ox, oy, oz] = om.elements.slice(12, 15);
        for (let i = 1; i < n; i++) {
            const a = (i - 1) * 3,
                d = (q: number) => Math.hypot(l[q] - ox, l[q + 1] - oy, l[q + 2] - oz),
                d0 = d(a),
                d1 = d(a + 3);
            for (let j = 0; j < 12; j++) {
                const u = j / 12,
                    c = (i - 1 + u) / (n - 1),
                    x = bland(l[a], l[a + 3], u) - ox,
                    y = bland(l[a + 1], l[a + 4], u) - oy,
                    z = bland(l[a + 2], l[a + 5], u) - oz,
                    q = bland(d0, d1, u) / (Math.hypot(x, y, z) || 1);
                this.blikk.legg(
                    ox + x * q,
                    oy + y * q,
                    oz + z * q,
                    r * (0.35 + 0.65 * c),
                    farge,
                    0.34 * c
                );
            }
        }
    }
    /** Det kongen har på seg. Gryta og kappa faller av når han får juling. */
    private kongen(k: Kryp, hode: T.Matrix4, s: number, gaa: number, vrikk: number) {
        const gryte = harGryta(k) && k.t !== 'dod',
            t = felles.tid.value;
        // Uten gryta sitter krona rett på hetta.
        this.legg(
            'kjkrone',
            hode,
            0,
            gryte ? 0.09 : -0.27,
            -0.01,
            -0.06,
            0,
            0,
            gryte ? 1.72 : 1.34
        );
        if (gryte) this.legg('kjgryte', hode, 0, 0, 0);
        if (harKappa(k) && k.t !== 'dod')
            this.legg('kjkappe', base, 0, 0, 0, Math.abs(gaa) * 0.12, vrikk);
        this.legg(
            'kjklokke',
            base,
            0,
            0.26,
            0.42,
            0.1 + gaa * 0.25,
            0,
            Math.sin(t * 3) * 0.08 + gaa * 0.6
        );
        if (k.t === 'nede') this.stjerner(hode, s);
    }
    /** Stjerner rundt hodet på den som er svimmel. */
    private stjerner(hode: T.Matrix4, s: number) {
        const t = felles.tid.value;
        for (let i = 0; i < 6; i++) {
            const v = t * 3.4 + (i / 6) * Math.PI * 2;
            P.set(
                Math.sin(v) * 0.75,
                0.75 + Math.sin(t * 5 + i) * 0.06,
                Math.cos(v) * 0.75
            ).applyMatrix4(hode);
            this.blikk.legg(P.x, P.y, P.z, 0.13 * s, GLIMT, 1);
            this.blikk.legg(P.x, P.y, P.z, 0.03 * s, GLIMT, 1, { r: v, lang: 6 });
        }
    }
    /** `klar` er hvor gjennomsiktig den er: 0 er helt tett, 1 er så vidt synlig. */
    tegn(k: Kryp, v: Syn, klar = 0) {
        this.naa = klar > 0.02 ? this.klar : this.del;
        this.tetthet = bland(1, 0.2, klar);
        const a = ARTER[k.dyr],
            t = felles.tid.value + k.id * 1.7,
            tung = a.tung > 2,
            m = this.husk(k, tung),
            konge = !!k.konge,
            stup = konge && k.slag === 2,
            raa =
                k.t === 'varsel' ? klem(1 - k.tid / (stup ? STUP.varsel : varseltid(k)), 0, 1) : 0,
            blaas = blaaser(k),
            /** Steinen forlater hånda her, og lander idet slaget treffer. */
            slapp = sikter(k) && raa > SLIPP,
            /** Går fort opp og holder. Da rekker øyet å se det før slaget kommer. */
            varsel = blaas ? 0 : jevn(raa, 0, 0.55),
            /** Hvor langt ut i slaget den er. `hugg` går fra 0 til 1 akkurat idet det treffer. */
            storm = stormlop(k),
            u = k.t === 'slag' ? klem(1 - k.tid / (storm ? STORM.tid : 0.22), 0, 1) : 0,
            hugg = k.t === 'slag' ? klem(u / TREFFER, 0, 1) ** 1.8 : 0,
            /** Et lite rykk gjennom hele kroppen idet slaget lander. */
            smell = u > TREFFER ? Math.sin(((u - TREFFER) / (1 - TREFFER)) * Math.PI) : 0,
            /** Oppladningen henger igjen til slaget er på vei ned. */
            lad =
                stup && k.t === 'slag'
                    ? 0
                    : k.t === 'slag'
                      ? 1 - hugg
                      : slapp
                        ? 1 - jevn(raa, SLIPP, SLIPP + 0.15)
                        : varsel,
            slag = slapp
                ? jevn(raa, SLIPP, SLIPP + 0.15)
                : k.t === 'slag'
                  ? hugg
                  : k.t === 'pust'
                    ? klem((k.tid / (sjefen(k) ? 1.5 : a.pust) - 0.55) * 2.3, 0, 1)
                    : 0,
            dod = k.t === 'dod' ? k.tid : 0,
            { land, los } = FALL[k.dyr],
            nede = m.nede,
            spis = m.spis,
            f = klem(k.fart, 0, 1.3),
            gaa = Math.sin(v.fase),
            tramp = (k.dyr === 'kjempe' && k.slag === 1) || TRAMP.has(storslag(k)?.navn ?? 'stokk'),
            /** Det han har på seg, om han er sjef i en festning. */
            stas = sjefen(k) ? SJEFSDELER[k.verv as Sjef] : null,
            /** Fimbulven er høyt oppe når han spretter mot deg. */
            sprang =
                k.t === 'varsel' && storslag(k)?.navn === 'sprang' && k.tid < SPRANGTID
                    ? Math.sin((1 - k.tid / SPRANGTID) * Math.PI)
                    : 0;
        /** Etter slaget er den sliten, og det er da du skal slå. */
        m.sliten +=
            ((k.t === 'pust' ? 1 - slag : 0) - m.sliten) *
            (k.t === 'dod' || k.t === 'slag' ? 1 : 0.2);
        const sliten = m.sliten,
            s =
                v.vis *
                (konge
                    ? STORRELSE.tusse * KONGE
                    : STORRELSE[k.dyr] *
                      (erFlokkleder(k) ? k.stor! * vokst(k) : (k.stor ?? vokst(k)))) *
                (dod
                    ? 1 + jevn(dod, los - 0.12, los) * 0.12 - jevn(dod, los, los + 0.2) * 1.12
                    : 1);
        if (s <= 0.01) return;
        const stor = HOYDE[k.dyr] * (k.stor ?? 1);
        if (!synes(k.x, v.y + stor * 0.5, k.z, stor * 1.4, 4)) return;
        // Blinker raskere og raskere mot slutten av oppladningen.
        const blink = raa > 0.5 ? 0.5 + 0.5 * Math.sin(raa * raa * 42) : 0,
            hvit = k.t === 'dod' ? jevn(0.16 - dod, 0, 0.12) : klem(k.truffet / 0.12, 0, 1);
        if (k.brenner > 0) C.setRGB(1.7 + 0.4 * Math.sin(t * 23), 0.8, 0.45);
        else if (k.olje > 0) C.setRGB(0.42, 0.36, 0.4);
        else if (k.kald > 0) C.setRGB(0.75, 1.1, 1.5);
        else {
            C.setRGB(1, 1, 1);
            const f = v.farge
                ? v.farge
                : stas
                  ? stas.farge
                  : k.dyr === 'kjempe'
                    ? this.kjempe?.farge
                    : k.land && TONE[k.land];
            if (f) C.setRGB(f[0], f[1], f[2]);
            C.r = bland(C.r, 1.75 + blink * 0.9, varsel * 0.75);
            C.g = bland(C.g, 0.72 + blink * 0.6, varsel * 0.7);
            C.b = bland(C.b, 0.55 + blink * 0.3, varsel * 0.7);
            if (dod) C.multiplyScalar(1 - jevn(dod, los - 0.3, los + 0.1) * 0.7);
        }
        // Hvitt glimt når den blir truffet. Det slipper taket mykt, så det ikke ser ut som en feil.
        if (hvit > 0) C.setRGB(bland(C.r, 3.4, hvit), bland(C.g, 3.4, hvit), bland(C.b, 3.4, hvit));
        const pust = dod ? 0 : Math.sin(t * (sliten > 0.3 ? 7 : 2.1)) * (0.014 + sliten * 0.031),
            // Klem sammen, og så strekk ut: positivt tall er bred og lav.
            kv =
                (k.truffet > 0
                    ? Math.sin((k.truffet / 0.16) * Math.PI) * (tung ? 0.12 : 0.24)
                    : 0) +
                pust +
                (k.t === 'slag' ? smell * 0.2 - 0.12 * hugg * (1 - smell) : slag * 0.12) +
                // Kroppen flates ut idet den lander på ryggen.
                (dod > land ? Math.sin(klem((dod - land) / 0.16, 0, 1) * Math.PI) * 0.22 : 0),
            dirr = raa > 0.45 ? Math.sin(t * 74) * 0.022 * raa : 0,
            // Den som sover, ligger rolig. Hører den noe, vrir den på seg.
            sprell =
                nede <= 0.5
                    ? 0
                    : k.sover
                      ? Math.sin(t * 5.5) * 0.2 * (v.uro ?? 0)
                      : Math.sin(t * 15) * 0.09,
            // Hvor mye armer og bein slenger når den får seg en smell.
            sleng = Math.min(1, Math.abs(m.p) * 2 + Math.abs(m.q) * 1.4) + (dod ? 1 : 0);
        /** `lad` er hvor mye den kryper sammen (pluss) eller reiser seg (minus) før slaget. */
        const settBase = (
            hoyde: number,
            stor: number,
            lean: number,
            lad = 0,
            strekk = 0,
            /** Hvor høyt kroppen er når den ligger, og hvor langt rundt den faller. */
            ligg = 0.42,
            rundt = 1.5
        ) => {
            const veltet = k.dyr === 'draug' ? 0 : nede * 1.35,
                q = kv + lad,
                g = stor * s;
            let opp = bland(hoyde * (1 - q), ligg, Math.min(1, nede * 1.35)),
                fall = 0;
            if (dod) {
                if (k.dyr === 'kjempe') {
                    // Haugkallen vakler, går ned på kne og dundrer i bakken på nesa.
                    const kne = jevn(dod, 0.45, 0.85),
                        ned = klem((dod - 1.08) / (land - 1.08), 0, 1) ** 2;
                    fall =
                        ned * 1.42 -
                        0.2 * jevn(dod, 0, 0.3) * (1 - kne) +
                        Math.sin(dod * 9) * 0.05 * (1 - ned);
                    opp = bland(hoyde - kne * 0.55, ligg, ned);
                } else {
                    const l = klem(dod / land, 0, 1),
                        sprett = klem((dod - land) / 0.2, 0, 1);
                    // Tunge dyr velter som et tre. Lette flyr av gårde og spretter én gang.
                    fall = tung
                        ? l * l * rundt - 0.12 * Math.sin(l * Math.PI)
                        : jevn(l, 0, 1) * rundt;
                    opp =
                        bland(hoyde, ligg, tung ? l * l : l) +
                        (tung ? 0 : Math.sin(l * Math.PI) * 0.85) +
                        Math.sin(sprett * Math.PI) * (tung ? 0.05 : 0.2);
                }
            }
            Q.setFromEuler(E.set(lean + m.p - v.helling, k.r, veltet + sprell + m.q, 'YXZ'));
            // Dyr på to bein faller bakover, den veien slaget kom. Ulven velter over på siden.
            const fx = k.dyr === 'kjempe' ? Math.sin(k.r) : (v.fx ?? -Math.sin(k.r)),
                fz = k.dyr === 'kjempe' ? Math.cos(k.r) : (v.fz ?? -Math.cos(k.r));
            if (fall && k.dyr === 'ulv')
                Q.multiply(
                    Q2.setFromAxisAngle(P.set(0, 0, 1), k.id % 2 ? fall : -fall)
                ).premultiply(Q2.setFromAxisAngle(P.set(0, 1, 0), fall * 0.5));
            else if (fall) Q.premultiply(Q2.setFromAxisAngle(P.set(fz, 0, -fx), fall));
            base.compose(
                P.set(k.x + dirr * Math.cos(k.r), v.y + opp * g, k.z - dirr * Math.sin(k.r)),
                Q,
                S.set(g * (1 + q * 0.8), g * (1 - q), g * (1 + q * 0.8 + strekk))
            );
        };
        if (k.dyr === 'ulv') {
            // Et byks: av gårde med snuten opp, og ned med tennene først.
            const byks = k.t === 'slag' ? Math.sin(klem(u * 1.12, 0, 1) * Math.PI) : 0,
                strekk = k.t === 'slag' ? 1 - Math.abs(u * 2 - 0.75) : 0;
            settBase(
                0.6 + byks * 0.5 + sprang * 1.7 + Math.abs(gaa) * 0.1 * f - lad * 0.06,
                1.32,
                lad * 0.3 -
                    (k.t === 'slag' ? bland(0.62, -0.42, u) * hugg : 0) +
                    gaa * 0.09 * f +
                    sliten * 0.08,
                lad * 0.2,
                Math.max(0, strekk) * 0.26,
                0.34
            );
            this.legg('ulvkropp', base, 0, 0, 0, 0, 0, 0);
            if (v.baand) this.legg('ulvebaand', ut, 0, 0, 0);
            if (stas) this.legg(stas.kropp, ut, 0, 0, 0);
            const nikk = spis * 0.75 + Math.sin(t * 9) * 0.14 * spis;
            this.legg(
                'ulvhode',
                base,
                0,
                0.27 - spis * 0.42 - lad * 0.1 - f * 0.06 - sliten * 0.12,
                0.6 + lad * -0.06 + byks * 0.12 + smell * 0.06,
                nikk -
                    lad * 0.42 +
                    smell * 0.45 -
                    gaa * 0.08 * f +
                    sliten * 0.25 -
                    m.p * 1.1 -
                    (dod ? 0.5 : 0),
                Math.sin(t * 0.8) * 0.3 * (1 - f) * (1 - lad) * (1 - spis) * (1 - slag) + m.q * 0.8,
                Math.sin(t * 0.5) * 0.08 * (1 - f) + smell * 0.3
            );
            hodet.copy(ut);
            if (stas?.hode) this.legg(stas.hode, hodet, 0, 0, 0);
            // Kjeften er på vidt gap i spranget, og smeller igjen idet den biter.
            this.legg(
                'ulvkjeve',
                hodet,
                0,
                -0.1,
                0.13,
                0.08 +
                    varsel * 0.6 +
                    (k.t === 'slag' ? (u < TREFFER ? 0.6 + hugg * 0.45 : 0) : 0) +
                    sliten * (0.35 + Math.sin(t * 12) * 0.08) +
                    spis * (0.3 + 0.3 * Math.sin(t * 14)) +
                    sleng * 0.35
            );
            this.oyelys(k, hodet, s, varsel);
            if (raa) this.glimt(P.set(0.13, 0.1, 0.34).applyMatrix4(hodet), s * 0.8, raa);
            for (const [navn, x, z, p] of [
                ['ulvfram', -0.19, 0.38, 0],
                ['ulvfram', 0.19, 0.38, 0.7],
                ['ulvbak', -0.17, -0.5, 3.2],
                ['ulvbak', 0.17, -0.5, 3.9],
            ] as [string, number, number, number][])
                this.legg(
                    navn,
                    base,
                    x,
                    -0.06,
                    z + (z > 0 ? lad * 0.14 : lad * -0.08),
                    Math.sin(v.fase + p) * 0.95 * f +
                        byks * (z > 0 ? -1.35 : 1.15) -
                        lad * (z > 0 ? 0.5 : -0.2) +
                        sleng * (z > 0 ? -0.55 : 0.5) +
                        (dod ? Math.sin(dod * 19 + p) * 0.3 * (1 - jevn(dod, land, los)) : 0),
                    0,
                    Math.sign(x) * (0.06 + lad * 0.16 + sleng * 0.25)
                );
            this.legg(
                'ulvhale',
                base,
                0,
                0.13,
                -0.7,
                0.5 + lad * 0.75 - f * 0.45 - byks * 0.5 - sliten * 0.7 - sleng * 0.5,
                Math.sin(t * (varsel ? 14 : 3)) * (0.22 + varsel * 0.12) + gaa * 0.2 * f + m.q * 2
            );
        } else if (k.dyr === 'tusse' || konge) {
            const hopp =
                Math.abs(gaa) * 0.13 * f +
                (raa && !blaas ? Math.sin(klem(raa * 2, 0, 1) * Math.PI) * 0.22 : 0) +
                (k.t === 'slag' ? Math.sin(klem(u / TREFFER, 0, 1) * Math.PI) * 0.26 : 0);
            settBase(
                0.42 + hopp,
                1.1,
                (stup && k.t === 'slag' ? 0.62 : f * 0.2) -
                    lad * 0.32 +
                    slag * 0.38 +
                    smell * 0.12 +
                    sliten * 0.12,
                lad * -0.1,
                hugg * (1 - smell) * 0.12,
                0.3,
                1.62
            );
            const vrikk = gaa * 0.22 * f + lad * -0.55 + slag * 0.5;
            this.legg('tussekropp', base, 0, 0, 0, 0, vrikk, gaa * 0.07 * f);
            if (stas) this.legg(stas.kropp, ut, 0, 0, 0);
            this.legg(
                'tussehode',
                base,
                0,
                0.62 + Math.sin(t * 3) * 0.015,
                0.05 + slag * 0.06,
                spis * 0.7 - lad * 0.12 - slag * 0.12 + smell * 0.25 + sliten * 0.3 - m.p * 1.3,
                Math.sin(t * 1.3) * 0.35 * (1 - f) * (1 - lad) * (1 - slag) - vrikk * 0.5,
                Math.sin(t * 1.9) * 0.1 * (1 - f) - gaa * 0.12 * f + m.q * 0.9
            );
            hodet.copy(ut);
            if (stas?.hode) this.legg(stas.hode, hodet, 0, 0, 0);
            this.oyelys(k, hodet, s, varsel);
            if (konge) this.kongen(k, hodet, s, gaa * f, vrikk);
            const spark = dod ? Math.sin(dod * 21) * 0.5 * (1 - jevn(dod, land, los)) - 0.7 : 0;
            this.legg(
                'tussebein',
                base,
                -0.15,
                -0.06,
                0,
                gaa * 1.1 * f - lad * 0.3 - slag * 0.55 + spark
            );
            this.legg(
                'tussebein',
                base,
                0.15,
                -0.06,
                0,
                -gaa * 1.1 * f +
                    lad * 0.35 +
                    slag * 0.35 -
                    (spark + 0.7) * (dod ? 1 : 0) -
                    (dod ? 0.7 : 0)
            );
            const ro = 1 - lad - slag,
                skjold = k.verv === 'skjold',
                /** Skjoldet er oppe helt til den slår, blir veltet eller er sliten. */
                oppe = skjold && !dod && !sliten ? 1 - lad * 0.6 : skjold && !dod ? 1 - sliten : 0;
            this.legg(
                'tussearm',
                base,
                -0.31,
                0.47,
                0.02,
                blaas
                    ? -2.15
                    : skjold
                      ? -1.15 * oppe - 0.2
                      : ro * -gaa * 0.9 * f - 1.5 * lad + slag * 0.7 - sleng * 1.2,
                blaas ? 0.5 : skjold ? 0.5 * oppe : 0,
                blaas ? 0.35 : skjold ? -0.15 : -0.45 - lad * 0.5 - slag * 0.35 - sleng * 0.7
            );
            if (skjold)
                this.legg('tusseskjold', ut, 0.05, -0.44, 0.12, 1.15 * oppe + 0.2, -0.3 * oppe, 0);
            else if (k.verv === 'vakt') {
                // Hornet henger ved hofta til det trengs.
                if (blaas)
                    this.legg(
                        'tussehorn',
                        base,
                        0,
                        0.72,
                        0.34,
                        -0.25 - Math.sin(t * 30) * 0.03,
                        0,
                        0,
                        1.6
                    );
                else this.legg('tussehorn', base, -0.3, 0.12, 0.1, 1.2, 0.2, 0, 0.8);
            }
            this.legg(
                'tussearm',
                base,
                0.31,
                0.47,
                0.02,
                ro * (gaa * 0.8 * f - 0.45) -
                    2.95 * lad -
                    0.72 * slag -
                    smell * -0.18 -
                    sleng * 1.1,
                slag * -0.35,
                0.38 - lad * 0.2 - slag * 0.3 + sleng * 0.7
            );
            haand.copy(ut);
            if (k.verv === 'kaster') {
                if (!slapp && k.t !== 'slag' && !dod) this.legg('tussestein', haand, 0, -0.52, 0.1);
                if (slapp || (k.t === 'slag' && sikter(k) && u < TREFFER)) {
                    const tidIgjen =
                            k.t === 'slag' ? k.tid - 0.22 * (1 - TREFFER) : k.tid + 0.22 * TREFFER,
                        hele = varseltid(k) * (1 - SLIPP) + 0.22 * TREFFER,
                        q = klem(1 - tidIgjen / hele, 0, 1),
                        til = steinmaal(k);
                    STEINEN.makeRotationFromEuler(E.set(t * 9, t * 5, 0)).setPosition(
                        bland(k.x, til.x, q),
                        bland(v.y + 1.7, bakke(til.x, til.z) + 0.1, q) +
                            Math.sin(q * Math.PI) * 2.2,
                        bland(k.z, til.z, q)
                    );
                    this.legg('tussestein', STEINEN, 0, 0, 0, 0, 0, 0, 1.5);
                }
            }
            if (k.verv !== 'kaster')
                this.legg(
                    stas?.vaapen ?? 'tusseklubbe',
                    haand,
                    0,
                    -0.42,
                    0.05,
                    0.45 - lad * 0.35 + slag * 0.2 + sliten * 0.12 + jevn(dod, land * 0.5, land)
                );
            if (raa) this.glimt(P.set(0, 0, 0.75).applyMatrix4(ut), s, raa);
            this.svisj(
                m,
                k.t === 'slag' && u < 0.5 ? P.set(0, 0, 0.72).applyMatrix4(ut) : null,
                haand,
                0.26 * s,
                GLIMT
            );
        } else if (k.dyr === 'gloso') {
            this.gloso(k, v, settBase, {
                t,
                f,
                gaa,
                lad,
                slag,
                smell,
                sliten,
                spis,
                varsel,
                raa,
                storm,
                s,
                sleng,
                dod,
                m,
            });
        } else if (k.dyr === 'draug') {
            this.draug(
                k,
                v,
                settBase,
                { t, f, gaa, lad, slag, smell, sliten, spis, varsel, raa, storm, s, sleng, dod, m },
                u
            );
        } else if (k.dyr === 'edderkopp') {
            const byks = k.t === 'slag' ? Math.sin(klem(u * 1.15, 0, 1) * Math.PI) : 0,
                /** På ryggen med alle beina krøket inn mot magen. */
                kroll = dod ? jevn(dod, land * 0.6, land + 0.28) : 0;
            settBase(
                0.56 + Math.sin(t * 6) * 0.018 * (dod ? 0 : 1) + byks * 0.42 + lad * 0.12,
                1.15,
                lad * -0.52 + (k.t === 'slag' ? hugg * 0.38 : 0) + sliten * 0.12,
                lad * 0.02 + sliten * 0.12,
                byks * 0.15,
                0.44,
                Math.PI * 0.94
            );
            this.legg(
                'eddkropp',
                base,
                0,
                0,
                0,
                spis * 0.3 + smell * 0.22 - m.p * 0.5,
                0,
                gaa * 0.05 * f,
                1 + varsel * 0.04 * Math.sin(t * 20)
            );
            hodet.copy(ut);
            if (stas) this.legg(stas.kropp, hodet, 0, 0, 0);
            this.oyelys(k, hodet, s, varsel);
            if (raa) this.glimt(P.set(0, -0.36, 0.55).applyMatrix4(hodet), s, raa);
            for (let i = 0; i < 8; i++) {
                const side = i % 2 ? 1 : -1,
                    n = Math.floor(i / 2),
                    fase = v.fase * 1.3 + n * 1.57 + (side > 0 ? 3.14 : 0),
                    sving = Math.sin(fase) * 0.36 * f,
                    // De fremste beina reises høyt mens den lader opp, og hugger ned i slaget.
                    opp = n === 0 ? 1.15 : n === 1 ? 0.5 : -0.18,
                    ned = n === 0 ? -0.42 : n === 1 ? -0.2 : 0.3,
                    loft =
                        Math.max(0, Math.cos(fase)) * 0.32 * f +
                        lad * opp +
                        (k.t === 'slag' ? hugg * ned * (1 - 0.5 * jevn(u, 0.7, 1)) : 0) +
                        byks * (n > 1 ? 0.3 : 0) +
                        Math.sin(t * 2 + n) * 0.02 * (dod ? 0 : 1) +
                        (dod
                            ? Math.sin(dod * 34 + i * 2.1) * 0.22 * (1 - kroll) - kroll * 0.75
                            : sleng * (0.35 + 0.2 * Math.sin(i * 2.7)));
                this.legg(
                    'eddbein',
                    base,
                    side * 0.24,
                    -0.04,
                    0.34 - n * 0.17,
                    0,
                    (side > 0 ? 0 : Math.PI) +
                        side * (0.85 - n * 0.56) * -(1 + (n === 0 ? lad * 0.25 + hugg * 0.5 : 0)) +
                        sving,
                    loft,
                    1.04 * (1 - kroll * 0.22)
                );
            }
        } else {
            const sjef = k.dyr === 'kjempe',
                stor = sjef ? 1.75 : 1.05,
                [kropp, hode, arm, bein, vaapen] = sjef ? KJEMPE : TROLL,
                // Kjempa hopper med begge beina når hele bakken skal riste.
                hopp = tramp
                    ? Math.sin(klem((raa - 0.35) * 1.5, 0, 1) * Math.PI * 0.62) * 0.95 +
                      (k.t === 'slag' ? 0.86 * (1 - hugg) : 0)
                    : 0,
                truer =
                    sjef && !lad && !slag && !dod ? Math.max(0, Math.sin(t * 0.7) - 0.9) * 6 : 0,
                kne = sjef && dod ? jevn(dod, 0.45, 0.85) : 0,
                ligger = dod ? jevn(dod, land - 0.12, land + 0.1) : 0;
            settBase(
                1.42 + Math.abs(gaa) * 0.09 * f + hopp - smell * 0.1,
                stor,
                f * 0.1 - lad * 0.24 + slag * 0.42 + smell * 0.05 + sliten * 0.14,
                varsel * (raa < 0.3 && k.t === 'varsel' ? 0.1 : -0.09) * (lad > 0 ? 1 : 0),
                hugg * (1 - smell) * 0.1,
                sjef ? 0.86 : 0.8
            );
            const vri = tramp ? 0 : lad * -0.7 + slag * 0.5;
            this.legg(kropp, base, 0, 0, 0, 0, gaa * 0.13 * f + vri, gaa * 0.06 * f);
            if (stas) this.legg(stas.kropp, ut, 0, 0, 0);
            const hy = 1.0 - spis * 0.5 - slag * 0.1 - sliten * 0.12;
            this.legg(
                hode,
                base,
                0,
                hy,
                0.52 + spis * 0.4 + slag * 0.1,
                spis * 0.8 +
                    Math.sin(t * 8) * 0.12 * spis -
                    lad * 0.2 -
                    slag * 0.15 +
                    smell * 0.22 +
                    sliten * 0.25 -
                    m.p * 1.5 -
                    (dod ? 0.35 * (1 - ligger) : 0),
                Math.sin(t * 0.9) * 0.26 * (1 - f) * (1 - lad) * (1 - slag) + vri * 0.3 + m.q,
                Math.sin(t * 1.1) * 0.05 - gaa * 0.05 * f
            );
            hodet.copy(ut);
            if (stas?.hode) this.legg(stas.hode, hodet, 0, 0, 0);
            this.oyelys(k, hodet, s * (sjef ? 1.5 : 1), varsel);
            this.legg(
                bein,
                base,
                -0.44,
                -0.72,
                0,
                gaa * 0.68 * f -
                    (tramp ? lad * 0.35 : lad * -0.15) -
                    slag * 0.42 +
                    kne * 1.25 * (1 - ligger * 0.7)
            );
            this.legg(
                bein,
                base,
                0.44,
                -0.72,
                0,
                -gaa * 0.68 * f -
                    (tramp ? lad * 0.35 : lad * 0.25) -
                    slag * 0.3 +
                    kne * 1.25 * (1 - ligger * 0.7) -
                    (dod && !sjef ? 0.35 * Math.sin(ligger * Math.PI) : 0)
            );
            const ro = Math.max(0, 1 - lad - slag),
                flaks = dod ? 1 - ligger * 0.6 : Math.min(1, sleng * 0.7);
            this.legg(
                arm,
                base,
                -1.02,
                0.55,
                0.05,
                tramp
                    ? ro * -0.25 - 2.75 * lad - 0.7 * slag
                    : ro * (-gaa * 0.55 * f) - lad * 0.9 + slag * 0.35 - truer * 0.8 - flaks * 1.1,
                0,
                -0.3 - (tramp ? 0 : lad * 0.6 + slag * 0.35) - truer * 0.5 - flaks * 0.7
            );
            this.legg(
                arm,
                base,
                1.02,
                0.55,
                0.05,
                ro * (gaa * 0.5 * f - 0.25 - truer * 0.8 + sliten * 0.25) -
                    (tramp ? 2.75 : 2.95) * lad -
                    0.8 * slag +
                    smell * 0.1 -
                    flaks * 0.9,
                tramp ? 0 : slag * -0.3,
                0.28 - (tramp ? lad * 0.35 : slag * 0.12) + truer * 0.4 + flaks * 0.6
            );
            haand.copy(ut);
            this.legg(
                stas?.vaapen ?? vaapen,
                haand,
                0,
                -1.4,
                0.05,
                ro * 0.47 + lad * 0.35 + slag * 0.5 - sliten * 0.04 + ligger
            );
            if (raa) this.glimt(P.set(0, 0, 1.8).applyMatrix4(ut), s * (sjef ? 3.4 : 1.9), raa);
            this.svisj(
                m,
                k.t === 'slag' && u < 0.5 ? P.set(0, 0, 1.7).applyMatrix4(ut) : null,
                haand,
                (sjef ? 0.85 : 0.5) * s,
                sjef ? ISLYS : GLIMT
            );
            // Rune og krone på Haugkallen lyser alltid litt, også om dagen.
            if (sjef) {
                const g =
                    (0.32 + 0.12 * Math.sin(t * 2) + varsel * 0.5) * (1 - jevn(dod, 0.3, 1.4));
                if (g > 0.02) {
                    this.blikk.legg(
                        P.set(0, 0, 1.75).applyMatrix4(ut).x,
                        P.y,
                        P.z,
                        1.5 * s,
                        ISLYS,
                        g
                    );
                    this.blikk.legg(
                        P.set(0, 0.95, 0).applyMatrix4(hodet).x,
                        P.y,
                        P.z,
                        1.35 * s,
                        ISLYS,
                        g
                    );
                }
            }
        }
    }
    /** Glosoa skraper i jorda, senker hodet og stormer. */
    private gloso(k: Kryp, v: Syn, settBase: SettBase, o: Bevegelse) {
        const { t, gaa, lad, slag, smell, sliten, spis, varsel, raa, storm, s, sleng, dod, m } = o,
            lop = storm && k.t === 'slag' ? 1 : 0,
            sats = storm && k.t === 'varsel' ? jevn(raa, 0, 0.25) : 0,
            f = lop ? 1.5 : o.f,
            // Løpet går på klokka, for beina skal gå fort også når farten er jevn.
            steg = lop ? t * 26 : v.fase,
            byks = lop ? Math.abs(Math.sin(steg)) * 0.14 : 0;
        settBase(
            0.5 + byks + Math.abs(gaa) * 0.05 * f - sats * 0.05,
            1.12,
            sats * 0.16 +
                lop * 0.1 +
                (storm ? 0 : lad * -0.18 + slag * 0.25) +
                (lop ? Math.sin(steg) * 0.1 : gaa * 0.05 * f) +
                sliten * 0.06,
            sats * 0.08,
            lop * 0.12,
            0.42
        );
        this.legg(
            'glosokropp',
            base,
            0,
            0,
            0,
            0,
            Math.sin(steg) * 0.05 * f,
            sats * Math.sin(t * 40) * 0.015
        );
        this.legg(
            'glosohode',
            base,
            0,
            0.06 - spis * 0.3 - sats * 0.2 - lop * 0.16 - sliten * 0.1,
            0.72 + smell * 0.06,
            0.12 +
                spis * 0.6 +
                sats * 0.42 +
                lop * 0.3 +
                sliten * 0.22 -
                (storm ? 0 : lad * 0.35 - slag * 0.5) -
                m.p * 0.8 +
                Math.sin(t * 7) * 0.05 * sliten,
            (Math.sin(t * 0.9) * 0.25 * (1 - Math.min(1, f)) + Math.sin(t * 6) * 0.1 * spis) *
                (1 - varsel) +
                m.q * 0.7,
            smell * 0.3 + Math.sin(t * 11) * 0.12 * sats
        );
        hodet.copy(ut);
        this.oyelys(k, hodet, s, Math.max(varsel, lop));
        if (k.t === 'nede' && !k.sover) this.stjerner(hodet, s * 0.8);
        if (raa) this.glimt(P.set(0, 0.1, 0.5).applyMatrix4(hodet), s, raa);
        for (const [x, z, p] of [
            [-0.23, 0.4, 0],
            [0.23, 0.4, 0.8],
            [-0.2, -0.45, 3.1],
            [0.2, -0.45, 3.9],
        ]) {
            // Det ene forbeinet skraper bakover mens hun tar sats.
            const skrap = z > 0 && x > 0 ? sats * (Math.sin(t * 13) * 0.6 + 0.25) : 0;
            this.legg(
                'glosobein',
                base,
                x,
                -0.14,
                z,
                Math.sin(steg + p) * 0.85 * f +
                    skrap -
                    (z > 0 ? sleng * 0.5 : sleng * -0.45) +
                    (dod ? Math.sin(dod * 19 + p) * 0.25 : 0),
                0,
                Math.sign(x) * (0.04 + sleng * 0.2)
            );
        }
    }
    /** Draugen sleper seg fram. Faller han, blir han en haug med bein som begynner å skjelve før han reiser seg. */
    private draug(k: Kryp, v: Syn, settBase: SettBase, o: Bevegelse, u: number) {
        const { t, f, gaa, lad, slag, smell, sliten, spis, varsel, raa, s, sleng, dod, m } = o,
            /** Hvor mye av ham som ligger i haugen. */
            h = m.nede,
            rist = k.sover
                ? (v.uro ?? 0) * 0.7
                : k.t === 'nede'
                  ? jevn(HAUG.rister - k.tid, 0, HAUG.rister * 0.8)
                  : 0,
            skjelv = h * rist * Math.sin(t * 47) * 0.05,
            staar = 1 - h,
            slep = Math.max(0, gaa) * f;
        settBase(
            0.7 + Math.abs(gaa) * 0.04 * f,
            1,
            (0.12 + f * 0.1 - lad * 0.3 + slag * 0.36 + smell * 0.1 + sliten * 0.2 + spis * 0.4) *
                staar,
            lad * -0.06 * staar,
            slag * 0.06,
            0.03,
            1.5
        );
        const vri = (gaa * 0.16 * f + lad * -0.6 + slag * 0.55) * staar;
        // I haugen ligger han på ryggen med ribbeina i været, og hodet har rullet ned mellom beina.
        this.legg(
            'dauingkropp',
            base,
            skjelv,
            h * 0.1,
            h * 0.12,
            h * -1.45,
            vri + h * 0.4,
            Math.sin(t * 1.4) * 0.05 * staar
        );
        this.legg(
            'dauinghode',
            base,
            h * 0.12 - skjelv,
            bland(0.76, 0.14 + rist * 0.1, h) - spis * 0.1,
            bland(0.05 + slag * 0.06, 0.3, h),
            (0.1 - lad * 0.15 + smell * 0.25 + sliten * 0.35 - m.p * 1.4) * staar -
                h * (0.25 + rist * 0.2),
            Math.sin(t * 0.8) * 0.3 * (1 - Math.min(1, f)) * staar * (1 - lad) * (1 - slag) -
                vri * 0.5,
            (0.12 + Math.sin(t * 1.1) * 0.1) * staar + h * 0.32 + m.q + skjelv * 3
        );
        hodet.copy(ut);
        this.oyelys(k, hodet, s, Math.max(varsel, h * 0.45 * (k.sover ? 0.35 + (v.uro ?? 0) : 1)));
        for (const x of [-1, 1])
            this.legg(
                'dauingbein',
                base,
                x * bland(0.12, 0.3, h) + skjelv * x,
                bland(-0.02, 0.0, h),
                bland(0, x * 0.22 - 0.1, h),
                ((x < 0 ? gaa * 0.75 : -slep * 0.5) * f -
                    (x < 0 ? lad * 0.3 : lad * -0.3) +
                    sleng * 0.3 * x) *
                    staar +
                    h * 1.5,
                h * (x * 1.1 + 0.4),
                x * 0.05 * staar
            );
        // Den ene armen strekker han mot deg, den andre har sverdet.
        this.legg(
            'dauingarm',
            base,
            bland(-0.33, -0.42, h),
            bland(0.62, 0.06, h),
            bland(0.02, 0.15, h) + skjelv,
            (-1.05 * Math.min(1, f + 0.25) -
                gaa * 0.15 * f +
                lad * 0.5 +
                slag * 0.8 -
                sleng * 0.8) *
                staar +
                h * 1.5,
            h * -1.2,
            (-0.12 - sleng * 0.5) * staar
        );
        this.legg(
            'dauingarm',
            base,
            bland(0.33, 0.44, h),
            bland(0.62, 0.06, h),
            bland(0.02, -0.1, h),
            ((1 - lad - slag) * (gaa * 0.3 * f - 0.25) - 2.8 * lad - 0.75 * slag - sleng * 0.9) *
                staar +
                h * 1.5,
            slag * -0.35 * staar + h * 0.9,
            (0.14 - lad * 0.1 - slag * 0.25 + sleng * 0.5) * staar
        );
        haand.copy(ut);
        this.legg(
            'dauingsverd',
            haand,
            0,
            -0.56,
            0.08,
            (0.5 - lad * 0.35 + slag * 0.2) * staar + jevn(dod, 0.1, 0.4) + h * 0.08
        );
        if (raa) this.glimt(P.set(0, 0, 0.8).applyMatrix4(ut), s, raa);
        this.svisj(
            m,
            k.t === 'slag' && u < 0.5 ? P.set(0, 0, 0.8).applyMatrix4(ut) : null,
            haand,
            0.24 * s,
            GLIMT
        );
    }
    dispose() {
        this.blikk.dispose();
        for (const l of [this.del, this.klar]) {
            for (const k in l) {
                this.til.remove(l[k]);
                l[k].geometry.dispose();
                l[k].dispose();
            }
            (Object.values(l)[0].material as T.Material).dispose();
        }
    }
}
const TROLL = ['trollkropp', 'trollhode', 'trollarm', 'trollbein', 'trollkolle'],
    KJEMPE = ['kjkropp', 'kjhode', 'kjarm', 'kjbein', 'kjhammer'],
    ISLYS = new T.Color('#3aa8e8'),
    F2 = new T.Color();
/** Hvor høyt livsstripa henger. */
/** Hvor høyt over bakken toppen av hodet er. */
export const hoydenTil = (k: Pick<Kryp, 'dyr' | 'stor' | 'verv'> & { t?: Kryp['t'] }) =>
    bukken(k)
        ? 2.15 * bukken(k)!.skala
        : HOYDE[k.dyr] * (k.stor ?? 1) * (k.dyr === 'draug' && k.t === 'nede' ? 0.55 : 1);
export const HOYDE: Record<Dyr, number> = {
    ulv: 1.75,
    tusse: 1.8,
    edderkopp: 1.65,
    troll: 6.1,
    kjempe: 6.6,
    gloso: 1.6,
    draug: 1.95,
};
