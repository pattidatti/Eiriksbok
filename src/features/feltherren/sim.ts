// Slaget, uten tegning og uten React. Samme frø og samme ordrer gir samme slag,
// så balansen kan testes uten nettleser (se feltherren.test.ts).
//
// Reglene eleven skal oppdage:
//  - En avdeling flykter når motet svikter, lenge før alle er borte.
//  - Slag i siden og ryggen tar mye mer mot enn slag forfra.
//  - Den som er opptatt framme, kan ikke snu seg mot en ny fiende.
//  - Høyde, skog, myr og bruer endrer hvem som vinner.
//  - Slitne folk slåss dårligere. Derfor er det lurt å ha noen i reserve.

import { tenk } from './ki';
import { ENHETER, PILER, REKKEVIDDE } from './enheter';
import {
    avstand,
    BREDDE,
    erBru,
    erMyr,
    erSkog,
    finnSti,
    framkommelig,
    hoydeI,
    klem,
    terrengFart,
} from './terreng';
import type {
    Enhet,
    Hendelse,
    Kart,
    Oppstilt,
    Ordre,
    Pil,
    Plan,
    Punkt,
    Regnskap,
    Side,
    Vinkel,
} from './typer';

export const STEG = 1 / 20;
export const KONTAKT = 46;
const EGEN_PLASS = 44;
const FLUKT_MOT = 15;
/** Under så mye av kampkraften gir hele hæren opp. */
export const GIR_OPP = 0.32;
const OPPDAGET = 125;
/** Så lang tid bruker de på å lukke skjoldene. */
const VEGG_TID = 1.5;
/** Nærkampen går sakte nok til at eleven rekker å flytte noen mens den pågår. */
const NAERKAMP = 0.72;

export interface SlagOppsett {
    kart: Kart;
    egne: Oppstilt[];
    fiender: Oppstilt[];
    plan: Plan;
    /** Ledige avdelinger går av seg selv og hjelper naboen. På for eleven. */
    hjelpNabo?: boolean;
    /** Brukes av testene, der også elevens hær styres av KI. */
    egenPlan?: Plan;
    tidsgrense: number;
    /** Hvem som vinner når tida er ute. */
    vedTid: Side;
    froe: number;
}

export interface Slag {
    kart: Kart;
    oppsett: SlagOppsett;
    enheter: Enhet[];
    tid: number;
    neste: number;
    regnskap: [Regnskap, Regnskap];
    startverdi: [number, number];
    hendelser: Hendelse[];
    pilskurer: Pil[];
    kontakter: Map<number, number>;
    vinner: Side | null;
    paaTid: boolean;
    /** Da en hær på marsj så fienden, og hvor. */
    oppdaget?: Punkt & { tid: number };
    tilfeldig: () => number;
}

