// Eleven i spillet: det som lagres, og de første målene.

import { AASBOKA } from './aasfolk';
import { ELVBOKA } from './elvfolk';
import { BOKNIVA, SVARTBOKA } from './trollfolk';
import type { Laas } from './bytte';
import { HUSBOKA, HUSNIVA } from './husfolk';
import type { Teig } from './teig';
import { KLAERNE, utslitt } from './slitasje';
import { BRYGGA, START } from './oya';
import {
    TOMT,
    antall,
    heltUtstyr,
    erKamp,
    livAv,
    nivaI,
    nyKampxp,
    seigereKampxp,
    hardereKampxp,
    seigereXp,
    nullXp,
    sekktrinn,
    tomSekk,
    type Ferdighet,
    type Sekk,
    type Tingen,
    type Trinn,
    type Utstyr,
    type Xp,
    TING,
} from './ting';

/** `mistet` er sekken fra et fall. Resten er ting det ikke var plass til. */
export type Haug = { x: number; z: number; hule: number; innhold: Sekk; mistet?: boolean };
export type Spiller = {
    v: 1;
    navn: string;
    /** Frøet som bestemmer klær og hår. */
    utseende: number;
    /** Det du har på deg av pynt, pakket i ett tall. Se skatter.ts. */
    paa?: number;
    liv: number;
    penger: number;
    sekk: Sekk;
    bank: Sekk;
    xp: Xp;
    /** Det du har på deg. */
    utstyr: Utstyr;
    /** Pilene i koggeret. */
    piler?: number;
    /** Det du eier og ikke har på deg, for hver plass. Mangler hos dem som aldri har byttet noe. */
    garderobe?: Partial<Record<keyof Utstyr, Trinn[]>>;
    /** Hvor mye hver ting er brukt siden smeden så den sist. Se slitasje.ts. */
    slit?: Record<string, number>;
    /** Hvor mange ganger du har gjort noe. Målene og prøvene leser dette. */
    gjort: Record<string, number>;
    /** Rutene på kartet du har sett, én bit per rute. */
    kart: string;
    /** Stedene du har vært på. */
    steder: number[];
    teig: Teig | null;
    skjote: boolean;
    /** Sekker som ligger igjen der du falt. `hule` er null ute, ellers tallet til hula. */
    hauger?: Haug[];
    /** Det du har låst i et bytte, og hvor mange ganger låsen er lukket og åpnet. Se bytte.ts. */
    /** Formlene i de frie rutene på linja. Se trolldom.ts. */
    linje?: (string | null)[];
    bytte?: Laas;
    byttenr?: number;
    x: number;
    z: number;
};
export const nySpiller = (navn: string, utseende: number): Spiller => {
    const s: Spiller = {
        v: 1,
        navn,
        utseende,
        liv: 0,
        penger: 0,
        sekk: tomSekk(),
        bank: tomSekk(40),
        xp: nullXp(),
        // Du begynner med to tomme hender og fire lommer. Resten lager du selv.
        utstyr: { ...TOMT },
        gjort: {},
        kart: '',
        steder: [0],
        teig: null,
        skjote: false,
        // På stranda, spredt litt, så en klasse som begynner samtidig, ikke står oppå hverandre.
        x: START.x + (((utseende * 0.618) % 1) - 0.5) * START.bredde,
        z: START.z + ((utseende * 0.755) % 1) * 3,
    };
    s.liv = maksLiv(s);
    s.gjort.trinn = 1;
    s.gjort.kampxp = KAMPUTGAVE;
    s.gjort.seig = 1;
    s.gjort.nyeveien = 2;
    return s;
};
export const niva = (s: Spiller, f: Ferdighet) => nivaI(f, s.xp[f]);
/** Hver hjertestein fra de hemmelige hulene gir deg litt mer å gå på. */
export const HJERTELIV = 4;
export const maksLiv = (s: Spiller) => livAv(niva(s, 'slaas')) + teller(s, 'hjerte:*') * HJERTELIV;
/** Gir trening. Svarer med det nye nivået hvis du gikk opp. */
export const tren = (s: Spiller, f: Ferdighet, xp: number) => {
    const for_ = niva(s, f);
    s.xp[f] += Math.max(1, Math.round(xp));
    const na = niva(s, f);
    return na > for_ ? na : 0;
};
export const gjor = (s: Spiller, hva: string, n = 1) => (s.gjort[hva] = (s.gjort[hva] ?? 0) + n);

