import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Coins, Minus, Music, Plus, Star, X } from 'lucide-react';
import { Knapper, Kort } from './Deler';
import { BI, HOVED, RUND } from './klasser';
import { BYGG, type Byggslag, type SildVare, TALL, type Tilstand, VARENAVN } from './sild';
import { type DelId, DELER } from './sildDeler';
import { KARTSKRIFT } from './hansaKart';
import { SildScene, type SildHud } from './sildScene';
import { lagreSild, lagreStjerner, lesSild, slettSild } from './sildLagring';
import { tegnBygg, tegnSildvare } from './sildTegn';

// Knappene og kortene i den rolige utgaven av Hansaen. Reglene står i sild.ts, tegningen i sildScene.ts.

/** En vare eller et bygg, tegnet med de samme strekene som på kartet. */
function Ikon({ vare, bygg, str }: { vare?: SildVare; bygg?: Byggslag; str: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        c.setTransform(k, 0, 0, k, (str * k) / 2, (str * k) / 2);
        if (vare) tegnSildvare(c, vare, str * 0.4);
        if (bygg) {
            const s = str / 76;
            c.scale(s, s);
            c.translate(0, 4);
            tegnBygg(c, bygg, k * s, 1);
        }
    }, [vare, bygg, str]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}

/** Hva som går inn og hva som kommer ut. */
function Oppskrift({ slag }: { slag: Byggslag }) {
    const b = BYGG[slag];
    if (!b.ut) return null;
    return (
        <span className="flex items-center gap-1 text-sm font-bold">
            {b.inn.map((v) => (
                <span key={v} className="flex items-center">
                    <Ikon vare={v} str={24} />
                    <span className="sr-only">{VARENAVN[v]}</span>
                </span>
            ))}
            {b.inn.length > 0 && <span aria-label="blir til">→</span>}
            <Ikon vare={b.ut} str={24} />
            {VARENAVN[b.ut]}
        </span>
    );
}

const AARSTIDER = ['Vinter', 'Vår', 'Sommer', 'Høst'];

function Topp({ hud, startaar }: { hud: SildHud; startaar: number }) {
    const d = hud.dag;
    const tid = d < 0.2 || d > 0.92 ? 0 : d < 0.42 ? 1 : d < 0.58 ? 2 : 3;
    return (
        <div className="nv-papir pointer-events-none absolute left-3 top-3 flex items-center gap-4 rounded-2xl px-4 py-2">
            <div className="w-40">
                <div className="flex justify-between text-lg font-extrabold leading-tight tabular-nums">
                    <span>{startaar + hud.aar}</span>
                    <span>{AARSTIDER[tid]}</span>
                </div>
                <div className="relative mt-1 h-2.5 overflow-hidden rounded-full bg-[#e0cb9c]">
                    {hud.soner.map((z) => (
                        <div
                            key={z.fra}
                            className="absolute inset-y-0"
                            style={{
                                left: `${z.fra * 100}%`,
                                width: `${(z.til - z.fra) * 100}%`,
                                background: z.farge,
                            }}
                        />
                    ))}
                    <div
                        className="absolute inset-y-0 w-1.5 bg-[#38220f]"
                        style={{ left: `${hud.dag * 97}%` }}
                    />
                </div>
                <div className="mt-0.5 whitespace-nowrap text-sm font-bold tabular-nums">
                    {hud.neste.tekst} {hud.neste.sek} s
                </div>
            </div>
            <div className="flex items-center gap-1.5 text-2xl font-extrabold tabular-nums">
                <Coins key={hud.mark} size={24} className="nv-penger text-[#b9770a]" aria-hidden />
                {hud.mark} mark
            </div>
        </div>
    );
}

