// Pausevinduet: tilbake til spillet, lyd, hvor fint bildet skal være, og hvordan du styrer.

import { useEffect, useState } from 'react';
import { BILDEVALG, type Bildevalg, type Finvalg } from './bildevalg';
import { useSpill } from './brukspill';
import { utsikten } from './drakt/bildetegn';
import { Tegning } from './drakt/blekk';
import { Mus, Trackpad } from './drakt/mus';
import { Tegn } from './drakt/tegn';
import { lagreLydvalg, lagrePlasser } from './lagring';
import { demp, dempMusikk, lyd } from './lyd';
import { Ramme } from './ramme';
import { taalerRikt } from './scene/grafikk';
import type { Spill } from './spill';
import { byttSkjerm, erFull, kanFylle, kanRiste, settRist } from './telefon';

const BILDENAVN: Record<Bildevalg, [navn: string, om: string]> = {
    enkel: ['Enkel', 'Færre trær og ingen skygger. Da går spillet fort på alle maskiner.'],
    vanlig: ['Vanlig', 'Farger, gress og skygger. Passer for de fleste.'],
    hoy: ['Høy', 'Lys i lufta, tett skog og myke skygger. For en god maskin.'],
    ultra: ['Ultra', 'Tåke og stråler i lufta, og skygger overalt. For en maskin laget for spill.'],
    pluss: [
        'Ultra+',
        'Tettere lys og tåke, og skog og gress enda lenger ut. For de aller sterkeste.',
    ],
};
const Bryter = ({ navn, paa, bytt }: { navn: string; paa: boolean; bytt: () => void }) => (
    <button type="button" className="naken taake-bryter" aria-pressed={paa} onClick={bytt}>
        <i>{paa && <Tegn n="hake" />}</i>
        {navn}
    </button>
);
type Rad = { navn: string; k: keyof Finvalg; valg: [tall: number, navn: string][] };
/** Disse virker med en gang. */
const STRAKS: Rad[] = [
    {
        navn: 'Bilder i sekundet',
        k: 'fart',
        valg: [
            [30, '30'],
            [60, '60'],
            [0, 'Alt skjermen klarer'],
        ],
    },
    {
        navn: 'Skarphet',
        k: 'skarphet',
        valg: [
            [0, 'Av seg selv'],
            [0.6, '60 %'],
            [0.8, '80 %'],
            [1, '100 %'],
        ],
    },
];
const FOLG: [number, string] = [-1, 'Som bildet'],
    /** Disse lages når spillet åpner seg. */
    NYTT: Rad[] = [
        {
            navn: 'Skog og gress',
            k: 'natur',
            valg: [FOLG, [1, 'Kort'], [2, 'Middels'], [3, 'Langt'], [4, 'Lengst']],
        },
        {
            navn: 'Skygger',
            k: 'skygge',
            valg: [FOLG, [2, 'Myke'], [3, 'Skarpe'], [4, 'Skarpest']],
        },
        {
            navn: 'Lys og tåke i lufta',
            k: 'luft',
            valg: [FOLG, [0, 'Av'], [2, 'Litt'], [3, 'Mye'], [4, 'Mest']],
        },
    ];