/** Et tre er felt. De som er felt med kobberøks eller bedre, telles for seg: det er dem Tyra vil se. */
export const felte = (s: Spiller) => {
    gjor(s, 'hogd');
    if (s.utstyr.oks > 1) gjor(s, 'hogd:kobber');
};

/** Hvor mange ganger eleven har gjort noe. «slag:*» teller alt som begynner med «slag:». */
export const teller = (s: Spiller, hva: string) =>
    // Det du har med deg av én ting, også det folk tar vare på.
    hva.startsWith('har:')
        ? antall(s.sekk, hva.slice(4) as Tingen) + antall(s.bank, hva.slice(4) as Tingen)
        : hva.endsWith('*')
          ? Object.keys(s.gjort).filter((k) => k.startsWith(hva.slice(0, -1))).length
          : (s.gjort[hva] ?? 0);

/** Er eleven fortsatt på øya der alle begynner? */
export const paaOya = (s: Pick<Spiller, 'gjort'>) => !s.gjort.iland;
export type Sted =
    /** Et sted på øya. Navnet etter kolonet er plassen i OYSTED. */
    | `oy:${string}`
    /** En av mestrene i byen, med rollen etter kolonet. */
    | `mester:${string}`
    | 'vinge'
    /** Et ørnereir du ikke har vært ved, og en topp du ikke har tatt. */
    | 'reir'
    | 'topp'
    | 'stall'
    | 'tre'
    | 'ledig'
    | 'teig'
    | 'monster'
    | 'trollhule'
    | 'port'
    | 'smie'
    /** Ved, urt og så arbeidsbenken. */
    | 'bue'
    | 'gard'
    | 'grotte'
    | 'lysene'
    /** Historiene i Åsene og ved Elva. */
    | 'aas'
    | 'elv'
    | 'svart'
    | 'hus'
    /** En av basene, med nummeret i `STED`. */
    | `sted:${number}`;
export type Maal = {
    id: string;
    tekst: string;
    /** Navnet på bildet som viser hva det gjelder. */
    ikon: string;
    n: [string, number];
    sted?: Sted;
    ferdig: (s: Spiller) => boolean;
};
const til = (
    id: string,
    tekst: string,
    ikon: string,
    hva: string,
    n: number,
    sted?: Sted,
    /** Andre ting som også viser at eleven er forbi dette. */
    eller: string[] = []
): Maal => ({
    id,
    tekst,
    ikon,
    n: [hva, n],
    sted,
    ferdig: (s) => teller(s, hva) >= n || eller.some((q) => s.gjort[q]),
});
/** De tre lysene på himmelen etter Haugkallen: to kjemper og landet bak tåka. Alle er langt unna. */
export const LYSENE = [
    { id: 'rim', sted: 'Isen', tekst: 'Rimkallen under Isen', gjort: 'kjempe:ishall' },
    { id: 'glo', sted: 'Krateret', tekst: 'Glokallen ved Krateret', gjort: 'kjempe:glo' },
    { id: 'taake', sted: 'Vesttåka', tekst: 'Det som bor i Tåka', gjort: 'sett:taake' },
] as const;
/**
 * Målene tar eleven gjennom spillet, én ting om gangen. På øya lærer hen hvert håndverk ved å trenge det: øksa
 * gir ved, veden gir ei bru, brua gir siv, og sivet gir en sekk. Det siste som lages, er båten til fastlandet.
 * Der tar mestrene i byen over. Alt på øya regnes som gjort når eleven er i land (`iland`).
 */
