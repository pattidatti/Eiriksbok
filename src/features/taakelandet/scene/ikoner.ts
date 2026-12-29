// Bildene i sekken er de samme modellene som i verden, tegnet én gang til små bilder.

import * as T from 'three';
import { BYGGTING } from '../regler/teig';
import { METALL, REDSKAP, TING, VAAPEN, type Tingen, type Trinn } from '../regler/ting';
import { KLOSSER } from '../regler/klosser';
import { stoff } from './bygg';
import { prove, pust } from './forhaand';
import { figurdeler } from './folkdeler';
import { salform } from './salmodeller';
import { klossmodell, takgeo } from './klosser';
import { tingmodell } from './tingdeler';
import { modellen } from './steder';
import { modellnavn } from './teiger';

let ferdige: Promise<Record<string, string>> | null = null;
/** Tegner noen få om gangen, for de er mange, og spillet er alt i gang. */
export const ikoner = () => (ferdige ??= tegnAlle());
const tegnAlle = async () => {
    const ut: Record<string, string> = {},
        S = 128,
        g = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    g.setSize(S, S, false);
    g.toneMapping = T.NeutralToneMapping;
    const s = new T.Scene(),
        k = new T.PerspectiveCamera(26, 1, 1, 200),
        l = new T.DirectionalLight('#fff2dc', 3.2),
        mat = stoff({ side: T.DoubleSide });
    s.fog = new T.FogExp2('#ffffff', 0);
    l.position.set(2.5, 4, 3);
    s.add(l, new T.HemisphereLight('#dfe8ff', '#8a6a7a', 1.7), prove(mat));
    await g.compileAsync(s, k);
    // Bilder som er tegnet, men ikke gjort om til filer ennå.
    const paaVei: Promise<void>[] = [];
    let fra = performance.now();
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
            radius = kule.radius * 0.9,
            M = new T.Matrix4()
                .makeRotationAxis(new T.Vector3(0, 0.42, 0.92).normalize(), skraa)
                .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)))
                // Stort og langt unna, for ting tett på kameraet løses opp.
                .scale(new T.Vector3(9, 9, 9))
                .multiply(
                    new T.Matrix4().makeTranslation(-kule.center.x, -kule.center.y, -kule.center.z)
                ),
            gruppe = l.map(([q, f]) => {
                const m = new T.InstancedMesh(q, mat, 1);
                m.setMatrixAt(0, M);
                m.setColorAt(0, new T.Color(f));
                m.frustumCulled = false;
                s.add(m);
                return m;
            }),
            d = (9 * radius) / Math.sin((13 * Math.PI) / 180) / 1.08;
        k.position.set(0, d * 0.42, d * 0.92);
        k.lookAt(0, 0, 0);
        g.render(s, k);
        const c = document.createElement('canvas');
        c.width = c.height = S;
        c.getContext('2d')!.drawImage(g.domElement, 0, 0);
        paaVei.push(
            new Promise((klar) =>
                c.toBlob((b) => {
                    if (b) ut[navn] = URL.createObjectURL(b);
                    klar();
                })
            )
        );
        for (const m of gruppe) {
            s.remove(m);
            m.dispose();
        }
        if (performance.now() - fra < 6) return;
        await pust();
        fra = performance.now();
    };
    for (const t of Object.keys(TING) as Tingen[]) await ta(t, tingmodell(t));
    const d = figurdeler(),
        sekker: [string, string][] = [];
    for (let i = 1; i < 6; i++) {
        await ta(`oks${i}`, i > 1 ? d.oks : d.oks0, REDSKAP[i].metall, 0.35, Math.PI / 2, 0, 0.72);
        await ta(
            `hakke${i}`,
            i > 1 ? d.hakke : d.hakke0,
            REDSKAP[i].metall,
            0.35,
            Math.PI / 2,
            0,
            0.72
        );
    }
    await ta('vaapen1', d.klubbe, '#ffffff', 0.5, Math.PI / 2, 0, 0.78);
    for (let i = 2; i < 6; i++)
        await ta(
            `vaapen${i}`,
            i === 5 ? d.sverd3 : d.sverd,
            VAAPEN[i].metall,
            0.9,
            Math.PI / 2,
            0,
            0.78
        );
    await ta('klaer0', d.kropp, '#d2553d');
    await ta('klaer1', [
        [d.kropp, '#a98a6c'],
        [d.vest1, '#ffffff'],
    ]);
    for (let i = 2; i < 6; i++) {
        await ta(`klaer${i}`, [
            [d.kropp, '#6d7f9c'],
            [d.vest2, METALL[i]],
        ]);
        await ta(`hjelm${i}`, d.lue, METALL[i]);
        await ta(`skjold${i}`, tingmodell('gullskaal'), METALL[i]);
    }
    await ta('hjelm1', d.lue, '#a9713f');
    await ta('skjold1', tingmodell('gullskaal'), '#a87443');
    await ta('sekk', d.ryggsekk, '#d3a468', 0, Math.PI + 0.5);
    ['#b9cf78', '#c08a55', '#a9713f', '#7d4a2c'].forEach(
        (f, i) => void sekker.push([`sekk${i + 1}`, f])
    );
    for (const [navn, f] of sekker) await ta(navn, d.ryggsekk, f, 0, Math.PI + 0.5);
    for (let i = 1; i <= 5; i++)
        await ta(`sal${i}`, salform('hest', i as Trinn, 1), '#c8503a', 0, 0.9, 0.12);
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
    // Til de har fått sine egne tegninger.
    for (const [n, som] of [
        ['tegn:folk', 'bygg:banner'],
        ['tegn:baat', 'kloss:gulv'],
        ['tegn:rang', 'bygg:banner'],
        ['tegn:ri', 'sal1'],
        ['tegn:rev', 'skinn'],
    ])
        ut[n] ??= ut[som];
    mat.dispose();
    g.dispose();
    g.forceContextLoss();
    return ut;
};
