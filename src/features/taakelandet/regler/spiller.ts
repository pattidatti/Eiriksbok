// Eleven i spillet: det som lagres, og de første målene.

import type { Teig } from './teig';
import type { Tatt } from './verden';
import {
    MAKSSEKK,
    PLASSER,
    livAv,
    nivaFor,
    nullXp,
    tomSekk,
    type Ferdighet,
    type Sekk,
    type Utstyr,
    type Xp,
} from './ting';

/** `mistet` er sekken fra et fall. Resten er ting det ikke var plass til. */
export type Haug = { x: number; z: number; hule: number; innhold: Sekk; mistet?: boolean };
export type Spiller = {
    v: 1;
    navn: string;
    /** Frøet som bestemmer klær og hår. */
    utseende: number;
    /** Det du har på deg fra samlingen, pakket i ett tall. Se skatter.ts. */
    paa?: number;
    liv: number;
    penger: number;
    sekk: Sekk;
    bank: Sekk;
    xp: Xp;
    utstyr: Utstyr;
    /** Hvor mange ganger du har gjort noe. Målene og tavla leser dette. */
    gjort: Record<string, number>;
    /** Rutene på kartet du har sett, én bit per rute. */
    kart: string;
    /** Stedene du har vært på. */
    steder: number[];
    teig: Teig | null;
    /** Før kunne du bare ha ett oppdrag. Står det et her, flyttes det over i lista. */
    oppdrag: Tatt | null;
    /** Oppdragene du har tatt fra tavla. Pila viser vei til det første. */
    oppdragene?: Tatt[];
    skjote: boolean;
    /** Sekker som ligger igjen der du falt. `hule` er null ute, ellers tallet til hula. */
    hauger?: Haug[];
    x: number;
    z: number;
};
export const nySpiller = (navn: string, utseende: number): Spiller => {
    const s: Spiller = {
        v: 1,
        navn,
        utseende,
        liv: 0,
        penger: 5,
        sekk: tomSekk(),
        bank: tomSekk(40),
        xp: nullXp(),
        utstyr: { vaapen: 0, oks: 0, hakke: 0, klaer: 0 },
        gjort: {},
        kart: '',
        steder: [0],
        teig: null,
        oppdrag: null,
        skjote: false,
        // Nær kanten av Utkikken med hele dalen foran seg, men ikke oppå hverandre når en klasse
        // begynner samtidig. De lengst til høyre står lenger bak, så alle ser kista, også på telefon.
        x: 24.4 + ((utseende * 0.618) % 1) * 2.4,
        z: 309 + ((utseende * 0.618) % 1) * 3 + ((utseende * 0.755) % 1) * 2.2,
    };
    s.liv = maksLiv(s);
    return s;
};
export const niva = (s: Spiller, f: Ferdighet) => nivaFor(s.xp[f]);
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

/** Hvor mange ganger eleven har gjort noe. «slag:*» teller alt som begynner med «slag:». */
export const teller = (s: Spiller, hva: string) =>
    hva.endsWith('*')
        ? Object.keys(s.gjort).filter((k) => k.startsWith(hva.slice(0, -1))).length
        : (s.gjort[hva] ?? 0);

export type Sted =
    | 'vingekiste'
    | 'eng'
    | 'hind'
    | 'tre'
    | 'ledig'
    | 'teig'
    | 'monster'
    | 'trollhule'
    | 'port'
    | 'smie'
    | 'tavle'
    | 'gard'
    | 'grotte'
    | 'lysene'
    | 'rart';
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
 * Målene er ett eventyr: vingen, enga, den første natta, trollhula, byen, gården og kjempa. Hvert av dem
 * viser fram noe som skjer i verden. Håndverket er med vilje ikke her. Det finner eleven når hen vil ha mer.
 */
