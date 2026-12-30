// Verden som lever. Noen få tall for hvert sted, regnet videre litt om gangen.
// Samme kode kan kjøres på tjeneren hvert tiende minutt, eller på maskinen til én elev.

import { BASER } from './baser';
import { LAND, STED, VEI, type Land } from './kart';
import { klem, lagTilfeldig } from './tall';
import { TING, type Tingen, type Vare } from './ting';

export type Handelsvare = 'leire' | 'silke' | 'fett' | 'jern' | 'varmestein' | 'stjernemalm';
export const HANDEL: Handelsvare[] = [
    'leire',
    'silke',
    'fett',
    'jern',
    'varmestein',
    'stjernemalm',
];
export type Nyhet = {
    t: number;
    slag: 'stengt' | 'nytt' | 'apnet' | 'bygd' | 'pris' | 'taake' | 'ran';
    tekst: string;
    sted: number;
};
export type Verden = {
    v: 1;
    /** Dager siden verden begynte. */
    dag: number;
    fro: number;
    /** Hvor mange monstre det er ved hvert sted, 0-10. */
    m: number[];
    /** Dagen monstrene slo leir ved veien inn, eller 0. Selve basen kan ikke tas. */
    stengt: number[];
    kjent: boolean[];
    trafikk: number[];
    /** Hvor mange som er innom på en vanlig dag akkurat nå. */
    flyt: number[];
    /** Hvor stor basen er blitt, 0-3. Det du trenger, står der uansett. */
    hus: number[];
    /** Hvor mye av leiren som står igjen, 0-1. */
    leir: number[];
    lager: Record<Handelsvare, number>;
    pris: Record<Handelsvare, number>;
    /** Prisene for ti dager siden, så vi ser når noe hopper. */
    forrige: Record<Handelsvare, number>[];
    varslet: Record<string, number>;
    lyst: number[];
    nyheter: Nyhet[];
    /** Rester av jakt siden forrige steg. */
    jaktet: number[];
};
const NABO = STED.map((s) =>
    VEI.filter((v) => v.includes(s.i)).map((v) => (v[0] === s.i ? v[1] : v[0]))
);
const landAv = (i: number) => STED[i].land as Land;
/** De to stedene i Dalen. Monstrene har alltid minst ett av dem, så ingen må gå til Fjellet for å jage dem. */
export const NAERE = STED.filter((s) => s.land === 'dal').map((s) => s.i);
const naer = (i: number) => NAERE.includes(i);
/** Leirene i Dalen er små, så folk går rundt dem. Andre tatte steder kommer ingen forbi. */
export const sperret = (w: Verden, i: number) => !!w.stengt[i] && !naer(i);
const lik = <T>(f: (k: Handelsvare) => T) =>
    Object.fromEntries(HANDEL.map((k) => [k, f(k)])) as Record<Handelsvare, T>;
/** Grunnprisen i kobber. Det samme som byen betaler på en vanlig dag. */
const GRUNN = lik((k) => TING[k].pris);
const VILL: Record<Land, number> = {
    dal: 0.5,
    skog: 0.8,
    kyst: 0.75,
    fjell: 0.95,
    ild: 1.05,
    taake: 0.7,
};
/** Folk på tre nivåer, og hvor mange det er av hver. De blir flinkere etter hvert. */
const FOLK = [
    { niva: 6, del: 0.45 },
    { niva: 32, del: 0.33 },
    { niva: 68, del: 0.22 },
];

