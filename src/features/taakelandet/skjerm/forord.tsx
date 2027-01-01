// Det første oppslaget i boka: figuren din stor foran bildet, med navn, hår og klær ved siden av.
// Ett trykk på «Gå inn» er nok. Da vokser bildet, og du er inne i det.

import { useEffect, useRef, useState } from 'react';
import { useSpill, useVelg } from '../brukspill';
import { Tegning } from '../drakt/blekk';
import { oppslag, sida } from '../drakt/forord';
import { Meg } from '../drakt/meg';
import { Tegn } from '../drakt/tegn';
import { Tittel } from '../drakt/tittel';
import { tilfeldigNavn, useKlaer } from '../klaer';
import { Klesvalg } from '../klesvalg';
import { useLasting } from '../lasting';
import { lyd } from '../lyd';
import { erFolkenavn } from '../regler/navn';
import { NAVNELENGDE, navnefeil, stellNavn } from '../regler/ordvakt';
import type { Spill } from '../spill';

const FEIL = {
    kort: 'Navnet må ha minst to bokstaver.',
    tegn: 'Bruk bare bokstaver i navnet.',
    ord: 'Det navnet kan du ikke bruke. Finn på et annet.',
    opptatt: 'En annen heter det akkurat nå. Finn på et annet.',
};
/** Så lenge venter vi på at tjeneren sier ja til navnet, i millisekunder. */
const SVARTID = 2500;
const Forordet = ({ s, ferdig }: { s: Spill; ferdig: () => void }) => {
    const [maal, settMaal] = useState(() => [innerWidth, innerHeight]),
        [inn, settInn] = useState(false),
        { v, bytt, tilfeldig } = useKlaer(s),
        sp = useSpill(s) && s.sp,
        [navn, settNavn] = useState(() => (navnefeil(sp.navn) ? tilfeldigNavn() : sp.navn)),
        [opptatt, settOpptatt] = useState(''),
        venter = useRef(0),
        knapp = useRef<HTMLButtonElement>(null),
        felt = useRef<HTMLInputElement>(null),
        [b, h] = maal,
        { hoyt, hull, figur } = oppslag(b, h),
        [x, y, B, H] = hull,
        onsket = stellNavn(navn),
        feil = navnefeil(onsket) || (opptatt === onsket ? 'opptatt' : ''),
        /** Spør tjeneren om navnet. Svarer den med et annet, er det opptatt. */
        faarNavnet = async (n: string) => {
            if (s.sp.navn === n) return true;
            s.byttNavn(n);
            for (let ms = 0; ms < SVARTID && s.sp.navn !== n; ms += 50)
                await new Promise((ok) => setTimeout(ok, 50));
            const ja = s.sp.navn === n;
            settOpptatt(ja ? '' : n);
            return ja;
        },
        nyttNavn = (n: string, vent = 350) => {
            settNavn(n);
            clearTimeout(venter.current);
            const q = stellNavn(n);
            if (!navnefeil(q)) venter.current = window.setTimeout(() => void faarNavnet(q), vent);
        },
        [trykket, settTrykket] = useState(false),
        last = useLasting(),
        klar = last.del >= 1,
        gaaInn = async () => {
            if (trykket) return;
            if (navnefeil(onsket)) return felt.current?.focus();
            settTrykket(true);
            clearTimeout(venter.current);
            if (!(await faarNavnet(onsket))) {
                settTrykket(false);
                return felt.current?.focus();
            }
            // Er du raskere enn maskinen, åpner boka seg så snart landet er på plass.
            void s.klar.then(() => {
                s.begynn();
                settInn(true);
            });
        };
    useEffect(() => {
        const passe = () => settMaal([innerWidth, innerHeight]);
        window.addEventListener('resize', passe);
        return () => window.removeEventListener('resize', passe);
    }, []);
    // Enter er nok for den som bare vil spille.
    useEffect(() => {
        const tast = (e: KeyboardEvent) => {
            // I feltet med navnet sender nettleseren skjemaet selv.
            if (
                e.key === 'Enter' &&
                // Så lenge startskjermen ligger over, er det den Enter gjelder.
                !document.querySelector('.taake-start:not(.ut)') &&
                !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement)
            )
                knapp.current?.click();
        };
        window.addEventListener('keydown', tast);
        return () => window.removeEventListener('keydown', tast);
    }, []);
    // Øya skal synes ved siden av deg, ikke bak.
    useEffect(() => {
        s.bildeSted((x + B * 0.36) / b - 0.5, (y + H * 0.47) / h - 0.5, H / h);
    }, [s, x, y, B, H, b, h]);
    const [fx, fy, fh] = figur,
        stil = {
            '--x': `${x + B / 2}px`,
            '--y': `${y + H / 2}px`,
            // Så stort må hullet bli før kanten er utenfor skjermen.
            '--stor':
                1.25 *
                Math.max(
                    (2 * Math.max(x + B / 2, b - x - B / 2)) / B,
                    (2 * Math.max(y + H / 2, h - y - H / 2)) / H
                ),
            '--fx': `${fx}px`,
            '--fy': `${fy}px`,
            '--fh': `${fh}px`,
        } as React.CSSProperties;
    return (
        <div
            className={`taake-forord ${hoyt ? 'hoyt' : ''} ${inn ? 'inn' : ''}`}
            style={stil}
            role="dialog"
            aria-label="Hvem er du?"
        >
            <Tegning key={maal.join()} className="taake-sida" tegn={sida} />
            <button
                type="button"
                className="taake-hullet"
                aria-hidden
                tabIndex={-1}
                style={{ left: x, top: y, width: B, height: H }}
                onClick={() => void gaaInn()}
            />
            <div className="taake-helt" key={`${sp.utseende}`}>
                <Meg s={s} />
            </div>
            <form
                onAnimationEnd={(e) => inn && e.target === e.currentTarget && ferdig()}
                onSubmit={(e) => {
                    e.preventDefault();
                    void gaaInn();
                }}
            >
                <Tittel>Hvem er du?</Tittel>
                <div className="taake-klaer">
                    <div className="taake-navnet" role="group" aria-label="Navnet ditt">
                        <input
                            ref={felt}
                            value={navn}
                            maxLength={NAVNELENGDE}
                            aria-label="Navnet ditt i spillet"
                            aria-invalid={!!feil}
                            autoComplete="off"
                            autoCapitalize="words"
                            spellCheck={false}
                            enterKeyHint="done"
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => nyttNavn(e.target.value)}
                        />
                        <button
                            type="button"
                            aria-label="Foreslå et navn"
                            data-navn="Foreslå et navn"
                            data-mus
                            onClick={() => {
                                nyttNavn(tilfeldigNavn());
                                lyd('klikk');
                            }}
                        >
                            <Tegn n="terning" />
                        </button>
                        <p className={feil ? 'feil' : ''} aria-live="polite">
                            {feil ? FEIL[feil] : 'Finn på et navn. Ikke bruk etternavnet ditt.'}
                        </p>
                    </div>
                    <Klesvalg v={v} bytt={bytt} />
                </div>
                <footer>
                    <button
                        type="button"
                        onClick={() => {
                            tilfeldig();
                            // Et navn du har funnet på selv, får du beholde.
                            if (erFolkenavn(navn)) nyttNavn(tilfeldigNavn());
                        }}
                    >
                        <Tegn n="terning" /> Overrask meg
                    </button>
                    <button
                        type="submit"
                        className={`hoved ${klar ? '' : 'bygges'}`}
                        ref={knapp}
                        aria-busy={trykket && !klar}
                        style={{ '--del': last.mot } as React.CSSProperties}
                    >
                        {trykket && !klar ? `${last.hva} …` : 'Gå inn i boka'}
                    </button>
                </footer>
            </form>
        </div>
    );
};
export const Forord = ({ s }: { s: Spill }) => {
    const bok = useVelg(s, (q) => q.tavle.s.flyr === 'bok'),
        // Boka blir liggende til bildet har vokst ferdig, også når turen er i gang.
        [vis, settVis] = useState(bok);
    if (bok && !vis) settVis(true);
    return vis ? <Forordet s={s} ferdig={() => settVis(false)} /> : null;
};
