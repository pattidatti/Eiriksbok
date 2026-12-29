// Kartet: et ark du bretter ut. Landet du har sett, er malt. Resten er bare antydet i blyant.

import { useEffect, useRef, useState } from 'react';
import { Tegning } from './drakt/blekk';
import { Tegn } from './drakt/tegn';
import { trollhjornet } from './drakt/troll';
import { Ark, RAND, type Syn } from './kart/ark';
import { Merkelag, rose, type Boks } from './kart/merkelag';
import { lyd } from './lyd';
import { KANT } from './regler/kart';
import type { Spill } from './spill';

/** Meter per piksel på skjermen, fra helt nær til hele landet. */
const NAER = 1.6,
    LANGT = 26;
export const Kart = ({ s }: { s: Spill }) => {
    const bunn = useRef<HTMLCanvasElement>(null),
        topp = useRef<HTMLCanvasElement>(null),
        syn = useRef<Syn>({ x: 0, z: 0, m: 5 }),
        /** Dit kartet er på vei. Null når eleven styrer selv. */
        mot = useRef<Syn | null>(null),
        fingre = useRef(new Map<number, { x: number; y: number }>()),
        dratt = useRef(0),
        [lag] = useState(() => new Merkelag(s)),
        [ark] = useState(() => new Ark(s.samfunn.kart));
    useEffect(() => {
        const c = bunn.current!,
            d = topp.current!,
            g = c.getContext('2d', { alpha: false })!,
            o = d.getContext('2d')!,
            K = s.samfunn.kart,
            v = syn.current,
            start = s.inngang ?? s.jeg;
        // Omtrent like mye av landet på en telefon som på en stor skjerm.
        Object.assign(v, {
            x: start.x,
            z: start.z,
            m: Math.max(3.2, Math.min(8.5, 4300 / c.clientWidth)),
        });
        let r = 0,
            tegnet = '',
            sist = 0,
            maalt = -1e9;
        /** Tittelen og knappene ligger oppå arket når kartet er brettet helt ut. */
        const finnFaste = () => {
            const o = d.getBoundingClientRect();
            lag.faste = [
                ...(d.closest('.taake-vindu')?.querySelectorAll('header > *, .kartknapper') ?? []),
            ]
                .map((q) => q.getBoundingClientRect())
                .map((q): Boks => [
                    q.left - o.left,
                    q.top - o.top,
                    q.right - o.left,
                    q.bottom - o.top,
                ])
                .filter((q) => q[2] > q[0] && q[3] > 0);
        };
        const tegn = (naa: number) => {
            r = requestAnimationFrame(tegn);
            const px = Math.min(2, devicePixelRatio),
                b = c.clientWidth,
                h = c.clientHeight,
                m = mot.current;
            if (!b || !h) return;
            if (c.width !== Math.round(b * px) || c.height !== Math.round(h * px))
                for (const q of [c, d]) {
                    q.width = Math.round(b * px);
                    q.height = Math.round(h * px);
                }
            if (naa - maalt > 1000) {
                maalt = naa;
                finnFaste();
            }
            if (m) {
                v.x += (m.x - v.x) * 0.2;
                v.z += (m.z - v.z) * 0.2;
                v.m *= (m.m / v.m) ** 0.2;
                if (Math.hypot(m.x - v.x, m.z - v.z) < v.m && Math.abs(m.m / v.m - 1) < 0.01)
                    mot.current = null;
            }
            hold(v, b, h);
            K.tegn(tegnet ? 7 : 1);
            // Arket først, så vinduet åpner med en gang. Skogen og fjellene kommer i neste bilde.
            if (!tegnet) {
                ark.tegn({ g, b, h, px }, v, [], true);
                lag.tegn({ g: o, b, h, px }, v, naa, b < 560);
                tegnet = 'arket';
                return;
            }
            const nytt = `${v.x} ${v.z} ${v.m} ${K.versjon} ${K.grunn.versjon} ${c.width} ${c.height}`,
                flyttet = nytt !== tegnet;
            if (flyttet) ark.tegn({ g, b, h, px }, v, lag.opptatt(v, b, h));
            tegnet = nytt;
            if (!flyttet && naa - sist < 80) return;
            sist = naa;
            lag.tegn({ g: o, b, h, px }, v, naa, b < 560);
        };
        tegn(performance.now());
        const hjul = (e: WheelEvent) => {
            e.preventDefault();
            mot.current = null;
            const q = d.getBoundingClientRect();
            zoomVed(
                v,
                Math.exp(e.deltaY * 0.0012),
                e.clientX - q.left - q.width / 2,
                e.clientY - q.top - q.height / 2
            );
        };
        d.addEventListener('wheel', hjul, { passive: false });
        return () => {
            cancelAnimationFrame(r);
            d.removeEventListener('wheel', hjul);
        };
    }, [s, ark, lag]);
    const zoom = (k: number) => {
        const v = mot.current ?? syn.current;
        mot.current = { ...v, m: Math.min(LANGT, Math.max(NAER, v.m * k)) };
        lyd('klikk');
    };
    const trykket = (cx: number, cy: number) => {
        const q = topp.current!.getBoundingClientRect(),
            v = syn.current,
            px = cx - q.left,
            py = cy - q.top,
            pil = lag.felt.find((f) => Math.hypot(f.x - px, f.y - py) < 30),
            x = v.x + (px - q.width / 2) * v.m,
            z = v.z + (py - q.height / 2) * v.m,
            m = s.samfunn.merke;
        lyd('klikk');
        // Pilene i kanten tar deg dit de peker.
        if (pil) return void (mot.current = { ...pil.til, m: v.m });
        // eslint-disable-next-line react-hooks/immutability -- spillet er ikke React-tilstand
        s.samfunn.merke = m && Math.hypot(m.x - x, m.z - z) < 24 * v.m ? null : { x, z };
    };
    return (
        <div className="taake-kart">
            <canvas ref={bunn} />
            <canvas
                ref={topp}
                onPointerDown={(e) => {
                    if (!fingre.current.size) dratt.current = 0;
                    fingre.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                    e.currentTarget.setPointerCapture(e.pointerId);
                    mot.current = null;
                }}
                onPointerMove={(e) => {
                    const F = fingre.current,
                        p = F.get(e.pointerId),
                        v = syn.current;
                    if (!p) return;
                    const n = F.size,
                        [a, b] = [...F.values()],
                        for_ = n > 1 ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
                    v.x -= ((e.clientX - p.x) * v.m) / n;
                    v.z -= ((e.clientY - p.y) * v.m) / n;
                    dratt.current += Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y);
                    p.x = e.clientX;
                    p.y = e.clientY;
                    if (n > 1) {
                        const q = e.currentTarget.getBoundingClientRect();
                        zoomVed(
                            v,
                            for_ / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)),
                            (a.x + b.x) / 2 - q.left - q.width / 2,
                            (a.y + b.y) / 2 - q.top - q.height / 2
                        );
                        dratt.current += 10;
                    }
                }}
                onPointerUp={(e) => {
                    if (fingre.current.size === 1 && dratt.current < 8)
                        trykket(e.clientX, e.clientY);
                    fingre.current.delete(e.pointerId);
                }}
                onPointerCancel={(e) => fingre.current.delete(e.pointerId)}
            />
            <Tegning className="troll" tegn={trollhjornet} navn="kartroll" />
            <Tegning className="rose" tegn={rose} navn="kartrose" />
            <div className="kartknapper">
                <button type="button" aria-label="Nærmere" onClick={() => zoom(0.62)}>
                    <Tegn n="pluss" />
                </button>
                <button type="button" aria-label="Lenger unna" onClick={() => zoom(1.6)}>
                    <Tegn n="minus" />
                </button>
                <button
                    type="button"
                    aria-label="Finn meg"
                    onClick={() => {
                        const { x, z } = s.inngang ?? s.jeg;
                        mot.current = { x, z, m: Math.min(syn.current.m, 5) };
                        lyd('klikk');
                    }}
                >
                    <Tegn n="finn" />
                </button>
            </div>
        </div>
    );
};
/** Forstørrer rundt et punkt, så det du peker på, blir stående. */
const zoomVed = (v: Syn, k: number, dx: number, dy: number) => {
    const m = Math.min(LANGT, Math.max(NAER, v.m * k));
    v.x += dx * (v.m - m);
    v.z += dy * (v.m - m);
    v.m = m;
};
/** Du kan ikke dra kartet ut av arket. */
const hold = (v: Syn, b: number, h: number) => {
    const akse = (p: number, a: number, c: number, halv: number) =>
        c - a <= halv * 2 ? (a + c) / 2 : Math.min(c - halv, Math.max(a + halv, p));
    v.m = Math.min(
        v.m,
        Math.max((KANT.x1 - KANT.x0 + RAND * 2) / b, (KANT.z1 - KANT.z0 + RAND * 2) / h, NAER)
    );
    v.x = akse(v.x, KANT.x0 - RAND, KANT.x1 + RAND, (b / 2) * v.m);
    v.z = akse(v.z, KANT.z0 - RAND, KANT.z1 + RAND, (h / 2) * v.m);
};
