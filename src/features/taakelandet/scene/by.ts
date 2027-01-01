// Byen i midten, og landsbyene ute ved stedene.

import type { Mester } from '../regler/prover';
import * as T from 'three';
import { bysted, type Bystedid } from '../regler/byfolk';
import { AAPNINGER } from '../regler/huler';
import { BYRADIUS, DALGROTTA, STED, VEI, alleBruer, bakke, linjene } from '../regler/kart';
import type { Flate, Former, Vegg } from '../regler/flater';
import { lagTilfeldig } from '../regler/tall';
import { felles, kvalitet, stoff } from './bygg';
import * as ben from './benker';
import * as del from './bydeler';
import { erHage, lagGater } from './gater';
import { HUSENE, INFO, K } from './hus';
import { DISKER, DISKZ, HALLER, HALLHOYDE, TORGHUS, type Hallnavn } from './torgdeler';
import { Ildsted } from './ild';
import { blomsterbusk, bykrone, fjernKroner, settEfoy, settKroner } from './kroner';
import { Klynge, type Plass } from './klynge';
import type { Rolle } from './roller';
import * as mod from './modeller';
import { STALL, stallhus } from './stall';
import { Myk } from './myk';
import { lagSkilt, type Skiltplass, type Veiviser } from './skilt';
import { syn, synes } from './syn';
import { Toystoff, blafrestoff } from './toystoff';
import { VAKTPLASS, halmmann, vaapenstativ } from './vaktplass';

export type Benk = 'arbeidsbenk' | 'ovn' | 'smie' | 'gryte';
export type Sone =
    | {
          slag: 'benk';
          benk: Benk;
          x: number;
          z: number;
          r: number;
          mot?: { x: number; z: number; naer: number };
          mester?: Mester;
      }
    | {
          slag:
              | 'marked'
              | 'tomt'
              | 'bank'
              | 'kartrom'
              | 'vertshus'
              | 'grotte'
              | 'smaahule'
              | 'skyss'
              | 'speil'
              | 'veiviser'
              | 'stall'
              | 'teig'
              | 'kiste'
              | 'vakt';
          x: number;
          z: number;
          r: number;
      };
export type { Vegg };

/**
 * Stedene rundt torget: vinkelen fra midten, og meter ut. Husene står i en ring med forsiden inn, og veiene fra
 * portene går mellom dem. `torget.test.ts` passer på at det er god plass foran og mellom alt du bruker.
 */
export const TORGET = {
    /** Så langt ut er torget åpent, og det er stein på bakken. */
    radius: 33,
    marked: { a: 0.4, d: 36.5 },
    ovn: { a: 0.82, d: 36.5 },
    smie: { a: 1.21, d: 36.5 },
    benk: { a: 1.6, d: 36.5 },
    vertshus: { a: 2.26, d: 36.5 },
    gryte: { a: 2.66, d: 33 },
    skyss: { a: 3.09, d: 33 },
    bank: { a: -2.66, d: 36.5 },
    klaer: { a: -2.2, d: 36 },
    stall: { a: -1.74, d: 36.5 },
    kartrom: { a: -1.27, d: 36 },
    utroper: { a: -0.77, d: 25 },
    fontene: { a: -0.42, d: 25.5 },
    taarn: { a: -0.58, d: 35 },
    tomt: { a: -0.17, d: 36 },
    veiviser: { a: -2.7, d: 13 },
} as const;
const paa = (a: number, d: number): [number, number] => [Math.sin(a) * d, Math.cos(a) * d];
const avstand = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
type P3 = [number, number, number];

/** Alle modellene i byen. Hver av dem lages fin først når eleven kommer nær. */
const MODELLER: Record<string, () => T.BufferGeometry> = {
    ...HUSENE,
    ...TORGHUS,
    mur0: del.mur(0),
    mur1: del.mur(1),
    mur2: del.mur(2),
    murtaarn: del.murtaarn,
    port: del.port,
    trapp: del.murtrapp,
    klokketaarn: del.klokketaarn,
    stall: stallhus,
    fontene: del.fontene,
    bytre: del.bytre,
    lykt: del.lykt,
    tonne: del.tonne,
    kasse: del.kasse,
    sekker: del.saltsekker,
    hoy: del.hoy,
    ved: del.vedstabel,
    vogn: del.vogn,
    krakk: del.krakk,
    kar: del.blomsterkar,
    hagetre: del.hagetre(),
    planke: del.planke,
    tust: del.tust(0),
    tust2: del.tust(1),
    ovn: ben.ovn,
    smie: ben.smie,
    gryte: ben.gryte,
    benk: ben.benk,
    halmmann,
    vaapenstativ,
};
/** Lengde, bredde og høyde på det du støter borti og kan hoppe opp på. */
const KLOSSER: Record<string, [number, number, number]> = {
    tonne: [0.76, 0.76, 1],
    kasse: [0.95, 0.95, 0.95],
    sekker: [1.6, 1, 0.75],
    hoy: [1.5, 1.05, 0.85],
    ved: [2.5, 0.9, 1.42],
    vogn: [1.9, 2.8, 1.3],
    krakk: [1.9, 0.5, 0.5],
    kar: [1.15, 1.15, 0.6],
    langbord: [1.9, 0.85, 0.87],
};
const FARGER = ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63', '#8a63b8'];

export class By {
    readonly soner: Sone[] = [];
    /** Det kameraet ikke skal se gjennom: hus, murer og tårn. */
    readonly vegger: Vegg[] = [];
    /** Alt du kan stå på eller støte borti, med høyder. */
    readonly former: Required<Former> = { flater: [], vegger: [] };
    readonly lykter: T.Vector3[] = [];
    readonly baal: T.Vector3[] = [];
    readonly portene: number[] = [];
    /** Steder som er litt vanskelige å komme til. Fine til å gjemme noe. */
    readonly gjemmer: { x: number; y: number; z: number; r: number }[] = [];
    /** Der folk jobber: hvem som står hvor, og hva de gjør. */
    readonly arbeid: {
        slag: string;
        x: number;
        z: number;
        r: number;
        /** Hvor høyt gulvet er, over bakken i byen. */
        y?: number;
        rolle?: Rolle;
        /** Den som står her, når rollen ikke sier det. Se `hvemStaar` i regler/byfolk.ts. */
        hvem?: string;
    }[] = [];
    /** Skiltene på husene og bodene, ett for hvert sted i `BYSTEDER`. */
    readonly skilt: Skiltplass[] = [];
    /** Der stallen står, og hvilken vei båsene vender. */
    readonly stallen: { x: number; z: number; r: number };
    readonly veiviser: Veiviser;
    /** Der hønene går, og der kattene sitter. */
    readonly honsegard: [number, number][] = [];
    readonly katteplasser: P3[] = [];
    readonly mat = stoff();
    private ting: T.Object3D[] = [];
    private til: T.Object3D;
    private klynge: Klynge;
    /** Det som står på ett fast sted i landet, og kula rundt det. */
    private faste: [T.Mesh, T.Sphere][] = [];
    private kroner: (T.InstancedMesh | null)[] = [];
    private toy = new Toystoff();
    private toystoff = blafrestoff();
    private vimpler: T.Mesh;
    private skiltene: T.Mesh;
    readonly piper: P3[] = [];
    private dott: Myk;
    private klokke: T.Mesh;
    /** Der klokka henger, og der du står for å henge den opp. */
    klokkerom = { x: 0, y: 0, z: 0 };
    /** Det øverste løpet i trappa, helt og knust. */
    private trapper: { mesh: T.Mesh; former: Former }[] = [];
    /** Tussene har tatt klokka og knust trappa. */
    klokkaBorte = false;
    /** Sekunder igjen av klokkeslagene. */
    ringer = 0;
    fontene: P3 = [0, 0, 0];
    /** Husene med åpen front. Kartet tegner dem, men kameraet kan stå foran dem. */
    readonly haller: Vegg[] = [];

