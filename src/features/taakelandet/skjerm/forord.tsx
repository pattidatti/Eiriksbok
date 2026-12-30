// Det første oppslaget i boka: figuren din stor foran bildet, med navn, hår og klær ved siden av.
// Ett trykk på «Gå inn» er nok. Da vokser bildet, og du er inne i det.

import { useEffect, useRef, useState } from 'react';
import { useSpill, useVelg } from '../brukspill';
import { Tegning } from '../drakt/blekk';
import { oppslag, sida } from '../drakt/forord';
import { Meg } from '../drakt/meg';
import { Tegn } from '../drakt/tegn';
import { Tittel } from '../drakt/tittel';
import { blaNavn, tilfeldigNavn, useKlaer } from '../klaer';
import { Klesvalg } from '../klesvalg';
import { useLasting } from '../lasting';
import { lyd } from '../lyd';
import { erFolkenavn } from '../regler/navn';
import type { Spill } from '../spill';

const Forordet = ({ s, ferdig }: { s: Spill; ferdig: () => void }) => {
    const [maal, settMaal] = useState(() => [innerWidth, innerHeight]),
        [inn, settInn] = useState(false),
        { v, bytt, tilfeldig } = useKlaer(s),
        sp = useSpill(s) && s.sp,
        [navn, settNavn] = useState(() => (erFolkenavn(sp.navn) ? sp.navn : tilfeldigNavn())),
        [spurt, settSpurt] = useState(''),
        venter = useRef(0),
        knapp = useRef<HTMLButtonElement>(null),
        [b, h] = maal,
        { hoyt, hull, figur } = oppslag(b, h),
        [x, y, B, H] = hull,
        /** Tjeneren har svart, og navnet ditt er et annet enn det du spurte om. */
        opptatt = !!spurt && spurt === navn && sp.navn !== navn,
        nyttNavn = (n: string) => {
            settNavn(n);
            settSpurt('');
            lyd('klikk');
            clearTimeout(venter.current);
            venter.current = window.setTimeout(() => {
                s.byttNavn(n);
                window.setTimeout(() => settSpurt(n), 900);
            }, 350);
        },
        [trykket, settTrykket] = useState(false),
        last = useLasting(),
        klar = last.del >= 1,
        gaaInn = () => {
            if (trykket) return;
            settTrykket(true);
            if (navn !== sp.navn && !opptatt) s.byttNavn(navn);
            clearTimeout(venter.current);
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
            if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement))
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
                onClick={gaaInn}
            />
            <div className="taake-helt" key={`${sp.utseende}`}>
                <Meg s={s} />
            </div>
            <form
                onAnimationEnd={(e) => inn && e.target === e.currentTarget && ferdig()}
                onSubmit={(e) => {
                    e.preventDefault();
                    gaaInn();
                }}
            >
                <Tittel>Hvem er du?</Tittel>
                <div className="taake-klaer">
                    <div className="taake-navnet" role="group" aria-label="Navnet ditt">
                        {([0, 1] as const).map((d) => (
                            <span key={d}>
                                <button
                                    type="button"
                                    aria-label="Forrige ord"
                                    onClick={() => nyttNavn(blaNavn(navn, d, -1))}
                                >
                                    <Tegn n="venstre" />
                                </button>
                                <b>{navn.split(' ')[d]}</b>
                                <button
                                    type="button"
                                    aria-label="Neste ord"
                                    onClick={() => nyttNavn(blaNavn(navn, d, 1))}
                                >
                                    <Tegn n="hoyre" />
                                </button>
                            </span>
                        ))}
                        {opptatt && <p>En annen heter det akkurat nå. Prøv et annet navn.</p>}
                    </div>
                    <Klesvalg v={v} bytt={bytt} />
                </div>
                <footer>
                    <button
                        type="button"
                        onClick={() => {
                            tilfeldig();
                            nyttNavn(tilfeldigNavn());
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
