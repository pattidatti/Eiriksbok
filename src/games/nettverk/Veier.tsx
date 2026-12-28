import { useState } from 'react';
import { ChevronDown, MapPin, Minus, Plus, Route, Shield, X } from 'lucide-react';
import { HOVED } from './klasser';
import { VARENAVN } from './sild';
import type { SildHud, SildScene, Veirad } from './sildScene';
import { Vareikon } from './Vareikon';

// Tabellen over alle veiene: hvor fulle de er, og knapper for å kjøpe skip, sende vakt og velge varer.

const FOKUS =
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
const KNAPP = `flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#8a6535] bg-[#fffaf0] hover:brightness-105 disabled:opacity-40 ${FOKUS}`;

export function Veiknapp({ hud, aapne }: { hud: SildHud; aapne: () => void }) {
    return (
        <button
            type="button"
            onClick={aapne}
            className={`nv-papir flex items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-bold hover:brightness-105 ${FOKUS}`}
        >
            <Route size={18} className="text-[#b9770a]" aria-hidden />
            Alle veier {hud.antallVeier}
        </button>
    );
}

const SORTER = [
    ['fylt', 'Fulleste først'],
    ['navn', 'Etter by'],
] as const;

/** Rekkefølgen bestemmes når tabellen åpnes eller sorteres, så radene ikke hopper mens eleven trykker. */
const rekke = (rader: Veirad[], etter: (typeof SORTER)[number][0]) =>
    [...rader]
        .sort((a, b) =>
            etter === 'fylt'
                ? (b.fylt ?? 0) - (a.fylt ?? 0)
                : a.navn.join().localeCompare(b.navn.join(), 'nb')
        )
        .map((r) => r.id);

function Fylt({ r }: { r: Veirad }) {
    if (r.frosset) return <span className="text-sm font-bold">Ligger i isen</span>;
    if (r.fylt === null) return <span className="text-sm font-bold">Ny vei</span>;
    const farge = r.fylt > 85 ? '#b3301e' : r.fylt < 35 ? '#8a7a5a' : '#1d7a45';
    return (
        <span className="block">
            <span className="block text-sm font-bold leading-tight">
                {r.fylt > 85 ? 'Går fulle' : r.fylt < 35 ? 'Nesten tomme' : `${r.fylt} % fulle`}
            </span>
            <span className="mt-1 block h-2 overflow-hidden rounded-full bg-[#e0cb9c]">
                <span
                    className="block h-full"
                    style={{ width: `${Math.max(4, r.fylt)}%`, background: farge }}
                />
            </span>
        </span>
    );
}