    constructor(til: T.Object3D) {
        this.til = til;
        const r = lagTilfeldig(99),
            plasser: Plass[] = [],
            H = bakke(0, 0),
            { flater, vegger } = this.former;
        const sett = (m: string, x: number, z: number, ry = 0, c?: string, s = 1, y = 0) => {
            plasser.push({ m, x, y: bakke(x, z) + y, z, r: ry, c, s });
        };
        /** Flytter et punkt fra modellens egne mål og ut i verden. */
        const ut = (x: number, z: number, ry: number, dx: number, dz: number): [number, number] => [
            x + Math.cos(ry) * dx + Math.sin(ry) * dz,
            z - Math.sin(ry) * dx + Math.cos(ry) * dz,
        ];
        const vegg = (
            x: number,
            z: number,
            l: number,
            b: number,
            ry: number,
            h = 3,
            stor = false,
            y0?: number
        ) => {
            const y = bakke(x, z),
                v: Vegg = { x, z, hl: l / 2, hb: b / 2, r: ry, y1: y + h };
            if (y0 !== undefined) v.y0 = y + y0;
            vegger.push(v);
            if (stor) this.vegger.push(v);
        };
        const flate = (
            x: number,
            z: number,
            l: number,
            b: number,
            ry: number,
            h: number,
            stig?: number
        ) => flater.push({ x, z, hl: l / 2, hb: b / 2, r: ry, y: bakke(x, z) + h, stig });
        /** Et skilt ved noe som står i (x, z) og er dreid `ry`. `dx` og `dz` er i tingens egne mål. */
        const skilt = (
            id: Bystedid,
            slag: Skiltplass['slag'],
            [x, z]: [number, number],
            ry: number,
            dx: number,
            dz: number,
            h: number,
            side: 1 | -1 = 1
        ) => {
            const [px, pz] = ut(x, z, ry, dx, dz);
            // Skiva vender mot torget, også når huset er dreid litt.
            this.skilt.push({ id, slag, x: px, z: pz, y: H, r: Math.atan2(-px, -pz), h, side });
            if (slag === 'stolpe') vegg(px, pz, 0.3, 0.3, ry, 4.6);
        };
        /** Ting som står ute: du støter borti dem, og kan hoppe opp på dem. */
        const kloss = (m: string, x: number, z: number, ry = 0, h = 0, s = 1) => {
            const [l, b, k] = KLOSSER[m];
            sett(m, x, z, ry, undefined, s, h);
            vegg(x, z, l * s, b * s, ry, h + k * s, false, h ? h - 0.05 : undefined);
            flate(x, z, l * s, b * s, ry, h + k * s);
        };
        const bygning = (navn: string, x: number, z: number, ry: number, c?: string) => {
            sett(navn, x, z, ry, c);
            const i = INFO_FOR(navn);
            vegg(x, z, i.l, i.b, ry, i.topp - 0.15, true);
            for (const f of i.flater) {
                const [fx, fz] = ut(x, z, ry, f.x, f.z);
                flater.push({ ...f, x: fx, z: fz, r: f.r + ry, y: f.y + H });
            }
            for (const [lx, ly, lz] of i.lykter) {
                const [a, b] = ut(x, z, ry, lx, lz);
                this.lykter.push(new T.Vector3(a, H + ly, b));
            }
            if (i.pipe) {
                const [a, b] = ut(x, z, ry, i.pipe[0], i.pipe[2]);
                this.piper.push([a, H + i.pipe[1], b]);
            }
            return i;
        };

        // Portene ligger der veiene går ut.
        const { veier } = linjene();
        VEI.forEach(([a], i) => {
            if (a !== 0) return;
            const v = veier[i],
                k = v.x.findIndex((x, n) => Math.hypot(x, v.z[n]) > BYRADIUS);
            this.portene.push(Math.atan2(v.x[k], v.z[k]));
        });
        // Den søndre porten, der stien fra Utkikken kommer inn.
        const sti = veier[veier.length - 1],
            k0 = sti.x.findIndex((x, n) => Math.hypot(x, sti.z[n]) > BYRADIUS);
        this.portene.push(Math.atan2(sti.x[k0], sti.z[k0]));
        const vedPort = (a: number, d: number) => this.portene.some((p) => avstand(a, p) < d);

        /* ---------- muren ---------- */
        const { ut: MU, inn: MI } = del.MUR,
            MH = del.MURHOYDE,
            midt = (MU + MI) / 2,
            tykk = MU - MI,
            trapper: number[] = [];
        syn.mur = { r: BYRADIUS, topp: H + MH + 0.4, porter: this.portene };
        for (const p of this.portene) {
            const [x, z] = paa(p, BYRADIUS),
                { halv, taarn, bak, l } = del.PORT;
            sett('port', x, z, p);
            const [fx, fz] = ut(x, z, p, 0, midt);
            flate(fx, fz, l + 0.4, tykk, p, MH);
            for (const s of [-1, 1]) {
                const b = l / 2 - halv,
                    [a, c] = ut(x, z, p, s * (halv + b / 2), midt),
                    [e, f] = ut(x, z, p, s * taarn, bak);
                vegg(a, c, b, tykk, p, MH - 0.25, true);
                vegg(e, f, 3.4, 3.4, p, 10, true);
                const [g, h] = ut(x, z, p, s * 2.92, 2.4);
                vegg(g, h, 0.3, 2.5, p, 3.4);
                const [i, j] = ut(x, z, p, s * 3.55, bak + 2.1),
                    [i2, j2] = ut(x, z, p, s * 3.6, MI - 0.4);
                this.lykter.push(new T.Vector3(i, H + 3.1, j), new T.Vector3(i2, H + 3, j2));
                const [bx, bz] = ut(x, z, p, s * taarn, bak + 1.78);
                this.toy.banner(bx, H + 8.1, bz, p, 1.25, 4.2, FARGER[s > 0 ? 0 : 2], '#ffe08a');
                const [q, w] = ut(x, z, p, s * taarn, bak);
                this.toy.flagg(q, H + 16.4, w, 1.7, 0.85, FARGER[s > 0 ? 0 : 2]);
            }
            // Du kan ikke gå rett gjennom buen, men under den.
            const [bx, bz] = ut(x, z, p, 0, midt);
            vegg(bx, bz, halv * 2, tykk, p, MH - 0.25, false, 4.05);
            trapper.push(p + 0.3);
        }
        // Murstykkene fordeles mellom portene, så det aldri blir en åpning ved porttårnene.
        const rundt = [...this.portene]
                .map((a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2))
                .sort((a, b) => a - b),
            stykker = rundt.flatMap((a, i) => {
                const fra = a + del.PORT.l / 2 / BYRADIUS,
                    til = (rundt[i + 1] ?? rundt[0] + Math.PI * 2) - del.PORT.l / 2 / BYRADIUS,
                    n = Math.ceil(((til - fra) * BYRADIUS) / 4.1);
                return Array.from({ length: n }, (_, k) => fra + ((k + 0.5) / n) * (til - fra));
            });
        for (let i = 0; i < stykker.length; i++) {
            const a = stykker[i],
                [x, z] = paa(a, BYRADIUS),
                [mx, mz] = paa(a, BYRADIUS + midt);
            sett(['mur0', 'mur2', 'mur0', 'mur1', 'mur0'][i % 5], x, z, a);
            vegg(mx, mz, 4.24, tykk, a, MH - 0.25, true);
            // Brystningen er til å hoppe over.
            const [yx, yz] = paa(a, BYRADIUS + MU - 0.2);
            vegg(yx, yz, 4.24, 0.5, a, MH + 0.8, false, MH);
            flate(mx, mz, 4.3, tykk, a, MH);
            if (i % 5 === 1) {
                const [q, w] = paa(a, BYRADIUS + MI - 1.2);
                this.lykter.push(new T.Vector3(q, H + 2.7, w));
            }
        }
        // Runde tårn på utsiden, midt mellom portene og med jevne mellomrom.
        for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2 + 0.12;
            if (vedPort(a, 0.24)) continue;
            const [x, z] = paa(a, BYRADIUS + 4);
            sett('murtaarn', x, z, a);
            vegger.push({ x, z, hl: 3.1, hb: 3.1, r: 0, rund: true, y1: H + 9.4 });
            this.vegger.push({ x, z, hl: 2.8, hb: 2.8, r: a, y1: H + 9.4 });
            this.toy.flagg(x, H + 18.5, z, 2, 1, FARGER[i % 5]);
            flater.push({ x, z, hl: 2.7, hb: 2.7, r: 0, y: H + 9.42, rund: true });
            this.gjemmer.push({ x, y: H + 9.42, z, r: a + Math.PI });
        }
        // Trappene opp.
        for (const a of trapper) {
            const d = BYRADIUS + MI - del.TRAPP.b / 2 - 0.02,
                [x, z] = paa(a, d),
                ry = a + Math.PI,
                { l, b } = del.TRAPP;
            sett('trapp', x, z, ry);
            const [fx, fz] = ut(x, z, ry, 0, 0);
            flater.push({
                x: fx,
                z: fz,
                hl: b / 2,
                hb: l / 2,
                r: ry + Math.PI / 2,
                y: H,
                stig: MH,
            });
            const [tx, tz] = ut(x, z, ry, l / 2 + 0.95, 0);
            flate(tx, tz, 1.95, b, ry, MH);
            vegg(tx, tz, 1.9, b, ry, MH - 0.3);
            for (let k = 1; k < 4; k++) {
                const [vx, vz] = ut(x, z, ry, -l / 2 + ((k + 0.5) / 4) * l, 0);
                vegg(vx, vz, l / 4, b, ry, (k / 4) * MH - 0.2);
            }
        }

