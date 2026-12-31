// Prøvebyen: Mørkvard i grått, med ?by=ny. Her går vi rundt og kjenner på størrelsene før noe pyntes.
// Hvor alt står, bestemmes i regler/nyby.ts. Lyser lykta over døra, kan du gå inn.

import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bakke, elvFraByen, elvVed } from '../regler/kart';
import type { Flate, Vegg } from '../regler/flater';
import {
    ARENA,
    BYDELER,
    BYMIDT,
    DAMMEN,
    FLAMMENE,
    GATER,
    HOYDEN,
    KLOKKENE,
    KAIKANT,
    tilKaikant,
    MURSTYKKER,
    NYBY,
    PLASSER,
    PORTER,
    PORTHALV,
    TORG,
    tilGate,
    vedParaden,
    PARADEN,
    paaTorget,
    TRAPPBREDDE,
    TRAPPER,
    bydelVed,
    byhusene,
    utenfor,
    type Bydel,
    type Byhus,
} from '../regler/nyby';
import { jevn, lagTilfeldig } from '../regler/tall';
import type { Spill } from '../spill';
import { felles, ny, stoff, undertak, type Bygg } from './bygg';
import { lysstoff } from './funn';
import { HUSENE, INFO, K, vindu } from './hus';
import {
    blaastGlass,
    fane,
    katedral,
    kloss4,
    lyktefarge,
    lyktefjern,
    lyktekant,
    lyktepynt,
} from './lyktehus';
import {
    TING,
    bakgaard,
    bed,
    gardstre,
    lyktestolpe,
    overGata,
    vaktsoyle,
    vaktstatue,
    vardebronn,
} from './bydelspynt';
import type { Landsbyjobb } from './steder';
import { gatebilde, gateflater, gatestoff } from './gatedekke';
import { Lyktetorget } from './lyktetorget';
import { lasteskip, robaat } from './kaibaat';
import { delOpp } from './delopp';
import { Ildsted } from './ild';
import { bodvarer } from './bydeler';
import { tonne } from './krimsdeler';
import { DISKER, DISKZ, HALLER, HALLHOYDE, TORGHUS, type Hallnavn } from './torgdeler';
import { Klynge, type Plass } from './klynge';
import { Landsbyliv } from './landsbyliv';
import { Tjenester } from './nybytjenester';

/** Kaia ligger så vidt over gata innenfor. Tallene under er meter langs kaikanten, fra vest. */
const KAIHOYDE = 9.62,
    KAIBRYGGER = [28, 66, 104, 150, 190, 222],
    KAITRAPPER = [47, 135, 206],
    KAISKIP = [85, 170],
    KAIBODER = [20, 38, 57, 75, 96, 119, 160, 180, 198, 214],
    KAISTEIN = ['#6d6a72', '#77727a', '#645f69'],
    KAIVAAT = ['#3d4440', '#454a47'],
    KAIKRONE = '#8a858c',
    MORKTRE = '#382c2a',
    PLANKENE = ['#6b5140', '#5c4638', '#76594a'];
const MURFOT = '#565160',
    HJORNE = '#8b8590';
const TAK = '#3a3f4e',
    MUR = '#8d8693',
    GULV = '#8f8792',
    MORK = '#6f6c69',
    MURHOYDE = 7,
    TAARNSTEIN = '#d8cfc0',
    LIST = '#f0e8d6',
    PLANKE = '#a87443',
    /** Alt lys i byen er ild og stearinlys. */
    ILDSKINN = '#ffa040',
    KOBBER = '#3f7466',
    TAARN = 34,
    RUTE = 28,
    /** Lyktehusene står tett og har mye på seg. Derfor er bare de aller nærmeste fine. */
    LYKTERUTE = 20;

/** Et rundt skinn som er sterkest i midten. */
const skinnbilde = (r: number, g: number, b: number) => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const p = c.getContext('2d')!,
        q = p.createRadialGradient(32, 32, 0, 32, 32, 32),
        f = (a: number) => `rgba(${r * 255},${g * 255},${b * 255},${a})`;
    q.addColorStop(0, f(1));
    q.addColorStop(0.2, f(0.4));
    q.addColorStop(0.5, f(0.1));
    q.addColorStop(1, f(0));
    p.fillStyle = q;
    p.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
};

type Del = {
    b: Bygg;
    /** Trinn, disker og annet smått. Det tegnes ikke langt unna. */
    smaa: Bygg;
    /** Husene, muren og Varden, når de er ferdige. */
    stor?: Bygg;
    lys: { x: number; y: number; z: number; s: number }[];
};

export class Nyby {
    readonly lykter: T.Vector3[] = [];
    /** Lyktene i de gamle bydelene har skinnet sitt i `glorie`. De nye får det samme som resten av landet. */
    readonly egetSkinn = new Set<object>();
    private lyktetorg!: Lyktetorget;
    private s: Spill;
    private deler = new Map<Bydel, Del>();
    private flater: Flate[] = [];
    private vegger: Vegg[] = [];
    private ting: (T.Mesh | T.Points)[] = [];
    /** Det som synes hele veien. */
    private tarn = new Set<T.Object3D>();
    /** Store biter som bare kaster skygge når de er nær. */
    private skygger = new Set<T.Object3D>();
    /** Biter med bare små ting i. De tegnes ikke langt unna. */
    private smaating = new Set<T.Object3D>();
    /** Det fine tegnes bare i bydelene nær deg. Langt borte står en enkel utgave. */
    private avstand: {
        /** Bygges først når du er like ved. De fleste husene kommer du aldri så nær. */
        fin: T.Mesh | null;
        naerbygg: Bygg | null;
        hus: { h: Byhus; gulv: number }[];
        enkel: T.Mesh;
        ytterst: Uint32Array;
        lykt: boolean;
    }[] = [];
    private ruter = new Map<
        string,
        { hus: { h: Byhus; gulv: number }[]; fjern: Bygg; ytterst: Bygg }
    >();
    /** Den ytterste utgaven av alle husene er én modell. Lista over trekanter byttes når du flytter deg. */
    private ytterst!: T.Mesh;
    private ytterstNaa = '';
    private klynger: Klynge[] = [];
    readonly tjenester: Tjenester;
    readonly liv: Landsbyliv;
    private skiltmat = stoff();
    private mat = stoff();
    private skinn!: T.Mesh;
    private glorie!: T.Points;
    private her: Bydel | null = null;

    /** Byen bygges litt av gangen mens du går mot den, så bildet ikke stopper opp. */
    private arbeid: Generator<void> | null;

    constructor(s: Spill) {
        this.s = s;
        for (const id of Object.keys(BYDELER) as Bydel[])
            this.deler.set(id, { b: ny(), smaa: ny(), lys: [] });
        this.tjenester = new Tjenester(this.vegger, this.mat, (m) => {
            s.ute.add(m);
            this.ting.push(m);
        });
        this.liv = new Landsbyliv(s.ute, this.mat);
        this.arbeid = this.bygg();
    }
    /** Bygger videre i `ms` millisekunder. Sant når hele byen står. */
    fortsett(ms = Infinity) {
        const slutt = performance.now() + ms;
        while (this.arbeid) {
            if (this.arbeid.next().done) this.arbeid = null;
            else if (performance.now() > slutt) return false;
        }
        return true;
    }
    private *bygg(): Generator<void> {
        const s = this.s,
            hus = byhusene(elvFraByen);
        if (NYBY.ekte) this.ekteHus(hus);
        else
            for (const h of hus) {
                if (h.navn === 'Markedshallen') this.markedet(h);
                else this.graattHus(h);
                yield;
            }
        yield* this.muren();
        yield;
        this.storlykta();
        // Resten er mindre ting, som bare tegnes når du er i nærheten.
        for (const d of this.deler.values()) [d.stor, d.b] = [d.b, d.smaa];
        yield;
        yield* this.plassene();
        yield* this.gatelys();
        this.kongsplassen();
        yield;
        yield* this.gateliv();
        yield* this.bakgaardene();
        for (const p of this.lykter) this.egetSkinn.add(p);
        this.lyktetorg = new Lyktetorget(
            (x, z) => this.y(x, z),
            this.vegger,
            this.flater,
            this.mat
        );
        yield* this.lyktetorg.bygg();
        s.ute.add(this.lyktetorg.gruppe);
        this.lykter.push(...this.lyktetorg.lykter);
        this.tjenester.baal.push(...this.lyktetorg.baal);
        yield;
        for (const [id, d] of this.deler) {
            this.legg(id, d);
            yield;
        }
        yield* this.leggBiter();
        yield* this.leggRuter();
        yield* this.dekket();
        this.tjenestene();
        this.liv.flytt(this.tjenester.folk, [], 1);
        this.skinn = this.lyset();
        this.storeSkinn();
        this.glorie = this.glorier();
        s.hoyder.sett('by:ny', { flater: this.flater, vegger: this.vegger });
        const lapp = (id: string, navn: string, x: number, z: number, h: number) =>
            s.lapper.fast({
                id: `nyby:${id}`,
                navn,
                slag: 'sted',
                langt: 75,
                naer: 6,
                x: x + BYMIDT.x,
                y: this.y(x, z) + h,
                z: z + BYMIDT.z,
            });
        for (const h of hus)
            if (h.navn)
                lapp(
                    h.navn,
                    h.navn,
                    h.x + Math.sin(h.r) * (h.b / 2 + 0.6),
                    h.z + Math.cos(h.r) * (h.b / 2 + 0.6),
                    4.6
                );
        lapp('lykta', 'Varden', HOYDEN.x, HOYDEN.z + 7, 5);
        lapp('arena', 'Arenaen', ARENA.x, ARENA.z, 4);
        lapp('dam', 'Dammen', DAMMEN.x, DAMMEN.z, 3);
        lapp('klokker', 'De tre klokkene', KLOKKENE.x, KLOKKENE.z, 4);
        lapp('flammer', 'De fire flammene', FLAMMENE.x, FLAMMENE.z, 4);
    }
    private y(x: number, z: number) {
        return bakke(x + BYMIDT.x, z + BYMIDT.z);
    }
    /** En kloss i verden: tegnet, og til å støte borti. Målene er midt på bunnen. */
    private kloss(
        d: Del,
        x: number,
        y: number,
        z: number,
        [l, h, b]: [number, number, number],
        r: number,
        farge: string,
        fast = true
    ) {
        d.b.boks(l, h, b, farge, x, y + h / 2, z, 0, r);
        if (fast)
            this.vegger.push({
                x: x + BYMIDT.x,
                z: z + BYMIDT.z,
                hl: l / 2,
                hb: b / 2,
                r,
                y0: y,
                y1: y + h,
            });
    }
    private flate(x: number, y: number, z: number, l: number, b: number, r: number, stig?: number) {
        this.flater.push({ x: x + BYMIDT.x, z: z + BYMIDT.z, r, hl: l / 2, hb: b / 2, y, stig });
    }
    /** Høyeste og laveste bakke under et hus. */
    private grunn({ x, z, r, l, b }: Byhus): [number, number] {
        let lav = 1e9,
            hoy = -1e9;
        const c = Math.cos(r),
            s = Math.sin(r);
        for (let i = -2; i <= 2; i++)
            for (let j = -2; j <= 2; j++) {
                const p = (i * l) / 4,
                    q = (j * b) / 4,
                    y = this.y(x + p * c + q * s, z - p * s + q * c);
                lav = Math.min(lav, y);
                hoy = Math.max(hoy, y);
            }
        // Gulvet ligger aldri lavere enn bakken foran døra.
        for (const q of [0.6, 1.6, 2.8])
            hoy = Math.max(hoy, this.y(x + (b / 2 + q) * s, z + (b / 2 + q) * c));
        return [lav, hoy];
    }