function Oppdrag({ o }: { o: NonNullable<SildHud['oppdrag']> }) {
    return (
        <div
            key={o.nr}
            className="nv-papir nv-aar pointer-events-none w-[236px] rounded-2xl px-4 py-3"
        >
            <div className="text-sm font-bold">Oppdrag {o.nr} av 5</div>
            <div className="nv-tittel text-2xl leading-tight">{o.tittel}</div>
            <div className="text-base font-bold leading-snug">{o.tekst}</div>
            <div className="mt-2 flex items-center gap-2">
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                    <div
                        className="h-full bg-[#1d7a45] transition-[width] duration-300"
                        style={{ width: `${(o.naa / o.maal) * 100}%` }}
                    />
                </div>
                <span className="text-base font-extrabold tabular-nums">
                    {o.naa}/{o.maal}
                </span>
            </div>
        </div>
    );
}

/** Kampen mellom byene og kongen, med det flåten trenger for å holde ut. */
function Kongen({ k }: { k: NonNullable<SildHud['kongen']> }) {
    if (k.fred) return null;
    const pil = k.retning < 0 ? 'minker' : k.retning > 0 ? 'vokser' : 'er på topp';
    return (
        <div className="nv-papir pointer-events-none w-[236px] rounded-2xl px-4 py-3">
            <div className="flex items-baseline justify-between">
                <span className="nv-tittel text-2xl leading-tight">Kongens makt</span>
                <span className="text-lg font-extrabold tabular-nums">{k.makt}</span>
            </div>
            <div className="relative mt-1 h-4 overflow-hidden rounded-full bg-[#e0cb9c]">
                <div
                    className="h-full bg-[#b3301e] transition-[width] duration-500"
                    style={{ width: `${k.makt}%` }}
                />
                <div
                    className="absolute inset-y-0 w-0.5 bg-[#38220f]"
                    style={{ left: `${k.grense}%` }}
                />
            </div>
            <div className="mt-1 text-sm font-bold">
                {k.kogger === 0
                    ? 'Skipene hans tar varer i Øresund'
                    : k.sulten
                      ? 'Vokser: flåten har ikke korn'
                      : `Makta ${pil}`}
            </div>
            {k.kogger > 0 && (
                <div className="mt-1 flex justify-between text-base font-bold tabular-nums">
                    <span>
                        Flåte {k.kogger}/{k.maks}
                    </span>
                    <span className={k.korn < 3 ? 'text-[#a01414]' : ''}>Korn {k.korn}</span>
                </div>
            )}
        </div>
    );
}

