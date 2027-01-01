// Bildene i sekken er de samme modellene som i verden, tegnet én gang til små bilder.

import { VAAPENDELER } from './vaapen';
import * as T from 'three';
import { BYGGTING } from '../regler/teig';
import { TING, toppen, type Tingen, type Trinn } from '../regler/ting';
import { PLASSER, type Utstyrsplass } from '../regler/neste';
import { KLOSSER } from '../regler/klosser';
import { stoff } from './bygg';
import { prove, pust } from './forhaand';
import { figurdeler } from './folkdeler';
import { rideform } from './ridedyrmodeller';
import { salform } from './salmodeller';
import { STILER } from './stiler';
import { klossmodell, takgeo } from './klosser';
import { tingmodell } from './tingdeler';
import { Stas, type Stasdel } from './stas';
import { stasform } from './stasdeler';
import { modellen } from './steder';
import { FORMELBILDER } from '../drakt/formelbilde';
import { tegnmodeller } from './tegnikoner';
import { modellnavn } from './teiger';

type Ikoner = Record<string, string>;
/** Spisse ting har mye luft rundt seg. De tegnes litt større. */
const TRANG: Record<string, number> = {
    'tegn:baat': 0.72,
    hjelm5: 0.72,
    skjold5: 0.68,
    barre: 1.02,
    jernbarre: 1.02,
    skjold4: 0.78,
    sekk4: 0.78,
};
/** Fargen på kjolen under brynja i bildene. */
/** Hvor mye tingen er snudd på bildet, når den ikke ser best ut på skrå fra venstre. */
const VRIDD: Partial<Record<Utstyrsplass, number>> = {
    sekk: Math.PI + 0.5,
    skjold: 0.42,
    kappe: Math.PI + 0.5,
    hansker: 0.2,
    bukser: -0.25,
};
/** Delene som er med på bildet av en ting. Skuldre og støvler er det alltid to av. */
const utstyrsdeler = (slag: Utstyrsplass, n: number): [Stasdel, T.Matrix4][] => {
    const M = STILER.hogd.maal,
        par = (del: string, x: number, y: number, snu: boolean) =>
            [1, -1].map((s): [Stasdel, T.Matrix4] => [
                del as Stasdel,
                new T.Matrix4().makeRotationY(snu && s < 0 ? Math.PI : 0).setPosition(s * x, y, 0),
            ]),
        en = (del: string): [Stasdel, T.Matrix4][] => [[del as Stasdel, new T.Matrix4()]];
    if (slag === 'klaer') return en(`brynje${n}`);
    if (slag === 'skuldre') return par(`skulder${n}`, M.skX * 0.75, 0, true);
    if (slag === 'stovler') return par(`stovel${n}`, 0.13, 0, false);
    if (slag === 'hansker') return en(`vott${n}`);
    if (slag === 'bukser')
        return [...en(`bukse${n}`), ...(n > 1 ? par(`leggskinne${n}`, 0.095, -0.3, false) : [])];
    return en(slag + n);
};
const KJOLE = new T.Color('#c8503a');
const ut: Ikoner = { ...FORMELBILDER };
let ferdige: Promise<void> | null = null;
/**
 * Tegner noen få om gangen, for de er mange, og spillet er alt i gang. `vis` får bildene i to
 * omganger: først det du trenger med en gang, og så utstyret.
 */
