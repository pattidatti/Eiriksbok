// Knappene: de runde oppe til høyre, beltet med krukker, og den store som gjør det du står ved.

import type { ReactNode } from 'react';
import { urolig, useFramme, useNy, useVelg } from '../brukspill';
import { useByhint } from '../byhint';
import { Tegn } from '../drakt/tegn';
import { Vent } from './vent';
import { EVNER } from '../regler/evner';
import { ROP, kanRope } from '../regler/navn';
import { harFaatt, maksLiv, paaOya, medBue, vaapenvalget, naerVaapen } from '../regler/spiller';
import { KRUKKER, MAT, TING, antall } from '../regler/ting';
import type { Spill } from '../spill';

type Felles = { s: Spill; ikon: Record<string, string>; beroring: boolean };

const Knapp = ({
    children,
    tast,
    paa,
    titel,
    className = '',
}: {
    children: ReactNode;
    tast?: string;
    paa: () => void;
    titel: string;
    className?: string;
}) => (
    <button
        type="button"
        aria-label={titel}
        data-navn={titel}
        data-mus
        className={`taake-rund ${className}`}
        onClick={(e) => {
            paa();
            e.currentTarget.blur();
        }}
    >
        {children}
        {tast && <kbd>{tast}</kbd>}
    </button>
);
const brukt = (s: Spill) => s.sp.sekk.filter((p) => p).length;
export const Knapper = ({ s, beroring }: Omit<Felles, 'ikon'>) => {
    const fyllt = useVelg(s, brukt),
        telling = useFramme(s, brukt, (q) => brukt(q) === q.sp.sekk.length),
        plasser = useVelg(s, (q) => q.sp.sekk.length),
        kanBygge = useVelg(s, (q) => !!(q.sp.teig || q.sp.skjote) && !q.tavle.s.rom),
        bygger = useVelg(s, (q) => !!q.tavle.s.bygger),
        vink = useVelg(s, (q) => q.tavle.s.vink?.knapp === 'bygg'),
        byggHer = useVelg(s, (q) => q.tavle.s.vink?.tekst === 'Bygg her' && !q.tavle.s.vindu),
        sekk = useVelg(s, (q) => harFaatt(q.sp, 'sekk')),
        kart = useVelg(s, (q) => harFaatt(q.sp, 'kart')),
        nySekk = useNy(s, (q) => harFaatt(q.sp, 'sekk')),
        nyttKart = useNy(s, (q) => harFaatt(q.sp, 'kart')),
        byhint = useByhint(s),
        nett = useVelg(s, (q) => !!q.nett && harFaatt(q.sp, 'kart')),
        dyr = useVelg(s, (q) => q.funn.dyr.ri.har && !q.tavle.s.rom),
        rir = useVelg(s, (q) => q.funn.dyr.ri.oppe);
    return (
        <nav className="taake-knapper">
            {kanBygge && (
                <Knapp
                    titel="Bygg"
                    tast={beroring ? undefined : 'B'}
                    paa={() => s.trykk('bygg')}
                    className={`${bygger ? 'paa' : ''} ${vink ? 'puls' : ''}`}
                >
                    <Tegn n="hammer" />
                    {byggHer && <span className="taake-bygghint">Bygg her</span>}
                </Knapp>
            )}
            {dyr && (
                <Knapp
                    titel={rir ? 'Stig av' : 'Plystre på dyret ditt'}
                    tast={beroring ? undefined : 'H'}
                    paa={() => s.trykk('dyr')}
                    className={rir ? 'paa' : ''}
                >
                    <Tegn n="dyr" />
                </Knapp>
            )}
            {sekk && (
                <Knapp
                    titel="Deg selv"
                    tast={beroring ? undefined : 'P'}
                    paa={() => s.trykk('deg')}
                >
                    <Tegn n="deg" />
                </Knapp>
            )}
            {sekk && (
                <Knapp
                    titel="Sekken"
                    tast={beroring ? undefined : 'I'}
                    paa={() => s.trykk('sekk')}
                    className={`${fyllt === plasser ? 'full' : ''} ${nySekk}`}
                >
                    <Tegn n="sekk" />
                    {telling && (
                        <em>
                            {fyllt}/{plasser}
                        </em>
                    )}
                </Knapp>
            )}
            {sekk && (
                <Knapp
                    titel="Oppdragsboka"
                    tast={beroring ? undefined : 'L'}
                    paa={() => s.trykk('logg')}
                >
                    <Tegn n="bok" />
                </Knapp>
            )}
            {kart && (
                <Knapp
                    titel="Kartet"
                    tast={beroring ? undefined : 'M'}
                    paa={() => s.trykk('kart')}
                    className={byhint ? 'ny' : nyttKart}
                >
                    <Tegn n="kart" />
                </Knapp>
            )}
            {nett && (
                <Knapp titel="Rop noe" tast={beroring ? undefined : 'T'} paa={() => s.trykk('rop')}>
                    <Tegn n="rop" />
                </Knapp>
            )}
            <Knapp titel="Meny" paa={() => s.vindu('meny')}>
                <Tegn n="meny" />
            </Knapp>
        </nav>
    );
};
const maten = (s: Spill) => MAT.reduce((a, [t]) => a + antall(s.sp.sekk, t), 0);
const beltet = (s: Spill) => `${KRUKKER.map((k) => antall(s.sp.sekk, k)).join()} ${maten(s)}`;
const erSulten = (s: Spill) => s.sp.liv < maksLiv(s.sp) * 0.5 && !s.spiser;
/** Det du slåss med nå, det andre du har i et lite bilde, og hvor mange piler som er igjen. */
export const Vaapenbilder = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const { utstyr: u } = s.sp,
        bue = medBue(s.sp),
        sverd = u.tohand ? `tohand${u.tohand}` : `vaapen${u.vaapen}`,
        buen = `bue${u.bue}`;
    return (
        <>
            <img src={ikon[bue ? buen : sverd]} alt="" />
            {naerVaapen(u) > 0 && u.bue > 0 && (
                <img className="andre" src={ikon[bue ? sverd : buen]} alt="" />
            )}
            {bue && <em className="piler">{s.sp.piler ?? 0}</em>}
        </>
    );
};
/** Bare det du har. Svakt når du er trygg, tydelig når du trenger det. */
export const Belte = ({ s, ikon, beroring }: Felles) => {
    useVelg(s, beltet);
    // Med mus og tastatur ligger vernet her. Med fingrene ligger det ved slagknappen.
    const skjold = useVelg(s, (q) => (!beroring && q.motvern.har ? q.sp.utstyr.skjold : 0)),
        vern = useVelg(s, (q) => q.tavle.s.vink?.knapp === 'vern');
    useVelg(s, vaapenvalget);
    const evne = useVelg(s, (q) => (beroring ? null : q.aktive.evne)),
        evneNy = useVelg(s, (q) => q.aktive.ny);
    // Vises når du har to å velge mellom, eller piler å holde øye med.
    const vaapen = !beroring && s.sp.utstyr.bue > 0;
    const mat = useVelg(s, maten),
        sulten = useVelg(s, (q) => erSulten(q) || q.tavle.s.vink?.knapp === 'spis'),
        ny = useNy(s, (q) => paaOya(q.sp) && maten(q) > 0),
        tomt = useVelg(s, (q) => q.tavle.s.tomt),
        framme = useFramme(
            s,
            beltet,
            (q) => urolig(q) || erSulten(q) || q.tavle.s.vink?.knapp === 'spis'
        ),
        sekk = s.sp.sekk,
        krukker = KRUKKER.map((k, i) => ({ k, i, n: antall(sekk, k) })).filter(
            // Kaster du en krukke du ikke har, vises plassen dens et øyeblikk, og dirrer.
            (q) => q.n || q.k === tomt?.k
        );
    if (!krukker.length && !mat && !skjold && !vaapen && !evne) return null;
    return (
        <div className={`taake-belte ${framme || vern || evneNy ? 'framme' : ''}`}>
            {evne && (
                <button
                    type="button"
                    className={`taake-rute evne ${evneNy ? 'puls' : ''}`}
                    aria-label={EVNER[evne].navn}
                    data-navn={EVNER[evne].navn}
                    onClick={(e) => {
                        s.trykk('evne');
                        e.currentTarget.blur();
                    }}
                >
                    <Tegn n={evne} />
                    <kbd>X</kbd>
                    <Vent s={s} hva="evne" />
                </button>
            )}
            {vaapen && (
                <button
                    type="button"
                    className="taake-rute vaapenvalg"
                    aria-label="Bytt våpen"
                    data-navn="Bytt våpen"
                    onClick={(e) => {
                        s.trykk('bytt');
                        e.currentTarget.blur();
                    }}
                >
                    <Vaapenbilder s={s} ikon={ikon} />
                    {naerVaapen(s.sp.utstyr) > 0 && <kbd>V</kbd>}
                </button>
            )}
            {skjold > 0 && (
                <button
                    type="button"
                    className={`taake-rute vern ${vern ? 'puls' : ''}`}
                    onClick={() => s.trykk('vern')}
                >
                    <img src={ikon[`skjold${skjold}`]} alt="Vern" />
                    <kbd>R</kbd>
                    <Vent s={s} />
                </button>
            )}
            {krukker.map(({ k, i, n }) => (
                <button
                    key={n ? k : `tom${tomt?.id}`}
                    type="button"
                    className={`taake-rute krukke ${n ? '' : 'tom'}`}
                    data-ting={k}
                    onClick={() => s.trykk(`kast${i + 1}`)}
                >
                    <img src={ikon[k]} alt={TING[k].navn} />
                    {n > 0 && <b>{n}</b>}
                    {!beroring && <kbd>{i + 1}</kbd>}
                </button>
            ))}
            {mat > 0 && (
                <button
                    type="button"
                    className={`taake-rute mat ${sulten ? 'puls' : ''} ${ny}`}
                    data-ting={MAT.find(([q]) => antall(sekk, q))![0]}
                    onClick={() => s.trykk('spis')}
                >
                    <img src={ikon[MAT.find(([q]) => antall(sekk, q))![0]]} alt="Mat" />
                    <b>{mat}</b>
                    {!beroring && <kbd>Q</kbd>}
                </button>
            )}
        </div>
    );
};
const svar = (navn: string) => `Slå følge med ${navn}`;
export const Bruk = ({ s, beroring }: Omit<Felles, 'ikon'>) => {
    const bruk = useVelg(s, (q) => q.tavle.s.bruk),
        spor = useVelg(s, (q) => q.nett?.spor?.navn ?? '');
    return (
        bruk && (
            <button
                type="button"
                className={`taake-bruk ${/^(Åpne|Se på tomta|Dra|Fisk$)/.test(bruk) || (spor && bruk === svar(spor)) ? 'puls' : ''}`}
                onClick={() => s.trykk('bruk')}
            >
                {!beroring && <kbd>E</kbd>}
                <span>{bruk}</span>
            </button>
        )
    );
};
/** De du går sammen med, og de som vil bli med. Står svaret alt på bruk-knappen, holder det der. */
export const Folge = ({ s, beroring }: Omit<Felles, 'ikon'>) => {
    const oppe = useVelg(s, (q) => !!q.nett?.oppe),
        spor = useVelg(s, (q) => q.nett?.spor?.navn ?? ''),
        bytter = useVelg(s, (q) => q.nett?.bytte.spor?.navn ?? ''),
        svarer = useVelg(s, (q) => !!spor && q.tavle.s.bruk.startsWith(svar(spor)));
    useVelg(s, (q) => q.nett?.folge.map(([id, navn]) => id + navn).join() ?? '');
    const n = s.nett;
    if (!n) return null;
    const andre = n.folge.filter(([id]) => id !== n.id);
    return (
        <div className="taake-folge">
            {!oppe && !paaOya(s.sp) && <span className="borte">Du er alene akkurat nå</span>}
            {spor && !svarer && (
                <button type="button" onClick={() => s.trykk('folge')}>
                    {!beroring && <kbd>G</kbd>}
                    {svar(spor)}
                </button>
            )}
            {bytter && (
                <>
                    <button type="button" onClick={() => n.bytte.svarJa()}>
                        Bytt ting med {bytter}
                    </button>
                    <button type="button" className="nei" onClick={() => n.bytte.svarNei()}>
                        Nei takk
                    </button>
                </>
            )}
            {andre.map(([id, navn]) => (
                <span key={id} className="navn">
                    {navn}
                </span>
            ))}
            {andre.length > 3 && <span className="flere">og {andre.length - 2} til</span>}
        </div>
    );
};
export const Rop = ({ s, beroring }: Omit<Felles, 'ikon'>) => (
    <div className="taake-rop">
        {s.nett?.prat.kan && (
            <button type="button" className="skriv" onClick={() => s.nett?.prat.aapne()}>
                {beroring ? <Tegn n="prat" /> : <kbd>Enter</kbd>}
                Skriv noe
            </button>
        )}
        {ROP.map(
            (q, i) =>
                kanRope(s.sp.gjort, i) && (
                    <button key={q} type="button" onClick={() => s.ropUt(i)}>
                        {!beroring && i < 6 && <kbd>{i + 1}</kbd>}
                        {q}
                    </button>
                )
        )}
    </div>
);
