import { useEffect, useRef, useState } from 'react';
import { Anchor, BookOpen, Coins, MapPin, Route, X } from 'lucide-react';
import { Venneliste } from './Folk';
import { VENNER } from './folk';
import { FUNN, funnet } from './funn';
import { tegnFunn } from './funnTegn';
import { HOVED } from './klasser';
import { TALL, VARENAVN } from './sild';
import type { SildHud, SildScene } from './sildScene';
import { Vareikon } from './Vareikon';

// Det som hører til å se seg om: kortet for et sted på kartet, turen om bord i et skip, og reiseboka.

const FOKUS =
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
const LUKK = `rounded-full p-1.5 hover:bg-[#e6cf9f] ${FOKUS}`;

function Funnbilde({ id, str, kjent = true }: { id: string; str: number; kjent?: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        const s = (str * k) / 96;
        c.setTransform(s, 0, 0, s, (str * k) / 2, (str * k) / 2);
        tegnFunn(c, id, kjent, s);
    }, [id, str, kjent]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}

/** Kortet for stedet eleven trykket på. */
export function Funnkort({
    f,
    antall,
    alle,
    lukk,
    klasse,
    stil,
}: {
    f: NonNullable<SildHud['funn']>;
    antall: number;
    /** Så mange steder finnes på dette kartet. */
    alle: number;
    lukk: () => void;
    klasse: string;
    stil?: { left: number; top: number };
}) {
    const v = funnet(f.id);
    return (
        <div
            key={f.id}
            className={`nv-papir nv-brev rounded-2xl p-3.5 ${klasse}`}
            style={stil}
            role="dialog"
            aria-label={v.navn}
        >
            <button
                type="button"
                onClick={lukk}
                aria-label="Lukk"
                className={`absolute right-1.5 top-1.5 ${LUKK}`}
            >
                <X size={20} aria-hidden />
            </button>
            <div className="flex items-center gap-2 pr-7">
                <Funnbilde id={f.id} str={76} />
                <div>
                    <div className="nv-tittel text-2xl leading-none">{v.navn}</div>
                    <div className="mt-1 text-sm font-bold leading-tight">{v.sted}</div>
                </div>
            </div>
            <p className="mt-1.5 text-base font-semibold leading-snug">{v.tekst}</p>
            {f.ny && (
                <p className="mt-2 flex items-center justify-between gap-2 text-base font-extrabold text-[#17653a]">
                    <span className="flex items-center gap-1.5">
                        <Coins size={18} aria-hidden /> {TALL.funn} mark
                    </span>
                    <span className="text-sm">
                        Funn {antall} av {alle}
                    </span>
                </p>
            )}
        </div>
    );
}

/** Nederst på skjermen mens eleven er med et skip eller en vogn. */
export function Turkort({
    tur,
    scene,
}: {
    tur: NonNullable<SildHud['tur']>;
    scene: () => SildScene | null;
}) {
    const knapp = `flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-base font-extrabold leading-tight ${FOKUS}`;
    return (
        <div
            className="nv-papir nv-brev pointer-events-auto mx-auto flex w-fit max-w-full flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl py-2 pl-4 pr-2 max-sm:justify-between max-sm:pl-3"
            role="dialog"
            aria-label={`Om bord på ${tur.navn}`}
        >
            <div className="min-w-[150px]">
                <div className="nv-tittel text-2xl leading-tight">{tur.navn}</div>
                <div className="text-sm font-bold leading-tight">
                    {tur.frosset
                        ? tur.frosset === 'is'
                            ? `I havn i ${tur.fra} til isen går`
                            : `Havna er stengt. Skipet ligger i ${tur.fra}`
                        : tur.inne
                          ? `Laster i ${tur.fra}`
                          : `Fra ${tur.fra} til ${tur.til}`}
                </div>
            </div>
            <div className="flex min-w-[84px] items-center gap-2 text-base font-extrabold tabular-nums">
                {tur.last.length ? (
                    tur.last.slice(0, 4).map((x) => (
                        <span key={x.vare} className="flex items-center gap-0.5">
                            <Vareikon vare={x.vare} str={26} />
                            <span className="sr-only">{VARENAVN[x.vare]}</span>
                            {x.antall}
                        </span>
                    ))
                ) : (
                    <span className="text-sm font-bold">Ingen last</span>
                )}
            </div>
            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    aria-pressed={tur.iLand}
                    onClick={() => scene()?.iLand()}
                    className={`${knapp} ${tur.iLand ? 'nv-valgt' : 'bg-[#38220f] text-[#fffdf6] hover:bg-[#54361b]'}`}
                >
                    <Anchor size={18} aria-hidden />
                    {tur.iLand ? 'Går i land når vi er framme' : 'Gå i land'}
                </button>
                <button
                    type="button"
                    onClick={() => scene()?.turensVei()}
                    className={`${knapp} border-2 border-[#8a6535] bg-[#fffaf0] !py-1.5 hover:brightness-105`}
                >
                    <Route size={18} aria-hidden />
                    Veien
                </button>
                <button
                    type="button"
                    onClick={() => scene()?.gaaAv()}
                    aria-label="Slutt å følge"
                    title="Slutt å følge"
                    className={LUKK}
                >
                    <X size={20} aria-hidden />
                </button>
            </div>
        </div>
    );
}

