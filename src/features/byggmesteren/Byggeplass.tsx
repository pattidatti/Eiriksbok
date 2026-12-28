// Selve brettet: lerretet, grepene og knappene. Fysikken ligger i sim.ts, byggereglene i bygg.ts.

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, FlipHorizontal2, Minus, Plus, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import type { Brett, Steg } from './brett';
import {
    brukt,
    endre,
    fest,
    fjern,
    heltOver,
    KORTEST,
    nesteId,
    paaForbudt,
    rettOpp,
    rundBue,
    TYKKELSER,
} from './bygg';
import { dom, type Dom } from './dom';
import { avstand, delOpp, loddrett, naermestPaa, paaStreken } from './geometri';
import { Knapp } from './Knapp';
import { fulltSkyv, lagSim, STEG, steg, type Sim } from './sim';
import {
    lagKamera,
    lupe,
    midtpunkt,
    steinTekst,
    tegnBygg,
    tegnKjor,
    tilSkjerm,
    tilVerden,
    type Form,
    type Kamera,
    type Stov,
} from './tegn';
import { lyder } from './lyd';
import { STIL } from './stil';
import type { Del, Punkt } from './typer';

/** Treffområdet for et håndtak, i piksler fra midten. Dobbelt så bredt på det hele. */
const TREFF = { mus: 24, finger: 34 };
/** Så langt en finger kan bomme på et feste, i piksler. */
const REKKE = 24;

/** Buen som er lagt ut på brettet, er klar til å bøyes med en gang. */
const klarDel = (deler: Del[]) =>
    deler.find((d) => d.t0 && !d.laast && !d.fast && !loddrett(d))?.id ?? null;

type Grep =
    | { slag: 'trykk'; start: Punkt; skjerm: Punkt }
    | { slag: 'ny'; id: number; fra: Punkt }
    | { slag: 'ende'; id: number; ende: 'a' | 'b' }
    | { slag: 'midt'; id: number; forskyv: number };

interface Props {
    brett: Brett;
    deler: Del[];
    onDeler: (deler: Del[]) => void;
    /** Minste steinmengde det har stått med, eller null. */
    rekord: number | null;
    onKlart: (stein: number) => void;
    onMeny: () => void;
    onNeste?: () => void;
}

