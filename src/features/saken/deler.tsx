// Delene alle skjermene er bygd av: scenen, knappen, platen og sporkortet.
import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Coins, Handshake, Waves, Wheat, type LucideIcon } from 'lucide-react';
import { bildeUrl } from './adresser';
import type { Spor } from './typer';

const IKONER: Record<string, LucideIcon> = {
    lofte: Handshake,
    jord: Wheat,
    haer: Coins,
    elva: Waves,
};

/** Bildet fyller skjermen, og det eleven skal lese eller gjøre, ligger nederst. */
export function Scene({
    bilde,
    utsnitt = '50% 35%',
    dempet,
    children,
}: {
    bilde: string;
    utsnitt?: string;
    dempet?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="absolute inset-0 overflow-hidden bg-slate-950">
            <motion.img
                src={bildeUrl(bilde)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: utsnitt }}
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 9, ease: 'easeOut' }}
            />
            <div
                className={`absolute inset-0 ${
                    dempet
                        ? 'bg-slate-950/75'
                        : 'bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/10'
                }`}
            />
            <div className="absolute inset-0 overflow-y-auto">
                <div className="mx-auto flex min-h-full max-w-5xl flex-col justify-end gap-5 px-5 pt-20 pb-7 text-white sm:px-10 sm:pb-12">
                    {children}
                </div>
            </div>
        </div>
    );
}

export const Tid = ({ children }: { children: ReactNode }) => (
    <p className="self-start rounded-full bg-slate-950/70 px-4 py-1.5 font-bold text-gul">
        {children}
    </p>
);

/** Det store som skal leses. Maks to-tre korte setninger. */
export const Stor = ({ children }: { children: ReactNode }) => (
    <p className="max-w-3xl text-[clamp(1.3rem,1rem+1.5vw,2rem)] leading-snug font-bold text-balance">
        {children}
    </p>
);

export function Videre({
    children = 'Videre',
    onClick,
    disabled,
    utenFokus,
}: {
    /** På lange sider ville fokus rullet siden ned til knappen. */
    utenFokus?: boolean;
    children?: ReactNode;
    onClick: () => void;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            autoFocus={!utenFokus}
            disabled={disabled}
            onClick={onClick}
            className="pressable focus-ring inline-flex min-h-14 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-gul px-8 text-lg font-extrabold text-blekk transition hover:brightness-95 disabled:opacity-40"
        >
            {children}
            <ArrowRight className="h-5 w-5" strokeWidth={3} />
        </button>
    );
}

/** Der svaret fra labben eller valget kommer. */
export function Svar({
    tekst,
    bra,
    children,
}: {
    tekst: string;
    bra?: boolean;
    children?: ReactNode;
}) {
    // På mobil kan svaret havne under kanten. Da ruller vi det fram.
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        // scrollIntoView gir et løfte i nye nettlesere, og det kan ikke returneres fra en effekt.
        void ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [tekst]);
    return (
        <motion.div
            ref={ref}
            key={tekst}
            role="status"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col items-start gap-4 rounded-flate p-4 text-blekk sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
                bra ? 'bg-[#dff5e3]' : 'bg-white'
            }`}
        >
            <p className="text-lg leading-snug font-bold sm:text-xl">{tekst}</p>
            {children}
        </motion.div>
    );
}

export function Sporikon({ id, className = 'h-6 w-6' }: { id: string; className?: string }) {
    const Ikon = IKONER[id] ?? Handshake;
    return <Ikon className={className} strokeWidth={2.4} />;
}

export function Sporkort({
    spor,
    onClick,
    brukt,
}: {
    spor: Spor;
    onClick?: () => void;
    brukt?: boolean;
}) {
    const inni = (
        <>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gul text-blekk">
                <Sporikon id={spor.id} />
            </span>
            <span className="min-w-0 text-left">
                <span className="block text-lg leading-tight font-extrabold">{spor.navn}</span>
                <span className="block leading-snug text-dempet">{spor.tekst}</span>
            </span>
        </>
    );
    const klasser = 'flex w-full items-center gap-3 rounded-bilde bg-[#fff8e3] p-3 text-blekk';
    if (!onClick) return <div className={klasser}>{inni}</div>;
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={brukt}
            className={`${klasser} pressable focus-ring hover:bg-white disabled:opacity-45`}
        >
            {inni}
        </button>
    );
}

/** Rammen rundt en labb: hva du skal gjøre, selve tingen, og svaret nederst. */
export function Labramme({
    oppgave,
    children,
    bunn,
}: {
    oppgave: string;
    children: ReactNode;
    bunn: ReactNode;
}) {
    return (
        <div className="absolute inset-0 overflow-y-auto bg-[#17294d]">
            <div className="mx-auto flex min-h-full max-w-5xl flex-col gap-3 px-4 pt-20 pb-5 text-white sm:px-8">
                <h2 className="text-[clamp(1.25rem,1rem+1.2vw,1.8rem)] leading-tight font-extrabold text-balance">
                    {oppgave}
                </h2>
                <div className="flex min-h-0 flex-1 flex-col justify-center">{children}</div>
                <div className="flex min-h-[5.5rem] flex-col justify-end">{bunn}</div>
            </div>
        </div>
    );
}
