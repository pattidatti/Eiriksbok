import { useEffect, useRef } from 'react';
import { BookOpen, Coins, Mail, X } from 'lucide-react';
import { FOLK, person, VENNER } from './folk';
import { tegnAnsikt } from './folkTegn';
import { HOVED } from './klasser';
import { VARENAVN } from './sild';
import { BYER } from './sildDeler';
import type { SildHud } from './sildScene';
import { Vareikon } from './Vareikon';

// Folkene i byene: brevet, svaret, bestillingene og venneboka. Hvem de er, står i folk.ts.

const KNAPP =
    'rounded-full px-4 py-2 text-base font-extrabold leading-tight focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
const MORK = `${KNAPP} bg-[#38220f] text-[#fffdf6] hover:bg-[#54361b] disabled:bg-[#dcc696] disabled:text-[#38220f]`;
const LYS = `${KNAPP} border-2 border-[#8a6535] bg-[#fffaf0] hover:brightness-105`;

export function Ansikt({ id, str, ukjent }: { id: string; str: number; ukjent?: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        const s = (str * k) / 104;
        c.setTransform(s, 0, 0, s, (str * k) / 2, (str * k) / 2);
        tegnAnsikt(c, id, s);
        if (!ukjent) return;
        // De eleven ikke har møtt, er bare en skygge
        for (const [slag, farge] of [
            ['saturation', '#808080'],
            ['multiply', '#8a6a3c'],
        ] as const) {
            c.globalCompositeOperation = slag;
            c.beginPath();
            c.arc(0, 0, 51, 0, 7);
            c.fillStyle = farge;
            c.fill();
        }
    }, [id, str, ukjent]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}

const bynavn = (id: string, navn: SildHud['bynavn']) => navn[person(id).by] ?? '';

function Hode({ id, by }: { id: string; by: string }) {
    const p = person(id);
    return (
        <div className="flex items-center gap-3">
            <Ansikt id={id} str={76} />
            <div>
                <div className="nv-tittel text-3xl leading-none">{p.navn}</div>
                <div className="text-base font-bold">
                    {p.yrke}
                    {p.id !== 'mogens' && p.id !== 'tore' && ` i ${by}`}
                </div>
            </div>
        </div>
    );
}

