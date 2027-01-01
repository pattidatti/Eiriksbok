// Legger utstyret på plass: rustningen på kroppen, skjoldet på armen eller ryggen, og alt det andre du bærer
// der det ikke går gjennom noe annet. Alt tegnes i det samme kallet som stasen fra samlingen.

import * as T from 'three';
import { bland, klem } from '../regler/tall';
import { erSydd, grad, settet, type Trinn, type Utstyr } from '../regler/ting';
import type { Figur } from './figur';
import { Lyskappe } from './lyskappe';
import { BELTEVIDDE, HANSKEFARGE, KAPPEFARGE } from './plaggdeler';
import type { Stas, Stasdel, Utgave } from './stas';
import { STILER } from './stiler';

const PI = Math.PI,
    /** Alle som har rustning, er Hogd. Formene er sydd om til den kroppen i rusttilpass.ts. */
    M = STILER.hogd.maal,
    HVIT = new T.Color(1, 1, 1),
    A = new T.Matrix4(),
    B = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3();
/** Hvor langt bak det ytterste på ryggen er, i meter: først av klærne, så av sekken. */
const RYGG = [0.185, 0.275, 0.235, 0.235, 0.25, 0.25, 0.275, 0.275, 0.275, 0.275],
    SEKKRYGG = [0, 0.49, 0.45, 0.49, 0.535];
/** Armene og hendene får fargen til brynja når den dekker dem, og beina til buksa. Null er din egen farge. */
const ERMER = [
        null,
        null,
        null,
        '#8790a4',
        '#332b38',
        '#2c4191',
        null,
        '#3f7048',
        '#7f2f28',
        '#2f407f',
    ],
    BEIN = [
        null,
        '#7a4c2f',
        null,
        null,
        '#2b252e',
        '#26346f',
        '#6c432e',
        '#3f7048',
        '#7f2f28',
        '#2f407f',
    ],
    HENDER = [null, null, null, '#6b4630', '#2d2733', '#c9dcf8'];
const farger = (l: (string | null)[]) => l.map((f) => f && new T.Color(f)),
    ERMEFARGE = farger(ERMER),
    BEINFARGE = farger(BEIN),
    HANDFARGE = farger(HENDER),
    I_HANSKE = farger(HANSKEFARGE),
    KAPPA = farger(KAPPEFARGE);
export const ermefarge = (u: Utstyr | null, egen: T.Color) => (u && ERMEFARGE[u.klaer]) || egen;
export const beinfarge = (u: Utstyr | null, egen: T.Color) => (u && BEINFARGE[u.bukser]) || egen;
export const handfarge = (u: Utstyr | null, egen: T.Color) =>
    (u && (I_HANSKE[u.hansker] || HANDFARGE[u.klaer])) || egen;
/** Kappa du har sydd. Har du valgt en farge på kappa i speilet, går den foran. */
export const kappefarge = (f: Figur) => f.f.kappe ?? (KAPPA[f.utstyr?.kappe ?? 0] || null);
/** Har figuren noe på hodet fra smia? Hatten fra samlingen går foran, for utseendet er elevens valg. */
export const hjelmen = (f: Figur): Trinn =>
    f.utstyr && !f.maske && !f.stas.hatt && !f.stas.bar ? f.utstyr.hjelm : 0;
/** Slåss figuren nå, med våpenet i hånda? Da er skjoldet på armen. */
export const iKamp = (f: Figur) => f.holder === 'sverd' || f.holder === 'klubbe';
export const skjoldFramme = (f: Figur) => !!f.vakt || !!f.vern || iKamp(f);

const sted = (
    m: T.Matrix4,
    b: T.Matrix4,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    sx = 1,
    sy = sx,
    sz = sx
) =>
    m
        .compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz))
        .premultiply(b);

