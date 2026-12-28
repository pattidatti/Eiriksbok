// Kureren (`/test/kureren`): gråboks av snikespillet. Ikke lenket fra Øving.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLayout } from '../../context/LayoutContext';
import { erSkygge, finnSted, finnVei, friBane, STEDER } from './kart';
import { lyder, settLyd } from './lyd';
import { Scene, type Effekt } from './scene';
import {
    ANTALL_NETTER,
    kjennerDeg,
    lagNatt,
    roptAv,
    STEG,
    steg,
    vedDor,
    type Natt,
    type Nett,
} from './sim';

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

type Kort = { type: 'fanget'; grunn: string } | { type: 'levert' } | { type: 'slutt' };

const TOMT: Nett = { levert: [] };

/** Én beskjed om gangen, og bare det eleven trenger nå. */
const beskjed = (n: Natt, nattNr: number, gaatt: boolean): string => {
    if (n.vakter.some((v) => v.tilstand === 'jakter')) return 'Løp! Rundt et hjørne!';
    if (!gaatt) return nattNr === 1 ? 'Gå med piltastene, eller hold fingeren' : 'Hent nye aviser';
    if (vedDor(n)) return 'Stå stille';
    if (n.vakter.some((v) => v.tilstand === 'sjekker')) return 'Han merket noe. Bort!';
    if (n.pakke) return 'Velg hvor avisene skal';
    if (nattNr === 1 && n.tid > 4 && n.tid < 11) return 'Skyggen skjuler deg';
    return 'Hent avisene i trykkeriet';
};

const Nettet = ({ nett }: { nett: Nett }) => {
    const kjenner = kjennerDeg(nett);
    return (
        <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Nettet ditt">
            <span className="rounded-full bg-aksent px-3 py-1 font-bold text-white">Du</span>
            {STEDER.filter((s) => s.serDeg).map((s) => {
                const vet = kjenner.includes(s);
                return (
                    <span
                        key={s.id}
                        className={`rounded-full border-2 px-3 py-1 font-bold ${
                            vet ? 'border-orange-500 text-orange-700' : 'border-linje text-dempet'
                        }`}
                    >
                        {s.navn} {vet ? 'vet hvem du er' : 'vet ingenting'}
                    </span>
                );
            })}
        </div>
    );
};

