// Chatten. Lukket viser den bare det som nettopp ble sagt. Åpen har den et skrivefelt, og du kan bla i det som
// er sagt. Figuren står ikke stille mens du skriver: et trykk ute i verden, Enter eller Esc, og du er tilbake.

import { useEffect, useRef, useState } from 'react';
import { useVelg } from '../brukspill';
import { Tegn } from '../drakt/tegn';
import type { Linje } from '../prat';
import { CHATLENGDE } from '../regler/ordvakt';
import type { Spill } from '../spill';

const VISES = 5;
const Linjene = ({ s, l, aapen }: { s: Spill; l: Linje[]; aapen: boolean }) => {
    const [valgt, velg] = useState(0),
        bunn = useRef<HTMLDivElement>(null),
        meg = s.nett!.id,
        sist = l.at(-1)?.nr;
    useEffect(() => {
        const el = bunn.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [sist, aapen]);
    return (
        <div
            className="linjer"
            ref={bunn}
            role="log"
            aria-label="Det som er sagt"
            // Skrivefeltet skal ikke lukke seg av at du blar eller trykker på et navn.
            onMouseDown={(e) => e.preventDefault()}
            onWheel={(e) => e.stopPropagation()}
        >
            {l.map((q) => (
                <p key={q.nr} className={!q.fra ? 'nei' : q.fra === meg ? 'meg' : ''}>
                    {!q.fra ? null : aapen && q.fra !== meg ? (
                        <button
                            type="button"
                            className="navn"
                            onClick={() => velg(valgt === q.nr ? 0 : q.nr)}
                        >
                            {q.navn}
                        </button>
                    ) : (
                        <b className="navn">{q.navn}</b>
                    )}{' '}
                    <span>{q.tekst}</span>
                    {aapen && valgt === q.nr && (
                        <button
                            type="button"
                            className="skjul"
                            onClick={() => s.nett!.prat.skjul(q.fra, true)}
                        >
                            Skjul alt fra {q.navn}
                        </button>
                    )}
                </p>
            ))}
        </div>
    );
};
const Skriv = ({ s, beroring }: { s: Spill; beroring: boolean }) => {
    const prat = s.nett!.prat,
        [tekst, sett] = useState(prat.utkast),
        felt = useRef<HTMLInputElement>(null),
        boks = useRef<HTMLFormElement>(null);
    useEffect(() => {
        felt.current?.focus({ preventScroll: true });
        // Tastaturet på telefonen legger seg oppå siden uten å si fra. Boksen holder seg over det.
        const syn = window.visualViewport,
            passe = () =>
                boks.current?.parentElement?.style.setProperty(
                    '--syn',
                    `${Math.round(syn?.height ?? innerHeight)}px`
                );
        passe();
        syn?.addEventListener('resize', passe);
        return () => syn?.removeEventListener('resize', passe);
    }, []);
    return (
        <form
            ref={boks}
            onSubmit={(e) => {
                e.preventDefault();
                prat.send(tekst);
            }}
        >
            <input
                ref={felt}
                value={tekst}
                maxLength={CHATLENGDE}
                aria-label="Skriv til dem som er nær"
                placeholder="Si noe til dem som er nær"
                autoComplete="off"
                enterKeyHint="send"
                onChange={(e) => {
                    prat.utkast = e.target.value;
                    sett(e.target.value);
                }}
                onBlur={() => prat.lukk()}
                onKeyDown={(e) => {
                    // Tastene går til skrivefeltet, og ikke til figuren.
                    e.stopPropagation();
                    if (e.key === 'Escape') prat.lukk();
                    // Holder du Enter nede etter at feltet åpnet seg, skal det ikke lukke seg igjen.
                    if (e.key === 'Enter' && e.repeat) e.preventDefault();
                }}
            />
            <button type="submit" onMouseDown={(e) => e.preventDefault()}>
                {beroring ? 'Send' : <kbd>Enter</kbd>}
            </button>
        </form>
    );
};
export const Chat = ({ s, beroring }: { s: Spill; beroring: boolean }) => {
    useVelg(s, (q) => q.nett?.prat.versjon ?? 0);
    const lokker = useVelg(s, (q) => !!q.nett?.prat.lokker),
        prat = s.nett?.prat;
    if (!prat || prat.av) return null;
    const l = prat.skriver
        ? prat.linjer
        : prat.linjer.slice(-Math.min(VISES, prat.ferske)).filter(() => prat.ferske > 0);
    if (!l.length && !prat.skriver && !lokker) return null;
    return (
        <div className={`taake-chat ${prat.skriver ? 'aapen' : ''}`}>
            {l.length > 0 && <Linjene s={s} l={l} aapen={prat.skriver} />}
            {prat.skriver ? (
                <Skriv s={s} beroring={beroring} />
            ) : (
                lokker && (
                    <button type="button" className="snakk" onClick={() => prat.aapne()}>
                        {beroring ? <Tegn n="prat" /> : <kbd>Enter</kbd>}
                        Snakk
                    </button>
                )
            )}
        </div>
    );
};
