// Følget på skjermen: hvem du går med, hvor mye liv de har, og hvilken vei de er. Herfra svarer du ja eller
// nei, drar til en venn og går ut av følget.

import { useEffect, useRef, useState } from 'react';
import { useVelg } from '../brukspill';
import { etterTur, skarphet } from '../drakt/lerret';
import { Tegn } from '../drakt/tegn';
import { lyd } from '../lyd';
import { FLAGG, FOLGE_MAKS } from '../nett/pakker';
import { LAND, type Land } from '../regler/kart';
import { paaOya } from '../regler/spiller';
import { elevVist } from '../seer';
import { selvbilde, type Selv } from '../scene/selvbilde';
import type { Spill } from '../spill';

const STEDER: Record<string, string> = {
    by: 'I Klokkeheim',
    hule: 'Nede i en hule',
    hav: 'Ute på havet',
    dal: 'I Dalen',
    skog: 'I Storskogen',
    kyst: 'På Kysten',
    fjell: 'På Fjellet',
    ild: 'I Ildlandet',
};

/** Hodet til en du går med, slik figuren ser ut ute i verden. */
const Ansikt = ({ s, id }: { s: Spill; id: number }) => {
    const el = useRef<HTMLCanvasElement>(null),
        n = s.nett!,
        a = n.andre.liste.get(id),
        utseende = a?.utseende ?? n.flokk.get(id)?.utseende ?? n.spurteUtseende(id),
        merke = `${utseende} ${a ? Object.values(a.utstyr).join() : ''} ${a?.paa ?? 0}`;
    useEffect(() => {
        const c = el.current;
        if (!c || utseende === undefined) return;
        const b = Math.round(48 * skarphet());
        // Har vi ikke møtt hen ennå, vet vi bare hvordan hen ser ut uten utstyr.
        const den: Selv = {
            utseende,
            utstyr: a?.utstyr ?? { ...s.sp.utstyr, hjelm: 0, skjold: 0, klaer: 0 },
            paa: a?.paa,
        };
        let borte = false;
        const tegn = () => {
            if (borte) return;
            const t = selvbilde(s.tegner, den, b, b, undefined, true);
            if (!t) return void setTimeout(tegn, 120);
            c.width = c.height = b;
            c.getContext('2d')!.drawImage(t, 0, 0);
        };
        etterTur(tegn, true);
        return () => {
            borte = true;
        };
        // Merket sier når noe ved figuren er nytt.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [s, merke]);
    return <canvas ref={el} className="ansikt" aria-hidden="true" />;
};

/** Pila og avstanden. Flytter seg hele tida, så de skrives rett på siden. */
const Vei = ({ s, id }: { s: Spill; id: number }) => {
    const el = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const skriv = () => {
            const e = el.current,
                n = s.nett;
            if (!e || !n) return;
            const a = n.andre.liste.get(id),
                [pil, tekst] = e.children as unknown as HTMLElement[];
            let t: string;
            if (a && a.f.x < 1e5) {
                const dx = a.f.x - s.jeg.x,
                    dz = a.f.z - s.jeg.z,
                    d = Math.hypot(dx, dz),
                    opp = Math.round(a.f.y - s.jeg.y),
                    klatrer = !!(a.flagg & FLAGG.klatre);
                pil.style.display = d < 4 ? 'none' : '';
                pil.style.transform = `rotate(${s.kamera.vend - Math.atan2(dx, dz)}rad)`;
                t =
                    d < 8
                        ? 'Rett ved deg'
                        : `${d < 100 ? Math.round(d) : Math.round(d / 10) * 10} m`;
                // Hvor høyt oppe vennen er, når hen har klatret fra deg.
                if (Math.abs(opp) >= 6) t += ` · ${Math.abs(opp)} m ${opp > 0 ? 'opp' : 'ned'}`;
                if (klatrer) t += ' · klatrer';
            } else {
                const sted = n.flokk.get(id)?.sted ?? '';
                pil.style.display = 'none';
                t = STEDER[sted] || LAND[sted as Land]?.navn || 'Langt unna';
            }
            if (tekst.textContent !== t) tekst.textContent = t;
        };
        skriv();
        const i = setInterval(skriv, 120);
        return () => clearInterval(i);
    }, [s, id]);
    return (
        <span className="vei" ref={el}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 1 14 13 8 10 2 13Z" />
            </svg>
            <span />
        </span>
    );
};

