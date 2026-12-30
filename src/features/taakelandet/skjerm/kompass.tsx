// Kompasset er en primstav som glir forbi. Nede i hula viser det hvor langt ned du er.

import { useEffect, useRef } from 'react';
import { useVelg } from '../brukspill';
import { RUNDE } from '../drakt/stoff';
import { Tegn, type Tegnet } from '../drakt/tegn';
import { peilingen } from '../maalene';
import { BOLGER } from '../regler/brutroll';
import { BYRADIUS } from '../regler/kart';
import { skiltet } from '../scene/teiger';
import type { Spill } from '../spill';

const GRAD = RUNDE / 360;
type Punkt = { x: number; z: number; videre?: number } | null | undefined;
type Merke = {
    n: Tegnet;
    navn: string | ((s: Spill) => string);
    hvor: (s: Spill) => Punkt;
    fast?: boolean | ((s: Spill) => boolean);
};
const langtFraByen = (s: Spill) => Math.hypot(s.jeg.x, s.jeg.z) > BYRADIUS + 60;
/** Før du har vært i byen, vet du ikke hva torget er. Da viser kompasset bare det du leter etter. */
const kjennerByen = ({ sp: { gjort: g } }: Spill) => !!(g.varby || g.mottatt);
/** Det kompasset viser. `fast` betyr at merket blir stående i kanten når du ser en annen vei. */
const MERKER: Merke[] = [
    {
        n: 'torg',
        navn: 'Torget',
        hvor: (s) => (kjennerByen(s) && langtFraByen(s) ? { x: 0, z: 0 } : null),
    },
    { n: 'hus', navn: 'Huset ditt', hvor: (s) => (s.sp.teig ? skiltet(s.sp.teig) : null) },
    {
        n: 'naal',
        // Har du valgt et sted i byen, står navnet på det. Da skal du også alltid se hvilken vei det er.
        navn: (s) => s.samfunn.merke?.navn ?? 'Målet',
        hvor: (s) => peilingen(s),
        fast: (s) => !!s.samfunn.merke?.navn,
    },
    { n: 'sekk', navn: 'Sekken', hvor: (s) => s.sekkpunkt, fast: true },
];
const MAALET = MERKER.findIndex((m) => m.n === 'naal');
/** Tegnes rett på siden, uten React, for det endrer seg hele tida. */
export const Kompass = ({ s }: { s: Spill }) => {
    const boks = useRef<HTMLDivElement>(null),
        stav = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const merker = [...boks.current!.querySelectorAll<HTMLElement>('.merke')],
            punkt: Punkt[] = MERKER.map(() => null);
        let r = 0,
            sist = 1e9,
            slaatt = -1,
            // Der du og målet var sist merkene ble flyttet.
            sto = [0, 0, 0, 0],
            dreid = { x: 0, naar: s.naa },
            bredde = boks.current!.clientWidth;
        const o = new ResizeObserver(() => (bredde = boks.current?.clientWidth ?? bredde));
        o.observe(boks.current!);
        const l = () => {
            r = requestAnimationFrame(l);
            // Nord er mot minus z. Kameraet ser mot (sin v, cos v).
            const v = Math.PI - s.kamera.vend,
                x = -((((v * 180) / Math.PI) % 360) + 360) % 360,
                nytt = Math.abs(s.naa - slaatt) > 0.3;
            if (nytt) {
                slaatt = s.naa;
                MERKER.forEach((m, i) => (punkt[i] = m.hvor(s)));
            }
            // Målet kan være en som går. Da følger merket med i hvert bilde.
            punkt[MAALET] = MERKER[MAALET].hvor(s);
            const her = [s.jeg.x, s.jeg.z, punkt[MAALET]?.x ?? 0, punkt[MAALET]?.z ?? 0],
                gikk = her.some((n, i) => Math.abs(n - sto[i]) > 0.02);
            if (Math.abs(x - sist) > 0.05 && stav.current) {
                sist = x;
                stav.current.style.transform = `translate3d(${(x * GRAD).toFixed(1)}px,0,0)`;
            } else if (!nytt && !gikk) return;
            sto = her;
            // Ser du samme vei en stund, trekker kompasset seg tilbake.
            if (Math.abs(x - dreid.x) > 1.5) dreid = { x, naar: s.naa };
            boks.current!.classList.toggle('rolig', s.naa - dreid.naar > 4 && !punkt[3]);
            const ut = bredde / 2 - 14;
            let naermest = -1,
                naer = 26;
            const steder = punkt.map((p, i) => {
                const dx = p ? p.x - s.jeg.x : 0,
                    dz = p ? p.z - s.jeg.z : 0,
                    d = Math.hypot(dx, dz);
                // Et sted du har valgt i byen, vises til du nesten er framme.
                if (!p || d < (i === MAALET && s.samfunn.merke?.navn ? 5 : 14)) return null;
                const a =
                    ((((((Math.PI - Math.atan2(dx, dz) - v) * 180) / Math.PI) % 360) + 540) % 360) -
                    180;
                if (Math.abs(a * GRAD) < naer) {
                    naer = Math.abs(a * GRAD);
                    naermest = i;
                }
                return { x: a * GRAD, d: d + (p.videre ?? 0) };
            });
            merker.forEach((el, i) => {
                const q = steder[i],
                    ute = !!q && Math.abs(q.x) > ut,
                    { fast, navn } = MERKER[i],
                    synes = !!q && (!ute || (typeof fast === 'function' ? fast(s) : !!fast));
                el.style.display = synes ? '' : 'none';
                if (!q || !synes) return;
                el.style.transform = `translateX(${Math.max(-ut, Math.min(ut, q.x)).toFixed(1)}px)`;
                el.classList.toggle('venstre', ute && q.x < 0);
                el.classList.toggle('hoyre', ute && q.x > 0);
                // Bare det du ser rett mot, får navn. Sekken har alltid navn, for den leter du etter.
                el.classList.toggle('navngitt', i === naermest || (ute && naermest < 0));
                const t = `${typeof navn === 'function' ? navn(s) : navn} ${Math.round(q.d / 5) * 5} m`,
                    n = el.lastChild as HTMLElement;
                if (n.textContent !== t) n.textContent = t;
            });
        };
        l();
        return () => {
            cancelAnimationFrame(r);
            o.disconnect();
        };
    }, [s]);
    return (
        <div className="taake-kompass" ref={boks}>
            <div className="spor">
                <div ref={stav} />
            </div>
            <i className="naa" />
            {MERKER.map((m) => (
                <div key={m.n} className={`merke ${m.n}`} style={{ display: 'none' }}>
                    <Tegn n={m.n} />
                    <span />
                </div>
            ))}
        </div>
    );
};
export const Dybde = ({ s }: { s: Spill }) => {
    const rom = useVelg(s, (q) => q.tavle.s.rom),
        antall = useVelg(s, (q) => q.hule?.h.antall ?? 12),
        dypest = useVelg(s, (q) => q.hule?.dypest ?? 0),
        sekk = useVelg(s, (q) => q.sekkrom),
        bolge = useVelg(s, (q) => q.brutroll.bolge);
    // På trollbrua er det ett rom, og det som teller, er hvor mange bølger du har stått imot.
    if (bolge)
        return (
            <div className="taake-rom">
                <div>
                    {Array.from({ length: BOLGER }, (_, i) => (
                        <i key={i} className={i + 1 === bolge ? 'her' : i < bolge ? 'vaert' : ''} />
                    ))}
                </div>
                <span>{`Bølge ${bolge} av ${BOLGER}`}</span>
            </div>
        );
    return (
        <div className="taake-rom">
            <div>
                {Array.from({ length: antall }, (_, i) => (
                    <i
                        key={i}
                        className={`${i + 1 === rom ? 'her' : i + 1 <= dypest ? 'vaert' : ''} ${i + 1 === sekk ? 'sekk' : ''}`}
                    />
                ))}
            </div>
            <span>{sekk && sekk !== rom ? `Sekken: rom ${sekk}` : `Rom ${rom} av ${antall}`}</span>
        </div>
    );
};
