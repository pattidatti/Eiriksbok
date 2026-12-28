// Ett brett i gatene: styring, løkke og knapper. Reglene ligger i sim.ts, tegningen i scene.ts.

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Punkt } from './by';
import { lyder } from './lyd';
import { Scene, type Effekt } from './scene';
import type { Stil } from './stiler';
import { lagNatt, STEG, steg, vedMaal, type Brett, type Natt } from './sim';
import { trykk } from './trykk';

const RETNING: Record<string, [number, number]> = {
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
};

/** Så langt må tommelen dras før kureren løper, i piksler. */
const LOP = 74;

interface Props {
    brett: Brett;
    vis?: Punkt[];
    /** Aller første gang står tida stille til eleven tar et steg. */
    vent?: boolean;
    navn: string;
    stil: Stil;
    /** Bare mens eieren velger stil. */
    onStil?: () => void;
    onMeny: () => void;
    onSlutt: (n: Natt, grunn: string) => void;
}

interface Peker {
    id: number;
    beroring: boolean;
    fra: Punkt;
    naa: Punkt;
}

const beskjed = (n: Natt, gaatt: boolean, beroring: boolean): string => {
    if (n.vakter.some((v) => v.tilstand === 'jakter')) return 'Løp! Rundt et hjørne!';
    if (!gaatt) return beroring ? 'Dra tommelen for å gå' : 'Gå med piltastene';
    if (vedMaal(n)) return 'Stå stille';
    if (n.vakter.some((v) => v.tilstand === 'sjekker') && n.brett.steiner === 0)
        return 'Vakta merket noe. Bort!';
    return n.brett.etapper[n.etappe]?.tekst ?? '';
};

/** Tommelen treffer sjelden helt rett. Nesten rett fram blir rett fram. */
const rett = (dx: number, dy: number): [number, number] =>
    Math.abs(dy) < Math.abs(dx) * 0.45
        ? [dx, 0]
        : Math.abs(dx) < Math.abs(dy) * 0.45
          ? [0, dy]
          : [dx, dy];

