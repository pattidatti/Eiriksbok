// Vinduet der du ser nærmere på en annen: figuren stor, navnet og rangen, og alt hen har på seg. Trykker du på noe,
// står det hvordan du får det selv.

import { useState } from 'react';
import { Meg, Utstyrsbilde } from './drakt/meg';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { hvor } from './oppskrift';
import { Ramme } from './ramme';
import {
    PLASSER,
    gevinsten,
    oppskriften,
    settnavn,
    verdien,
    type Utstyrsplass,
    stilFor,
} from './regler/neste';
import { lesPaa, PAA, skattNr } from './regler/skatter';
import { niva } from './regler/spiller';
import { UTSTYRNAVN } from './regler/ting';
import type { Spill } from './spill';

export const Annenvindu = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const [bak, settBak] = useState(false),
        [valgt, velg] = useState<Utstyrsplass | null>(null),
        v = s.viser;
    if (!v) return null;
    const { elev, utstyr: u } = v,
        n = s.nett,
        paa = lesPaa(elev?.paa),
        stas = PAA.flatMap((k) => (paa[k] ? [skattNr(k, paa[k])?.navn ?? ''] : [])).filter(Boolean),
        har = PLASSER.filter((k) => u[k] > 0 || k === 'klaer'),
        sett = settnavn(u),
        folge = !!elev && !!n?.iFolge(elev.id),
        under = elev
            ? // Rangen hos mestrene står alt på lappen over hodet.
              [
                  elev.lapp.rolle,
                  elev.dyr && `Rir på ${elev.dyr.toLowerCase()}`,
                  folge && 'Dere går sammen',
              ]
                  .filter(Boolean)
                  .join(' · ')
            : v.under;
    return (
        <Ramme s={s} tittel={v.navn} under={under || undefined} bred>
            <div className="taake-to taake-annen">
                <button
                    type="button"
                    className="naken taake-figur"
                    aria-label={bak ? 'Se forfra' : 'Se bakfra'}
                    onClick={() => {
                        settBak(!bak);
                        lyd('klikk');
                    }}
                >
                    <Meg s={s} den={v.selv} navn={v.navn} vis={bak ? 'rygg' : undefined} />
                    <Tegn n="vri" />
                </button>
                <div>
                    {(sett || v.om) && (
                        <p className="sett">
                            {sett && <strong>{sett}</strong>}
                            {v.om && <span>{v.om}</span>}
                        </p>
                    )}
                    <ul className="taake-har">
                        {har.map((k) => {
                            const op = oppskriften(k, u[k]),
                                bedre = u[k] > s.sp.utstyr[k];
                            return (
                                <li key={k} className={valgt === k ? 'valgt' : ''}>
                                    <button
                                        type="button"
                                        className="naken"
                                        aria-expanded={valgt === k}
                                        onClick={() => {
                                            velg(valgt === k ? null : k);
                                            lyd('klikk');
                                        }}
                                    >
                                        <span className={`taake-rute trinn${u[k]}`}>
                                            <Utstyrsbilde
                                                s={s}
                                                k={k}
                                                n={u[k]}
                                                utseende={v.selv.utseende}
                                                ikon={ikon}
                                            />
                                        </span>
                                        <span>
                                            <strong>{UTSTYRNAVN(k, u[k])}</strong>
                                            {valgt !== k ? (
                                                <small>
                                                    {verdien(u, k, niva(s.sp, stilFor(k)))}
                                                </small>
                                            ) : (
                                                <>
                                                    <small className={bedre ? 'gir' : ''}>
                                                        {bedre
                                                            ? gevinsten(
                                                                  s.sp.utstyr,
                                                                  k,
                                                                  u[k],
                                                                  niva(s.sp, stilFor(k))
                                                              )
                                                            : 'Du har like bra eller bedre'}
                                                    </small>
                                                    {bedre && op && (
                                                        <small>Lages {hvor(s.sp, op.benk)}</small>
                                                    )}
                                                </>
                                            )}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    {stas.length > 0 && <p className="stas">Har også på seg: {stas.join(', ')}</p>}
                    {elev && n?.oppe && (
                        <div className="rad">
                            {!folge && (
                                <button
                                    type="button"
                                    className="hoved"
                                    disabled={n.harSpurt(elev.id)}
                                    onClick={() =>
                                        n.spor?.id === elev.id
                                            ? n.folgeKnapp()
                                            : n.sporOm(elev.id, elev.navn)
                                    }
                                >
                                    {n.spor?.id === elev.id
                                        ? 'Ja, slå følge'
                                        : n.harSpurt(elev.id)
                                          ? 'Venter på svar …'
                                          : 'Slå følge'}
                                </button>
                            )}
                            {!folge && n.spor?.id === elev.id && (
                                <button type="button" onClick={() => n.neiTakk()}>
                                    Nei takk
                                </button>
                            )}
                            <button
                                type="button"
                                disabled={n.bytte.harSpurt(elev.id)}
                                onClick={() => n.bytte.be(elev.id, elev.navn)}
                            >
                                {n.bytte.harSpurt(elev.id) ? 'Spurt om bytte' : 'Bytt ting'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    s.lukkOverste();
                                    n.rop(0);
                                }}
                            >
                                Vink
                            </button>
                            {n.prat.paa && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        n.prat.skjul(elev.id, !n.prat.erSkjult(elev.id));
                                        lyd('klikk');
                                    }}
                                >
                                    {n.prat.erSkjult(elev.id) ? 'Vis chatten' : 'Skjul chatten'}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Ramme>
    );
};
