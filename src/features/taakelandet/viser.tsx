// Pila mot målet og pusten rundt eleven. Tegnes rett på siden, for de flytter seg hele tida.

import { useEffect, useRef } from 'react';
import * as T from 'three';
import { bildeAv } from './drakt/bildevalg';
import { Tegn } from './drakt/tegn';
import { peilingen } from './maalene';
import type { Spill } from './spill';

const V = new T.Vector3();
type Kort = { v: number; h: number; t: number; b: number };
/** Alt som er tekst eller knapper. Pila legger seg aldri oppå det. */
const TEKSTENE = [
    '.taake-liv.framme',
    '.taake-skilt.framme',
    '.taake-maal .rundel',
    '.taake-maal.ute .tekst',
    '.taake-maal .flere',
    '.taake-kompass',
    '.taake-knapper',
    '.taake-folge > *',
    '.taake-sted',
    '.taake-niva',
    '.taake-varsler > *',
    '.taake-bruk',
    '.taake-vink',
    '.taake-tips',
    '.taake-belte',
    '.taake-spak',
].join();
const kortene = (hud: Element, flate: Element): Kort[] => {
    const o = flate.getBoundingClientRect();
    // Knappene under tommelen er ett felt. Mellom dem så pila ut som en knapp til.
    const k = [...hud.querySelectorAll('.taake-trykk')].map((el) => el.getBoundingClientRect()),
        min = (f: (r: DOMRect) => number) => Math.min(...k.map(f)),
        maks = (f: (r: DOMRect) => number) => Math.max(...k.map(f)),
        klynge = k.length
            ? [
                  new DOMRect(
                      min((r) => r.left),
                      min((r) => r.top),
                      maks((r) => r.right) - min((r) => r.left),
                      maks((r) => r.bottom) - min((r) => r.top)
                  ),
              ]
            : [];
    return [...hud.querySelectorAll(TEKSTENE)]
        .map((el) => el.getBoundingClientRect())
        .concat(klynge)
        .filter((r) => r.width > 0 && r.height > 0)
        .map((r) => ({
            v: r.left - o.left - 30,
            h: r.right - o.left + 30,
            // Under bobla står det hvor langt det er.
            t: r.top - o.top - 48,
            b: r.bottom - o.top + 32,
        }));
};
/** Flytter pila ut av kortene: korteste vei opp, ned eller til siden som er ledig. */
const vik = (x: number, y: number, kort: Kort[], b: number, h: number): [number, number] => {
    const treffer = (X: number, Y: number) =>
        kort.find((k) => X > k.v && X < k.h && Y > k.t && Y < k.b);
    if (!treffer(x, y)) return [x, y];
    let best: [number, number] = [x, y],
        kortest = 1e9;
    // Kantene på kortene er de eneste stedene det kan bli ledig.
    for (const X of [x, ...kort.flatMap((k) => [k.v, k.h])])
        for (const Y of [y, ...kort.flatMap((k) => [k.t, k.b])]) {
            const d = Math.hypot(X - x, Y - y);
            if (d >= kortest || X < 34 || X > b - 34 || Y < 34 || Y > h - 50 || treffer(X, Y))
                continue;
            kortest = d;
            best = [X, Y];
        }
    return best;
};