// prettier-ignore
export const MAAL: Maal[] = [
    til('vinge', 'Åpne kista', 'bygg:kiste', 'vinge', 1, 'vingekiste'),
    til('svevd', 'Løp utfor stupet', 'vinge', 'landet', 1, 'eng', ['svevd', 'skjote', 'teig']),
    til('tyver', 'Jag tyvene bort fra kista', 'vaapen0', 'tyver', 1, 'eng', ['skjote', 'teig']),
    til('skjote', 'Åpne kista de ville ha', 'bygg:kiste', 'skjote', 1, 'eng', ['teig']),
    til('venn', 'Bli venn med hinden', 'urt', 'ri', 1, 'hind', ['sovet']),
    til('hogg', 'Fell et stort tre', 'oks0', 'hogd', 1, 'tre', ['sovet']),
    til('teig', 'Velg stedet der du vil bo', 'kloss:vegg', 'teig', 1, 'ledig'),
    // Den første natta. Teltet og bålet får du til med det som lå i kista.
    til('ly', 'Sett opp teltet før det blir mørkt', 'bygg:telt', 'bygd:telt', 1, 'teig', ['bygd:seng', 'bygd:tak', 'sovet']),
    til('baal', 'Tenn et bål', 'ild', 'baal', 1, 'teig', ['sovet', 'storforbi']),
    til('natt', 'Sitt ved bålet til det blir mørkt', 'ild', 'storforbi', 1, 'teig', ['sovet']),
    til('sov', 'Sov til sola står opp', 'bygg:seng', 'sovet', 1, 'teig'),
    // Dagen etter: ild i hendene, og noe som bor under bakken.
    til('kast', 'Kast en ildkrukke på et monster', 'ild', 'kast', 1, 'monster'),
    til('trollhule', 'Finn ut hva som snorker under haugen', 'bygg:hode', 'trollhule', 1, 'trollhule', ['hule']),
    til('by', 'Gå til byen. Noen venter på deg', 'bygg:port', 'mottatt', 1, 'port'),
    til('sverd', 'Smi ditt første sverd', 'vaapen1', 'lagd:sverd1', 1, 'smie', ['kjempe:dal']),
    til('tavla', 'Les tavla på torget', 'bygg:banner', 'tavlelest', 1, 'tavle', ['oppdrag']),
    til('gard', 'Jag tussene bort fra Solbakken', 'vaapen1', 'gard:*', 1, 'gard'),
    til('hule', 'Våg deg ned i Dalgrotta', 'iskrystall', 'hule', 1, 'grotte'),
    til('rom', 'Finn bålet nede i rom 6', 'iskrystall', 'rom', 6, 'grotte'),
    til('kjempe', 'Slå Haugkallen', 'bygg:hode', 'kjempe:dal', 1, 'grotte'),
    // Resten av landet.
    til('lysene', 'Følg et av de tre lysene', 'varmestein', 'lys:*', 3, 'lysene'),
    til('borg', 'Bygg en borg', 'kloss:vegg', 'bygd', 80, 'teig'),
    til('fro', 'Finn ti lysfrø', 'varmestein', 'lysfro', 10),
    til('alt', 'Finn femten slags rare steder', 'gullskaal', 'slag:*', 15, 'rart'),
];
export const naaMaal = (s: Spiller) => MAAL.find((m) => !m.ferdig(s)) ?? null;
/** Det som er nytt i historien siden de første spilte. Den som er forbi det, skal ikke sendes tilbake. */
const FORBI = ['landet', 'tyver', 'baal', 'storforbi', 'sovet', 'kast'],
    BYEN = ['trollhule', 'mottatt', 'tavlelest'];
/** Gjør en gammel lagring klar for det som er nytt. */
export const fornyMaal = (s: Spiller) => {
    const g = s.gjort;
    s.oppdragene ??= [];
    if (s.oppdrag) {
        s.oppdragene.unshift(s.oppdrag);
        s.oppdrag = null;
    }
    // Alle har fått større sekker, også de som alt hadde kjøpt eller sydd en.
    const n = s.sekk.length,
        plasser = n < 15 ? PLASSER : n === 15 ? 20 : n === 18 ? MAKSSEKK : n;
    while (s.sekk.length < plasser) s.sekk.push(null);
    if (s.teig) g.teig ??= 1;
    if (!g.buen) {
        g.buen = 1;
        if (s.teig || (g.hogd ?? 0) > 2 || g.hule) for (const k of FORBI) g[k] ??= 1;
        if (g.hule || g['lagd:sverd1']) for (const k of BYEN) g[k] ??= 1;
        if ((g.rom ?? 0) > 5 || g['kjempe:dal']) g['gard:gammel'] ??= 1;
    }
    for (const l of LYSENE) if (g[l.gjort]) g[`lys:${l.id}`] ??= 1;
    if (g.vinge || !(g.hogd || s.teig || s.skjote)) return;
    // Begynte før glidevingen fantes: de henter den på Utkikken, som alle andre.
    const ny = nySpiller(s.navn, s.utseende);
    s.x = ny.x;
    s.z = ny.z;
};
