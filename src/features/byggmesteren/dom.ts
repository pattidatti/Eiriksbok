// Dommen etter et forsøk. Fysikken har alt avgjort: her finner vi bare ut hvor det begynte, og
// setter ord på det.

import type { Brett } from './brett';
import { loddrett, toppVed } from './geometri';
import type { Sim, Svikt } from './sim';
import type { Del, Punkt } from './typer';

export interface Dom {
    klart: boolean;
    tekst: string;
    /** Et råd, når det ikke er opplagt hva eleven kan prøve. */
    raad?: string;
    sted?: Punkt;
    /** Retningen steinen ble skjøvet. */
    pil?: Punkt;
}

/** Prøver på undersiden av rommet: hvor mangler det tak? Gir x-ene som er åpne. */
export const hull = (polyer: Punkt[][], brett: Brett): number[] => {
    if (!brett.dekk) return [];
    const { x0, x1, y } = brett.dekk;
    const ut: number[] = [];
    for (let x = x0 + 0.1; x < x1; x += 0.2) {
        if (!polyer.some((p) => (toppVed(p, x) ?? -Infinity) > y)) ut.push(x);
    }
    return ut;
};

const utenFeste = (s: Sim, v: Svikt | undefined) => {
    for (const d of s.deler) {
        const egne = s.klosser.flatMap((k, i) => (k.del === d.id ? [i] : []));
        for (const i of [egne[0], egne[egne.length - 1]]) {
            const holdt = s.fuger.some((f) => f.slag !== 'indre' && (f.a === i || f.b === i));
            if (holdt) continue;
            const k = s.klosser[i];
            // Toppen av en pilar kan godt være fri. Det gjelder ender som henger.
            const andreEnde = s.klosser[i === egne[0] ? egne[egne.length - 1] : egne[0]];
            if (loddrett(d) && k.y0 > andreEnde.y0) continue;
            if (!v || v.fuge.del === d.id) return { x: k.x0, y: k.y0 };
        }
    }
    return null;
};

/** Veggen ga seg utover. Var det fordi ingen støttet den, eller fordi støtten ga etter? */
const omStotten = (s: Sim, vegg: Del): Pick<Dom, 'tekst' | 'raad'> => {
    const side = Math.sign(vegg.a.x);
    const ytterst = Math.abs(vegg.a.x) + 0.2;
    const utenfor = s.deler.filter(
        (d) => [d.a, d.b].every((p) => p.x * side > ytterst - (d === vegg ? 9 : 0)) && d !== vegg
    );
    const hoyde = Math.max(vegg.a.y, vegg.b.y);
    let treff = -1;
    let holder: Del | undefined;
    for (const f of s.fuger) {
        const [a, b] = [s.klosser[f.a], s.klosser[f.b]];
        const annen = a.del === vegg.id ? b : b.del === vegg.id ? a : null;
        const d = annen && utenfor.find((k) => k.id === annen.del);
        if (d && annen.y0 > treff) {
            treff = annen.y0;
            holder = d;
        }
    }
    if (!holder) {
        if (utenfor.some((d) => !d.laast)) {
            return {
                tekst: 'Støtten rørte ikke veggen, så den holdt ikke imot.',
                raad: 'Bygg støtten helt inntil veggen.',
            };
        }
        // Stein oppå veggen. Den kan være det som veltet først, og er da selv `vegg` her.
        const oppaa = s.deler.some(
            (d) =>
                !d.t0 &&
                loddrett(d) &&
                Math.abs(d.a.x - vegg.a.x) < 0.3 &&
                Math.min(d.a.y, d.b.y) > 0.5
        );
        if (oppaa) {
            return {
                tekst: 'Det var ikke tungt nok oppå, så veggen ble skjøvet utover.',
                raad: 'Bygg høyere, så blir det tyngre.',
            };
        }
        if (vegg.t > (vegg.t0 ?? vegg.t)) {
            return {
                tekst: 'Veggen var fortsatt for tynn til å stå imot skyvet fra buen.',
                raad: 'Prøv en støtte på utsiden i stedet.',
            };
        }
        return {
            tekst: 'Buen skjøv veggen utover, og ingenting holdt imot.',
            raad: 'Bygg noe på utsiden som skyver tilbake.',
        };
    }
    if (treff < hoyde * 0.7) {
        return {
            tekst: 'Støtten traff for lavt. Veggen ga seg over den.',
            raad: 'La støtten treffe nær toppen av veggen.',
        };
    }
    const knekk = s.svikt.find(
        (k) => k.tid <= s.ras! && utenfor.some((d) => d.id === k.fuge.del) && k.fuge.slag !== 'side'
    );
    const del = utenfor.find((d) => d.id === knekk?.fuge.del);
    if (del && loddrett(del)) {
        return {
            tekst: 'Pilaren ga etter for skyvet.',
            raad: 'Gjør den bredere, eller sett den lenger ut.',
        };
    }
    if (del && knekk && knekk.fuge.slag === 'indre') {
        return knekk.art === 'under'
            ? {
                  tekst: 'Støtten ble for svak og sprakk på undersiden.',
                  raad: 'Bøy støtten litt mer oppover.',
              }
            : {
                  tekst: 'Støtten bulte oppover og ga etter.',
                  raad: 'Bøy støtten litt mindre, eller gjør den tykkere.',
              };
    }
    return {
        tekst: 'Støtten holdt imot, men den var for svak.',
        raad: loddrett(holder)
            ? 'Gjør pilaren bredere.'
            : 'Gjør støtten tykkere, eller buen høyere.',
    };
};