export function Byggeplass({
    brett,
    deler: lagret,
    onDeler,
    rekord,
    onKlart,
    onMeny,
    onNeste,
}: Props) {
    const rot = useRef<HTMLDivElement>(null);
    const lerret = useRef<HTMLCanvasElement>(null);
    const [deler, setDeler] = useState(lagret);
    const [valgt, setValgt] = useState<number | null>(() => klarDel(lagret));
    /** Endene kan bare flyttes når eleven har trykket på delen. Ellers starter et drag en ny del. */
    const [ender, setEnder] = useState(false);
    const [speil, setSpeil] = useState(brett.speil);
    const [fase, setFase] = useState<'bygg' | 'kjor' | 'slutt'>('bygg');
    const [svar, setSvar] = useState<Dom | null>(null);
    const [tykkelse, setTykkelse] = useState(brett.t ?? 0.6);
    const [utkast, setUtkast] = useState<number | null>(null);
    const [feste, setFeste] = useState<Punkt | null>(null);
    const [form, setForm] = useState<Form>('vid');
    const [forsok, setForsok] = useState(0);
    /** Største skyv i dette og forrige forsøk, i kN. */
    const [skyvet, setSkyvet] = useState<number[]>([]);
    const [kanAngre, setKanAngre] = useState(false);
    const angreliste = useRef<Del[][]>([]);
    const grep = useRef<Grep | null>(null);
    /** Slik det var da draget begynte. */
    const foer = useRef<Del[]>(lagret);
    /** Delen som nettopp ble lagt, så steinene kan sprette på plass. */
    const lagt = useRef<{ id: number; tid: number } | null>(null);
    const sim = useRef<Sim | null>(null);
    const kamera = useRef<Kamera>({ skala: 40, x: 0, y: 0 });
    /** Fingeren på skjermen, når det er en finger og ikke en mus. */
    const finger = useRef<Punkt | null>(null);
    const halv = form === 'staaende' && speil;

    const stein = brukt(deler);
    const ulovlig = useMemo(
        () => new Set(deler.filter((d) => paaForbudt(d, brett)).map((d) => d.id)),
        [deler, brett]
    );
    const endret = deler !== brett.start;
    const harSten = deler.some((d) => !d.fast);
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

    const paaNytt = useCallback(() => {
        if (deler === brett.start) return;
        lagre(brett.start, deler);
        setValgt(klarDel(brett.start));
    }, [deler, brett, lagre]);

    const slett = useCallback(() => {
        if (valgt === null) return;
        lagre(fjern(deler, valgt, speil), deler);
        setValgt(null);
    }, [deler, valgt, speil, lagre]);

    const start = useCallback(() => {
        sim.current = lagSim({ ...brett, deler });
        lyder.stillas();
        setSvar(null);
        setForsok((n) => n + 1);
        setFase('kjor');
    }, [brett, deler]);

    const tilbake = useCallback(() => {
        sim.current = null;
        setFase('bygg');
    }, []);

    /** Det første steget som ikke er gjort. */
    const naa: Steg | undefined = brett.steg.find((g) => !g.gjort(deler, forsok));
    const hint = useMemo(() => {
        if (utkast !== null || fase !== 'bygg') return null;
        if (naa?.vis && naa.vis !== 'knapp') return naa.vis;
        if (brett.steg.length) return null;
        if (!endret && brett.fester.length) return { fra: brett.fester[0], til: brett.fester[1] };
        // En rett bjelke som nettopp sprakk: vis at midten kan dras opp.
        const rett = deler.find(
            (d) => d.id === valgt && !loddrett(d) && !d.fast && Math.abs(d.bue) < 0.2
        );
        if (!rett || !svar || svar.klart) return null;
        const m = midtpunkt(rett);
        const { normal } = paaStreken(rett, 0.5);
        const l = avstand(rett.a, rett.b) * 0.2;
        return { fra: m, til: { x: m.x + normal.x * l, y: m.y + normal.y * l } };
    }, [utkast, fase, naa, brett, endret, deler, valgt, svar]);

    // Tegneløkka. Leser siste tilstand fra en ref, så den ikke starter på nytt for hvert drag.
    const bilde = useRef({
        deler,
        valgt,
        ender,
        utkast,
        feste,
        ulovlig,
        svar,
        hint,
        fase,
        form,
        halv,
    });
    useEffect(() => {
        bilde.current = {
            deler,
            valgt,
            ender,
            utkast,
            feste,
            ulovlig,
            svar,
            hint,
            fase,
            form,
            halv,
        };
    });

    useEffect(() => {
        const el = lerret.current!;
        const c = el.getContext('2d')!;
        const rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let b = 0;
        let h = 0;
        let tetthet = 1;
        const tilpass = () => {
            b = el.clientWidth;
            h = el.clientHeight;
            tetthet = Math.min(2, window.devicePixelRatio || 1);
            el.width = Math.round(b * tetthet);
            el.height = Math.round(h * tetthet);
            c.setTransform(tetthet, 0, 0, tetthet, 0, 0);
        };
        tilpass();
        let ny = true;
        const vakt = new ResizeObserver(tilpass);
        vakt.observe(el);

        let forrige = performance.now();
        let rest = 0;
        let stov: Stov[] = [];
        let fart: number[] = [];
        let sist: Sim | null = null;
        let id = 0;
        /** Hvor mye skjermen rister, i piksler, og når det ble klart. */
        let rist = 0;
        let festFra: number | null = null;

        const kjor = (s: Sim, dt: number) => {
            if (s !== sist) {
                sist = s;
                rest = 0;
                stov = [];
                fart = [];
                festFra = null;
            }
            // Sakte film fra den første fugen svikter, og til raset er i gang.
            const svikt = s.svikt.length ? s.svikt[s.svikt.length - 1].tid : -9;
            const tempo =
                s.ras !== null ? (s.tid - s.ras < 0.7 ? 0.3 : 0.75) : s.tid - svikt < 0.3 ? 0.2 : 1;
            if (!s.ferdig) {
                rest += dt * tempo;
                const [sviktet, raste] = [s.svikt.length, s.ras !== null];
                while (rest >= STEG && !s.ferdig) {
                    rest -= STEG;
                    steg(s);
                }
                if (s.svikt.length > sviktet) lyder.knekk();
                if (s.ras !== null && !raste) {
                    lyder.ras();
                    rist = 7;
                }
                if (s.ferdig) {
                    const d = dom(s, brett);
                    setSvar(d);
                    setFase('slutt');
                    if (d.klart) {
                        lyder.staar();
                        festFra = performance.now();
                    }
                    if (brett.visSkyv) {
                        const maalt = fulltSkyv({ ...brett, deler: s.deler });
                        setSkyvet((f) => [...f.slice(-1), maalt]);
                    }
                    if (d.klart) onKlart(brukt(s.deler));
                    else {
                        // Gjør delen som sviktet klar til å bli endret.
                        const del = s.deler.find((k) => k.id === s.svikt[0]?.fuge.del);
                        setValgt(
                            klarDel(s.deler) ?? (del && !del.fast && !del.laast ? del.id : null)
                        );
                        setEnder(false);
                    }
                }
            }
            // Støv der steiner bråstopper.
            s.klosser.forEach((k, i) => {
                const v = Math.hypot(k.vx, k.vy);
                if (s.ras !== null && (fart[i] ?? 0) - v > 2.2 && stov.length < 90) {
                    rist = Math.min(7, rist + 1.5);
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
            // Kameraet glir på plass når skjermen snus eller panelet nede endrer høyde.
            const til = lagKamera(brett, b, h, o.form, o.halv);
            const k = kamera.current;
            const fart0 = ny || rolig ? 1 : grep.current ? 0 : 0.18;
            ny = false;
            k.skala += (til.skala - k.skala) * fart0;
            k.x += (til.x - k.x) * fart0;
            k.y += (til.y - k.y) * fart0;
            const merke =
                o.svar && !o.svar.klart && o.svar.sted
                    ? { sted: o.svar.sted, pil: o.svar.pil }
                    : null;
            const tid = rolig ? 0 : naa / 1000;
            if (s) {
                kjor(s, dt);
                // Merket kommer i sakte film, akkurat der det begynner å gi etter.
                rist *= Math.exp(-dt * 7);
                const skjelv = rolig || rist < 0.3 ? 0 : rist;
                const kam = {
                    ...k,
                    x: k.x + Math.sin(naa * 0.071) * skjelv,
                    y: k.y + Math.cos(naa * 0.093) * skjelv,
                };
                const straks = !merke && s.ras !== null ? dom(s, brett) : null;
                tegnKjor(c, kam, b, h, {
                    brett,
                    sim: s,
                    stov,
                    klart: !!o.svar?.klart,
                    fest: festFra === null || rolig ? undefined : (naa - festFra) / 1000,
                    merke: merke ?? (straks?.sted ? { sted: straks.sted, pil: straks.pil } : null),
                    tid,
                });
            } else {
                const ny = lagt.current;
                const alder = ny ? (naa - ny.tid) / 1000 : 9;
                tegnBygg(c, k, b, h, {
                    ...o,
                    brett,
                    merke,
                    tid,
                    lagt: ny && alder < 1.2 && !rolig ? { id: ny.id, alder } : null,
                });
                const g = grep.current;
                if (finger.current && g && g.slag !== 'trykk') {
                    const del = o.deler.find((d) => d.id === g.id);
                    const punkt = g.slag === 'midt' && del ? midtpunkt(del) : o.feste;
                    if (punkt) lupe(c, tetthet, b, finger.current, tilSkjerm(k, punkt));
                }
            }
        };
        id = requestAnimationFrame(ramme);
        return () => {
            cancelAnimationFrame(id);
            vakt.disconnect();
        };
    }, [brett, onKlart]);

    // Lav skjerm får knappene på siden, smal skjerm får dem under.
    useEffect(() => {
        const el = rot.current!;
        const maal = () => {
            const [b, h] = [el.clientWidth, el.clientHeight];
            setForm(h > b ? 'staaende' : h < 500 ? 'liggende' : 'vid');
        };
        maal();
        const vakt = new ResizeObserver(maal);
        vakt.observe(el);
        return () => vakt.disconnect();
    }, []);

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
        finger.current = e.pointerType === 'mouse' ? null : s;
        foer.current = deler;
        if (valgtDel && !valgtDel.fast) {
            const radius = e.pointerType === 'mouse' ? TREFF.mus : TREFF.finger;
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
        const rekke = Math.max(0.6, REKKE / kamera.current.skala);
        if (finger.current) finger.current = s;
        if (!g) {
            // Musa viser hvor en ny stein ville festet seg.
            if (fase === 'bygg' && e.pointerType === 'mouse') {
                setFeste(fest(p, brett, deler, [], rekke));
            }
            return;
        }
        if (g.slag === 'trykk') {
            if (avstand(g.skjerm, s) < 10) return;
            const fra = fest(g.start, brett, deler, [], rekke);
            grep.current = { slag: 'ny', id: nesteId(deler), fra };
            setValgt(null);
            return;
        }
        if (g.slag === 'ny') {
            const til = fest(p, brett, foer.current, [], rekke);
            setFeste(til);
            setUtkast(g.id);
            if (avstand(g.fra, til) < KORTEST) {
                setDeler(foer.current);
                return;
            }
            const rett = rettOpp({ id: g.id, a: g.fra, b: til, bue: 0, t: tykkelse });
            const ny = speil ? heltOver(rett) : rett;
            setDeler(endre(foer.current, ny, speil));
            return;
        }
        const d = foer.current.find((k) => k.id === g.id)!;
        setUtkast(g.id);
        if (g.slag === 'ende') {
            const til = fest(p, brett, foer.current, [d.id, d.tvilling ?? -1], rekke);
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
        const medFinger = finger.current !== null;
        finger.current = null;
        setUtkast(null);
        setFeste(null);
        if (!g) return;
        if (g.slag !== 'trykk' && foer.current !== deler) lyder.legg();
        if (g.slag === 'trykk') {
            const p = tilVerden(kamera.current, peker(e));
            // Den nærmeste, med slingringsmonn i piksler: tynne steiner er små på skjermen.
            const monn = (medFinger ? 22 : 10) / kamera.current.skala;
            let treff: Del | undefined;
            let best = monn;
            for (const d of deler) {
                if (d.laast) continue;
                for (const stein of delOpp(d).steiner) {
                    const naer = naermestPaa(stein, p).d;
                    if (naer < best) {
                        best = naer;
                        treff = d;
                    }
                }
            }
            setValgt(treff?.id ?? null);
            setEnder(true);
            if (treff && !treff.fast) setTykkelse(treff.t);
            return;
        }
        if (deler === foer.current) return;
        lagre(deler, foer.current);
        setValgt(g.id);
        if (g.slag === 'ny') {
            setEnder(false);
            lagt.current = { id: g.id, tid: performance.now() };
        }
    };

    const avbryt = () => {
        if (!grep.current) return;
        grep.current = null;
        finger.current = null;
        setDeler(foer.current);
        setUtkast(null);
        setFeste(null);
    };

    const naaT = valgtDel?.t ?? tykkelse;

    const nesteTykkelse = (retning: 1 | -1) => {
        const minst = valgtDel?.t0 ?? TYKKELSER[0];
        const t = TYKKELSER[TYKKELSER.indexOf(naaT) + retning];
        if (t === undefined || t < minst) return;
        if (valgtDel) lagre(endre(deler, { ...valgtDel, t }, speil), deler);
        if (!valgtDel?.fast) setTykkelse(t);
    };

    const hinder = ulovlig.size
        ? brett.soner[0].slag === 'vann'
            ? 'Elva er for dyp til å bygge i'
            : 'Det røde står i veien for folk'
        : forMye
          ? 'Du har brukt for mye stein'
          : null;
    // Etter et ras er rådet viktigere enn «Ta bort stillaset».
    // På skolen er det neste steget rådet, så hånda og teksten sier det samme.
    const steget = naa && naa.vis !== 'knapp' ? naa.tekst : undefined;
    const raad = svar && !svar.klart ? (steget ?? svar.raad) : undefined;
    const beskjed = hinder ?? raad ?? naa?.tekst ?? brett.maal;
    const pekPaaKnapp = !hinder && naa?.vis === 'knapp';
    const smal = form !== 'vid';
    const [siste, forrige] = [skyvet[skyvet.length - 1], skyvet[skyvet.length - 2]];

    const verktoy = (
        <>
            <Knapp rund={smal} aria-label="Angre" onClick={angre} disabled={!kanAngre}>
                <Undo2 size={22} aria-hidden />
                {!smal && 'Angre'}
            </Knapp>
            {!brett.enkel && (
                <div className="flex items-center rounded-full bg-pille">
                    <Knapp
                        rund
                        aria-label="Tynnere"
                        onClick={() => nesteTykkelse(-1)}
                        disabled={naaT <= (valgtDel?.t0 ?? TYKKELSER[0])}
                    >
                        <Minus size={22} aria-hidden />
                    </Knapp>
                    <span className="w-12 text-center text-sm leading-tight font-bold">
                        {valgtDel?.fast ? 'Vegg' : 'Tykk'}
                        <br />
                        {steinTekst(naaT)} m
                    </span>
                    <Knapp
                        rund
                        aria-label="Tykkere"
                        onClick={() => nesteTykkelse(1)}
                        disabled={naaT >= TYKKELSER[TYKKELSER.length - 1]}
                    >
                        <Plus size={22} aria-hidden />
                    </Knapp>
                </div>
            )}
            <Knapp
                rund={smal}
                aria-label="Fjern"
                onClick={slett}
                disabled={!valgtDel || !!valgtDel.t0}
            >
                <Trash2 size={22} aria-hidden />
                {!smal && 'Fjern'}
            </Knapp>
            {brett.speil && !brett.enkel && (
                <Knapp
                    rund={smal}
                    slag={speil ? 'aksent' : 'rolig'}
                    aria-label="Likt på begge sider"
                    aria-pressed={speil}
                    onClick={() => setSpeil(!speil)}
                >
                    <FlipHorizontal2 size={22} aria-hidden />
                    {!smal && 'Likt på begge sider'}
                </Knapp>
            )}
        </>
    );

    const tegnforklaring = (
        <p className="m-0 flex flex-wrap items-center gap-x-5 gap-y-1 text-base">
            {[
                ['Klemt', 'h-3 w-7 rounded-full', STIL.farge.trykk],
                ['Strukket', 'h-4 w-4 rounded-full', STIL.farge.strekk],
                ['Skyv', 'h-3 w-7', STIL.farge.skyv],
            ].map(([ord, form, farge]) => (
                <span key={ord} className="flex items-center gap-2">
                    <span className={form} style={{ backgroundColor: farge }} />
                    {ord}
                </span>
            ))}
        </p>
    );

    const paaSiden = form === 'liggende' && fase !== 'slutt';
    const stable = form === 'staaende';

    return (
        <div
            ref={rot}
            className={`flex h-full w-full touch-manipulation select-none ${paaSiden ? 'flex-row' : 'flex-col'}`}
        >
            <div className="relative min-h-0 min-w-0 flex-1">
                <canvas
                    ref={lerret}
                    className="absolute inset-0 h-full w-full touch-none"
                    onPointerDown={ned}
                    onPointerMove={flytt}
                    onPointerUp={opp}
                    onPointerCancel={avbryt}
                    onPointerLeave={() => !grep.current && setFeste(null)}
                />
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2 p-2">
                    <Knapp
                        className="pointer-events-auto bg-side! pr-4! pl-2!"
                        onClick={onMeny}
                        aria-label="Til menyen"
                    >
                        <ChevronLeft size={22} aria-hidden />
                        {brett.navn}
                    </Knapp>
                    {fase === 'bygg' && endret && (
                        <Knapp
                            rund
                            className="pointer-events-auto bg-side!"
                            onClick={paaNytt}
                            aria-label="Start på nytt"
                        >
                            <RotateCcw size={20} aria-hidden />
                        </Knapp>
                    )}
                    <span className="flex-1" />
                    {!brett.enkel && (
                        <div className="w-32 rounded-flate bg-side px-3 py-1.5 text-blekk">
                            <div className="flex justify-between text-sm font-bold">
                                <span>Stein</span>
                                <span className={forMye ? 'text-red-700' : ''}>
                                    {steinTekst(stein)}/{steinTekst(brett.stein)}
                                </span>
                            </div>
                            <div className="mt-1 h-2 overflow-hidden rounded-full bg-pille">
                                <div
                                    className={`h-full rounded-full ${forMye ? 'bg-red-600' : 'bg-blekk'}`}
                                    style={{
                                        width: `${Math.min(100, (stein / brett.stein) * 100)}%`,
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>
                {fase === 'bygg' && (
                    <p
                        role="status"
                        className={`pointer-events-none absolute left-1/2 m-0 -translate-x-1/2 rounded-full bg-side px-4 py-2 text-center text-base leading-snug font-bold ${stable ? 'top-[62px] w-max max-w-[94%]' : 'top-2 max-w-[48%]'} ${hinder ? 'text-red-700' : 'text-blekk'}`}
                    >
                        {beskjed}
                    </p>
                )}
            </div>

            <div
                className={`bg-side text-blekk ${paaSiden ? 'flex w-44 shrink-0 flex-col justify-end gap-2 overflow-y-auto p-2' : `flex shrink-0 gap-2 px-3 py-2 ${stable ? 'flex-col' : 'min-h-[68px] items-center'}`}`}
            >
                {fase === 'bygg' && (
                    <>
                        <div
                            className={`flex gap-2 ${paaSiden ? 'flex-1 flex-wrap content-start justify-center' : stable ? 'justify-between' : ''}`}
                        >
                            {verktoy}
                        </div>
                        {!paaSiden && !stable && <span className="flex-1" />}
                        <Knapp
                            slag="mork"
                            className={
                                pekPaaKnapp ? 'animate-pulse ring-4 ring-aksent ring-offset-2' : ''
                            }
                            onClick={start}
                            disabled={!!hinder || !harSten}
                        >
                            Ta bort stillaset
                        </Knapp>
                    </>
                )}
                {fase === 'kjor' && (
                    <>
                        <div className="flex flex-1 items-center">{tegnforklaring}</div>
                        <Knapp onClick={tilbake}>Stopp</Knapp>
                    </>
                )}
                {fase === 'slutt' && svar && (
                    <>
                        <div className="flex-1" role="status">
                            <p className="m-0 text-lg leading-snug font-bold">
                                {svar.klart && 'Det står! '}
                                {svar.tekst}
                            </p>
                            {brett.visSkyv && siste > 0 && forrige > 0 && (
                                <p className="m-0 text-base font-bold text-aksent">
                                    Skyvet er {steinTekst(siste / 9.81)} tonn. Før var det{' '}
                                    {steinTekst(forrige / 9.81)} tonn.
                                </p>
                            )}
                            <p className="m-0 mt-0.5 text-base leading-snug text-dempet">
                                {svar.klart ? brett.ekte : raad && raad.replace(/([^.!?])$/, '$1.')}
                                {svar.klart &&
                                    !brett.enkel &&
                                    (rekord !== null && rekord < stein - 0.05
                                        ? ` Ditt beste er ${steinTekst(rekord)} stein.`
                                        : ` Du brukte ${steinTekst(stein)} stein. Klarer du mindre?`)}
                            </p>
                        </div>
                        <div
                            className={`flex gap-2 ${stable ? '[&>*]:flex-1 [&>*]:px-1 [&>*]:whitespace-nowrap' : ''}`}
                        >
                            <Knapp onClick={start}>Se igjen</Knapp>
                            <Knapp slag={svar.klart ? 'rolig' : 'mork'} onClick={tilbake}>
                                Bygg videre
                            </Knapp>
                            {svar.klart && (
                                <Knapp slag="mork" onClick={onNeste ?? onMeny}>
                                    {onNeste ? 'Neste' : 'Ferdig'}
                                </Knapp>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
