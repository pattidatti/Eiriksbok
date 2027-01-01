// Veien gjennom saken. Ett sted lyser, og det er alltid der eleven skal nå.
import { motion } from 'framer-motion';
import { Check, Gavel } from 'lucide-react';
import { bildeUrl } from './adresser';
import { Videre } from './deler';
import type { Sak } from './typer';

export function Kart({
    sak,
    ferdig,
    onVelg,
}: {
    sak: Sak;
    ferdig: string[];
    onVelg: (id: string) => void;
}) {
    const steder = [
        ...sak.stopp,
        { id: 'dommen', navn: 'Dommen', tid: 'Du bestemmer', bilde: sak.dommen.bilde },
    ];
    const neste = steder.find((s) => !ferdig.includes(s.id)) ?? steder[steder.length - 1];
    const start = ferdig.length === 0;
    return (
        <div className="absolute inset-0 overflow-y-auto bg-slate-950">
            <img
                src={bildeUrl(sak.bilde)}
                alt=""
                className="fixed inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative mx-auto flex min-h-full max-w-6xl flex-col justify-center gap-8 px-5 pt-20 pb-8 text-white sm:px-10 lg:gap-12">
                <div>
                    <h1 className="text-[clamp(2.1rem,1.4rem+3.4vw,4.2rem)] leading-none font-extrabold tracking-tight text-balance">
                        {sak.tittel}
                    </h1>
                    <p className="mt-3 max-w-2xl text-lg leading-snug font-semibold text-white/90 sm:text-xl">
                        {sak.spoersmaal}
                    </p>
                </div>
                <ol className="relative grid gap-3 lg:grid-cols-5 lg:gap-0">
                    <div
                        aria-hidden="true"
                        className="absolute top-8 bottom-8 left-[2.4rem] border-l-4 border-dotted border-gul/70 lg:top-[3.6rem] lg:right-[10%] lg:bottom-auto lg:left-[10%] lg:border-t-4 lg:border-l-0"
                    />
                    {steder.map((s) => {
                        const klar = ferdig.includes(s.id);
                        const naa = s.id === neste.id;
                        return (
                            <li key={s.id} className="relative">
                                <button
                                    type="button"
                                    onClick={() => onVelg(s.id)}
                                    aria-label={`${s.navn}, ${s.tid}${klar ? ', ferdig' : ''}`}
                                    aria-current={naa ? 'step' : undefined}
                                    className="focus-ring group flex w-full items-center gap-4 rounded-bilde lg:flex-col lg:gap-3"
                                >
                                    <span className="relative">
                                        {naa && (
                                            <motion.span
                                                className="absolute -inset-1.5 rounded-full border-4 border-gul"
                                                animate={{
                                                    scale: [1, 1.1, 1],
                                                    opacity: [1, 0.5, 1],
                                                }}
                                                transition={{ repeat: Infinity, duration: 1.8 }}
                                            />
                                        )}
                                        <img
                                            src={bildeUrl(s.bilde)}
                                            alt=""
                                            className={`block h-20 w-20 rounded-full border-4 object-cover transition-transform group-hover:scale-105 lg:h-28 lg:w-28 ${
                                                klar || naa
                                                    ? 'border-gul'
                                                    : 'border-white/50 grayscale'
                                            }`}
                                        />
                                        {(klar || s.id === 'dommen') && (
                                            <span
                                                className={`absolute -right-1 -bottom-1 flex h-9 w-9 items-center justify-center rounded-full text-blekk ${klar ? 'bg-gul' : 'bg-white'}`}
                                            >
                                                {klar ? (
                                                    <Check className="h-5 w-5" strokeWidth={4} />
                                                ) : (
                                                    <Gavel className="h-5 w-5" />
                                                )}
                                            </span>
                                        )}
                                    </span>
                                    <span className="text-left lg:text-center">
                                        <span className="block text-xl font-extrabold">
                                            {s.navn}
                                        </span>
                                        <span className="block text-white/80">{s.tid}</span>
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
                <Videre onClick={() => onVelg(start ? 'aapning' : neste.id)}>
                    {start
                        ? 'Start'
                        : ferdig.includes('dommen')
                          ? 'Døm en gang til'
                          : `Neste: ${neste.navn}`}
                </Videre>
            </div>
        </div>
    );
}
