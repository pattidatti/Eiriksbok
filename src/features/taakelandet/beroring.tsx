// Styrespak og knapper for mobil, Fold og nettbrett.

import { useRef, useState, type ReactNode } from 'react';
import { ChevronsUp, Hammer, RotateCw, Undo2, Wind } from 'lucide-react';
import { useSpill } from './brukspill';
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
    ned: () => void;
    opp?: () => void;
    /** Teksten som lyser når dette er knappen eleven trenger nå. */
    puls?: string;
    children: ReactNode;
}) => (
    <button
        type="button"
        aria-label={navn}
        className={`taake-trykk ${className} ${puls ? 'puls' : ''}`}
        onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            ned();
        }}
        onPointerUp={opp}
        onPointerCancel={opp}
    >
        {children}
        {puls && <span>{puls}</span>}
    </button>
);

export const Beroring = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const t = useSpill(s),
        sone = useRef<HTMLDivElement>(null),
        knott = useRef<HTMLElement>(null),
        id = useRef(-1),
        start = useRef({ x: 0, y: 0, tid: 0, langt: 0 }),
        [midt, settMidt] = useState<{ x: number; y: number } | null>(null),
        u = s.sp.utstyr,
        vink = (k: string) => (t.vink?.knapp === k ? t.vink.tekst : undefined);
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
        if (langt < 9 && performance.now() - tid < 300 && t.bygger) {
            const r = s.tegner.domElement.getBoundingClientRect();
            s.bygging.trykkI(
                ((e.clientX - r.left) / r.width) * 2 - 1,
                1 - ((e.clientY - r.top) / r.height) * 2
            );
        }
    };
    const slag = {
        vaapen: ikon[`vaapen${u.vaapen}`],
        oks: ikon[`oks${u.oks}`],
        hakke: ikon[`hakke${u.hakke}`],
        hand: ikon.urt,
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
                        tid: performance.now(),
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
            <div className="taake-klynge">
                {t.bygger ? (
                    <>
                        <Trykknapp
                            navn="Sett"
                            className="stor bygg"
                            ned={() => {
                                s.styring.holdSlag = true;
                                s.bygging.sett();
                            }}
                            opp={() => (s.styring.holdSlag = false)}
                        >
                            <Hammer />
                        </Trykknapp>
                        <Trykknapp navn="Vri" className="b" ned={() => s.trykk('vri')}>
                            <RotateCw />
                        </Trykknapp>
                        <Trykknapp navn="Angre" className="c" ned={() => s.trykk('angre')}>
                            <Undo2 />
                        </Trykknapp>
                    </>
                ) : (
                    <>
                        <Trykknapp
                            navn="Slå"
                            className="stor"
                            ned={() => s.holdSlag(true)}
                            opp={() => s.holdSlag(false)}
                            puls={vink('slag')}
                        >
                            <img src={slag} alt="" />
                        </Trykknapp>
                        <Trykknapp
                            navn="Rull"
                            className="c"
                            ned={() => s.trykk('rull')}
                            puls={vink('rull')}
                        >
                            <Wind />
                        </Trykknapp>
                    </>
                )}
                <Trykknapp
                    navn="Hopp"
                    className={t.bygger ? 'd' : 'b'}
                    ned={() => {
                        s.styring.holdHopp = true;
                        s.trykk('hopp');
                    }}
                    opp={() => (s.styring.holdHopp = false)}
                    puls={vink('hopp')}
                >
                    <ChevronsUp />
                </Trykknapp>
            </div>
        </>
    );
};
