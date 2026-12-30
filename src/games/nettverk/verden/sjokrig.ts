// Kampskip, flåter og krigen om Øresund. Eleven drar en flåte dit den skal være, og stedet er ordren: på havet vokter
// den, ved en fiendtlig havn stenger den, og ved sjørøvere eller en annen flåte blir det slag (sjoslag.ts).
// Kongen av Danmark vil ha toll av alle som seiler gjennom Øresund. Taper eleven krigen, går spillet videre på nye vilkår.
// Alle sjøslag her er diktet. Det som står i `fakta` på kortene (regi.ts), er sant.
import { type ByggSt, type SildVare, TALL } from '../sild';
import type { Farvann } from '../oppstart';
import { VEST_FOR_SUNDET, VERDENSFARVANN } from './data';
import { naerHav, sjovei } from './hav';
import { avgjor, kraft, nyttSlag, type Slag, SKIPSTYPER, type Stil } from './sjoslag';
import type {
    Flaate,
    Flaatemaal,
    Knep,
    Krigsskip,
    Sjomakt,
    Skipstype,
    Vilkaar,
    Virkning,
} from './tilstand';
import type { Verden } from './verden';

export const SUNDET: Farvann = { id: 'sundet', navn: 'Øresund', x: 1300, y: 880, r: 100 };
/** Byen til kongen, og byen han helst stenger. */
export const KONGENS = 'kobenhavn';
const MAAL = 'lubeck';

export const STAL = {
    fart: 58,
    /** Så nær må to flåter være før det blir slag. */
    moete: 44,
    maksFlaater: 3,
    maksSkip: 8,
    /** Skipene på verftet: prisen, varene, og sekundene det tar. */
    verft: {
        snekke: { pris: 40, varer: { ved: 6 }, tid: 12, trinn: 1 },
        kogge: { pris: 75, varer: { ved: 10, jern: 3 }, tid: 18, trinn: 1 },
        holk: { pris: 150, varer: { ved: 12, jern: 6, klede: 4 }, tid: 26, trinn: 2 },
    } as Record<
        Skipstype,
        { pris: number; varer: Partial<Record<SildVare, number>>; tid: number; trinn: number }
    >,
    /** Ferdige skip som kjøpes av andre. De koster mer, men kommer med en gang. */
    kjop: { snekke: 50, kogge: 130 } as Partial<Record<Skipstype, number>>,
    lonn: { snekke: 5, kogge: 10, holk: 17 } as Record<Skipstype, number>,
    kaperbrev: 90,
    /** Lønna for et skip tatt fra kongens kjøpmenn, og for et krigsskip det ikke er plass til. */
    bytte: 45,
    solgt: 35,
    /** Sekundene det tar å bli frisk igjen i havn. */
    frisk: 38,
    /** Hvor mye krigen heller for hvert sekund. */
    krig: { sund: 0.42, stengt: 0.95, kongen: -0.22, lubeck: -0.5, slag: 12, skip: 5, handel: 3 },
    /** Årene en krig høyst varer, og årene en avtale gjelder. */
    lengst: 4,
    fred: { deg: 15, kjopt: 5, kongen: 12, venner: 8 },
};

const NAVN = [
    'Maria',
    'Den hvite svanen',
    'Sankt Nikolas',
    'Havørna',
    'Den brokete kua',
    'Nordvind',
    'Løven av Lübeck',
    'Den røde hanen',
    'Sankt Jørgen',
    'Bølgebryteren',
    'Katarina',
    'Den sinte måken',
    'Morgenstjernen',
    'Villsvinet',
    'Gode venner',
    'Den gamle bjørnen',
    'Sankt Olav',
    'Selkongen',
    'Lykkelige Anna',
    'Stormfuglen',
    'Den grå ulven',
    'Hvalryggen',
    'Sankt Peter',
    'Tordenskyen',
    'Barbara',
    'Den stolte hesten',
];
const KONGENAVN = [
    'Dronning Helvig',
    'Tre kroner',
    'Sankt Knud',
    'Den danske løven',
    'Vordingborg',
    'Gåsa',
    'Skjoldet',
    'Prins Christoffer',
    'Sundets vokter',
    'Falken',
    'Sankt Laurentius',
    'Sorte Jens',
];
const ADMIRALER: [string, boolean][] = [
    ['Simon', false],
    ['Greta', true],
    ['Brun', false],
    ['Hartwig', false],
    ['Sigrid', true],
    ['Tideke', false],
    ['Gerd', false],
    ['Ingeborg', true],
    ['Klaus', false],
    ['Johanna', true],
];
export const KNEP: Record<Knep, { navn: string; tekst: string }> = {
    kalk: { navn: 'Kast kalk', tekst: 'Vinden bærer kalken mot dem. De ser ingenting en stund.' },
    ild: { navn: 'Ildpiler', tekst: 'Seilene deres tar fyr. Skipene blir trege.' },
    horn: { navn: 'Blås i hornet', tekst: 'Folkene dine får mot. De ror og slåss hardere.' },
};

export const nySjomakt = (): Sjomakt => ({
    flaater: [],
    nr: 1,
    sund: { hvem: 'fritt', til: 0 },
    handel: [],
    kriger: 0,
    seire: 0,
    tap: 0,
    tatt: 0,
});

