// Sekken: en liten rute med det du bærer. Holder du musa over en ting, står det hva den er. Trykker du,
// kan du gjøre noe med den, og høyreklikk gjør det nærmeste: selger ved disken, legger inn i banken,
// eller spiser. Drar du en ting ut av sekken, legger du den fra deg.

import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useVelg } from './brukspill';
import { Tegn } from './drakt/tegn';
import { Ramme } from './ramme';
import { TING } from './regler/ting';
import { harFaatt } from './regler/spiller';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };
type Sted = { i: number; boks: DOMRect };
type Drag = { i: number; x: number; y: number };

/** Så langt må pekeren flytte seg før et trykk blir til et drag. */
const SLINGRING = 7;

/** Kortet ved siden av ruta. */
const Tips = ({ boks, children }: { boks: DOMRect; children: ReactNode }) => {
    const kort = useRef<HTMLDivElement>(null);
    // Til siden for ruta, men aldri utenfor skjermen.
    useLayoutEffect(() => {
        const el = kort.current;
        if (!el) return;
        const w = el.offsetWidth,
            x = boks.left > window.innerWidth / 2 ? boks.left - w - 8 : boks.right + 8,
            y = Math.min(boks.top, window.innerHeight - el.offsetHeight - 8);
        el.style.left = `${Math.max(8, Math.min(x, window.innerWidth - w - 8))}px`;
        el.style.top = `${Math.max(8, y)}px`;
    });
    const rom = document.querySelector('.taake');
    if (!rom) return null;
    return createPortal(
        <div ref={kort} className="taake-tips-kort" role="tooltip">
            {children}
        </div>,
        rom
    );
};