        /* ---------- torget ---------- */
        sett('bytre', 0, 0);
        vegger.push({ x: 0, z: 0, hl: 1.15, hb: 1.15, r: 0, rund: true, y1: H + 6.2 });
        flater.push({ x: 0, z: 0, hl: 2.95, hb: 2.95, r: 0, y: H + 0.5, rund: true });
        const { a: fa, d: fd } = TORGET.fontene,
            [fox, foz] = paa(fa, fd);
        sett('fontene', fox, foz);
        this.fontene = [fox, H, foz];
        vegger.push({ x: fox, z: foz, hl: 2.45, hb: 2.45, r: 0, rund: true, y1: H + 0.86 });
        flater.push({ x: fox, z: foz, hl: 2.45, hb: 2.45, r: 0, y: H + 0.72, rund: true });
        {
            // Rolf står her, der alle går forbi.
            const { a, d } = TORGET.utroper,
                [x, z] = paa(a, d);
            this.arbeid.push({ slag: 'staa', x, z, r: a + Math.PI, rolle: 'utroper' });
        }

        /* ---------- de store husene rundt torget ---------- */
        const stort = (
            navn: string,
            { a, d }: { a: number; d: number },
            slag: 'bank' | 'tomt' | 'kartrom' | 'vertshus' | 'speil',
            foran: number,
            hvem: { rolle: Rolle } | { hvem: string }
        ) => {
            const [x, z] = paa(a, d);
            bygning(navn, x, z, a + Math.PI);
            const [sx, sz] = paa(a, d - foran);
            this.soner.push({ slag, x: sx, z: sz, r: 2.6 });
            // Den som jobber her, står ved døra.
            const v = slag === 'bank' ? -1 : 1,
                [px, pz] = ut(sx, sz, a + Math.PI, v * -1.75, -0.55);
            this.arbeid.push({ slag: 'staa', x: px, z: pz, r: a + Math.PI, ...hvem });
            // Stolpen står ved hjørnet på den andre siden av døra, så den ikke er i veien.
            skilt(slag, 'stolpe', [x, z], a + Math.PI, v * 3.6, foran - 0.6, 3.5, v < 0 ? 1 : -1);
        };
        stort('vertshus', TORGET.vertshus, 'vertshus', 5.2, { rolle: 'vert' });
        stort('bank', TORGET.bank, 'bank', 5.6, { rolle: 'bank' });
        stort('kartrom', TORGET.kartrom, 'kartrom', 4.8, { rolle: 'kart' });
        stort('tomtekontor', TORGET.tomt, 'tomt', 4.6, { rolle: 'tomt' });
        // Hos Signe prøver eleven klær.
        stort('klesbutikk', TORGET.klaer, 'speil', 6.4, { hvem: 'klesbod' });

