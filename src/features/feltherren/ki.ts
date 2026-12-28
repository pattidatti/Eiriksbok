// Fiendens hode. Tre planer:
//   angrip   går fram i rekke, ryttere leter etter en side eller en rygg å ta
//   kolonne  som angrip, men venter ikke på hverandre (over ei bru)
//   marsj    går videre til noen er tett på. Så tar det tid før alle bak skjønner det
//   hold     står i stillingen, men lar seg lokke ut når noen løper fra dem

import { giOrdre, kampklar, type Slag } from './sim';
import { avstand, klem, naermesteFrie } from './terreng';
import { REKKEVIDDE } from './enheter';
import type { Enhet, Plan, Side } from './typer';

const naermest = (e: Enhet, blant: Enhet[], straff: (t: Enhet) => number = () => 0) => {
    let best: Enhet | undefined;
    let lavest = Infinity;
    for (const t of blant) {
        const pris = avstand(e, t) + straff(t);
        if (pris < lavest) {
            lavest = pris;
            best = t;
        }
    }
    return best;
};

const angripMaal = (slag: Slag, e: Enhet, t: Enhet) => {
    if (e.ordre.slag === 'angrip' && e.ordre.id === t.id) return;
    giOrdre(slag, e, { slag: 'angrip', id: t.id });
};

const stopp = (slag: Slag, e: Enhet) => {
    if (e.ordre.slag !== 'staa') giOrdre(slag, e, { slag: 'staa' });
};

const rytter = (slag: Slag, e: Enhet, fiender: Enhet[]) => {
    const t = naermest(e, fiender, (f) => {
        let straff = 0;
        if (f.type === 'bue') straff -= 220;
        if (f.tilstand === 'kamp') straff -= 160;
        if (f.type === 'spyd') straff += f.tilstand === 'kamp' ? 60 : 420;
        return straff;
    });
    if (!t) return stopp(slag, e);
    // Ri rundt og ta dem i ryggen når de er opptatt framme.
    if (t.tilstand === 'kamp' || t.type === 'spyd') {
        const bak = naermesteFrie(slag.kart, {
            x: t.x - Math.cos(t.retning) * 95,
            y: t.y - Math.sin(t.retning) * 95,
        });
        const iRygg = Math.cos(t.retning) * (e.x - t.x) + Math.sin(t.retning) * (e.y - t.y) < -20;
        if (!iRygg && avstand(e, bak) > 30) {
            giOrdre(slag, e, { slag: 'gaa', ...bak });
            return;
        }
    }
    angripMaal(slag, e, t);
};

const bueskytter = (slag: Slag, e: Enhet, fiender: Enhet[], fram: number) => {
    const t = naermest(e, fiender);
    if (!t) return stopp(slag, e);
    const d = avstand(e, t);
    if (e.piler <= 0) return angripMaal(slag, e, t);
    if (d < 85 && t.tilstand !== 'kamp' && t.type !== 'rytter') {
        giOrdre(slag, e, {
            slag: 'gaa',
            ...naermesteFrie(slag.kart, { x: e.x - fram * 90, y: e.y }),
        });
    } else if (d < REKKEVIDDE * 0.92) {
        // Alle i nærheten kan være opptatt i nærkamp. Da venter de.
        stopp(slag, e);
    } else angripMaal(slag, e, t);
};

const angrip = (slag: Slag, egne: Enhet[], fiender: Enhet[], fram: number, iRekke: boolean) => {
    const fot = egne.filter((e) => e.type === 'spyd' || e.type === 'sverd');
    const snitt = fot.reduce((s, e) => s + e.x * fram, 0) / Math.max(1, fot.length);
    for (const e of egne) {
        if (e.tilstand === 'kamp') {
            if (e.ordre.slag === 'gaa') stopp(slag, e);
            continue;
        }
        if (e.type === 'rytter') {
            // Rytterne venter litt, så fotfolket får bundet fienden først.
            const ventPaa = iRekke && slag.tid < 9 && fiender.every((f) => avstand(e, f) > 260);
            if (!ventPaa) rytter(slag, e, fiender);
            continue;
        }
        if (e.type === 'bue') {
            bueskytter(slag, e, fiender, fram);
            continue;
        }
        // Fotfolk holder sin egen bane og løper ikke etter ryttere de aldri når igjen.
        const t = naermest(e, fiender, (f) => {
            const langtUnna = f.type === 'rytter' && avstand(e, f) > 110;
            return Math.abs(f.y - e.y) * 1.4 + (langtUnna ? 500 : 0);
        });
        if (!t) {
            stopp(slag, e);
            continue;
        }
        const foran = e.x * fram - snitt;
        if (iRekke && foran > 45 && avstand(e, t) > 150) stopp(slag, e);
        else angripMaal(slag, e, t);
    }
};

/** Så langt går de som holder stillingen, for å hjelpe en av sine. */
const NABO = 90;