const sjo = (g: Verden) => g.v.sjo!;
export const egne = (g: Verden) => sjo(g).flaater.filter((f) => f.eier === 'du');
export const kongens = (g: Verden) => sjo(g).flaater.filter((f) => f.eier === 'kongen');
export const flaate = (g: Verden, id: number) => sjo(g).flaater.find((f) => f.id === id);
export const styrke = (f: { skip: Krigsskip[] }) => kraft(f.skip);
const pris = (g: Verden, n: number) => Math.round((n * g.dyrere * g.virker('kampskip')) / 5) * 5;
const avstand = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);
const klemt = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
/** Skipper kan legge til kai i alle byer ved sjøen, men ikke hos kongen mens det er krig. */
export const havneby = (g: Verden, by: string) =>
    by in g.s.byer && !g.innland(by) && !(by === KONGENS && krigen(g));
export const krigen = (g: Verden) => g.v.sjo?.krig;

const havner = new Map<string, { x: number; y: number }>();
/** Stedet på havet utenfor byen der skipene ligger. */
export function havn(g: Verden, by: string) {
    let p = havner.get(by);
    if (!p) {
        const b = g.kart.by(by);
        p = naerHav(b.x, b.y) ?? b;
        havner.set(by, p);
    }
    return p;
}
/** Stedet der en flåte legger seg for å stenge havna: et stykke ut, på veien mot det åpne havet. */
export function utenfor(g: Verden, by: string) {
    const k = `${by}-ute`;
    let p = havner.get(k);
    if (!p) {
        const fra = havn(g, by);
        const sti = sjovei(fra, by === KONGENS || by === MAAL ? { x: 1240, y: 720 } : SUNDET) ?? [
            fra.x,
            fra.y,
        ];
        p = langs(sti, 62);
        havner.set(k, p);
    }
    return p;
}
function langs(p: number[], d: number) {
    for (let i = 2; i < p.length; i += 2) {
        const l = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
        if (d <= l && l)
            return {
                x: p[i - 2] + ((p[i] - p[i - 2]) * d) / l,
                y: p[i - 1] + ((p[i + 1] - p[i - 1]) * d) / l,
            };
        d -= l;
    }
    return { x: p[p.length - 2], y: p[p.length - 1] };
}

// --- Skip og flåter -----------------------------------------------------------------------

function nyttSkip(g: Verden, type: Skipstype, navn = NAVN): Krigsskip {
    const s = sjo(g);
    const brukt = new Set(s.flaater.flatMap((f) => f.skip.map((x) => x.navn)));
    const ledig = navn.filter((n) => !brukt.has(n));
    const liste = ledig.length ? ledig : navn;
    return { id: s.nr++, navn: liste[Math.floor(g.tall() * liste.length)], type, hel: 1 };
}
function nyFlaate(g: Verden, eier: Flaate['eier'], p: { x: number; y: number }, maal: Flaatemaal) {
    const ledige = ADMIRALER.filter(([n]) => !sjo(g).flaater.some((f) => f.admiral.navn === n));
    const [navn, k] = ledige[Math.floor(g.tall() * ledige.length)];
    const f: Flaate = {
        id: sjo(g).nr++,
        eier,
        admiral: {
            navn,
            k,
            fro: Math.floor(g.tall() * 100000),
            knep: (['kalk', 'ild', 'horn'] as const)[Math.floor(g.tall() * 3)],
            seire: 0,
        },
        skip: [],
        ...p,
        sti: [],
        maal,
        ro: 0,
    };
    sjo(g).flaater.push(f);
    return f;
}
/** Er flåten framme der den skal være? */
export const framme = (f: Flaate) => !f.sti.length;
export const iHavn = (f: Flaate) => f.maal.slag === 'havn' && framme(f);

/** Et nytt skip til eleven. Det blir med i flåten som ligger i byen, eller er en ny flåte. */
function sjosett(g: Verden, by: string, skip: Krigsskip) {
    const alle = egne(g);
    const plass = (f: Flaate) => f.skip.length < STAL.maksSkip;
    let f = alle.find((x) => plass(x) && iHavn(x) && x.maal.slag === 'havn' && x.maal.by === by);
    if (!f && alle.length < STAL.maksFlaater)
        f = nyFlaate(g, 'du', havn(g, by), { slag: 'havn', by });
    // Er alle flåtene ute, seiler skipet til den nærmeste
    f ??= alle.filter(plass).sort((a, b) => avstand(a, havn(g, by)) - avstand(b, havn(g, by)))[0];
    if (!f) return null;
    f.skip.push(skip);
    return f;
}
/** Er det plass til flere skip i flåtene? */
export const plassTil = (g: Verden) =>
    egne(g).length < STAL.maksFlaater || egne(g).some((f) => f.skip.length < STAL.maksSkip);

export function kjopspris(g: Verden, type: Skipstype) {
    if (type === 'snekke' && g.s.rovere.gratis) return 0;
    return pris(g, STAL.kjop[type]!);
}
/** Kjøper et ferdig skip. Det ligger klart i havna nærmest stedet det trengs, eller i Lübeck. */
export function kjopSkip(g: Verden, type: Skipstype, ved?: { x: number; y: number }) {
    if (!STAL.kjop[type] || !plassTil(g)) return null;
    const n = kjopspris(g, type);
    if (g.s.mark < n) return null;
    const by = ved ? naermesteHavn(g, ved) : 'lubeck';
    if (type === 'snekke' && g.s.rovere.gratis) g.s.rovere.gratis--;
    g.s.mark -= n;
    const f = sjosett(g, by, nyttSkip(g, type));
    g.si('kampskip', { by, tekst: f!.skip[f!.skip.length - 1].navn, skip: f!.id });
    return f;
}
export function naermesteHavn(g: Verden, p: { x: number; y: number }) {
    const byer = g.byer.map((b) => b.id).filter((id) => havneby(g, id) && !stengt(g, id));
    const l = (id: string) => avstand(g.kart.by(id), p);
    return byer.reduce((a, b) => (l(b) < l(a) ? b : a), 'lubeck');
}

