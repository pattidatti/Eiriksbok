// Robotene som sjekker at kapitlene er mulige, men ikke gratis. Brukes av scripts/nettverk-sim.mts.
import { type Rng } from './felles';
import { type Kjop, type Hansa } from './hansa';
import { type Pest } from './pest';

export interface Robot<T> {
    navn: string;
    /** Sekunder mellom hvert grep. */
    takt: number;
    gjor: (g: T, rng: Rng) => void;
    /** Bare denne hendelsesplanen (Hansaen). Ellers spilles alle etter tur. */
    plan?: number;
}

const velgTilfeldig = <T>(a: T[], rng: Rng) => a[Math.floor(rng() * a.length)];

/** Handler i butikken. `rang` = ønsket antall av hver ting, tom = tilfeldig. */
function handle(g: Hansa, rng: Rng, rang: Kjop[] = []) {
    const alle: Kjop[] = ['skip', 'rute', 'last', 'seil', 'kontor'];
    const k = rang.length ? rang[g.kjopTotalt % rang.length] : velgTilfeldig(alle, rng);
    // Er varen utsolgt, tas et skip i stedet
    const hva = g.pris(k) === null ? 'skip' : k;
    if (!g.harRad(hva)) return;
    g.kjop(hva);
    if (!g.velgerKontor) return;
    const b = [...g.byer.values()]
        .filter((x) => g.kanFaKontor(x.id))
        .sort((x, y) => y.onsker.length - x.onsker.length)[0];
    if (b) g.byggKontor(b.id);
}

/** Sett ledige skip der det ligger mest og venter. */
function bemann(g: Hansa) {
    while (g.ledige > 0 && g.ruter.length) {
        const r = [...g.ruter].sort((a, b) => trykk(g, b.stopp, b.id) - trykk(g, a.stopp, a.id))[0];
        if (!g.leggTilSkip(r.id)) return;
    }
}
const trykk = (g: Hansa, stopp: string[], id: number) => {
    const lengde = stopp.slice(1).reduce((s, b, i) => s + g.kart.vei(stopp[i], b).lengde, 0);
    const ko = stopp.reduce((s, b) => s + (g.byer.get(b)?.kai.length ?? 0), 0);
    return (lengde / 200 + ko) / (1 + g.skip.filter((s) => s.rute === id).length);
};

/** Koble en by til nettet på billigste måte, blant byene i `til`. */
function kobleBilligst(g: Hansa, by: string, til: string[]): boolean {
    const mulig: { kost: number; gjor: () => boolean }[] = [];
    for (const m of til) {
        if (m === by) continue;
        const l = g.kart.vei(m, by).lengde;
        if (g.ruter.length < g.maksRuter && g.ledige > 0)
            mulig.push({ kost: l * 0.9, gjor: () => !!g.koble(m, by) });
        for (const r of g.ruter)
            if (!r.stopp.includes(by) && (r.stopp[0] === m || r.stopp[r.stopp.length - 1] === m))
                mulig.push({ kost: l + r.stopp.length * 90, gjor: () => !!g.koble(m, by, r.id) });
    }
    for (const x of mulig.sort((a, b) => a.kost - b.kost)) if (x.gjor()) return true;
    return false;
}

/** Betaler toll så lenge det er penger igjen. */
const betal = (g: Hansa) => g.betalToll(g.sund === 'stengt' && g.mark > 60);

/** Seiler til Hamburg og lar kjerrene ta resten når Øresund stenger. */
function omvei(g: Hansa) {
    if (!g.byer.has('hamburg')) return;
    for (const b of ['bergen', 'brugge', 'london'])
        if (
            g.byer.has(b) &&
            g.ruter.length < g.maksRuter &&
            !g.ruter.some((r) => r.stopp.includes('hamburg') && r.stopp.includes(b))
        ) {
            if (!g.koble('hamburg', b)) continue;
            return;
        }
}

const KJOPSPLAN: Kjop[] = ['skip', 'rute', 'skip', 'last', 'skip', 'seil', 'skip', 'kontor'];