    /* ---------- husene ---------- */
    private graattHus(h: Byhus) {
        const d = this.deler.get(h.bydel)!,
            { x, z, r, l, b } = h,
            [lav, hoy] = this.grunn(h),
            gulv = hoy + 0.08,
            c = Math.cos(r),
            s = Math.sin(r),
            ut = (p: number, q: number): [number, number] => [x + p * c + q * s, z - p * s + q * c],
            DOR = 2.5,
            DH = 3,
            t = 0.35,
            vf = lyktefarge(h),
            /** Det som bare synes på nært hold. */
            inne = { ...d, b: d.smaa },
            kant = lyktekant(h);
        // Grunnmuren går ned til den laveste bakken.
        this.kloss(d, x, lav - 0.6, z, [l + 0.2, gulv - lav + 0.6, b + 0.2], r, MORK);
        // Litt lavere å støte borti enn den ser ut, ellers stopper kanten deg øverst på trinnet.
        Object.assign(this.vegger.at(-1)!, { y1: gulv - 0.4, sokkel: true });
        if (h.aapen) {
            this.flate(x, gulv, z, l + 0.2, b + 0.2, r);
            const vegg = (p: number, q: number, w: number, dyp: number, hh = h.h, fra = 0) => {
                const [a, e] = ut(p, q);
                this.kloss(d, a, gulv + fra, e, [w, hh, dyp], r, vf);
            };
            vegg(0, -b / 2 + t / 2, l, t);
            vegg(-l / 2 + t / 2, 0, t, b - 2 * t);
            vegg(l / 2 - t / 2, 0, t, b - 2 * t);
            const side = (l - DOR) / 2;
            for (const k of [-1, 1]) vegg((k * (DOR + side)) / 2, b / 2 - t / 2, side, t);
            vegg(0, b / 2 - t / 2, DOR, t, h.h - DH, DH);
            // En disk og en benk, så du ser hvor stort rommet er.
            const [a, e] = ut(-l * 0.18, -b / 2 + 2.2);
            this.kloss(inne, a, gulv, e, [Math.min(4, l * 0.4), 1.05, 0.8], r, GULV);
            const [f, g] = ut(l / 2 - 1.3, 0);
            this.kloss(inne, f, gulv, g, [0.7, 0.5, Math.min(3, b * 0.4)], r, GULV);
            this.lykter.push(
                new T.Vector3(x + BYMIDT.x, gulv + Math.min(3.4, h.h - 0.4), z + BYMIDT.z)
            );
        } else {
            this.kloss(d, x, gulv, z, [l, h.h, b], r, vf);
        }
        // Trappa opp til døra. Den er akkurat så lang at trinnene ikke blir for bratte.
        let lengde = 0.8,
            ned = 0;
        for (; lengde < 3; lengde += 0.4) {
            const [fx, fz] = ut(0, b / 2 + 0.1 + lengde);
            ned = gulv - this.y(fx, fz);
            if (ned < lengde * 0.62) break;
        }
        const n = Math.max(1, Math.round(ned / 0.2));
        for (let i = 0; i < n; i++) {
            const [px, pz] = ut(0, b / 2 + 0.1 + ((i + 0.5) / n) * lengde),
                h = gulv - (i * ned) / n - (i ? 0.02 : 0);
            d.smaa.boks(
                2.5,
                h - lav + 0.4,
                lengde / n + 0.03,
                kant,
                px,
                (h + lav - 0.4) / 2,
                pz,
                0,
                r
            );
        }
        if (ned > 0.03) {
            const [px, pz] = ut(0, b / 2 + 0.1 + lengde / 2);
            this.flate(px, gulv, pz, 2.6, lengde, r, -ned);
            if (ned > 0.5)
                // Lave vanger på hver side av de høyeste trappene.
                for (const k of [-1, 1]) {
                    const [vx, vz] = ut(k * 1.4, b / 2 + 0.1 + lengde / 2);
                    d.smaa.boks(
                        0.3,
                        ned * 0.6 + 0.9,
                        lengde + 0.1,
                        kant,
                        vx,
                        gulv - ned * 0.7,
                        vz,
                        0,
                        r
                    );
                }
        }
        // Rutene er små nok til at bare husene nær deg er fine.
        const m = h.hoved ? LYKTERUTE : RUTE,
            rute = `${h.hoved ? 'hoved' : ''}${Math.floor(x / m)},${Math.floor(z / m)}`,
            q = this.ruter.get(rute) ?? { hus: [], fjern: ny(), ytterst: ny() };
        this.ruter.set(rute, q);
        if (h.aapen) {
            d.smaa.boks(l - 0.4, 0.3, b - 0.4, '#7a5a3c', x, gulv + 4.6, z, 0, r);
            this.lykt(d, h, gulv + 3.45);
        }
        const lag = h.katedral ? katedral : lyktepynt;
        q.hus.push({ h, gulv });
        K.fin = false;
        q.fjern.del(lag(h), x, gulv, z, r);
        q.ytterst.del(h.katedral ? katedral(h) : lyktefjern(h), x, gulv, z, r);
        K.fin = true;
    }
    /** To åpne markedshaller side om side, med boder. Du går rett inn under taket. */
    private markedet(h: Byhus) {
        const d = this.deler.get(h.bydel)!,
            [lav, hoy] = this.grunn(h),
            y = hoy + 0.08,
            c = Math.cos(h.r),
            s = Math.sin(h.r),
            { l, b, stolper } = HALLER.markedshus,
            geo = undertak(TORGHUS.markedshus(), 1e9),
            info = INFO.markedshus;
        this.kloss(d, h.x, lav - 0.6, h.z, [h.l + 1, y - lav + 0.6, h.b], h.r, MORK);
        Object.assign(this.vegger.at(-1)!, { y1: y - 0.4, sokkel: true });
        this.flate(h.x, y + 0.15, h.z, h.l + 1, h.b, h.r);
        for (const k of [-1, 1]) {
            const x = h.x + k * (l / 2 + 0.2) * c,
                z = h.z - k * (l / 2 + 0.2) * s,
                ut = (p: number, q: number): [number, number] => [
                    x + p * c + q * s,
                    z - p * s + q * c,
                ],
                vegg = (p: number, q: number, w: number, dyp: number, hh: number) => {
                    const [a, e] = ut(p, q);
                    this.vegger.push({
                        x: a + BYMIDT.x,
                        z: e + BYMIDT.z,
                        hl: w / 2,
                        hb: dyp / 2,
                        r: h.r,
                        y0: y,
                        y1: y + hh,
                    });
                },
                m = new T.Mesh(k < 0 ? geo : geo.clone(), this.mat);
            m.position.set(x + BYMIDT.x, y, z + BYMIDT.z);
            m.rotation.y = h.r;
            m.castShadow = m.receiveShadow = true;
            this.s.ute.add(m);
            this.ting.push(m);
            for (const f of info.flater) {
                const [a, e] = ut(f.x, f.z);
                this.flater.push({
                    ...f,
                    x: a + BYMIDT.x,
                    z: e + BYMIDT.z,
                    r: f.r + h.r,
                    y: f.y + y,
                });
            }
            for (const p of stolper) vegg(p, b / 2 - 0.25, 0.5, 0.5, HALLHOYDE);
            vegg(0, -b / 2 + 0.15, l, 0.4, HALLHOYDE);
            for (const side of [-1, 1])
                vegg(side * (l / 2 - 0.12), -b * 0.19, 0.4, b * 0.62, HALLHOYDE);
            for (const disk of DISKER) vegg(disk.x, DISKZ + 0.45, 3.5, 1, 1.1);
            this.tjenester.markedshall({ x: x + BYMIDT.x, y, z: z + BYMIDT.z, r: h.r });
            for (const [lx, ly, lz] of info.lykter) {
                const [a, e] = ut(lx, lz);
                this.lykter.push(new T.Vector3(a + BYMIDT.x, y + ly, e + BYMIDT.z));
            }
        }
    }
    /** Boder langs kanten av torget, og folk som handler, prater og feier. Midten er fri. */
    private *torgliv(): Generator<void> {
        const d = this.deler.get('torget')!,
            { folk } = this.tjenester,
            staa = (slag: 'prate' | 'feie' | 'selge', x: number, z: number, r: number) =>
                folk.push({ slag, x: x + BYMIDT.x, z: z + BYMIDT.z, r });
        for (const [a, vare, duk] of [
            [0.02, 'toy', '#8c3f8a'],
            [0.62, 'krukker', '#2f7f8a'],
            [1.32, 'frukt', '#c0503a'],
            [1.86, 'brod', '#c98a2e'],
            [4.08, 'toy', '#3f8a5a'],
        ] as const) {
            const [x, z] = paaTorget(a, 30),
                [sx, sz] = paaTorget(a, 30.9),
                [kx, kz] = paaTorget(a + 0.04, 27.6);
            this.bod(d, vare, x, z, a + Math.PI, duk);
            yield;
            staa('selge', sx, sz, a + Math.PI);
            staa('prate', kx, kz, a);
        }
        // To og to som prater, og en som feier.
        for (const [a, r] of [
            [2.3, 17],
            [4.4, 26],
            [5.9, 15],
            [0.9, 25.5],
        ]) {
            const [x, z] = paaTorget(a, r);
            staa('prate', x - 0.7, z, Math.PI / 2);
            staa('prate', x + 0.7, z, -Math.PI / 2);
        }
        const [fx, fz] = paaTorget(3.45, 18);
        staa('feie', fx, fz, 1);
        // Folk i hovedgata, inne ved butikkene.
        for (const [s, side] of [
            [24, 1],
            [58, -1],
            [92, 1],
            [118, -1],
        ]) {
            const [, a, b] = PARADEN,
                l = Math.hypot(b[0] - a[0], b[1] - a[1]),
                [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
                x = a[0] + dx * s - dz * side * 4,
                z = a[1] + dz * s + dx * side * 4;
            staa('prate', x - dx * 0.7, z - dz * 0.7, Math.atan2(dx, dz));
            staa('prate', x + dx * 0.7, z + dz * 0.7, Math.atan2(-dx, -dz));
        }
    }
    /** Banken og gryta. Markedet og verkstedene får sitt når hallene reises. */
    private tjenestene() {
        const bank = byhusene(elvFraByen).find((h) => h.navn === 'Banken')!,
            [bx, bz] = [
                bank.x + Math.sin(bank.r) * (bank.b / 2),
                bank.z + Math.cos(bank.r) * (bank.b / 2),
            ];
        this.tjenester.bank({
            x: bx + BYMIDT.x,
            y: this.y(bx, bz),
            z: bz + BYMIDT.z,
            r: bank.r,
        });
        const [gx, gz] = paaTorget(3.04, 29);
        this.tjenester.gryte({
            x: gx + BYMIDT.x,
            y: this.y(gx, gz),
            z: gz + BYMIDT.z,
            r: 3.04 + Math.PI,
        });
        const m = this.tjenester.skiltene(this.skiltmat);
        this.s.ute.add(m);
        this.ting.push(m);
    }
    /** Folkene som jobber i byen. */
    stegFolk(dt: number, jeg: { x: number; z: number }, klokke: number) {
        this.liv.steg(dt, jeg, klokke);
    }
    /** Lykta over døra. Den er slukket og grå når huset er låst. */
    private lykt(d: Del, h: Byhus, y: number) {
        const x = h.x + Math.sin(h.r) * (h.b / 2 + 0.35),
            z = h.z + Math.cos(h.r) * (h.b / 2 + 0.35);
        if (h.aapen) d.lys.push({ x, y, z, s: 0.3 });
        else d.b.boks(0.34, 0.44, 0.34, MORK, x, y, z, 0, h.r);
    }
    /** Husene fra dagens by, gjort større, på de samme plassene. Slik ser vi hva en ferdig by kan koste. */
    private ekteHus(hus: Byhus[]) {
        const navn = Object.keys(HUSENE);
        for (const m of navn) if (!INFO[m]) HUSENE[m]().dispose();
        for (const id of this.deler.keys()) {
            const plasser: Plass[] = [];
            hus.forEach((h, i) => {
                if (h.bydel !== id) return;
                const m = h.navn ? 'vertshus' : navn[i % 6],
                    info = INFO[m],
                    s = Math.min(h.l / (info.l + 0.6), h.b / (info.b + 0.6)),
                    [lav, hoy] = this.grunn(h),
                    d = this.deler.get(id)!;
                this.kloss(d, h.x, lav - 0.6, h.z, [h.l, hoy - lav + 0.65, h.b], h.r, MORK);
                plasser.push({
                    m,
                    x: h.x + BYMIDT.x,
                    y: hoy + 0.05,
                    z: h.z + BYMIDT.z,
                    r: h.r,
                    s,
                });
                this.vegger.push({
                    x: h.x + BYMIDT.x,
                    z: h.z + BYMIDT.z,
                    hl: (info.l * s) / 2,
                    hb: (info.b * s) / 2,
                    r: h.r,
                    y0: hoy,
                    y1: hoy + info.topp * s,
                });
                this.lykt(d, h, hoy + 3.45);
            });
            if (plasser.length)
                this.klynger.push(new Klynge(this.s.ute, this.mat, HUSENE, plasser));
        }
    }

    /* ---------- muren, trappene og plassene ---------- */
    private *muren(): Generator<void> {
        const taarn = (x: number, z: number, h: number, bred: number, r = 0) => {
            const d = this.deler.get(bydelVed(x * 0.96, z * 0.96) ?? 'torget')!,
                y = this.y(x, z) - 1.5;
            this.kloss(d, x, y, z, [bred, h + 1.5, bred], r, MUR);
            d.b.kjegle(bred * 0.85, 4, 4, TAK, x, y + h + 3.5, z, 0, r + Math.PI / 4);
            // Skrå fot, lyse hjørnesteiner, et utkraget bånd under taket, skyteskår og vakt med lys i vinduet.
            const m = ny(),
                H = h + 1.5,
                R = bred / 2;
            kloss4(m, [bred + 1.6, bred + 1.6], [bred + 0.1, bred + 0.1], 3.6, MURFOT, 0, 0, 0);
            for (const p of [-1, 1])
                for (const q of [-1, 1])
                    for (let i = 0; i * 1.15 < H - 4.6; i++) {
                        const k = i % 2 ? 0.62 : 0.95;
                        m.boks(
                            k,
                            0.62,
                            1.57 - k,
                            HJORNE,
                            p * (R - k / 2 + 0.07),
                            4 + i * 1.15,
                            q * (R - 0.785 + k / 2 + 0.07)
                        );
                    }
            m.boks(bred + 0.7, 0.55, bred + 0.7, HJORNE, 0, H - 0.3, 0);
            m.boks(bred + 0.3, 0.35, bred + 0.3, MURFOT, 0, H - 2.6, 0);
            for (let i = 0; i < 4; i++) {
                const a = (i * Math.PI) / 2,
                    si = Math.sin(a) * (R + 0.02),
                    co = Math.cos(a) * (R + 0.02);
                m.boks(0.95, 1.35, 0.12, '#2a2830', si, H - 1.5, co, 0, a);
                m.boks(0.66, 1.05, 0.16, i % 2 ? '*#e09a48' : '*#f0b254', si, H - 1.5, co, 0, a);
                m.boks(0.09, 1.1, 0.2, '#2a2830', si, H - 1.5, co, 0, a);
                m.boks(0.3, 1.7, 0.12, '#201e26', si, H * 0.52, co, 0, a);
                // Knekter under båndet.
                for (const q of [-0.36, 0, 0.36])
                    m.boks(
                        0.3,
                        0.5,
                        0.36,
                        MURFOT,
                        si + Math.cos(a) * q * bred,
                        H - 0.8,
                        co - Math.sin(a) * q * bred,
                        0,
                        a
                    );
            }
            d.b.del(m, x, y, z, r);
        };
        for (const [a, b] of MURSTYKKER) {
            const lang = Math.hypot(b[0] - a[0], b[1] - a[1]),
                n = Math.ceil(lang / 9),
                r = -Math.atan2(b[1] - a[1], b[0] - a[0]);
            for (let i = 0; i < n; i++) {
                const t = (i + 0.5) / n,
                    x = a[0] + (b[0] - a[0]) * t,
                    z = a[1] + (b[1] - a[1]) * t,
                    d = this.deler.get(bydelVed(x * 0.96, z * 0.96) ?? 'torget')!;
                this.kloss(d, x, this.y(x, z) - 2, z, [lang / n + 0.3, MURHOYDE + 2, 2.2], r, MUR);
                yield;
                // Skrå fot, støttepilar i hver skjøt, en list under tindene og skyteskår. Noen steiner stikker ut.
                const m = ny(),
                    w = lang / n;
                kloss4(m, [w + 0.3, 3.5], [w + 0.3, 2.3], 3.4, MURFOT, 0, 0, 0);
                kloss4(m, [1.5, 4], [1.1, 2.7], MURHOYDE + 0.6, i % 3 ? MUR : MURFOT, -w / 2, 0, 0);
                m.boks(w + 0.3, 0.34, 2.75, HJORNE, 0, MURHOYDE + 1.75, 0);
                for (const v of [-1, 1]) {
                    if (i % 2)
                        m.boks(0.28, 1.5, 0.1, '#201e26', w * 0.12, MURHOYDE * 0.72 + 1.4, v * 1.1);
                    for (let k = 0; k < 4; k++) {
                        const u = ((i * 7 + k * 5 + (v > 0 ? 3 : 0)) % 11) / 11 - 0.45,
                            o = 3.7 + ((i * 3 + k * 4) % 7) * 0.13 * MURHOYDE * 0.7;
                        m.boks(
                            0.9 + (k % 3) * 0.25,
                            0.5,
                            0.14,
                            k % 2 ? HJORNE : MURFOT,
                            u * w,
                            Math.min(o, MURHOYDE + 1),
                            v * 1.09
                        );
                    }
                }
                d.b.del(m, x, this.y(x, z) - 2, z, r);
                // Tinder oppå muren. Noen er slått av.
                for (const k of [-1, 0, 1]) {
                    if ((i * 5 + k + 1) % 7 === 3) continue;
                    const q = (k * lang) / n / 3;
                    kloss4(
                        d.b,
                        [1.5, 1.7],
                        [1.1, 1.3],
                        1.5,
                        MUR,
                        x + Math.cos(r) * q,
                        this.y(x, z) + MURHOYDE - 0.05,
                        z - Math.sin(r) * q,
                        r
                    );
                }
            }
            taarn(a[0], a[1], MURHOYDE + 3, 5, r);
        }
        const [sx, sz] = MURSTYKKER.at(-1)![1];
        taarn(sx, sz, MURHOYDE + 3, 5);
        // Bjelken over portene, høyt nok til vogner og ridedyr.
        // I øst er det steinkjempene i lyktetorget.ts som er porten.
        for (const p of PORTER) {
            if (p.x > 0) continue;
            const d = this.deler.get('smiene')!;
            this.kloss(d, p.x, this.y(p.x, p.z) + 6, p.z, [PORTHALV * 2 + 8, 2.5, 2.6], p.r, MUR);
        }
    }
    private storlykta() {
        const d = this.deler.get('hoyden')!,
            { x, z, r } = HOYDEN,
            y = this.y(x, z);
        // Kanten rundt høyden, med åpning der trappene går opp.
        const n = 44;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            if (
                TRAPPER.some(
                    (t) =>
                        Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))) <
                        (TRAPPBREDDE / 2 + 2.7) / (r + 1)
                )
            )
                continue;
            // Steinkanten dekker skråningen, og et lavt rekkverk står ytterst.
            const e = (Math.PI * 2 * (r + 3)) / n + 0.3,
                paa = (q: number): [number, number] => [x + Math.sin(a) * q, z + Math.cos(a) * q],
                [p, q] = paa(r + 1.2),
                [u, v] = paa(r + 2.9);
            this.kloss(d, p, y - 6, q, [e, 6, 3.6], a, MUR);
            this.flate(p, y, q, e, 3.6, a);
            this.kloss(d, u, y, v, [e, 0.9, 0.4], a, MUR);
            // Lys krone, skrå fot, pilarer og lyktevaktenes faner, så den høye muren ikke er glatt.
            const m = ny();
            m.boks(e, 0.24, 0.62, LIST, 0, 0.98, 1.7);
            m.boks(e, 0.3, 0.3, LIST, 0, -0.35, 1.84);
            kloss4(m, [e, 1.4], [e, 0.5], 1.5, MURFOT, 0, -6, 1.75);
            if (i % 2 === 0) {
                kloss4(m, [1.3, 1.5], [0.9, 0.8], 5.6, HJORNE, 0, -6, 1.8);
                m.boks(1.1, 0.35, 1, LIST, 0, -0.35, 1.85);
            } else if (i % 4 === 1) fane(m, 0, -0.75, 1.95, 0, 1.2, 3.2);
            d.b.del(m, p, y, q, a);
        }
        for (const a of TRAPPER) {
            const inne = r - 1.5,
                ute = r + 9,
                lengde = ute - inne,
                fot = this.y(x + Math.sin(a) * ute, z + Math.cos(a) * ute),
                stig = y - fot,
                trinn = Math.max(4, Math.round(stig / 0.25)),
                m = (inne + ute) / 2;
            for (let i = 0; i < trinn; i++) {
                const e = inne + ((i + 0.5) / trinn) * lengde,
                    h = stig * (1 - i / trinn);
                d.b.boks(
                    TRAPPBREDDE,
                    h + 1,
                    lengde / trinn,
                    GULV,
                    x + Math.sin(a) * e,
                    fot + h / 2 - 0.5,
                    z + Math.cos(a) * e,
                    0,
                    a
                );
            }
            this.flate(
                x + Math.sin(a) * m,
                y + 0.02,
                z + Math.cos(a) * m,
                TRAPPBREDDE,
                lengde,
                a,
                -stig
            );
        }
        // Tårnet, med en rampe rundt utsiden så du kan gå helt opp.
        const B = 9,
            opp = 2.7,
            bred = 2.6,
            m = B / 2 + bred / 2,
            runder = Math.floor(TAARN / opp);
        this.kloss(d, x, y - 1, z, [B, TAARN + 1, B], 0, TAARNSTEIN);
        // Lyse hjørner og grønne bånd, så de høye sidene ikke er glatte. De stikker så vidt ut, og rampa går fri.
        for (const p of [-1, 1])
            for (const q of [-1, 1])
                d.b.boks(
                    1.1,
                    TAARN,
                    1.1,
                    LIST,
                    x + p * (B / 2 - 0.4),
                    y + TAARN / 2,
                    z + q * (B / 2 - 0.4)
                );
        for (let h = 5; h < TAARN - 3; h += 5.4) {
            d.b.boks(B + 0.5, 0.5, B + 0.5, KOBBER, x, y + h, z);
            d.b.boks(B + 0.6, 0.14, B + 0.6, LIST, x, y + h + 0.32, z);
        }
        // Sokkel, en lys list øverst, og vinduer som lyser oppover tårnet.
        d.b.boks(B + 0.7, 2.2, B + 0.7, MUR, x, y + 0.6, z);
        d.b.boks(B + 0.5, 0.7, B + 0.5, LIST, x, y + TAARN - 1.6, z);
        for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2,
                s = Math.sin(a),
                c = Math.cos(a);
            for (let h = 6; h < TAARN - 3; h += 8)
                vindu(
                    d.b,
                    x + s * (B / 2 + 0.03),
                    y + h + (k % 2) * 4,
                    z + c * (B / 2 + 0.03),
                    a,
                    1.1,
                    1.7,
                    { skodder: false }
                );
        }
        for (let i = 0; i < runder; i++) {
            const a = (i * Math.PI) / 2,
                h = y + i * opp,
                s = Math.sin(a),
                c = Math.cos(a),
                // Rampa går langs siden, og hjørnet etter den er flatt.
                rx = x + s * m,
                rz = z + c * m,
                r2 = a + Math.PI / 2,
                hx = x + s * m + c * m,
                hz = z + c * m - s * m;
            d.b.boks(
                bred,
                0.25,
                Math.hypot(B, opp),
                PLANKE,
                rx,
                h + opp / 2 - 0.12,
                rz,
                -Math.atan2(opp, B),
                r2
            );
            this.flate(rx, h, rz, bred, B, r2, opp);
            this.kloss(d, hx, h + opp - 0.25, hz, [bred, 0.25, bred], a, PLANKE, false);
            this.flate(hx, h + opp, hz, bred, bred, a);
        }
        const topp = y + runder * opp;
        this.kloss(d, x, topp - 0.4, z, [B + bred * 2, 0.4, B + bred * 2], 0, GULV, false);
        // Den siste rampa kommer opp ved kanten. Plata er åpen der.
        this.flate(x, topp, z, B, B, 0);
        const siste = ((runder - 1) * Math.PI) / 2;
        for (const k of [0, 1, 2]) {
            const a = siste + (k * Math.PI) / 2 + Math.PI / 2;
            this.flate(x + Math.sin(a) * m, topp, z + Math.cos(a) * m, B + bred * 2, bred, a);
        }
        for (const [p, q] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
        ])
            this.kloss(d, x + p * 3.6, topp, z + q * 3.6, [0.6, 6, 0.6], 0, LIST);
        d.b.kjegle(6.6, 5, 4, KOBBER, x, topp + 8.5, z, 0, Math.PI / 4);
        // Varden: et fat så stort som et hus, med ild som aldri slokner.
        d.b.ror(2.6, 1.3, 1.6, 8, '%#24232b', x, topp + 1.2, z);
        d.b.kjegle(1.7, 4.2, 6, '*#d07818', x, topp + 4, z);
        this.tjenester.baal.push(new Ildsted(x + BYMIDT.x, topp + 3, z + BYMIDT.z, 3.4, 0.8));
        this.vegger.push({
            x: x + BYMIDT.x,
            z: z + BYMIDT.z,
            hl: 2.1,
            hb: 2.1,
            r: 0,
            y0: topp,
            y1: topp + 6,
        });
        this.toppen = new T.Vector3(x + BYMIDT.x, topp + 3.4, z + BYMIDT.z);
    }
    private toppen = new T.Vector3();
    private *plassene(): Generator<void> {
        // Benkene rundt arenaen, i to høyder, med inngang mot gata.
        const d = this.deler.get('hagene')!;
        for (const [k, h] of [
            [0, 0.9],
            [1, 1.8],
        ])
            for (let i = 0; i < 26; i++) {
                const a = (i / 26) * Math.PI * 2;
                if (Math.abs(Math.atan2(Math.sin(a - 1.1), Math.cos(a - 1.1))) < 0.34) continue;
                const r = ARENA.r - 1.5 + k * 1.5,
                    x = ARENA.x + Math.sin(a) * r,
                    z = ARENA.z + Math.cos(a) * r;
                this.kloss(
                    d,
                    x,
                    this.y(x, z) - 0.6,
                    z,
                    [(Math.PI * 2 * r) / 26 + 0.2, h + 0.6, 1.5],
                    a,
                    MUR
                );
            }
        yield* this.kailiv();
        yield* this.torgliv();
        yield* this.verksteder();
        this.nattmarked();
        this.hagebenker();
        this.gravene();
        yield;
        // Uteplassen til vertshuset. Stien fra døra er fri.
        const bord = TORGHUS.langbord();
        for (const [i, [x, z]] of [
            paaTorget(2.86, 30.5),
            paaTorget(3.2, 30.5),
            paaTorget(2.72, 28),
        ].entries()) {
            const m = new T.Mesh(i ? bord.clone() : bord, this.mat);
            m.position.set(x + BYMIDT.x, this.y(x, z), z + BYMIDT.z);
            m.castShadow = m.receiveShadow = true;
            this.s.ute.add(m);
            this.ting.push(m);
            this.vegger.push({
                x: x + BYMIDT.x,
                z: z + BYMIDT.z,
                hl: 1,
                hb: 1,
                r: 0,
                y0: this.y(x, z),
                y1: this.y(x, z) + 0.9,
            });
        }
        // Dammen er en blå skive til den får ekte vann.
        d.b.ror(
            DAMMEN.r - 1,
            DAMMEN.r - 1,
            0.1,
            30,
            '#2c3a46',
            DAMMEN.x,
            this.y(DAMMEN.x, DAMMEN.z) + 0.75,
            DAMMEN.z
        );
        this.kaia();
    }
    /** Et punkt på kaikanten: `t` meter langs den fra vest, og `ut` meter ut i elva. */
    private vedKaia(t: number, ut: number) {
        for (let i = 1; ; i++) {
            const [a, b] = [KAIKANT[i - 1], KAIKANT[i]],
                l = Math.hypot(b[0] - a[0], b[1] - a[1]),
                dx = (b[0] - a[0]) / l,
                dz = (b[1] - a[1]) / l;
            if (t <= l || i === KAIKANT.length - 1)
                return {
                    x: a[0] + dx * t - dz * ut,
                    z: a[1] + dz * t + dx * ut,
                    r: Math.atan2(-dz, dx),
                };
            t -= l;
        }
    }
    /** Steinkaia langs elva, trappene ned i vannet og bryggene ut fra den. */
    private kaia() {
        const d = this.deler.get('bryggene')!,
            b = d.b,
            r = lagTilfeldig(311),
            y = KAIHOYDE,
            /** Bredden på kaia, fra gata og ut til kanten. */
            B = 4.4;
        for (let i = 1; i < KAIKANT.length; i++) {
            const [p, q] = [KAIKANT[i - 1], KAIKANT[i]],
                l = Math.hypot(q[0] - p[0], q[1] - p[1]),
                v = Math.atan2(p[1] - q[1], q[0] - p[0]),
                paa = (s: number, ut: number): [number, number] => [
                    (p[0] + q[0]) / 2 + Math.cos(v) * s + Math.sin(v) * ut,
                    (p[1] + q[1]) / 2 - Math.sin(v) * s + Math.cos(v) * ut,
                ],
                [mx, mz] = paa(0, -B / 2);
            this.flate(mx, y, mz, l + 1.6, B, v);
            this.vegger.push({
                x: mx + BYMIDT.x,
                z: mz + BYMIDT.z,
                hl: l / 2 + 0.6,
                hb: B / 2,
                r: v,
                y0: y - 4,
                y1: y,
                over: true,
            });
            // Store heller oppå, og tre skift med kvaderstein ned i vannet.
            const n = Math.max(1, Math.round(l / 3.4)),
                w = l / n;
            for (let k = 0; k < n; k++) {
                const s = -l / 2 + (k + 0.5) * w,
                    lys = KAISTEIN[Math.floor(r() * KAISTEIN.length)],
                    [ax, az] = paa(s, 0.08 - 0.45),
                    [cx, cz] = paa(s, -0.75 - (B - 0.75) / 2);
                b.boks(w - 0.05, 0.42, 0.9, KAIKRONE, ax, y - 0.19, az, 0, v);
                b.boks(w - 0.04, 0.4, B - 0.8, lys, cx, y - 0.2, cz, 0, v);
            }
            for (let h = 0; h < 3; h++)
                for (let s = -l / 2 - (h % 2) * 1.3; s < l / 2 - 0.2; s += 2.6) {
                    const fra = Math.max(s, -l / 2),
                        til = Math.min(s + 2.6, l / 2),
                        [ax, az] = paa((fra + til) / 2, -0.5 + r() * 0.05);
                    b.boks(
                        til - fra - 0.05,
                        0.72,
                        0.9,
                        h ? KAIVAAT[Math.floor(r() * 2)] : KAISTEIN[Math.floor(r() * 3)],
                        ax,
                        y - 0.78 - h * 0.76,
                        az,
                        0,
                        v
                    );
                }
        }
        // Trapper ned i vannet. Her kommer du opp igjen når du har badet.
        for (const t of KAITRAPPER) {
            const { x, z, r: v } = this.vedKaia(t, 2.3),
                fall = 2.5,
                L = 4.6;
            this.flate(x, y, z, 3, L, v, -fall);
            for (let k = 0; k < 8; k++) {
                const m = this.vedKaia(t, ((k + 0.5) * L) / 8),
                    topp = y - ((k + 0.5) * fall) / 8;
                b.boks(3, 1.6, L / 8 + 0.02, KAISTEIN[k % 3], m.x, topp - 0.8, m.z, 0, v);
            }
            for (const q of [-1.7, 1.7]) {
                const m = this.vedKaia(t + q, -0.5);
                b.boks(0.36, 0.95, 0.36, KAIKRONE, m.x, y + 0.45, m.z, 0, v);
                this.vegg(m.x, y, m.z, 0.36, 0.36, v, 0.9);
            }
        }
        // Bryggene av tre. De står på stokker, og ytterst brenner det ei lykt.
        for (const t of KAIBRYGGER) {
            const L = 14,
                { x, z, r: v } = this.vedKaia(t, L / 2 - 0.2);
            this.flate(x, y, z, 3, L, v);
            for (let k = 0; k < 20; k++) {
                const m = this.vedKaia(t, ((k + 0.5) * L) / 20);
                b.boks(
                    3 + r() * 0.2,
                    0.14,
                    L / 20 - 0.04,
                    PLANKENE[k % 3],
                    m.x,
                    y - 0.07 + r() * 0.03,
                    m.z,
                    0,
                    v
                );
            }
            for (const q of [-1.15, 1.15]) {
                const m = this.vedKaia(t + q, L / 2);
                b.boks(0.24, 0.26, L, MORKTRE, m.x, y - 0.27, m.z, 0, v);
            }
            for (const ut of [3.5, 8.5, 13.6])
                for (const q of [-1.5, 1.5]) {
                    const m = this.vedKaia(t + q, ut),
                        h = 4 + (ut > 13 ? 0.9 : 0.35 + r() * 0.3);
                    b.ror(0.17, 0.2, h, 6, MORKTRE, m.x, y - 4 + h / 2, m.z);
                    if (ut > 13) this.vegg(m.x, y, m.z, 0.3, 0.3, v, 0.9);
                }
            const e = this.vedKaia(t - 1.5, 13.6);
            b.boks(0.1, 1.9, 0.1, MORKTRE, e.x, y + 1.7, e.z);
            b.boks(0.34, 0.46, 0.34, '*#f0b254', e.x, y + 2.5, e.z);
            b.kjegle(0.34, 0.3, 4, '%#2b2a31', e.x, y + 2.88, e.z);
            this.glorieved.push({ x: e.x, y: y + 2.5, z: e.z });
            this.lykter.push(new T.Vector3(e.x + BYMIDT.x, y + 2.5, e.z + BYMIDT.z));
        }
    }
    /** Det nærmeste stedet uten hus og gate, med `r` meter fritt rundt. */
    private ledigPlass(x0: number, z0: number, r: number, brukt: [number, number][]) {
        const hus = byhusene(elvFraByen);
        for (let ring = 0; ring < 40; ring += 2)
            for (let a = 0; a < 6.28; a += 0.4) {
                const x = x0 + Math.sin(a) * ring,
                    z = z0 + Math.cos(a) * ring;
                if (tilGate(x, z) < r - 2 || utenfor(x, z) > -r - 1) continue;
                if (brukt.some(([p, q]) => Math.hypot(p - x, q - z) < r * 2)) continue;
                if (hus.some((h) => Math.hypot(h.x - x, h.z - z) < r + Math.min(h.l, h.b) / 2 + 1))
                    continue;
                brukt.push([x, z]);
                return [x, z] as const;
            }
        return null;
    }
    /** Smia, pottemakeren og snekkeren har hver sin åpne hall i Sølvsmiene. */
    private *verksteder(): Generator<void> {
        const d = this.deler.get('smiene')!,
            brukt: [number, number][] = [];
        for (const [navn, x0, z0] of [
            ['smed', -140, 70],
            ['pottemakeri', -125, 90],
            ['snekkeri', -150, 110],
        ] as const) {
            yield;
            const p = this.ledigPlass(x0, z0, 5, brukt);
            if (!p) continue;
            const [x, z] = p,
                y = this.y(x, z),
                // Fronten vender mot torget.
                r = Math.atan2(TORG.x - x, TORG.z - z),
                { l, b } = HALLER[navn];
            this.hall(navn, x, y, z, r);
            this.tjenester.verksted(navn, { x: x + BYMIDT.x, y, z: z + BYMIDT.z, r });
            d.b.boks(l + 0.4, 1.2, b + 0.4, MORK, x, y - 0.55, z, 0, r);
            // Baksiden vender mot gata bak, så den får stolper, en luke og ting langs veggen.
            const bak = ny();
            for (const p of [-0.5, -0.17, 0.17, 0.5])
                bak.boks(
                    0.24,
                    HALLHOYDE,
                    0.16,
                    MORKTRE,
                    p * (l - 0.3),
                    HALLHOYDE / 2,
                    -b / 2 - 0.12
                );
            bak.boks(l, 0.22, 0.18, MORKTRE, 0, HALLHOYDE * 0.55, -b / 2 - 0.13);
            for (const [i, p] of [-l * 0.3, l * 0.3].entries()) {
                const t = TING.smiene[i * 3 + (navn === 'smed' ? 1 : 0)],
                    m = ny(),
                    ut = -b / 2 - 0.3 - t.b / 2,
                    px = x + p * Math.cos(r) + ut * Math.sin(r),
                    pz = z - p * Math.sin(r) + ut * Math.cos(r);
                t.lag(m, lagTilfeldig(i + 40));
                bak.del(m, p, 0, ut, Math.PI);
                this.vegg(px, y, pz, t.l, t.b, r, t.h);
                this.opptatt.push([px, pz, t.l / 2]);
            }
            d.b.del(bak, x, y, z, r);
        }
    }
    /** En av hallene fra torget i Klokkeheim, med vegger og tak du kan støte borti. */
    private hall(navn: Hallnavn, x: number, y: number, z: number, r: number) {
        const { l, b, stolper } = HALLER[navn],
            c = Math.cos(r),
            s = Math.sin(r),
            ut = (p: number, q: number): [number, number] => [x + p * c + q * s, z - p * s + q * c],
            vegg = (p: number, q: number, w: number, dyp: number, hh: number) => {
                const [a, e] = ut(p, q);
                this.vegger.push({
                    x: a + BYMIDT.x,
                    z: e + BYMIDT.z,
                    hl: w / 2,
                    hb: dyp / 2,
                    r,
                    y0: y,
                    y1: y + hh,
                });
            },
            m = new T.Mesh(undertak(TORGHUS[navn](), 1e9), this.mat),
            info = INFO[navn];
        m.position.set(x + BYMIDT.x, y, z + BYMIDT.z);
        m.rotation.y = r;
        m.castShadow = m.receiveShadow = true;
        this.s.ute.add(m);
        this.ting.push(m);
        for (const f of info.flater) {
            const [a, e] = ut(f.x, f.z);
            this.flater.push({ ...f, x: a + BYMIDT.x, z: e + BYMIDT.z, r: f.r + r, y: f.y + y });
        }
        for (const p of stolper) vegg(p, b / 2 - 0.25, 0.5, 0.5, HALLHOYDE);
        vegg(0, -b / 2 + 0.15, l, 0.4, HALLHOYDE);
        for (const k of [-1, 1]) vegg(k * (l / 2 - 0.12), -b * 0.19, 0.4, b * 0.62, HALLHOYDE);
        for (const [lx, ly, lz] of info.lykter) {
            const [a, e] = ut(lx, lz);
            this.lykter.push(new T.Vector3(a + BYMIDT.x, y + ly, e + BYMIDT.z));
        }
    }
    /** En bod med tak av stripet duk, ute på gata. */
    private bod(
        d: Del,
        vare: Parameters<typeof bodvarer>[1],
        x: number,
        z: number,
        r: number,
        duk: string,
        y = this.y(x, z)
    ) {
        const bod = ny();
        bodvarer(bod, vare);
        for (const s of [-1, 1])
            for (const q of [-0.3, 1.1]) bod.boks(0.12, 2.7, 0.12, '#7d5530', s * 1.75, 1.35, q);
        for (let i = 0; i < 8; i++)
            bod.boks(0.46, 0.1, 2, i % 2 ? '#fff4dc' : duk, -1.61 + i * 0.46, 2.75, 0.45, -0.14);
        d.b.del(bod, x, y, z, r);
        this.vegger.push({
            x: x + BYMIDT.x + Math.sin(r) * 0.45,
            z: z + BYMIDT.z + Math.cos(r) * 0.45,
            hl: 1.75,
            hb: 0.6,
            r,
            y0: y,
            y1: y + 1.1,
        });
    }
    /** Boder i Krokene, som er åpne hele kvelden. */
    private nattmarked() {
        const d = this.deler.get('krokene')!,
            brukt: [number, number][] = [];
        for (const [i, vare] of (
            ['toy', 'krukker', 'frukt', 'toy', 'krukker'] as const
        ).entries()) {
            const p = this.ledigPlass(90 + (i % 3) * 8, 70 + i * 7, 2.6, brukt);
            if (!p) continue;
            const [x, z] = p,
                r = Math.atan2(96 - x, 80 - z),
                y = this.y(x, z) + 3.1;
            this.bod(d, vare, x, z, r, '#7a3a48');
            d.lys.push({ x, y, z, s: 0.5 });
            this.lykter.push(new T.Vector3(x + BYMIDT.x, y, z + BYMIDT.z));
        }
    }
    /** Benker rundt dammen. */
    /** Gravhagen: skjeve steiner i gresset. Noen graver er åpne, og steinen ligger ved siden av. */
    private gravene() {
        const d = this.deler.get('hagene')!,
            r = lagTilfeldig(66),
            hus = byhusene(elvFraByen);
        for (let i = 0, n = 0; i < 700 && n < 64; i++) {
            const x = -185 + r() * 130,
                z = -120 + r() * 190;
            if (
                bydelVed(x, z) !== 'hagene' ||
                utenfor(x, z) > -5 ||
                tilGate(x, z) < 2 ||
                Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.r + 4 ||
                Math.hypot(x - DAMMEN.x, z - DAMMEN.z) < DAMMEN.r + 4 ||
                hus.some((h) => Math.hypot(h.x - x, h.z - z) < Math.max(h.l, h.b) / 2 + 3)
            )
                continue;
            const y = this.y(x, z),
                a = 1.2 + (r() - 0.5) * 0.4,
                h = 0.9 + r() * 0.7,
                f = i % 3 ? '#8d8693' : '#76707f',
                s = Math.sin(a),
                c = Math.cos(a);
            d.b.boks(
                0.85,
                h,
                0.2,
                f,
                x,
                y + h / 2 - 0.1,
                z,
                (r() - 0.5) * 0.3,
                a,
                (r() - 0.5) * 0.25
            );
            if (i % 4) d.b.kjegle(0.55, 0.45, 4, f, x, y + h + 0.05, z, 0, a + Math.PI / 4);
            else
                d.b
                    .boks(0.2, 0.9, 0.18, f, x, y + h + 0.2, z, 0, a)
                    .boks(0.65, 0.18, 0.18, f, x, y + h + 0.3, z, 0, a);
            d.b.boks(
                1,
                0.12,
                2,
                n % 7 ? '#4a4a38' : '#17141a',
                x + s * 1.3,
                y + 0.05,
                z + c * 1.3,
                0,
                a
            );
            this.vegger.push({
                x: x + BYMIDT.x,
                z: z + BYMIDT.z,
                hl: 0.45,
                hb: 0.15,
                r: a,
                y0: y - 0.5,
                y1: y + h,
            });
            n++;
        }
    }
    private hagebenker() {
        const bord = TORGHUS.langbord();
        for (let i = 0; i < 5; i++) {
            const a = 0.6 + i * 1.25,
                x = DAMMEN.x + Math.sin(a) * (DAMMEN.r + 2.5),
                z = DAMMEN.z + Math.cos(a) * (DAMMEN.r + 2.5),
                m = new T.Mesh(i ? bord.clone() : bord, this.mat),
                y = this.y(x, z);
            m.position.set(x + BYMIDT.x, y, z + BYMIDT.z);
            m.rotation.y = a;
            m.castShadow = m.receiveShadow = true;
            this.s.ute.add(m);
            this.ting.push(m);
            this.vegger.push({
                x: x + BYMIDT.x,
                z: z + BYMIDT.z,
                hl: 1,
                hb: 1,
                r: a,
                y0: y,
                y1: y + 0.9,
            });
        }
    }
    /** Båter ved bryggene, tønner og kasser, og fiskeboder på kaia. */
    private *kailiv(): Generator<void> {
        const d = this.deler.get('bryggene')!,
            hus = byhusene(elvFraByen),
            // Ikke inne i et hus, og ikke nærmere veggen enn `r`.
            tom = (x: number, z: number, r: number) =>
                !hus.some((h) => {
                    const dx = x - h.x,
                        dz = z - h.z,
                        c = Math.cos(h.r),
                        q = Math.sin(h.r);
                    return (
                        Math.abs(dx * c - dz * q) < h.l / 2 + r &&
                        Math.abs(dx * q + dz * c) < h.b / 2 + r
                    );
                });
        const rob = robaat(),
            vann = elvVed(KAIKANT[2][0] + BYMIDT.x, KAIKANT[2][1] + BYMIDT.z).h - 0.35,
            legg = (g: T.BufferGeometry, t: number, ut: number, vri: number, st: number) => {
                const { x, z, r } = this.vedKaia(t, ut),
                    m = new T.Mesh(undertak(g.clone(), 1e9), this.mat);
                m.position.set(x + BYMIDT.x, vann, z + BYMIDT.z);
                m.rotation.y = r + vri;
                m.scale.setScalar(st);
                m.castShadow = true;
                this.s.ute.add(m);
                this.ting.push(m);
                return { x, z, r: r + vri };
            };
        // Båtene ligger langs bryggene, annenhver med seilet oppe.
        for (const [i, t] of KAIBRYGGER.entries()) {
            legg(rob, t + 2.9, 7 + (i % 3) * 1.6, Math.PI * (i % 2) + 0.06, 1);
            if (i % 2) legg(rob, t - 2.9, 5.5, -0.05, 0.92);
            yield;
            // Last på land ved roten av brygga.
            for (const [q, ut, type] of [
                [-2.6, -1.5, 0],
                [-3.6, -1.2, 0],
                [2.7, -1.6, 1],
                [3.9, -1.4, 1],
            ]) {
                yield;
                const { x, z } = this.vedKaia(t + q, ut);
                if (type) {
                    this.kloss(d, x, KAIHOYDE, z, [1, 0.9, 1], q, '#a87443');
                    d.b.boks(1.04, 0.1, 1.04, '#7d5530', x, KAIHOYDE + 0.92, z, 0, q);
                } else {
                    d.b.del(tonne(false), x, KAIHOYDE, z, q, 0.95);
                    this.vegg(x, KAIHOYDE, z, 0.9, 0.9, 0, 1.1);
                }
            }
        }
        // To store skip ligger langs selve kaia.
        for (const [i, t] of KAISKIP.entries()) {
            const skip = lasteskip(!i),
                { x, z, r } = legg(skip, t, 4.1, Math.PI / 2, 1);
            skip.dispose();
            yield;
            // Landgangen fra kaia.
            const g = this.vedKaia(t + 1.2, 1);
            this.kloss(d, g.x, KAIHOYDE + 0.05, g.z, [1.1, 0.12, 2.4], g.r, PLANKENE[2], false);
            this.vegger.push({
                x: x + BYMIDT.x,
                z: z + BYMIDT.z,
                hl: 2.5,
                hb: 7.2,
                r,
                y0: vann - 3,
                y1: vann + 2,
            });
        }
        rob.dispose();
        // Folk på kaia: de som selger fisk, bærer last, feier, prater og ser ut på elva.
        const { folk } = this.tjenester,
            staa = (slag: Landsbyjobb['slag'], t: number, ut: number, vri: number, oppe = true) => {
                const { x, z, r } = this.vedKaia(t, ut);
                folk.push({
                    slag,
                    x: x + BYMIDT.x,
                    z: z + BYMIDT.z,
                    r: r + vri,
                    y: oppe ? KAIHOYDE : undefined,
                });
            };
        for (const [i, t] of KAIBODER.entries()) {
            staa('selge', t, -0.6, Math.PI);
            if (i % 2) staa('prate', t + 0.5, -4.7, 0.2, false);
        }
        for (const t of [33, 85, 109, 141, 172]) {
            staa('prate', t - 0.7, -2.2, Math.PI / 2);
            staa('prate', t + 0.7, -2.2, -Math.PI / 2);
        }
        for (const [t, ut] of [
            [66, 12],
            [190, 12.4],
            [150, 11],
        ])
            staa('sitte', t + 0.6, ut, 0);
        for (const t of [51, 128, 202]) staa('feie', t, -6.4, 0, false);
        for (const t of [90, 164]) staa('vakt', t, -1, Math.PI);
        // Fiskebodene, med et tak av stripet duk.
        for (const t of KAIBODER) {
            const { x, z, r } = this.vedKaia(t, -1.5);
            if (!tom(x, z, 2)) continue;
            // Fronten vender inn mot byen.
            this.bod(d, 'fisk', x, z, Math.PI + r, '#53656f', KAIHOYDE);
            yield;
        }
    }
    /** Plasser som er tatt av lykter og ting langs gatene: x, z og radius. */
    private opptatt: [number, number, number][] = [];
    private glorieved: { x: number; y: number; z: number }[] = [];
    /** Pynten står i ruter, og tegnes bare når du er i nærheten. */
    private pyntruter = new Map<string, Bygg>();
    private pyntet: T.Mesh[] = [];
    private pynt(x: number, z: number) {
        const k = `${Math.floor(x / 34)},${Math.floor(z / 34)}`,
            b = this.pyntruter.get(k) ?? ny();
        this.pyntruter.set(k, b);
        return b;
    }
    private vegg(x: number, y: number, z: number, l: number, b: number, r: number, h: number) {
        this.vegger.push({
            x: x + BYMIDT.x,
            z: z + BYMIDT.z,
            hl: l / 2,
            hb: b / 2,
            r,
            y0: y - 0.5,
            y1: y + h,
        });
    }
    /** Retningen fra et punkt i gatekanten og ut mot midten av gata. */
    private motGata(x: number, z: number) {
        const e = 0.4,
            dx = tilGate(x - e, z) - tilGate(x + e, z),
            dz = tilGate(x, z - e) - tilGate(x, z + e);
        return Math.atan2(dx, dz);
    }
    /** Er det plass til en ting her, uten å stå i et hus, ei dør, ei gate eller en annen ting? */
    private ledig(x: number, z: number, r: number, gate: number, dor = 2.4) {
        return (
            utenfor(x, z) < -r - 1.5 &&
            tilGate(x, z) > gate &&
            elvFraByen(x, z) > 12 &&
            Math.hypot(x - TORG.x, z - TORG.z) > TORG.r + 3 &&
            vedParaden(x, z) > 7 &&
            Math.hypot(x - HOYDEN.x, z - HOYDEN.z) > HOYDEN.r + 11 &&
            [ARENA, DAMMEN, KLOKKENE, FLAMMENE].every(
                (c) => Math.hypot(x - c.x, z - c.z) > c.r + r + 1
            ) &&
            PLASSER.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + r) &&
            !this.opptatt.some(([a, c, q]) => Math.hypot(a - x, c - z) < q + r) &&
            !byhusene(elvFraByen).some((h) => {
                const dx = x - h.x,
                    dz = z - h.z,
                    c = Math.cos(h.r),
                    s = Math.sin(h.r),
                    p = dx * c - dz * s,
                    q = dx * s + dz * c;
                return (
                    (Math.abs(p) < h.l / 2 + r && Math.abs(q) < h.b / 2 + r) ||
                    Math.hypot(p, q - h.b / 2 - 1.5) < dor + r * 0.5
                );
            })
        );
    }
    /** Ting langs husveggene, snorer over gata, og folk som er i gang med noe. */
    private *gateliv(): Generator<void> {
        const r = lagTilfeldig(5150),
            { folk } = this.tjenester,
            nr: Partial<Record<Bydel, number>> = {},
            FOLK: Record<Bydel, Landsbyjobb['slag'][]> = {
                torget: ['prate', 'feie', 'prate'],
                krokene: ['feie', 'prate', 'prate', 'selge', 'prate'],
                hagene: ['feie', 'vakt', 'prate'],
                bryggene: ['prate', 'feie', 'selge', 'prate', 'prate'],
                smiene: ['smed', 'prate', 'smed', 'feie', 'prate'],
                hoyden: ['vakt', 'feie', 'prate', 'vakt', 'prate'],
            };
        for (const g of GATER)
            for (let i = 1; i < g.p.length; i++) {
                if (!g.hus) continue;
                const [a, b] = [g.p[i - 1], g.p[i]],
                    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
                    [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
                for (let s = 2; s < l - 1; s += 2.1) {
                    yield;
                    for (const v of [1, -1]) {
                        if (r() < 0.3) continue;
                        const ute = g.bred / 2 + 0.5,
                            x = a[0] + dx * s - dz * ute * v,
                            z = a[1] + dz * s + dx * ute * v,
                            id = bydelVed(x, z);
                        if (!id) continue;
                        const n = nr[id] ?? 0,
                            t = TING[id][n % TING[id].length],
                            r0 = t.l / 2;
                        // Tingen står mot veggen, så den trenger bare å gå klar av den i dybden.
                        if (
                            !this.ledig(x, z, 0.35, 0.1) ||
                            this.opptatt.some(
                                ([p, q, w]) => Math.hypot(p - x, q - z) < w + r0 + 0.3
                            )
                        )
                            continue;
                        nr[id] = n + 1;
                        const vend = Math.atan2(dz * v, -dx * v),
                            y = this.y(x, z),
                            m = ny();
                        t.lag(m, r);
                        this.pynt(x, z).del(m, x, y, z, vend);
                        this.vegg(x, y, z, t.l, t.b, vend, t.h);
                        this.opptatt.push([x, z, r0]);
                        // Hver tredje ting har noen ved siden av seg.
                        if (n % 3 === 1) {
                            const jobb = FOLK[id][Math.floor(n / 3) % FOLK[id].length],
                                fx = x + dz * v * 1.3,
                                fz = z - dx * v * 1.3,
                                sted = (q: number) => ({
                                    x: fx + dx * q + BYMIDT.x,
                                    z: fz + dz * q + BYMIDT.z,
                                });
                            if (folk.length > 130) continue;
                            if (jobb === 'prate') {
                                folk.push({ slag: 'prate', ...sted(-0.7), r: Math.atan2(dx, dz) });
                                folk.push({ slag: 'prate', ...sted(0.7), r: Math.atan2(-dx, -dz) });
                            } else
                                folk.push({
                                    slag: jobb,
                                    ...sted(0),
                                    // Smeden ser på arbeidet sitt. Andre ser ut mot gata.
                                    r: jobb === 'smed' ? vend + Math.PI : vend,
                                });
                        }
                    }
                }
                // Snorer på tvers, fra vegg til vegg.
                for (let s = 7; s < l - 5; s += 15) {
                    yield;
                    const x = a[0] + dx * s,
                        z = a[1] + dz * s,
                        id = bydelVed(x, z),
                        hus = byhusene(elvFraByen),
                        vegg = (v: number) => {
                            for (let u = g.bred / 2 + 0.6; u < g.bred / 2 + 3; u += 0.4) {
                                const px = x - dz * u * v,
                                    pz = z + dx * u * v;
                                if (
                                    hus.some((h) => {
                                        const ex = px - h.x,
                                            ez = pz - h.z,
                                            c = Math.cos(h.r),
                                            q = Math.sin(h.r);
                                        return (
                                            Math.abs(ex * c - ez * q) < h.l / 2 - 0.5 &&
                                            Math.abs(ex * q + ez * c) < h.b / 2
                                        );
                                    })
                                )
                                    return u - 0.3;
                            }
                            return 0;
                        },
                        [u, w] = [vegg(1), vegg(-1)];
                    if (
                        !id ||
                        id === 'torget' ||
                        !u ||
                        !w ||
                        HOYDEN.r + 12 > Math.hypot(x - HOYDEN.x, z - HOYDEN.z)
                    )
                        continue;
                    const y = this.y(x, z) + 5.6;
                    for (const [lx, ly, lz] of overGata(
                        this.pynt(x, z),
                        id,
                        [x - dz * u, y, z + dx * u],
                        [x + dz * w, y + 0.4, z - dx * w],
                        r
                    ))
                        this.glorieved.push({ x: lx, y: ly, z: lz });
                }
            }
    }
    /** Bak husene: hager, skjul og trær, så byen ikke bare er en rad med vegger. */
    private *bakgaardene(): Generator<void> {
        const r = lagTilfeldig(808);
        let nr = 0;
        for (const h of byhusene(elvFraByen)) {
            if (h.hoved || h.katedral || h.navn === 'Markedshallen') continue;
            yield;
            const s = Math.sin(h.r),
                c = Math.cos(h.r);
            for (const [p, q, rad] of [
                [0, -h.b / 2 - 3.2, 2.7],
                [h.l / 2 + 2.6, -1, 2.2],
            ]) {
                const x = h.x + p * c + q * s,
                    z = h.z - p * s + q * c,
                    id = bydelVed(x, z);
                if (!id || !this.ledig(x, z, rad, rad - 0.4)) continue;
                const y = this.y(x, z);
                // Der bakken er for bratt, ville halve hagen hengt i lufta.
                if (
                    [-2, 2].some(
                        (e) =>
                            Math.abs(this.y(x + e, z) - y) > 0.45 ||
                            Math.abs(this.y(x, z + e) - y) > 0.45
                    )
                )
                    continue;
                const m = ny();
                if (nr++ % 4 === 3) {
                    gardstre(m, id, r);
                    this.deler.get(id)!.b.del(m, x, y, z, r() * 6);
                    this.vegg(x, y, z, 0.6, 0.6, 0, 3);
                } else {
                    bakgaard(m, id, nr, r);
                    this.pynt(x, z).del(m, x, y, z, h.r + Math.PI);
                    if (nr % 3 === 1) this.vegg(x, y, z, 3.4, 2.6, h.r, 2.1);
                    else if (nr % 3 === 2) this.vegg(x + s * 0.8, y, z + c * 0.8, 4, 0.3, h.r, 2.2);
                }
                this.opptatt.push([x, z, rad]);
                break;
            }
        }
        // Resten av de åpne flekkene får trær.
        for (let i = 0, n = 0; i < 500 && n < 34; i++) {
            if (i % 8 === 0) yield;
            const x = -200 + r() * 400,
                z = -170 + r() * 350,
                id = bydelVed(x, z);
            if (!id || id === 'hagene' || !this.ledig(x, z, 2.2, 2)) continue;
            const m = ny(),
                y = this.y(x, z);
            gardstre(m, id, r);
            this.deler.get(id)!.b.del(m, x, y, z, r() * 6, 1 + r() * 0.35);
            this.vegg(x, y, z, 0.7, 0.7, 0, 3);
            this.opptatt.push([x, z, 3.5]);
            n++;
        }
    }
    /** Plassen rundt Varden: søyler, bed, brønner og de to steinvaktene. Det er den fineste plassen i byen. */
    private kongsplassen() {
        const d = this.deler.get('hoyden')!,
            { x: X, z: Z, r: R } = HOYDEN,
            y = this.y(X, Z),
            hus = byhusene(elvFraByen),
            vinkel = (a: number, b: number) =>
                Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))),
            paa = (a: number, q: number): [number, number] => [
                X + Math.sin(a) * q,
                Z + Math.cos(a) * q,
            ],
            fri = (x: number, z: number, r: number) =>
                !hus.some((h) => {
                    const ex = x - h.x,
                        ez = z - h.z,
                        c = Math.cos(h.r),
                        q = Math.sin(h.r);
                    const v = ex * q + ez * c;
                    return (
                        Math.abs(ex * c - ez * q) < h.l / 2 + r &&
                        Math.abs(v) < h.b / 2 + r + (v > 0 ? 3 : 0)
                    );
                }),
            trapp = (a: number, luft: number) => TRAPPER.some((t) => vinkel(a, t) < luft);
        // Søylene står i ring ytterst, med ild på toppen.
        const N = 22;
        for (let i = 0; i < N; i++) {
            const a = ((i + 0.5) / N) * Math.PI * 2,
                [x, z] = paa(a, R - 1.6);
            if (trapp(a, 0.13) || !fri(x, z, 1.2)) continue;
            const m = ny();
            vaktsoyle(m, i % 2 === 0);
            d.b.del(m, x, y, z, a + Math.PI);
            this.vegg(x, y, z, 1.3, 1.3, a, 5);
            this.glorieved.push({ x, y: y + 6, z });
            if (i % 3 === 0) this.lykter.push(new T.Vector3(x + BYMIDT.x, y + 5.9, z + BYMIDT.z));
        }
        // Mellom søylene og tårnet: bed og brønner annenhver gang.
        for (let i = 0; i < 8; i++) {
            const a = ((i + 0.5) / 8) * Math.PI * 2,
                [x, z] = paa(a, 21);
            if (trapp(a, 0.24) || !fri(x, z, 3.4)) continue;
            const m = ny();
            if (i % 2) {
                vardebronn(m);
                this.vegger.push({
                    x: x + BYMIDT.x,
                    z: z + BYMIDT.z,
                    hl: 3.1,
                    hb: 3.1,
                    r: 0,
                    y0: y - 0.5,
                    y1: y + 1,
                    rund: true,
                });
            } else {
                bed(m);
                this.vegg(x, y, z, 5.2, 2, a, 0.9);
            }
            d.b.del(m, x, y, z, a);
        }
        // Steinvaktene og to levende vakter ved trappa fra torget.
        for (const k of [-1, 1]) {
            const [x, z] = paa(k * 0.24, R - 4),
                m = ny();
            vaktstatue(m);
            d.b.del(m, x, y, z, k * 0.1, 1.15);
            this.vegg(x, y, z, 2.8, 2.8, k * 0.1, 6);
            this.glorieved.push({ x: x + 1.1, y: y + 5.6, z: z + 1.1 });
            for (const [a, q] of [
                [k * 0.16, R - 1],
                [k * 0.5, 9.5],
            ]) {
                const [fx, fz] = paa(a, q);
                this.tjenester.folk.push({
                    slag: 'vakt',
                    x: fx + BYMIDT.x,
                    z: fz + BYMIDT.z,
                    r: k * 0.1,
                });
            }
        }
        for (const a of [0.75, -0.8, 1.9]) {
            const [fx, fz] = paa(a, 15.5);
            for (const k of [-1, 1])
                this.tjenester.folk.push({
                    slag: 'prate',
                    x: fx + k * 0.7 + BYMIDT.x,
                    z: fz + BYMIDT.z,
                    r: (-k * Math.PI) / 2,
                });
        }
        // Flammen til lyktevaktene er lagt i gulvet, rett innenfor trappa.
        const [mx, mz] = paa(0, 21),
            g = ny(),
            flamme = (s: number, h: number, f: string) => {
                const p = [
                        [0, -3.4],
                        [1.1, -1.4],
                        [1.9, 0.6],
                        [1.3, 2.2],
                        [0, 2.8],
                        [-1.3, 2.2],
                        [-1.6, 0.8],
                        [-0.7, -0.9],
                    ],
                    o: number[] = [];
                for (let i = 0; i < p.length; i++) {
                    const [a, c] = [p[i], p[(i + 1) % p.length]];
                    o.push(0, h, 0.9 * s, c[0] * s, h, c[1] * s, a[0] * s, h, a[1] * s);
                }
                const q = new T.BufferGeometry();
                q.setAttribute('position', new T.Float32BufferAttribute(o, 3));
                q.computeVertexNormals();
                g.legg(q, f);
            };
        g.ror(4.6, 4.6, 0.1, 32, '#3f6a5e', 0, 0.03, 0).ror(
            4.25,
            4.25,
            0.1,
            32,
            '#c9bda8',
            0,
            0.045,
            0
        );
        flamme(1.1, 0.11, '#c9a24a');
        flamme(0.85, 0.125, '#f4ecd8');
        d.b.del(g, mx, y + 0.1, mz);
    }
    /** Jernlykter langs gatene. */
    private *gatelys(): Generator<void> {
        const satt: [number, number][] = [],
            hus = byhusene(elvFraByen),
            stolpe = (x: number, z: number) => {
                const b = bydelVed(x, z);
                if (
                    !b ||
                    utenfor(x, z) > -4 ||
                    satt.some(([a, c]) => Math.hypot(a - x, c - z) < 13)
                )
                    return;
                // Aldri foran ei dør.
                if (
                    hus.some(
                        (h) =>
                            Math.hypot(
                                h.x + Math.sin(h.r) * (h.b / 2 + 1.5) - x,
                                h.z + Math.cos(h.r) * (h.b / 2 + 1.5) - z
                            ) < 2.6
                    )
                )
                    return;
                satt.push([x, z]);
                const y = this.y(x, z),
                    v = this.motGata(x, z),
                    m = ny(),
                    c = Math.cos(v),
                    q = Math.sin(v);
                for (const [a, h, e] of lyktestolpe(m, b, satt.length)) {
                    const lx = x + a * c + e * q,
                        lz = z - a * q + e * c;
                    this.glorieved.push({ x: lx, y: y + h, z: lz });
                    if (a <= 0 || b !== 'hoyden')
                        this.lykter.push(new T.Vector3(lx + BYMIDT.x, y + h, lz + BYMIDT.z));
                }
                this.deler.get(b)!.b.del(m, x, y, z, v);
                this.vegg(x, y, z, 0.4, 0.4, v, 3.4);
                this.opptatt.push([x, z, 0.8]);
            };
        for (const g of GATER)
            for (let i = 1; i < g.p.length; i++) {
                const [a, b] = [g.p[i - 1], g.p[i]],
                    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
                    kant = g.bred / 2 - 0.3;
                yield;
                for (let s = 4, k = 0; s < l; s += 9, k++) {
                    const v = k % 2 ? 1 : -1,
                        x = a[0] + ((b[0] - a[0]) * s) / l - ((b[1] - a[1]) / l) * kant * v,
                        z = a[1] + ((b[1] - a[1]) * s) / l + ((b[0] - a[0]) / l) * kant * v;
                    if (Math.hypot(x - TORG.x, z - TORG.z) > TORG.r + 12 && vedParaden(x, z) > 7)
                        stolpe(x, z);
                }
            }
    }

    /* ---------- til skjermen ---------- */
    private modell(b: Bygg) {
        const g = blaastGlass(b.geo(0));
        undertak(g, 1e9);
        g.translate(BYMIDT.x, 0, BYMIDT.z);
        g.computeBoundingSphere();
        const m = new T.Mesh(g, this.mat);
        m.receiveShadow = true;
        // Ingen av dem vises før steg() har valgt hvilken.
        m.visible = false;
        this.s.ute.add(m);
        return m;
    }
    private *leggRuter(): Generator<void> {
        const alle: T.BufferGeometry[] = [];
        let fra = 0;
        for (const [navn, { hus, fjern, ytterst }] of this.ruter) {
            const enkel = this.modell(fjern),
                n = ytterst.punkter,
                start = fra,
                m = this.modell(ytterst);
            m.removeFromParent();
            alle.push(m.geometry);
            fra += n;
            this.avstand.push({
                fin: null,
                naerbygg: null,
                hus,
                enkel,
                ytterst: Uint32Array.from({ length: n }, (_, i) => start + i),
                lykt: navn.startsWith('hoved'),
            });
            yield;
        }
        this.ruter.clear();
        const g = mergeGeometries(alle)!;
        for (const q of alle) q.dispose();
        g.setIndex(new T.BufferAttribute(new Uint32Array(fra), 1).setUsage(T.DynamicDrawUsage));
        g.computeBoundingSphere();
        this.ytterst = new T.Mesh(g, this.mat);
        this.ytterst.receiveShadow = true;
        this.s.ute.add(this.ytterst);
        yield;
        for (const b of this.pyntruter.values()) {
            const m = this.modell(b);
            this.pyntet.push(m);
            yield;
        }
        this.pyntruter.clear();
    }
    /** Gatene. Bildene og stoffene er byens egne, og ryddes bort sammen med den. */
    private dekker: T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>[] = [];
    private *dekket(): Generator<void> {
        const flater = yield* gateflater((x, z) => this.y(x, z));
        for (const [id, g] of flater) {
            const stoff = gatestoff(yield* gatebilde(id));
            g.translate(BYMIDT.x, 0, BYMIDT.z);
            for (const bit of delOpp(g.toNonIndexed(), 90)) {
                const m = new T.Mesh(bit, stoff);
                bit.computeBoundingSphere();
                m.receiveShadow = true;
                this.s.ute.add(m);
                this.dekker.push(m);
            }
            g.dispose();
            yield;
        }
    }
    private legg(id: Bydel, d: Del) {
        const lys = ny();
        // Lyktene får fargen til bydelen, og gløder om natta.
        for (const q of d.lys) lys.boks(q.s, q.s * 1.3, q.s, '#ffffff', q.x, q.y, q.z);
        const f = new T.Color(ILDSKINN);
        for (const [b, glo, stor] of [
            [d.stor, false, true],
            [d.b, false, false],
            [lys, true, false],
        ] as const) {
            if (!b?.punkter) continue;
            const g = b.geo(0);
            if (glo) {
                const c = g.attributes.color as T.BufferAttribute,
                    t = g.attributes.tint as T.BufferAttribute;
                for (let i = 0; i < c.count; i++) {
                    c.setXYZ(i, f.r * 0.6, f.g * 0.6, f.b * 0.6);
                    t.setX(i, -2);
                }
            }
            // Ingen mose på det grå. Da ser vi formene og fargen på bydelen.
            undertak(g, 1e9);
            g.translate(BYMIDT.x, 0, BYMIDT.z);
            g.computeBoundingSphere();
            if (glo || !(stor && id === 'hoyden')) {
                const m = stor ? 64 : 48;
                for (const bit of glo ? [g] : delOpp(g, m)) {
                    const { position: p } = bit.attributes,
                        k = glo
                            ? 'lys'
                            : `${stor ? 'stor' : 'smaa'}${Math.floor(p.getX(0) / m)},${Math.floor(p.getZ(0) / m)}`;
                    (this.biter.get(k) ?? this.biter.set(k, []).get(k)!).push(bit);
                }
                continue;
            }
            for (const bit of delOpp(g, 64)) this.tarn.add(this.sett(bit, true));
        }
    }
    /** Biter av landet på tvers av bydelene, så hver bit er ett tegnekall. */
    private biter = new Map<string, T.BufferGeometry[]>();
    private sett(g: T.BufferGeometry, skygge: boolean) {
        const m = new T.Mesh(g, this.mat);
        g.computeBoundingSphere();
        m.castShadow = m.receiveShadow = skygge;
        if (skygge) this.skygger.add(m);
        this.s.ute.add(m);
        this.ting.push(m);
        return m;
    }
    private *leggBiter(): Generator<void> {
        for (const [k, l] of this.biter) {
            const g = l.length > 1 ? mergeGeometries(l)! : l[0];
            if (l.length > 1) for (const q of l) q.dispose();
            const m = this.sett(g, k !== 'lys');
            if (k.startsWith('smaa')) this.smaating.add(m);
            yield;
        }
        this.biter.clear();
    }
    /** Et mykt skinn rundt hver lykt om natta. Alle tegnes samlet. */
    private glorier() {
        const p: number[] = [],
            c: number[] = [];
        for (const q of this.lyktetorg.glo) {
            const f = new T.Color(q.f.slice(1));
            p.push(q.x + BYMIDT.x, q.y, q.z + BYMIDT.z);
            c.push(f.r * 0.9, f.g * 0.9, f.b * 0.9);
        }
        // Fargen i andre, så den holder seg sterk når lysene legges oppå hverandre.
        const f = new T.Color(ILDSKINN);
        f.multiply(f);
        for (const q of this.glorieved) {
            p.push(q.x + BYMIDT.x, q.y, q.z + BYMIDT.z);
            c.push(f.r, f.g, f.b);
        }
        for (const d of this.deler.values()) {
            for (const q of d.lys)
                if (q.s < 1) {
                    p.push(q.x + BYMIDT.x, q.y, q.z + BYMIDT.z);
                    c.push(f.r, f.g, f.b);
                }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
        const m = new T.Points(
            g,
            new T.PointsMaterial({
                size: 7,
                map: skinnbilde(1, 1, 1),
                vertexColors: true,
                transparent: true,
                depthWrite: false,
                blending: T.AdditiveBlending,
            })
        );
        this.s.ute.add(m);
        this.ting.push(m);
        return m;
    }
    /** Store, myke skinn rundt krona og lykta i porten. */
    private storskinn: T.Mesh[] = [];
    private storeSkinn() {
        for (const { p, s } of this.lyktetorg.store) {
            const m = new T.Mesh(new T.PlaneGeometry(s, s), lysstoff(skinnbilde(1, 0.55, 0.2)));
            m.position.copy(p);
            m.renderOrder = 3;
            this.s.ute.add(m);
            this.storskinn.push(m);
        }
    }
    /** Skinnet rundt Varden. Det synes gjennom tåka, så du ser byen langveisfra. */
    private lyset() {
        const m = new T.Mesh(new T.PlaneGeometry(1, 1), lysstoff(skinnbilde(1, 0.86, 0.6)));
        m.position.copy(this.toppen);
        m.renderOrder = 3;
        this.s.ute.add(m);
        return m;
    }
    private byggNaer(a: Nyby['avstand'][number]) {
        const b = (a.naerbygg ??= ny()),
            q = a.hus.shift();
        if (q) b.del((q.h.katedral ? katedral : lyktepynt)(q.h), q.h.x, q.gulv, q.h.z, q.h.r);
        if (a.hus.length) return;
        a.fin = this.modell(b);
        a.naerbygg = null;
    }
    steg(kam: T.Camera) {
        // Er du nesten framme, får byen mer av tida.
        const { x: X, z: Z } = this.s.jeg;
        // Har du kommet helt fram, må alt stå, så ingen vegger dukker opp rundt deg.
        const igjen = utenfor(X - BYMIDT.x, Z - BYMIDT.z);
        if (this.arbeid && !this.fortsett(igjen < 8 ? Infinity : igjen < 110 ? 12 : 6)) return;
        const { jeg, tavle, himmel } = this.s,
            m = this.skinn,
            d = m.position.distanceTo(kam.position);
        // Skumringen siger på når du nærmer deg muren. Klokka i landet går som før.
        himmel.kveld = jevn(-utenfor(jeg.x - BYMIDT.x, jeg.z - BYMIDT.z), -110, -28);
        this.lyktetorg.steg();
        for (const q of this.storskinn) {
            q.quaternion.copy(kam.quaternion);
            (q.material as T.MeshBasicMaterial).opacity = 0.15 + 0.5 * felles.natt.value;
        }
        m.quaternion.copy(kam.quaternion);
        // Litt større langt unna, så det fortsatt er et lys og ikke en prikk.
        m.scale.setScalar(26 + d * 0.05);
        (m.material as T.MeshBasicMaterial).opacity = 0.12 + 0.85 * felles.natt.value;
        this.glorie.visible = felles.natt.value > 0.02;
        (this.glorie.material as T.PointsMaterial).opacity = 0.8 * felles.natt.value;
        // Langveisfra ser du bare tårnet og lyset. Resten ligger bak disen og koster ingenting.
        const borte = Math.hypot(kam.position.x - BYMIDT.x, kam.position.z - BYMIDT.z) > 470;
        this.glorie.visible &&= !borte;
        // Mellom de høye lyktehusene ser du ikke de lave husene langt bak dem.
        const jx = jeg.x - BYMIDT.x,
            jz = jeg.z - BYMIDT.z,
            lukket = Math.hypot(jx - TORG.x, jz - TORG.z) < TORG.r || vedParaden(jx, jz) < 7;
        // Står du høyt, ser du over takene.
        const oppe = jeg.y > this.y(jx, jz) + 5 || kam.position.y > this.y(jx, jz) + 14,
            ute = utenfor(jx, jz);
        // Pynten på torget ser du fra torget, fra hovedgata, ovenfra og fra høydene utenfor. Ellers står husene i veien.
        this.lyktetorg.gruppe.visible =
            d < 520 &&
            (Math.hypot(jx - TORG.x, jz - TORG.z) < (tilKaikant(jx, jz).d < 25 ? 70 : 95) ||
                vedParaden(jx, jz) < 14 ||
                ute > 60 ||
                oppe);
        for (const t of this.ting) {
            if (this.skygger.has(t))
                t.castShadow = t.geometry.boundingSphere!.distanceToPoint(kam.position) < 45;
            if (this.tarn.has(t)) continue;
            if (this.smaating.has(t)) {
                t.visible =
                    !borte &&
                    t.geometry.boundingSphere!.distanceToPoint(kam.position) <
                        (oppe ? 120 : lukket ? 48 : 72);
                continue;
            }
            // Båter, boder og verksteder er små, og synes ikke langt unna.
            const b = (t.geometry.boundingSphere ??
                (t.geometry.computeBoundingSphere(), t.geometry.boundingSphere))!;
            const stort = b.radius > 12 || !t.position.lengthSq(),
                langt = stort ? 0 : t.position.distanceTo(kam.position);
            t.visible = !borte && langt < (oppe ? 130 : lukket ? 62 : 85);
            // Skyggen av en båt langt nede på kaia ser ingen.
            if (!stort) t.castShadow = langt < 32;
        }
        let valgt = '',
            bygd = false;
        for (const a of this.avstand) {
            const langt = a.enkel.geometry.boundingSphere!.distanceToPoint(kam.position);
            // Ett hus om gangen, så bildet ikke stopper opp.
            if (langt < 34 && !a.fin && !bygd) {
                bygd = true;
                this.byggNaer(a);
            }
            if (a.fin) a.fin.visible = langt < 7;
            a.enkel.visible = !a.fin?.visible && langt < (a.lykt ? 62 : 46);
            valgt +=
                a.fin?.visible || a.enkel.visible || langt > (lukket && !a.lykt ? 90 : 500)
                    ? '0'
                    : '1';
        }
        if (valgt !== this.ytterstNaa) {
            this.ytterstNaa = valgt;
            const ix = this.ytterst.geometry.index!;
            let n = 0;
            for (const [i, a] of this.avstand.entries())
                if (valgt[i] === '1') {
                    (ix.array as Uint32Array).set(a.ytterst, n);
                    n += a.ytterst.length;
                }
            ix.needsUpdate = true;
            this.ytterst.geometry.setDrawRange(0, n);
            this.ytterst.visible = n > 0;
        }
        for (const m of this.dekker)
            m.visible =
                !borte &&
                m.geometry.boundingSphere!.distanceToPoint(kam.position) < (oppe ? 260 : 95);
        for (const m of this.pyntet)
            m.visible =
                m.geometry.boundingSphere!.distanceToPoint(kam.position) < (lukket ? 22 : 48);
        for (const k of this.klynger) k.velg(kam);
        const b = bydelVed(jeg.x - BYMIDT.x, jeg.z - BYMIDT.z);
        if (b && b !== this.her) tavle.nyttSted(BYDELER[b].navn, 'Mørkvard');
        this.her = b ?? this.her;
    }
    dispose() {
        this.arbeid = null;
        for (const m of [
            ...this.ting,
            ...this.pyntet,
            ...this.avstand.flatMap((a) => (a.fin ? [a.fin, a.enkel] : [a.enkel])),
            ...(this.ytterst ? [this.ytterst] : []),
            ...this.storskinn,
            ...(this.skinn ? [this.skinn] : []),
        ]) {
            m.removeFromParent();
            m.geometry.dispose();
        }
        for (const m of this.dekker) {
            m.removeFromParent();
            m.geometry.dispose();
            m.material.map?.dispose();
            m.material.dispose();
        }
        for (const k of this.klynger) k.dispose();
        this.liv.dispose();
        this.lyktetorg?.dispose();
        this.s.himmel.kveld = 0;
    }
}