export class Utrustning {
    private stas: Stas;
    /** Båndene av lys fra skuldrene på stjernerustningen. */
    private kappe: Lyskappe;
    constructor(til: T.Object3D, stas: Stas) {
        this.stas = stas;
        this.kappe = new Lyskappe(til);
    }
    tom() {
        this.kappe.tom();
    }
    ferdig(t: number) {
        this.kappe.ferdig(t);
    }
    dispose() {
        this.kappe.dispose();
    }
    /** Brynja. `egen` er fargen på kjolen din, som stikker fram under. */
    bryst(f: Figur, bryst: T.Matrix4, u: Utgave, egen: T.Color) {
        const n = f.utstyr!.klaer;
        this.stas.legg(`brynje${n}` as Stasdel, bryst, u, egen);
        // En kappe fra samlingen henger der lyset ville vært.
        if (n === 5 && !f.stas.kappe && !f.f.kappedel && !kappefarge(f) && u < 3)
            this.kappe.legg(bryst, f);
    }
    /** Skulderstykket følger armen et stykke på vei. `s` er 1 for venstre og -1 for høyre. */
    skulder(
        f: Figur,
        bryst: T.Matrix4,
        s: 1 | -1,
        fram: number,
        ut: number,
        u: Utgave,
        blink: T.Color
    ) {
        const n = f.utstyr!.skuldre;
        if (!n) return;
        sted(
            A,
            bryst,
            s * M.skX,
            M.skY + 0.006,
            0,
            klem(fram, -3, 1) * 0.3,
            0,
            klem(ut * s, -0.2, 1.6) * 0.45 * s
        );
        if (s < 0) A.multiply(B.makeRotationY(PI));
        // Så små ting synes ikke i skyggen når figuren er langt unna.
        this.stas.legg(`skulder${n}` as Stasdel, A, u, blink, u < 3);
    }
    /** Skinnene på underarmen og leggen. Langt unna synes de ikke. */
    skinne(f: Figur, slag: 'arm' | 'legg', m: T.Matrix4, s: 1 | -1, u: Utgave, blink: T.Color) {
        const n = slag === 'arm' ? f.utstyr!.klaer : f.utstyr!.bukser;
        if (n < 2 || (u > 2 && (grad(n) < 4 || slag === 'arm'))) return;
        u = u > 2 ? 3 : u > 1.5 ? 2 : u && 1.5;
        if (slag === 'arm' && s < 0) m = A.copy(m).multiply(B.makeRotationY(PI));
        this.stas.legg(`${slag}skinne${n}` as Stasdel, m, u, blink, !u);
    }
    /** Mansjetten på hansken, ved håndleddet. `arm` er underarmen. */
    hanske(f: Figur, arm: T.Matrix4, u: Utgave) {
        const n = f.utstyr!.hansker;
        if (n && !u) this.stas.legg(`hanske${n}` as Stasdel, arm, u, HVIT, false);
    }
    /** Støvelen, fra kneet og ned. De to dyreste buksene dekker hele foten selv. */
    stovel(f: Figur, legg: T.Matrix4, u: Utgave) {
        const { stovler: n, bukser } = f.utstyr!;
        // Skoene under har alt en skygge.
        if (n && (bukser < 4 || erSydd(bukser)) && u < 2)
            this.stas.legg(`stovel${n}` as Stasdel, legg, u && 2, HVIT, false);
    }
    belte(f: Figur, bryst: T.Matrix4, u: Utgave) {
        const { belte: n, klaer } = f.utstyr!;
        if (!n || u > 1) return;
        const v = BELTEVIDDE[klaer];
        this.stas.legg(
            `belte${n}` as Stasdel,
            sted(A, bryst, 0, 0, 0, 0, 0, 0, v, 1, v),
            u && 2,
            HVIT,
            false
        );
    }
    hjelm(f: Figur, hode: T.Matrix4, u: Utgave, egen: T.Color) {
        const n = hjelmen(f);
        // Hodet har alt en skygge. Langt unna er det nok.
        if (n) this.stas.legg(`hjelm${n}` as Stasdel, hode, u, egen, u < 3);
    }
    /** Sekken. Er den full, buler den litt. */
    sekk(f: Figur, bryst: T.Matrix4, n: number, u: Utgave, blink: T.Color) {
        const b = klem(f.bunt, 0, 1);
        sted(
            A,
            bryst,
            0,
            0,
            0,
            0,
            0,
            Math.sin(f.fase) * 0.03 * f.fart,
            1 + 0.05 * b,
            1 + 0.03 * b,
            1 + 0.1 * b
        );
        this.stas.legg(`sekk${n}` as Stasdel, A, u, blink, u < 3);
    }
    /** Hvor langt bak sverdet og skjoldet må ligge for å gå klar av klær, sekk og kappe. */
    rygg(f: Figur, sekk: number, stasesekk: boolean, kappe: boolean) {
        const klaer = RYGG[f.utstyr?.klaer ?? 0];
        return Math.max(klaer, SEKKRYGG[sekk], stasesekk ? 0.5 : 0, kappe ? 0.3 : 0);
    }
    /** Våpenet på ryggen, på skrå, med grepet over høyre skulder. */
    vaapen(f: Figur, bryst: T.Matrix4, bak: number, u: Utgave, blink: T.Color) {
        const n = f.utstyr!.vaapen;
        // Den tunge enden av klubba skal opp, og klinga på sverdet skal ned.
        if (n === 1) A.makeTranslation(0.16, 0.1, -bak - 0.07);
        else A.makeTranslation(-0.27, 0.78, -bak - 0.03);
        A.premultiply(bryst)
            .multiply(B.makeRotationZ(n === 1 ? 0.5 : 0.52))
            .multiply(B.makeRotationX(n === 1 ? -PI / 2 : PI / 2))
            // Flatsida mot ryggen.
            .multiply(B.makeRotationZ(PI / 2));
        this.stas.legg(`vaapen${n}` as Stasdel, A, u, blink, u < 3);
    }
    /** Tohåndsvåpenet på ryggen, på skrå motsatt vei av sverdet. */
    tohand(f: Figur, bryst: T.Matrix4, bak: number, u: Utgave, blink: T.Color) {
        A.makeTranslation(0.3, 0.8, -bak - 0.06)
            .premultiply(bryst)
            .multiply(B.makeRotationZ(-0.5))
            .multiply(B.makeRotationX(PI / 2))
            .multiply(B.makeRotationZ(PI / 2));
        this.stas.legg(`tohand${f.utstyr!.tohand}` as Stasdel, A, u, blink, u < 3);
    }
    /** Koggeret, og buen når du ikke har den i hånda. */
    koggeret(f: Figur, bryst: T.Matrix4, bak: number, u: Utgave, blink: T.Color) {
        sted(A, bryst, 0.13, 0.2, -bak - 0.11, -0.12, 0, -0.55);
        this.stas.legg('kogger', A, u, blink, u < 3);
        if (f.holder === 'bue') return;
        A.makeTranslation(0.02, 0.24, -bak - 0.07)
            .premultiply(bryst)
            .multiply(B.makeRotationZ(-0.62))
            .multiply(B.makeRotationX(PI / 2))
            .multiply(B.makeRotationZ(PI / 2));
        this.stas.legg(`bue${f.utstyr!.bue}` as Stasdel, A, u, blink, u < 3);
    }
    /** Skjoldet: på ryggen når du går, og på armen når du slåss. `arm` er underarmen. */
    skjold(f: Figur, bryst: T.Matrix4, arm: T.Matrix4, bak: number, u: Utgave, egen: T.Color) {
        const n = f.utstyr!.skjold,
            k = f.m.skjold;
        if (k > 0.5) {
            // Skjoldet ser alltid framover, uansett hvor armen er i svingen.
            P.set(0.02, -0.13, 0.02).applyMatrix4(arm);
            A.copy(bryst).setPosition(P);
            sted(A, B.copy(A), 0.05, 0.02, 0.09, 0, 0.42, 0, bland(0.7, 1, (k - 0.5) * 2));
        } else
            sted(A, bryst, 0.05, 0.25, -bak, 0.05, PI, n === 3 ? 0.16 : 0, bland(0.94, 0.7, k * 2));
        this.stas.legg(`skjold${n}` as Stasdel, A, u, egen, u < 3);
    }
    /** Øksa og hakka henger i beltet når du ikke bruker dem. */
    redskap(f: Figur, bryst: T.Matrix4, u: Utgave, blink: T.Color) {
        const { oks, hakke } = f.utstyr!;
        u = Math.min(2, u + 1) as Utgave;
        if (oks && f.holder !== 'oks') {
            sted(A, bryst, -0.25, 0.1, -0.03, -PI / 2 - 0.22, 0, 0, 0.62);
            this.stas.legg(`oks${oks}` as Stasdel, A, u, blink, false);
        }
        if (hakke && f.holder !== 'hakke') {
            sted(A, bryst, 0.25, 0.1, -0.05, -PI / 2 - 0.22, 0, 0, 0.6);
            this.stas.legg(`hakke${hakke}` as Stasdel, A, u, blink, false);
        }
    }
    /** Et helt sett i det samme metallet: gnister ved føttene av glo, og et svakt skinn av stjerne. */
    sett(f: Figur, rot: T.Matrix4, u: Utgave, t: number) {
        const n = u < 2 && f.ned < 0.5 && f.rull <= 0 ? grad(settet(f.utstyr!)) : 0;
        if (n < 4) return;
        const sin = Math.sin,
            fro = f.id * 1.7,
            antall = n === 4 ? 5 : 4;
        if (n === 5) this.stas.skinn(1.25, '#8fc4ff', 0.2 + 0.03 * sin(t * 1.6 + fro), 0.85, rot);
        for (let i = 0; i < antall; i++) {
            // De stiger fra bakken, og blir hengende litt etter når du løper.
            const q = (t * (n === 4 ? 0.62 : 0.34) + i / antall + fro) % 1,
                a = i * 2.4 + fro + Math.floor(t * 0.62 + i / antall + fro) * 1.9,
                r = 0.26 + 0.12 * sin(i * 5 + fro),
                etter = q * f.fart * 1.1,
                y = n === 4 ? 0.04 + q * 0.62 : 0.15 + q * 1.5,
                s = (n === 4 ? 1 - q : sin(q * PI)) * (0.8 + 0.3 * sin(i * 3));
            sted(
                A,
                HER.makeTranslation(f.x, f.y, f.z),
                sin(a) * r + sin(t * 2 + i) * 0.05 - sin(f.r) * etter,
                y,
                Math.cos(a) * r - Math.cos(f.r) * etter,
                t * 2 + i,
                t + i,
                0,
                Math.max(0.01, s)
            );
            this.stas.legg(n === 4 ? 'gnist' : 'glimt', A, u, HVIT);
        }
    }
    /** Det du ser av utstyret på lang avstand: formen på rustningen, hjelmen, skjoldet og sekken. */
    fjernt(f: Figur, rot: T.Matrix4, egen: T.Color) {
        const u = f.utstyr;
        if (!u) return;
        const kappe = !!(f.stas.kappe || f.f.kappedel || kappefarge(f)),
            sekk = !kappe && !f.stas.sekk ? u.sekk : 0;
        sted(FJERN, rot, 0, 0.52, 0, f.fart * 0.1, 0, 0);
        if (u.klaer) this.stas.legg(`brynje${u.klaer}` as Stasdel, FJERN, 3, egen);
        if (u.skuldre) for (const s of [1, -1] as const) this.skulder(f, FJERN, s, 0, 0.2, 3, HVIT);
        this.hjelm(f, sted(A, rot, 0, 1.195, 0.01, 0, 0, 0), 3, egen);
        if (sekk) this.stas.legg(`sekk${sekk}` as Stasdel, FJERN, 3, HVIT);
        if (u.skjold)
            this.skjold(f, FJERN, FJERN, this.rygg(f, sekk, !!f.stas.sekk, kappe) + 0.05, 3, egen);
    }
}
const HER = new T.Matrix4(),
    FJERN = new T.Matrix4();