// prettier-ignore
export const MAAL: Maal[] = [
    // Stranda.
    til('tora', 'Gå bort til Tora', 'tegn:folk', 'mott:tora', 1, 'oy:tora', ['iland']),
    til('plukk', 'Plukk tre pinner og en stein', 'tre', 'plukk', 4, 'oy:pinner', ['lagd:oks1', 'iland']),
    til('oks', 'Lag ei øks på stubben', 'oks1', 'lagd:oks1', 1, 'oy:stubbe', ['iland']),
    til('hogg', 'Hogg ned et tre', 'oks1', 'hogd', 1, 'oy:skog', ['iland']),
    til('bru', 'Reparer brua', 'kloss:gulv', 'oy:planke', 5, 'oy:bru', ['oy:bru', 'iland']),
    // Tunet.
    til('siv', 'Plukk siv ved tjernet', 'siv', 'plukk:siv', 8, 'oy:siv', ['lagd:sekk1', 'iland']),
    til('sekk', 'Flett en sekk hos Runa', 'sekk1', 'lagd:sekk1', 1, 'oy:runa', ['iland']),
    til('fisk', 'Få en fisk på kroken', 'fisk', 'fisket', 1, 'oy:dupp', ['iland']),
    til('mat', 'Stek fisken og spis den', 'stekfisk', 'spist', 1, 'oy:baal', ['iland']),
    til('hakke', 'Lag ei hakke', 'hakke1', 'lagd:hakke1', 1, 'oy:runa', ['iland']),
    til('ras', 'Hakk deg gjennom raset', 'hakke1', 'oy:stein', 5, 'oy:ras', ['oy:ras', 'iland']),
    // Nordsida.
    til('klubbe', 'Lag ei klubbe hos Sverre', 'vaapen1', 'lagd:klubbe', 1, 'oy:sverrebenk', ['iland']),
    til('dukke', 'Øv på halmdukkene', 'vaapen1', 'oy:dukke', 3, 'oy:dukker', ['lagd:skjold1', 'iland']),
    til('skjold', 'Lag et skjold', 'skjold1', 'lagd:skjold1', 1, 'oy:sverrebenk', ['iland']),
    til('seil', 'Ta seilet tilbake fra tussene', 'vaapen1', 'oy:seil', 1, 'oy:leir', ['iland']),
    til('baat', 'Gjør båten ferdig', 'tegn:baat', 'oy:baat', 1, 'oy:baat', ['iland']),
    til('reis', 'Seil til fastlandet', 'tegn:baat', 'iland', 1, 'oy:baat'),
    // Byen og mestrene. Embla ser deg fra knausen, og det første sverdet smir du av malm du har hakket selv.
    til('by', 'Gå mot Klokkeheim. Noen vinker til deg', 'bygg:port', 'hilst', 1, 'port', ['mottatt', 'skjote', 'teig']),
    til('sverd', 'Smi ditt første sverd', 'vaapen2', 'lagd:sverd1', 1, 'smie', ['prove:smed1', 'skjote', 'teig', 'kjempe:dal']),
    til('prover', 'Klar tre oppdrag hos mestrene', 'tegn:rang', 'prove', 3, 'mester:smed', ['skjote', 'teig', 'kjempe:dal']),
    til('bue', 'Lag deg en bue', 'bue1', 'lagd:bue1', 1, 'bue', ['skjote', 'teig', 'hule', 'kjempe:dal']),
    til('skjote', 'Torkel har et stykke land til deg', 'skilt:tomt', 'skjote', 1, 'mester:tomt', ['teig']),
    // `tomtfull` står bare mens hver eneste tomt i landet er tatt. Da går historien videre uten et hjem.
    til('teig', 'Velg en ledig tomt', 'kloss:vegg', 'teig', 1, 'ledig', ['tomtfull']),
    // Den første natta ute.
    til('ly', 'Sett opp teltet før det blir mørkt', 'bygg:telt', 'bygd:telt', 1, 'teig', ['bygd:seng', 'bygd:tak', 'sovet', 'tomtfull']),
    til('baal', 'Tenn et bål', 'ild', 'baal', 1, 'teig', ['sovet', 'storforbi', 'tomtfull']),
    til('natt', 'Sitt ved bålet til det blir mørkt', 'ild', 'storforbi', 1, 'teig', ['sovet', 'tomtfull']),
    til('sov', 'Sov til sola står opp', 'bygg:seng', 'sovet', 1, 'teig', ['tomtfull']),
    // Dagen etter: ild i hendene, og noe som bor under bakken.
    til('kast', 'Kast en ildkrukke på et monster', 'ild', 'kast', 1, 'monster'),
    til('trollhule', 'Finn ut hva som snorker under haugen', 'bygg:hode', 'trollhule', 1, 'trollhule', ['hule']),
    til('gard', 'Jag tussene bort fra Solbakken', 'vaapen2', 'gard:*', 1, 'gard'),
    // Hver base har sin egen historie. Den som var forbi her før de kom, blir ikke sendt tilbake (`forbi:aas`).
    til('aasene', 'Dra til Åsene', 'solspeil', 'aas:varde', AASBOKA.oppdrag.varde.skritt.length, 'aas', ['forbi:aas']),
    til('elva', 'Dra til Elva', 'krukkekurv', 'elv:krukke', ELVBOKA.oppdrag.krukke.skritt.length, 'elv', ['forbi:elv']),
    til('rustning', 'Smi en hjelm av kobber', 'hjelm2', 'lagd:hjelm2', 1, 'mester:smed', ['lagd:hjelm3', 'kjempe:dal']),
    til('hule', 'Våg deg ned i Dalgrotta', 'iskrystall', 'hule', 1, 'grotte'),
    til('rom', 'Finn bålet nede i rom 6', 'iskrystall', 'rom', 6, 'grotte'),
    til('kjempe', 'Slå Haugkallen', 'bygg:hode', 'kjempe:dal', 1, 'grotte'),
    // Resten av landet.
    til('skogkanten', 'Dra til Skogkanten', 'silke', 'her:3', 1, 'sted:3', ['kjempe:ishall', 'kjempe:glo', 'sett:taake']),
    til('svartboka', 'Noen roper nord for Elva', 'tegn:svartbok', 'svart:boka', SVARTBOKA.oppdrag.boka.skritt.length, 'svart', ['kjempe:ishall', 'kjempe:glo', 'sett:taake']),
    til('huset', 'Se hvordan det går på Skogkanten', 'snelle', 'hus:hus', HUSBOKA.oppdrag.hus.skritt.length, 'hus', ['kjempe:ishall', 'kjempe:glo', 'sett:taake']),
    til('ridedyr', 'Få ditt eget ridedyr i stallen', 'tegn:ri', 'ri', 1, 'stall'),
    til('falk', 'Se hva Falk bygger på Utkikken', 'vinge', 'mott:falk', 1, 'vinge', ['vinge']),
    til('borg', 'Bygg en borg', 'kloss:vegg', 'bygd', 80, 'teig'),
    // Det nærmeste lyset står i nivå 51 og oppover, så det kommer etter alt du kan gjøre før det.
    til('lysene', 'Følg et av de tre lysene', 'varmestein', 'lys:*', 3, 'lysene'),
    // Vingen tar uker å bygge, så den står aldri i veien for det andre. Se `vingemaal` i vinge.ts.
    til('vinge', 'Bygg en glidevinge med Falk', 'vinge', 'vinge', 1, 'vinge'),
];
/** Så høyt nivå i kamp må du ha før historien sender deg dit. Er du lavere, kommer det neste målet først. */
export const MAALNIVA: Record<string, number> = {
    aasene: 4,
    elva: 6,
    hule: 3,
    rom: 3,
    kjempe: 8,
    skogkanten: 8,
    svartboka: BOKNIVA,
    huset: HUSNIVA,
    lysene: 45,
};
export const forHoyt = (s: Spiller, m: Maal) => niva(s, 'slaas') < (MAALNIVA[m.id] ?? 0);
/** Det neste i historien. Med `uansett` tas også det du egentlig er for svak til ennå. */
export const naaMaal = (s: Spiller, uansett = false) =>
    MAAL.find((m) => !m.ferdig(s) && (uansett || !forHoyt(s, m))) ?? null;