export function KurerenPage() {
    const { setHideHeader } = useLayout();
    const navigate = useNavigate();
    const lerret = useRef<HTMLCanvasElement>(null);
    const natt = useRef<Natt>(lagNatt(TOMT));
    const taster = useRef(new Set<string>());
    const peker = useRef<{ id: number; x: number; y: number } | null>(null);
    const kast = useRef(false);
    const [nett, setNett] = useState<Nett>(TOMT);
    const [runde, setRunde] = useState(0);
    const [kort, setKort] = useState<Kort | null>(null);
    const [tatt, setTatt] = useState(0);
    const [lyd, setLyd] = useState(true);
    const [vis, setVis] = useState({ steiner: 3, tekst: '' });
    const nattNr = Math.min(ANTALL_NETTER, nett.levert.length + 1);

    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);

    const start = useCallback((nytt: Nett) => {
        natt.current = lagNatt(nytt);
        taster.current.clear();
        peker.current = null;
        kast.current = false;
        setNett(nytt);
        setKort(null);
        setRunde((r) => r + 1);
    }, []);

    const videre = useCallback(() => {
        if (!kort) return;
        if (kort.type === 'levert') start({ levert: [...nett.levert, natt.current.levertTil!] });
        else if (kort.type === 'fanget') start(nett);
        else {
            setTatt(0);
            start(TOMT);
        }
    }, [kort, nett, start]);

    // Tastene
    useEffect(() => {
        const ned = (e: KeyboardEvent) => {
            if (kort) {
                if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) {
                    e.preventDefault();
                    videre();
                }
                return;
            }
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
        };
        window.addEventListener('keydown', ned);
        window.addEventListener('keyup', opp);
        window.addEventListener('blur', slipp);
        return () => {
            window.removeEventListener('keydown', ned);
            window.removeEventListener('keyup', opp);
            window.removeEventListener('blur', slipp);
        };
    }, [kort, videre]);

    // Spilløkka
    useEffect(() => {
        const scene = new Scene();
        const c = lerret.current!;
        let effekter: Effekt[] = [];
        let forrige = performance.now();
        let rest = 0;
        let sakte = 0;
        let gaatt = false;
        const startet = performance.now();
        let grunn = '';
        let hjerte = 0;
        let sisteTekst = '';
        let sisteSteiner = -1;
        let ferdig = false;
        let id = 0;

        const kommando = () => {
            const n = natt.current;
            let dx = 0;
            let dy = 0;
            for (const t of taster.current) {
                dx += RETNING[t]?.[0] ?? 0;
                dy += RETNING[t]?.[1] ?? 0;
            }
            let lop = taster.current.has('lop');
            const p = peker.current;
            if (p && !dx && !dy) {
                const m = scene.tilKart(p.x, p.y);
                const lengde = Math.hypot(m.x - n.spiller.x, m.y - n.spiller.y);
                if (lengde > 0.2) {
                    // Rundt hjørner følger kureren gata i stedet for å gni mot veggen.
                    const maal = (!friBane(n.spiller, m) && finnVei(n.spiller, m)[0]) || m;
                    dx = maal.x - n.spiller.x;
                    dy = maal.y - n.spiller.y;
                    // Langt unna fingeren betyr løp.
                    lop ||= lengde > 5;
                }
            }
            const stein = kast.current;
            kast.current = false;
            return { dx, dy, lop, stein };
        };

        const hoer = (n: Natt) => {
            for (const h of n.hendelser) {
                if ('x' in h) effekter.push({ hendelse: h, alder: 0 });
                if (h.type === 'lyd') (h.stein ? lyder.stein : lyder.loepesteg)();
                else if (h.type === 'hm') lyder.hm();
                else if (h.type === 'hentet') lyder.hentet();
                else if (h.type === 'levert') lyder.levert();
                else if (h.type === 'fanget') lyder.fanget();
                else if (h.type === 'oppdaget') {
                    lyder.oppdaget();
                    sakte = 0.55;
                    grunn = n.spiller.lop
                        ? 'Støvlene dine bråkte. Vakta hørte at du løp.'
                        : erSkygge(n.spiller.x, n.spiller.y)
                          ? 'Du kom for nær vakta. Da hjelper ikke skyggen.'
                          : 'Du gikk i månelyset. Der ser vakta langt.';
                }
            }
        };

        const bilde = (naa: number) => {
            const n = natt.current;
            const dt = Math.min(0.1, (naa - forrige) / 1000);
            forrige = naa;
            sakte = Math.max(0, sakte - dt);
            gaatt ||= taster.current.size > 0 || !!peker.current || kast.current;
            // Etter første forsøk går klokka av seg selv, så eleven kan vente på en vakt.
            gaatt ||= runde > 0 && naa - startet > 1800;
            // Aller første gang står tida stille til eleven tar et steg.
            if (gaatt && !ferdig) rest += dt * (sakte > 0 ? 0.3 : 1);
            while (rest >= STEG && !n.slutt) {
                rest -= STEG;
                steg(n, kommando());
                hoer(n);
            }
            effekter = effekter.filter((e) => (e.alder += dt) < 0.7);
            const jaktes = n.vakter.some((v) => v.tilstand === 'jakter');
            hjerte += dt;
            if (jaktes && !n.slutt && hjerte > 0.42) {
                hjerte = 0;
                lyder.hjerte();
            }
            scene.tegn(c, n, effekter, jaktes);
            const tekst = beskjed(n, nattNr, gaatt);
            if (tekst !== sisteTekst || n.steiner !== sisteSteiner) {
                sisteTekst = tekst;
                sisteSteiner = n.steiner;
                setVis({ tekst, steiner: n.steiner });
            }
            if (n.slutt && !ferdig) {
                ferdig = true;
                if (n.slutt === 'fanget') {
                    setTatt((t) => t + 1);
                    setKort({ type: 'fanget', grunn });
                } else setKort({ type: nattNr === ANTALL_NETTER ? 'slutt' : 'levert' });
            }
            id = requestAnimationFrame(bilde);
        };
        id = requestAnimationFrame(bilde);
        if (import.meta.env.DEV)
            (window as unknown as { kureren: unknown }).kureren = {
                natt: () => natt.current,
                scene,
            };
        return () => cancelAnimationFrame(id);
    }, [runde, nattNr]);

    const pek = (e: React.PointerEvent) => {
        const r = lerret.current!.getBoundingClientRect();
        peker.current = { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const til = kort && kort.type !== 'fanget' ? finnSted(natt.current.levertTil!) : null;
    const etter: Nett = til ? { levert: [...nett.levert, til.id] } : nett;
    const ropt = roptAv(etter);
    const kjenner = kjennerDeg(etter);

    return (
        <div className="fixed inset-0 z-50 select-none overflow-hidden bg-[#1d2433] text-white">
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label="Kart over byen om natta"
                onPointerDown={(e) => {
                    if (kort || peker.current) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    pek(e);
                }}
                onPointerMove={(e) => peker.current?.id === e.pointerId && pek(e)}
                onPointerUp={(e) => {
                    if (peker.current?.id === e.pointerId) peker.current = null;
                }}
                onPointerCancel={() => (peker.current = null)}
            />
            {!kort && (
                <>
                    <p
                        className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-5 py-1.5 text-lg font-bold"
                        aria-live="polite"
                    >
                        {vis.tekst}
                    </p>
                    <p className="pointer-events-none absolute left-48 top-2 rounded-full bg-black/80 px-3 py-1.5 font-bold">
                        Natt {nattNr} av {ANTALL_NETTER}
                    </p>
                    <button
                        type="button"
                        disabled={vis.steiner === 0}
                        onClick={(e) => {
                            e.currentTarget.blur();
                            kast.current = true;
                        }}
                        className="absolute bottom-2 right-48 min-h-11 rounded-full bg-black/80 px-4 font-bold ring-1 ring-white/40 disabled:opacity-40"
                    >
                        Kast stein ({vis.steiner}) <span className="font-normal">mellomrom</span>
                    </button>
                    <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-4 py-1 text-sm">
                        Shift, eller fingeren langt unna: løp. Det bråker.
                    </p>
                </>
            )}
            <div className="absolute right-3 top-2 flex gap-2">
                <button
                    type="button"
                    onClick={(e) => {
                        e.currentTarget.blur();
                        settLyd(!lyd);
                        setLyd(!lyd);
                    }}
                    className="min-h-11 rounded-full bg-black/80 px-4 font-bold"
                >
                    Lyd {lyd ? 'på' : 'av'}
                </button>
                <button
                    type="button"
                    onClick={() => navigate('/oving')}
                    className="min-h-11 rounded-full bg-black/80 px-4 font-bold"
                >
                    Ut
                </button>
            </div>
            {kort && (
                <div className="absolute inset-0 grid place-items-center bg-black/60 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="flex w-full max-w-lg flex-col gap-4 rounded-flate bg-white p-6 text-center text-lg text-blekk"
                    >
                        <h1 className="text-seksjon font-bold">
                            {kort.type === 'fanget'
                                ? 'Du ble tatt'
                                : kort.type === 'levert'
                                  ? 'Avisene er levert'
                                  : 'Tre netter, og avisene kom fram'}
                        </h1>
                        {kort.type === 'fanget' && <p>{kort.grunn}</p>}
                        {til && (
                            <p>
                                {til.serDeg
                                    ? `${til.navn} åpnet døra og så ansiktet ditt.`
                                    : 'Avisene ligger gjemt. Ingen så hvem som la dem der.'}
                            </p>
                        )}
                        <Nettet nett={etter} />
                        {kort.type === 'levert' && (
                            <p>
                                {ropt
                                    ? `Neste dag blir ${ropt.navn} tatt og avhørt. Nå leter vaktene ved huset ditt, og der du var i natt.`
                                    : etter.levert.length === 2
                                      ? 'Neste dag blir en i gruppa tatt og avhørt. Han vet ikke hvem du er, så huset ditt er trygt. Men de vokter stedet du var i natt.'
                                      : `Noen har sett at det skjer noe her. I morgen går det en vakt ved ${
                                            til!.serDeg ? `døra til ${til!.navn}` : 'gjemmestedet'
                                        }.`}
                            </p>
                        )}
                        {kort.type === 'slutt' && (
                            <p>
                                {kjenner.length === 0
                                    ? 'Ingen kan røpe deg, for ingen vet hvem du er.'
                                    : `${kjenner.map((s) => s.navn).join(' og ')} kan røpe deg i et avhør. Greier du det uten at noen ser deg?`}{' '}
                                I ekte motstandsgrupper prøvde folk å vite så lite som mulig om
                                hverandre. Det du ikke vet, kan du ikke fortelle.
                                {tatt > 0 &&
                                    ` Du ble tatt ${tatt} ${tatt === 1 ? 'gang' : 'ganger'}.`}
                            </p>
                        )}
                        <button
                            type="button"
                            autoFocus
                            onClick={videre}
                            className="min-h-12 self-center rounded-full bg-aksent px-8 font-bold text-white"
                        >
                            {kort.type === 'fanget'
                                ? 'Prøv natta igjen'
                                : kort.type === 'levert'
                                  ? `Natt ${etter.levert.length + 1}`
                                  : 'Spill igjen'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
