// Bildene i sekken er de samme modellene som i verden, tegnet én gang til små bilder.

import * as T from 'three';
import { BYGGTING } from '../regler/teig';
import { REDSKAP, TING, VAAPEN, type Tingen } from '../regler/ting';
import { KLOSSER } from '../regler/klosser';
import { figurdeler, tingmodell } from './modeller';
import { vingemodell } from '../apning';
import { stoff } from './bygg';
import { klossmodell, takgeo } from './klosser';
import { modellen } from './steder';
import { modellnavn } from './teiger';

let ferdige: Record<string, string> | null = null;
export const ikoner = (): Record<string, string> => {
    if (ferdige) return ferdige;
    const ut: Record<string, string> = {},
        S = 112,
        g = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    g.setSize(S, S, false);
    g.toneMapping = T.NeutralToneMapping;
    const s = new T.Scene(),
        k = new T.PerspectiveCamera(26, 1, 1, 200),
        l = new T.DirectionalLight('#fff2dc', 3.2),
        mat = stoff();
    s.fog = new T.FogExp2('#ffffff', 0);
    l.position.set(2.5, 4, 3);
    s.add(l, new T.HemisphereLight('#dfe8ff', '#8a6a7a', 1.7));
    const ta = (navn: string, geo: T.BufferGeometry, farge = '#ffffff', rz = 0, ry = -0.5) => {
        const m = new T.InstancedMesh(geo, mat, 1);
        geo.computeBoundingSphere();
        const b = geo.boundingSphere!,
            M = new T.Matrix4()
                .makeRotationFromEuler(new T.Euler(0, ry, rz))
                // Stort og langt unna, for ting tett på kameraet løses opp.
                .scale(new T.Vector3(9, 9, 9))
                .multiply(new T.Matrix4().makeTranslation(-b.center.x, -b.center.y, -b.center.z));
        m.setMatrixAt(0, M);
        m.setColorAt(0, new T.Color(farge));
        m.frustumCulled = false;
        s.add(m);
        const d = (9 * b.radius) / Math.sin((13 * Math.PI) / 180) / 1.08;
        k.position.set(0, d * 0.42, d * 0.92);
        k.lookAt(0, 0, 0);
        g.render(s, k);
        ut[navn] = g.domElement.toDataURL('image/png');
        s.remove(m);
        geo.dispose();
        m.dispose();
    };
    for (const t of Object.keys(TING) as Tingen[]) ta(t, tingmodell(t));
    const d = figurdeler();
    for (let i = 0; i < 3; i++) {
        ta(`oks${i}`, d.oks.clone(), REDSKAP[i].metall, 0.5, Math.PI / 2 + 0.35);
        ta(`hakke${i}`, d.hakke.clone(), REDSKAP[i].metall, 0.5, Math.PI / 2 + 0.35);
    }
    ta('vaapen0', d.klubbe.clone(), '#ffffff', 0.7, Math.PI / 2 + 0.3);
    for (let i = 1; i < 4; i++)
        ta(`vaapen${i}`, d.sverd.clone(), VAAPEN[i].metall, 0.7, Math.PI / 2 + 0.3);
    ta('klaer0', d.kropp.clone(), '#c8503a');
    ta('klaer1', d.kropp.clone(), '#a98a6c');
    ta('klaer2', d.kropp.clone(), '#aab4c6');
    ta('sekk', d.ryggsekk.clone(), '#c79a63', 0, Math.PI + 0.5);
    for (const b of BYGGTING) ta(`bygg:${b}`, modellen(modellnavn(b)).clone(), '#c8503a', 0, 0.45);
    for (const k of KLOSSER) {
        const rute = (i: number, j: number) => ({ t: 'tak' as const, i, j, h: 0, r: 0 });
        ta(
            `kloss:${k}`,
            k === 'tak'
                ? takgeo({ x: 0, z: 0 }, [rute(0, 0), rute(1, 0), rute(0, 1), rute(1, 1)])
                : klossmodell(k).clone(),
            '#c8503a',
            0,
            0.6
        );
    }
    ta('vinge', vingemodell(), '#ffffff', 0, -0.4);
    for (const q of Object.values(d)) q.dispose();
    mat.dispose();
    g.dispose();
    g.forceContextLoss();
    return (ferdige = ut);
};
