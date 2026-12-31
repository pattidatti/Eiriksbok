// Teigene i scenen: skiltet, stolpene, det som er bygd, plantene som vokser, og det du holder på å sette ned.

import { benkild } from './ild';
import * as T from 'three';
import { bakke } from '../regler/kart';
import { klem } from '../regler/tall';
import { BYGG, TEIGSIDE, type Bygd, type Byggting, type Teig } from '../regler/teig';
import { Mange, bladstoff, kvalitet, rent, stoff } from './bygg';
import type { Sone, Vegg } from './by';
import { kaal } from './vekster';
import { fjern, modellen, settUt, type Plassering } from './steder';
import type { Nabo } from '../regler/naboer';

const FARGE = ['#3f7fa8', '#c8503a', '#5f9a63', '#8a63b8', '#ffcf5a'];
const LEDIG = '#ffcf5a';
/** En stolpe i hvert hjørne av tomta. */
const hjornene = (t: { x: number; z: number }, c: string): Plassering[] =>
    [
        [-1, -1, 0],
        [1, -1, 1.57],
        [1, 1, 3.14],
        [-1, 1, 4.71],
    ].map(([a, b, r]) => ({
        m: 'stolpe',
        x: t.x + (a * TEIGSIDE) / 2,
        z: t.z + (b * TEIGSIDE) / 2,
        r,
        c,
    }));
/** Hytta og huset er de samme som i byen. */
export const modellnavn = (t: Byggting) => (t === 'hytte' ? 'lite' : t === 'hus' ? 'hoyt' : t);
/** Åkeren er moden etter så mange dager. */
export const MODEN = 0.4;
/** `inne` er møblene i husene til dem som bor fast der. De synes ikke utenfra. */
type Synlig = { t: Teig; g: T.Group; inne: T.Group | null; nokkel: string };