export const ikoner = async (vis: (l: Ikoner) => void) => {
    lyttere.add(vis);
    await (ferdige ??= tegnAlle());
    lyttere.delete(vis);
    vis({ ...ut });
};
const lyttere = new Set<(l: Ikoner) => void>();
const tegnAlle = async () => {
    const paaVei: Promise<void>[] = [],
        S = 128,
        g = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    g.setSize(S, S, false);
    g.toneMapping = T.NeutralToneMapping;
    g.toneMappingExposure = 1.35;
    const s = new T.Scene(),
        k = new T.PerspectiveCamera(26, 1, 1, 200),
        l = new T.DirectionalLight('#fff2dc', 3.2),
        mat = stoff({ side: T.DoubleSide });
    s.fog = new T.FogExp2('#ffffff', 0);
    l.position.set(2.5, 4, 3);
    s.add(l, new T.HemisphereLight('#dfe8ff', '#8a6a7a', 1.7), prove(mat));
    await g.compileAsync(s, k);
    let fra = performance.now();
    /** Ett bilde av det som står i rommet nå, `radius` stort. Et nytt pust hver gang det har gått litt tid. */
    const knips = async (navn: string, radius: number) => {
        const d = (9 * radius) / Math.sin((13 * Math.PI) / 180) / 1.08;
        k.position.set(0, d * 0.42, d * 0.92);
        k.lookAt(0, 0, 0);
        g.render(s, k);
        const c = document.createElement('canvas');
        c.width = c.height = S;
        c.getContext('2d')!.drawImage(g.domElement, 0, 0);
        // Tegnet nå, men gjort om til en fil litt etter.
        paaVei.push(
            new Promise((klar) =>
                c.toBlob((b) => {
                    if (b) ut[navn] = URL.createObjectURL(b);
                    klar();
                })
            )
        );
        if (performance.now() - fra < 6) return;
        await pust();
        fra = performance.now();
    };
    /** Stort og langt unna, for ting tett på kameraet løses opp. Midten av tingen havner i midten av bildet. */
    const vendt = (kule: T.Sphere, skraa: number, vri: T.Matrix4) =>
        new T.Matrix4()
            .makeRotationAxis(new T.Vector3(0, 0.42, 0.92).normalize(), skraa)
            .multiply(vri)
            .scale(new T.Vector3(9, 9, 9))
            .multiply(new T.Matrix4().makeTranslation(kule.center.clone().negate()));
    /** Tegner én modell, eller flere oppå hverandre. */
    const ta = async (
        navn: string,
        deler: T.BufferGeometry | [T.BufferGeometry, string][],
        farge = '#ffffff',
        rz = 0,
        ry = -0.5,
        rx = 0,
        /** Lange ting ligger på skrå fra hjørne til hjørne, så de fyller bildet. */
        skraa = 0
    ) => {
        const l = Array.isArray(deler) ? deler : ([[deler, farge]] as [T.BufferGeometry, string][]),
            boks = new T.Box3();
        for (const [q] of l) {
            q.computeBoundingBox();
            boks.union(q.boundingBox!);
        }
        const kule = boks.getBoundingSphere(new T.Sphere()),
            M = vendt(kule, skraa, new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))),
            gruppe = l.map(([q, f]) => {
                const m = new T.InstancedMesh(q, mat, 1);
                m.setMatrixAt(0, M);
                m.setColorAt(0, new T.Color(f));
                m.frustumCulled = false;
                s.add(m);
                return m;
            }),
            klar = knips(navn, kule.radius * (TRANG[navn] ?? 0.9));
        for (const m of gruppe) {
            s.remove(m);
            m.dispose();
        }
        await klar;
    };
    for (const [navn, deler, ry, rx] of tegnmodeller()) await ta(navn, deler, '#ffffff', 0, ry, rx);
    for (const t of Object.keys(TING) as Tingen[])
        // Barrene vris mer, så endene viser at det er tre støpte stykker.
        await ta(t, tingmodell(t), '#ffffff', 0, t === 'barre' || t === 'jernbarre' ? -0.75 : -0.5);
    await ta('pil', VAAPENDELER.pil0().geo(), '#ffffff', 0, Math.PI / 2, 0, -0.72);
    const d = figurdeler();
    await ta('klaer0', STILER.hogd.del('kropp'), '#d2553d');
    await ta('tegn:stang', d.stang, '#ffffff', 0.5, Math.PI / 2, 0, 0.78);
    for (let i = 1; i <= 5; i++)
        await ta(`sal${i}`, salform('hest', i as Trinn, 1), '#c8503a', 0, 0.9, 0.12);
    await ta('tegn:rev', rideform('rev', 0.6), '#ffffff', 0, 0.8);
    await ta('vinge', d.vinge, '#e2553d', 0.25, 0.5, 0.75);
    for (const b of BYGGTING) await ta(`bygg:${b}`, modellen(modellnavn(b)), '#c8503a', 0, 0.45);
    for (const k of KLOSSER) {
        const rute = (i: number, j: number) => ({ t: 'tak' as const, i, j, h: 0, r: 0 });
        await ta(
            `kloss:${k}`,
            k === 'tak'
                ? takgeo({ x: 0, z: 0 }, [rute(0, 0), rute(1, 0), rute(0, 1), rute(1, 1)])
                : klossmodell(k),
            '#c8503a',
            0,
            0.6
        );
    }
    await Promise.all(paaVei);
    for (const f of lyttere) f({ ...ut });

    // Utstyret er laget av det samme som på figuren, med metall som speiler og glør som lyser.
    const stas = new Stas(s, true);
    // Metallet trenger sitt eget program. Det lages mens spillet går videre.
    stas.tom();
    stas.legg('vaapen1', new T.Matrix4());
    stas.ferdig();
    await g.compileAsync(s, k);
    for (const slag of PLASSER)
        for (let n = 1; n <= toppen(slag); n++) {
            const lange =
                    slag === 'vaapen' ||
                    slag === 'tohand' ||
                    slag === 'bue' ||
                    slag === 'oks' ||
                    slag === 'hakke',
                deler = utstyrsdeler(slag, n),
                boks = new T.Box3();
            for (const [q, m] of deler) {
                const f = stasform(q, 0);
                f.computeBoundingBox();
                boks.union(f.boundingBox!.clone().applyMatrix4(m));
            }
            const kule = boks.getBoundingSphere(new T.Sphere()),
                vri = lange
                    ? // Skaftet opp, eggen til siden, og alt på skrå fra hjørne til hjørne.
                      new T.Matrix4()
                          .makeRotationY(slag === 'vaapen' || slag === 'tohand' ? -1.15 : -1.25)
                          .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2))
                    : new T.Matrix4().makeRotationY(VRIDD[slag] ?? -0.42),
                M = vendt(kule, lange ? -0.72 : 0, vri);
            stas.tom();
            for (const [q, m] of deler) stas.legg(q, m.clone().premultiply(M), 0, KJOLE);
            stas.ferdig();
            await knips(slag + n, kule.radius * (TRANG[slag + n] ?? 0.84));
        }
    ut.sekk = ut.sekk3;
    await Promise.all(paaVei);
    stas.dispose();
    mat.dispose();
    g.dispose();
    g.forceContextLoss();
};