const hvorfor = (s: Sim): Omit<Dom, 'klart'> => {
    const v = s.svikt.find((k) => k.tid <= (s.ras ?? 0)) ?? s.svikt[0];
    const loest = utenFeste(s, v);
    if (loest)
        return { tekst: 'Enden hang løst i lufta og hadde ingenting å hvile på.', sted: loest };
    if (!v) return { tekst: 'Steinene hadde ikke noe å hvile på.' };

    // Har en vegg eller pilar flyttet seg til siden før noe annet røk?
    let verst: { sted: Punkt; dx: number; vegg: Del } | null = null;
    for (const d of s.deler) {
        const f = v.flytt.get(d.id)!;
        if (!loddrett(d)) continue;
        const nede = d.a.y < d.b.y;
        const topp = nede ? f.b : f.a;
        if (Math.abs(topp.x) > 0.02 && Math.abs(topp.x) > Math.abs(verst?.dx ?? 0)) {
            verst = { sted: nede ? d.b : d.a, dx: topp.x, vegg: d };
        }
    }
    const del = s.deler.find((d) => d.id === v.fuge.del)!;
    const last = s.laster.some(
        (l) => (l.slag === 'okse' && l.start < v.tid) || (l.landet > 0 && l.landet < v.tid)
    );
    const buer = s.deler.some((d) => !loddrett(d));
    if (last && !buer) {
        return {
            tekst: 'Søyla sto skjevt, så lasten veltet den.',
            raad: 'Bygg den rett opp under steinen.',
            sted: v.sted,
        };
    }
    const lengde = Math.hypot(del.b.x - del.a.x, del.b.y - del.a.y);
    const rett = !loddrett(del) && Math.abs(del.bue) < 0.04 * lengde;

    if (rett && v.art !== 'gli' && !(verst && Math.abs(verst.dx) > 0.1)) {
        return {
            tekst: 'Steinen ble strukket på undersiden og sprakk. Stein tåler nesten ikke strekk.',
            raad: 'Dra midten opp til en bue.',
            sted: v.sted,
        };
    }
    if (verst) {
        const pil = { x: Math.sign(verst.dx), y: 0 };
        const utover = pil.x === Math.sign(verst.sted.x);
        return utover
            ? {
                  ...omStotten(s, verst.vegg),
                  sted: verst.sted,
                  pil,
              }
            : {
                  tekst: 'Støtten skjøv hardere enn taket, så veggen ble presset innover.',
                  raad: 'Gjør støtten tynnere, eller sett den nærmere veggen.',
                  sted: verst.sted,
                  pil,
              };
    }
    if (loddrett(del)) {
        return {
            tekst: 'Skyvet fra siden var for sterkt for veggen, så den brakk.',
            raad: 'Støtt veggen der buen treffer den.',
            sted: v.sted,
        };
    }
    if (v.art === 'gli') {
        return { tekst: 'Steinen skled fordi den ikke hadde godt feste.', sted: v.sted };
    }
    if (last) {
        return {
            tekst: 'Lasten trykket buen ut av form, og den åpnet seg.',
            raad: 'Prøv en tykkere eller lavere bue.',
            sted: v.sted,
        };
    }
    return {
        tekst: 'Kraften gikk ut av steinen her, så buen åpnet seg.',
        raad: 'Gjør buen tykkere, eller endre fasongen.',
        sted: v.sted,
    };
};

export const dom = (s: Sim, brett: Brett): Dom => {
    if (s.ras !== null) return { klart: false, ...hvorfor(s) };
    if (s.laster.some((l) => l.tilstand === 'falt')) {
        return {
            klart: false,
            tekst: brett.vei
                ? 'Steinen står, men det er ingen vei over elva.'
                : 'Den tunge steinen falt. Ingenting holdt den oppe.',
        };
    }
    const apne = hull(
        s.klosser.filter((k) => k.del >= 0).map((k) => k.poly),
        brett
    );
    if (apne.length) {
        return {
            klart: false,
            tekst: 'Det står, men taket dekker ikke hele rommet.',
            sted: { x: apne[Math.floor(apne.length / 2)], y: brett.dekk!.y + 0.5 },
        };
    }
    return { klart: true, tekst: brett.funn };
};
