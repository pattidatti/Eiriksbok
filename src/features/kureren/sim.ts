// Reglene i Kureren. Ingen tegning og ingen tilfeldigheter: samme trykk gir samme natt.

import {
    erHus,
    erPortrom,
    erSkygge,
    FASTE_RUNDER,
    finnSted,
    finnVei,
    friSikt,
    HJEM,
    HJEMMEVAKTER,
    STEDER,
    straale,
    TRYKKERI,
    type Punkt,
    type StedId,
} from './kart';

export const TALL = {
    gaa: 2.6,
    lop: 4.7,
    vaktGaa: 1.7,
    vaktSjekk: 2.4,
    vaktJakt: 4.1,
    /** Hvor langt en vakt ser: i månelys, i skygge og inn i et portrom. */
    synLys: 7.5,
    synSkygge: 4,
    synPortrom: 1.3,
    /** Halve bredden på synsfeltet, i radianer. */
    synVinkel: 0.55,
    lopLyd: 4.5,
    steinLyd: 7,
    steinKast: 6,
    steiner: 3,
    /** Så lenge må eleven stå stille ved en dør. */
    vedDor: 1,
    fanget: 0.7,
};

export const STEG = 1 / 30;

export type VaktTilstand = 'rolig' | 'sjekker' | 'jakter' | 'leter';

export interface Vakt extends Punkt {
    vinkel: number;
    runde: Punkt[];
    neste: number;
    tilstand: VaktTilstand;
    /** 0 er rolig, 1 er helt sikker. */
    mistanke: number;
    maal: Punkt | null;
    vei: Punkt[];
    vent: number;
    sidenSett: number;
}

export interface Kommando {
    dx: number;
    dy: number;
    lop: boolean;
    stein?: boolean;
}

export type Hendelse =
    | { type: 'lyd'; x: number; y: number; radius: number; stein: boolean }
    | { type: 'hm' | 'oppdaget' | 'mistet'; x: number; y: number }
    | { type: 'hentet' | 'fanget' }
    | { type: 'levert'; sted: StedId };

export interface Natt {
    tid: number;
    spiller: Punkt & { vinkel: number; lop: boolean };
    vakter: Vakt[];
    pakke: boolean;
    steiner: number;
    /** 0 til 1 mens eleven står ved en dør. */
    dorTid: number;
    lydTid: number;
    slutt: 'fanget' | 'levert' | null;
    levertTil: StedId | null;
    hendelser: Hendelse[];
}

/** Det som følger med fra natt til natt. */
export interface Nett {
    /** Hvor pakken ble levert hver natt, eldste først. */
    levert: StedId[];
}

export const ANTALL_NETTER = 3;

/** De som har sett ansiktet ditt, og derfor kan røpe deg. */
export const kjennerDeg = (nett: Nett) =>
    STEDER.filter((s) => s.serDeg && nett.levert.includes(s.id));

/** Den tredje dagen blir noen tatt. Har personen sett deg, leter vaktene der du bor. */
export const roptAv = (nett: Nett) =>
    nett.levert.length === ANTALL_NETTER - 1 ? (kjennerDeg(nett)[0] ?? null) : null;

const lagVakt = (runde: Punkt[]): Vakt => ({
    x: runde[0].x,
    y: runde[0].y,
    vinkel: Math.atan2(runde[1].y - runde[0].y, runde[1].x - runde[0].x),
    runde,
    neste: 1,
    tilstand: 'rolig',
    mistanke: 0,
    maal: null,
    vei: [],
    vent: 0,
    sidenSett: 99,
});

export const lagNatt = (nett: Nett): Natt => {
    const runder = [...FASTE_RUNDER];
    const sist = nett.levert.at(-1);
    // Én vakt for hver gang stedet er brukt. De går mot hverandre.
    nett.levert
        .filter((id) => id === sist)
        .forEach((id, i) => {
            const { post } = finnSted(id);
            runder.push(i % 2 ? [...post].reverse() : post);
        });
    if (roptAv(nett)) runder.push(...HJEMMEVAKTER);
    return {
        tid: 0,
        spiller: { ...HJEM, vinkel: 0, lop: false },
        vakter: runder.map(lagVakt),
        pakke: false,
        steiner: TALL.steiner,
        dorTid: 0,
        lydTid: 0,
        slutt: null,
        levertTil: null,
        hendelser: [],
    };
};

const avstand = (a: Punkt, b: Punkt) => Math.hypot(a.x - b.x, a.y - b.y);
const vinkelDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export const synslengde = (p: Punkt) =>
    erPortrom(p.x, p.y) ? TALL.synPortrom : erSkygge(p.x, p.y) ? TALL.synSkygge : TALL.synLys;