        /* ---------- hallene: du går rett inn under taket ---------- */
        const hall = (navn: Hallnavn, { a, d }: { a: number; d: number }) => {
            const [x, z] = paa(a, d),
                ry = a + Math.PI,
                { l, b, stolper } = HALLER[navn],
                i = INFO_FOR(navn),
                inn = (dx: number, dz: number) => ut(x, z, ry, dx, dz);
            sett(navn, x, z, ry);
            this.haller.push({ x, z, hl: l / 2, hb: b / 2, r: ry });
            for (const f of i.flater) {
                const [fx, fz] = inn(f.x, f.z);
                flater.push({ ...f, x: fx, z: fz, r: f.r + ry, y: f.y + H });
            }
            flate(x, z, l, b, ry, 0.17);
            for (const [lx, ly, lz] of i.lykter) {
                const [p, q] = inn(lx, lz);
                this.lykter.push(new T.Vector3(p, H + ly, q));
            }
            if (i.pipe) {
                const [p, q] = inn(i.pipe[0], i.pipe[2]);
                this.piper.push([p, H + i.pipe[1], q]);
            }
            for (const dx of stolper) vegg(...inn(dx, b / 2 - 0.25), 0.5, 0.5, ry, HALLHOYDE);
            vegg(...inn(0, -b / 2 + 0.15), l, 0.4, ry, HALLHOYDE, true);
            for (const s of [-1, 1])
                vegg(...inn(s * (l / 2 - 0.12), -b * 0.19), 0.4, b * 0.62, ry, HALLHOYDE, true);
            return { ry, inn, pos: [x, z] as [number, number], kant: b / 2 + 1.05 };
        };
        const skiltpaa = (id: Bystedid, h: ReturnType<typeof hall>) =>
            skilt(id, 'tak', h.pos, h.ry, 0, h.kant, HALLHOYDE + 0.85);
        {
            const h = hall('markedshus', TORGET.marked);
            skiltpaa('marked', h);
            for (const { x, hvem } of DISKER) {
                const [dx, dz] = h.inn(x, DISKZ + 0.45),
                    [sx, sz] = h.inn(x, DISKZ - 0.75);
                vegg(dx, dz, 3.5, 1, h.ry, 1.1);
                flate(dx, dz, 3.5, 1, h.ry, 1.1);
                this.arbeid.push({
                    slag: 'selge',
                    x: sx,
                    z: sz,
                    r: h.ry,
                    y: 0.17,
                    ...(hvem ? { hvem } : { rolle: 'marked' as Rolle }),
                });
            }
            const [mx, mz] = h.inn(0, 2.6);
            this.soner.push({ slag: 'marked', x: mx, z: mz, r: 5 });
        }
        // Tre verksteder ved siden av hverandre, og hvert av dem har sitt eget hus.
        for (const [navn, sted, benk, dx, dz, l, b, h] of [
            ['pottemakeri', 'ovn', 'ovn', 2.2, -1.1, 2.2, 2, 2],
            ['smed', 'smie', 'smie', 0, -1.7, 1.8, 1.4, 2],
            ['snekkeri', 'benk', 'arbeidsbenk', 0, -1.3, 2.2, 1, 1.1],
        ] as [Hallnavn, 'ovn' | 'smie' | 'benk', Benk, ...number[]][]) {
            const q = hall(navn, TORGET[sted]),
                [x, z] = q.inn(dx, dz),
                [sx, sz] = q.inn(dx, dz + b / 2 + 1.35);
            skiltpaa(benk as Bystedid, q);
            sett(sted, x, z, q.ry, undefined, 1, 0.12);
            vegg(x, z, l, b, q.ry, h);
            this.soner.push({
                slag: 'benk',
                benk,
                x: sx,
                z: sz,
                r: 2.1,
                mot: { x, z, naer: b / 2 + 0.45 },
            });
            const staa = (slag: string, ex: number, ez: number, hvem: object, r = q.ry) => {
                const [px, pz] = q.inn(ex, ez);
                this.arbeid.push({ slag, x: px, z: pz, r, y: 0.17, ...hvem });
            };
            if (sted === 'ovn') {
                const [lx, lz] = q.inn(dx, dz + 1.04);
                this.baal.push(new Ildsted(lx, H + 1.1, lz, 0.4, 0.44));
                staa('staa', -0.4, -0.3, { rolle: 'krukkemaker' });
                staa('selge', -3, -1.9, { hvem: 'krukker' });
                vegg(...q.inn(-2.6, -0.6), 0.9, 0.9, q.ry, 0.9);
            } else if (sted === 'smie') {
                this.baal.push(new Ildsted(x, H + 1.4, z, 0.6, 0.12));
                staa('smed', 1.75, 0.1, { rolle: 'smed' }, q.ry + Math.PI);
                vegg(...q.inn(-2.9, 0.3), 0.9, 0.9, q.ry, 0.8);
            } else {
                staa('staa', 1.9, -0.1, { rolle: 'snekker' });
                vegg(...q.inn(3, -2.4), 1.7, 0.4, q.ry, 1.1);
            }
        }

        /* ---------- uteplassen til vertshuset: gryta, og bordene rundt ---------- */
        {
            const { a, d } = TORGET.gryte,
                [gx, gz] = paa(a, d);
            sett('gryte', gx, gz, a);
            vegg(gx, gz, 1.6, 1.4, a, 1.2);
            const [sx, sz] = paa(a, d - 2.5);
            this.soner.push({
                slag: 'benk',
                benk: 'gryte',
                x: sx,
                z: sz,
                r: 2.3,
                mot: { x: gx, z: gz, naer: 1.35 },
            });
            this.baal.push(new Ildsted(gx, H + 0.5, gz, 0.72, 0.38));
            skilt('gryte', 'stolpe', [gx, gz], a + Math.PI, -2.8, -1.2, 3.3);
            const [kx, kz] = paa(a, d + 1.7);
            this.arbeid.push({ slag: 'kokk', x: kx, z: kz, r: a + Math.PI, rolle: 'kokk' });
            for (const [i, dx, dz] of [
                [0, 5.2, -0.6],
                [1, 5, -4.4],
                [2, -4.6, -5],
            ]) {
                const [x, z] = ut(gx, gz, a + Math.PI, dx, dz);
                kloss('langbord', x, z, a + Math.PI);
                if (i > 1) continue;
                const [px, pz] = ut(x, z, a + Math.PI, -0.4, 0.85);
                this.arbeid.push({ slag: 'sitte', x: px, z: pz, r: a, hvem: `gjest${i + 1}` });
            }
        }
        // Du kan gå bort til den som jobber der, og ikke bare til benken. Ellers snakker du med feil person.
        const HOS: Partial<Record<Rolle, Benk>> = {
            smed: 'smie',
            krukkemaker: 'ovn',
            snekker: 'arbeidsbenk',
            kokk: 'gryte',
        };
        for (const { rolle, x, z } of this.arbeid) {
            const benk = rolle && HOS[rolle];
            if (benk)
                this.soner.push({ slag: 'benk', benk, x, z, r: 1.7, mester: rolle as Mester });
            else if (rolle === 'tomt') this.soner.push({ slag: 'tomt', x, z, r: 1.7 });
        }

        /* ---------- øvingsplassen til vaktene ---------- */
        for (const [x, z, a] of VAKTPLASS.dukker) {
            sett('halmmann', x, z, a);
            vegg(x, z, 0.7, 0.7, a, 1.9);
        }
        {
            const [x, z, a] = VAKTPLASS.stativ;
            sett('vaapenstativ', x, z, a);
            vegg(x, z, 2.3, 0.7, a, 1.4);
            this.soner.push({ slag: 'vakt', ...VAKTPLASS.sone });
            this.arbeid.push({ slag: 'staa', ...VAKTPLASS.sjef, rolle: 'vaktsjef' });
            skilt('vakt', 'stolpe', VAKTPLASS.skilt, Math.PI, 0, 0, 3.3);
        }

        /* ---------- skyssen: vogn, last og kusk ved veien ut ---------- */
        {
            const { a, d } = TORGET.skyss,
                [x, z] = paa(a, d),
                r = a - 0.5;
            kloss('vogn', x, z, r);
            const [lx, lz] = ut(x, z, r, -1.9, 0.9);
            kloss('kasse', lx, lz, r + 0.4);
            const [px, pz] = paa(a, d - 3.3);
            const [kx, kz] = ut(x, z, r, 1.9, 0.6);
            // Både der du kommer til vogna, og ved kusken selv.
            this.soner.push({ slag: 'skyss', x: px, z: pz, r: 2.8 });
            this.soner.push({ slag: 'skyss', x: kx, z: kz, r: 2.4 });
            this.arbeid.push({ slag: 'staa', x: kx, z: kz, r: a + Math.PI, rolle: 'kusk' });
            skilt('skyss', 'stolpe', [x, z], a + Math.PI, 2.6, 0.6, 3.3, -1);
        }

        /* ---------- veiskiltet på torget ---------- */
        {
            const [x, z] = paa(TORGET.veiviser.a, TORGET.veiviser.d);
            this.veiviser = {
                x,
                y: H,
                z,
                til: ['vertshus', 'bank', 'kartrom', 'marked', 'smie', 'stall'],
            };
            vegg(x, z, 0.4, 0.4, 0, 4.4);
            this.soner.push({ slag: 'veiviser', x, z, r: 2.1 });
        }