/** Det som er nytt i historien siden de første spilte. Den som er forbi det, skal ikke sendes tilbake. */
const FORBI = ['landet', 'tyver', 'baal', 'storforbi', 'sovet', 'kast'],
    BYEN = ['trollhule', 'mottatt'];
/** Før begynte alt utstyr på null, og kobber var nummer én. Nå er null ingenting. */
const nyeTrinn = (s: Spiller) => {
    const u = s.utstyr as Partial<Utstyr>,
        opp = (n = 0) => [1, 2, 3, 5][n] as Trinn;
    s.utstyr = heltUtstyr({
        vaapen: opp(u.vaapen),
        oks: opp(u.oks),
        hakke: opp(u.hakke),
        klaer: ([0, 1, 3] as Trinn[])[u.klaer ?? 0],
    });
    // Alle som spilte før, har hatt minst seksten plasser.
    const n = s.sekk.length,
        plasser = n < 15 ? 16 : n === 15 ? 20 : n === 18 ? 24 : n;
    while (s.sekk.length < plasser) s.sekk.push(null);
    // De som alt var i gang, har vært på fastlandet hele tida. Resten begynner på øya.
    const g = s.gjort;
    if (g.vinge || g.hogd || g.skjote || g.teig || s.teig || s.skjote)
        for (const k of ['iland', 'landet', 'stang', 'vinge']) g[k] ??= 1;
    else Object.assign(s, nySpiller(s.navn, s.utseende));
};
/** Stigen for kamp er byttet tre ganger. Den som spilte før, har samme nivå som hen hadde. */
const KAMPUTGAVE = 3;
export const nyKamp = (s: Pick<Spiller, 'xp' | 'gjort'>) => {
    // Ferdighetene ble også seigere. Nivået i hver av dem blir stående.
    if (!s.gjort.seig) {
        s.gjort.seig = 1;
        for (const f of Object.keys(s.xp) as Ferdighet[])
            if (!erKamp(f)) s.xp[f] = seigereXp(f, s.xp[f]);
    }
    const utgave = s.gjort.kampxp ?? 0;
    if (utgave < KAMPUTGAVE) {
        s.gjort.kampxp = KAMPUTGAVE;
        const flytt = utgave === 2 ? hardereKampxp : utgave ? seigereKampxp : nyKampxp;
        s.xp.slaas = flytt(s.xp.slaas);
        // De andre måtene å slåss på går på den samme stigen.
        if (utgave)
            for (const f of ['naerkamp', 'bue', 'trolldom'] as const)
                if (s.xp[f] !== undefined) s.xp[f] = flytt(s.xp[f]);
    }
    // Før fantes bare sverdet, så alt du har slåss, var nærkamp. Buen begynner alle på bunnen med.
    s.xp.naerkamp ??= s.xp.slaas;
    s.xp.bue ??= 0;
    // Trolldom kom enda senere.
    s.xp.trolldom ??= 0;
};
/** Har du noe å slåss med på nært hold? */
export const naerVaapen = (u: Utstyr) => u.tohand || u.vaapen;
/** Utstyret som teller for vern akkurat nå: med bue eller to hender henger skjoldet på ryggen. */
export const medVern = (s: Pick<Spiller, 'utstyr' | 'gjort' | 'slit'>) => {
    const u = { ...s.utstyr };
    if (medBue(s) || u.tohand) u.skjold = 0;
    // Utslitte klær henger på deg, men stopper ingenting.
    for (const k of KLAERNE) if (utslitt(s, k)) u[k] = 0;
    return u;
};
/** Slåss du med buen nå? Har du bare det ene, er det det du bruker. */
export const medBue = (s: Pick<Spiller, 'utstyr' | 'gjort'>) =>
    s.utstyr.bue > 0 && (!naerVaapen(s.utstyr) || !!s.gjort.buestil);
