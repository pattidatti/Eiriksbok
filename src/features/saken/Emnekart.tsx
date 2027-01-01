// Et helt emne på én skjerm: ett stort spørsmål, noen saker, og storsaken til slutt.
import { useState } from 'react';
import { Check, Gavel, Lock } from 'lucide-react';
import { bildeUrl } from './adresser';
import { Videre } from './deler';
import { EMNER, type Saksplan } from './emner';
import type { Sak } from './typer';

export function Emnekart({
    erLoest,
    onSak,
}: {
    erLoest: (sak: Sak) => boolean;
    onSak: (sak: Sak) => void;
}) {
    const [emne, setEmne] = useState(EMNER[0]);
    const klar = emne.saker.find((s) => s.sak)?.sak;
    const loest = !!klar && erLoest(klar);
    return (
        <div className="absolute inset-0 overflow-y-auto bg-slate-950 text-white">
            <img
                key={emne.id}
                src={bildeUrl(emne.bilde)}
                alt=""
                className="fixed inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="relative mx-auto flex min-h-full max-w-7xl flex-col justify-center gap-6 px-4 py-6 sm:px-8">
                <nav aria-label="Velg emne" className="flex flex-wrap gap-2">
                    {EMNER.map((e) => (
                        <button
                            key={e.id}
                            type="button"
                            aria-pressed={e === emne}
                            onClick={() => setEmne(e)}
                            className={`focus-ring min-h-11 rounded-full px-5 font-bold ${e === emne ? 'bg-white text-blekk' : 'bg-white/15 hover:bg-white/25'}`}
                        >
                            {e.navn}
                        </button>
                    ))}
                </nav>
                <div>
                    <h1 className="max-w-4xl text-[clamp(1.8rem,1.2rem+2.6vw,3.2rem)] leading-[1.05] font-extrabold tracking-tight text-balance">
                        {emne.spoersmaal}
                    </h1>
                    <p className="mt-2 text-lg font-semibold text-white/90">
                        {emne.saker.length} saker på rundt én time hver. Så svarer du på det store
                        spørsmålet.
                    </p>
                </div>
                <ol
                    className={`grid gap-3 sm:grid-cols-2 ${emne.saker.length === 5 ? 'lg:grid-cols-6' : 'lg:grid-cols-5'}`}
                >
                    {emne.saker.map((s, i) => (
                        <Kort
                            key={s.tittel}
                            plan={s}
                            nr={i + 1}
                            loest={!!s.sak && erLoest(s.sak)}
                            onSak={onSak}
                        />
                    ))}
                    <Kort plan={emne.storsak} onSak={onSak} />
                </ol>
                {klar ? (
                    <Videre utenFokus onClick={() => onSak(klar)}>
                        {loest ? 'Åpne sak 1 igjen' : 'Start sak 1'}
                    </Videre>
                ) : (
                    <p className="text-lg font-bold text-gul">
                        Dette er en plan. Ingen av sakene er laget ennå.
                    </p>
                )}
            </div>
        </div>
    );
}

function Kort({
    plan,
    nr,
    loest,
    onSak,
}: {
    plan: Saksplan;
    /** Storsaken har ikke nummer. */
    nr?: number;
    loest?: boolean;
    onSak: (sak: Sak) => void;
}) {
    const { sak } = plan;
    const inni = (
        <>
            <span className="relative block w-28 shrink-0 self-stretch overflow-hidden sm:aspect-[4/3] sm:w-full">
                <img
                    src={bildeUrl(plan.bilde)}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover ${sak ? '' : 'opacity-70'}`}
                />
                <span
                    className={`absolute top-2 left-2 flex h-9 w-9 items-center justify-center rounded-full font-extrabold text-blekk ${loest || !nr ? 'bg-gul' : 'bg-white'}`}
                >
                    {loest ? (
                        <Check className="h-5 w-5" strokeWidth={4} />
                    ) : (
                        (nr ?? <Gavel className="h-5 w-5" />)
                    )}
                </span>
            </span>
            <span className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                <span className="text-lg leading-tight font-extrabold text-balance">
                    {plan.tittel}
                </span>
                <span className="leading-snug text-dempet">{plan.gjoer}</span>
                <span className="mt-auto flex items-center gap-1.5 pt-1 text-under font-bold text-dempet">
                    {!sak && <Lock className="h-4 w-4" />}
                    {plan.artikler.length === 1 ? '1 artikkel' : `${plan.artikler.length} artikler`}
                    {!sak && ', ikke laget ennå'}
                </span>
            </span>
        </>
    );
    const klasser =
        'flex h-full w-full overflow-hidden rounded-flate text-left text-blekk sm:flex-col';
    return (
        <li>
            {sak ? (
                <button
                    type="button"
                    onClick={() => onSak(sak)}
                    className={`${klasser} pressable focus-ring bg-white ring-4 ring-gul`}
                >
                    {inni}
                </button>
            ) : (
                <div className={`${klasser} ${nr ? 'bg-slate-200' : 'bg-[#fff1c2]'}`}>{inni}</div>
            )}
        </li>
    );
}