export function Bokknapp({ hud, aapne }: { hud: SildHud; aapne: () => void }) {
    return (
        <button
            type="button"
            onClick={aapne}
            className={`nv-papir flex items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-bold hover:brightness-105 ${FOKUS}`}
        >
            <BookOpen size={18} className="text-[#b9770a]" aria-hidden />
            Reiseboka {hud.folk.venner.length + hud.funnet.length}/{VENNER.length + FUNN.length}
        </button>
    );
}

/** Alle eleven har møtt, og alt eleven har funnet. */
export function Reisebok({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const { venner } = hud.folk;
    const [side, setSide] = useState<'funn' | 'venner'>(
        hud.funnet.length || !venner.length ? 'funn' : 'venner'
    );
    const [her, alle] = hud.funnHer;
    // Det eleven har funnet, kommer først
    const liste = [...FUNN].sort((a, b) => +hud.funnet.includes(b.id) - +hud.funnet.includes(a.id));
    const faner = [
        ['funn', `Funn ${hud.funnet.length}/${FUNN.length}`],
        ['venner', `Venner ${venner.length}/${VENNER.length}`],
    ] as const;
    return (
        <div className="absolute inset-0 z-10 flex overflow-y-auto bg-[#2a2833]/45 p-4 max-sm:p-2">
            <div
                className="nv-papir m-auto w-full max-w-5xl rounded-3xl p-6 max-sm:p-4"
                role="dialog"
                aria-label="Reiseboka"
            >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <h2 className="nv-tittel text-4xl leading-none">Reiseboka</h2>
                    <div className="flex gap-1.5" role="tablist">
                        {faner.map(([id, navn]) => (
                            <button
                                key={id}
                                type="button"
                                role="tab"
                                aria-selected={side === id}
                                onClick={() => setSide(id)}
                                className={`rounded-full px-4 py-2 text-base font-extrabold tabular-nums ${FOKUS} ${side === id ? 'nv-valgt' : 'border-2 border-[#8a6535] bg-[#fffaf0] hover:brightness-105'}`}
                            >
                                {navn}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        autoFocus
                        onClick={() => scene()?.bok(false)}
                        className={HOVED}
                    >
                        Tilbake til spillet
                    </button>
                </div>
                {side === 'venner' ? (
                    <Venneliste venner={venner} navn={hud.bynavn} />
                ) : (
                    <>
                        <p className="mt-3 text-base font-bold leading-snug">
                            {her === alle
                                ? 'Du har funnet alt på dette kartet!'
                                : `Se etter tegninger i blyant på kartet, og trykk på dem. Her er det ${alle - her} igjen å finne.`}
                        </p>
                        <ul className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                            {liste.map((f) => {
                                const kjent = hud.funnet.includes(f.id);
                                const paaKart = kjent && scene()?.paaDetteKartet(f.id);
                                return (
                                    <li key={f.id} className="flex gap-2">
                                        <Funnbilde id={f.id} str={64} kjent={kjent} />
                                        <div className="min-w-0">
                                            <div className="text-lg font-extrabold leading-tight">
                                                {kjent ? f.navn : 'Ikke funnet ennå'}
                                            </div>
                                            {kjent && (
                                                <>
                                                    <div className="text-sm font-bold leading-snug">
                                                        {f.sted}
                                                    </div>
                                                    <p className="text-sm leading-snug">
                                                        {f.tekst}
                                                    </p>
                                                </>
                                            )}
                                            {paaKart && (
                                                <button
                                                    type="button"
                                                    onClick={() => scene()?.visFunn(f.id)}
                                                    className={`mt-0.5 flex items-center gap-1 rounded text-sm font-extrabold underline underline-offset-4 ${FOKUS}`}
                                                >
                                                    <MapPin size={15} aria-hidden />
                                                    Vis på kartet
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </div>
        </div>
    );
}