// --- Verftet ------------------------------------------------------------------------------

export const verftpris = (g: Verden, type: Skipstype) => pris(g, STAL.verft[type].pris);
/** Bestiller et skip på verftet. Arbeidet begynner når varene er på lageret i byen. */
export function bestillSkip(g: Verden, by: string, plass: number, type: Skipstype) {
    const t = g.s.byer[by]?.tomter[plass];
    const n = verftpris(g, type);
    if (!kanBestille(g, t, type) || g.s.mark < n) return false;
    g.s.mark -= n;
    t!.skip = type;
    t!.del = null;
    t!.stille = 0;
    g.si('kjolstrekt', { by, tall: plass, tekst: type });
    return true;
}
export const kanBestille = (g: Verden, t: ByggSt | null | undefined, type: Skipstype) =>
    !!t &&
    t.slag === 'verft' &&
    !t.skip &&
    t.trinn >= STAL.verft[type].trinn &&
    plassTil(g) &&
    kanBygges(g, type);
/** Kan eleven skaffe varene skipet trenger? */
export const kanBygges = (g: Verden, type: Skipstype) =>
    (Object.keys(STAL.verft[type].varer) as SildVare[]).every((v) => g.kanLages(v));
/** Det verftet i byen venter på, så skipene tar det med dit. */
export function verftTrenger(g: Verden, by: string, v: SildVare): number {
    let n = 0;
    for (const t of g.s.byer[by].tomter)
        if (t?.slag === 'verft' && t.skip && t.del === null) n += STAL.verft[t.skip].varer[v] ?? 0;
    return n;
}
function verftene(g: Verden, dt: number) {
    for (const b of g.byer)
        b.tomter.forEach((t, plass) => {
            if (t?.slag !== 'verft' || !t.skip) return;
            const d = STAL.verft[t.skip];
            if (t.del === null) {
                const varer = Object.entries(d.varer) as [SildVare, number][];
                t.mangler = varer.filter(([v, n]) => b.lager[v] < n).map(([v]) => v);
                t.stille += dt;
                if (t.mangler.length) return;
                for (const [v, n] of varer) b.lager[v] -= n;
                t.del = 0;
                t.stille = 0;
            }
            t.del += (dt / d.tid) * (1 + (t.trinn - 1) * TALL.trinn * 0.6);
            if (t.del < 1) return;
            const f = sjosett(g, b.id, nyttSkip(g, t.skip));
            t.del = null;
            delete t.skip;
            // Ble flåtene fulle imens, får eleven igjen pengene
            if (!f) return void (g.s.mark += verftpris(g, 'snekke'));
            g.si('stabel', { by: b.id, tall: plass, tekst: f.skip[f.skip.length - 1].navn });
        });
}

// --- Ordrene ------------------------------------------------------------------------------

/** Det eleven peker på: en fiende, en havn eller bare havet. */
export function maalVed(g: Verden, p: { x: number; y: number }, luft: number): Flaatemaal | null {
    const naer = kongens(g)
        .filter((f) => avstand(f, p) < luft * 1.3 && !iHavn(f))
        .sort((a, b) => avstand(a, p) - avstand(b, p))[0];
    if (naer) return { slag: 'jag', id: naer.id };
    const w = VERDENSFARVANN.find(
        (x) => g.s.rovere.skip[x.id] > 0 && avstand(x, p) < Math.max(luft * 1.3, 52)
    );
    if (w) return { slag: 'rovere', farvann: w.id };
    const by = Object.keys(g.s.byer).find(
        (id) => !g.innland(id) && avstand(g.kart.by(id), p) < luft
    );
    if (by) return havneby(g, by) ? { slag: 'havn', by } : { slag: 'steng', by };
    return naerHav(p.x, p.y, 40) ? { slag: 'vokt' } : null;
}
function sted(g: Verden, m: Flaatemaal, p?: { x: number; y: number }) {
    if (m.slag === 'havn') return havn(g, m.by);
    if (m.slag === 'steng') return utenfor(g, m.by);
    if (m.slag === 'jag') return flaate(g, m.id) ?? null;
    if (m.slag === 'rovere') return VERDENSFARVANN.find((w) => w.id === m.farvann)!;
    return p ?? null;
}
/** Veien en flåte vil ta til målet. Null når den ikke kommer dit. */
export function sti(g: Verden, f: Flaate, m: Flaatemaal, p?: { x: number; y: number }) {
    const til = sted(g, m, p);
    return til && sjovei(f, til);
}
export function seil(g: Verden, id: number, m: Flaatemaal, p?: { x: number; y: number }): boolean {
    const f = flaate(g, id);
    const v = f && sti(g, f, m, p);
    if (!f || !v) return false;
    f.maal = m;
    f.sti = v.slice(2);
    if (f.eier === 'du') g.si('seiler', { skip: id, tekst: m.slag });
    return true;
}
/** Deler flåten i to like store deler. */
export function del(g: Verden, id: number): boolean {
    const f = flaate(g, id);
    if (!f || f.skip.length < 2 || egne(g).length >= STAL.maksFlaater) return false;
    const ny = nyFlaate(g, 'du', { x: f.x, y: f.y }, structuredClone(f.maal));
    ny.skip = f.skip.filter((_, i) => i % 2 === 1);
    f.skip = f.skip.filter((_, i) => i % 2 === 0);
    if (iHavn(f)) return true;
    // Den nye legger seg litt til side, så begge synes
    const p = naerHav(f.x + 34, f.y + 22, 30) ?? f;
    Object.assign(ny, { x: p.x, y: p.y, maal: { slag: 'vokt' }, sti: [], ro: f.ro });
    return true;
}
/** To flåter som har samme mål og ligger inntil hverandre, blir én. */
function samle(g: Verden) {
    const l = egne(g);
    for (const a of l)
        for (const b of l) {
            if (a.id >= b.id || !framme(a) || !framme(b)) continue;
            const samme =
                a.maal.slag === 'havn' && b.maal.slag === 'havn' && a.maal.by === b.maal.by;
            if (!samme && avstand(a, b) > 20) continue;
            if (a.skip.length + b.skip.length > STAL.maksSkip) continue;
            a.skip.push(...b.skip);
            if (b.admiral.seire > a.admiral.seire) a.admiral = b.admiral;
            sjo(g).flaater = sjo(g).flaater.filter((f) => f !== b);
            g.si('samlet', { skip: a.id });
            return;
        }
}