const Venn = ({
    s,
    id,
    navn,
    valgt,
    velg,
}: {
    s: Spill;
    id: number;
    navn: string;
    valgt: boolean;
    velg: () => void;
}) => {
    const n = s.nett!,
        liv = n.flokk.get(id)?.liv ?? -1,
        a = n.andre.liste.get(id),
        nede = liv === 0 || !!(a && a.flagg & FLAGG.nede),
        nei = valgt ? s.samfunn.hvorforIkkeDra(id) : '',
        valg = useRef<HTMLDivElement>(null);
    // Er lista lang, skal knappene du nettopp åpnet, komme til syne.
    useEffect(() => {
        if (valgt) valg.current?.scrollIntoView({ block: 'nearest' });
    }, [valgt]);
    return (
        <div className={`venn ${nede ? 'nede' : ''} ${valgt ? 'valgt' : ''}`}>
            <button type="button" className="hvem" aria-expanded={valgt} onClick={velg}>
                <Ansikt s={s} id={id} />
                <span className="om">
                    <strong>{navn}</strong>
                    {liv >= 0 && (
                        <span
                            className={`liv ${liv <= 30 ? 'lavt' : ''}`}
                            role="meter"
                            aria-label="Liv"
                            aria-valuenow={liv}
                        >
                            <i style={{ width: `${liv}%` }} />
                        </span>
                    )}
                    {nede ? <span className="vei">Ligger nede</span> : <Vei s={s} id={id} />}
                </span>
            </button>
            {valgt && (
                <div className="valg" ref={valg}>
                    <button type="button" disabled={!!nei} onClick={() => s.samfunn.draTil(id)}>
                        Dra dit
                    </button>
                    {a && (
                        <>
                            <button
                                type="button"
                                disabled={n.bytte.harSpurt(id)}
                                onClick={() => n.bytte.be(id, navn)}
                            >
                                {n.bytte.harSpurt(id) ? 'Spurt' : 'Bytt ting'}
                            </button>
                            <button type="button" onClick={() => s.sePaa(elevVist(a))}>
                                Se på
                            </button>
                        </>
                    )}
                    {nei && <small>{nei}</small>}
                </div>
            )}
        </div>
    );
};

export const Folge = ({ s, beroring }: { s: Spill; beroring: boolean }) => {
    const oppe = useVelg(s, (q) => !!q.nett?.oppe),
        spor = useVelg(s, (q) => q.nett?.spor?.navn ?? ''),
        bytter = useVelg(s, (q) => q.nett?.bytte.spor?.navn ?? ''),
        [valgt, velg] = useState(0),
        [gaar, settGaar] = useState(false);
    // Tegnes på nytt når noen kommer, går, får mer eller mindre liv, eller du venter på et svar.
    useVelg(s, (q) => {
        const n = q.nett;
        return n
            ? JSON.stringify([
                  n.folge,
                  [...n.flokk],
                  [...n.venter.keys()],
                  [...n.andre.liste.keys()],
                  // Den som spør på avstand, får ansikt når lista over de inne kommer.
                  n.spor && n.spurteUtseende(n.spor.id),
              ])
            : '';
    });
    const n = s.nett;
    if (!n) return null;
    const andre = n.folge.filter(([id]) => id !== n.id),
        venter = [...n.venter].filter(([id]) => !n.iFolge(id)),
        nede = andre.some(([id]) => n.flokk.get(id)?.liv === 0);
    return (
        <div className={`taake-folge ${nede ? 'roper' : ''}`}>
            {!oppe && !paaOya(s.sp) && <span className="borte">Du er alene akkurat nå</span>}
            {spor && (
                <section className="spor" role="alertdialog" aria-label={`${spor} vil slå følge`}>
                    <Ansikt s={s} id={n.spor!.id} />
                    <p>
                        <strong>{spor}</strong> vil slå følge
                    </p>
                    <div>
                        <button type="button" className="ja" onClick={() => n.folgeKnapp()}>
                            {!beroring && <kbd>G</kbd>}
                            Ja, bli med
                        </button>
                        <button type="button" onClick={() => n.neiTakk()}>
                            Nei takk
                        </button>
                    </div>
                </section>
            )}
            {bytter && (
                <section className="spor">
                    <Tegn n="folk" />
                    <p>
                        <strong>{bytter}</strong> vil bytte ting
                    </p>
                    <div>
                        <button type="button" className="ja" onClick={() => n.bytte.svarJa()}>
                            Bytt ting
                        </button>
                        <button type="button" onClick={() => n.bytte.svarNei()}>
                            Nei takk
                        </button>
                    </div>
                </section>
            )}
            {venter.length > 0 && (
                <span className="venter">
                    Venter på svar fra{' '}
                    {venter.length > 1 ? `${venter.length} elever` : venter[0][1].navn} …
                </span>
            )}
            {andre.length > 0 && (
                <section className="flokk" aria-label="Følget ditt">
                    <header>
                        <h3>Følget ditt</h3>
                        {n.folge.length < FOLGE_MAKS && (
                            <button
                                type="button"
                                aria-label="Be med flere"
                                data-navn="Be med flere"
                                onClick={() => s.vindu('folk')}
                            >
                                +
                            </button>
                        )}
                        <button
                            type="button"
                            className="ut"
                            aria-expanded={gaar}
                            onClick={() => {
                                lyd('klikk');
                                settGaar(!gaar);
                            }}
                        >
                            Gå ut
                        </button>
                    </header>
                    {gaar && (
                        <div className="sikker">
                            <p>Vil du gå alene igjen?</p>
                            <button type="button" onClick={() => settGaar(false)}>
                                Nei, bli
                            </button>
                            <button
                                type="button"
                                className="ja"
                                onClick={() => {
                                    settGaar(false);
                                    lyd('klikk');
                                    n.forlat();
                                    s.tavle.si('Du går alene igjen.');
                                }}
                            >
                                Ja, gå ut
                            </button>
                        </div>
                    )}
                    {andre.map(([id, navn]) => (
                        <Venn
                            key={id}
                            s={s}
                            id={id}
                            navn={navn}
                            valgt={valgt === id}
                            velg={() => {
                                lyd('klikk');
                                velg(valgt === id ? 0 : id);
                            }}
                        />
                    ))}
                </section>
            )}
        </div>
    );
};
