// Styrespak og knapper for mobil, Fold og nettbrett.

import { Vaapenbilder } from './skjerm/evnelinje';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { urolig, useFramme, useNy, useSpill, useVelg } from './brukspill';
import { Tegn } from './drakt/tegn';
import { Vent } from './skjerm/vent';
import { EVNER } from './regler/evner';
import { harFaatt, medBue, vaapenvalget } from './regler/spiller';
import type { Spill } from './spill';

/** En rund knapp som virker i det øyeblikket fingeren treffer. */
const Trykknapp = ({
    navn,
    className,
    ned,
    opp,
    puls,
    children,
}: {
    navn: string;
    className: string;
    /** Får vite når fingeren traff, for det kan være en stund siden. */
    ned: (trykket: number) => void;
    opp?: () => void;
    /** Teksten som lyser når dette er knappen eleven trenger nå. */
    puls?: string;
    children: ReactNode;
}) => {
    // Blir knappen borte mens fingeren er på den, kommer det aldri noe slipp. Da slapp figuren aldri å slå.
    const slipp = useRef(opp);
    useEffect(() => {
        slipp.current = opp;
    });
    useEffect(() => () => slipp.current?.(), []);
    return (
        <button
            type="button"
            aria-label={navn}
            className={`taake-trykk ${className} ${puls ? 'puls' : ''}`}
            onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                ned(e.timeStamp);
            }}
            onPointerUp={opp}
            onPointerCancel={opp}
            onLostPointerCapture={opp}
        >
            {children}
            {puls && <span>{puls}</span>}
        </button>
    );
};