export const nyVerden = (fro: number): Verden => {
    const r = lagTilfeldig(fro * 31 + 7),
        trygg = STED.map((s) => s.land === 'by' || s.land === 'dal');
    return {
        v: 1,
        dag: 0,
        fro,
        m: STED.map((s) => (s.land === 'by' ? 0 : s.land === 'dal' ? 1.5 + r() * 2 : 5 + r() * 2)),
        stengt: trygg.map((t) => (t ? 0 : 0.01)),
        kjent: trygg,
        trafikk: STED.map(() => 0),
        flyt: STED.map(() => 0),
        hus: STED.map(() => 0),
        leir: STED.map(() => 1),
        lager: lik(() => 30),
        pris: { ...GRUNN },
        forrige: [],
        varslet: {},
        lyst: STED.map(() => 1),
        nyheter: [],
        jaktet: STED.map(() => 0),
    };
};
/** Verden har levd en stund før noen kommer, så det er noe å lese på tavla. */
export const startVerden = (fro: number, folk: number, dager = 26) => {
    const w = nyVerden(fro);
    for (let i = 0; i < dager * 12; i++) stegVerden(w, 1 / 12, folk);
    return w;
};
/** Korteste vei fra byen til hvert sted. Farlige steder teller som lengre, og stengte steder kan ikke passeres. */
export const veiene = (w: Verden) => {
    const d = STED.map(() => 1e9),
        fra = STED.map(() => -1),
        ferdig = new Set<number>();
    d[0] = 0;
    for (;;) {
        let u = -1;
        for (let i = 0; i < d.length; i++)
            if (!ferdig.has(i) && d[i] < 1e9 && (u < 0 || d[i] < d[u])) u = i;
        if (u < 0) break;
        ferdig.add(u);
        if (sperret(w, u)) continue;
        for (const v of NABO[u]) {
            const k = d[u] + 1 + w.m[v] * 0.16 + (STED[v].land === 'taake' ? 1.5 : 0);
            if (k < d[v]) {
                d[v] = k;
                fra[v] = u;
            }
        }
    }
    return STED.map((_, i) => {
        if (d[i] >= 1e9) return null;
        const p: number[] = [];
        for (let k = i; k > 0; k = fra[k]) p.unshift(k);
        return p;
    });
};
const si = (w: Verden, slag: Nyhet['slag'], tekst: string, sted: number) => {
    w.nyheter.push({ t: w.dag, slag, tekst, sted });
    if (w.nyheter.length > 40) w.nyheter.shift();
};
/** Monstrene slår leir i Dalen, der det er flest av dem fra før. */
const tarNaer = (w: Verden, ikke = 0) => {
    if (NAERE.some((i) => w.stengt[i])) return;
    const i = NAERE.filter((k) => k !== ikke).reduce((a, b) => (w.m[b] > w.m[a] ? b : a));
    w.stengt[i] = w.dag;
    w.leir[i] = 1;
    si(
        w,
        'stengt',
        ikke
            ? `${LAND.dal.dyr} flyktet, og slo ny leir ved veien inn til ${STED[i].navn}.`
            : `${LAND.dal.dyr} har slått leir ved veien inn til ${STED[i].navn}.`,
        i
    );
};
export const taTilbake = (w: Verden, i: number, hvem = 'Elevene') => {
    const dager = Math.round(w.dag - w.stengt[i]),
        forste = !w.kjent[i];
    w.kjent[i] = true;
    w.stengt[i] = 0;
    w.leir[i] = 1;
    w.m[i] = Math.min(w.m[i], 2.5);
    // Folk tør å komme igjen, og bygger mer. Bak tåka bor det ingen.
    if (landAv(i) !== 'taake') w.hus[i] = Math.max(w.hus[i], 2);
    si(
        w,
        forste ? 'nytt' : 'apnet',
        forste
            ? `${hvem} jaget monstrene bort fra veien til ${STED[i].navn}.`
            : `${hvem} jaget monstrene ved ${STED[i].navn} etter ${dager === 1 ? 'én dag' : `${Math.max(1, dager)} dager`}.`,
        i
    );
    if (naer(i)) tarNaer(w, i);
};
/** Regner verden fram. `dt` er i dager, `folk` er hvor mange andre som er ute og henter og jakter. */
export const stegVerden = (w: Verden, dt: number, folk = 34) => {
    const r = lagTilfeldig(w.fro * 7919 + Math.floor(w.dag * 144) * 104729),
        for_ = Math.floor(w.dag);
    w.dag += dt;
    const veier = veiene(w),
        // Folk blir flinkere de første ukene.
        ukjent = klem(1 - w.dag / 28, 0, 1),
        andel = FOLK.map((f, i) => (i === 0 ? f.del + (1 - f.del) * ukjent : f.del * (1 - ukjent))),
        samle = STED.map(() => 0),
        jakte = STED.map(() => 0);
    FOLK.forEach((f, c) => {
        const valg: [number, 0 | 1, number][] = [];
        for (const s of STED) {
            const p = veier[s.i];
            if (!s.i || !p) continue;
            const land = landAv(s.i),
                L = LAND[land];
            if (f.niva + (1 - ukjent) * 6 < L.niva * 0.9) continue;
            const tap = Math.min(
                0.6,
                p.reduce((a, i) => a + w.m[i] * 0.012, 0)
            );
            if (!sperret(w, s.i))
                valg.push([
                    s.i,
                    0,
                    (2.6 + f.niva * 0.02) * w.pris[L.vare as Handelsvare] * (1 - tap) -
                        (L.niva > 1 ? 3 : 0),
                ]);
            valg.push([
                s.i,
                1,
                (3 + w.m[s.i] * 2.1 * (sperret(w, s.i) ? 2.3 : 1)) * (1 + L.niva / 90) - 3,
            ]);
        }
        const vekt = valg.map(([i, , p]) =>
                Math.max(0, Math.exp(Math.min(9, (p * w.lyst[i]) / 7)) - 1)
            ),
            sum = vekt.reduce((a, b) => a + b, 0) + 6;
        const n = folk * andel[c] * 0.55;
        valg.forEach(([i, slag], k) => ((slag ? jakte : samle)[i] += (n * vekt[k]) / sum));
    });
    const inn = lik(() => 0),
        bruk = lik(() => 0);
    const innom = STED.map(() => 0);
    let turer = 0;
    for (const s of STED) {
        if (!s.i) continue;
        const i = s.i;
        turer += samle[i] + jakte[i] * 3;
        inn[LAND[landAv(i)].vare as Handelsvare] += samle[i] * 3;
        w.trafikk[i] += (samle[i] + jakte[i]) * dt;
        for (const k of veier[i] ?? []) {
            w.trafikk[k] += (samle[i] + jakte[i]) * 0.25 * dt;
            innom[k] += samle[i] + jakte[i];
        }
        // Flere monstre der ingen jakter. Fulle steder smitter over på naboen.
        w.m[i] +=
            (0.2 * VILL[landAv(i)] * w.m[i] * (1 - w.m[i] / 10) + 0.06) * dt -
            jakte[i] * 0.78 * dt -
            w.jaktet[i] +
            (r() - 0.5) * 0.9 * Math.sqrt(dt);
        w.jaktet[i] = 0;
        if (w.m[i] > 8) for (const n of NABO[i]) if (n) w.m[n] += 0.1 * dt;
        w.leir[i] = Math.min(1, w.leir[i] + dt * 0.5);
    }
    bruk.leire = turer * 0.26 + folk * 0.05;
    bruk.silke = turer * 0.075 + folk * 0.03;
    bruk.fett = turer * 0.075 + folk * 0.03;
    bruk.jern = turer * 0.09 + folk * 0.03;
    bruk.varmestein = turer * 0.05 * (1 - ukjent);
    bruk.stjernemalm = turer * 0.025 * (1 - ukjent);
    for (const g of HANDEL) {
        w.lager[g] = Math.max(0, w.lager[g] * (1 - 0.03 * dt) + (inn[g] - bruk[g]) * dt);
        const mal =
            GRUNN[g] *
            klem(
                ((folk * 0.25 + bruk[g] * 2) / (w.lager[g] + folk * 0.14)) ** 0.7,
                g === 'leire' ? 1 : 0.6,
                5
            );
        w.pris[g] += (mal - w.pris[g]) * Math.min(1, 0.25 * dt);
    }
    for (const s of STED) {
        const i = s.i;
        if (!i) continue;
        w.m[i] = klem(w.m[i], 0.3, 10);
        w.flyt[i] += (innom[i] - w.flyt[i]) * Math.min(1, dt * 0.6);
        if (!w.stengt[i] && w.m[i] >= 8) {
            w.stengt[i] = w.dag;
            w.leir[i] = 1;
            si(
                w,
                'stengt',
                `${LAND[landAv(i)].dyr} har slått leir ved veien inn til ${s.navn}. Det er farlig å gå dit.`,
                i
            );
        } else if (sperret(w, i) && w.m[i] < 3) taTilbake(w, i, 'Jegere fra byen');
        const h = w.trafikk[i] > 120 ? 3 : w.trafikk[i] > 60 ? 2 : w.trafikk[i] > 26 ? 1 : 0;
        if (h > w.hus[i] && s.land !== 'taake' && !w.stengt[i]) {
            w.hus[i] = h;
            si(
                w,
                'bygd',
                h === 1
                    ? `Noen bygde et nytt hus ${BASER[i].paa}. Mange går forbi der.`
                    : h === 2
                      ? `Det blir stadig flere hus ${BASER[i].paa}.`
                      : `Nå er det mye liv ${BASER[i].paa}. Det er flere hus der enn før.`,
                i
            );
        }
    }
    tarNaer(w);
    if (Math.floor(w.dag) === for_) return;
    /* én gang om dagen */
    for (let i = 0; i < w.lyst.length; i++)
        w.lyst[i] = klem(w.lyst[i] + (r() - 0.5) * 0.5 + (1 - w.lyst[i]) * 0.12, 0.35, 1.7);
    w.forrige.push({ ...w.pris });
    if (w.forrige.length > 11) w.forrige.shift();
    const f = w.forrige[0];
    for (const g of HANDEL)
        if (
            w.dag > 10 &&
            w.pris[g] / f[g] > 1.45 &&
            w.pris[g] - f[g] > 1.8 &&
            w.dag - (w.varslet[g] ?? 0) > 12
        ) {
            w.varslet[g] = w.dag;
            const kilder = STED.filter((s) => s.i && LAND[landAv(s.i)].vare === g),
                skyld =
                    kilder.find((s) => w.stengt[s.i]) ??
                    (kilder.some((k) => veier[k.i])
                        ? undefined
                        : STED.find(
                              (s) => w.stengt[s.i] && kilder.some((k) => NABO[k.i].includes(s.i))
                          ));
            si(
                w,
                'pris',
                `${TING[g].navn} er dyrt nå: ${Math.round(w.pris[g])} kobber.${skyld ? ` Monstrene ligger ved ${skyld.navn}, så ingen får hentet mer.` : ' Har du noe, så selg!'}`,
                skyld?.i ?? 0
            );
        }
    if (Math.floor(w.dag) % 30 === 0) {
        for (const s of STED)
            if (s.land === 'taake') {
                w.stengt[s.i] = w.dag;
                w.m[s.i] = 5 + r();
                w.kjent[s.i] = false;
            }
        si(
            w,
            'taake',
            'Tåka letter og legger seg på nytt. Tåkelandet er et nytt sted, også for de beste.',
            14
        );
    }
};
/** Det eleven gjør, flytter verden litt. */
export const jaktVed = (w: Verden, i: number, styrke: number) => {
    if (i > 0) w.jaktet[i] += 0.03 * styrke;
};
export const solgtTil = (w: Verden, g: Handelsvare, n: number) => {
    w.lager[g] = Math.max(0, w.lager[g] + n / 8);
    w.pris[g] = klem(w.pris[g] * (1 - n * 0.006), GRUNN[g] * 0.5, GRUNN[g] * 5);
};
/** Hvilken av de seks varene som bestemmer prisen på en ting. */
export const DRIVER: Partial<Record<Tingen, Handelsvare>> = {
    leire: 'leire',
    krukke: 'leire',
    ild: 'leire',
    aate: 'leire',
    royk: 'leire',
    is: 'leire',
    silke: 'silke',
    tau: 'silke',
    fett: 'fett',
    olje: 'fett',
    jern: 'jern',
    jernbarre: 'jern',
    varmestein: 'varmestein',
    stjernemalm: 'stjernemalm',
};
export const prisPaa = (w: Verden, t: Tingen) => {
    const g = DRIVER[t];
    if (!g) return TING[t].pris;
    // Ferdige ting følger råvaren, men bare halvveis, for resten er arbeid.
    const k = w.pris[g] / GRUNN[g];
    return TING[t].pris * (t === (g as Vare) ? k : 0.5 + 0.5 * k);
};
export const naermesteSted = (x: number, z: number) => {
    let b = 0,
        d = 1e12;
    for (const s of STED) {
        const a = (s.x - x) ** 2 + (s.z - z) ** 2;
        if (a < d) {
            d = a;
            b = s.i;
        }
    }
    return b;
};