export const Viser = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const boble = useRef<HTMLDivElement>(null),
        pil = useRef<HTMLElement>(null),
        bilde = useRef<HTMLImageElement>(null),
        langt = useRef<HTMLSpanElement>(null),
        pust = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let r = 0,
            sist = '',
            syn = 0,
            lest = 0,
            opptatt: Kort[] = [],
            // Der merket hører til, og hvor langt unna det står nå. Må det vike for noe, glir det dit.
            hjem: [number, number, boolean] | null = null,
            vek: [number, number] = [0, 0],
            for_ = performance.now();
        const l = () => {
            r = requestAnimationFrame(l);
            const naa = performance.now(),
                dt = Math.min(0.1, (naa - for_) / 1000);
            for_ = naa;
            const el = s.tegner.domElement,
                b = el.clientWidth,
                h = el.clientHeight,
                p =
                    s.tavle.s.vindu === 'speil' || s.bygging.valgt || s.tavle.s.sjef
                        ? null
                        : peilingen(s),
                B = boble.current,
                j = s.jeg;
            s.lapper.pila = null;
            s.lapper.maal = p?.til ?? null;
            if (!p) hjem = null;
            if (B) {
                B.style.display = p ? '' : 'none';
                B.classList.toggle('feil', !!p?.feil);
                if (p) {
                    if (p.ikon !== sist && bilde.current) {
                        sist = p.ikon;
                        const adresse = bildeAv(ikon, p.ikon);
                        B.classList.toggle('merke', !adresse);
                        B.classList.toggle('skilt', !ikon[p.ikon] && !!adresse);
                        bilde.current.src = adresse ?? '';
                    }
                    const d = Math.hypot(p.x - j.x, p.z - j.z),
                        igjen = d + (p.videre ?? 0);
                    V.set(p.x, d > 60 ? Math.max(p.y, j.y - d * 0.05) : p.y, p.z).project(
                        s.kamera.c
                    );
                    const bak = V.z > 1,
                        kx = bak ? -V.x : V.x,
                        ky = bak ? -Math.max(0.2, Math.abs(V.y)) : V.y,
                        m = 40;
                    let x = ((kx + 1) / 2) * b,
                        y = ((1 - ky) / 2) * h;
                    // Bak deg finnes ikke noe sted på skjermen å peke på. Da peker pila rett ut av kanten.
                    if (bak) x = x < b / 2 ? -9 * b : 10 * b;
                    const mx = x,
                        my = y;
                    if (naa - lest > 300) {
                        lest = naa;
                        opptatt = kortene(B.parentElement!, el);
                    }
                    const hx = Math.max(m, Math.min(b - m, x)),
                        hy = Math.max(m, Math.min(h - 60, y)),
                        [ux, uy] = vik(hx, hy, opptatt, b, h),
                        ute = Math.abs(ux - x) + Math.abs(uy - y) > 4 || bak;
                    x = ux;
                    y = uy;
                    // Den du skal til, har navnet sitt i ro over hodet. Da står merket rett over navnet.
                    for (const [nx, ny, nb, nh] of s.lapper.staar)
                        if (Math.abs(nx - x) < nb + 18 && y - 22 < ny && y + 26 > ny - nh)
                            y = Math.max(m, Math.min(y, ny - nh - (igjen > 28 ? 44 : 26)));
                    if (!hjem) vek = [x - hx, y - hy];
                    else {
                        // Langs kanten kan det skifte side på et øyeblikk. Da glir det over.
                        if ((ute || hjem[2]) && Math.hypot(hx - hjem[0], hy - hjem[1]) > 50) {
                            vek[0] += hjem[0] - hx;
                            vek[1] += hjem[1] - hy;
                        }
                        const u = 1 - Math.exp(-13 * dt);
                        vek[0] += (x - hx - vek[0]) * u;
                        vek[1] += (y - hy - vek[1]) * u;
                    }
                    hjem = [hx, hy, ute];
                    x = hx + vek[0];
                    y = hy + vek[1];
                    // De andre navnene viker for pila og for hvor langt det er.
                    s.lapper.pila = [x, y + (igjen > 28 ? 34 : 20), 24, igjen > 28 ? 54 : 40];
                    const hopp = d < 30 && !ute ? Math.abs(Math.sin(s.naa * 4)) * -9 : 0;
                    B.style.transform = `translate(${x.toFixed(1)}px,${(y + hopp).toFixed(1)}px)`;
                    if (pil.current)
                        pil.current.style.transform = ute
                            ? `rotate(${Math.atan2(my - y, mx - x) - Math.PI / 2}rad)`
                            : '';
                    if (langt.current)
                        langt.current.textContent = igjen > 28 ? `${Math.round(igjen)} m` : '';
                }
            }
            const P = pust.current;
            if (P) {
                const andel = Math.min(1, s.kropp.pust / s.kropp.maks);
                syn += ((andel < 0.995 ? 1 : 0) - syn) * Math.min(1, dt * (andel < 0.995 ? 14 : 3));
                P.style.opacity = syn.toFixed(2);
                if (syn > 0.02) {
                    V.set(j.x, j.y + 1.5, j.z).project(s.kamera.c);
                    P.style.transform = `translate(${(((V.x + 1) / 2) * b + 44).toFixed(1)}px,${(((1 - V.y) / 2) * h - 30).toFixed(1)}px)`;
                    P.style.setProperty('--a', `${(andel * 360).toFixed(0)}deg`);
                    P.classList.toggle('tom', s.kropp.slapp);
                }
            }
        };
        l();
        return () => cancelAnimationFrame(r);
    }, [s, ikon]);
    return (
        <>
            <div ref={pust} className="taake-pust" style={{ opacity: 0 }} />
            <div ref={boble} className="taake-viser" style={{ display: 'none' }}>
                <i ref={pil} />
                <div>
                    <img ref={bilde} alt="" />
                    <Tegn n="naal" />
                </div>
                <span ref={langt} />
            </div>
        </>
    );
};