/** Ser vakta dette punktet? `ekstra` gjør synet lengre, så robotene kan planlegge med god margin. */
export const kanSe = (v: Punkt & { vinkel: number }, p: Punkt, ekstra = 0) => {
    const d = avstand(v, p);
    if (d < 0.9 + ekstra) return friSikt(v, p);
    if (d > synslengde(p) + ekstra) return false;
    const skjevt = Math.abs(vinkelDiff(Math.atan2(p.y - v.y, p.x - v.x), v.vinkel));
    return skjevt < TALL.synVinkel + ekstra * 0.15 && friSikt(v, p);
};

const send = (v: Vakt, tilstand: VaktTilstand, maal: Punkt) => {
    v.tilstand = tilstand;
    if (
        !v.maal ||
        Math.floor(v.maal.x) !== Math.floor(maal.x) ||
        Math.floor(v.maal.y) !== Math.floor(maal.y)
    )
        v.vei = finnVei(v, maal);
    v.maal = { x: maal.x, y: maal.y };
};

const lagLyd = (n: Natt, p: Punkt, radius: number, stein: boolean) => {
    n.hendelser.push({ type: 'lyd', x: p.x, y: p.y, radius, stein });
    for (const v of n.vakter) {
        if (v.tilstand === 'jakter' || avstand(v, p) > radius) continue;
        if (v.tilstand === 'rolig') n.hendelser.push({ type: 'hm', x: v.x, y: v.y });
        v.vent = 0.35;
        send(v, 'sjekker', p);
    }
};

/** Går langs veien. Gir sant når vakta er framme. */
const gaaVei = (v: Vakt, fart: number, dt: number) => {
    const p = v.vei[0];
    if (!p) return true;
    const d = avstand(v, p);
    const retning = Math.atan2(p.y - v.y, p.x - v.x);
    const skjevt = vinkelDiff(retning, v.vinkel);
    v.vinkel += Math.sign(skjevt) * Math.min(Math.abs(skjevt), 6 * dt);
    const lengde = Math.min(d, fart * dt);
    if (d > 0) {
        v.x += ((p.x - v.x) / d) * lengde;
        v.y += ((p.y - v.y) / d) * lengde;
    }
    if (d - lengde < 0.02) v.vei.shift();
    return v.vei.length === 0;
};

export const stegVakt = (n: Natt, v: Vakt, dt: number, usynlig = false) => {
    const s = n.spiller;
    const ser = !usynlig && kanSe(v, s);
    v.sidenSett = ser ? 0 : v.sidenSett + dt;
    if (ser) {
        const naer = avstand(v, s) / TALL.synLys;
        v.mistanke = Math.min(1, v.mistanke + dt / (0.22 + naer * 1.1));
    } else if (v.tilstand !== 'jakter') v.mistanke = Math.max(0, v.mistanke - dt * 0.4);

    if (v.mistanke >= 1 && v.tilstand !== 'jakter') {
        n.hendelser.push({ type: 'oppdaget', x: v.x, y: v.y });
        v.maal = null;
        v.vent = 0;
        send(v, 'jakter', s);
        // Ropet får de nærmeste til å komme.
        for (const annen of n.vakter)
            if (annen !== v && annen.tilstand !== 'jakter' && avstand(annen, v) < 7)
                send(annen, 'sjekker', s);
    } else if (v.mistanke > 0.4 && v.tilstand === 'rolig') {
        n.hendelser.push({ type: 'hm', x: v.x, y: v.y });
        v.vent = 0.35;
        send(v, 'sjekker', s);
    }

    if (v.vent > 0) {
        v.vent -= dt;
        if (v.tilstand === 'leter') v.vinkel += Math.sin(n.tid * 2.2) * 2.6 * dt;
        else if (v.tilstand === 'sjekker' && v.maal) {
            const skjevt = vinkelDiff(Math.atan2(v.maal.y - v.y, v.maal.x - v.x), v.vinkel);
            v.vinkel += Math.sign(skjevt) * Math.min(Math.abs(skjevt), 6 * dt);
        }
        if (v.vent > 0 || v.tilstand !== 'leter') return;
        // Ferdig med å lete: tilbake til runden.
        send(v, 'rolig', v.runde[v.neste]);
        return;
    }

    if (v.tilstand === 'jakter') {
        // Vakta vet hvor du løp et lite øyeblikk etter at du er borte.
        if (v.sidenSett < 0.7) send(v, 'jakter', s);
        if (!usynlig && avstand(v, s) < TALL.fanget && friSikt(v, s)) {
            n.slutt = 'fanget';
            n.hendelser.push({ type: 'fanget' });
            return;
        }
        if (gaaVei(v, TALL.vaktJakt, dt) && v.sidenSett > 0.7) {
            n.hendelser.push({ type: 'mistet', x: v.x, y: v.y });
            v.tilstand = 'leter';
            v.mistanke = 0.5;
            v.vent = 3.5;
        }
        return;
    }
    if (v.tilstand === 'sjekker') {
        if (gaaVei(v, TALL.vaktSjekk, dt)) {
            v.tilstand = 'leter';
            v.vent = 2.4;
        }
        return;
    }
    if (v.vei.length === 0) send(v, 'rolig', v.runde[v.neste]);
    if (gaaVei(v, TALL.vaktGaa, dt)) {
        v.neste = (v.neste + 1) % v.runde.length;
        v.maal = null;
        v.vent = 0.5;
    }
};

