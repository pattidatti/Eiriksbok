// Knappene: de runde oppe til høyre, linja nederst står i evnelinje.tsx, og den store som gjør det du står ved.

import type { ReactNode } from 'react';
import { useFramme, useNy, useVelg } from '../brukspill';
import { useByhint } from '../byhint';
import { Tegn } from '../drakt/tegn';
import { ROP, kanRope } from '../regler/navn';
import { harFaatt } from '../regler/spiller';
import { kanTrolle } from '../regler/trolldom';
import type { Spill } from '../spill';

type Felles = { s: Spill; beroring: boolean };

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
export const Knapper = ({ s, beroring }: Felles) => {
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
        bok = useVelg(s, (q) => kanTrolle(q.sp)),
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
            {bok && (
                <Knapp
                    titel="Svartboka"
                    tast={beroring ? undefined : 'N'}
                    paa={() => s.trykk('svartbok')}
                >
                    <Tegn n="svartbok" />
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
const svar = (navn: string) => `Slå følge med ${navn}`;
export const Bruk = ({ s, beroring }: Felles) => {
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
export const Rop = ({ s, beroring }: Felles) => (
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
