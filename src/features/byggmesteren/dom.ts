// Dommen etter et forsøk. Fysikken har alt avgjort: her finner vi bare ut hvor det begynte, og
// setter ord på det.

import type { Brett } from './brett';
import { loddrett, toppVed } from './geometri';
import type { Sim, Svikt } from './sim';
import type { Punkt } from './typer';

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

const hvorfor = (s: Sim): Omit<Dom, 'klart'> => {
    const v = s.svikt.find((k) => k.tid <= (s.ras ?? 0)) ?? s.svikt[0];
    const loest = utenFeste(s, v);
    if (loest)
        return { tekst: 'Enden hang løst i lufta og hadde ingenting å hvile på.', sted: loest };
    if (!v) return { tekst: 'Steinene hadde ikke noe å hvile på.' };

    // Har en vegg eller pilar flyttet seg til siden før noe annet røk?
    let verst: { sted: Punkt; dx: number } | null = null;
    for (const d of s.deler) {
        const f = v.flytt.get(d.id)!;
        if (!loddrett(d)) continue;
        const nede = d.a.y < d.b.y;
        const topp = nede ? f.b : f.a;
        if (Math.abs(topp.x) > 0.02 && Math.abs(topp.x) > Math.abs(verst?.dx ?? 0)) {
            verst = { sted: nede ? d.b : d.a, dx: topp.x };
        }
    }
    const del = s.deler.find((d) => d.id === v.fuge.del)!;
    const okse = s.laster.some((l) => l.slag === 'okse' && l.start < v.tid);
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
                  tekst: 'Buen skjøv veggene utover, og ingenting holdt godt nok imot.',
                  raad: 'Sett noe på utsiden som skyver tilbake.',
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
    if (okse) {
        return {
            tekst: 'Oksen trykket buen ut av form, og den åpnet seg.',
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
        return { klart: false, tekst: 'Steinen står, men det er ingen vei over elva.' };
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
    return { klart: true, tekst: brett.klart };
};