// --- Sundet -------------------------------------------------------------------------------

const vest = (by: string) => VEST_FOR_SUNDET.includes(by);
/** Må skip mellom disse byene forbi kongens folk? */
export const gjennomSundet = (a: string, b: string) =>
    vest(a) !== vest(b) || [a, b].some((x) => x === 'skanor' || x === KONGENS);
/** Tollen for hver vare gjennom Øresund nå. */
export function sundtoll(g: Verden) {
    const { hvem, vilkaar } = sjo(g).sund;
    if (hvem !== 'kongen' || krigen(g)) return 0;
    return vilkaar === 'smugling' ? 0 : vilkaar === 'land' ? 3 : 2;
}
/** Er havna stengt av en flåte? Da ligger skipene i ro. */
export function stengt(g: Verden, by: string) {
    if (!g.v.sjo?.krig) return false;
    return sjo(g).flaater.some((f) => f.maal.slag === 'steng' && f.maal.by === by && framme(f));
}
/** Passer en av flåtene til eleven på farvannet? */
export const vernet = (g: Verden, w: Farvann) =>
    egne(g).some((f) => !iHavn(f) && avstand(f, w) < w.r);

/** Det avtalen om sundet gjør med handelen. */
export function sjovirkning(g: Verden): Virkning[] {
    const v = g.v.sjo?.sund.vilkaar;
    if (v === 'land') return [{ vognfart: 1.4 }];
    if (v === 'handel') return [{ by: KONGENS, pris: { alt: 1.35 } }];
    if (v === 'venner') return [{ skipfart: 1.12 }];
    return [];
}
export const borgpenger = (g: Verden) => Math.round((55 * g.dyrere) / 10) * 10;

/** Avtalen etter en krig eller et kjøp. */
export function avtal(g: Verden, hvem: Sjomakt['sund']['hvem'], vilkaar: Vilkaar, aar: number) {
    sjo(g).sund = { hvem, vilkaar, til: g.s.tid + aar * TALL.aar };
    g.regnPaaNytt();
}

// --- Krigen -------------------------------------------------------------------------------

/** Hvor mange skip kongen har. Han ruster mer når eleven er stor, og for hver krig. */
export function kongensSkip(g: Verden): Skipstype[] {
    const s = sjo(g);
    const n = klemt(Math.round(2 + g.eier / 26 + s.kriger * 0.7), 3, 7);
    return Array.from({ length: n }, (_, i) =>
        g.aar > 45 && i % 3 === 0 && s.kriger ? 'holk' : i % 3 === 2 ? 'snekke' : 'kogge'
    );
}
/** Skipene byene sender når eleven spør. Den som er godt kjent, får flere. */
export const hjelpen = (g: Verden) => 2 + Math.min(2, Math.floor(g.grad / 2));