        /* ---------- stallen: huset, og Ragna og skiltet foran ---------- */
        {
            const { a, d } = TORGET.stall,
                [x, z] = paa(a, d),
                r = a + Math.PI,
                { boks: q } = STALL,
                [qx, qz] = ut(x, z, r, 0, q.z),
                [px, pz] = ut(x, z, r, -1.4, 4.4);
            sett('stall', x, z, r);
            vegg(qx, qz, q.l, q.b, r, q.topp - 0.15, true);
            for (const f of STALL.tak) {
                const [fx, fz] = ut(x, z, r, f.x, f.z);
                flater.push({ ...f, x: fx, z: fz, r: f.r + r, y: f.y + H });
            }
            for (const [lx, ly, lz] of STALL.lykter) {
                const [fx, fz] = ut(x, z, r, lx, lz);
                this.lykter.push(new T.Vector3(fx, H + ly, fz));
            }
            this.stallen = { x, z, r };
            this.arbeid.push({ slag: 'staa', x: px, z: pz, r: a + Math.PI, hvem: 'stall' });
            const [bx, bz] = ut(px, pz, a + Math.PI, 0, 1.2);
            this.soner.push({ slag: 'stall', x: bx, z: bz, r: 2.2 });
            skilt('stall', 'stolpe', [x, z], a + Math.PI, 2.6, 4.4, 3.5, -1);
        }

        /* ---------- klokketårnet ---------- */
        {
            const { a, d } = TORGET.taarn,
                [x, z] = paa(a, d),
                ry = a + Math.PI + 0.12,
                { halv, trapp, etasje, gulv } = del.KLOKKE,
                c = halv + trapp / 2;
            sett('klokketaarn', x, z, ry);
            vegger.push({ x, z, hl: halv, hb: halv, r: ry, y1: H + gulv - 0.05, glatt: true });
            this.vegger.push({ x, z, hl: halv, hb: halv, r: ry, y1: H + gulv - 0.05 });
            flate(x, z, halv * 2, halv * 2, ry, gulv);
            const helt = { flater: [] as Flate[], vegger: [] as Vegg[] },
                knust = { flater: [] as Flate[], vegger: [] as Vegg[] };
            for (let k = 0; k < 4; k++) {
                const q = ry + (k * Math.PI) / 2,
                    y0 = k * etasje;
                const loep = (del: number): Flate => {
                    const [lx, lz] = ut(x, z, q, -halv + halv * del, c);
                    return {
                        x: lx,
                        z: lz,
                        hl: trapp / 2,
                        hb: halv * del,
                        r: q + Math.PI / 2,
                        y: H + y0,
                        stig: etasje * del,
                    };
                };
                if (k < 3) flater.push(loep(1));
                const [hx, hz] = ut(x, z, q, c, c);
                flate(hx, hz, trapp, trapp, q, y0 + etasje);
                // Rekkverket, i tre trinn så det følger trappa.
                for (let t = 0; t < 3; t++) {
                    const [rx, rz] = ut(
                        x,
                        z,
                        q,
                        -halv + ((t + 0.5) / 3) * halv * 2,
                        c + trapp / 2 - 0.08
                    );
                    const v: Vegg = {
                        x: rx,
                        z: rz,
                        hl: halv / 3,
                        hb: 0.07,
                        r: q,
                        y0: H + y0 + (t / 3) * etasje - 0.3,
                        y1: H + y0 + ((t + 0.6) / 3) * etasje + 0.9,
                        glatt: true,
                    };
                    if (k < 3) vegger.push(v);
                    else {
                        helt.vegger.push(v);
                        if (t === 0) knust.vegger.push(v);
                    }
                }
                for (const [dx, dz, hl, hb] of [
                    [c, c + trapp / 2 - 0.08, trapp / 2, 0.07],
                    [c + trapp / 2 - 0.08, c, 0.07, trapp / 2],
                ]) {
                    const [rx, rz] = ut(x, z, q, dx, dz);
                    vegger.push({
                        x: rx,
                        z: rz,
                        hl,
                        hb,
                        r: q,
                        y0: H + y0 + etasje - 0.3,
                        y1: H + y0 + etasje + 0.9,
                        glatt: true,
                    });
                }
                const [px, pz] = ut(x, z, q, halv - 0.38, halv - 0.38);
                vegger.push({
                    x: px,
                    z: pz,
                    hl: 0.38,
                    hb: 0.38,
                    r: q,
                    y0: H + gulv,
                    y1: H + gulv + 4.2,
                    glatt: true,
                });
                if (k === 3) {
                    helt.flater.push(loep(1));
                    knust.flater.push(loep(del.BRUDD));
                    // Steinene du klatrer i, fra den knuste trappa og opp.
                    const [tx, tz] = ut(x, z, q, 0, halv + 0.06);
                    knust.vegger.push({
                        x: tx,
                        z: tz,
                        hl: halv,
                        hb: 0.1,
                        r: q,
                        y0: H + y0 + 0.4,
                        y1: H + gulv,
                    });
                }
                if (k) {
                    const [rx, rz] = ut(x, z, q, 0, halv - 0.2);
                    (k < 3 ? vegger : helt.vegger).push({
                        x: rx,
                        z: rz,
                        hl: halv - 0.7,
                        hb: 0.1,
                        r: q,
                        y0: H + gulv,
                        y1: H + gulv + 0.95,
                        glatt: true,
                    });
                }
                const [bx, bz] = ut(x, z, q, 0, halv + 0.12);
                this.toy.banner(
                    bx,
                    H + gulv - 0.4,
                    bz,
                    q,
                    1.5,
                    k === 3 ? 2.2 : 3.4,
                    FARGER[k % 3],
                    '#ffe08a'
                );
            }
            const [bx, bz] = ut(x, z, ry, 0, c);
            flate(bx, bz, halv * 2, trapp, ry, gulv);
            const [lx, lz] = ut(x, z, ry, halv, c);
            vegger.push({
                x: lx,
                z: lz,
                hl: 0.07,
                hb: trapp / 2,
                r: ry,
                y0: H + gulv - 0.3,
                y1: H + gulv + 0.9,
                glatt: true,
            });
            const [ox, oz] = ut(x, z, ry, 0, c + trapp / 2 - 0.08);
            vegger.push({
                x: ox,
                z: oz,
                hl: halv,
                hb: 0.07,
                r: ry,
                y0: H + gulv - 0.3,
                y1: H + gulv + 0.9,
                glatt: true,
            });
            this.gjemmer.push({ x, y: H + gulv, z, r: ry });
            for (const s of [-1, 1]) this.lykter.push(new T.Vector3(x + s, H + gulv + 2.2, z));
            this.klokke = new T.Mesh(del.klokke(), this.mat);
            this.klokke.position.set(x, H + gulv + 3.95, z);
            this.klokke.rotation.set(0, ry, 0, 'YXZ');
            this.klokke.castShadow = true;
            til.add(this.klokke);
            this.ting.push(this.klokke);
            this.klokkerom = { x, y: H + gulv, z };
            this.trapper = [helt, knust].map((former, i) => {
                const mesh = new T.Mesh(del.tarntrapp(i === 1), this.mat);
                mesh.position.set(x, H, z);
                mesh.rotation.y = ry;
                mesh.castShadow = mesh.receiveShadow = true;
                mesh.visible = !i;
                til.add(mesh);
                return { mesh, former };
            });
        }
        const [kx2, kz2] = paa(0.12, 24);
        this.arbeid.push({ slag: 'feie', x: kx2, z: kz2, r: 1, hvem: 'feier' });