export function Spill({ brett, vis, vent, navn, stil, onStil, onMeny, onSlutt }: Props) {
    const lerret = useRef<HTMLCanvasElement>(null);
    const taster = useRef(new Set<string>());
    const peker = useRef<Peker | null>(null);
    const kast = useRef(false);
    const ferdig = useRef(onSlutt);
    const valgtStil = useRef(stil);
    const scenen = useRef<Scene | null>(null);
    const [stikke, setStikke] = useState<Peker | null>(null);
    const [tekst, setTekst] = useState('');
    const [steiner, setSteiner] = useState(brett.steiner);
    const [beroring] = useState(() => window.matchMedia('(pointer: coarse)').matches);

    useEffect(() => {
        ferdig.current = onSlutt;
    }, [onSlutt]);

    useEffect(() => {
        valgtStil.current = stil;
        scenen.current?.settStil(stil);
    }, [stil]);

    useEffect(() => {
        const ned = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (!e.repeat) kast.current = true;
            } else if (RETNING[e.code]) {
                e.preventDefault();
                taster.current.add(e.code);
            }
            if (e.shiftKey) taster.current.add('lop');
        };
        const opp = (e: KeyboardEvent) => {
            taster.current.delete(e.code);
            if (!e.shiftKey) taster.current.delete('lop');
        };
        const slipp = () => {
            taster.current.clear();
            peker.current = null;
            setStikke(null);
        };
        window.addEventListener('keydown', ned);
        window.addEventListener('keyup', opp);
        window.addEventListener('blur', slipp);
        return () => {
            window.removeEventListener('keydown', ned);
            window.removeEventListener('keyup', opp);
            window.removeEventListener('blur', slipp);
        };
    }, []);

    useEffect(() => {
        const n = lagNatt(brett);
        const scene = new Scene(brett.by, valgtStil.current, vis);
        scenen.current = scene;
        const c = lerret.current!;
        const startet = performance.now();
        let effekter: Effekt[] = [];
        let forrige = startet;
        let rest = 0;
        let sakte = 0;
        let gaatt = false;
        let grunn = '';
        let hjerte = 0;
        let ettertid = 0;
        let meldt = false;
        let id = 0;

        const kommando = () => {
            let dx = 0;
            let dy = 0;
            for (const t of taster.current) {
                dx += RETNING[t]?.[0] ?? 0;
                dy += RETNING[t]?.[1] ?? 0;
            }
            let lop = taster.current.has('lop');
            const p = peker.current;
            if (p?.beroring) {
                const [x, y] = [p.naa.x - p.fra.x, p.naa.y - p.fra.y];
                const lengde = Math.hypot(x, y);
                if (lengde > 10) [dx, dy] = rett(x, y);
                lop ||= lengde > LOP;
            } else if (p) {
                const m = scene.tilKart(p.naa.x, p.naa.y);
                const lengde = Math.hypot(m.x - n.spiller.x, m.y - n.spiller.y);
                if (lengde > 0.2) {
                    // Rundt hjørner følger kureren gata i stedet for å gni mot veggen.
                    const maal =
                        (!brett.by.friBane(n.spiller, m) && brett.by.finnVei(n.spiller, m)[0]) || m;
                    dx = maal.x - n.spiller.x;
                    dy = maal.y - n.spiller.y;
                }
            }
            const stein = kast.current;
            kast.current = false;
            return { dx, dy, lop, stein };
        };

        const hoer = () => {
            for (const h of n.hendelser) {
                if ('x' in h) effekter.push({ hendelse: h, alder: 0 });
                if (h.type === 'lyd') (h.stein ? lyder.stein : lyder.loepesteg)();
                else if (h.type === 'hm') lyder.hm();
                else if (h.type === 'gjort') (n.slutt ? lyder.levert : lyder.hentet)();
                else if (h.type === 'fanget') lyder.fanget();
                else if (h.type === 'oppdaget') {
                    lyder.oppdaget();
                    sakte = 0.55;
                    grunn = n.spiller.lop
                        ? 'Vakta hørte støvlene dine da du løp.'
                        : brett.by.erSkygge(n.spiller.x, n.spiller.y)
                          ? 'Du kom for nær vakta. Da hjelper ikke skyggen.'
                          : 'Du gikk i månelyset. Der ser vakta langt.';
                }
            }
        };

        const bilde = (naa: number) => {
            const dt = Math.min(0.1, (naa - forrige) / 1000);
            forrige = naa;
            sakte = Math.max(0, sakte - dt);
            gaatt ||= taster.current.size > 0 || !!peker.current || kast.current;
            gaatt ||= !vent && naa - startet > 1500;
            if (gaatt && !n.slutt) rest += dt * (sakte > 0 ? 0.3 : 1);
            while (rest >= STEG && !n.slutt) {
                rest -= STEG;
                steg(n, kommando());
                hoer();
            }
            effekter = effekter.filter((e) => (e.alder += dt) < 0.7);
            const jaktes = n.vakter.some((v) => v.tilstand === 'jakter');
            hjerte += dt;
            if (jaktes && !n.slutt && hjerte > 0.42) {
                hjerte = 0;
                lyder.hjerte();
            }
            const lav = c.clientHeight < 460;
            scene.tegn(c, n, effekter, jaktes, lav ? 0 : 58, lav ? 0 : beroring ? 96 : 0);
            setTekst(beskjed(n, gaatt, beroring));
            setSteiner(n.steiner);
            if (n.slutt && !meldt && (ettertid += dt) > 0.45) {
                meldt = true;
                ferdig.current(n, grunn);
            }
            id = requestAnimationFrame(bilde);
        };
        id = requestAnimationFrame(bilde);
        if (import.meta.env.DEV)
            (window as unknown as { kureren: unknown }).kureren = { natt: () => n, scene };
        return () => cancelAnimationFrame(id);
    }, [brett, vis, vent, beroring]);

    const punkt = (e: PointerEvent): Punkt => {
        const r = lerret.current!.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const slipp = (e: PointerEvent) => {
        if (peker.current?.id !== e.pointerId) return;
        peker.current = null;
        setStikke(null);
    };
    const dra = stikke && {
        x: stikke.naa.x - stikke.fra.x,
        y: stikke.naa.y - stikke.fra.y,
    };
    const loper = dra && Math.hypot(dra.x, dra.y) > LOP;

    return (
        <div className="absolute inset-0">
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label="Kart over gatene om natta"
                onPointerDown={(e) => {
                    if (peker.current) return;
                    e.preventDefault();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    const p = punkt(e);
                    peker.current = {
                        id: e.pointerId,
                        beroring: e.pointerType !== 'mouse',
                        fra: p,
                        naa: p,
                    };
                    if (peker.current.beroring) setStikke(peker.current);
                }}
                onPointerMove={(e) => {
                    if (peker.current?.id !== e.pointerId) return;
                    peker.current = { ...peker.current, naa: punkt(e) };
                    if (peker.current.beroring) setStikke(peker.current);
                }}
                onPointerUp={slipp}
                onPointerCancel={slipp}
            />
            {stikke && dra && (
                <div
                    className="pointer-events-none absolute"
                    style={{ left: stikke.fra.x, top: stikke.fra.y }}
                    aria-hidden
                >
                    <div
                        className={`absolute rounded-full border-2 ${loper ? 'border-orange-400 bg-orange-400/20' : 'border-white/60 bg-white/10'}`}
                        style={{ width: LOP * 2, height: LOP * 2, left: -LOP, top: -LOP }}
                    />
                    <div
                        className={`absolute h-12 w-12 rounded-full ${loper ? 'bg-orange-400' : 'bg-white/80'}`}
                        style={{ left: dra.x - 24, top: dra.y - 24 }}
                    />
                    {loper && (
                        <span
                            className="absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-3 font-bold text-orange-300"
                            style={{ top: -LOP - 32 }}
                        >
                            Løper. Det bråker!
                        </span>
                    )}
                </div>
            )}
            <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center gap-2">
                <button
                    type="button"
                    {...trykk(onMeny)}
                    className="pointer-events-auto min-h-11 shrink-0 rounded-full bg-black/80 px-4 font-bold"
                    aria-label={`Meny. Du er i ${navn}`}
                >
                    Meny
                </button>
                <p
                    className="mx-auto rounded-full bg-black/80 px-4 py-2 text-center text-base font-bold leading-tight sm:text-lg"
                    aria-live="polite"
                >
                    {tekst}
                </p>
            </div>
            {onStil && (
                <button
                    type="button"
                    {...trykk(onStil)}
                    className="absolute bottom-3 left-3 landscape:top-3 landscape:right-3 landscape:bottom-auto landscape:left-auto min-h-12 rounded-full bg-black/80 px-4 text-left leading-tight font-bold ring-2 ring-white/50"
                >
                    <span className="block text-xs font-normal">Bytt stil</span>
                    {stil.navn}
                </button>
            )}
            {brett.steiner > 0 && (
                <button
                    type="button"
                    disabled={steiner === 0}
                    onPointerDown={(e) => {
                        e.preventDefault();
                        kast.current = true;
                    }}
                    className="absolute bottom-3 right-3 grid h-20 w-20 touch-none place-content-center rounded-full bg-black/80 text-center font-bold leading-tight ring-2 ring-white/50 disabled:opacity-40"
                >
                    Stein
                    <span className="block text-sm font-normal">{steiner} igjen</span>
                </button>
            )}
            {!beroring && !onStil && (
                <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/80 px-4 py-1 text-sm">
                    Shift: løp{brett.steiner > 0 && '. Mellomrom: kast stein'}
                </p>
            )}
        </div>
    );
}