export function startKrigen(g: Verden) {
    const s = sjo(g);
    if (s.krig) return;
    const typer = kongensSkip(g);
    const f = nyFlaate(g, 'kongen', { ...havn(g, KONGENS) }, { slag: 'vokt' });
    for (const t of typer) f.skip.push(nyttSkip(g, t, KONGENAVN));
    f.admiral.seire = Math.min(4, s.kriger * 2);
    seil(g, f.id, { slag: 'vokt' }, SUNDET);
    s.krig = {
        fra: g.s.tid,
        stilling: 0,
        kraft: styrke(f),
        bygger: 24,
        plan: 'sund',
        planTil: g.s.tid + TALL.aar * 0.7,
        tatt: 0,
    };
    s.kriger++;
    s.sund = { hvem: 'fritt', til: 0 };
    for (let i = 0; i < hjelpen(g); i++) {
        if (!plassTil(g)) break;
        sjosett(g, 'lubeck', { ...nyttSkip(g, 'kogge'), laant: true });
    }
    g.regnPaaNytt();
    g.si('krig');
}
export function kjopKaperbrev(g: Verden) {
    const k = krigen(g);
    const n = pris(g, STAL.kaperbrev);
    if (!k || k.brev || g.s.mark < n) return false;
    g.s.mark -= n;
    k.brev = true;
    g.si('kaperbrev');
    return true;
}
export const kaperpris = (g: Verden) => pris(g, STAL.kaperbrev);
/** Eleven vil ha fred. Leder han eller hun klart, går kongen med på det. */
export const kongenVil = (g: Verden) => (krigen(g)?.stilling ?? 0) >= 35;
export function beOmFred(g: Verden) {
    if (!krigen(g)) return;
    if (kongenVil(g)) {
        avslutt(g, null);
        avtal(g, 'fritt', 'kjopt', STAL.fred.venner);
        g.omdomme(4);
        g.skriv('Du og kongen av Danmark ble enige om fred. Øresund var åpent.');
        g.si('fred');
    } else avslutt(g, 'tapt');
}
function avslutt(g: Verden, utfall: Sjomakt['utfall'] | null) {
    const s = sjo(g);
    delete s.krig;
    delete s.slag;
    s.handel = [];
    if (utfall) s.utfall = utfall;
    // De lånte skipene seiler hjem, og kongens flåte er borte
    for (const f of egne(g)) {
        f.skip = f.skip.filter((x) => !x.laant);
        if (f.maal.slag === 'steng' || f.maal.slag === 'jag')
            seil(g, f.id, { slag: 'havn', by: naermesteHavn(g, f) });
    }
    s.flaater = s.flaater.filter((f) => f.eier === 'du' && f.skip.length);
    g.regnPaaNytt();
}
function stilling(g: Verden, n: number) {
    const k = krigen(g);
    if (k) k.stilling = klemt(k.stilling + n, -100, 100);
}

function krigsgang(g: Verden, dt: number) {
    const k = krigen(g);
    if (!k) return;
    const t = STAL.krig;
    const i = (f: Flaate) => framme(f) && avstand(f, SUNDET) < SUNDET.r;
    const [du, han] = [egne(g).some(i), kongens(g).some(i)];
    if (du && !han) stilling(g, t.sund * dt);
    if (han && !du) stilling(g, t.kongen * dt);
    if (stengt(g, KONGENS)) stilling(g, t.stengt * dt);
    if (stengt(g, MAAL)) stilling(g, t.lubeck * dt);
    const slitne = g.s.tid - k.fra > STAL.lengst * TALL.aar;
    if (k.stilling >= 100 || (slitne && k.stilling > 15)) return avslutt(g, 'vunnet');
    if (k.stilling <= -100 || slitne) return avslutt(g, 'tapt');
    handelsskip(g, dt);
}

const LEIA = ['stockholm', 'danzig', 'oslo', 'visby', 'bergen'];
/** Kongens kjøpmenn seiler mens det er krig. Med kaperbrev kan flåtene ta dem. */
function handelsskip(g: Verden, dt: number) {
    const s = sjo(g);
    for (const x of [...s.handel]) {
        x.d += 27 * dt;
        const v = g.kart.vei(x.a, x.b);
        if (x.d >= v.lengde) {
            s.handel = s.handel.filter((y) => y !== x);
            continue;
        }
        if (!s.krig!.brev) continue;
        const p = punkt(v, x.d);
        const f = egne(g).find((y) => !iHavn(y) && avstand(y, p) < 58);
        if (!f) continue;
        s.handel = s.handel.filter((y) => y !== x);
        const n = Math.round((STAL.bytte * g.dyrere) / 5) * 5;
        g.s.mark += n;
        s.krig!.tatt++;
        s.tatt++;
        stilling(g, STAL.krig.handel);
        g.si('kapret', { tall: n, skip: f.id, tekst: `${Math.round(p.x)}|${Math.round(p.y)}` });
    }
    const ute = stengt(g, KONGENS) ? 0 : 3;
    if (s.handel.length >= ute || g.tall() > dt / 9) return;
    const til = LEIA[Math.floor(g.tall() * LEIA.length)];
    const [a, b] = g.tall() < 0.5 ? [KONGENS, til] : [til, KONGENS];
    s.handel.push({ id: s.nr++, a, b, d: 0 });
}
/** Punktet et stykke ute på en ferdig sjøvei. */
export function punkt(v: { p: number[]; l: number[] }, d: number) {
    return langs(v.p, d);
}