/** For den som vil bestemme selv: fart mot skarphet, og hva maskinen skal bruke kreftene på. */
const Finstilling = ({ s }: { s: Spill }) => {
    const [v, sett] = useState(s.finvalg),
        niva = BILDEVALG.indexOf(s.bildevalg),
        nye = NYTT.filter(({ k }) => niva > (k === 'natur' ? 0 : 1)),
        ny = nye.some(({ k }) => v[k] !== s.finvalg[k]),
        rad = ({ navn, k, valg }: Rad, straks: boolean) => (
            <div key={k} role="group" aria-label={navn}>
                <b>{navn}</b>
                <span>
                    {valg.map(([tall, tekst]) => (
                        <button
                            key={tall}
                            type="button"
                            className={v[k] === tall ? 'paa' : ''}
                            aria-pressed={v[k] === tall}
                            onClick={() => {
                                sett({ ...v, [k]: tall });
                                if (straks) s.still({ [k]: tall });
                                lyd('klikk');
                            }}
                        >
                            {tekst}
                        </button>
                    ))}
                </span>
            </div>
        );
    return (
        <details className="taake-fint">
            <summary>Still på mer</summary>
            {STRAKS.map((q) => rad(q, true))}
            <small>
                Vil du ha flere bilder i sekundet, blir bildet litt mykere hvis maskinen må velge.
            </small>
            {nye.map((q) => rad(q, false))}
            {ny && (
                <>
                    <button type="button" className="hoved" onClick={() => s.byttFint(v)}>
                        Bruk dette
                    </button>
                    <small>Spillet åpner seg på nytt. Alt du har, er lagret.</small>
                </>
            )}
        </details>
    );
};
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
                {!rikt && ' De tre fineste trenger et sterkere skjermkort.'}
            </p>
            {ny && (
                <button type="button" className="hoved" onClick={() => s.byttBilde(valgt, true)}>
                    Bytt til {BILDENAVN[valgt][0]}
                </button>
            )}
            {ny && <small>Spillet åpner seg på nytt. Alt du har, er lagret.</small>}
            <Finstilling s={s} />
        </section>
    );
};
const Styringen = ({ s }: { s: Spill }) => {
    const trackpad = useSpill(s).trackpad;
    return (
        <section className="taake-styring">
            <div className="taake-peker" role="group" aria-label="Hva du styrer med">
                {(['mus', 'trackpad'] as const).map((v) => {
                    const paa = trackpad === (v === 'trackpad');
                    return (
                        <button
                            key={v}
                            type="button"
                            className={paa ? 'paa' : ''}
                            aria-pressed={paa}
                            onClick={() => {
                                s.styring.velgPeker(v);
                                lyd('klikk');
                            }}
                        >
                            {paa && <Tegn n="hake" />}
                            {v === 'mus' ? 'Mus' : 'Trackpad'}
                        </button>
                    );
                })}
            </div>
            {trackpad ? (
                <div className="mus">
                    <p>
                        <b>To fingre</b> ser rundt
                        <br />
                        <b>Knip</b> for å zoome
                    </p>
                    <Trackpad />
                    <p>
                        <b>J</b> slår, hogger og graver
                        <br />
                        <b>K</b> ruller unna
                    </p>
                </div>
            ) : (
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
            )}
            <div className="taster">
                <div className="wasd">
                    <kbd>W</kbd>
                    <kbd>A</kbd>
                    <kbd>S</kbd>
                    <kbd>D</kbd>
                </div>
                <p>
                    <b>W</b> og <b>S</b> går fram og tilbake. <b>A</b> og <b>D</b> snur deg.
                    {!trackpad && ' Styrer du med musa, går de sidelengs.'}
                </p>
            </div>
            <ul>
                {[
                    ['Mellomrom', s.kropp.harVinge ? 'Hopp og svev' : 'Hopp'],
                    ...(trackpad ? [] : [['Shift', 'Rull unna']]),
                    ...(s.sp.utstyr.skjold > 0 ? [['R', 'Løft skjoldet']] : []),
                    ['E', 'Bruk det du står ved'],
                    ['C', 'Gå av deg selv'],
                    ['1 – 6', 'Kast en krukke'],
                    ['Q', 'Spis'],
                    ['B', 'Bygg'],
                    ['I', 'Sekken'],
                    ['P', 'Deg selv'],
                    ['M', 'Kartet'],
                    ['Esc', 'Lukk vinduet'],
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
};
export const Pause = ({ s }: { s: Spill }) => {
    const [sikker, settSikker] = useState(false),
        [side, settSide] = useState<'meny' | 'valg' | 'styring'>('meny'),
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
    const tilbake = (
        <button type="button" onClick={() => settSide('meny')}>
            <Tegn n="tilbake" /> Tilbake
        </button>
    );
    if (side === 'valg')
        return (
            <Ramme
                s={s}
                tittel="Innstillinger"
                bred
                fot={<div className="taake-valget">{tilbake}</div>}
            >
                <div className="taake-pause">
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
                </div>
            </Ramme>
        );
    if (side === 'styring')
        return (
            <Ramme
                s={s}
                tittel="Slik styrer du"
                bred
                fot={<div className="taake-valget">{tilbake}</div>}
            >
                <div className="taake-pause">
                    <Styringen s={s} />
                </div>
            </Ramme>
        );
    return (
        <Ramme
            s={s}
            tittel="Meny"
            under={
                s.nett
                    ? `Du heter ${s.sp.navn}. Alt du gjør, blir lagret.`
                    : 'Du spiller alene. Alt blir lagret på maskinen.'
            }
        >
            <div className="taake-pause taake-menyen taake-knapperad">
                <button type="button" className="hoved" onClick={() => s.lukk('meny')}>
                    Spill videre
                </button>
                <button type="button" onClick={() => settSide('valg')}>
                    Innstillinger
                </button>
                {mus && (
                    <button type="button" onClick={() => settSide('styring')}>
                        Slik styrer du
                    </button>
                )}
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
                <button
                    type="button"
                    onClick={() => {
                        lagrePlasser({});
                        s.vindu(null);
                    }}
                >
                    Rydd opp i vinduene
                </button>
                <a href="/spill" onClick={() => s.lagre?.()}>
                    Avslutt
                </a>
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
                                Da mister du alt du har laget, funnet og bygd. Det kan ikke gjøres
                                om.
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
        </Ramme>
    );
};
