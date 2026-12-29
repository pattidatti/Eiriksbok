// Kartet du ser på: svart overalt der du ikke har vært.

import { useEffect, useRef } from 'react';
import { Tegn } from './drakt/tegn';
import { KARTRUTE, KNX, KNZ } from './kartet';
import { lyd } from './lyd';
import { kartmerker, type Kartmerke } from './kartmerker';
import { KANT, STED, linjene } from './regler/kart';
import type { Spill } from './spill';

/** Meter per piksel på skjermen, fra helt nær til hele landet. */
const NAER = 1.6,
    LANGT = 14;
export const Kart = ({ s }: { s: Spill }) => {
    const lerret = useRef<HTMLCanvasElement>(null),
        syn = useRef({ x: s.jeg.x, z: s.jeg.z, m: 5 }),
        drag = useRef<{ x: number; y: number; langt: number } | null>(null);
    useEffect(() => {
        const c = lerret.current!,
            g = c.getContext('2d')!,
            K = s.samfunn.kart,
            w = s.samfunn.w,
            { veier, elva } = linjene();
        let r = 0,
            merker: Kartmerke[] = [],
            merketid = -9999;
        const tegn = () => {
            r = requestAnimationFrame(tegn);
            K.tegn(6);
            const px = Math.min(2, devicePixelRatio),
                b = c.clientWidth,
                h = c.clientHeight;
            if (c.width !== Math.round(b * px)) {
                c.width = Math.round(b * px);
                c.height = Math.round(h * px);
            }
            const v = syn.current,
                X = (x: number) => (x - v.x) / v.m + b / 2,
                Y = (z: number) => (z - v.z) / v.m + h / 2;
            g.setTransform(px, 0, 0, px, 0, 0);
            g.fillStyle = '#120b20';
            g.fillRect(0, 0, b, h);
            g.imageSmoothingEnabled = true;
            g.imageSmoothingQuality = 'high';
            const mal = [
                X(KANT.x0),
                Y(KANT.z0),
                (KNX * KARTRUTE) / v.m,
                (KNZ * KARTRUTE) / v.m,
            ] as const;
            g.drawImage(K.bilde, ...mal);
            /* elva og veiene, bare der du har vært */
            const strek = (
                l: { x: number[]; z: number[] },
                f: string,
                bred: number,
                hull: number[]
            ) => {
                g.strokeStyle = f;
                g.lineWidth = bred;
                g.setLineDash(hull);
                g.beginPath();
                let paa = false;
                for (let i = 0; i < l.x.length; i++) {
                    if (!K.harSett(l.x[i], l.z[i])) {
                        paa = false;
                        continue;
                    }
                    if (paa) g.lineTo(X(l.x[i]), Y(l.z[i]));
                    else g.moveTo(X(l.x[i]), Y(l.z[i]));
                    paa = true;
                }
                g.stroke();
            };
            g.lineCap = g.lineJoin = 'round';
            strek(elva, '#3f9fc4', Math.max(2, 12 / v.m), []);
            for (const l of veier) strek(l, 'rgba(60,34,30,.55)', Math.max(3, 9 / v.m), []);
            for (const l of veier) strek(l, '#ffe3a8', Math.max(1.6, 5 / v.m), [6, 4]);
            g.setLineDash([]);
            /* tåka, myk i kanten */
            g.drawImage(K.taake, ...mal);
            /* stedene */
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            const tekst = (t: string, x: number, y: number, f = '#fff4dc', st = 14) => {
                g.font = `800 ${st}px 'Schibsted Grotesk', sans-serif`;
                g.lineWidth = 4;
                g.strokeStyle = 'rgba(18,11,32,.85)';
                g.strokeText(t, x, y);
                g.fillStyle = f;
                g.fillText(t, x, y);
            };
            const merke = (x: number, y: number, f: string, rad: number, inni?: string) => {
                g.beginPath();
                g.arc(x, y, rad, 0, 6.283);
                g.fillStyle = f;
                g.fill();
                g.lineWidth = 2.5;
                g.strokeStyle = '#1d1330';
                g.stroke();
                if (inni) {
                    g.font = `900 ${rad * 1.35}px 'Schibsted Grotesk', sans-serif`;
                    g.fillStyle = '#1d1330';
                    g.fillText(inni, x, y + 0.5);
                }
            };
            const o = s.samfunn.mine.find((a) => a.o.sted)?.o.sted;
            for (const q of STED) {
                const vaert = s.sp.steder.includes(q.i),
                    sett = K.harSett(q.x, q.z);
                if (!vaert && !sett && o !== q.i) continue;
                const x = X(q.x),
                    y = Y(q.z),
                    st = !!w.stengt[q.i];
                if (q.i === 0) merke(x, y, '#ffcf4a', 9);
                else if (st) merke(x, y, '#e8576b', 9, '!');
                else merke(x, y, w.hus[q.i] >= 2 ? '#9fdc7a' : '#fff4dc', w.hus[q.i] >= 2 ? 8 : 6);
                tekst(vaert || o === q.i ? q.navn : '?', x, y - 19, st ? '#ff9fae' : '#fff4dc');
                if (st) tekst('Stengt', x, y + 19, '#ff9fae', 11);
                else if (w.hus[q.i] >= 2) tekst('Landsby', x, y + 19, '#c9f0ae', 11);
            }
            if (performance.now() - merketid > 900) {
                merketid = performance.now();
                merker = kartmerker(s);
            }
            for (const q of merker) {
                const x = X(q.x),
                    y = Y(q.z);
                if (x < -40 || y < -40 || x > b + 40 || y > h + 40) continue;
                merke(
                    x,
                    y,
                    q.farge,
                    q.maal ? 9 : q.slag === 'funn' ? 4.5 : 6,
                    q.tatt ? '!' : undefined
                );
                if (q.maal || q.slag === 'gard' || v.m < (q.slag === 'funn' ? 3.2 : 8))
                    tekst(q.navn, x, y - 16, q.farge, q.maal ? 14 : 12);
            }
            const t = s.sp.teig;
            if (t) {
                const x = X(t.x),
                    y = Y(t.z);
                g.fillStyle = '#8fe0ff';
                g.strokeStyle = '#1d1330';
                g.lineWidth = 2.5;
                g.beginPath();
                g.moveTo(x - 9, y + 1);
                g.lineTo(x, y - 9);
                g.lineTo(x + 9, y + 1);
                g.lineTo(x + 6, y + 1);
                g.lineTo(x + 6, y + 8);
                g.lineTo(x - 6, y + 8);
                g.lineTo(x - 6, y + 1);
                g.closePath();
                g.fill();
                g.stroke();
                tekst(t.navn, x, y - 20, '#bfeeff', 12);
            }
            for (const q of s.nett?.teiger.values() ?? []) {
                if (!K.harSett(q.x, q.z)) continue;
                merke(X(q.x), Y(q.z), '#c9b8ff', 5);
                if (v.m < 6) tekst(q.navn, X(q.x), Y(q.z) - 14, '#d9ccff', 11);
            }
            for (const q of s.nett?.prikker ?? []) {
                merke(X(q.x), Y(q.z), '#8effa0', 7);
                tekst(q.navn, X(q.x), Y(q.z) - 16, '#c9f0ae', 12);
            }
            // Ligger sekken i ei hule, står merket ved åpningen.
            for (const h of s.haugene) {
                if (!h.mistet) continue;
                const q = h.hule ? s.hulested(h.hule) : h;
                merke(X(q.x), Y(q.z), '#ff9f5a', 7, 'S');
            }
            const m = s.samfunn.merke;
            if (m) {
                const x = X(m.x),
                    y = Y(m.z);
                g.strokeStyle = '#fff4dc';
                g.lineWidth = 3;
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x, y - 20);
                g.stroke();
                g.fillStyle = '#e8576b';
                g.beginPath();
                g.moveTo(x, y - 21);
                g.lineTo(x + 14, y - 16);
                g.lineTo(x, y - 10);
                g.fill();
            }
            /* deg */
            const { x: hx, z: hz } = s.inngang ?? s.jeg;
            g.save();
            g.translate(X(hx), Y(hz));
            g.rotate(Math.PI - s.jeg.r);
            g.beginPath();
            g.moveTo(0, -12);
            g.lineTo(8.5, 9);
            g.lineTo(0, 4.5);
            g.lineTo(-8.5, 9);
            g.closePath();
            g.fillStyle = '#ffffff';
            g.strokeStyle = '#1d1330';
            g.lineWidth = 3;
            g.stroke();
            g.fill();
            g.restore();
        };
        tegn();
        const hjul = (e: WheelEvent) => {
            e.preventDefault();
            const v = syn.current,
                q = c.getBoundingClientRect(),
                dx = e.clientX - q.left - q.width / 2,
                dy = e.clientY - q.top - q.height / 2,
                m = Math.min(LANGT, Math.max(NAER, v.m * Math.exp(e.deltaY * 0.0012)));
            v.x += dx * (v.m - m);
            v.z += dy * (v.m - m);
            v.m = m;
        };
        c.addEventListener('wheel', hjul, { passive: false });
        return () => {
            cancelAnimationFrame(r);
            c.removeEventListener('wheel', hjul);
        };
    }, [s]);
    const zoom = (k: number) => {
        const v = syn.current;
        v.m = Math.min(LANGT, Math.max(NAER, v.m * k));
    };
    const settMerke = (cx: number, cy: number) => {
        const q = lerret.current!.getBoundingClientRect(),
            v = syn.current,
            x = v.x + (cx - q.left - q.width / 2) * v.m,
            z = v.z + (cy - q.top - q.height / 2) * v.m,
            m = s.samfunn.merke;
        // eslint-disable-next-line react-hooks/immutability -- spillet er ikke React-tilstand
        s.samfunn.merke = m && Math.hypot(m.x - x, m.z - z) < 14 * v.m ? null : { x, z };
        lyd('klikk');
    };
    return (
        <div className="taake-kart">
            <canvas
                ref={lerret}
                onPointerDown={(e) => {
                    drag.current = { x: e.clientX, y: e.clientY, langt: 0 };
                    e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                    const d = drag.current,
                        v = syn.current;
                    if (!d) return;
                    v.x -= (e.clientX - d.x) * v.m;
                    v.z -= (e.clientY - d.y) * v.m;
                    d.langt += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y);
                    d.x = e.clientX;
                    d.y = e.clientY;
                }}
                onPointerUp={(e) => {
                    if (drag.current && drag.current.langt < 6) settMerke(e.clientX, e.clientY);
                    drag.current = null;
                }}
            />
            <div className="kartknapper">
                <button type="button" aria-label="Nærmere" onClick={() => zoom(0.7)}>
                    <Tegn n="pluss" />
                </button>
                <button type="button" aria-label="Lenger unna" onClick={() => zoom(1.43)}>
                    <Tegn n="minus" />
                </button>
                <button
                    type="button"
                    aria-label="Finn meg"
                    onClick={() => (syn.current = { x: s.jeg.x, z: s.jeg.z, m: 5 })}
                >
                    <Tegn n="finn" />
                </button>
            </div>
        </div>
    );
};
