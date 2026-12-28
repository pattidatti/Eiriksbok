// Reglene i Kureren. Ingen tegning og ingen tilfeldigheter: samme trykk gir samme natt.

import type { By, Punkt } from './by';

export const TALL = {
    gaa: 2.6,
    lop: 4.7,
    vaktGaa: 1.7,
    vaktSjekk: 2.4,
    vaktJakt: 4.1,
    /** Hvor langt en vakt ser: i månelys, i skygge og inn i et portrom. */
    synLys: 7.5,
    synSkygge: 4,
    synPortrom: 0.9,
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
    /** En vakt som står på post, ser denne veien. */
    blikk?: number;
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
    | { type: 'fanget' | 'bytt' }
    | { type: 'gjort'; sted: string };

export interface Sted extends Punkt {
    id: string;
    navn: string;
    /** Et menneske ser hvem du er. Et gjemmested gjør ikke det. */
    slag: 'menneske' | 'gjemme' | 'ting' | 'maal';
}

/** Ett mål. Er det flere steder, velger eleven selv hvilket. */
export interface Etappe {
    steder: Sted[];
    tekst: string;
    /** Så lenge må eleven stå stille der, i sekunder. */
    staa?: number;
    /** Bærer kureren noe etterpå? */
    pakke?: boolean;
    /** Etterpå er eleven en annen kurer, som starter her. */
    bytt?: Punkt;
}

export interface Brett {
    by: By;
    start: Punkt;
    vakter: { runde: Punkt[]; blikk?: number }[];
    etapper: Etappe[];
    steiner: number;
    pakke?: boolean;
    /** En flyktning går etter i sporet ditt. */
    folge?: boolean;
}

export interface Natt {
    brett: Brett;
    tid: number;
    spiller: Punkt & { vinkel: number; lop: boolean };
    /** Den som går etter deg, og sporet den følger. */
    folge: Punkt | null;
    spor: Punkt[];
    vakter: Vakt[];
    etappe: number;
    pakke: boolean;
    steiner: number;
    /** 0 til 1 mens eleven står ved målet. */
    dorTid: number;
    lydTid: number;
    slutt: 'fanget' | 'klart' | null;
    /** Stedene eleven har brukt, i rekkefølge. */
    brukt: string[];
    hendelser: Hendelse[];
}

const lagVakt = ({ runde, blikk }: Brett['vakter'][number]): Vakt => ({
    x: runde[0].x,
    y: runde[0].y,
    vinkel: runde[1] ? Math.atan2(runde[1].y - runde[0].y, runde[1].x - runde[0].x) : (blikk ?? 0),
    runde,
    blikk,
    neste: runde.length > 1 ? 1 : 0,
    tilstand: 'rolig',
    mistanke: 0,
    maal: null,
    vei: [],
    vent: 0,
    sidenSett: 99,
});

export const lagNatt = (brett: Brett): Natt => ({
    brett,
    tid: 0,
    spiller: { ...brett.start, vinkel: 0, lop: false },
    folge: brett.folge ? { ...brett.start } : null,
    spor: [{ ...brett.start }],
    vakter: brett.vakter.map(lagVakt),
    etappe: 0,
    pakke: brett.pakke ?? false,
    steiner: brett.steiner,
    dorTid: 0,
    lydTid: 0,
    slutt: null,
    brukt: [],
    hendelser: [],
});

const avstand = (a: Punkt, b: Punkt) => Math.hypot(a.x - b.x, a.y - b.y);
const vinkelDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const synslengde = (by: By, p: Punkt) =>
    by.erPortrom(p.x, p.y) ? TALL.synPortrom : by.erSkygge(p.x, p.y) ? TALL.synSkygge : TALL.synLys;

/** Ser vakta dette punktet? `ekstra` gjør synet lengre, så robotene kan planlegge med god margin. */
export const kanSe = (by: By, v: Punkt & { vinkel: number }, p: Punkt, ekstra = 0) => {
    const d = avstand(v, p);
    if (d < 0.9 + ekstra) return by.friSikt(v, p);
    if (d > synslengde(by, p) + ekstra) return false;
    const skjevt = Math.abs(vinkelDiff(Math.atan2(p.y - v.y, p.x - v.x), v.vinkel));
    return skjevt < TALL.synVinkel + ekstra * 0.15 && by.friSikt(v, p);
};

const send = (by: By, v: Vakt, tilstand: VaktTilstand, maal: Punkt) => {
    v.tilstand = tilstand;
    if (
        !v.maal ||
        Math.floor(v.maal.x) !== Math.floor(maal.x) ||
        Math.floor(v.maal.y) !== Math.floor(maal.y)
    )
        v.vei = by.finnVei(v, maal);
    v.maal = { x: maal.x, y: maal.y };
};

const lagLyd = (n: Natt, p: Punkt, radius: number, stein: boolean) => {
    n.hendelser.push({ type: 'lyd', x: p.x, y: p.y, radius, stein });
    for (const v of n.vakter) {
        if (v.tilstand === 'jakter' || avstand(v, p) > radius) continue;
        if (v.tilstand === 'rolig') n.hendelser.push({ type: 'hm', x: v.x, y: v.y });
        v.vent = 0.35;
        send(n.brett.by, v, 'sjekker', p);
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
    const { by } = n.brett;
    // Vakta går etter den den ser, eller den som er nærmest.
    const folk = n.folge ? [n.spiller, n.folge] : [n.spiller];
    folk.sort((a, b) => avstand(v, a) - avstand(v, b));
    const sett = usynlig ? undefined : folk.find((p) => kanSe(by, v, p));
    const s = sett ?? folk[0];
    const ser = !!sett;
    v.sidenSett = ser ? 0 : v.sidenSett + dt;
    if (ser) {
        const naer = avstand(v, s) / TALL.synLys;
        v.mistanke = Math.min(1, v.mistanke + dt / (0.22 + naer * 1.1));
    } else if (v.tilstand !== 'jakter') v.mistanke = Math.max(0, v.mistanke - dt * 0.4);

    if (v.mistanke >= 1 && v.tilstand !== 'jakter') {
        n.hendelser.push({ type: 'oppdaget', x: v.x, y: v.y });
        v.maal = null;
        v.vent = 0;
        send(by, v, 'jakter', s);
        // Ropet får de nærmeste til å komme.
        for (const annen of n.vakter)
            if (annen !== v && annen.tilstand !== 'jakter' && avstand(annen, v) < 7)
                send(by, annen, 'sjekker', s);
    } else if (v.mistanke > 0.4 && v.tilstand === 'rolig') {
        n.hendelser.push({ type: 'hm', x: v.x, y: v.y });
        v.vent = 0.35;
        send(by, v, 'sjekker', s);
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
        send(by, v, 'rolig', v.runde[v.neste]);
        return;
    }

    if (v.tilstand === 'jakter') {
        // Vakta vet hvor du løp et lite øyeblikk etter at du er borte.
        if (v.sidenSett < 0.7) send(by, v, 'jakter', s);
        if (!usynlig && avstand(v, s) < TALL.fanget && by.friSikt(v, s)) {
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
    if (v.runde.length === 1 && avstand(v, v.runde[0]) < 0.05) {
        const skjevt = vinkelDiff(v.blikk ?? 0, v.vinkel);
        v.vinkel += Math.sign(skjevt) * Math.min(Math.abs(skjevt), 4 * dt);
        return;
    }
    if (v.vei.length === 0) send(by, v, 'rolig', v.runde[v.neste]);
    if (gaaVei(v, TALL.vaktGaa, dt)) {
        v.neste = (v.neste + 1) % v.runde.length;
        v.maal = null;
        v.vent = 0.5;
    }
};

const RADIUS = 0.28;
const plass = (by: By, x: number, y: number) =>
    !by.erHus(x - RADIUS, y - RADIUS) &&
    !by.erHus(x + RADIUS, y - RADIUS) &&
    !by.erHus(x - RADIUS, y + RADIUS) &&
    !by.erHus(x + RADIUS, y + RADIUS);

/** Går eleven rett på et hjørne, glir kureren rundt det i stedet for å stoppe. */
const flytt = (by: By, s: Punkt, dx: number, dy: number) => {
    if (plass(by, s.x + dx, s.y)) s.x += dx;
    else if (Math.abs(dy) < Math.abs(dx) * 0.4) {
        const mot = Math.floor(s.y) + 0.5 - s.y;
        if (!by.erHus(s.x + Math.sign(dx) * 0.6, s.y))
            s.y += Math.sign(mot) * Math.min(Math.abs(mot), Math.abs(dx));
    }
    if (plass(by, s.x, s.y + dy)) s.y += dy;
    else if (Math.abs(dx) < Math.abs(dy) * 0.4) {
        const mot = Math.floor(s.x) + 0.5 - s.x;
        if (!by.erHus(s.x, s.y + Math.sign(dy) * 0.6))
            s.x += Math.sign(mot) * Math.min(Math.abs(mot), Math.abs(dy));
    }
};

/** Der steinen lander: rett fram, men aldri inne i et hus. */
export const steinMaal = (by: By, s: Punkt & { vinkel: number }): Punkt => {
    const d = Math.max(0, by.straale(s, s.vinkel, TALL.steinKast) - 0.3);
    return { x: s.x + Math.cos(s.vinkel) * d, y: s.y + Math.sin(s.vinkel) * d };
};

/** Stedet eleven står ved nå, hvis det er et mål. */
export const vedMaal = (n: Natt) =>
    n.brett.etapper[n.etappe]?.steder.find((sted) => avstand(n.spiller, sted) < 0.75) ?? null;

/** Følget går i sporet ditt, litt over en rute bak. */
const flyttFolge = (n: Natt) => {
    if (!n.folge) return;
    const siste = n.spor[n.spor.length - 1];
    if (avstand(siste, n.spiller) > 0.08) n.spor.push({ x: n.spiller.x, y: n.spiller.y });
    let igjen = 1.15;
    for (let i = n.spor.length - 1; i > 0; i--) {
        igjen -= avstand(n.spor[i], n.spor[i - 1]);
        if (igjen <= 0) {
            n.folge = { ...n.spor[i - 1] };
            n.spor.splice(0, i - 1);
            return;
        }
    }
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
        flytt(n.brett.by, s, (k.dx / lengde) * fart, (k.dy / lengde) * fart);
    }
    flyttFolge(n);
    n.lydTid = s.lop ? n.lydTid + STEG : 0.2;
    if (n.lydTid > 0.38) {
        n.lydTid = 0;
        lagLyd(n, s, TALL.lopLyd, false);
    }
    if (k.stein && n.steiner > 0) {
        n.steiner--;
        lagLyd(n, steinMaal(n.brett.by, s), TALL.steinLyd, true);
    }

    const sted = vedMaal(n);
    const etappe = n.brett.etapper[n.etappe];
    n.dorTid = sted && !beveger ? n.dorTid + STEG / (etappe.staa ?? TALL.vedDor) : 0;
    if (sted && n.dorTid >= 1) {
        n.dorTid = 0;
        n.etappe++;
        n.pakke = etappe.pakke ?? false;
        n.brukt.push(sted.id);
        n.hendelser.push({ type: 'gjort', sted: sted.id });
        if (n.etappe === n.brett.etapper.length) {
            n.slutt = 'klart';
            return;
        }
        if (etappe.bytt) {
            Object.assign(s, etappe.bytt);
            n.hendelser.push({ type: 'bytt' });
        }
    }
    for (const v of n.vakter) {
        stegVakt(n, v, STEG);
        if (n.slutt) return;
    }
};