/** Ekstramålene. De ligger bak en knapp til oppdragene er løst. */
function Bragder({ hud }: { hud: SildHud }) {
    const [aapen, setAapen] = useState(false);
    const vis = aapen || !hud.oppdrag;
    const klare = hud.bragder.filter((b) => b.klar).length;
    return (
        <div className="flex flex-col items-end gap-2">
            {hud.oppdrag && (
                <button
                    type="button"
                    aria-expanded={vis}
                    onClick={() => setAapen(!aapen)}
                    className="nv-papir flex items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-bold hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
                >
                    <Star size={18} className="text-[#b9770a]" aria-hidden />
                    Ekstramål {klare}/{hud.bragder.length}
                </button>
            )}
            {vis && (
                <div className="nv-papir w-[236px] rounded-2xl px-4 py-3">
                    {!hud.oppdrag && <div className="nv-tittel text-2xl">Ekstramål</div>}
                    <ul className="flex flex-col gap-2">
                        {hud.bragder.map((b) => (
                            <li key={b.tittel} className="flex gap-2 leading-snug">
                                <span
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#6b431c] ${b.klar ? 'bg-[#1d7a45] text-white' : 'bg-[#fffaf0]'}`}
                                >
                                    {b.klar && (
                                        <Check size={14} strokeWidth={4} aria-label="Nådd" />
                                    )}
                                </span>
                                <span>
                                    <span className="block text-base font-extrabold">
                                        {b.tittel}
                                    </span>
                                    <span className="block text-sm font-bold">{b.tekst}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

const MATNAVN: Partial<Record<SildVare, string>> = { saltsild: 'tønner saltsild' };

function Lager(p: { by: NonNullable<SildHud['by']>; ut: () => void; spar: () => void }) {
    const { by, ut } = p;
    return (
        <div className="absolute left-3 top-[104px] flex w-[236px] flex-col gap-2">
            <button
                type="button"
                onClick={ut}
                className="nv-papir flex items-center gap-2 rounded-full px-4 py-2 text-lg font-bold hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
            >
                <ArrowLeft size={20} aria-hidden /> Til kartet
            </button>
            <div className="nv-papir rounded-2xl px-4 py-3">
                <div>
                    <div className="nv-tittel text-3xl leading-tight">{by.navn}</div>
                    <div className="text-sm font-bold">Plass til {by.plass} av hver vare</div>
                    {by.toll > 0 && (
                        <div className="text-sm font-bold text-[#a01414]">
                            Byen tar {by.toll} % av salget i toll
                        </div>
                    )}
                </div>
                {by.lager.length === 0 && (
                    <p className="text-base leading-snug">Tomt. Bygg noe på en ledig tomt.</p>
                )}
                {by.lager.map((x) => (
                    <div key={x.vare} className="mt-1.5 flex items-center gap-2">
                        <Ikon vare={x.vare} str={28} />
                        <div className="flex-1">
                            <div className="flex justify-between text-base font-bold leading-tight">
                                <span>{VARENAVN[x.vare]}</span>
                                <span className="tabular-nums">{x.antall}</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-[#e0cb9c]">
                                <div
                                    className="h-full bg-[#38220f]"
                                    style={{ width: `${(x.antall / by.plass) * 100}%` }}
                                />
                            </div>
                            {x.kjoper !== null && (
                                <div className="text-sm font-bold text-[#17653a]">
                                    {by.toll > 0 ? 'Du får' : 'Folk betaler'} {x.kjoper} mark
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            {by.spar !== null && (
                <button
                    type="button"
                    aria-pressed={by.spar}
                    onClick={p.spar}
                    className={`rounded-2xl border-2 px-4 py-2 text-left text-base font-bold leading-snug focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833] ${by.spar ? 'border-[#38220f] bg-[#38220f] text-[#fffdf6]' : 'border-[#8a6535] bg-[#fffaf0] hover:brightness-105'}`}
                >
                    {by.spar ? 'Sparer korn til vinteren' : 'Spar til vinteren'}
                    <span className="block text-sm">
                        {by.spar ? 'Trykk for å slutte' : 'Lageret fylles før noen får kjøpe'}
                    </span>
                </button>
            )}
            {by.vokser !== null && (
                <div className="nv-papir rounded-2xl px-4 py-2 text-base font-bold leading-snug">
                    Byen vokser når folk har spist {by.vokser} {MATNAVN[by.mat] ?? VARENAVN[by.mat]}
                    . Nå: {by.spist}
                </div>
            )}
        </div>
    );
}

function Tomt(p: {
    tomt: NonNullable<SildHud['tomt']>;
    mark: number;
    tilKontor: number | null;
    scene: () => SildScene | null;
}) {
    const { bygg, valg, x, y } = p.tomt;
    const bredde = 340;
    const hoyde = bygg ? 260 : 58 + (valg.length + (p.tilKontor === null ? 0 : 1)) * 68;
    // Kortet legger seg ved siden av tomta, på den siden det er plass
    const hoyre = x + 120 + bredde < window.innerWidth - 12;
    const left = hoyre ? x + 100 : Math.max(12, x - 100 - bredde);
    const top = Math.max(76, Math.min(window.innerHeight - hoyde - 16, y - hoyde / 2));
    return (
        <div
            className="nv-papir absolute rounded-2xl p-3"
            style={{ left, top, width: bredde }}
            role="dialog"
            aria-label={bygg ? BYGG[bygg.slag].navn : 'Hva vil du bygge?'}
        >
            {bygg ? (
                <>
                    <div className="nv-tittel text-2xl">{BYGG[bygg.slag].navn}</div>
                    <Oppskrift slag={bygg.slag} />
                    <p className="mt-1 text-base leading-snug">{BYGG[bygg.slag].tekst}</p>
                    <p className="mt-1 text-base font-bold leading-snug">{bygg.status}</p>
                    {bygg.flid !== null && (
                        <div className="mt-1.5 flex items-center gap-2 text-sm font-bold">
                            <span>I arbeid {bygg.flid} % av tida</span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                                <span
                                    className={`block h-full ${bygg.flid < 40 ? 'bg-[#a8412a]' : 'bg-[#1d7a45]'}`}
                                    style={{ width: `${bygg.flid}%` }}
                                />
                            </span>
                        </div>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                        {bygg.utvid !== null && (
                            <button
                                type="button"
                                disabled={p.mark < bygg.utvid}
                                onClick={() => p.scene()?.utvid()}
                                className={`rounded-full px-4 py-1.5 text-base font-bold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833] ${p.mark < bygg.utvid ? 'bg-[#dcc696]' : 'bg-[#38220f] text-[#fffdf6] hover:bg-[#54361b]'}`}
                            >
                                {bygg.slag === 'katedral' ? 'Bygg videre' : 'Utvid'} for{' '}
                                {bygg.utvid} mark
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => p.scene()?.riv()}
                            className="rounded-full border-2 border-[#8a6535] px-3 py-1 text-base font-bold hover:bg-[#e6cf9f] focus-visible:outline-4 focus-visible:outline-[#2a2833]"
                        >
                            Riv og få {bygg.riv}
                        </button>
                    </div>
                    {bygg.utvid !== null && (
                        <p className="mt-1 text-sm font-bold">
                            {bygg.slag === 'lager'
                                ? `Utvidelsen gir plass til ${TALL.lagerhus} mer.`
                                : bygg.slag === 'katedral'
                                  ? 'Hvert trinn gjør kirken større.'
                                  : 'Et større bygg arbeider nesten dobbelt så fort.'}
                        </p>
                    )}
                </>
            ) : (
                <>
                    <div className="nv-tittel mb-1 text-2xl">Hva vil du bygge?</div>
                    <div className="flex flex-col gap-1.5">
                        {valg.map((slag) => {
                            const b = BYGG[slag];
                            const rad = p.mark >= b.pris;
                            return (
                                <button
                                    key={slag}
                                    type="button"
                                    disabled={!rad}
                                    title={b.tekst}
                                    onClick={() => p.scene()?.bygg(slag)}
                                    className={`flex h-[62px] items-center gap-2 rounded-xl border-2 border-[#8a6535] px-2 text-left focus-visible:outline-4 focus-visible:outline-[#2a2833] ${rad ? 'bg-[#fffaf0] transition-transform hover:translate-x-1' : 'bg-[#dcc696]'}`}
                                >
                                    <Ikon bygg={slag} str={54} />
                                    <span className="flex-1">
                                        <span className="block text-lg font-extrabold leading-tight">
                                            {b.navn}
                                        </span>
                                        {b.ut ? (
                                            <Oppskrift slag={slag} />
                                        ) : (
                                            <span className="text-sm font-bold">
                                                {slag === 'lager'
                                                    ? `Plass til ${TALL.lagerhus} mer`
                                                    : slag === 'kontor'
                                                      ? 'Du slipper tollen her'
                                                      : slag === 'verft'
                                                        ? 'Av 3 ved og 3 klede'
                                                        : slag === 'katedral'
                                                          ? 'Bygges i tre trinn'
                                                          : 'Folk betaler mer'}
                                            </span>
                                        )}
                                    </span>
                                    <span className="text-lg font-extrabold tabular-nums">
                                        {b.pris}
                                    </span>
                                </button>
                            );
                        })}
                        {p.tilKontor !== null && (
                            <div className="flex h-[62px] items-center gap-2 rounded-xl border-2 border-dashed border-[#8a6535] px-2">
                                <span className="opacity-60">
                                    <Ikon bygg="kontor" str={54} />
                                </span>
                                <span className="flex-1">
                                    <span className="block text-lg font-extrabold leading-tight">
                                        Kontor
                                    </span>
                                    <span className="text-sm font-bold">
                                        Selg {p.tilKontor} varer til i byen først
                                    </span>
                                </span>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

function Vei({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const v = hud.vei!;
    return (
        <div className="absolute bottom-[88px] right-3">
            <div className="nv-papir w-[270px] rounded-2xl p-4" role="dialog" aria-label="Velg vei">
                <div className="nv-tittel text-center text-2xl">
                    {v.navn[0]} - {v.navn[1]}
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {v.valg.map((x) => {
                        const rad = hud.mark >= x.pris;
                        const t = TALL[x.slag === 'land' ? 'vogn' : 'skip'];
                        return (
                            <button
                                key={x.slag}
                                type="button"
                                disabled={!rad}
                                onClick={() => scene()?.koble(x.slag)}
                                className={`w-full rounded-xl border-2 border-[#8a6535] px-4 py-2 text-left focus-visible:outline-4 focus-visible:outline-[#2a2833] ${rad ? 'bg-[#fffaf0] hover:brightness-105' : 'bg-[#dcc696]'}`}
                            >
                                <span className="flex justify-between text-lg font-extrabold">
                                    {x.slag === 'land' ? 'Landevei' : 'Sjøvei'}
                                    <span className="tabular-nums">{x.pris} mark</span>
                                </span>
                                <span className="block text-base leading-snug">
                                    {x.slag === 'land' ? 'Vogn' : 'Skip'} med plass til {t.last}{' '}
                                    varer. Turen tar {Math.round(x.lengde / t.fart)} sekunder.
                                </span>
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => scene()?.avbryt()}
                        className="rounded-full px-4 py-2 text-base font-bold underline underline-offset-4"
                    >
                        Avbryt
                    </button>
                </div>
            </div>
        </div>
    );
}

function Ruta({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const r = hud.rute!;
    const navn = r.slag === 'land' ? (r.antall === 1 ? 'vogn' : 'vogner') : 'skip';
    return (
        <div
            className="nv-papir absolute w-[270px] rounded-2xl p-3"
            style={{
                left: Math.max(12, Math.min(window.innerWidth - 282, r.x - 135)),
                // Under veien, eller over den når det er lite plass ned til beskjeden
                top: r.y + 350 < window.innerHeight ? r.y + 22 : Math.max(76, r.y - 270),
            }}
            role="dialog"
            aria-label={`Veien ${r.navn.join(' - ')}`}
        >
            <div className="nv-tittel text-xl">{r.navn.join(' - ')}</div>
            <div className="mt-1 flex items-center gap-2">
                <button
                    type="button"
                    className={`${RUND} disabled:opacity-50`}
                    disabled={r.antall < 2}
                    onClick={() => scene()?.farkost(-1)}
                    aria-label="Selg én"
                >
                    <Minus size={20} />
                </button>
                <span className="flex-1 text-center text-lg font-extrabold tabular-nums">
                    {r.antall} {navn}
                </span>
                <button
                    type="button"
                    className={`${RUND} disabled:opacity-50`}
                    disabled={hud.mark < r.pris || r.antall >= 6}
                    onClick={() => scene()?.farkost(1)}
                    aria-label="Kjøp én til"
                >
                    <Plus size={20} />
                </button>
            </div>
            <p className="mt-1 text-center text-base font-bold">En til koster {r.pris} mark</p>
            {r.fylt !== null && (
                <p className="text-center text-sm font-bold">
                    {r.fylt > 85
                        ? 'De går fulle. Her trengs det flere.'
                        : r.fylt < 35
                          ? 'De går nesten tomme.'
                          : `De er ${r.fylt} % fulle i snitt.`}
                </p>
            )}
            {r.varer.length > 0 && (
                <>
                    <p className="mt-2 text-sm font-bold">Trykk på varene som ikke skal være med</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                        {r.varer.map((x) => (
                            <button
                                key={x.vare}
                                type="button"
                                aria-pressed={!x.av}
                                aria-label={VARENAVN[x.vare]}
                                title={VARENAVN[x.vare]}
                                onClick={() => scene()?.veksle(x.vare)}
                                className={`relative rounded-lg border-2 p-1 focus-visible:outline-4 focus-visible:outline-[#2a2833] ${x.av ? 'border-[#b89a66] bg-[#dcc696]' : 'border-[#8a6535] bg-[#fffaf0]'}`}
                            >
                                <span className={x.av ? 'block opacity-40' : 'block'}>
                                    <Ikon vare={x.vare} str={26} />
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
                </>
            )}
        </div>
    );
}

function Musikknapp({ scene }: { scene: () => SildScene | null }) {
    const [paa, setPaa] = useState(() => scene()?.musikk.paa ?? true);
    return (
        <button
            type="button"
            className={`${RUND} relative`}
            aria-label={paa ? 'Slå av musikken' : 'Slå på musikken'}
            title="Musikk"
            onClick={() => {
                const m = scene()?.musikk;
                m?.bytt();
                setPaa(m?.paa ?? true);
            }}
        >
            <Music size={20} className={paa ? '' : 'opacity-40'} />
            {!paa && <span className="absolute h-0.5 w-6 rotate-45 bg-current" aria-hidden />}
        </button>
    );
}

function Rapport({ tekst, lukk }: { tekst: string; lukk: () => void }) {
    return (
        <div className="nv-papir nv-aar absolute bottom-20 right-3 w-[300px] rounded-2xl px-4 py-3">
            <div className="nv-tittel text-2xl leading-tight">Slik gikk det</div>
            <p className="mt-1 text-base font-bold leading-snug">{tekst}</p>
            <button
                type="button"
                onClick={lukk}
                className="mt-2 rounded-full bg-[#38220f] px-4 py-1.5 text-base font-bold text-[#fffdf6] hover:bg-[#54361b] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
            >
                Greit
            </button>
        </div>
    );
}

export function SildKapittel({
    del,
    onIgjen,
    onNeste,
    onMeny,
}: {
    del: DelId;
    onIgjen: () => void;
    /** Går til neste del, når den finnes. */
    onNeste?: () => void;
    onMeny: () => void;
}) {
    const d = DELER[del];
    const lerret = useRef<HTMLCanvasElement>(null);
    const scene = useRef<SildScene | null>(null);
    const [hud, setHud] = useState<SildHud | null>(null);
    const [hent] = useState(() => () => scene.current);

    useEffect(() => {
        const l = lerret.current;
        if (!l) return;
        let av = false;
        let rydd = () => {};
        const begynn = () => {
            if (av) return;
            const s = new SildScene(l, del, lesSild(del), setHud, (t: Tilstand) => {
                if (!av) lagreSild(del, t);
            });
            scene.current = s;
            if (import.meta.env.DEV)
                (window as unknown as { __nettverk?: SildScene }).__nettverk = s;
            s.start();
            const tast = (e: KeyboardEvent) => {
                if (e.ctrlKey || e.metaKey) return;
                if (e.code === 'Escape') s.avbryt();
                else if (e.key === '+') s.zoomMed(1.4);
                else if (e.key === '-') s.zoomMed(1 / 1.4);
                else if (e.key === '0') s.visAlt();
            };
            window.addEventListener('keydown', tast);
            rydd = () => {
                window.removeEventListener('keydown', tast);
                s.dispose();
            };
        };
        // Kartet males i ett strekk. Vent på skrifta, og la ventebeskjeden vises først.
        const skrift = document.fonts?.load(`30px ${KARTSKRIFT}`) ?? Promise.resolve();
        const frist = new Promise((r) => setTimeout(r, 1500));
        void Promise.race([skrift, frist])
            .catch(() => {})
            .then(() => requestAnimationFrame(() => setTimeout(begynn)));
        return () => {
            rydd();
            av = true;
        };
    }, [del]);

    const stjerner = hud?.ferdig?.stjerner;
    useEffect(() => {
        if (stjerner) lagreStjerner(del, stjerner);
    }, [del, stjerner]);

    return (
        <div className="nv-hansa absolute inset-0">
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label={`Kart over ${d.kart.kart.byer.map((b) => b.navn).join(', ')}. Trykk på en by for å bygge der. Dra mellom byer for å lage en vei.`}
            />
            {!hud && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#d9bd84]">
                    <p className="nv-papir nv-tittel rounded-2xl px-8 py-4 text-3xl" role="status">
                        Tegner kartet ...
                    </p>
                </div>
            )}
            {hud && (
                <>
                    <Topp hud={hud} startaar={d.startaar} />
                    <Knapper scene={hent} onMeny={onMeny}>
                        <Musikknapp scene={hent} />
                    </Knapper>
                    <div className="absolute right-3 top-[68px] flex flex-col items-end gap-2">
                        {hud.oppdrag && <Oppdrag o={hud.oppdrag} />}
                        {hud.kongen && !hud.ferdig && !hud.vei && <Kongen k={hud.kongen} />}
                        {!hud.ferdig && !hud.vei && <Bragder hud={hud} />}
                    </div>
                    {hud.by && (
                        <Lager
                            by={hud.by}
                            ut={() => scene.current?.gaaUt()}
                            spar={() => scene.current?.spar()}
                        />
                    )}
                    {hud.rapport && !hud.by && !hud.vei && !hud.ferdig && (
                        <Rapport tekst={hud.rapport} lukk={() => scene.current?.lukkRapport()} />
                    )}
                    {hud.tomt && (
                        <Tomt
                            tomt={hud.tomt}
                            mark={hud.mark}
                            tilKontor={hud.by?.tilKontor ?? null}
                            scene={hent}
                        />
                    )}
                    {hud.vei && <Vei hud={hud} scene={hent} />}
                    {hud.rute && !hud.by && <Ruta hud={hud} scene={hent} />}
                    {hud.melding && !hud.ferdig && (
                        <div
                            className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4"
                            aria-live="polite"
                        >
                            <p className="nv-beskjed max-w-2xl rounded-2xl px-5 py-2.5 text-center text-lg font-bold text-[#fffdf6]">
                                {hud.melding}
                            </p>
                        </div>
                    )}
                    {hud.ferdig && (
                        <Kort>
                            <h2 className="nv-tittel text-4xl">{d.slutt.tittel}</h2>
                            <p
                                className="mt-1 text-5xl text-[#d18a0e]"
                                aria-label={`${hud.ferdig.stjerner} av 3 stjerner`}
                            >
                                {'★'.repeat(hud.ferdig.stjerner)}
                                <span className="text-[#d8c79c]">
                                    {'★'.repeat(3 - hud.ferdig.stjerner)}
                                </span>
                            </p>
                            <p className="text-lg font-bold">
                                Det tok {hud.ferdig.aar} år. Du solgte {hud.ferdig.solgt}{' '}
                                {d.hovedby
                                    ? 'varer'
                                    : (MATNAVN[d.hovedvare] ?? VARENAVN[d.hovedvare])}
                                . Ekstramål: {hud.bragder.filter((b) => b.klar).length} av{' '}
                                {hud.bragder.length}.
                            </p>
                            <p className="mt-3 rounded-2xl bg-[#e6dfcc] p-4 text-left text-base leading-relaxed">
                                {d.slutt.fakta}
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-3">
                                {onNeste && (
                                    <button type="button" className={HOVED} onClick={onNeste}>
                                        Neste del
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className={onNeste ? BI : HOVED}
                                    onClick={() => scene.current?.spillVidere()}
                                >
                                    Bygg videre
                                </button>
                                <button
                                    type="button"
                                    className={BI}
                                    onClick={() => {
                                        slettSild(del);
                                        onIgjen();
                                    }}
                                >
                                    Begynn på nytt
                                </button>
                                <button type="button" className={BI} onClick={onMeny}>
                                    Til startsiden
                                </button>
                            </div>
                        </Kort>
                    )}
                </>
            )}
        </div>
    );
}
