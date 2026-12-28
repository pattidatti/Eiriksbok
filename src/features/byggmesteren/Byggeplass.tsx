// Selve brettet: lerretet, grepene og knappene. Fysikken ligger i sim.ts, byggereglene i bygg.ts.

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { FlipHorizontal2, Minus, Plus, Trash2, Undo2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { Brett } from './brett';
import {
    brukt,
    endre,
    fest,
    fjern,
    KORTEST,
    nesteId,
    paaForbudt,
    rettOpp,
    rundBue,
    TYKKELSER,
} from './bygg';
import { dom, type Dom } from './dom';
import { avstand, delOpp, innenfor, loddrett, paaStreken } from './geometri';
import { lagSim, STEG, steg, type Sim } from './sim';
import {
    lagKamera,
    midtpunkt,
    steinTekst,
    tegnBygg,
    tegnKjor,
    tilSkjerm,
    tilVerden,
    type Kamera,
    type Stov,
} from './tegn';
import type { Del, Punkt } from './typer';

type Grep =
    | { slag: 'trykk'; start: Punkt; skjerm: Punkt }
    | { slag: 'ny'; id: number; fra: Punkt }
    | { slag: 'ende'; id: number; ende: 'a' | 'b' }
    | { slag: 'midt'; id: number; forskyv: number };

interface Props {
    brett: Brett;
    nr: number;
    deler: Del[];
    onDeler: (deler: Del[]) => void;
    /** Minste steinmengde det har stått med, eller null. */
    rekord: number | null;
    onKlart: (stein: number) => void;
    onNeste?: () => void;
}

export function Byggeplass({ brett, nr, deler: lagret, onDeler, rekord, onKlart, onNeste }: Props) {
    const lerret = useRef<HTMLCanvasElement>(null);
    const [deler, setDeler] = useState(lagret);
    const [valgt, setValgt] = useState<number | null>(null);
    /** Endene kan bare flyttes når eleven har trykket på delen. Ellers starter et drag en ny del. */
    const [ender, setEnder] = useState(false);
    const [speil, setSpeil] = useState(brett.speil);
    const [fase, setFase] = useState<'bygg' | 'kjor' | 'slutt'>('bygg');
    const [svar, setSvar] = useState<Dom | null>(null);
    const [tykkelse, setTykkelse] = useState(0.6);
    const [utkast, setUtkast] = useState<number | null>(null);
    const [feste, setFeste] = useState<Punkt | null>(null);
    const [kanAngre, setKanAngre] = useState(false);
    const angreliste = useRef<Del[][]>([]);
    const grep = useRef<Grep | null>(null);
    /** Slik det var da draget begynte. */
    const foer = useRef<Del[]>(lagret);
    const sim = useRef<Sim | null>(null);
    const kamera = useRef<Kamera>({ skala: 40, x: 0, y: 0 });

    const stein = brukt(deler);
    const ulovlig = useMemo(
        () => new Set(deler.filter((d) => paaForbudt(d, brett)).map((d) => d.id)),
        [deler, brett]
    );
    const egne = deler.some((d) => !d.fast || d.t !== 0.8);
    const forMye = stein > brett.stein + 0.005;
    const valgtDel = deler.find((d) => d.id === valgt);

    const lagre = useCallback(
        (nye: Del[], forrige: Del[]) => {
            if (nye === forrige) return;
            angreliste.current.push(forrige);
            setKanAngre(true);
            setDeler(nye);
            onDeler(nye);
            setSvar(null);
        },
        [onDeler]
    );

    const angre = useCallback(() => {
        const forrige = angreliste.current.pop();
        if (!forrige) return;
        setKanAngre(angreliste.current.length > 0);
        setDeler(forrige);
        onDeler(forrige);
        setValgt(null);
        setSvar(null);
    }, [onDeler]);

    const slett = useCallback(() => {
        if (valgt === null) return;
        lagre(fjern(deler, valgt, speil), deler);
        setValgt(null);
    }, [deler, valgt, speil, lagre]);

    const start = useCallback(() => {
        sim.current = lagSim({ ...brett, deler });
        setSvar(null);
        setFase('kjor');
    }, [brett, deler]);

    const tilbake = useCallback(() => {
        sim.current = null;
        setFase('bygg');
    }, []);

    /** Hånda vises bare til eleven har gjort grepet. */
    const hint = useMemo(() => {
        if (utkast !== null || fase !== 'bygg') return null;
        if (!egne && brett.fester.length) return { fra: brett.fester[0], til: brett.fester[1] };
        if (!egne && nr === 1) return { fra: deler[0].b, til: deler[1].b };
        const rett = deler.find(
            (d) => d.id === valgt && !loddrett(d) && !d.fast && Math.abs(d.bue) < 0.2
        );
        if (!rett || !svar || svar.klart) return null;
        const m = midtpunkt(rett);
        const { normal } = paaStreken(rett, 0.5);
        const l = avstand(rett.a, rett.b) * 0.2;
        return { fra: m, til: { x: m.x + normal.x * l, y: m.y + normal.y * l } };
    }, [utkast, fase, egne, brett, nr, deler, valgt, svar]);

    // Tegneløkka. Leser siste tilstand fra en ref, så den ikke starter på nytt for hvert drag.
    const bilde = useRef({ deler, valgt, ender, utkast, feste, ulovlig, svar, hint, fase });
    useEffect(() => {
        bilde.current = { deler, valgt, ender, utkast, feste, ulovlig, svar, hint, fase };
    });

    useEffect(() => {
        const el = lerret.current!;
        const c = el.getContext('2d')!;
        const rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let b = 0;
        let h = 0;
        const tilpass = () => {
            b = el.clientWidth;
            h = el.clientHeight;
            const tetthet = Math.min(1.5, window.devicePixelRatio || 1);
            el.width = Math.round(b * tetthet);
            el.height = Math.round(h * tetthet);
            c.setTransform(tetthet, 0, 0, tetthet, 0, 0);
            kamera.current = lagKamera(brett, b, h);
        };
        tilpass();
        const vakt = new ResizeObserver(tilpass);
        vakt.observe(el);

        let forrige = performance.now();
        let rest = 0;
        let stov: Stov[] = [];
        let fart: number[] = [];
        let sist: Sim | null = null;
        let id = 0;

        const kjor = (s: Sim, dt: number) => {
            if (s !== sist) {
                sist = s;
                rest = 0;
                stov = [];
                fart = [];
            }
            // Sakte film fra den første fugen svikter, og til raset er i gang.
            const svikt = s.svikt.length ? s.svikt[s.svikt.length - 1].tid : -9;
            const tempo =
                s.ras !== null ? (s.tid - s.ras < 0.7 ? 0.3 : 0.75) : s.tid - svikt < 0.3 ? 0.2 : 1;
            if (!s.ferdig) {
                rest += dt * tempo;
                while (rest >= STEG && !s.ferdig) {
                    rest -= STEG;
                    steg(s);
                }
                if (s.ferdig) {
                    const d = dom(s, brett);
                    setSvar(d);
                    setFase('slutt');
                    if (d.klart) onKlart(brukt(s.deler));
                    else {
                        // Gjør delen som sviktet klar til å bli endret.
                        const del = s.deler.find((k) => k.id === s.svikt[0]?.fuge.del);
                        setValgt(del && !del.fast ? del.id : null);
                        setEnder(false);
                    }
                }
            }
            // Støv der steiner bråstopper.
            s.klosser.forEach((k, i) => {
                const v = Math.hypot(k.vx, k.vy);
                if (s.ras !== null && (fart[i] ?? 0) - v > 2.2 && stov.length < 90) {
                    for (let n = 0; n < 3; n++) {
                        stov.push({
                            x: k.x + (Math.random() - 0.5) * 0.6,
                            y: k.y - 0.2,
                            vx: (Math.random() - 0.5) * 2.4,
                            vy: Math.random() * 0.9,
                            liv: 1,
                            r: 0.15 + Math.random() * 0.2,
                        });
                    }
                }
                fart[i] = v;
            });
            for (const p of stov) {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vx *= 0.97;
                p.r += dt * 0.5;
                p.liv -= dt * 1.1;
            }
            stov = stov.filter((p) => p.liv > 0);
        };

        const ramme = (naa: number) => {
            id = requestAnimationFrame(ramme);
            const dt = Math.min(0.05, (naa - forrige) / 1000);
            forrige = naa;
            const o = bilde.current;
            const s = sim.current;
            const merke =
                o.svar && !o.svar.klart && o.svar.sted
                    ? { sted: o.svar.sted, pil: o.svar.pil }
                    : null;
            const tid = rolig ? 0 : naa / 1000;
            if (s) {
                kjor(s, dt);
                // Merket kommer i sakte film, akkurat der det begynner å gi etter.
                const straks = !merke && s.ras !== null ? dom(s, brett) : null;
                tegnKjor(c, kamera.current, b, h, {
                    brett,
                    sim: s,
                    stov,
                    klart: !!o.svar?.klart,
                    merke: merke ?? (straks?.sted ? { sted: straks.sted, pil: straks.pil } : null),
                    tid,
                });
            } else tegnBygg(c, kamera.current, b, h, { ...o, brett, merke, tid });
        };
        id = requestAnimationFrame(ramme);
        return () => {
            cancelAnimationFrame(id);
            vakt.disconnect();
        };
    }, [brett, onKlart]);

    useEffect(() => {
        const tast = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && fase === 'bygg') {
                e.preventDefault();
                angre();
            } else if ((e.key === 'Delete' || e.key === 'Backspace') && fase === 'bygg') slett();
            else if (e.key === 'Escape' && fase !== 'bygg') tilbake();
        };
        window.addEventListener('keydown', tast);
        return () => window.removeEventListener('keydown', tast);
    }, [angre, slett, tilbake, fase]);

    const peker = (e: PointerEvent) => {
        const r = lerret.current!.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const ned = (e: PointerEvent<HTMLCanvasElement>) => {
        if (fase !== 'bygg' || grep.current || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const s = peker(e);
        const p = tilVerden(kamera.current, s);
        foer.current = deler;
        if (valgtDel && !valgtDel.fast) {
            const radius = e.pointerType === 'mouse' ? 26 : 36;
            const naer = (q: Punkt) => avstand(tilSkjerm(kamera.current, q), s) < radius;
            const m = midtpunkt(valgtDel);
            if (!loddrett(valgtDel) && naer(m)) {
                const { normal } = paaStreken(valgtDel, 0.5);
                const forskyv = (p.x - m.x) * normal.x + (p.y - m.y) * normal.y;
                grep.current = { slag: 'midt', id: valgtDel.id, forskyv };
                return;
            }
            for (const ende of ['a', 'b'] as const) {
                if (ender && naer(valgtDel[ende])) {
                    grep.current = { slag: 'ende', id: valgtDel.id, ende };
                    return;
                }
            }
        }
        grep.current = { slag: 'trykk', start: p, skjerm: s };
    };

    const flytt = (e: PointerEvent) => {
        const g = grep.current;
        const s = peker(e);
        const p = tilVerden(kamera.current, s);
        if (!g) {
            // Musa viser hvor en ny stein ville festet seg.
            if (fase === 'bygg' && e.pointerType === 'mouse') setFeste(fest(p, brett, deler));
            return;
        }
        if (g.slag === 'trykk') {
            if (avstand(g.skjerm, s) < 10) return;
            const fra = fest(g.start, brett, deler);
            grep.current = { slag: 'ny', id: nesteId(deler), fra };
            setValgt(null);
            return;
        }
        if (g.slag === 'ny') {
            const til = fest(p, brett, foer.current);
            setFeste(til);
            setUtkast(g.id);
            if (avstand(g.fra, til) < KORTEST) {
                setDeler(foer.current);
                return;
            }
            const ny = rettOpp({ id: g.id, a: g.fra, b: til, bue: 0, t: tykkelse });
            setDeler(endre(foer.current, ny, speil));
            return;
        }
        const d = foer.current.find((k) => k.id === g.id)!;
        setUtkast(g.id);
        if (g.slag === 'ende') {
            const til = fest(p, brett, foer.current, [d.id, d.tvilling ?? -1]);
            const annen = g.ende === 'a' ? d.b : d.a;
            if (avstand(til, annen) < KORTEST) return;
            setFeste(til);
            const flyttet = { ...d, [g.ende]: til };
            // rettOpp holder a fast, så den faste enden må ligge der.
            const rett =
                g.ende === 'b'
                    ? rettOpp(flyttet)
                    : (() => {
                          const r = rettOpp({ ...flyttet, a: flyttet.b, b: flyttet.a });
                          return { ...r, a: r.b, b: r.a };
                      })();
            setDeler(endre(foer.current, { ...rett, bue: rundBue(rett, rett.bue) }, speil));
            return;
        }
        // Bøy: hvor langt hånda er fra den rette linja mellom endene.
        const { p: midt, normal } = paaStreken({ ...d, bue: 0 }, 0.5);
        const hoyde = (p.x - midt.x) * normal.x + (p.y - midt.y) * normal.y - d.t / 2 - g.forskyv;
        setDeler(endre(foer.current, { ...d, bue: rundBue(d, hoyde) }, speil));
    };

    const opp = (e: PointerEvent) => {
        const g = grep.current;
        grep.current = null;
        setUtkast(null);
        setFeste(null);
        if (!g) return;
        if (g.slag === 'trykk') {
            const p = tilVerden(kamera.current, peker(e));
            // Den øverste først. Litt slingringsmonn, for tynne steiner er små på skjermen.
            const treff = [...deler]
                .reverse()
                .find((d) =>
                    delOpp(d).steiner.some((s) =>
                        [0, 0.2, -0.2].some((k) =>
                            [0, 0.2, -0.2].some((m) => innenfor(s, { x: p.x + k, y: p.y + m }))
                        )
                    )
                );
            setValgt(treff?.id ?? null);
            setEnder(true);
            if (treff && !treff.fast) setTykkelse(treff.t);
            return;
        }
        if (deler === foer.current) return;
        lagre(deler, foer.current);
        setValgt(g.id);
        if (g.slag === 'ny') setEnder(false);
    };

    const avbryt = () => {
        if (!grep.current) return;
        grep.current = null;
        setDeler(foer.current);
        setUtkast(null);
        setFeste(null);
    };

    const nesteTykkelse = (retning: 1 | -1) => {
        const naa = valgtDel?.t ?? tykkelse;
        const minst = valgtDel?.fast ? 0.8 : TYKKELSER[0];
        const t = TYKKELSER[TYKKELSER.indexOf(naa) + retning];
        if (t === undefined || t < minst) return;
        if (valgtDel) lagre(endre(deler, { ...valgtDel, t }, speil), deler);
        if (!valgtDel?.fast) setTykkelse(t);
    };

    const naaT = valgtDel?.t ?? tykkelse;
    const hinder = ulovlig.size
        ? brett.soner[0].slag === 'vann'
            ? 'Det røde står i elva. Der er det for dypt.'
            : 'Det røde står i veien for folk.'
        : forMye
          ? 'Du har brukt for mye stein.'
          : null;

    return (
        <div className="absolute inset-0 select-none">
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                onPointerDown={ned}
                onPointerMove={flytt}
                onPointerUp={opp}
                onPointerCancel={avbryt}
                onPointerLeave={() => !grep.current && setFeste(null)}
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[68px] items-center justify-end px-4">
                <p
                    className={`absolute left-1/2 m-0 max-w-[36%] -translate-x-1/2 text-center text-lg leading-snug font-bold ${fase === 'bygg' ? 'text-blekk' : 'text-white'}`}
                >
                    {brett.maal}
                </p>
                <div className="w-52 rounded-flate bg-side px-4 py-2 text-blekk">
                    <div className="flex justify-between text-sm font-bold">
                        <span>Stein</span>
                        <span className={forMye ? 'text-red-700' : ''}>
                            {steinTekst(stein)} av {steinTekst(brett.stein)}
                        </span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-pille">
                        <div
                            className={`h-full rounded-full ${forMye ? 'bg-red-600' : 'bg-blekk'}`}
                            style={{ width: `${Math.min(100, (stein / brett.stein) * 100)}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 flex min-h-[76px] items-center gap-2 bg-side px-4 py-2 text-blekk">
                {fase === 'bygg' && (
                    <>
                        <Button
                            variant="rolig"
                            size="liten"
                            icon={<Undo2 size={20} />}
                            onClick={angre}
                            disabled={!kanAngre}
                        >
                            Angre
                        </Button>
                        <div className="flex items-center gap-1 rounded-full bg-pille">
                            <Button
                                variant="rolig"
                                size="liten"
                                aria-label="Tynnere"
                                onClick={() => nesteTykkelse(-1)}
                                disabled={naaT <= (valgtDel?.fast ? 0.8 : TYKKELSER[0])}
                            >
                                <Minus size={20} />
                            </Button>
                            <span className="w-24 text-center text-sm leading-tight font-bold">
                                {valgtDel?.fast ? 'Veggen' : 'Tykkelse'}
                                <br />
                                {steinTekst(naaT)} m
                            </span>
                            <Button
                                variant="rolig"
                                size="liten"
                                aria-label="Tykkere"
                                onClick={() => nesteTykkelse(1)}
                                disabled={naaT >= TYKKELSER[TYKKELSER.length - 1]}
                            >
                                <Plus size={20} />
                            </Button>
                        </div>
                        <Button
                            variant="rolig"
                            size="liten"
                            icon={<Trash2 size={20} />}
                            onClick={slett}
                            disabled={!valgtDel || !!valgtDel.fast}
                        >
                            Fjern
                        </Button>
                        {brett.speil && (
                            <Button
                                variant={speil ? 'aksent' : 'rolig'}
                                size="liten"
                                icon={<FlipHorizontal2 size={20} />}
                                aria-pressed={speil}
                                onClick={() => setSpeil(!speil)}
                            >
                                Likt på begge sider
                            </Button>
                        )}
                        <p
                            className={`m-0 flex-1 px-2 text-right text-sm font-bold ${hinder ? 'text-red-700' : 'text-dempet'}`}
                        >
                            {hinder ?? svar?.raad}
                        </p>
                        <Button onClick={start} disabled={!!hinder || !egne}>
                            Ta bort stillaset
                        </Button>
                    </>
                )}
                {fase === 'kjor' && (
                    <>
                        <p className="m-0 flex flex-1 items-center gap-2 text-base">
                            <span className="h-3 w-8 rounded-full bg-[#ffc24d]" />
                            Steinen blir klemt
                            <span className="ml-5 h-4 w-4 rounded-full bg-[#ff4d3d]" />
                            Steinen blir strukket
                        </p>
                        <Button variant="rolig" onClick={tilbake}>
                            Stopp
                        </Button>
                    </>
                )}
                {fase === 'slutt' && svar && (
                    <>
                        <div className="flex-1" role="status">
                            <p className="m-0 text-lg leading-snug font-bold">
                                {svar.klart && 'Det står! '}
                                {svar.tekst}
                            </p>
                            <p className="m-0 text-base leading-snug text-dempet">
                                {svar.klart
                                    ? `${brett.historie} ${
                                          rekord !== null && rekord < stein - 0.05
                                              ? `Ditt beste er ${steinTekst(rekord)} stein.`
                                              : `Du brukte ${steinTekst(stein)} stein. Klarer du det med mindre?`
                                      }`
                                    : svar.raad}
                            </p>
                        </div>
                        <Button variant="rolig" onClick={start}>
                            Se igjen
                        </Button>
                        <Button
                            variant={svar.klart && onNeste ? 'rolig' : 'mork'}
                            onClick={tilbake}
                        >
                            Bygg videre
                        </Button>
                        {svar.klart && onNeste && <Button onClick={onNeste}>Neste brett</Button>}
                    </>
                )}
            </div>
        </div>
    );
}