/** Ferdigheten som gir skaden for det du har i hånda. */
export type Kampstil = 'naerkamp' | 'bue' | 'trolldom';
export const kampstil = (s: Pick<Spiller, 'utstyr' | 'gjort'>) =>
    medBue(s) ? ('bue' as const) : ('naerkamp' as const);
/** Gjør en gammel lagring klar for det som er nytt. */
export const fornyMaal = (s: Spiller) => {
    if (!s.gjort.trinn) nyeTrinn(s);
    nyKamp(s);
    const g = s.gjort;
    g.trinn = 1;
    s.utstyr = { ...heltUtstyr(s.utstyr), sekk: sekktrinn(s.sekk.length) };
    // Før kunne du ta småjobber. Dem gir ingen lenger, så de følger ikke med videre.
    for (const k of ['oppdrag', 'oppdragene']) delete (s as Record<string, unknown>)[k];
    delete g.ifred;
    if (s.teig) g.teig ??= 1;
    if (!g.buen) {
        g.buen = 1;
        if (s.teig || (g.iland && (g.hogd ?? 0) > 2) || g.hule) for (const k of FORBI) g[k] ??= 1;
        if (g.hule || g['lagd:sverd1']) for (const k of BYEN) g[k] ??= 1;
        if ((g.rom ?? 0) > 5 || g['kjempe:dal']) g['gard:gammel'] ??= 1;
    }
    if ((g.nyeveien ?? 0) < 2) {
        // Åsene kom først, og så Elva.
        if (!g.nyeveien && (g.hule || g['kjempe:dal'])) g['forbi:aas'] = 1;
        if (g['kjempe:dal']) g['forbi:elv'] = 1;
        g.nyeveien = 2;
    }
    for (const l of LYSENE) if (g[l.gjort]) g[`lys:${l.id}`] ??= 1;
    // Lukket eleven spillet midt i turen over, står hen på brygga.
    if (g.seilte && !g.iland) {
        g.iland = g.landet = 1;
        Object.assign(s, { x: BRYGGA.x, z: BRYGGA.z });
    }
    if (g.iland && s.x === 0 && s.z === 0) Object.assign(s, { x: BRYGGA.x, z: BRYGGA.z });
};
/**
 * Det som ligger oppå skjermen, kommer ett om gangen, idet eleven får bruk for det. Den som er ferdig med øya,
 * har alt.
 */
