// Sekken: en liten rute med det du bærer. Holder du musa over en ting, står det hva den er. Trykker du,
// kan du gjøre noe med den, og høyreklikk gjør det nærmeste: selger ved disken, legger inn i banken,
// eller spiser.

import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useVelg } from './brukspill';
import { Tegn } from './drakt/tegn';
import { Ramme } from './ramme';
import { TING } from './regler/ting';
import { harFaatt } from './regler/spiller';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };
type Sted = { i: number; boks: DOMRect };

/** Kortet ved siden av ruta. */
const Tips = ({ boks, children }: { boks: DOMRect; children: ReactNode }) => {
    const rom = document.querySelector('.taake');
    if (!rom) return null;
    const tilVenstre = boks.left > window.innerWidth / 2;
    return createPortal(
        <div
            className="taake-tips-kort"
            role="tooltip"
            style={{
                left: tilVenstre ? undefined : boks.right + 8,
                right: tilVenstre ? window.innerWidth - boks.left + 8 : undefined,
                top: Math.max(8, Math.min(boks.top, window.innerHeight - 190)),
            }}
        >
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
                        className={`taake-rute ${q ? TING[q.t].slag : 'tom'} ${valgt?.i === i ? 'valgt' : ''}`}
                        disabled={!q}
                        aria-label={q ? TING[q.t].navn : undefined}
                        onPointerEnter={(e) =>
                            e.pointerType === 'mouse' &&
                            settOver({ i, boks: e.currentTarget.getBoundingClientRect() })
                        }
                        onClick={(e) => {
                            const boks = e.currentTarget.getBoundingClientRect();
                            velg(valgt?.i === i ? null : { i, boks });
                        }}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            gjor(() => bruk(i))();
                        }}
                    >
                        {q && (
                            <>
                                <img src={ikon[q.t]} alt="" />
                                {q.n > 1 && <b>{q.n}</b>}
                            </>
                        )}
                    </button>
                ))}
            </div>
            {!sp.sekk.some(Boolean) && s.hauger.some((q) => q.mistet) && (
                <p className="taake-tom">Tom. Den gamle sekken er merket av på kartet.</p>
            )}
            {vist && p && (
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
                        hoyre(p.t) && <small>Høyreklikk: {hoyre(p.t)}</small>
                    )}
                </Tips>
            )}
        </Ramme>
    );
};