/* ---------- oppdragene på tavla ---------- */
export type Oppdrag = {
    id: string;
    slag: 'lever' | 'sted' | 'jakt' | 'gard' | 'reis';
    tekst: string;
    om: string;
    lonn: number;
    ting?: Tingen;
    n: number;
    sted?: number;
    /** Gården det gjelder, se gardene.ts. */
    gard?: string;
    fra?: number;
};
/** Et oppdrag du har tatt, og hvor langt du var da du tok det. */
export type Tatt = { o: Oppdrag; fra: number };
/** Så mange kan du ha på en gang. */
export const MAKSOPPDRAG = 5;
/** Så mange av varen spør tavla etter: færre av det som er dyrt. */
const saaMange = (t: Tingen) => (TING[t].pris > 10 ? 6 : TING[t].pris > 4 ? 8 : 10);
/** Hvor eleven finner varen. Teksten på selve tingen passer til alt annet. */
const finnDen: Partial<Record<Tingen, string>> = {
    leire: 'Grav den opp ved elva.',
    skinn: 'Du får det av ulv.',
    fett: 'Du får det av troll og tusser.',
    fisk: 'Finn vann, og kast ut snøret.',
};
/**
 * Oppdragene på tavla i base nummer `her`. De kommer av hvor du er og hva som faktisk skjer der. Når basen ikke har
 * mer å lære deg, sender den deg videre.
 */
