// Robotene som prøver den åpne verdenen (scripts/nettverk-verden-sim.mts). De er ikke med i spillet.
import { SILDVARER } from '../sild';
import { ambisjon, mulig } from './ambisjoner';
import { hendelse } from './regi';
import { ansett, giOrdre, kanAnsette, REGIONER } from './faktor';
import {
    avtale,
    avtalepris,
    husPaa,
    kjoperpris,
    kjopUt,
    krigspris,
    rivalfeil,
    startKrig,
} from './rival';
import { type Tiltak, tiltak, utfor } from './raad';
import { giSeg } from './slekt';
import { Verden } from './verden';

export interface Lynne {
    navn: string;
    /** Sekunder mellom hver gang den gjør noe. */
    treg: number;
    /** Hvor mye den liker hvert slag tiltak. */
    liker: Partial<Record<Tiltak['slag'], number>>;
    /** Penger den aldri bruker, i forhold til prisnivået. */
    kasse: number;
    /** Hvilket svar den helst gir på kort: det første, det siste eller et tilfeldig. */
    svar: 'forst' | 'sist' | 'noe';
    skriver: boolean;
    /** Hva den gjør med de andre handelshusene, og om den ansetter hjelpere. */
    rival?: 'kjop' | 'krig' | 'avtale';
    hjelpere?: true;
}
export const LYNNER: Lynne[] = [
    {
        navn: 'kjøpmannen',
        treg: 1.5,
        liker: {},
        kasse: 0,
        svar: 'forst',
        skriver: true,
        rival: 'kjop',
    },
    {
        navn: 'oppdageren',
        treg: 2,
        liker: { speid: 3, vei: 1.6 },
        kasse: 0,
        svar: 'noe',
        skriver: true,
        rival: 'krig',
        hjelpere: true,
    },
    {
        navn: 'byggeren',
        treg: 2,
        liker: { bygg: 1.6, utvid: 2, voks: 2, speid: 0.5 },
        kasse: 20,
        svar: 'forst',
        skriver: false,
        rival: 'avtale',
        hjelpere: true,
    },
    {
        navn: 'den trege',
        treg: 9,
        liker: {},
        kasse: 40,
        svar: 'sist',
        skriver: false,
        hjelpere: true,
    },
    {
        navn: 'den forsiktige',
        treg: 4,
        liker: { speid: 0.3, skip: 0.6 },
        kasse: 150,
        svar: 'sist',
        skriver: true,
    },
];

/** Går starten for seg slik en elev som følger rådene, ville gjort det. */
function starten(g: Verden) {
    const bygg = (by: string, slag: Parameters<Verden['antall']>[1], n = 1) => {
        if (!g.s.byer[by] || g.antall(by, slag) >= n) return false;
        const plass = g.besteTomt(by, slag);
        return plass >= 0 && g.bygg(by, plass, slag);
    };
    const vei = (slag: 'land' | 'sjo', a: string, b: string) =>
        g.s.byer[b] && !!g.koble(slag, a, b);
    return (
        bygg('lubeck', 'hogst') ||
        bygg('luneburg', 'saltverk') ||
        vei('land', 'lubeck', 'luneburg') ||
        bygg('skanor', 'fiske') ||
        vei('sjo', 'lubeck', 'skanor') ||
        bygg('lubeck', 'bokker') ||
        bygg('skanor', 'salteri') ||
        vei('land', 'lubeck', 'hamburg') ||
        (g.klar('lubeck') && g.voks('lubeck'))
    );
}

/** Tallene en gate trenger etter at en robot har spilt. */
export interface Resultat {
    lynne: string;
    fro: number;
    aar: number;
    mark: number;
    byer: number;
    nivaaer: number;
    evner: string[];
    hendelser: { id: string; aar: number }[];
    lagt: string[];
    laan: number;
    /** Lengste tid uten at noe ble solgt, i år. */
    stille: number;
    startAar: number;
    feil: string[];
    kb: number;
    /** Handelshusene ved slutten: hvor mange hus de har, hvor mange som er gitt opp, og hvor mange eleven fikk bort. */
    rivalhus: number;
    /** Lederne huset har hatt, og gangene pesten har vært innom. */
    ledere: number;
    pest: number;
    ute: number;
    tatt: number;
}