export const Sekkvindu = ({ s, ikon }: Felles) => {
    const [valgt, velg] = useState<Sted | null>(null),
        [over, settOver] = useState<Sted | null>(null),
        apne = useVelg(s, (q) => q.tavle.s.vinduer.join()).split(','),
        sp = s.sp,
        bank = apne.includes('bank'),
        disk = apne.includes('marked'),
        vist = valgt ?? over,
        p = vist && sp.sekk[vist.i];
    const [drag, settDrag] = useState<Drag | null>(null),
        tak = useRef<{ id: number; x: number; y: number; drar: boolean } | null>(null),
        /** Klikket som følger etter et drag, skal ikke åpne kortet. */
        dro = useRef(false);
    /** Der tingen ble sluppet: en annen rute, banken, eller ute i verden. */
    const slippTing = (i: number, x: number, y: number) => {
        const mot = document.elementFromPoint(x, y);
        if (!mot || !sp.sekk[i]) return;
        const rute = mot.closest<HTMLElement>('.taake-plasser [data-plass]');
        if (rute) {
            return s.byttPlass(i, Number(rute.dataset.plass));
        }
        if (bank && mot.closest('[data-bank]')) return s.flyttPlass(sp.sekk, sp.bank, i);
        // Slipper du den på et vindu eller en knapp, skjer det ingenting.
        if (!mot.closest('.taake-vindu, button, a')) s.leggFra(i);
    };
    const ferdig = () => {
        tak.current = null;
        settDrag(null);
    };
    const dra = (i: number) => ({
        onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
            dro.current = false;
            if (e.button) return;
            tak.current = { id: e.pointerId, x: e.clientX, y: e.clientY, drar: false };
            e.currentTarget.setPointerCapture(e.pointerId);
        },
        onPointerMove: (e: PointerEvent) => {
            const t = tak.current;
            if (t?.id !== e.pointerId) return;
            if (!t.drar && Math.hypot(e.clientX - t.x, e.clientY - t.y) < SLINGRING) return;
            t.drar = dro.current = true;
            velg(null);
            settOver(null);
            settDrag({ i, x: e.clientX, y: e.clientY });
        },
        onPointerUp: (e: PointerEvent) => {
            const t = tak.current;
            if (t?.id !== e.pointerId) return;
            ferdig();
            if (t.drar) slippTing(i, e.clientX, e.clientY);
        },
        onPointerCancel: ferdig,
    });
    const dratt = drag && sp.sekk[drag.i],
        rom = dratt ? document.querySelector('.taake') : null;
    /** Det nærmeste du kan gjøre med en ting der du står. */
    const bruk = (i: number) => {
        const q = sp.sekk[i];
        if (!q) return;
        if (bank) s.flyttPlass(sp.sekk, sp.bank, i);
        else if (disk) s.selg(q.t, 1);
        else if (TING[q.t].slag === 'mat') s.spis(q.t);
    };
    const gjor = (f: () => void) => () => {
        f();
        velg(null);
        settOver(null);
    };
    const hoyre = (t: keyof typeof TING) =>
        bank ? 'legg i banken' : disk ? 'selg én' : TING[t].slag === 'mat' ? 'spis' : null;
    return (
        <Ramme
            s={s}
            tittel={sp.utstyr.sekk ? 'Sekken' : 'Lommene'}
            fot={
                harFaatt(sp, 'penger') && (
                    <p className="taake-pung">
                        <b>{sp.penger}</b> <Tegn n="mynt" />
                    </p>
                )
            }
        >
            <div className="taake-plasser" onPointerLeave={() => settOver(null)}>
                {sp.sekk.map((q, i) => (
                    <button
                        key={q ? `${i}${q.t}` : i}
                        type="button"
                        data-plass={i}
                        className={`taake-rute ${q ? TING[q.t].slag : 'tom'} ${valgt?.i === i ? 'valgt' : ''} ${drag?.i === i ? 'dras' : ''}`}
                        disabled={!q}
                        aria-label={q ? TING[q.t].navn : undefined}
                        {...(q ? dra(i) : {})}
                        onPointerEnter={(e) =>
                            e.pointerType === 'mouse' &&
                            settOver({ i, boks: e.currentTarget.getBoundingClientRect() })
                        }
                        onClick={(e) => {
                            if (dro.current) return void (dro.current = false);
                            const boks = e.currentTarget.getBoundingClientRect();
                            velg(valgt?.i === i ? null : { i, boks });
                        }}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            // På berøring kommer menyen når fingeren ligger stille. Ikke midt i et drag.
                            if (tak.current?.drar) return;
                            tak.current = null;
                            gjor(() => bruk(i))();
                        }}
                    >
                        {q && (
                            <>
                                <img src={ikon[q.t]} alt="" draggable={false} />
                                {q.n > 1 && <b>{q.n}</b>}
                            </>
                        )}
                    </button>
                ))}
            </div>
            {sp.bytte && !apne.includes('bytte') && (
                <p className="taake-tom">
                    Noe av det du eier, er låst i et bytte. Du får svar når du har kontakt med de
                    andre.
                </p>
            )}
            {!sp.sekk.some(Boolean) && s.hauger.some((q) => q.mistet) && (
                <p className="taake-tom">Tom. Den gamle sekken er merket av på kartet.</p>
            )}
            {drag &&
                dratt &&
                rom &&
                createPortal(
                    <img
                        className="taake-drages"
                        src={ikon[dratt.t]}
                        alt=""
                        style={{ left: drag.x, top: drag.y }}
                    />,
                    rom
                )}
            {!drag && vist && p && (
                <Tips boks={vist.boks}>
                    <strong>{TING[p.t].navn}</strong>
                    <p>{TING[p.t].om}</p>
                    {valgt ? (
                        <div className="rad">
                            {TING[p.t].slag === 'mat' && (
                                <button type="button" onClick={gjor(() => s.spis(p.t))}>
                                    Spis
                                </button>
                            )}
                            {bank && (
                                <button
                                    type="button"
                                    onClick={gjor(() => s.flyttPlass(sp.sekk, sp.bank, vist.i))}
                                >
                                    Legg i banken
                                </button>
                            )}
                            {disk && (
                                <>
                                    <button type="button" onClick={() => s.selg(p.t, 1)}>
                                        Selg 1 ({s.pris(p.t)})
                                    </button>
                                    <button type="button" onClick={gjor(() => s.selg(p.t, 999))}>
                                        Selg alle
                                    </button>
                                </>
                            )}
                            <button type="button" onClick={gjor(() => s.leggFra(vist.i))}>
                                Legg fra deg
                            </button>
                        </div>
                    ) : (
                        <>
                            {hoyre(p.t) && <small>Høyreklikk: {hoyre(p.t)}</small>}
                            <small>Dra den ut for å legge den fra deg</small>
                        </>
                    )}
                </Tips>
            )}
        </Ramme>
    );
};