const RADIUS = 0.28;
const plass = (x: number, y: number) =>
    !erHus(x - RADIUS, y - RADIUS) &&
    !erHus(x + RADIUS, y - RADIUS) &&
    !erHus(x - RADIUS, y + RADIUS) &&
    !erHus(x + RADIUS, y + RADIUS);

/** Går eleven rett på et hjørne, glir kureren rundt det i stedet for å stoppe. */
const flytt = (s: Punkt, dx: number, dy: number) => {
    if (plass(s.x + dx, s.y)) s.x += dx;
    else if (Math.abs(dy) < Math.abs(dx) * 0.4) {
        const mot = Math.floor(s.y) + 0.5 - s.y;
        if (!erHus(s.x + Math.sign(dx) * 0.6, s.y))
            s.y += Math.sign(mot) * Math.min(Math.abs(mot), Math.abs(dx));
    }
    if (plass(s.x, s.y + dy)) s.y += dy;
    else if (Math.abs(dx) < Math.abs(dy) * 0.4) {
        const mot = Math.floor(s.x) + 0.5 - s.x;
        if (!erHus(s.x, s.y + Math.sign(dy) * 0.6))
            s.x += Math.sign(mot) * Math.min(Math.abs(mot), Math.abs(dy));
    }
};

/** Der steinen lander: rett fram, men aldri inne i et hus. */
export const steinMaal = (s: Punkt & { vinkel: number }): Punkt => {
    const d = Math.max(0, straale(s, s.vinkel, TALL.steinKast) - 0.3);
    return { x: s.x + Math.cos(s.vinkel) * d, y: s.y + Math.sin(s.vinkel) * d };
};

/** Døra eller gjemmestedet eleven står ved nå, hvis det er noe å gjøre der. */
export const vedDor = (n: Natt): 'trykkeri' | StedId | null => {
    if (!n.pakke) return avstand(n.spiller, TRYKKERI) < 0.75 ? 'trykkeri' : null;
    return STEDER.find((sted) => avstand(n.spiller, sted) < 0.75)?.id ?? null;
};

/** Ett steg på 1/30 sekund. */
export const steg = (n: Natt, k: Kommando) => {
    n.hendelser = [];
    if (n.slutt) return;
    n.tid += STEG;
    const s = n.spiller;
    const lengde = Math.hypot(k.dx, k.dy);
    const beveger = lengde > 0.01;
    s.lop = beveger && k.lop;
    if (beveger) {
        const fart = (s.lop ? TALL.lop : TALL.gaa) * STEG;
        s.vinkel = Math.atan2(k.dy, k.dx);
        flytt(s, (k.dx / lengde) * fart, (k.dy / lengde) * fart);
    }
    n.lydTid = s.lop ? n.lydTid + STEG : 0.2;
    if (n.lydTid > 0.38) {
        n.lydTid = 0;
        lagLyd(n, s, TALL.lopLyd, false);
    }
    if (k.stein && n.steiner > 0) {
        n.steiner--;
        lagLyd(n, steinMaal(s), TALL.steinLyd, true);
    }

    const dor = vedDor(n);
    n.dorTid = dor && !beveger ? n.dorTid + STEG / TALL.vedDor : 0;
    if (dor && n.dorTid >= 1) {
        n.dorTid = 0;
        if (dor === 'trykkeri') {
            n.pakke = true;
            n.hendelser.push({ type: 'hentet' });
        } else {
            n.slutt = 'levert';
            n.levertTil = dor;
            n.hendelser.push({ type: 'levert', sted: dor });
            return;
        }
    }
    for (const v of n.vakter) {
        stegVakt(n, v, STEG);
        if (n.slutt) return;
    }
};