const lagTilfeldig = (froe: number) => {
    let a = froe >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const nyttRegnskap = (): Regnskap => ({
    front: 0,
    flanke: 0,
    bak: 0,
    piler: 0,
    stot: 0,
    ovenfra: 0,
    nedenfra: 0,
    vedBru: 0,
    spydMotRytter: 0,
    omgaatt: new Set(),
    lokket: new Set(),
    ritMotSpyd: 0,
});

export const lagSlag = (oppsett: SlagOppsett): Slag => {
    let id = 0;
    const lag = (o: Oppstilt, side: Side): Enhet => ({
        id: id++,
        side,
        type: o.type,
        x: o.x,
        y: o.y,
        retning: o.retning ?? (side === 0 ? 0 : Math.PI),
        styrke: o.styrke ?? 100,
        mot: o.mot ?? 100,
        krefter: 100,
        ordre: { slag: 'staa' },
        sti: [],
        stiAlder: 0,
        maksFart: Infinity,
        vend: null,
        tilstand: 'klar',
        motstander: null,
        tilsprang: 0,
        sistUro: -99,
        piler: o.type === 'bue' ? PILER : 0,
        nesteSkudd: 0,
        post: { x: o.x, y: o.y },
        jagerTil: 0,
        jagerPause: 0,
        skjult: false,
        sistSkjult: -99,
        holder: false,
        holdtFra: 0,
        flokk: null,
        videre: null,
        erfaring: o.erfaring ?? 0,
    });
    const enheter = [
        ...oppsett.egne.map((o) => lag(o, 0)),
        ...oppsett.fiender.map((o) => lag(o, 1)),
    ];
    const verdi = (side: Side) =>
        enheter
            .filter((e) => e.side === side)
            .reduce((s, e) => s + (ENHETER[e.type].kost * e.styrke) / 100, 0);
    const slag: Slag = {
        kart: oppsett.kart,
        oppsett,
        enheter,
        tid: 0,
        neste: 0,
        regnskap: [nyttRegnskap(), nyttRegnskap()],
        startverdi: [verdi(0), verdi(1)],
        hendelser: [],
        pilskurer: [],
        kontakter: new Map(),
        vinner: null,
        paaTid: false,
        tilfeldig: lagTilfeldig(oppsett.froe),
    };
    oppdaterSkjul(slag);
    return slag;
};

export const kampklar = (e: Enhet) => e.tilstand !== 'flykter' && e.tilstand !== 'borte';

/** 0-1: hvor mye av hæren som fortsatt slåss. */
export const kampkraft = (slag: Slag, side: Side) =>
    slag.enheter
        .filter((e) => e.side === side && kampklar(e))
        .reduce((s, e) => s + (ENHETER[e.type].kost * e.styrke) / 100, 0) / slag.startverdi[side];

export const giOrdre = (slag: Slag, e: Enhet, ordre: Ordre, maksFart = Infinity) => {
    if (!kampklar(e)) return;
    e.ordre = ordre;
    e.maksFart = maksFart;
    e.stiAlder = 0;
    e.vend = null;
    e.holder = false;
    e.flokk = null;
    e.videre = null;
    e.sti = ordre.slag === 'gaa' ? finnSti(slag.kart, e.type, e, ordre) : [];
};

/** Disse går sammen. Blir en av dem angrepet underveis, hjelper de nærmeste til. */
export const samleFlokk = (hvem: Enhet[]) => {
    if (hvem.length > 1) for (const e of hvem) e.flokk = hvem[0].id;
};

/** Bli stående her, samme hva som skjer. */
export const giHold = (slag: Slag, e: Enhet) => {
    if (!kampklar(e)) return;
    giOrdre(slag, e, { slag: 'staa' });
    e.holder = true;
    e.holdtFra = slag.tid;
};

/** Fotfolk som har fått tid til å lukke rekka. Sterke forfra, men seine til å snu seg. */
export const iVegg = (slag: Slag, e: Enhet) =>
    e.holder && (e.type === 'spyd' || e.type === 'sverd') && slag.tid - e.holdtFra > VEGG_TID;

/** Gå langs en vei eleven har tegnet, og angrip `saa` på slutten om den er gitt. */
export const giVei = (slag: Slag, e: Enhet, vei: Punkt[], maksFart = Infinity, saa?: number) => {
    if (!kampklar(e) || !vei.length) return;
    giOrdre(slag, e, { slag: 'gaa', ...vei[vei.length - 1], saa }, maksFart);
    // Går streken over elva, finner de brua mellom to punkter.
    let her: Punkt = e;
    e.sti = vei.flatMap((p) => {
        const del = finnSti(slag.kart, e.type, her, p);
        her = del[del.length - 1];
        return del;
    });
};

const vinkelTil = (a: Punkt, b: Punkt) => Math.atan2(b.y - a.y, b.x - a.x);
export const vinkelAvvik = (a: number, b: number) => {
    const d = Math.abs(a - b) % (Math.PI * 2);
    return d > Math.PI ? Math.PI * 2 - d : d;
};

/** Hvilken side av `maal` treffer `fra`? */
export const treffVinkel = (fra: Punkt, maal: Enhet): Vinkel => {
    const d = vinkelAvvik(vinkelTil(maal, fra), maal.retning);
    return d < 1.05 ? 'front' : d < 2.1 ? 'flanke' : 'bak';
};

const snuMot = (e: Enhet, vinkel: number, fart: number, dt: number) => {
    let d = (vinkel - e.retning) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    e.retning += klem(d, -fart * dt, fart * dt);
};

const oppdaterSkjul = (slag: Slag) => {
    for (const e of slag.enheter) {
        if (e.tilstand === 'borte') continue;
        e.skjult =
            e.tilstand !== 'kamp' &&
            e.tilstand !== 'flykter' &&
            slag.tid - e.sistUro > 3 &&
            erSkog(slag.kart, e.x, e.y) &&
            !slag.enheter.some((f) => f.side !== e.side && kampklar(f) && avstand(e, f) < OPPDAGET);
        if (e.skjult) e.sistSkjult = slag.tid;
    }
};

const faktorMot = { front: 1, flanke: 1.8, bak: 2.6 };
const faktorSkade = { front: 1, flanke: 1.35, bak: 1.7 };

const nerVedBru = (slag: Slag, e: Punkt) => slag.kart.broer.some((b) => avstand(b, e) < 170);

/** Trekk fra styrke og mot, og før det i regnskapet til den som slo. */
const skad = (slag: Slag, t: Enhet, mengde: number, vinkel: Vinkel, motTillegg = 0) => {
    const vegg = vinkel === 'front' && iVegg(slag, t);
    const reell = Math.min(t.styrke, mengde * (vegg ? 0.75 : 1));
    t.styrke -= reell;
    t.mot -= (reell * faktorMot[vinkel] + motTillegg) * (vegg ? 0.7 : 1) * (1 - 0.08 * t.erfaring);
    t.sistUro = slag.tid;
    const r = slag.regnskap[t.side === 0 ? 1 : 0];
    if (nerVedBru(slag, t)) r.vedBru += reell;
    return reell;
};

const slaa = (slag: Slag, a: Enhet, t: Enhet, dt: number) => {
    if (vinkelAvvik(vinkelTil(a, t), a.retning) > 1.2) return;
    const { kart } = slag;
    const r = slag.regnskap[a.side];
    const vinkel = treffVinkel(a, t);
    const dh = hoydeI(kart, a.x, a.y) - hoydeI(kart, t.x, t.y);
    let kraft =
        NAERKAMP *
        ENHETER[a.type].angrep *
        Math.pow(a.styrke / 100, 0.7) *
        (0.55 + 0.45 * (a.krefter / 100)) *
        (0.75 + 0.25 * (a.mot / 100)) *
        (1 + klem(dh * 0.045, -0.4, 0.4)) *
        faktorSkade[vinkel] *
        (0.85 + slag.tilfeldig() * 0.3);
    kraft *= 1 + 0.07 * a.erfaring;
    // Bak skjoldene er det vanskelig å slå hardt.
    if (iVegg(slag, a)) kraft *= 0.8;
    if (a.type === 'spyd' && t.type === 'rytter') kraft *= 2.3;
    if (a.type === 'rytter' && t.type === 'spyd' && vinkel === 'front') kraft *= 0.5;
    if (a.type === 'rytter' && t.type === 'bue') kraft *= 1.6;
    // Ryttere mot ryttere er raskt avgjort.
    if (a.type === 'rytter' && t.type === 'rytter') kraft *= 1.7;
    if (erSkog(kart, a.x, a.y)) kraft *= a.type === 'rytter' ? 0.45 : a.type === 'spyd' ? 0.75 : 1;
    if (erMyr(kart, a.x, a.y)) kraft *= 0.7;
    // På brua er det bare plass til noen få i bredden.
    if (erBru(kart, a.x, a.y)) kraft *= 0.45;
    if (a.overrumplet) kraft *= 0.6;
    const reell = skad(slag, t, (kraft / ENHETER[t.type].vern) * dt, vinkel);
    r[vinkel] += reell;
    if (dh > 2) r.ovenfra += reell;
    if (dh < -2) r.nedenfra += reell;
    if (a.type === 'spyd' && t.type === 'rytter') r.spydMotRytter += reell;
    if (vinkel !== 'front' && t.motstander !== a.id) {
        r.omgaatt.add(t.id);
    }
};

/** To avdelinger møtes. Den som har løpt seg opp i fart, gir et støt. */
const stot = (slag: Slag, a: Enhet, t: Enhet) => {
    const r = slag.regnskap[a.side];
    const vinkel = treffVinkel(a, t);
    if (vinkel !== 'front') {
        r.omgaatt.add(t.id);
        slag.hendelser.push({ slag: vinkel, id: t.id, tid: slag.tid });
    }
    // Bakhold: de kom ut av skogen for et øyeblikk siden, og ingen var klare.
    if (slag.tid - a.sistSkjult < 5 || t.overrumplet) {
        a.sistSkjult = -99;
        t.mot -= 24;
        slag.hendelser.push({ slag: 'bakhold', id: a.id, tid: slag.tid });
    }
    if (a.tilsprang < 0.5) return;
    if (erSkog(slag.kart, a.x, a.y) || erMyr(slag.kart, a.x, a.y)) return;
    const vekt = a.type === 'rytter' ? 1 : a.type === 'bue' ? 0 : 0.25;
    if (a.type === 'rytter' && t.type === 'spyd' && vinkel === 'front') {
        const tap = skad(slag, a, 13, 'front', 14);
        slag.regnskap[t.side].front += tap;
        slag.regnskap[t.side].spydMotRytter += tap;
        r.ritMotSpyd++;
        slag.hendelser.push({ slag: 'spydvegg', id: a.id, tid: slag.tid });
        return;
    }
    const opp = hoydeI(slag.kart, a.x, a.y) < hoydeI(slag.kart, t.x, t.y) - 2 ? 0.5 : 1;
    const mot = { front: 9, flanke: 19, bak: 26 }[vinkel];
    const reell = skad(slag, t, 9 * vekt * opp * faktorSkade[vinkel], vinkel, mot * vekt * opp);
    r[vinkel] += reell;
    r.stot += reell;
};

const skyt = (slag: Slag, a: Enhet) => {
    if (a.piler <= 0 || slag.tid < a.nesteSkudd) return;
    const { kart } = slag;
    const h = hoydeI(kart, a.x, a.y);
    const kan = (t: Enhet) =>
        t.side !== a.side &&
        kampklar(t) &&
        !t.skjult &&
        // De skyter ikke inn i en nærkamp der egne folk står.
        t.tilstand !== 'kamp' &&
        avstand(a, t) < REKKEVIDDE + klem((h - hoydeI(kart, t.x, t.y)) * 2.2, -50, 60);
    const valgt = a.ordre.slag === 'angrip' ? slag.enheter[a.ordre.id] : undefined;
    let maal = valgt && kan(valgt) ? valgt : undefined;
    if (!maal) {
        for (const t of slag.enheter) {
            if (kan(t) && (!maal || avstand(a, t) < avstand(a, maal))) maal = t;
        }
    }
    if (!maal) return;
    a.nesteSkudd = slag.tid + 2.4 + slag.tilfeldig() * 0.5;
    a.piler--;
    a.retning = vinkelTil(a, maal);
    const vinkel = treffVinkel(a, maal);
    let treff =
        2.5 *
        Math.pow(a.styrke / 100, 0.8) *
        ENHETER[maal.type].pilskade *
        (vinkel === 'front' ? 0.8 : 1.35) *
        (0.8 + slag.tilfeldig() * 0.4);
    if (erSkog(kart, maal.x, maal.y)) treff *= 0.45;
    // I gjørma står de tett og kommer ikke unna.
    if (erMyr(kart, maal.x, maal.y)) treff *= 2.4;
    const reell = skad(slag, maal, treff, 'front', 0.5);
    slag.regnskap[a.side].piler += reell;
    slag.pilskurer.push({
        fra: { x: a.x, y: a.y },
        til: { x: maal.x, y: maal.y },
        tid: slag.tid,
    });
};

const flytt = (slag: Slag, e: Enhet, mot: Punkt, dt: number, faktor = 1) => {
    const { kart } = slag;
    const v = vinkelTil(e, mot);
    const dx = Math.cos(v);
    const dy = Math.sin(v);
    const stigning = hoydeI(kart, e.x + dx * 12, e.y + dy * 12) - hoydeI(kart, e.x, e.y);
    const fart =
        Math.min(ENHETER[e.type].fart, e.maksFart) *
        faktor *
        terrengFart(kart, e.type, e.x, e.y) *
        (1 - klem(stigning * 0.16, -0.1, 0.45)) *
        (0.7 + 0.3 * (e.krefter / 100));
    const steg = Math.min(fart * dt, avstand(e, mot));
    snuMot(e, v, 5, dt);
    const nx = e.x + dx * steg;
    const ny = e.y + dy * steg;
    if (e.tilstand === 'flykter' || framkommelig(kart, nx, ny)) {
        e.x = nx;
        e.y = ny;
    } else if (framkommelig(kart, e.x, ny)) e.y = ny;
    else if (framkommelig(kart, nx, e.y)) e.x = nx;
    e.tilsprang = klem(e.tilsprang + steg / 110, 0, 1);
    e.krefter = Math.max(
        0,
        e.krefter - (0.55 + Math.max(0, stigning) * 0.6 + (erMyr(kart, e.x, e.y) ? 2.4 : 0)) * dt
    );
};

const flykt = (slag: Slag, e: Enhet) => {
    e.tilstand = 'flykter';
    e.motstander = null;
    e.skjult = false;
    e.maksFart = Infinity;
    slag.hendelser.push({ slag: 'flukt', id: e.id, tid: slag.tid });
    // Frykten smitter til dem som ser det.
    for (const f of slag.enheter) {
        if (f.side === e.side && kampklar(f) && avstand(e, f) < 140) f.mot -= 7;
    }
    const kantX = e.side === 0 ? KANT_UT : BREDDE - KANT_UT;
    e.sti = finnSti(slag.kart, e.type, e, { x: kantX, y: e.y });
};
const KANT_UT = 26;

/**
 * Står en avdeling ledig rett ved en kamp, blir den med. Da slipper eleven å passe på
 * hver eneste en. De går aldri langt, så en reserve lenger bak blir stående.
 */
const hjelpNabo = (slag: Slag) => {
    for (const e of slag.enheter) {
        if (e.side !== 0 || e.tilstand !== 'klar' || e.type === 'bue') continue;
        if (e.ordre.slag !== 'staa' || e.holder || e.videre) continue;
        // Hester når lenger.
        const nok = e.type === 'rytter' ? 170 : 100;
        const t = slag.enheter.find(
            (f) => f.side === 1 && f.tilstand === 'kamp' && !f.skjult && avstand(e, f) < nok
        );
        if (t) giOrdre(slag, e, { slag: 'angrip', id: t.id });
    }
};

/** Så nær må fienden være før de som går forbi, snur seg mot ham. */
const HJELP_FLOKK = 95;

/**
 * Går hæren sammen og en av dem blir stoppet, går ikke de andre bare forbi. Hver tar fienden
 * som er nærmest, bueskytterne venter, og etterpå går alle dit eleven sendte dem.
 */
const hjelpFlokken = (slag: Slag) => {
    const iKnipe = new Set<number>();
    /** Hvor mange som alt har tatt på seg hver fiende. */
    const mot = new Map<number, number>();
    for (const e of slag.enheter) {
        if (e.side !== 0 || !kampklar(e)) continue;
        if (e.flokk !== null && e.tilstand === 'kamp') iKnipe.add(e.flokk);
        const t = e.tilstand === 'kamp' ? e.motstander : e.ordre.slag === 'angrip' && e.ordre.id;
        if (typeof t === 'number') mot.set(t, (mot.get(t) ?? 0) + 1);
    }
    for (const e of slag.enheter) {
        if (e.side !== 0 || e.flokk === null || !kampklar(e) || e.tilstand === 'kamp') continue;
        const { flokk, videre } = e;
        if (videre) {
            // Faren er over: videre dit de var på vei.
            if (e.ordre.slag !== 'staa' || iKnipe.has(flokk)) continue;
            giVei(slag, e, videre.sti, videre.maksFart);
            e.vend = videre.vend;
            e.flokk = flokk;
            continue;
        }
        if (!iKnipe.has(flokk)) continue;
        // Rytterne rir dit de er sendt. Når og hvor de slår til, er det eleven som må velge.
        if (e.type === 'rytter') continue;
        if (e.ordre.slag !== 'gaa' || e.ordre.saa !== undefined || !e.sti.length) continue;
        const v = vinkelTil(e, e.sti[0]);
        // Hver tar helst sin egen. Er det bare én fiende der, går flere på ham.
        const pris = (f: Enhet) => avstand(e, f) + 60 * (mot.get(f.id) ?? 0);
        const [t] = slag.enheter
            .filter(
                (f) =>
                    f.side === 1 &&
                    kampklar(f) &&
                    !f.skjult &&
                    avstand(e, f) < HJELP_FLOKK &&
                    // De som er på vei bort, skal få komme seg unna.
                    vinkelAvvik(v, vinkelTil(e, f)) < 1.9
            )
            .sort((a, b) => pris(a) - pris(b));
        if (!t) continue;
        mot.set(t.id, (mot.get(t.id) ?? 0) + 1);
        const pause = { sti: e.sti, maksFart: e.maksFart, vend: e.vend };
        giOrdre(slag, e, e.type === 'bue' ? { slag: 'staa' } : { slag: 'angrip', id: t.id });
        e.flokk = flokk;
        e.videre = pause;
        if (e.type !== 'bue') slag.hendelser.push({ slag: 'hjelp', id: e.id, tid: slag.tid });
    }
};

const noekkel = (a: Enhet, b: Enhet) => (a.id < b.id ? a.id * 1000 + b.id : b.id * 1000 + a.id);

/** Ett steg på STEG sekunder. */
export const stegSlag = (slag: Slag) => {
    if (slag.vinner !== null) return;
    const dt = STEG;
    slag.tid += dt;
    const { enheter, kart } = slag;

    if (slag.tid >= slag.neste) {
        slag.neste = slag.tid + 0.5;
        oppdaterSkjul(slag);
        tenk(slag, 1, slag.oppsett.plan);
        if (slag.oppsett.egenPlan) tenk(slag, 0, slag.oppsett.egenPlan);
        if (slag.oppsett.hjelpNabo) {
            hjelpFlokken(slag);
            hjelpNabo(slag);
        }
    }

    // Hvem står inntil hvem?
    const naer = new Map<number, Enhet[]>();
    for (let i = 0; i < enheter.length; i++) {
        const a = enheter[i];
        if (!kampklar(a)) continue;
        for (let j = i + 1; j < enheter.length; j++) {
            const b = enheter[j];
            if (a.side === b.side || !kampklar(b) || avstand(a, b) > KONTAKT) continue;
            const n = noekkel(a, b);
            const sist = slag.kontakter.get(n);
            slag.kontakter.set(n, slag.tid);
            if (sist === undefined || slag.tid - sist > 4) {
                // Regn begge støtene ut fra stillingen før noen av dem har snudd seg.
                stot(slag, a, b);
                stot(slag, b, a);
            }
            if (!naer.has(a.id)) naer.set(a.id, []);
            if (!naer.has(b.id)) naer.set(b.id, []);
            naer.get(a.id)!.push(b);
            naer.get(b.id)!.push(a);
        }
    }

    for (const e of enheter) {
        if (e.tilstand === 'borte') continue;
        if (e.tilstand === 'flykter') {
            const m = e.sti[0];
            if (m) flytt(slag, e, m, dt, 1.25);
            if (m && avstand(e, m) < 6) e.sti.shift();
            if (!e.sti.length) e.tilstand = 'borte';
            continue;
        }
        const kontakt = naer.get(e.id);
        // Målet er nådd eller borte: finn et nytt i nærheten, ellers stå.
        if (e.ordre.slag === 'angrip') {
            const maal = enheter[e.ordre.id];
            if (!kampklar(maal) || maal.skjult) {
                let ny: Enhet | undefined;
                for (const t of enheter) {
                    if (t.side === e.side || !kampklar(t) || t.skjult || avstand(e, t) > 150)
                        continue;
                    if (!ny || avstand(e, t) < avstand(e, ny)) ny = t;
                }
                const { flokk, videre } = e;
                giOrdre(slag, e, ny ? { slag: 'angrip', id: ny.id } : { slag: 'staa' });
                Object.assign(e, { flokk, videre });
            }
        }
        let bort = false;
        if (kontakt && e.ordre.slag === 'gaa' && e.sti.length) {
            // Går veien bort fra fienden, river de seg løs. Går den gjennom, må de slåss.
            const v = vinkelTil(e, e.sti[0]);
            bort = kontakt.every((t) => vinkelAvvik(v, vinkelTil(e, t)) > 0.9);
        }
        if (kontakt && !bort) {
            e.tilstand = 'kamp';
            const { ordre } = e;
            const maal =
                (ordre.slag === 'angrip' && kontakt.find((t) => t.id === ordre.id)) ||
                kontakt.find((t) => t.id === e.motstander) ||
                kontakt.reduce((a, b) => (avstand(e, a) < avstand(e, b) ? a : b));
            e.motstander = maal.id;
            e.sistUro = slag.tid;
            e.tilsprang = 0;
            e.krefter = Math.max(0, e.krefter - 1.1 * dt);
            snuMot(e, vinkelTil(e, maal), iVegg(slag, e) ? 0.6 : 1.6, dt);
            slaa(slag, e, maal, dt);
            continue;
        }
        e.motstander = null;
        let maal: Punkt | undefined;
        if (e.ordre.slag === 'gaa') {
            const { saa } = e.ordre;
            if (e.sti.length && avstand(e, e.sti[0]) < (e.sti.length > 1 ? 12 : 5)) e.sti.shift();
            maal = e.sti[0];
            // Mot slutten av veien tar de sikte på fienden, som kan ha flyttet seg.
            if (saa !== undefined && (e.sti.length <= 3 || avstand(e, enheter[saa]) < 90)) {
                giOrdre(slag, e, { slag: 'angrip', id: saa });
                continue;
            }
            if (!maal) {
                e.ordre = { slag: 'staa' };
                e.maksFart = Infinity;
            }
        } else if (e.ordre.slag === 'angrip') {
            const t = enheter[e.ordre.id];
            const skytter = e.type === 'bue' && e.piler > 0 && avstand(e, t) < REKKEVIDDE * 0.92;
            if (!skytter) {
                e.stiAlder -= dt;
                if (e.stiAlder <= 0) {
                    e.sti = finnSti(kart, e.type, e, t);
                    e.stiAlder = 0.8;
                }
                if (e.sti.length > 1 && avstand(e, e.sti[0]) < 8) e.sti.shift();
                maal = e.sti.length > 1 ? e.sti[0] : t;
            }
        }
        if (maal) {
            e.tilstand = 'marsj';
            flytt(slag, e, maal, dt);
        } else {
            e.tilstand = 'klar';
            e.tilsprang = 0;
            e.krefter = Math.min(100, e.krefter + 1.6 * dt);
            // Uten noe å gjøre vender de seg rolig mot den nærmeste fienden de ser.
            let t: Enhet | undefined;
            for (const f of enheter) {
                if (f.side === e.side || !kampklar(f) || f.skjult || avstand(e, f) > 220) continue;
                if (!t || avstand(e, f) < avstand(e, t)) t = f;
            }
            if (t && slag.tid > e.nesteSkudd - 1) snuMot(e, vinkelTil(e, t), 0.8, dt);
            else if (!t && e.vend !== null) snuMot(e, e.vend, 2, dt);
            if (e.type === 'bue') skyt(slag, e);
        }
        if (slag.tid - e.sistUro > 4) {
            e.mot = Math.min(40 + e.styrke * 0.6, e.mot + 1.8 * dt);
        }
    }

    // Folk tar plass. Egne avdelinger glir forbi hverandre, fiender stenger veien.
    for (let i = 0; i < enheter.length; i++) {
        const a = enheter[i];
        if (!kampklar(a)) continue;
        for (let j = i + 1; j < enheter.length; j++) {
            const b = enheter[j];
            if (!kampklar(b)) continue;
            const egne = a.side === b.side;
            const plass = egne ? EGEN_PLASS : KONTAKT - 8;
            const d = avstand(a, b);
            if (d >= plass) continue;
            const v = d < 0.5 ? slag.tilfeldig() * Math.PI * 2 : vinkelTil(a, b);
            const iFart = a.tilstand === 'marsj' || b.tilstand === 'marsj';
            const paaBru = erBru(kart, a.x, a.y) || erBru(kart, b.x, b.y);
            const press = (plass - d) * (egne && iFart && !paaBru ? 0.05 : 0.35);
            const dytt = (e: Enhet, fortegn: number, andel: number) => {
                const x = e.x + Math.cos(v) * press * fortegn * andel;
                const y = e.y + Math.sin(v) * press * fortegn * andel;
                if (framkommelig(kart, x, y)) {
                    e.x = x;
                    e.y = y;
                }
            };
            // En avdeling i nærkamp lar seg ikke skyve av sine egne.
            dytt(a, -1, egne && a.tilstand === 'kamp' ? 0.1 : 0.5);
            dytt(b, 1, egne && b.tilstand === 'kamp' ? 0.1 : 0.5);
        }
    }

    for (const e of enheter) {
        if (kampklar(e) && (e.mot <= FLUKT_MOT || e.styrke <= 12)) flykt(slag, e);
    }

    if (slag.pilskurer.length && slag.tid - slag.pilskurer[0].tid > 1) slag.pilskurer.shift();

    const k0 = kampkraft(slag, 0);
    const k1 = kampkraft(slag, 1);
    if (k0 < GIR_OPP || k1 < GIR_OPP) {
        slag.vinner = k0 >= k1 ? 0 : 1;
        const taper: Side = slag.vinner === 0 ? 1 : 0;
        for (const e of enheter) if (e.side === taper && kampklar(e)) flykt(slag, e);
    } else if (slag.tid >= slag.oppsett.tidsgrense) {
        slag.vinner = slag.oppsett.vedTid;
        slag.paaTid = true;
    }
};

/** Etter at slaget er avgjort: la de som flykter, løpe ferdig. Endrer ikke regnskapet. */
export const stegEtterpaa = (slag: Slag) => {
    slag.tid += STEG;
    for (const e of slag.enheter) {
        if (e.tilstand !== 'flykter') {
            if (e.tilstand !== 'borte') e.tilstand = 'klar';
            continue;
        }
        const m = e.sti[0];
        if (m) flytt(slag, e, m, STEG, 1.25);
        if (m && avstand(e, m) < 6) e.sti.shift();
        if (!e.sti.length) e.tilstand = 'borte';
    }
};