/** Kongen tenker seg om: holder sundet, stenger Lübeck når han er sterkest, og drar hjem når han er svak. */
function kongen(g: Verden, dt: number) {
    const k = krigen(g);
    if (!k) return;
    let [f] = kongens(g);
    const lukket = stengt(g, KONGENS);
    k.bygger -= lukket ? 0 : dt;
    if (k.bygger <= 0) {
        k.bygger = 26;
        if (!f) f = nyFlaate(g, 'kongen', { ...havn(g, KONGENS) }, { slag: 'havn', by: KONGENS });
        if (iHavn(f) && f.skip.length < STAL.maksSkip && styrke(f) < k.kraft * 0.95) {
            f.skip.push(nyttSkip(g, g.tall() < 0.6 ? 'kogge' : 'snekke', KONGENAVN));
            g.si('kongeskip', { by: KONGENS });
        }
    }
    if (!f || Math.floor(g.s.tid) === Math.floor(g.s.tid - dt)) return;
    const han = styrke(f);
    const mot = egne(g)
        .filter((x) => !iHavn(x))
        .sort((a, b) => avstand(a, f) - avstand(b, f))[0];
    const sterkest = Math.max(1, ...egne(g).map(styrke));
    if (iHavn(f)) {
        const sperrer = mot && lukket ? styrke(mot) : 0;
        if (sperrer && han > sperrer * 0.95) return void seil(g, f.id, { slag: 'jag', id: mot.id });
        // Til slutt tåler han det ikke lenger, og prøver å bryte seg ut
        if (sperrer && g.s.tid > k.planTil) {
            k.planTil = g.s.tid + TALL.aar * 0.8;
            g.si('kongen-bryter-ut', { by: KONGENS });
            return void seil(g, f.id, { slag: 'jag', id: mot.id });
        }
        if (han < k.kraft * 0.72 || (lukket && sperrer)) return;
        k.plan = 'sund';
        k.planTil = g.s.tid + TALL.aar * (0.6 + g.tall() * 0.5);
        return void seil(g, f.id, { slag: 'vokt' }, SUNDET);
    }
    if (han < k.kraft * 0.42) {
        if (k.plan !== 'hjem') {
            k.plan = 'hjem';
            k.planTil = g.s.tid + TALL.aar * 0.75;
            seil(g, f.id, { slag: 'havn', by: KONGENS });
        }
        return;
    }
    if (g.s.tid < k.planTil) return;
    if (k.plan === 'sund' && han > sterkest * 1.15 && MAAL in g.s.byer) {
        k.plan = 'lubeck';
        k.planTil = g.s.tid + TALL.aar * 0.75;
        g.si('kongen-kommer', { by: MAAL });
        return void seil(g, f.id, { slag: 'steng', by: MAAL });
    }
    if (k.plan !== 'sund' || f.maal.slag !== 'vokt') seil(g, f.id, { slag: 'vokt' }, SUNDET);
    k.plan = 'sund';
    k.planTil = g.s.tid + TALL.aar * (0.5 + g.tall() * 0.4);
}

// --- Slagene ------------------------------------------------------------------------------

/** Sjørøverne i et farvann. De er mange, men har få folk på hvert skip. */
export function roverflaate(g: Verden, farvann: string): Krigsskip[] {
    const n = g.s.rovere.skip[farvann] ?? 0;
    const hel = Math.min(0.9, 0.5 + g.aar * 0.004);
    return Array.from({ length: n }, (_, i) => ({
        id: -1 - i,
        navn: i ? 'Sjørøvere' : 'Høvdingen',
        type: i === 0 && n > 3 ? 'kogge' : 'snekke',
        hel,
    }));
}
export function motstander(g: Verden) {
    const x = sjo(g).slag;
    if (!x) return null;
    if ('farvann' in x.mot) {
        const { farvann } = x.mot;
        const w = VERDENSFARVANN.find((y) => y.id === farvann)!;
        return { navn: 'Sjørøverne', skip: roverflaate(g, farvann), sted: w.navn, admiral: null };
    }
    const f = flaate(g, x.mot.flaate)!;
    return {
        navn: 'Kongens flåte',
        skip: f.skip,
        sted:
            avstand(f, SUNDET) < 140 ? SUNDET.navn : `havet ved ${g.kart.by(naermeste(g, f)).navn}`,
        admiral: f.admiral,
    };
}
const naermeste = (g: Verden, p: { x: number; y: number }) =>
    Object.keys(g.s.byer)
        .filter((id) => !g.innland(id))
        .reduce((a, b) => (avstand(g.kart.by(b), p) < avstand(g.kart.by(a), p) ? b : a));

const lur = (seire: number) => Math.min(0.5, 0.25 + seire * 0.05);
function stilTil(g: Verden, seire: number): Stil {
    const n = g.tall();
    return { liker: n < 0.4 ? 'skyt' : n < 0.75 ? 'bord' : 'lenk', lur: lur(seire) };
}
function stillOpp(g: Verden): Slag {
    const s = sjo(g);
    const f = flaate(g, s.slag!.du)!;
    const mot = motstander(g)!;
    const rover = !mot.admiral;
    const fro = 1 + Math.floor(g.tall() * 2e9);
    return nyttSlag(
        {
            skip: f.skip.map((x) => ({ ...x, hel: x.hel * g.virker('mannskap') })),
            knep: f.admiral.knep,
            stil: { liker: 'skyt', lur: lur(f.admiral.seire) },
        },
        {
            skip: mot.skip,
            knep: rover ? null : mot.admiral!.knep,
            stil: rover ? { liker: 'bord', lur: 0.15 } : stilTil(g, mot.admiral!.seire),
        },
        fro,
        g.aar >= 70
    );
}
/** Eleven leder slaget selv. */
export function led(g: Verden) {
    const x = sjo(g).slag;
    if (x && !x.felt) x.felt = stillOpp(g);
}
/** Admiralen ordner det. */
export function styr(g: Verden): Slagsvar | null {
    const x = sjo(g).slag;
    if (!x) return null;
    x.felt ??= stillOpp(g);
    // Var eleven alt i gang, tar admiralen over der de er
    avgjor(x.felt);
    return etterSlaget(g);
}
/** Flåten snur før det smeller. */
export function snu(g: Verden) {
    const s = sjo(g);
    const f = s.slag && flaate(g, s.slag.du);
    if (!f || s.slag!.felt) return false;
    delete s.slag;
    f.ro = g.s.tid + 12;
    seil(g, f.id, { slag: 'havn', by: naermesteHavn(g, f) });
    stilling(g, -4);
    return true;
}

