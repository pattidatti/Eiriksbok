// Pausevinduet: tilbake til spillet, lyd, hvor fint bildet skal være, og hvordan du styrer.

import { useEffect, useState } from 'react';
import { BILDEVALG, type Bildevalg } from './bildevalg';
import { useSpill } from './brukspill';
import { utsikten } from './drakt/bildetegn';
import { Tegning } from './drakt/blekk';
import { Mus } from './drakt/mus';
import { Tegn } from './drakt/tegn';
import { lagreLydvalg } from './lagring';
import { demp, dempMusikk, lyd } from './lyd';
import { Ramme } from './ramme';
import { taalerRikt } from './scene/grafikk';
import type { Spill } from './spill';
import { byttSkjerm, erFull, kanFylle, kanRiste, settRist } from './telefon';

const BILDENAVN: Record<Bildevalg, [navn: string, om: string]> = {
    enkel: ['Enkel', 'Færre trær og ingen skygger. Da går spillet fort på alle maskiner.'],
    vanlig: ['Vanlig', 'Farger, gress og skygger. Passer for de fleste.'],
    hoy: ['Høy', 'Lys i lufta, tett skog og myke skygger. For en god maskin.'],
    ultra: ['Ultra', 'Alt vi har. For en maskin som er laget for spill.'],
};
const Bryter = ({ navn, paa, bytt }: { navn: string; paa: boolean; bytt: () => void }) => (
    <button type="button" className="naken taake-bryter" aria-pressed={paa} onClick={bytt}>
        <i>{paa && <Tegn n="hake" />}</i>
        {navn}
    </button>
);
const Bildene = ({ s }: { s: Spill }) => {
    const [valgt, velg] = useState(s.foreslaaBilde ?? s.bildevalg),
        rikt = taalerRikt(),
        ny = valgt !== s.bildevalg;
    return (
        <section>
            <h3>Bildet</h3>
            <div className="taake-bildevalg">
                {BILDEVALG.map((v, i) => (
                    <button
                        key={v}
                        type="button"
                        className={valgt === v ? 'paa' : ''}
                        aria-pressed={valgt === v}
                        disabled={i > 1 && !rikt}
                        onClick={() => {
                            velg(v);
                            lyd('klikk');
                        }}
                    >
                        <Tegning
                            className=""
                            navn={`utsikt${i}`}
                            tegn={(g, b, h) => utsikten(g, b, h, i)}
                        />
                        {v === s.bildevalg && <Tegn n="hake" />}
                        {BILDENAVN[v][0]}
                    </button>
                ))}
            </div>
            <p>
                {BILDENAVN[valgt][1]}
                {!rikt && ' De to fineste trenger et sterkere skjermkort.'}
            </p>
            {ny && (
                <button type="button" className="hoved" onClick={() => s.byttBilde(valgt, true)}>
                    Bytt til {BILDENAVN[valgt][0]}
                </button>
            )}
            {ny && <small>Spillet åpner seg på nytt. Alt du har, er lagret.</small>}
        </section>
    );
};
const Styringen = ({ s }: { s: Spill }) => (
    <section className="taake-styring">
        <h3>Slik styrer du</h3>
        <div className="mus">
            <p>
                <b>Hold inne</b> og se deg rundt
                <br />
                <b>Klikk</b> for å slå, hogge og grave
            </p>
            <Mus lyser="begge" />
            <p>
                <b>Hold inne</b> og styr med musa
                <br />
                <b>Klikk</b> for å bruke noe
            </p>
            <small>Hold begge, så løper du fram.</small>
        </div>
        <div className="taster">
            <div className="wasd">
                <kbd>W</kbd>
                <kbd>A</kbd>
                <kbd>S</kbd>
                <kbd>D</kbd>
            </div>
            <p>
                <b>W</b> og <b>S</b> går fram og tilbake. <b>A</b> og <b>D</b> snur deg. Styrer du
                med musa, går de sidelengs.
            </p>
        </div>
        <ul>
            {[
                ['Mellomrom', s.kropp.harVinge ? 'Hopp og svev' : 'Hopp'],
                ['Shift', 'Rull unna'],
                ['E', 'Bruk det du står ved'],
                ['C', 'Gå av deg selv'],
                ['1 – 6', 'Kast en krukke'],
                ['Q', 'Spis'],
                ['B', 'Bygg'],
                ['I', 'Sekken'],
                ['M', 'Kartet'],
                ...(s.nett
                    ? [
                          ['T', 'Rop noe'],
                          ['G', 'Slå følge'],
                      ]
                    : []),
            ].map(([a, b]) => (
                <li key={a}>
                    <kbd>{a}</kbd> {b}
                </li>
            ))}
        </ul>
    </section>
);
export const Pause = ({ s }: { s: Spill }) => {
    const [sikker, settSikker] = useState(false),
        [full, settFull] = useState(erFull),
        [mus] = useState(() => matchMedia('(pointer: fine)').matches),
        t = useSpill(s),
        lydvalg = { demp: t.demp, utenMusikk: t.utenMusikk, utenRist: t.utenRist },
        settLyd = (v: Partial<typeof lydvalg>) => {
            s.tavle.sett(v);
            lagreLydvalg({ ...lydvalg, ...v });
            lyd('klikk');
        };
    useEffect(() => {
        const l = () => settFull(erFull());
        document.addEventListener('fullscreenchange', l);
        return () => document.removeEventListener('fullscreenchange', l);
    }, []);
    return (
        <Ramme
            s={s}
            tittel="Pause"
            bred={mus}
            under={
                s.nett
                    ? `Du heter ${s.sp.navn}. Alt du gjør, blir lagret.`
                    : 'Du spiller alene. Alt blir lagret på maskinen.'
            }
        >
            <div className={mus ? 'taake-to taake-pause' : 'taake-pause'}>
                <div>
                    <div className="taake-knapperad">
                        <button type="button" className="hoved" onClick={() => s.vindu(null)}>
                            Spill videre
                        </button>
                        <a href="/spill" onClick={() => s.lagre?.()}>
                            Avslutt
                        </a>
                        <button type="button" onClick={() => s.vindu('speil')}>
                            Hår og klær
                        </button>
                        {s.nett && (
                            <button type="button" onClick={() => s.vindu('folk')}>
                                Hvem er her?
                            </button>
                        )}
                        {s.nett?.oppe && (
                            <button type="button" onClick={() => s.vindu('flytt')}>
                                Spill på en annen maskin
                            </button>
                        )}
                        {!!s.nett?.folge.length && (
                            <button type="button" onClick={() => s.nett?.forlat()}>
                                Gå alene igjen
                            </button>
                        )}
                    </div>
                    <section>
                        <h3>Lyd og skjerm</h3>
                        <div className="taake-brytere">
                            <Bryter
                                navn="Lyd"
                                paa={!t.demp}
                                bytt={() => {
                                    demp(!t.demp);
                                    settLyd({ demp: !t.demp });
                                }}
                            />
                            <Bryter
                                navn="Musikk"
                                paa={!t.demp && !t.utenMusikk}
                                bytt={() => {
                                    // Slår du på musikken, vil du høre den, også når lyden var av.
                                    const uten = !t.demp && !t.utenMusikk;
                                    demp(false);
                                    dempMusikk(uten);
                                    settLyd({ demp: false, utenMusikk: uten });
                                }}
                            />
                            {kanRiste() && (
                                <Bryter
                                    navn="Risting"
                                    paa={!t.utenRist}
                                    bytt={() => {
                                        settRist(t.utenRist);
                                        settLyd({ utenRist: !t.utenRist });
                                    }}
                                />
                            )}
                            {kanFylle() && (
                                <Bryter
                                    navn="Full skjerm"
                                    paa={full}
                                    bytt={() => void byttSkjerm()}
                                />
                            )}
                        </div>
                    </section>
                    <Bildene s={s} />
                    <section className="taake-forfra">
                        {sikker ? (
                            <>
                                {/* «Nei» står der fingeren alt er, så et dobbelttrykk ikke sletter noe. */}
                                <button key="nei" type="button" onClick={() => settSikker(false)}>
                                    Nei, behold alt
                                </button>
                                <button
                                    key="ja"
                                    type="button"
                                    className="fare"
                                    onClick={() => s.glem()}
                                >
                                    Ja, slett alt
                                </button>
                                <small>
                                    Da mister du alt du har laget, funnet og bygd. Det kan ikke
                                    gjøres om.
                                </small>
                            </>
                        ) : (
                            <button
                                key="spor"
                                type="button"
                                className="fare"
                                onClick={() => settSikker(true)}
                            >
                                Begynn på nytt
                            </button>
                        )}
                    </section>
                </div>
                {mus && <Styringen s={s} />}
            </div>
        </Ramme>
    );
};