        /* ---------- bolighusene ---------- */
        const LITE = ['lite', 'lite2', 'lite3'],
            HOYT = ['hoyt', 'hoyt2', 'hoyt3'],
            SKODDER = ['#4f8a7a', '#c8503a', '#5674b0', '#d99a3c', '#8a5a94', '#6a9a55'],
            hus: { x: number; z: number; ry: number; navn: string; a: number }[] = [];
        const bolig = (navn: string, a: number, d: number, vri: number, n: number) => {
            const [x, z] = paa(a, d),
                ry = a + Math.PI + vri;
            bygning(navn, x, z, ry, SKODDER[n % 6]);
            hus.push({ x, z, ry, navn, a });
            if (n % 7 === 2) {
                const [e, f] = ut(x, z, ry, 0, INFO_FOR(navn).b / 2 + 3);
                this.honsegard.push([e, f]);
            }
            // En katt på trappa.
            if (n % 6 === 1) {
                const [e, f] = ut(
                    x,
                    z,
                    ry,
                    navn.startsWith('lite') ? -0.2 : -2,
                    INFO_FOR(navn).b / 2 + 0.7
                );
                this.katteplasser.push([e, H, f]);
            }
            // Rot langs veggen.
            const i = INFO_FOR(navn),
                side = r() < 0.5 ? -1 : 1,
                [px, pz] = ut(x, z, ry, side * (i.l / 2 + 0.75), r() * 1.2 - 0.6),
                slag = r();
            if (slag < 0.3) kloss('tonne', px, pz, 0);
            else if (slag < 0.55) kloss('ved', px, pz, ry + Math.PI / 2);
            else if (slag < 0.75) kloss('sekker', px, pz, ry);
            const [qx, qz] = ut(x, z, ry, -i.l * 0.36, i.b / 2 + 0.95);
            if (n % 2) kloss('kar', qx, qz, 0, 0, 0.75);
            // Kasser bak huset, som en trapp opp til taket.
            if (navn.startsWith('lite') && n % 3 === 0) {
                const zb = -i.b / 2 - 1.05,
                    [a1, b1] = ut(x, z, ry, -1.5, zb),
                    [a2, b2] = ut(x, z, ry, -0.45, zb);
                kloss('kasse', a1, b1, ry + 0.1);
                kloss('kasse', a2, b2, ry - 0.06);
                kloss('kasse', a2, b2, ry + 0.2, 0.95);
            }
        };
        const N = 27;
        for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2 + 0.05;
            if (vedPort(a, 0.135)) continue;
            const h =
                i % 3 === 1
                    ? HOYT[Math.floor(i / 3) % 3]
                    : LITE[i % 3 === 0 ? (i / 3) % 3 : (i + 1) % 3];
            bolig(h, a, 48.5 + (i % 2) * 1.6, (r() - 0.5) * 0.22, i);
        }
        // Planker fra muren og over på tre av de høye takene.
        let broer = 0;
        for (const h of hus) {
            if (!h.navn.startsWith('hoyt') || h.navn === 'hoyt3' || broer > 2) continue;
            const d = Math.hypot(h.x, h.z);
            if (d < 45 || trapper.some((t) => avstand(t, h.a) < 0.17)) continue;
            const ytre = BYRADIUS + MI,
                indre = d + 2.9,
                l = ytre - indre + 0.5,
                [x, z] = paa(h.a, (ytre + indre) / 2);
            if (l < 3 || l > 11) continue;
            sett('planke', x, z, h.a, undefined, 1, MH);
            flater.push({ x, z, hl: 0.75, hb: l / 2 + 0.2, r: h.a, y: H + MH + 0.42, stig: -0.4 });
            broer++;
        }
        /* klesvask og vimpler mellom naboene */
        const VASK = ['#fff8ea', '#f0b8a8', '#bcd8ea', '#ffe3a0', '#cfe3bf', '#d9c4ea'];
        hus.forEach((h, i) => {
            const n = hus[i + 1];
            if (!n || i % 2) return;
            const d = Math.hypot(n.x - h.x, n.z - h.z);
            if (d < 8 || d > 14) return;
            const ux = (n.x - h.x) / d,
                uz = (n.z - h.z) / d,
                a: P3 = [h.x + ux * 2.9, H + 2.95, h.z + uz * 2.9],
                b: P3 = [n.x - ux * 2.9, H + 2.95, n.z - uz * 2.9];
            this.toy.vask(a, b, Math.max(4, Math.round((d - 5.8) / 0.95)), VASK, i);
        });

        /* ---------- gatene ---------- */
        // Lyktene står i åpningene mellom husene, så ingen av dem er i veien ute på torget.
        const LYKTER = [
            0.6, 1.02, 1.4, 1.75, 2.08, 2.47, 2.88, -2.42, -1.97, -1.5, -0.88, -0.32,
        ].map((a) => [a, ...paa(a, 30.5)] as const);
        for (const [a, x, z] of LYKTER) this.lyktestolpe(sett, vegg, x, z, a);
        // Langs veien fra hver port: lykter, benker, kar og trær.
        for (const p of this.portene)
            for (const [d, m] of [
                [32.5, 'lykt'],
                [36, 'kar'],
                [39, 'krakk'],
                [44, 'lykt'],
                [49, 'kar'],
                [53.5, 'lykt'],
                [72, 'lykt'],
            ] as [number, string][])
                for (const s of [-1, 1]) {
                    const [cx, cz] = paa(p, d),
                        x = cx + Math.cos(p) * s * 4.1,
                        z = cz - Math.sin(p) * s * 4.1;
                    if (
                        vegger.some(
                            (v) =>
                                !v.rund && Math.hypot(v.x - x, v.z - z) < Math.max(v.hl, v.hb) + 1.1
                        )
                    )
                        continue;
                    if (m === 'lykt') this.lyktestolpe(sett, vegg, x, z, p);
                    else kloss(m, x, z, p + (s * Math.PI) / 2 + (m === 'krakk' ? Math.PI : 0));
                }
        // Vimpler over gatene, og fra treet på torget ut til lyktene.
        for (const p of this.portene)
            for (const d of [32.5, 44, 53.5]) {
                const [cx, cz] = paa(p, d),
                    e = (s: number, y: number): P3 => [
                        cx + Math.cos(p) * s * 4.1,
                        H + y,
                        cz - Math.sin(p) * s * 4.1,
                    ];
                this.toy.vimpler(e(-1, 3.4), e(1, 3.4), 0.55, 15, FARGER);
            }
        for (const [a, x, z] of LYKTER)
            this.toy.vimpler(
                [Math.sin(a) * 1.2, H + 7.6, Math.cos(a) * 1.2],
                [x, H + 3.45, z],
                1.3,
                46,
                [...FARGER, '#fff4dc'],
                0.4
            );
        // Frukttrær, høy og løst rot i hagene og bakgatene.
        /** Rett foran noe du bruker, skal det være fritt. */
        const iVeien = (x: number, z: number) =>
            this.soner.some((q) => Math.hypot(q.x - x, q.z - z) < 7);
        const BLOM = ['#8fc060', '#f7c3d3', '#a5cf6b', '#ffe1ea', '#7fb556'];
        for (let i = 0; i < 90; i++) {
            const a = r() * 6.283,
                d = i < 45 ? 46.5 + r() * 9 : 34 + r() * 6,
                [x, z] = paa(a, d);
            if (vedPort(a, 6.5 / d) || Math.abs(d - 43.4) < 3 || iVeien(x, z)) continue;
            const slag = r(),
                rom = slag < 0.42 ? 2 : 1.4;
            if (
                vegger.some(
                    (v) =>
                        Math.hypot(v.x - x, v.z - z) <
                        (v.rund ? v.hl : Math.hypot(v.hl, v.hb)) + rom
                )
            )
                continue;
            if (slag < 0.42) {
                sett('hagetre', x, z, r() * 6, BLOM[Math.floor(r() * 5)], 0.85 + r() * 0.35);
                vegger.push({ x, z, hl: 0.3, hb: 0.3, r: 0, rund: true, y1: H + 2 });
            } else if (slag < 0.55) {
                kloss('hoy', x, z, r() * 6);
                if (r() < 0.6) kloss('hoy', x + 0.1, z, r() * 6, 0.85, 0.85);
            } else if (slag < 0.68) kloss('vogn', x, z, a + (r() < 0.5 ? 0 : Math.PI / 2));
            else {
                kloss(['kasse', 'tonne', 'sekker', 'tonne'][Math.floor(r() * 4)], x, z, r() * 6);
                if (i % 4 === 0) this.katteplasser.unshift([x, flater[flater.length - 1].y, z]);
            }
        }

        // Blomster og gress inntil husveggene.
        for (let i = 0; i < 150; i++) {
            const a = r() * 6.283,
                d = 34 + r() * 24,
                [x, z] = paa(a, d);
            if (vedPort(a, 4 / d) || Math.abs(d - 43.4) < 2.4) continue;
            if (
                vegger.some(
                    (v) =>
                        Math.hypot(v.x - x, v.z - z) < (v.rund ? v.hl : Math.min(v.hl, v.hb)) + 0.4
                )
            )
                continue;
            sett(r() < 0.5 ? 'tust' : 'tust2', x, z, r() * 6, undefined, 0.8 + r() * 0.5);
        }
        // Blomsterbusker langs muren og inntil husene.
        const busker: Plass[] = [],
            BUSK = ['#ff9fb8', '#ffffff', '#ffd45e', '#c9a6ff', '#ff8a6a'],
            busk = (x: number, z: number) => {
                if (
                    vegger.every(
                        (v) => Math.hypot(v.x - x, v.z - z) > Math.min(v.hl, v.hb, 1.2) + 0.45
                    )
                )
                    busker.push({
                        m: 'busk',
                        x,
                        y: bakke(x, z),
                        z,
                        r: r() * 6.283,
                        s: 0.8 + r() * 0.55,
                        c: BUSK[Math.floor(r() * 5)],
                    });
            };
        for (let i = 0; i < 64; i++) {
            const a = (i / 64) * 6.283 + (r() - 0.5) * 0.06,
                d = BYRADIUS - 2.9 + r() * 0.5,
                [x, z] = paa(a, d);
            if (r() < 0.3 || vedPort(a, 7 / d)) continue;
            busk(x, z);
            if (r() < 0.5) busk(x + r() - 0.5, z + r() - 0.5);
        }
        for (const p of plasser) {
            const h = INFO[p.m];
            if (!h || Math.hypot(p.x, p.z) < 32) continue;
            for (const s of [-1, 1])
                if (r() < 0.75)
                    busk(...ut(p.x, p.z, p.r ?? 0, s * (h.l / 2 + 0.35), (r() - 0.7) * h.b * 0.6));
            if (r() < 0.6) busk(...ut(p.x, p.z, p.r ?? 0, (r() - 0.5) * h.l * 0.7, -h.b / 2 - 0.5));
        }
        this.klynge = new Klynge(til, this.mat, MODELLER, plasser, 0.975, 8, 34);
        this.kroner = [
            settEfoy(til, this.klynge.efoy),
            settKroner(til, blomsterbusk(), busker, true),
            settKroner(
                til,
                bykrone(),
                plasser.filter((p) => p.m === 'bytre')
            ),
            settKroner(
                til,
                null,
                plasser.filter((p) => p.m === 'hagetre')
            ),
        ];
        const { g: skiltform, uten } = lagSkilt(this.skilt, this.veiviser),
            skiltene = this.settMesh(skiltform, 0, 0, 0);
        skiltene.receiveShadow = false;
        // Et skilt rett foran linsa skal ikke dekke halve bildet.
        const m = stoff();
        m.userData.naert = { value: 4.6 };
        skiltene.material = m;
        // På Enkel er skyggen av et skilt bare et par ruter stor.
        skiltene.castShadow = kvalitet.hoy;
        // Bare stolper og plater kaster skygge. Bildene ligger inntil platen, så skyggen blir den samme.
        skiltene.onBeforeShadow = () => skiltform.setDrawRange(0, uten);
        skiltene.onAfterShadow = () => skiltform.setDrawRange(0, Infinity);
        this.skiltene = skiltene;
        const gater = lagGater(this.portene, H + 0.025, TORGET.radius - 4, BYRADIUS - 1);
        til.add(gater);
        this.ting.push(gater);
        const t = (this.vimpler = new T.Mesh(this.toy.lag(), this.toystoff));
        t.receiveShadow = true;
        til.add(t);
        this.ting.push(t);
        this.dott = new Myk(til, 220, { kant: 0.1 });

        /* ---------- utenfor byen ---------- */
        for (const br of alleBruer()) this.settMesh(mod.bru(br.lengde), br.x, br.h, br.z, br.r);
        this.settMesh(
            mod.grotteport(),
            DALGROTTA.x,
            bakke(DALGROTTA.x, DALGROTTA.z + 3),
            DALGROTTA.z,
            0
        );
        for (const s of [-1, 1])
            this.lykter.push(
                new T.Vector3(
                    DALGROTTA.x + s * 2.7,
                    bakke(DALGROTTA.x, DALGROTTA.z + 3) + 3,
                    DALGROTTA.z + 2.2
                )
            );
        for (const h of AAPNINGER) {
            const ux = Math.sin(h.r),
                uz = Math.cos(h.r);
            this.soner.push({ slag: 'smaahule', x: h.x + ux, z: h.z + uz, r: 2.8 });
            // Haugen har sine egne former, for den kan du gå opp på.
            if (h.haug) continue;
            // Berget rundt åpningen. Du kan ikke gå tvers gjennom det.
            for (const [a, b, l] of [
                [0, -2.3, 2.2],
                [2.7, -1.2, 1.5],
                [-2.7, -1.2, 1.5],
            ])
                this.vegger.push({
                    x: h.x + a * uz + b * ux,
                    z: h.z - a * ux + b * uz,
                    hl: l,
                    hb: l,
                    r: 0,
                    rund: true,
                    y1: bakke(h.x, h.z) + 4.5,
                });
        }
        this.soner.push({ slag: 'grotte', x: DALGROTTA.x, z: DALGROTTA.z + 0.6, r: 2.4 });
        for (const s of STED) if (s.i) this.lagSted(s.x, s.z, s.i);
    }
    private lyktestolpe(
        sett: (m: string, x: number, z: number, r: number) => void,
        vegg: (x: number, z: number, l: number, b: number, r: number, h: number) => void,
        x: number,
        z: number,
        r: number
    ) {
        sett('lykt', x, z, r + Math.PI / 2);
        vegg(x, z, 0.3, 0.3, 0, 3.4);
        this.lykter.push(new T.Vector3(x, bakke(x, z) + 2.9, z));
    }
    private borte = false;
    /** Formene til det øverste løpet i trappa, slik det er nå. Legges inn i `Hoyder` av den som spør. */
    get trappa() {
        return this.trapper[this.klokkaBorte ? 1 : 0].former;
    }
    /** Står du så nær tårnet at et fall kommer av klatringen i det? */
    vedTaarnet(x: number, z: number) {
        return Math.hypot(x - this.klokkerom.x, z - this.klokkerom.z) < 7;
    }
    /** Hvert bilde: velger de fine modellene, og flytter røyk, vann og klokka. */
    steg(dt: number, kam: T.Camera) {
        const { x, z } = kam.position,
            d0 = Math.hypot(x, z),
            naer = d0 < 150;
        // Så langt unna ligger byen bak åsene. Fra øya er den femten tegninger av ingenting.
        const borte = d0 > 3000;
        if (borte !== this.borte) {
            this.borte = borte;
            for (const m of [...this.klynge.grov, ...this.ting]) m.visible = !borte;
            for (const q of this.trapper) q.mesh.visible = false;
        }
        if (borte) return;
        // Fra Utkikken er vimplene mindre enn en piksel.
        this.vimpler.visible = d0 < 270;
        // Et veiskilt flere kilometer unna er mindre enn en piksel.
        for (const [m, { center: c, radius }] of this.faste)
            m.visible = synes(c.x, c.y, c.z, radius, 14);
        this.dott.m.visible = this.skiltene.visible = naer;
        this.klokke.visible = naer && !this.klokkaBorte;
        this.trapper.forEach((q, i) => (q.mesh.visible = (i === 1) === this.klokkaBorte));
        this.klynge.velg(kam);
        if (!naer) return;
        this.ringer = Math.max(0, this.ringer - dt);
        const t = felles.tid.value;
        this.klokke.rotation.x = Math.sin(t * 3.2) * 0.5 * Math.min(1, this.ringer * 0.4);
        const d = this.dott;
        d.tom();
        // Røyk fra pipene. Den driver med vinden, blir større og tynnere, og går i ett.
        const fx = -kam.matrixWorld.elements[8],
            fz = -kam.matrixWorld.elements[10];
        let piper = 0;
        this.piper.forEach(([px, py, pz], i) => {
            if ((i * 5) % 3 === 2 || piper > 13) return;
            if ((px - x) * fx + (pz - z) * fz < -4) return;
            piper++;
            for (let k = 0; k < 11; k++) {
                const f = (t * 0.075 + k / 11 + i * 0.137) % 1,
                    s = 0.2 + f * 1.15;
                d.legg(
                    px + f * f * 4.4 + Math.sin(k * 3 + t * 0.6 + i) * 0.16 * (0.4 + f),
                    py + f * 5.6,
                    pz + f * f * 1.6,
                    s,
                    ROYK,
                    0.62 * Math.min(1, f * 9) * (1 - f) ** 1.3
                );
            }
        });
        // Fontenen: dråper i buer ned i begge skålene, og skvett der de treffer.
        const [ax, ay, az] = this.fontene;
        if (Math.hypot(x - ax, z - az) < 45)
            for (let k = 0; k < 54; k++) {
                const f = (t * 0.85 + k * 0.618) % 1,
                    a = k * 2.39996,
                    ovre = k % 3 === 0,
                    r = ovre ? 0.1 + f * 0.85 : 1.05 + f * 0.85,
                    y = ovre ? 3.05 + f * 0.9 - f * f * 1.75 : 2.15 + f * 0.25 - f * f * 1.85;
                d.legg(
                    ax + Math.sin(a) * r,
                    ay + y,
                    az + Math.cos(a) * r,
                    f > 0.93 ? 0.2 : 0.075,
                    VANN,
                    f > 0.93 ? 0.4 : 0.85,
                    { lang: f > 0.93 ? 0.6 : 1.7 }
                );
            }
        d.ferdig();
    }
    private settMesh(g: T.BufferGeometry, x: number, y: number, z: number, r = 0) {
        const m = new T.Mesh(g, this.mat);
        m.position.set(x, y, z);
        m.rotation.y = r;
        m.castShadow = m.receiveShadow = true;
        this.til.add(m);
        this.ting.push(m);
        g.computeBoundingSphere();
        m.updateMatrixWorld();
        this.faste.push([m, g.boundingSphere!.clone().applyMatrix4(m.matrixWorld)]);
        return m;
    }
    /** Et veiskilt og en lykt der veiene møtes. Resten bygger folk selv. */
    private lagSted(x: number, z: number, i: number) {
        const retninger = VEI.filter((v) => v.includes(i)).map((v) => {
            const n = STED[v[0] === i ? v[1] : v[0]];
            return Math.atan2(n.x - x, n.z - z);
        });
        this.settMesh(del.veiskilt(retninger), x + 6, bakke(x + 6, z), z);
    }
    /** Der du står når du bruker et av stedene i byen, eller snakker med den som er der. */
    brukssted(id: Bystedid): { x: number; z: number } | undefined {
        const { rolle } = bysted(id)!;
        return (
            this.soner.find((q) => (q.slag === 'benk' ? q.benk === id : q.slag === id)) ??
            this.arbeid.find((q) => (q.hvem ?? q.rolle) === rolle)
        );
    }
    /** Vokser det gress her? Ikke i gatene, og ikke inne i husene. */
    gress(x: number, z: number) {
        return (
            erHage(this.portene, x, z) &&
            [...this.vegger, ...this.haller].every((v) => {
                const dx = x - v.x,
                    dz = z - v.z,
                    c = Math.cos(v.r),
                    s = Math.sin(v.r);
                return (
                    Math.abs(dx * c - dz * s) > v.hl + 0.15 ||
                    Math.abs(dx * s + dz * c) > v.hb + 0.15
                );
            })
        );
    }
    kolliderer(p: { x: number; z: number }, r: number) {
        skyvUt(this.vegger, p, r);
    }
    dispose() {
        this.klynge.dispose();
        this.kroner.forEach(fjernKroner);
        for (const m of this.ting) if (m instanceof T.Mesh) m.geometry.dispose();
        for (const q of this.trapper) q.mesh.geometry.dispose();
        this.dott.dispose();
        this.toystoff.dispose();
        this.mat.dispose();
    }
}
const ROYK = new T.Color('#f3eef5'),
    VANN = new T.Color('#c4ecff');
