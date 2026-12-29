// Små bilder av alt i samlingen, til boka. De lages først når noen åpner den, og bare én gang.

import * as T from 'three';
import { SKATTER, type Spor } from '../regler/skatter';
import { felles } from './bygg';
import { Stas } from './stas';

const S = 160,
    M = 64,
    /** Stort og langt unna, for ting tett på kameraet løses opp. */
    STR = 9;
/** Hvilken vei tingen er vendt, og hvor mye bildet er lagt på skrå. */
const VRI: Record<Spor, [vri: number, skraa: number]> = {
    hatt: [0.42, 0],
    kappe: [0.4, 0],
    vinge: [0.35, 0],
    sekk: [0.45, 0],
    vaapen: [0.7, 0.75],
    folge: [0.4, 0],
    hilsen: [0.5, 0],
    bygg: [0.42, 0],
};
let ferdige: Promise<Record<string, string>> | null = null;
/** Nøkkelen er `id`. Gi bildet `filter: brightness(0)` for å vise det du ikke har, som en skygge. */
export const skattebilder = () => (ferdige ??= lag());

const lag = async () => {
    const ut: Record<string, string> = {},
        g = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }),
        s = new T.Scene(),
        k = new T.PerspectiveCamera(24, 1, 1, 200),
        sol = new T.DirectionalLight('#fff2dc', 3.1),
        stas = new Stas(s, true),
        maal = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    maal.canvas.width = maal.canvas.height = M;
    g.setSize(S, S, false);
    g.toneMapping = T.NeutralToneMapping;
    s.fog = new T.FogExp2('#ffffff', 0);
    sol.position.set(2.5, 4, 3);
    s.add(sol, new T.HemisphereLight('#dfe8ff', '#8a6a7a', 1.8));
    for (let i = 0; i < SKATTER.length; i++) {
        // Noen få om gangen, så spillet ikke hakker mens boka fylles.
        if (i % 6 === 0) await new Promise((r) => setTimeout(r, 0));
        const q = SKATTER[i],
            [vri, skraa] = VRI[q.spor],
            natt = felles.natt.value,
            tid = felles.tid.value;
        felles.natt.value = 0;
        felles.tid.value = 0.6;
        stas.tom();
        stas.utstilt(q, 0, 0, 0, vri, STR, 0.6);
        stas.ferdig();
        k.clearViewOffset();
        k.up.set(Math.sin(skraa), Math.cos(skraa), 0);
        // Vingene må sees ovenfra, ellers blir de bare en strek.
        if (q.spor === 'vinge') k.position.set(0, STR * 4.4, STR * 3.1);
        else k.position.set(0, STR * 1.6, STR * 5.1);
        k.lookAt(0, 0, 0);
        g.render(s, k);
        // Finn kantene av tingen, og ta bildet på nytt så den fyller ruta.
        maal.clearRect(0, 0, M, M);
        maal.drawImage(g.domElement, 0, 0, M, M);
        const p = maal.getImageData(0, 0, M, M).data;
        let [x0, y0, x1, y1] = [M, M, 0, 0];
        for (let n = 0; n < M * M; n++) {
            if (p[n * 4 + 3] < 20) continue;
            x0 = Math.min(x0, n % M);
            x1 = Math.max(x1, (n % M) + 1);
            y0 = Math.min(y0, Math.floor(n / M));
            y1 = Math.max(y1, Math.floor(n / M) + 1);
        }
        if (x1 > x0) {
            const b = Math.max(x1 - x0, y1 - y0) * 1.1;
            k.setViewOffset(M, M, (x0 + x1 - b) / 2, (y0 + y1 - b) / 2, b, b);
            g.render(s, k);
        }
        ut[q.id] = g.domElement.toDataURL('image/png');
        felles.natt.value = natt;
        felles.tid.value = tid;
    }
    stas.dispose();
    g.dispose();
    g.forceContextLoss();
    return ut;
};