export const Beroring = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const t = useSpill(s),
        sone = useRef<HTMLDivElement>(null),
        knott = useRef<HTMLElement>(null),
        id = useRef(-1),
        start = useRef({ x: 0, y: 0, tid: 0, langt: 0 }),
        [midt, settMidt] = useState<{ x: number; y: number } | null>(null),
        u = s.sp.utstyr,
        evner = useVelg(s, (q) => q.aktive.evner.join()),
        evneNy = useVelg(s, (q) => q.aktive.evner.find((e) => q.aktive.ny(e)) ?? ''),
        framme = useFramme(
            s,
            (q) => q.tavle.s.slaar,
            (q) => urolig(q) || !!q.tavle.s.bygger,
            2500
        ),
        vink = (k: string) => (t.vink?.knapp === k ? t.vink.tekst : undefined),
        kanSlaa = harFaatt(s.sp, 'slag'),
        kanRulle = harFaatt(s.sp, 'rull'),
        nySlag = useNy(s, (q) => harFaatt(q.sp, 'slag')),
        nyRull = useNy(s, (q) => harFaatt(q.sp, 'rull'));
    const flytt = (x: number, y: number) => {
        const dx = x - start.current.x,
            dy = y - start.current.y,
            l = Math.hypot(dx, dy),
            m = Math.min(1, 46 / (l || 1));
        start.current.langt = Math.max(start.current.langt, l);
        if (knott.current) knott.current.style.transform = `translate(${dx * m}px, ${dy * m}px)`;
        const k = l < 7 ? 0 : 1 / Math.max(46, l);
        s.styring.settSpak(dx * k, -dy * k);
    };
    const slutt = (e: React.PointerEvent) => {
        if (id.current !== e.pointerId) return;
        id.current = -1;
        s.styring.settSpak(0, 0);
        if (knott.current) knott.current.style.transform = '';
        settMidt(null);
        // Et kort trykk er ikke styring. Mens du bygger, peker det ut en plass.
        const { langt, tid } = start.current;
        if (langt < 11 && e.timeStamp - tid < 400 && t.bygger) {
            const r = s.tegner.domElement.getBoundingClientRect();
            s.bygging.trykkI(
                ((e.clientX - r.left) / r.width) * 2 - 1,
                1 - ((e.clientY - r.top) / r.height) * 2
            );
        }
    };
    useVelg(s, vaapenvalget);
    const slag = {
        // Har du ikke noe våpen ennå, er det øksa du svinger.
        vaapen: ikon[
            medBue(s.sp)
                ? `bue${u.bue}`
                : u.tohand
                  ? `tohand${u.tohand}`
                  : u.vaapen
                    ? `vaapen${u.vaapen}`
                    : `oks${u.oks}`
        ],
        oks: ikon[`oks${u.oks}`],
        hakke: ikon[`hakke${u.hakke}`],
        hand: ikon[t.haand],
    }[t.slaar];
    return (
        <>
            <div
                ref={sone}
                className="taake-spaksone"
                onPointerDown={(e) => {
                    if (id.current >= 0) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    // Spaken kommer dit tommelen er.
                    start.current = {
                        x: e.clientX,
                        y: e.clientY,
                        tid: e.timeStamp,
                        langt: 0,
                    };
                    settMidt({ x: e.clientX - r.left, y: e.clientY - r.top });
                    id.current = e.pointerId;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    flytt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => id.current === e.pointerId && flytt(e.clientX, e.clientY)}
                onPointerUp={slutt}
                onPointerCancel={slutt}
            >
                <div
                    className={`taake-spak ${midt ? 'paa' : ''}`}
                    style={midt ? { left: midt.x - 62, top: midt.y - 62, bottom: 'auto' } : {}}
                >
                    <i ref={knott} />
                </div>
            </div>
            <div className={`taake-klynge ${framme ? 'framme' : ''}`}>
                {t.bygger ? (
                    <>
                        <Trykknapp
                            key="sett"
                            navn="Sett"
                            className="stor bygg"
                            ned={() => s.holdSlag(true)}
                            opp={() => s.holdSlag(false)}
                        >
                            <Tegn n="hammer" />
                        </Trykknapp>
                        <Trykknapp navn="Vri" className="b" ned={() => s.trykk('vri')}>
                            <Tegn n="vri" />
                        </Trykknapp>
                        <Trykknapp navn="Angre" className="c" ned={() => s.trykk('angre')}>
                            <Tegn n="angre" />
                        </Trykknapp>
                    </>
                ) : (
                    <>
                        {kanSlaa && (
                            <Trykknapp
                                key="slå"
                                navn="Slå"
                                className={`stor ${nySlag} ${medBue(s.sp) ? 'bue' : ''}`}
                                ned={() => s.holdSlag(true)}
                                opp={() => s.holdSlag(false)}
                                puls={vink('slag')}
                            >
                                <img src={slag} alt="" />
                            </Trykknapp>
                        )}
                        {u.skjold > 0 && !u.tohand && !medBue(s.sp) && kanSlaa && (
                            <Trykknapp
                                navn="Vern"
                                className="d vern"
                                ned={() => s.trykk('vern')}
                                puls={vink('vern') && 'Vern'}
                            >
                                <img src={ikon[`skjold${u.skjold}`]} alt="" />
                                <Vent s={s} />
                            </Trykknapp>
                        )}
                        {evner &&
                            kanSlaa &&
                            s.aktive.evner.map((e, i) => (
                                <Trykknapp
                                    key={e}
                                    navn={EVNER[e].navn}
                                    className={`${'fgh'[i]} evne`}
                                    ned={() => s.trykk(`rute${i + 1}`)}
                                    puls={evneNy === e ? EVNER[e].navn : undefined}
                                >
                                    <Tegn n={e} />
                                    <Vent s={s} hva={e} />
                                </Trykknapp>
                            ))}
                        {u.bue > 0 && kanSlaa && (
                            <Trykknapp
                                navn="Bytt våpen"
                                className="e vaapenvalg"
                                ned={() => s.trykk('bytt')}
                            >
                                <Vaapenbilder s={s} ikon={ikon} />
                            </Trykknapp>
                        )}
                        {kanRulle && (
                            <Trykknapp
                                navn="Rull"
                                className={`c ${nyRull}`}
                                ned={() => s.trykk('rull')}
                                puls={vink('rull')}
                            >
                                <Tegn n="rull" />
                            </Trykknapp>
                        )}
                    </>
                )}
                <Trykknapp
                    navn="Hopp"
                    className={t.bygger ? 'd' : 'b'}
                    ned={(trykket) => s.holdHopp(true, trykket)}
                    opp={() => s.holdHopp(false)}
                    puls={vink('hopp')}
                >
                    <Tegn n="hopp" />
                </Trykknapp>
            </div>
        </>
    );
};
