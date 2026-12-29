// Pila mot målet og pusten rundt eleven. Tegnes rett på siden, for de flytter seg hele tida.

import { useEffect, useRef } from 'react';
import { MapPin } from 'lucide-react';
import * as T from 'three';
import { peilingen } from './maalene';
import type { Spill } from './spill';

const V = new T.Vector3();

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
            for_ = performance.now();
        const l = () => {
            r = requestAnimationFrame(l);
            const naa = performance.now(),
                dt = Math.min(0.1, (naa - for_) / 1000);
            for_ = naa;
            const el = s.tegner.domElement,
                b = el.clientWidth,
                h = el.clientHeight,
                p = s.tavle.s.vindu || s.bygging.valgt || s.tavle.s.sjef ? null : peilingen(s),
                B = boble.current,
                j = s.jeg;
            if (B) {
                B.style.display = p ? '' : 'none';
                B.classList.toggle('feil', !!p?.feil);
                if (p) {
                    if (p.ikon !== sist && bilde.current) {
                        sist = p.ikon;
                        B.classList.toggle('merke', !ikon[p.ikon]);
                        bilde.current.src = ikon[p.ikon] ?? '';
                    }
                    const d = Math.hypot(p.x - j.x, p.z - j.z);
                    V.set(p.x, d > 60 ? Math.max(p.y, j.y - d * 0.05) : p.y, p.z).project(
                        s.kamera.c
                    );
                    const bak = V.z > 1,
                        kx = bak ? -V.x : V.x,
                        ky = bak ? -Math.max(0.2, Math.abs(V.y)) : V.y,
                        m = 46,
                        topp = 104,
                        bunn = h < 420 ? 96 : 190;
                    let x = ((kx + 1) / 2) * b,
                        y = ((1 - ky) / 2) * h;
                    if (bak) x = x < b / 2 ? m : b - m;
                    const ux = Math.max(m, Math.min(b - m, x)),
                        // Oppe til venstre står livet og målet. Der skal bobla ikke ligge.
                        // Oppe til høyre står navnene på dem du går sammen med.
                        venner = Math.max(0, (s.nett?.folge.length ?? 0) - 1),
                        uy = Math.max(
                            ux < Math.min(300, b * 0.55)
                                ? h < 420
                                    ? 150
                                    : 188
                                : ux > b - 190 && venner
                                  ? Math.min(h * 0.5, 138 + venner * 30)
                                  : topp,
                            // Nede til høyre ligger knappene.
                            Math.min(
                                h -
                                    (s.beroring && ux > b - 215
                                        ? Math.max(bunn, h < 420 ? 205 : 270)
                                        : bunn),
                                y
                            )
                        ),
                        ute = Math.abs(ux - x) + Math.abs(uy - y) > 4 || bak;
                    x = ux;
                    y = uy;
                    const hopp = d < 30 && !ute ? Math.abs(Math.sin(s.naa * 4)) * -9 : 0;
                    B.style.transform = `translate(${x.toFixed(1)}px,${(y + hopp).toFixed(1)}px)`;
                    if (pil.current)
                        pil.current.style.transform = ute
                            ? `rotate(${Math.atan2(((1 - ky) / 2) * h - y, ((kx + 1) / 2) * b - x) - Math.PI / 2}rad)`
                            : '';
                    if (langt.current)
                        langt.current.textContent = d > 28 ? `${Math.round(d)} m` : '';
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
                    <MapPin />
                </div>
                <span ref={langt} />
            </div>
        </>
    );
};