/** Hvordan slaget gikk, til kortet etterpå. */
export interface Slagsvar {
    vant: boolean;
    uavgjort: boolean;
    sted: string;
    mot: string;
    /** Skipene eleven tok, og de som gikk tapt. */
    tok: string[];
    mistet: string[];
    senket: number;
    penger: number;
    hel: number;
    admiral: string;
}
/** Regner ut hva slaget førte til. Kalles når `felt.ferdig` er satt. */
export function etterSlaget(g: Verden): Slagsvar | null {
    const s = sjo(g);
    const x = s.slag;
    const f = x && flaate(g, x.du);
    if (!x?.felt || x.felt.ferdig === undefined || !f) return null;
    const mot = motstander(g)!;
    const { felt } = x;
    const vant = felt.ferdig === 0;
    const tapte = felt.ferdig === 1;
    const navn = (l: Krigsskip[]) => l.map((y) => y.navn);
    const hvordan = (y: Krigsskip) => felt.skip.find((z) => z.id === y.id)!;
    const virker = g.virker('mannskap');
    const hel = (y: Krigsskip, deler = 1) => {
        const z = hvordan(y);
        return klemt(z.mann / SKIPSTYPER[z.type].mann / deler, 0.08, 1);
    };
    // Elevens skip: de som ble tatt, kommer tilbake når slaget ble vunnet
    const mistet = f.skip.filter((y) => {
        const z = hvordan(y);
        return z.ute === 'sunket' || (z.ute === 'tatt' && !vant);
    });
    f.skip = f.skip.filter((y) => !mistet.includes(y));
    for (const y of f.skip) y.hel = hvordan(y).ute === 'tatt' ? 0.15 : hel(y, virker);
    const falne = mot.skip.filter((y) => ['tatt', 'sunket'].includes(hvordan(y).ute ?? ''));
    const senket = falne.filter((y) => hvordan(y).ute === 'sunket').length;
    const tok: Krigsskip[] = [];
    let penger = 0;
    if (vant) {
        for (const y of falne) {
            if (hvordan(y).ute !== 'tatt') continue;
            const pirat = !mot.admiral;
            if (
                f.skip.length < STAL.maksSkip &&
                !(pirat && y.type === 'snekke' && f.skip.length > 4)
            ) {
                const ny = pirat ? nyttSkip(g, y.type) : { ...y, id: s.nr++ };
                delete ny.laant;
                f.skip.push({ ...ny, hel: 0.35, tatt: true });
                tok.push(ny);
            } else penger += pris(g, STAL.solgt);
        }
        f.admiral.seire++;
        s.seire++;
        s.tatt += tok.length;
    } else if (tapte) s.tap++;
    f.ro = g.s.tid + 8;
    if ('farvann' in x.mot) {
        const id = x.mot.farvann;
        const v = g.s.rovere;
        const borte = vant ? v.skip[id] : falne.length;
        v.skip[id] = Math.max(0, v.skip[id] - borte);
        v.jaget += borte;
        v.ro[id] = v.gjem[id] = TALL.rovere.gjem;
        penger += borte * TALL.rovere.lonn;
        if (!v.skip[id]) {
            g.si('fritt', { tekst: id });
            if (!g.roverne) g.si('frisjo');
        }
    } else {
        const k = flaate(g, x.mot.flaate)!;
        // Taper kongen, er resten av flåten hans på vei hjem. Vinner han, tar han skipene med seg
        k.skip = k.skip.filter((y) => !falne.includes(y) || (tapte && hvordan(y).ute === 'tatt'));
        for (const y of k.skip) y.hel = hel(y);
        if (tapte)
            for (const y of mistet)
                if (hvordan(y).ute === 'tatt' && k.skip.length < STAL.maksSkip) {
                    const { laant: _, tatt: __, ...ren } = y;
                    k.skip.push({ ...ren, id: s.nr++, hel: 0.3 });
                }
        k.ro = g.s.tid + 8;
        const t = STAL.krig;
        if (vant) stilling(g, t.slag + t.skip * falne.length);
        else if (tapte) stilling(g, -t.slag - t.skip * mistet.length);
        if (vant && s.krig) {
            s.krig.plan = 'hjem';
            s.krig.planTil = g.s.tid + TALL.aar * 0.75;
            seil(g, k.id, { slag: 'havn', by: KONGENS });
        }
        if (tapte) k.admiral.seire++;
        if (!k.skip.length) s.flaater = s.flaater.filter((y) => y !== k);
    }
    g.s.mark += penger;
    g.omdomme(vant ? 5 : tapte ? -2 : 1);
    delete s.slag;
    if (!f.skip.length) s.flaater = s.flaater.filter((y) => y !== f);
    else if (!vant) seil(g, f.id, { slag: 'havn', by: naermesteHavn(g, f) });
    else if (f.maal.slag === 'jag' || f.maal.slag === 'rovere') {
        // De blir liggende der de vant
        f.maal = { slag: 'vokt' };
        f.sti = [];
    }
    g.skriv(
        vant
            ? `${f.admiral.navn} vant et sjøslag ved ${mot.sted}.`
            : tapte
              ? `${f.admiral.navn} tapte et sjøslag ved ${mot.sted}.`
              : `Natta skilte flåtene ved ${mot.sted}.`
    );
    g.si(vant ? 'slag-vunnet' : 'slag-tapt', { tekst: mot.sted });
    return {
        vant,
        uavgjort: !vant && !tapte,
        sted: mot.sted,
        mot: mot.navn,
        tok: navn(tok),
        mistet: navn(mistet),
        senket,
        penger,
        hel: f.skip.length,
        admiral: f.admiral.navn,
    };
}

