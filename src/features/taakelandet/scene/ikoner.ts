// Bildene i sekken er de samme modellene som i verden, tegnet én gang til små bilder.

import * as T from 'three';
import { BYGGTING } from '../regler/teig';
import { REDSKAP, TING, VAAPEN, type Tingen } from '../regler/ting';
import { KLOSSER } from '../regler/klosser';
import { stoff } from './bygg';
import { figurdeler } from './folkdeler';
import { klossmodell, takgeo } from './klosser';
import { tingmodell } from './tingdeler';
import { modellen } from './steder';
import { modellnavn } from './teiger';

let ferdige: Record<string, string> | null = null;
export const ikoner = (): Record<string, string> => {
    if (ferdige) return ferdige;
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
    s.add(l, new T.HemisphereLight('#dfe8ff', '#8a6a7a', 1.7));
    /** Tegner én modell, eller flere oppå hverandre. */
    const ta = (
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
        ut[navn] = g.domElement.toDataURL('image/png');
        for (const m of gruppe) {
            s.remove(m);
            m.dispose();
        }
    };
    for (const t of Object.keys(TING) as Tingen[]) ta(t, tingmodell(t));
    const d = figurdeler();
    for (let i = 0; i < 3; i++) {
        ta(`oks${i}`, i ? d.oks : d.oks0, REDSKAP[i].metall, 0.35, Math.PI / 2, 0, 0.72);
        ta(`hakke${i}`, i ? d.hakke : d.hakke0, REDSKAP[i].metall, 0.35, Math.PI / 2, 0, 0.72);
    }
    ta('vaapen0', d.klubbe, '#ffffff', 0.5, Math.PI / 2, 0, 0.78);
    for (let i = 1; i < 4; i++)
        ta(`vaapen${i}`, i === 3 ? d.sverd3 : d.sverd, VAAPEN[i].metall, 0.9, Math.PI / 2, 0, 0.78);
    ta('klaer0', d.kropp, '#d2553d');
    ta('klaer1', [
        [d.kropp, '#a98a6c'],
        [d.vest1, '#ffffff'],
    ]);
    ta('klaer2', [
        [d.kropp, '#6d7f9c'],
        [d.vest2, '#ffffff'],
    ]);
    ta('sekk', d.ryggsekk, '#d3a468', 0, Math.PI + 0.5);
    ta('vinge', d.vinge, '#e2553d', 0.25, 0.5, 0.75);
    for (const b of BYGGTING) ta(`bygg:${b}`, modellen(modellnavn(b)), '#c8503a', 0, 0.45);
    for (const k of KLOSSER) {
        const rute = (i: number, j: number) => ({ t: 'tak' as const, i, j, h: 0, r: 0 });
        ta(
            `kloss:${k}`,
            k === 'tak'
                ? takgeo({ x: 0, z: 0 }, [rute(0, 0), rute(1, 0), rute(0, 1), rute(1, 1)])
                : klossmodell(k),
            '#c8503a',
            0,
            0.6
        );
    }
    mat.dispose();
    g.dispose();
    g.forceContextLoss();
    return (ferdige = ut);
};
