// Smeden reparerer. Øverst ved smia står det du eier og har brukt, med prisen for å få det helt igjen.

import { Utstyrsbilde } from './drakt/meg';
import { Tegn } from './drakt/tegn';
import { prisForAlt, reparasjoner } from './regler/slitasje';
import { UTSTYRNAVN } from './regler/ting';
import type { Spill } from './spill';

export const Reparer = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const l = reparasjoner(s.sp);
    if (!l.length) return null;
    const alt = prisForAlt(l),
        pris = (n: number) => (
            <>
                {n} <Tegn n="mynt" />
            </>
        );
    return (
        <section className="taake-reparer" aria-label="Reparer">
            <div className="topp">
                <h3>Reparer</h3>
                <span className="pung">Du har {pris(s.sp.penger)}</span>
            </div>
            <ul>
                {l.map((q) => (
                    <li key={`${q.k}${q.n}`} className={q.igjen <= 0 ? 'utslitt' : ''}>
                        <Utstyrsbilde
                            s={s}
                            k={q.k}
                            n={q.n}
                            utseende={s.sp.utseende}
                            ikon={ikon}
                        />
                        <span>
                            <strong>{UTSTYRNAVN(q.k, q.n)}</strong>
                            <i
                                role="meter"
                                aria-label="Holdbarhet"
                                aria-valuenow={Math.round(q.igjen * 100)}
                            >
                                <b style={{ width: `${q.igjen * 100}%` }} />
                            </i>
                        </span>
                        <button
                            type="button"
                            className="liten"
                            disabled={s.sp.penger < q.pris}
                            onClick={() => s.reparer([q])}
                        >
                            {pris(q.pris)}
                        </button>
                    </li>
                ))}
            </ul>
            {l.length > 1 && (
                <button
                    type="button"
                    className="alt"
                    disabled={s.sp.penger < alt}
                    onClick={() => s.reparer(l)}
                >
                    Reparer alt · {pris(alt)}
                </button>
            )}
        </section>
    );
};