/** Ber spillet om noe som ikke går an? */
export function umulig(g: Verden): string[] {
    const ut: string[] = [];
    const f = g.s.folk;
    for (const b of [
        ...f.best,
        ...(f.brev?.vare ? [{ hvem: f.brev.hvem, vare: f.brev.vare }] : []),
    ])
        if (!g.kanLages(b.vare)) ut.push(`bestilling på ${b.vare} fra ${b.hvem}`);
    for (const id of g.v.tilbud) if (!mulig(g, ambisjon(id))) ut.push(`tilbudet ${id}`);
    const h = g.kort;
    if (h) {
        const d = hendelse(h.id);
        if (!d.valg.some((v) => !v.koster && (!v.kan || v.kan(g, h))))
            ut.push(`kortet ${h.id} uten gratis svar`);
    }
    ut.push(...rivalfeil(g));
    if (!g.v.slekt!.leder.lynne || !g.v.slekt!.leder.navn) ut.push('lederen mangler noe');
    if (!Number.isFinite(g.s.mark) || g.s.mark < 0) ut.push(`mark ${g.s.mark}`);
    for (const b of g.byer)
        for (const v of SILDVARER)
            if (!(b.lager[v] >= 0)) ut.push(`lager ${v} i ${b.id}: ${b.lager[v]}`);
    return ut;
}

/** Tar for seg ett av husene til de andre, slik en elev som liker det, ville gjort. */
function motRivalene(g: Verden, hva: NonNullable<Lynne['rival']>) {
    for (const r of g.v.rivaler!.hus)
        for (const h of r.hus) {
            const { by, plass } = h;
            if (!husPaa(g, by, plass)) continue;
            if (hva === 'kjop' && kjoperpris(g, r, h) < g.s.mark * 0.25)
                return kjopUt(g, by, plass);
            if (hva === 'krig' && krigspris(g, h) < g.s.mark * 0.6 && startKrig(g, by, plass))
                return true;
            if (hva === 'avtale' && avtalepris(g, r) < g.s.mark * 0.6 && avtale(g, by, plass))
                return true;
        }
    return false;
}