export class Teiger {
    readonly vegger: Vegg[] = [];
    readonly soner: (Sone & { teig: Teig; nr?: number; y?: number })[] = [];
    readonly lykter: T.Vector3[] = [];
    readonly baal: T.Vector3[] = [];
    private synlige: Synlig[] = [];
    private til: T.Object3D;
    private mat = stoff({}, 'mobel');
    private planter: Mange;
    private spokelse: T.Mesh;
    private ring: T.LineLoop;
    private ledige: T.Group | null = null;
    constructor(til: T.Object3D) {
        this.til = til;
        this.planter = new Mange(til, kaal(kvalitet.hoy), 400, bladstoff(kvalitet.hoy));
        this.spokelse = new T.Mesh(
            new T.BufferGeometry(),
            rent({ color: '#8effa0', transparent: true, opacity: 0.5, depthWrite: false })
        );
        this.spokelse.visible = false;
        this.ring = new T.LineLoop(
            new T.BufferGeometry(),
            new T.LineBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0.8 })
        );
        this.ring.visible = false;
        this.ring.frustumCulled = false;
        til.add(this.spokelse, this.ring);
    }
    get naere() {
        return this.synlige.map((q) => q.t);
    }
    /** Kalles når en teig er ny, endret eller har kommet i nærheten. */
    vis(alle: Teig[], x: number, z: number) {
        let nytt = false;
        const naer = alle.filter((t) => Math.hypot(t.x - x, t.z - z) < 520);
        for (const s of this.synlige.filter((q) => !naer.includes(q.t))) {
            fjern(s.g);
            fjern(s.inne);
            nytt = true;
        }
        this.synlige = this.synlige.filter((q) => naer.includes(q.t));
        for (const t of naer) {
            const k = t.bygg.map((b) => `${b.t}${b.x},${b.z},${b.r},${b.y}`).join(';');
            const s = this.synlige.find((q) => q.t === t);
            if (s?.nokkel === k) continue;
            if (s) {
                fjern(s.g);
                fjern(s.inne);
            }
            const ny = { ...this.bygg(t), nokkel: k };
            this.til.add(ny.g);
            if (ny.inne) this.til.add(ny.inne);
            if (s) Object.assign(s, ny);
            else this.synlige.push({ t, ...ny });
            nytt = true;
        }
        // Møbler og benker er for små til å synes langt unna.
        for (const { t, g, inne } of this.synlige) {
            const d = Math.hypot(t.x - x, t.z - z);
            g.visible = d < 130;
            if (inne) inne.visible = d < 26;
        }
        if (nytt) this.regnUt();
        return nytt;
    }
    private bygg(t: Teig) {
        const c = FARGE[Math.abs(t.x + t.z) % FARGE.length],
            l: Plassering[] = [{ m: 'skilt', ...skiltet(t), c }];
        const { pynt = [], murt } = t as Partial<Nabo>;
        if (!murt) l.push(...hjornene(t, c));
        const inne: Plassering[] = [];
        for (const b of t.bygg)
            ('fast' in t && b.y !== undefined ? inne : l).push({
                m: modellnavn(b.t),
                x: b.x,
                z: b.z,
                y: b.y,
                r: b.r,
                c,
            });
        // Bannerne henger ute og synes langt unna. Resten av det som står på et gulv, er inne.
        for (const q of pynt)
            (q.y !== undefined && q.m !== 'banner' ? inne : l).push({
                ...q,
                c: q.m === 'banner' ? c : undefined,
            });
        return { g: settUt(l, this.mat), inne: inne.length ? settUt(inne, this.mat) : null };
    }
    /** Det du støter borti på en teig: møbler, benker og gjerder. */
    former(t: Teig): Vegg[] {
        const ut: Vegg[] = [];
        for (const { x, z, r, y = bakke(x, z), mal } of (t as Partial<Nabo>).pynt ?? [])
            if (mal)
                ut.push({ x, z, r, hl: mal[0] / 2, hb: mal[1] / 2, y0: y - 0.5, y1: y + mal[2] });
        for (const b of t.bygg) {
            const v = BYGG[b.t],
                y = b.y ?? bakke(b.x, b.z);
            if (b.t === 'port')
                for (const q of [-1, 1])
                    ut.push({
                        x: b.x + Math.cos(b.r) * q * 2.15,
                        z: b.z - Math.sin(b.r) * q * 2.15,
                        hl: 0.6,
                        hb: 0.75,
                        r: b.r,
                        y0: y - 1,
                        y1: y + v.h,
                    });
            else if (v.h)
                ut.push({
                    x: b.x,
                    z: b.z,
                    hl: v.l / 2 - 0.05,
                    hb: v.b / 2 - 0.05,
                    r: b.r,
                    y0: y - 1,
                    y1: y + v.h,
                });
        }
        return ut;
    }
    private regnUt() {
        this.vegger.length = this.soner.length = this.lykter.length = this.baal.length = 0;
        for (const { t } of this.synlige) {
            const s = skiltet(t);
            this.vegger.push({ x: s.x, z: s.z, hl: 1, hb: 0.15, r: s.r });
            this.soner.push({ slag: 'teig', x: s.x, z: s.z, r: 2.4, teig: t });
            t.bygg.forEach((b, nr) => {
                const v = BYGG[b.t],
                    foran = (d: number) => ({
                        x: b.x + Math.sin(b.r) * d,
                        z: b.z + Math.cos(b.r) * d,
                    }),
                    y = b.y ?? bakke(b.x, b.z);
                if (v.benk) {
                    this.soner.push({
                        slag: 'benk',
                        benk: v.benk,
                        ...foran(1.9),
                        r: 2,
                        teig: t,
                        y,
                    });
                    if (v.benk !== 'arbeidsbenk')
                        this.baal.push(benkild(v.benk!, b.x, y, b.z, b.r));
                }
                if (b.t === 'kiste')
                    this.soner.push({ slag: 'kiste', ...foran(1), r: 1.9, teig: t, y });
                if (b.t === 'aaker')
                    this.soner.push({ slag: 'teig', x: b.x, z: b.z, r: 2.6, teig: t, nr });
                if (b.t === 'lykt') this.lykter.push(new T.Vector3(b.x, y + 2.9, b.z));
                if (b.t === 'lyktetre') this.lykter.push(new T.Vector3(b.x, y + 2.3, b.z));
            });
        }
    }
    /** `dag` er verdens dag, så åkeren vokser også når du er borte. */
    tegn(dag: number) {
        this.planter.tom();
        for (const { t, g } of this.synlige)
            for (const b of t.bygg) {
                if (b.t !== 'aaker' || !g.visible) continue;
                const v = klem((dag - (b.tid ?? 0)) / MODEN, 0.12, 1),
                    c = Math.cos(b.r),
                    s = Math.sin(b.r);
                for (let i = 0; i < 20; i++) {
                    const l = -1.5 + (i % 5) * 0.75,
                        d = -1.02 + Math.floor(i / 5) * 0.68,
                        x = b.x + l * c + d * s,
                        z = b.z - l * s + d * c;
                    this.planter.legg(
                        x,
                        (b.y ?? bakke(b.x, b.z)) + 0.24,
                        z,
                        i * 1.3,
                        v * (0.85 + (i % 3) * 0.12)
                    );
                }
            }
        this.planter.ferdig();
    }
    /** Det du er i ferd med å sette ned, grønt hvis det går. */
    skygge(b: Bygd | null, ok = true) {
        this.spokelse.visible = !!b;
        if (!b) return;
        this.spokelse.geometry = modellen(modellnavn(b.t));
        this.spokelse.position.set(b.x, (b.y ?? bakke(b.x, b.z)) + 0.03, b.z);
        this.spokelse.rotation.y = b.r;
        (this.spokelse.material as T.MeshBasicMaterial).color.set(ok ? '#8effa0' : '#ff7a7a');
    }
    /** Skiltene og stolpene på tomtene som er ledige. Bare den som skal velge tomt, ser dem. */
    visLedige(l: { x: number; z: number }[]) {
        fjern(this.ledige);
        this.ledige = l.length
            ? settUt(
                  l.flatMap((t) => [
                      { m: 'skilt', ...skiltet(t), c: LEDIG },
                      ...hjornene(t, LEDIG),
                  ]),
                  this.mat
              )
            : null;
        if (this.ledige) this.til.add(this.ledige);
    }
    /** Kanten av en ledig tomt du står på, tegnet på bakken. */
    kant(t: { x: number; z: number } | null) {
        this.ring.visible = !!t;
        if (!t) return;
        const p: number[] = [],
            h = TEIGSIDE / 2;
        for (let i = 0; i < 48; i++) {
            const s = Math.floor(i / 12),
                k = ((i % 12) / 12) * 2 - 1,
                [a, b] = [
                    [k, -1],
                    [1, k],
                    [-k, 1],
                    [-1, -k],
                ][s],
                x = t.x + a * h,
                z = t.z + b * h;
            p.push(x, bakke(x, z) + 0.35, z);
        }
        this.ring.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        (this.ring.material as T.LineBasicMaterial).color.set('#d8ffb0');
    }
    dispose() {
        fjern(this.ledige);
        for (const s of this.synlige) {
            fjern(s.g);
            fjern(s.inne);
        }
        this.mat.dispose();
        this.planter.m.geometry.dispose();
        (this.spokelse.material as T.Material).dispose();
        this.ring.geometry.dispose();
        (this.ring.material as T.Material).dispose();
    }
}
/** Skiltet står midt på den siden som vender mot byen. */
export const skiltet = (t: { x: number; z: number; skilt?: Nabo['skilt'] }) => {
    if (t.skilt) return t.skilt;
    const h = TEIGSIDE / 2,
        x = Math.abs(t.x) > Math.abs(t.z);
    return x
        ? { x: t.x - Math.sign(t.x) * h, z: t.z, r: t.x > 0 ? -Math.PI / 2 : Math.PI / 2 }
        : { x: t.x, z: t.z - Math.sign(t.z || 1) * h, r: t.z > 0 ? Math.PI : 0 };
};