export const oppdragene = (
    w: Verden,
    niva: number,
    her = 0,
    /** Basene du alt har vært på. */
    kjente: readonly number[] = []
): Oppdrag[] => {
    const ut: Oppdrag[] = [],
        dag = Math.floor(w.dag),
        b = BASER[her],
        ferdig = niva >= b.til;
    if (ferdig)
        for (const i of b.neste.filter((q) => !kjente.includes(q)))
            ut.push({
                id: `reis${i}`,
                slag: 'reis',
                sted: i,
                n: 1,
                lonn: 30 + BASER[i].fra * 4,
                tekst: `De trenger deg ${BASER[i].paa}`,
                om: 'Vi klarer oss nå. Gå dit og se deg rundt.',
            });
    if (!her)
        ut.push({
            id: `leire${dag}`,
            slag: 'lever',
            ting: 'leire',
            n: 10,
            lonn: Math.max(26, Math.round(w.pris.leire * 13)),
            tekst: 'Krukkemakeren vil ha ti leire',
            om: finnDen.leire!,
        });
    else
        for (const t of b.varer) {
            const n = saaMange(t);
            ut.push({
                id: `${t}${dag}.${her}`,
                slag: 'lever',
                ting: t,
                n,
                lonn: Math.max(16, Math.round(prisPaa(w, t) * n * 1.3)),
                tekst: `Skaff ${n} ${TING[t].navn.toLowerCase()}`,
                om: finnDen[t] ?? TING[t].om,
            });
        }
    // Det som er dyrt akkurat nå. Vi spør bare om noe eleven er sterk nok til å hente.
    const dyr = HANDEL.filter(
        (g) =>
            w.pris[g] / GRUNN[g] > 1.25 &&
            g !== 'leire' &&
            !b.varer.includes(g) &&
            BASER.some((q) => q.varer.includes(g) && q.fra <= niva + 2)
    ).sort((x, y) => w.pris[y] / GRUNN[y] - w.pris[x] / GRUNN[x])[0];
    if (dyr)
        ut.push({
            id: `${dyr}${dag}`,
            slag: 'lever',
            ting: dyr,
            n: 5,
            lonn: Math.round(w.pris[dyr] * 7),
            tekst: `Alle mangler ${TING[dyr].navn.toLowerCase()}`,
            om: TING[dyr].om,
        });
    // Leiren ved veien inn hit. I Byen er det den som passer best for deg.
    const tatt = her
        ? w.stengt[her]
            ? b
            : undefined
        : BASER.filter((q) => q.i && w.stengt[q.i] && q.fra <= Math.max(niva + 4, 9)).sort(
              (x, y) =>
                  Math.abs(x.fra - niva) - Math.abs(y.fra - niva) || w.stengt[y.i] - w.stengt[x.i]
          )[0];
    if (tatt)
        ut.push({
            id: `sted${tatt.i}.${Math.round(w.stengt[tatt.i])}`,
            slag: 'sted',
            sted: tatt.i,
            n: 1,
            lonn: 50 + tatt.fra * 3,
            tekst: `Jag monstrene ved ${tatt.navn}`,
            om: `${LAND[landAv(tatt.i)].dyr} har slått leir ved veien inn. Slå alle, så er veien trygg igjen.`,
        });
    if (!ferdig || !her)
        ut.push({
            id: her ? `jakt${dag}.${her}` : `jakt${dag}`,
            slag: 'jakt',
            ...(her ? { sted: her } : {}),
            n: 8,
            lonn: 22 + b.fra,
            tekst: her ? `Slå åtte monstre nær ${b.navn}` : 'Slå åtte monstre',
            om: her
                ? 'Alle slags monstre som holder til her i området, teller.'
                : 'Alle slags monstre teller.',
        });
    return ut;
};