export const HANSA_ROBOTER: Robot<Hansa>[] = [
    { navn: 'passiv', takt: 5, gjor: () => {} },
    {
        navn: 'tilfeldig',
        takt: 2.5,
        gjor: (g, rng) => {
            handle(g, rng);
            const ids = [...g.byer.keys()];
            const a = velgTilfeldig(ids, rng);
            const b = velgTilfeldig(ids, rng);
            const r = g.ruter.length ? velgTilfeldig(g.ruter, rng) : null;
            const x = rng();
            if (r && x < 0.15) g.fjernRute(r.id);
            else if (r && x < 0.4) g.leggTilSkip(r.id);
            else if (r && x < 0.65) g.koble(r.stopp[r.stopp.length - 1], b, r.id);
            else g.koble(a, b);
        },
    },
    // Bygger godt, men bruker aldri pengene
    { navn: 'gjerrig', takt: 1.5, gjor: (g) => planlagt(g) },
    {
        navn: 'nabo', // kobler nærmeste by uansett hva den lager, kjøper bare skip
        takt: 3,
        gjor: (g, rng) => {
            handle(g, rng, ['skip']);
            const ute = [...g.byer.keys()].find((id) => !g.ruter.some((r) => r.stopp.includes(id)));
            if (ute) kobleBilligst(g, ute, [...g.byer.keys()]);
            else if (g.ruter.length) g.leggTilSkip(g.ruter[0].id);
        },
    },
    {
        navn: 'middels', // ser hva som mangler og handler på måfå, men er treg
        takt: 6,
        gjor: (g, rng) => {
            handle(g, rng);
            betal(g);
            g.jag();
            g.kjopKorn();
            seende(g);
        },
    },
    {
        navn: 'sein', // som middels, men bruker ti sekunder på hvert grep
        takt: 10,
        gjor: (g, rng) => {
            handle(g, rng, ['skip', 'rute', 'skip']);
            betal(g);
            g.jag();
            g.kjopKorn();
            seende(g);
        },
    },
    {
        navn: 'seende',
        takt: 1.5,
        gjor: (g, rng) => {
            handle(g, rng, KJOPSPLAN);
            betal(g);
            g.jag();
            g.kjopKorn();
            planlagt(g);
        },
    },
    {
        navn: 'omvei', // som seende, men bygger over Hamburg i stedet for å betale
        takt: 1.5,
        gjor: (g, rng) => {
            handle(g, rng, KJOPSPLAN);
            omvei(g);
            g.jag();
            g.kjopKorn();
            planlagt(g);
        },
    },
    {
        navn: 'uforberedt', // som omvei, men kjøper ikke korn før uåret
        plan: 0,
        gjor: (g, rng) => {
            handle(g, rng, KJOPSPLAN);
            omvei(g);
            g.jag();
            planlagt(g);
        },
        takt: 1.5,
    },
    {
        navn: 'ranet', // som omvei, men lar sjørøverne holde på
        plan: 3,
        takt: 1.5,
        gjor: (g, rng) => {
            handle(g, rng, KJOPSPLAN);
            omvei(g);
            planlagt(g);
        },
    },
    {
        navn: 'ignorerer', // som seende, men gjør ingenting med hendelsene
        takt: 1.5,
        gjor: (g, rng) => {
            handle(g, rng, KJOPSPLAN);
            planlagt(g);
        },
    },
];

/** Korte ruter som møtes i knutepunkter: slik en elev som har skjønt spillet, ville bygd. */
const PLAN = [
    ['danzig', 'lubeck', 'skanor', 'bergen'],
    ['bergen', 'brugge', 'london'],
    ['lubeck', 'danzig', 'reval', 'novgorod'],
    ['danzig', 'brugge'],
    ['brugge', 'novgorod'],
    ['lubeck', 'brugge', 'london'],
    ['danzig', 'bergen'],
];

/** Hvilken rute som hører til hver linje i planen, så andre ruter ikke forveksles med den. */
const bygd = new WeakMap<Hansa, Map<number, number>>();

