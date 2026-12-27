// Robotene som sjekker at kapitlene er mulige, men ikke gratis. Brukes av scripts/nettverk-sim.mts.
import { type Rng } from './felles';
import { BYDATA, type Belonning, type Hansa } from './hansa';
import { type Pest } from './pest';

export interface Robot<T> {
    navn: string;
    /** Sekunder mellom hvert grep. */
    takt: number;
    gjor: (g: T, rng: Rng) => void;
}

const velgTilfeldig = <T>(a: T[], rng: Rng) => a[Math.floor(rng() * a.length)];

function svarPaaValg(g: Hansa, rang: Belonning[], rng: Rng): boolean {
    if (g.tilbud) {
        const valg = rang.length
            ? [...g.tilbud].sort((a, b) => rang.indexOf(a) - rang.indexOf(b))[0]
            : velgTilfeldig(g.tilbud, rng);
        g.velg(valg);
        return true;
    }
    if (g.velgerKontor) {
        const b = [...g.byer.values()]
            .filter((x) => g.kanFaKontor(x.id))
            .sort((a, c) => c.onsker.length - a.onsker.length)[0];
        if (b) g.byggKontor(b.id);
        return true;
    }
    return false;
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

export const HANSA_ROBOTER: Robot<Hansa>[] = [
    { navn: 'passiv', takt: 5, gjor: (g, rng) => void svarPaaValg(g, [], rng) },
    {
        navn: 'startOgSlutt', // lager den første ruta og gjør ingenting mer
        takt: 2,
        gjor: (g, rng) => {
            if (!svarPaaValg(g, [], rng) && !g.ruter.length) g.koble('danzig', 'bergen');
        },
    },
    {
        navn: 'tilfeldig',
        takt: 2.5,
        gjor: (g, rng) => {
            if (svarPaaValg(g, [], rng)) return;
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
    {
        navn: 'nabo', // kobler nærmeste by uansett hva den lager, glemmer skipene
        takt: 3,
        gjor: (g, rng) => {
            if (svarPaaValg(g, [], rng)) return;
            const ute = [...g.byer.keys()].find((id) => !g.ruter.some((r) => r.stopp.includes(id)));
            if (ute) kobleBilligst(g, ute, [...g.byer.keys()]);
        },
    },
    {
        navn: 'middels', // ser hva som mangler, men er treg
        takt: 6,
        gjor: (g, rng) => seende(g, rng, []),
    },
    { navn: 'seende', takt: 1.5, gjor: planlagt },
];

/** Korte ruter som møtes i knutepunkter: slik en elev som har skjønt spillet, ville bygd. */
const PLAN = [
    ['danzig', 'lubeck', 'skanor', 'bergen'],
    ['bergen', 'brugge', 'london'],
    ['lubeck', 'danzig', 'reval', 'novgorod'],
    ['danzig', 'brugge'],
];

function planlagt(g: Hansa, rng: Rng) {
    if (svarPaaValg(g, ['rute', 'skip', 'last', 'kontor'], rng)) return;
    for (let i = 0; i < PLAN.length; i++) {
        const maal = PLAN[i].filter((b) => g.byer.has(b));
        const r = g.ruter.find((x) => x.id === i);
        if (!r) {
            if (i > g.ruter.length || maal.length < 2) continue;
            if (g.ledige < 1) {
                const rik = g.ruter.find((x) => g.skip.filter((s) => s.rute === x.id).length > 2);
                if (rik && g.ruter.length < g.maksRuter) g.fjernSkip(rik.id);
            }
            if (g.ledige > 0 && g.koble(maal[0], maal[maal.length - 1])) return;
            continue;
        }
        const mangler = maal.find((b) => !r.stopp.includes(b));
        if (!mangler) continue;
        const plass = maal.indexOf(mangler);
        const foran = maal[plass - 1];
        if (plass > 0 && plass < maal.length - 1) g.settInn(i, r.stopp.indexOf(foran), mangler);
        else g.koble(plass ? foran : maal[1], mangler, i);
        return;
    }
    bemann(g);
}

function seende(g: Hansa, rng: Rng, rang: Belonning[]) {
    if (svarPaaValg(g, rang, rng)) return;
    const byer = [...g.byer.values()].sort((a, b) => b.onsker.length - a.onsker.length);
    for (const b of byer) {
        const o = b.onsker.find((x) => !x.pakke);
        if (!o) continue;
        const kilder = [...g.byer.keys()].filter((id) => BYDATA[id].lager === o.vare);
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