/** Nederst til venstre på kartet, og til høyre inne i en by: først et ansikt med konvolutt, så brevet. */
export function Post({
    hud,
    aapne,
    leggBort,
    lukk,
    lov,
    avslaa,
    velg,
    ark,
}: {
    hud: SildHud;
    /** Klassene for et åpent brev på en liten skjerm. Der ligger konvolutten i raden nederst. */
    ark?: string;
    aapne: () => void;
    leggBort: () => void;
    lukk: () => void;
    lov: () => void;
    avslaa: () => void;
    velg: (nr: 0 | 1) => void;
}) {
    const { brev, svar } = hud.folk;
    const sted = `absolute bottom-20 ${hud.by ? 'right-3' : 'left-3'}`;
    const kort = ark ?? `w-[330px] ${sted}`;
    if (svar) {
        const p = person(svar.hvem);
        return (
            <div
                className={`nv-papir nv-brev rounded-2xl p-4 ${kort}`}
                role="dialog"
                aria-label={`Svar fra ${p.navn}`}
            >
                <Hode id={svar.hvem} by={bynavn(svar.hvem, hud.bynavn)} />
                <p className="mt-2 text-lg font-bold leading-snug">{svar.tekst}</p>
                {svar.lonn > 0 && (
                    <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-[#17653a]">
                        <Coins size={20} aria-hidden /> Du får {svar.lonn} mark
                    </p>
                )}
                {svar.venn && (
                    <p className="mt-1 text-base font-extrabold text-[#17653a]">
                        Ny venn! Folk i {bynavn(svar.hvem, hud.bynavn)} betaler litt mer nå.
                    </p>
                )}
                <div className="mt-2 rounded-xl bg-[#fffaf0]/80 px-3 py-2 text-base leading-snug">
                    <span className="block text-sm font-extrabold">Slik var det på ordentlig</span>
                    {p.fakta}
                </div>
                <button type="button" onClick={lukk} className={`mt-3 ${MORK}`}>
                    Så fint
                </button>
            </div>
        );
    }
    if (!brev) return null;
    const p = person(brev.hvem);
    if (!brev.aapent)
        return (
            <button
                type="button"
                onClick={aapne}
                className={`nv-papir nv-brev flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5 text-left hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833] ${ark ? 'self-end' : sted}`}
            >
                <span className="relative">
                    <Ansikt id={brev.hvem} str={ark ? 48 : 64} />
                    <span className="nv-puls absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#38220f] bg-[#ffc928]">
                        <Mail size={16} strokeWidth={2.6} aria-hidden />
                    </span>
                </span>
                <span className="text-lg font-extrabold leading-tight">
                    Brev fra {p.navn}
                    <span className="block text-base font-bold">Trykk for å lese</span>
                </span>
            </button>
        );
    return (
        <div
            className={`nv-papir nv-brev rounded-2xl p-4 ${kort}`}
            role="dialog"
            aria-label={`Brev fra ${p.navn}`}
        >
            <button
                type="button"
                onClick={leggBort}
                aria-label="Les det senere"
                title="Les det senere"
                className="absolute right-2 top-2 rounded-full p-1.5 hover:bg-[#e6cf9f] focus-visible:outline-4 focus-visible:outline-[#2a2833]"
            >
                <X size={20} aria-hidden />
            </button>
            <Hode id={brev.hvem} by={bynavn(brev.hvem, hud.bynavn)} />
            <p className="mt-2 text-lg font-bold leading-snug">{brev.tekst}</p>
            {brev.valg ? (
                <div className="mt-3 flex flex-col gap-2">
                    {p.valg!.svar.map((s, i) => (
                        <button
                            key={s.knapp}
                            type="button"
                            disabled={hud.mark < (s.koster ?? 0)}
                            onClick={() => velg(i as 0 | 1)}
                            className={`${LYS} text-left disabled:bg-[#dcc696]`}
                        >
                            {s.knapp}
                            {hud.mark < (s.koster ?? 0) && (
                                <span className="block text-sm">Du har ikke nok penger ennå</span>
                            )}
                        </button>
                    ))}
                </div>
            ) : (
                <>
                    <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#fffaf0]/80 px-3 py-1.5 text-base font-extrabold">
                        <Vareikon vare={brev.vare!} str={32} />
                        <span className="flex-1">
                            {brev.antall} {VARENAVN[brev.vare!]}
                        </span>
                        <span className="text-[#17653a]">{brev.lonn} mark</span>
                    </div>
                    <p className="mt-1 text-sm font-bold">
                        Halvparten ekstra hvis du klarer det på ett år.
                    </p>
                    <div className="mt-3 flex gap-2">
                        <button type="button" onClick={lov} className={MORK}>
                            Ja, det ordner jeg
                        </button>
                        <button type="button" onClick={avslaa} className={LYS}>
                            Ikke nå
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

/** Det eleven har lovet, under oppdraget. */
export function Bestillinger({
    hud,
    avbestill,
}: {
    hud: SildHud;
    avbestill: (hvem: string) => void;
}) {
    return hud.folk.best.map((b) => (
        <div
            key={b.hvem}
            className="nv-papir flex w-[236px] items-center gap-2 rounded-2xl py-1.5 pl-1.5 pr-2"
        >
            <Ansikt id={b.hvem} str={46} />
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 text-sm font-extrabold leading-tight">
                    <span className="flex-1 truncate">{bynavn(b.hvem, hud.bynavn)}</span>
                    <Vareikon vare={b.vare} str={20} />
                    <span className="tabular-nums">
                        <span className="sr-only">{VARENAVN[b.vare]} </span>
                        {b.naa}/{b.maal}
                    </span>
                </div>
                <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-[#e0cb9c]">
                    <div
                        className="h-full bg-[#1d7a45] transition-[width] duration-300"
                        style={{ width: `${(b.naa / b.maal) * 100}%` }}
                    />
                </div>
                <div className="text-sm font-bold tabular-nums">
                    {b.sek > 0 ? `Ekstra betalt i ${b.sek} s` : 'Tar den tida det tar'}
                </div>
            </div>
            <button
                type="button"
                onClick={() => avbestill(b.hvem)}
                aria-label={`Si at du ikke klarer bestillingen til ${person(b.hvem).navn}`}
                title="Jeg klarer det ikke"
                className="self-start rounded-full p-1 hover:bg-[#e6cf9f] focus-visible:outline-4 focus-visible:outline-[#2a2833]"
            >
                <X size={16} aria-hidden />
            </button>
        </div>
    ));
}

/** Vennen i byen eleven er inne i. */
export function Byvenn({ id }: { id: string }) {
    return (
        <div className="mt-1 flex items-center gap-2 text-sm font-bold leading-tight text-[#17653a]">
            <Ansikt id={id} str={34} />
            {person(id).navn} er din venn og betaler deg 10{'\u00a0'}% mer
        </div>
    );
}

/** Alle vennene på rad når reisen er ferdig. */
export function Vennerad({ venner }: { venner: string[] }) {
    if (!venner.length) return null;
    return (
        <div className="mt-2">
            <div className="flex flex-wrap justify-center gap-1">
                {venner.map((id) => (
                    <span key={id} title={person(id).navn}>
                        <Ansikt id={id} str={44} />
                    </span>
                ))}
            </div>
            <p className="text-base font-bold">
                {venner.length === 1
                    ? `Du har fått en venn: ${person(venner[0]).navn}.`
                    : `Du har fått ${venner.length} venner.`}
            </p>
        </div>
    );
}

export function Venneknapp({ antall, aapne }: { antall: number; aapne: () => void }) {
    return (
        <button
            type="button"
            onClick={aapne}
            className="nv-papir flex items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-bold hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
        >
            <BookOpen size={18} className="text-[#b9770a]" aria-hidden />
            Venner {antall}/{VENNER.length}
        </button>
    );
}

/** Alle eleven har møtt, og det de lærte bort. */
export function Vennebok({
    venner,
    navn,
    lukk,
}: {
    venner: string[];
    navn: SildHud['bynavn'];
    lukk: () => void;
}) {
    const folk = FOLK.filter((p) => p.best);
    return (
        <div className="absolute inset-0 z-10 flex overflow-y-auto bg-[#2a2833]/45 p-4">
            <div
                className="nv-papir m-auto w-full max-w-5xl rounded-3xl p-6 max-sm:p-4"
                role="dialog"
                aria-label="Vennene dine"
            >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <h2 className="nv-tittel text-4xl leading-none">Vennene dine</h2>
                    <button type="button" autoFocus onClick={lukk} className={HOVED}>
                        Tilbake til spillet
                    </button>
                </div>
                <ul className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                    {folk.map((p) => {
                        const kjent = venner.includes(p.id);
                        return (
                            <li key={p.id} className="flex gap-3">
                                <Ansikt id={p.id} str={64} ukjent={!kjent} />
                                <div className="min-w-0">
                                    <div className="text-lg font-extrabold leading-tight">
                                        {kjent ? p.navn : 'Ukjent'}
                                    </div>
                                    <div className="text-sm font-bold leading-snug">
                                        {kjent
                                            ? `${p.yrke}, ${navn[p.by]}`
                                            : BYER[p.by] && navn[p.by]
                                              ? `Bor i ${navn[p.by]}`
                                              : 'Bor i en by du ikke har funnet ennå'}
                                    </div>
                                    {kjent && <p className="text-sm leading-snug">{p.fakta}</p>}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}