/** Målene på et hus. Det må være bygd én gang først, og det blir det her. */
const INFO_FOR = (navn: string) => {
    if (!INFO[navn]) {
        K.fin = false;
        MODELLER[navn]().dispose();
        K.fin = true;
    }
    return INFO[navn];
};
/** Skyver punktet ut av rette vegger. */
export const skyvUt = (vegger: Vegg[], p: { x: number; z: number }, r: number, y = -1e9) => {
    for (const v of vegger) {
        const dx = p.x - v.x,
            dz = p.z - v.z;
        if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue;
        // Høyt over taket går du klar.
        if (y > -1e8 && y > (v.y1 ?? bakke(v.x, v.z) + 7)) continue;
        const c = Math.cos(v.r),
            s = Math.sin(v.r),
            l = dx * c - dz * s,
            b = dx * s + dz * c,
            hl = v.hl + r,
            hb = v.hb + r;
        if (Math.abs(l) >= hl || Math.abs(b) >= hb) continue;
        const ul = hl - Math.abs(l),
            ub = hb - Math.abs(b),
            nl = ul < ub ? Math.sign(l) * hl : l,
            nb = ul < ub ? b : Math.sign(b) * hb;
        p.x = v.x + nl * c + nb * s;
        p.z = v.z - nl * s + nb * c;
    }
};