function Rad({ r, hud, scene }: { r: Veirad; hud: SildHud; scene: () => SildScene | null }) {
    const navn = r.navn.join(' - ');
    const slag = r.slag === 'land' ? (r.antall === 1 ? 'vogn' : 'vogner') : 'skip';
    const vaktpris = hud.rovere?.vaktpris ?? 0;
    const [aapen, setAapen] = useState(false);
    const av = r.varer.filter((x) => x.av).length;
    return (
        <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-t-2 border-[#d9bd84] py-1.5 md:grid-cols-[minmax(0,1fr)_172px_100px_190px_134px] lg:grid-cols-[230px_180px_130px_1fr_auto]">
            <div className="min-w-0">
                <div className="text-base font-extrabold leading-tight">{navn}</div>
                <div className="text-sm font-bold leading-tight">{r.tid} s mellom byene</div>
            </div>
            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    className={KNAPP}
                    disabled={r.antall < 2}
                    onClick={() => scene()?.farkost(-1, r.id)}
                    aria-label={`Selg én på veien ${navn}`}
                >
                    <Minus size={18} aria-hidden />
                </button>
                <span className="w-[84px] text-center text-base font-extrabold leading-tight tabular-nums">
                    {r.antall} {slag}
                    <span className="block text-xs font-bold">
                        {r.antall < 6 ? `Én til: ${r.pris}` : 'Fullt'}
                    </span>
                </span>
                <button
                    type="button"
                    className={KNAPP}
                    disabled={hud.mark < r.pris || r.antall >= 6}
                    onClick={() => scene()?.farkost(1, r.id)}
                    aria-label={`Kjøp én til på veien ${navn}`}
                >
                    <Plus size={18} aria-hidden />
                </button>
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 md:contents">
                <div className="w-[92px] md:w-auto">
                    <Fylt r={r} />
                </div>
                <button
                    type="button"
                    aria-expanded={aapen}
                    aria-label={`Velg varer på veien ${navn}`}
                    onClick={() => setAapen(!aapen)}
                    className={`flex min-h-9 w-fit max-w-full items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-sm font-extrabold whitespace-nowrap ${FOKUS} ${aapen ? 'nv-valgt' : 'border-[#c9a870] bg-[#fffaf0] hover:brightness-105'}`}
                >
                    {r.last.slice(0, 5).map((x, i) => (
                        <span
                            key={x.vare}
                            className={i > 2 ? 'max-sm:hidden' : ''}
                            title={`${VARENAVN[x.vare]}: ${x.antall}`}
                        >
                            <Vareikon vare={x.vare} str={22} />
                            <span className="sr-only">{VARENAVN[x.vare]} </span>
                        </span>
                    ))}
                    {!r.last.length && 'Tomt nå'}
                    {av > 0 && (
                        <span
                            className="flex items-center text-[#a01414]"
                            title={`${av} får ikke være med`}
                        >
                            <X size={16} strokeWidth={3.5} aria-hidden />
                            {av}
                            <span className="sr-only"> får ikke være med</span>
                        </span>
                    )}
                    <ChevronDown size={16} className={aapen ? 'rotate-180' : ''} aria-hidden />
                </button>
            </div>
            <div className="flex items-center justify-end gap-1.5">
                {r.vakt && (
                    <span className="flex items-center gap-1 text-sm font-extrabold text-[#17653a]">
                        <Shield size={18} strokeWidth={2.5} aria-hidden />
                        Vakt
                    </span>
                )}
                {!r.vakt && r.farlig.length > 0 && (
                    <button
                        type="button"
                        disabled={hud.mark < vaktpris}
                        onClick={() => scene()?.vakt(r.id)}
                        title={`Sjørøvere ved ${r.farlig.join(' og ')}`}
                        className={`flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-[#8a6535] bg-[#fffaf0] px-2.5 py-1 text-sm font-extrabold hover:brightness-105 disabled:opacity-40 ${FOKUS}`}
                    >
                        <Shield size={16} strokeWidth={2.5} aria-hidden />
                        {vaktpris ? `Vakt ${vaktpris}` : 'Gratis vakt'}
                    </button>
                )}
                <button
                    type="button"
                    className={KNAPP}
                    onClick={() => scene()?.visVei(r.id)}
                    aria-label={`Vis veien ${navn} på kartet`}
                    title="Vis på kartet"
                >
                    <MapPin size={18} aria-hidden />
                </button>
            </div>
            {aapen && (
                <div className="order-last col-span-full pb-1">
                    <p className="text-sm font-bold">Trykk på varene som ikke skal være med</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                        {r.varer.map((x) => (
                            <button
                                key={x.vare}
                                type="button"
                                aria-pressed={!x.av}
                                aria-label={VARENAVN[x.vare]}
                                title={VARENAVN[x.vare]}
                                onClick={() => scene()?.veksle(x.vare, r.id)}
                                className={`relative rounded-lg border-2 p-1 ${FOKUS} ${x.av ? 'border-[#b89a66] bg-[#dcc696]' : 'border-[#8a6535] bg-[#fffaf0]'}`}
                            >
                                <span className={x.av ? 'block opacity-40' : 'block'}>
                                    <Vareikon vare={x.vare} str={26} />
                                </span>
                                {x.av && (
                                    <X
                                        size={26}
                                        strokeWidth={3}
                                        className="absolute inset-1 text-[#a01414]"
                                        aria-hidden
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </li>
    );
}

export function Veiliste({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const rader = hud.veier!;
    const [etter, setEtter] = useState<(typeof SORTER)[number][0]>('fylt');
    const [orden, setOrden] = useState(() => rekke(rader, 'fylt'));
    return (
        <div className="absolute inset-0 z-10 flex overflow-y-auto bg-[#2a2833]/45 p-3 max-sm:p-2">
            <div
                className="nv-papir m-auto flex max-h-full w-full max-w-[1080px] flex-col rounded-3xl p-5 max-sm:p-3"
                role="dialog"
                aria-label="Alle veiene"
            >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <h2 className="nv-tittel text-4xl leading-none max-sm:text-3xl">Alle veier</h2>
                    <span className="text-lg font-extrabold tabular-nums max-md:order-3">
                        {hud.mark} mark
                    </span>
                    <div className="flex gap-1.5 max-md:order-4">
                        {SORTER.map(([id, navn]) => (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={etter === id}
                                onClick={() => {
                                    setEtter(id);
                                    setOrden(rekke(rader, id));
                                }}
                                className={`rounded-full px-3 py-1.5 text-sm font-extrabold ${FOKUS} ${etter === id ? 'nv-valgt' : 'border-2 border-[#8a6535] bg-[#fffaf0] hover:brightness-105'}`}
                            >
                                {navn}
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        autoFocus
                        onClick={() => scene()?.veiliste(false)}
                        className={`${HOVED} max-md:px-4 max-md:py-2 max-md:text-base`}
                    >
                        Tilbake til spillet
                    </button>
                </div>
                <div className="mt-2 hidden md:grid-cols-[minmax(0,1fr)_172px_100px_190px_134px] lg:grid-cols-[230px_180px_130px_1fr_auto] gap-x-3 pr-1 text-sm font-bold text-[#6b431c] md:grid">
                    <span>Vei</span>
                    <span className="text-center">Kjøp og selg</span>
                    <span>Hvor fulle</span>
                    <span>Varer om bord</span>
                    <span className="text-right">Spillet venter</span>
                </div>
                <ul className="mt-1 min-h-0 flex-1 overflow-y-auto pr-1">
                    {orden.map((id) => {
                        const r = rader.find((x) => x.id === id);
                        return r && <Rad key={id} r={r} hud={hud} scene={scene} />;
                    })}
                </ul>
            </div>
        </div>
    );
}