/** Lar roboten spille. `ferdig` får verdenen slik den ble, så den kan ses på i nettleseren. */
export function spill(
    l: Lynne,
    fro: number,
    aar: number,
    dt = 0.2,
    ferdig?: (g: Verden) => void
): Resultat {
    let g = new Verden(undefined, fro);
    const feil = new Set<string>();
    const hendelser: Resultat['hendelser'] = [];
    const evner: string[] = [];
    let [vent, sist, stille, startAar, solgt, vurdert] = [0, 0, 0, -1, 0, -1];
    let plan: Tiltak[] = [];
    let trekk = fro;
    for (let tid = 0; g.aar < aar && tid < aar * 84 * 3; tid += dt) {
        if (g.velger) {
            for (const x of umulig(g)) feil.add(x);
            const n = l.svar === 'forst' ? 0 : l.svar === 'sist' ? 2 : trekk++ % 3;
            g.velgAmbisjon(g.v.tilbud[Math.min(n, g.v.tilbud.length - 1)]);
        }
        const kort = g.kort;
        if (kort) {
            for (const x of umulig(g)) feil.add(x);
            hendelser.push({ id: kort.id, aar: Math.round((g.s.tid / 84) * 100) / 100 });
            const n = hendelse(kort.id).valg.length;
            const rekke = [...Array(n).keys()];
            if (l.svar === 'sist') rekke.reverse();
            if (l.svar === 'noe') rekke.unshift(trekk++ % n);
            if (!rekke.some((i) => g.svar(i))) {
                feil.add(`får ikke svart på ${kort.id}`);
                break;
            }
        }
        g.steg(dt);
        for (const h of g.hendelser) if (h.type === 'naadd') evner.push(h.tekst!);
        g.hendelser.length = 0;
        const alt = SILDVARER.reduce((n, v) => n + g.s.solgt[v], 0);
        if (alt !== solgt) [solgt, sist] = [alt, g.s.tid];
        if (g.fri) stille = Math.max(stille, g.s.tid - sist);
        if (startAar < 0 && g.fri) startAar = g.s.tid / 84;
        vent -= dt;
        // Valget av ambisjon dekker skjermen, så ingenting annet kan gjøres før det
        if (vent > 0 || g.velger) continue;
        vent = l.treg;
        const f = g.s.folk;
        if (f.brev) {
            if (f.brev.valg) {
                if (!g.velg(0)) g.velg(1);
            } else if (l.skriver) g.lov();
            else g.avslaa();
        }
        if (!g.fri) {
            starten(g);
            continue;
        }
        for (const x of umulig(g)) feil.add(x);
        // Rådet regnes ut på nytt et par ganger i året, ellers blir testen treg
        if (!plan.length || g.s.tid - vurdert > 12) {
            vurdert = g.s.tid;
            plan = tiltak(g)
                .map((t) => ({ ...t, verdi: t.verdi * (l.liker[t.slag] ?? 1) }))
                .sort((a, b) => b.verdi - a.verdi)
                .slice(0, 6);
        }
        const kasse = l.kasse * g.dyrere;
        const i = plan.findIndex((t) => t.pris + kasse <= g.s.mark);
        if (i >= 0 && (i === 0 || plan[i].verdi > plan[0].verdi * 0.5)) {
            utfor(g, plan[i]);
            plan = [];
        }
        // Sjørøvere: et vaktskip på veien der det trengs mest
        const farlig = g.s.ruter.find((r) => !r.vakt && g.farlig(r).length);
        if (farlig && l.treg < 5) g.kjopVakt(farlig.id);
        if (Math.floor(g.s.tid / 21) !== Math.floor((g.s.tid - l.treg) / 21)) {
            if (l.rival) motRivalene(g, l.rival);
            if (l.navn === 'byggeren') giSeg(g);
            if (l.hjelpere)
                for (const r of REGIONER)
                    if (kanAnsette(g, r.id) && ansett(g, r.id)) giOrdre(g, r.id, 'alt');
        }
        // Halvveis lagres og lastes spillet, for å se at alt er med
        if (g.aar === Math.floor(aar / 2) && !hendelser.some((h) => h.id === '-')) {
            const kopi = JSON.stringify(g.s);
            g = new Verden(JSON.parse(kopi));
            if (JSON.stringify(g.s) !== kopi) feil.add('lagringen endret noe');
            hendelser.push({ id: '-', aar: g.aar });
        }
    }
    ferdig?.(g);
    return {
        lynne: l.navn,
        fro,
        aar: g.aar,
        mark: Math.round(g.s.mark),
        byer: g.byer.length,
        nivaaer: g.byer.reduce((n, b) => n + b.nivaa, 0),
        evner,
        hendelser: hendelser.filter((h) => h.id !== '-'),
        lagt: g.byer.flatMap((b) =>
            b.tomter.flatMap((t) => (t ? [`${b.id}:${t.slag}${t.trinn}`] : []))
        ),
        laan: g.s.laan,
        stille: Math.round((stille / 84) * 10) / 10,
        startAar: Math.round(startAar * 10) / 10,
        feil: [...feil],
        ledere: g.v.slekt!.tidligere.length + 1,
        pest: g.v.pest!.ganger,
        rivalhus: g.v.rivaler!.hus.reduce((n, r) => n + r.hus.length, 0),
        ute: g.v.rivaler!.ute.length,
        tatt: g.v.rivaler!.tatt,
        kb: Math.round(JSON.stringify(g.s).length / 1024),
    };
}