const hold = (slag: Slag, egne: Enhet[], fiender: Enhet[], side: Side) => {
    for (const e of egne) {
        if (e.tilstand === 'kamp') continue;
        if (e.jagerTil > slag.tid) continue;
        if (e.jagerTil > 0) {
            // Jakta er over. Tilbake på plass.
            e.jagerTil = 0;
            e.jagerPause = slag.tid + 14;
            giOrdre(slag, e, { slag: 'gaa', ...e.post });
            continue;
        }
        if (e.type === 'rytter') {
            const t = naermest(e, fiender);
            if (t && avstand(e, t) < 190) angripMaal(slag, e, t);
            else if (avstand(e, e.post) > 20) giOrdre(slag, e, { slag: 'gaa', ...e.post });
            continue;
        }
        // Slåss naboen, hjelper de til uten å gå langt fra plassen sin.
        const nabo =
            e.type !== 'bue' &&
            avstand(e, e.post) < NABO &&
            naermest(
                e,
                fiender.filter((f) => f.tilstand === 'kamp' && avstand(e, f) < NABO)
            );
        if (nabo) {
            angripMaal(slag, e, nabo);
            continue;
        }
        // Noen som nettopp sloss mot dem, løper. Fristelsen blir for stor.
        const flyktende = fiender.find((f) => {
            const sist = slag.kontakter.get(Math.min(e.id, f.id) * 1000 + Math.max(e.id, f.id));
            return (
                sist !== undefined &&
                slag.tid - sist < 3 &&
                f.tilstand === 'marsj' &&
                f.ordre.slag === 'gaa' &&
                avstand(e, f) < 150
            );
        });
        if (flyktende && e.type !== 'bue' && slag.tid > e.jagerPause) {
            if (slag.tilfeldig() < 0.75) {
                e.jagerTil = slag.tid + 8;
                angripMaal(slag, e, flyktende);
                slag.regnskap[side === 0 ? 1 : 0].lokket.add(e.id);
                slag.hendelser.push({ slag: 'lokket', id: e.id, tid: slag.tid });
            } else e.jagerPause = slag.tid + 5;
            continue;
        }
        if (e.ordre.slag === 'angrip') giOrdre(slag, e, { slag: 'gaa', ...e.post });
        else if (e.ordre.slag === 'staa' && avstand(e, e.post) > 45) {
            giOrdre(slag, e, { slag: 'gaa', ...e.post });
        }
    }
};

/** Så nær må noen være før en hær på marsj reagerer. */
const SER_FAREN = 130;

/** Avdelingene som har skjønt at de er i et bakhold. De andre går eller står i kø. */
const vaakne = (slag: Slag, egne: Enhet[], fiender: Enhet[], fram: number) => {
    // Står hæren åpenlyst når de kommer, blir det et vanlig slag.
    if (!slag.oppdaget && slag.tid < 1) {
        const deres = slag.enheter.filter((e) => e.side !== egne[0].side).length;
        if (fiender.length > deres / 3) {
            slag.oppdaget = { x: 0, y: 0, tid: -99 };
            slag.hendelser.push({ slag: 'sett', id: egne[0].id, tid: slag.tid });
        }
    }
    if (!slag.oppdaget) {
        const e = egne.find(
            (a) => a.tilstand === 'kamp' || fiender.some((f) => avstand(a, f) < SER_FAREN)
        );
        if (e) slag.oppdaget = { x: e.x, y: e.y, tid: slag.tid };
    }
    const { oppdaget } = slag;
    if (oppdaget)
        return egne.filter((e) => {
            const klar =
                oppdaget.tid < 0 || slag.tid > oppdaget.tid + 6 + avstand(e, oppdaget) / 30;
            e.overrumplet = !klar;
            if (!klar && e.tilstand !== 'kamp') stopp(slag, e);
            return klar;
        });
    for (const e of egne)
        if (e.ordre.slag === 'staa' && (fram < 0 ? e.x > 90 : e.x < 1110))
            giOrdre(slag, e, { slag: 'gaa', x: klem(e.x + fram * 1100, 60, 1140), y: e.y }, 22);
    return [];
};

export const tenk = (slag: Slag, side: Side, plan: Plan) => {
    if (plan === 'ingen') return;
    const egne = slag.enheter.filter((e) => e.side === side && kampklar(e));
    const fiender = slag.enheter.filter((e) => e.side !== side && kampklar(e) && !e.skjult);
    const fram = side === 0 ? 1 : -1;
    const klare = plan === 'marsj' ? vaakne(slag, egne, fiender, fram) : egne;
    if (!fiender.length) {
        // Ingen å se: gå forsiktig fram mot der de må være.
        if (plan === 'hold') return;
        for (const e of klare) {
            if (e.ordre.slag !== 'staa') continue;
            const x = klem(e.x + fram * 120, 60, 1140);
            giOrdre(slag, e, { slag: 'gaa', x, y: e.y });
        }
        return;
    }
    if (plan === 'hold') hold(slag, egne, fiender, side);
    else angrip(slag, klare, fiender, fram, plan === 'angrip');
};