function planlagt(g: Hansa) {
    const mine = bygd.get(g) ?? new Map<number, number>();
    bygd.set(g, mine);
    for (let i = 0; i < PLAN.length; i++) {
        const maal = PLAN[i].filter((b) => g.byer.has(b));
        const r = g.ruter.find((x) => x.id === mine.get(i));
        if (!r) {
            if (i > mine.size || maal.length < 2) continue;
            if (g.ledige < 1) {
                const rik = g.ruter.find((x) => g.skip.filter((s) => s.rute === x.id).length > 2);
                if (rik && g.ruter.length < g.maksRuter) g.fjernSkip(rik.id);
            }
            const ny = g.ledige > 0 ? g.koble(maal[0], maal[maal.length - 1]) : null;
            if (ny) return void mine.set(i, ny.id);
            continue;
        }
        const mangler = maal.find((b) => !r.stopp.includes(b));
        if (!mangler) continue;
        const plass = maal.indexOf(mangler);
        const foran = maal[plass - 1];
        if (plass > 0 && plass < maal.length - 1) g.settInn(r.id, r.stopp.indexOf(foran), mangler);
        else g.koble(plass ? foran : maal[1], mangler, r.id);
        return;
    }
    bemann(g);
}

function seende(g: Hansa) {
    const byer = [...g.byer.values()].sort((a, b) => b.onsker.length - a.onsker.length);
    for (const b of byer) {
        const o = b.onsker.find((x) => !x.pakke);
        if (!o) continue;
        const kilder = [...g.byer.keys()].filter((id) => g.har(id, o.vare));
        // Alt som alt henger sammen med en kilde, duger like godt
        const nett = new Set(kilder);
        for (let i = 0; i < 6; i++)
            for (const r of g.ruter)
                if (r.stopp.some((s) => nett.has(s))) r.stopp.forEach((s) => nett.add(s));
        if (kobleBilligst(g, b.id, [...nett])) return;
        for (const k of kilder) if (kobleBilligst(g, k, [b.id])) return;
    }
    bemann(g);
}

export const PEST_ROBOTER: Robot<Pest>[] = [
    { navn: 'passiv', takt: 5, gjor: () => {} },
    {
        navn: 'tilfeldig',
        takt: 2,
        gjor: (g, rng) => void g.veksle(velgTilfeldig([...g.byer.keys()], rng)),
    },
    {
        navn: 'stengOgGlem', // stenger de første og åpner aldri
        takt: 2,
        gjor: (g) => {
            if (g.ledige < 1) return;
            const b = [...g.byer.values()].find((x) => !x.stengt && x.tilstand !== 'over');
            if (b) g.veksle(b.id);
        },
    },
    { navn: 'bareSyke', takt: 3, gjor: (g) => vokt(g, false) },
    { navn: 'middels', takt: 5, gjor: (g) => vokt(g, true) },
    { navn: 'seende', takt: 1.5, gjor: (g) => vokt(g, true) },
];

/** Steng de syke havnene, og åpne igjen når pesten er over eller maten tar slutt. */
function vokt(g: Pest, framsynt: boolean) {
    for (const b of g.byer.values())
        if (
            b.stengt &&
            (b.tilstand === 'over' || (b.tilstand === 'frisk' && (b.mat < 0.12 || !truet(g, b.id))))
        ) {
            g.veksle(b.id);
            return;
        }
    const syk = [...g.byer.values()].find((b) => b.tilstand === 'syk' && !b.stengt && b.tid > 5);
    const utsatt = framsynt
        ? [...g.byer.values()].find((b) => !b.stengt && b.mat > 0.3 && truet(g, b.id))
        : null;
    if (g.ledige > 0) {
        const b = utsatt ?? syk;
        if (b) g.veksle(b.id);
    }
}

const truet = (g: Pest, id: string) =>
    g.byer.get(id)!.tilstand === 'frisk' &&
    (g.skip.some((s) => s.kai <= 0 && s.smitte > 0 && s.til === id) ||
        g.galeier.some((x) => x.til === id));