// --- Tida ---------------------------------------------------------------------------------

function seile(g: Verden, f: Flaate, dt: number) {
    if (f.maal.slag === 'jag') {
        // Målet flytter på seg, så kursen legges om
        const m = flaate(g, f.maal.id);
        if (!m || iHavn(m)) {
            f.maal = { slag: 'vokt' };
            f.sti = [];
        } else if (Math.floor(g.s.tid) !== Math.floor(g.s.tid - dt))
            f.sti = (sjovei(f, m) ?? []).slice(2);
    }
    const lett = f.skip.every((x) => x.type === 'snekke');
    let igjen = STAL.fart * (lett ? 1.25 : 1) * (g.storm ? TALL.storm : 1) * dt;
    while (igjen > 0 && f.sti.length) {
        const [x, y] = f.sti;
        const l = Math.hypot(x - f.x, y - f.y);
        if (l <= igjen) {
            [f.x, f.y] = [x, y];
            f.sti.splice(0, 2);
            igjen -= l;
            if (!f.sti.length && f.eier === 'du')
                g.si('framme', { skip: f.id, tekst: f.maal.slag });
            continue;
        }
        f.x += ((x - f.x) / l) * igjen;
        f.y += ((y - f.y) / l) * igjen;
        igjen = 0;
    }
}
/** Kommer to fiender nær hverandre, blir det slag. Eleven bestemmer hvem som skal lede det. */
function moeter(g: Verden) {
    const s = sjo(g);
    for (const f of egne(g)) {
        if (iHavn(f) || g.s.tid < f.ro || s.slag) continue;
        const k = kongens(g).find((x) => !iHavn(x) && g.s.tid > x.ro && avstand(x, f) < STAL.moete);
        if (k) s.slag = { du: f.id, mot: { flaate: k.id } };
        else {
            const w = VERDENSFARVANN.find(
                (x) => g.s.rovere.skip[x.id] > 0 && avstand(x, f) < STAL.moete
            );
            // En flåte på vei et annet sted lar dem være
            const vil = f.maal.slag === 'rovere' || (f.maal.slag === 'vokt' && framme(f));
            if (w && vil) s.slag = { du: f.id, mot: { farvann: w.id } };
        }
        if (s.slag) g.si('moete', { skip: f.id });
    }
}
export function sjosteg(g: Verden, dt: number) {
    const s = sjo(g);
    verftene(g, dt);
    if (!s.flaater.length && !s.krig) return;
    for (const f of [...s.flaater]) {
        seile(g, f, dt);
        if (!iHavn(f)) continue;
        const by = f.maal.slag === 'havn' ? f.maal.by : '';
        const n = (dt / STAL.frisk) * (g.antall(by, 'verft') ? 1.7 : 1);
        for (const x of f.skip) x.hel = Math.min(1, x.hel + n);
    }
    kongen(g, dt);
    krigsgang(g, dt);
    samle(g);
    moeter(g);
}
export const aarslonn = (g: Verden) =>
    Math.round(
        egne(g).reduce(
            (n, f) => n + f.skip.reduce((m, x) => m + (x.laant ? 0 : STAL.lonn[x.type]), 0),
            0
        ) * Math.sqrt(g.dyrere)
    );
/** Ved nyttår får sjøfolkene lønn, og den som eier borgene, får tollen. */
export function sjoaar(g: Verden) {
    const s = sjo(g);
    const n = aarslonn(g);
    if (n) {
        if (g.s.mark >= n) g.s.mark -= n;
        else {
            // Uten lønn går folk hjem, men skipene blir liggende
            g.s.mark = 0;
            for (const f of egne(g)) for (const x of f.skip) x.hel = Math.max(0.2, x.hel * 0.6);
            g.si('flaate-uten-lonn');
        }
    }
    if (s.sund.vilkaar === 'borger' && s.sund.hvem === 'deg') {
        g.s.mark += borgpenger(g);
        g.si('borgpenger', { tall: borgpenger(g) });
    }
}
/** Eldre lagringer hadde vaktskip på veiene. De blir til snekker i en flåte. */
export function fraVakter(g: Verden) {
    let n = 0;
    for (const r of g.s.ruter as { vakt?: unknown }[])
        if (r.vakt) {
            delete r.vakt;
            n++;
        }
    for (let i = 0; i < Math.min(n, 4); i++) sjosett(g, 'lubeck', nyttSkip(g, 'snekke'));
}

/** Henger alt sammen? Robotene spør om det hele tida. */
export function sjofeil(g: Verden): string[] {
    const s = sjo(g);
    const ut: string[] = [];
    for (const f of s.flaater) {
        if (!f.skip.length) ut.push(`flåte ${f.id} uten skip`);
        if (f.skip.length > STAL.maksSkip) ut.push(`flåte ${f.id} med ${f.skip.length} skip`);
        if (!Number.isFinite(f.x + f.y)) ut.push(`flåte ${f.id} er borte`);
        if (f.skip.some((x) => !(x.hel > 0 && x.hel <= 1))) ut.push(`flåte ${f.id} har feil folk`);
    }
    if (egne(g).length > STAL.maksFlaater) ut.push(`${egne(g).length} flåter`);
    const id = s.flaater.flatMap((f) => f.skip.map((x) => x.id));
    if (new Set(id).size !== id.length) ut.push('to skip med samme nummer');
    if (!s.krig && kongens(g).length) ut.push('kongens flåte uten krig');
    return ut;
}