export type Skjermting =
    | 'sekk'
    | 'liv'
    | 'evner'
    | 'mat'
    | 'kart'
    | 'penger'
    | 'klokke'
    | 'belte'
    | 'folge'
    /** De to knappene for den som spiller med tommelen. */
    | 'slag'
    | 'rull';
export const harFaatt = (s: Spiller, d: Skjermting) => {
    const g = s.gjort;
    // Krukkeboka er tom til du har noe å legge i den.
    if (d === 'belte')
        return (
            !paaOya(s) &&
            (!!g.hule || [...s.sekk, ...s.bank].some((p) => p && TING[p.t].slag === 'krukke'))
        );
    if (!paaOya(s)) return true;
    if (d === 'sekk') return !!g.plukk || s.sekk.some((p) => p);
    // Livet viser vi når det er noe å gjøre med det: like før du får mat.
    if (d === 'liv') return !!g['lagd:sekk1'];
    if (d === 'evner') return !!g['oy:bru'];
    if (d === 'mat') return !!g.fisket;
    if (d === 'slag') return !!g['lagd:oks1'];
    if (d === 'rull') return !!g['lagd:klubbe'];
    // De andre elevene ser du hele tida, men knappen for å slå følge kommer når du kan det første.
    if (d === 'folge') return !!g['lagd:sekk1'];
    // Alt annet venter på fastlandet.
    return false;
};
/** Alt våpenknappen viser. Endrer noe av det seg, tegnes den på nytt. */
export const vaapenvalget = (s: { sp: Spiller }) =>
    `${s.sp.utstyr.vaapen} ${s.sp.utstyr.tohand} ${s.sp.utstyr.bue} ${s.sp.gjort.buestil ?? 0} ${s.sp.piler ?? 0}`;
