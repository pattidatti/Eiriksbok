// Pynten: hatter, kapper og annet som viser hva du har klart. Den gir ingen styrke, ligger ikke i sekken, og alle
// kan se den på deg. Hver ting kommer fra ett bestemt sted, likt for alle. Du får den bare for noe som er vanskelig,
// se `deles`. Hva du eier står i `gjort`, og hva du har på i ett tall.

import { KAPPER, lesUtseende, pakkUtseende } from './utseende';

export type Spor = 'hatt' | 'kappe' | 'vinge' | 'sekk' | 'vaapen' | 'folge' | 'hilsen' | 'bygg';
/** Det du kan ha på deg, ett av hvert slag. Rekkefølgen og plassen ligger fast i lagringen. */
export const PAA = ['hatt', 'kappe', 'vinge', 'sekk', 'vaapen', 'folge'] as const;
export type PaaSpor = (typeof PAA)[number];
const PLASS: Record<PaaSpor, number> = {
    hatt: 64,
    kappe: 32,
    vinge: 16,
    sekk: 16,
    vaapen: 16,
    folge: 16,
};
/** 1 er fin, 2 er sjelden, 3 er eventyrlig. */
export type Sjelden = 1 | 2 | 3;
export const SJELDEN: Record<Sjelden, string> = { 1: 'Fin', 2: 'Sjelden', 3: 'Eventyrlig' };

export type Skatteting = {
    id: string;
    navn: string;
    /** Det du leser når du får den. */
    om: string;
    spor: Spor;
    /** Nummeret i sporet sitt, fra 1. Det er dette som sendes til de andre. */
    nr: number;
    sjelden: Sjelden;
    /** Hvor den kommer fra: «funn:molle», «hule:sopp», «kjempe:dal» … */
    fra: string;
    /** Tingen lyser litt opp rundt deg når det er mørkt. */
    lys?: string;
};
type Rad = [id: string, navn: string, sjelden: Sjelden, fra: string, om: string];
/**
 * Tingene i hvert spor. Nye legges alltid sist, og ingen rader fjernes: nummeret er lagret hos dem som har tingen på.
 * Rader som ikke deles ut lenger, venter på en historie som er god nok. Gi dem da en ny `fra`.
 */
// prettier-ignore
const RADER: Record<Spor, Rad[]> = {
    hatt: [
        ['mollehatt', 'Møllehatten', 1, 'funn:molle', 'Vingene snurrer når du løper. Ingen vet hva den maler.'],
        ['trollskog', 'Trollskogen', 3, 'hule:snork', 'Den grodde på hodet til trollet. Nå gror den på ditt.'],
        ['krans', 'Sankthanskransen', 1, 'funn:blomsterring', 'Sju slags blomster. Legg den under puta, så drømmer du noe rart.'],
        ['reir', 'Reiret', 1, 'funn:hultre', 'Mora er ute og henter mark. Ikke nikk for fort.'],
        ['krone', 'Den glemte krona', 3, 'funn:hvelv', 'Kongen som eide den, står ikke i noen bok.'],
        ['ravnelue', 'Ravnelua', 1, 'funn:taarn', 'Ravnene i tårnet tror du er sjefen deres.'],
        ['nokk', 'Nøkken', 3, 'funn:dam', 'Han sitter på hodet ditt og ser etter folk ved vannet.'],
        ['fluesopp', 'Fluesopphatten', 1, 'funn:sopper', 'Regnet når deg aldri. Ikke smak på den.'],
        ['kraake', 'Fugleskremselhatten', 1, 'funn:gaard', 'Den skulle skremme kråker. Ei kråke flyttet inn.'],
        ['rev', 'Revelua', 1, 'funn:leir', 'Halen holder nakken varm og svinger når du løper.'],
        ['steiner', 'De ni søstrene', 3, 'funn:steinring', 'Ni steiner som aldri ble ferdige med å danse.'],
        ['bjelle', 'Bjellelua', 1, 'funn:klokker', 'Alle hører deg komme. Nissen har lett etter den i hundre år.'],
        ['lyskrone', 'Lyskrona', 2, 'funn:ildskaaler', 'Fire lys som aldri blåser ut. Ikke engang når du faller.'],
        ['sydvest', 'Sydvesten', 2, 'funn:vrak', 'Skipperen ble borte. Krabba ble med på kjøpet.'],
        ['drake', 'Ormehjelmen', 3, 'funn:skjelett', 'Den siste dragen i landet. Du ser ut gjennom gapet dens.'],
        ['balje', 'Trollbalja', 2, 'funn:kilde', 'Trollet badet i den én gang. Det holdt.'],
        ['krystall', 'Krystallkrona', 2, 'funn:krystall', 'Holder du hodet stille, hører du den synge.'],
        ['fyr', 'Fyrhatten', 3, 'funn:fyr', 'Lyset går rundt og rundt. Et skip kommer nok snart.'],
        ['ulv', 'Ulvehetta', 2, 'hule:ekko', 'Ulvene i Ekkohula blir stille når de ser den.'],
        ['tusse', 'Haugtussehetta', 2, 'kammer', 'Nå hører du hva tussene sier om deg. Det er ikke pent.'],
        ['hjelm', 'Hjelmen uten horn', 1, 'leir', 'Vikingene hadde aldri horn på hjelmen. Nå vet du det.'],
        ['gevir', 'Tåkegeviret', 3, 'hjort', 'Hjorten mister geviret hver vinter. I år fikk du det.'],
        ['snohetta', 'Snøhetta', 3, 'fjellmor', 'Et helt fjell på hodet. Det bor noen i den lille hytta.'],
        ['krims', 'Krimskramskrona', 3, 'hule:krims', 'Skjeer, knapper og en nøkkel. Tusseungen inni vil ikke gå hjem.'],
        ['barkekrone', 'Barkekrona', 3, 'festning:skog', 'Lauvet på den visner aldri. Barkekallen vil ha den tilbake.'],
        ['hushatt', 'Hushatten', 3, 'hule:haug', 'Noen har fyrt opp i peisen. Det lukter vafler.'],
        ['brudekrone', 'Brudekrona', 3, 'hule:bryllup', 'Sølvet synger når du danser. Astrid ville ikke ha den.'],
        ['bukkehorn', 'Bukkehornene', 3, 'hule:brutroll', 'De er tyngre enn deg. Alle geiter hilser nå.'],
        ['draughatt', 'Draughatten', 3, 'festning:kyst', 'Den lukter tang. Kapteinen har hatt den på i to hundre år.'],
        ['fimbulhorn', 'Fimbulhornene', 3, 'festning:fjell', 'De smelter aldri, ikke engang ved bålet.'],
        ['slaggkrone', 'Slaggkrona', 3, 'festning:ild', 'Laget av verktøyet til alle han har slått.'],
        ['vevkrone', 'Vevkrona', 3, 'festning:taake', 'Edderkoppen følger med. Den er ganske snill.'],
    ],
    kappe: [
        ['gullkappe', KAPPER[0].navn, 3, 'kjempe:dal', 'Haugkallen brukte den som lommetørkle.'],
        ['rimkappe', KAPPER[1].navn, 3, 'kjempe:ishall', 'Den er kald å ta på, men du fryser aldri i den.'],
        ['glokappe', KAPPER[2].navn, 3, 'kjempe:glo', 'Det ryker litt av den når du løper.'],
        ['mosekappe', 'Mosekappa', 1, 'funn:bue', 'Den lå så lenge under steinbuen at den begynte å gro.'],
        ['slorkappe', 'Slørkappa', 2, 'funn:foss', 'Vevd av en foss. Den drypper, men du blir ikke våt.'],
        ['fillerye', 'Fillerya', 1, 'funn:hengebru', 'Hver stripe er en kjole noen har danset i.'],
        ['nattkappe', 'Nattkappa', 3, 'funn:obelisk', 'Noen klipte et stykke av natta. Stjernene fulgte med.'],
        ['lauvkappe', 'Lauvkappa', 2, 'hule:rot', 'Rød og gul hele året. Skogen vil ha den tilbake.'],
        ['smedkappe', 'Mesterkappa til smeden', 3, 'mester:smed', 'Embla sydde den selv. Brennmerkene er med vilje.'],
        ['snekkerkappe', 'Mesterkappa til snekkeren', 3, 'mester:snekker', 'Det sitter fortsatt litt spon i kanten.'],
        ['kokkekappe', 'Mesterkappa til kokken', 3, 'mester:kokk', 'Den lukter suppe når det regner.'],
        ['krukkekappe', 'Mesterkappa til krukkemakeren', 3, 'mester:krukkemaker', 'Leif sier at flekkene er et mønster.'],
        ['handelskappe', 'Mesterkappa til handelsfolket', 3, 'mester:marked', 'Den har tretti lommer. Solveig har telt dem.'],
        ['vaktkappe', 'Mesterkappa til vaktene', 3, 'mester:vaktsjef', 'Vaktene hilser når du går forbi.'],
    ],
    vinge: [
        ['skyvinge', 'Skyvingen', 1, 'funn:svevestein', 'Nedenfra ser du ut som en sky som flyr feil vei.'],
        ['ornevinge', 'Ørnevingen', 2, 'funn:varde', 'Ørna på varden røyter. Noen har sydd fjærene sammen.'],
        ['sommerfugl', 'Sommerfuglvingen', 2, 'funn:heller', 'Larven ventet på at noen skulle gå de fem rette stegene.'],
        ['runevinge', 'Runevingen', 3, 'funn:runeport', 'Runene lyser når du svever. Ingen kan lese dem ennå.'],
        ['svermer', 'Nattsvermeren', 2, 'hule:sopp', 'Øynene på vingene skremmer ugler. Og noen folk.'],
        ['svartseil', 'Svarteseilet', 2, 'hule:smugler', 'Seilet til et skip ingen så komme.'],
        ['nordlys', 'Nordlysvingen', 3, 'lysfro', 'Du fant ti lysfrø. Himmelen ga deg en bit av seg selv.'],
    ],
    sekk: [
        ['kramsekk', 'Kramsekken', 1, 'funn:vogn', 'Kjøpmannen kom aldri tilbake. Grytene skramler fortsatt.'],
        ['ekornsekk', 'Ekornstubben', 2, 'funn:trehytte', 'En stubbe med luke. Ekornet følger med på kjøpet.'],
        ['mosesekk', 'Mosesekken', 1, 'funn:rothule', 'Setter du den fra deg i skogen, finner du den aldri igjen.'],
    ],
    vaapen: [
        ['tannstikker', 'Tannstikkeren', 3, 'skogkall', 'Skogkallen pirket tennene med den. For deg er det ei hel gran.'],
        ['trollkolle', 'Trollkølla', 2, 'trollrom', 'Den veier mer enn deg. Ikke spør hvordan du løfter den.'],
        ['dryppstein', 'Dryppsteinen', 1, 'hule:draape', 'Fjellet brukte tusen år på å lage spissen.'],
        ['rubinkolle', 'Rubinkølla', 2, 'hule:rubin', 'Steinhuggeren lette etter den hele livet.'],
        ['istapp', 'Istappen', 2, 'funn:iskjempe', 'Den hang i nesa på en frossen kjempe.'],
        ['hvalribbein', 'Hvalribbeinet', 2, 'funn:hvalbein', 'Legg øret inntil, så hører du hvalen synge.'],
    ],
    folge: [
        ['holme', 'Himmelholmen', 3, 'funn:himmeloy', 'Et lite stykke øy som slet seg løs og fulgte etter deg.'],
        ['lykt', 'Den trofaste lykta', 1, 'funn:helligsted', 'Den svever foran deg og slukner aldri.'],
        ['blaalys', 'Blålyset', 3, 'funn:lyktemann', 'Før lokket det folk ut i myra. Nå er det du som bestemmer.'],
        ['skyunge', 'Skyungen', 2, 'funn:damphull', 'Den regner litt når den blir lei seg.'],
        ['frosk', 'Brønnfrosken', 1, 'funn:bronn', 'Den sier at den er en prins. Det sier de alle.'],
        ['ravnunge', 'Ravnungen', 2, 'hule:ravn', 'Den kan ett ord. Det er ikke et pent ord.'],
        ['ormunge', 'Ormungen', 3, 'orm', 'Den tror du er mora.'],
    ],
    hilsen: [
        ['ropLur', 'Hoi-ho!', 1, 'topper', 'Du heiste flagget på fem topper. Nå hører hele dalen deg.'],
        ['ropHysj', 'Hysj!', 2, 'rise', 'Du sto rett ved Lyktemannen, og han så deg ikke.'],
        ['ropSeier', 'Stedet er vårt!', 2, 'tattsted', 'Monstrene hører det helt til neste dal.'],
    ],
    bygg: [
        ['snorkestein', 'Snorkesteinen', 1, 'samling8', 'Den fant en hage som var myk nok. Nå sover den hos deg.'],
        ['lyktetre', 'Lyktetreet', 2, 'samling20', 'Det tenner en lykt for hvert sted du har funnet.'],
        ['trollkonge', 'Trollkongen', 3, 'samling40', 'Han satt stille én dag for lenge. Krona er ekte.'],
    ],
};
/** Ting som lyser i mørket, og fargen på lyset. */
const LYSER: Record<string, string> = {
    lyskrone: '#ffbf66',
    fyr: '#ffe2a0',
    lykt: '#ffc56b',
    blaalys: '#7cc4ff',
    krystall: '#8fe6ff',
    gevir: '#a9f2dc',
};
export const SKATTER: Skatteting[] = (Object.keys(RADER) as Spor[]).flatMap((spor) =>
    RADER[spor].map(([id, navn, sjelden, fra, om], i) => ({
        id,
        navn,
        om,
        spor,
        nr: i + 1,
        sjelden,
        fra,
        lys: LYSER[id],
    }))
);
const ETTER_ID = new Map(SKATTER.map((q) => [q.id, q])),
    ETTER_FRA = new Map(SKATTER.map((q) => [q.fra, q]));
export const skatt = (id: string) => ETTER_ID.get(id) ?? null;
/** Tingen som ligger på dette stedet, for eksempel `skattFra('hule:sopp')`. */
export const skattFra = (fra: string) => ETTER_FRA.get(fra) ?? null;
/** Pynt får du bare fra borgene, kjempene, hulene, de store historiene og mesterne. Ikke for å åpne ei kiste ute. */
const DELES = ['festning', 'kjempe', 'hule', 'mester'];
export const deles = (q: Skatteting) => DELES.includes(q.fra.split(':')[0]);
/** Vingepynt fra hulene du har tømt. Den kommer først når du har en glidevinge å sette den på. */
export const vingepynt = (s: Eier) =>
    s.gjort.vinge
        ? SKATTER.filter(
              (q) =>
                  q.spor === 'vinge' &&
                  deles(q) &&
                  !har(s, q.id) &&
                  s.gjort[`hjerte:${q.fra.split(':')[1]}`]
          )
        : [];
export const skattNr = (spor: Spor, nr: number) =>
    SKATTER.find((q) => q.spor === spor && q.nr === nr) ?? null;

/* ---------- det eleven eier ---------- */
type Eier = { gjort: Record<string, number>; paa?: number; utseende?: number };
export const har = (s: Eier, id: string) => !!s.gjort[`skatt:${id}`];
/** Gir eleven en ting. Svarer med tingen hvis den var ny, ellers null. */
export const gi = (s: Eier, id: string): Skatteting | null => {
    const q = skatt(id);
    if (!q || har(s, id)) return null;
    s.gjort[`skatt:${id}`] = 1;
    return q;
};
/** Det eleven eier i et spor, i rekkefølge. */
export const mine = (s: Eier, spor: Spor) => SKATTER.filter((q) => q.spor === spor && har(s, q.id));

/* ---------- det eleven har på seg ---------- */
/** `bar` er 1 når eleven har valgt å gjemme hjelmen. Den ligger sist, så eldre utgaver ser hjelmen som før. */
export type Paa = Record<PaaSpor, number> & { bar?: number };
export const lesPaa = (n: number | undefined): Paa => {
    let r = Number.isSafeInteger(n) && n! > 0 ? n! : 0;
    const ut = {} as Paa;
    for (const k of PAA) {
        ut[k] = r % PLASS[k];
        r = Math.floor(r / PLASS[k]);
    }
    if (r % 2) ut.bar = 1;
    return ut;
};
export const pakkPaa = (p: Paa) => {
    let n = 0,
        g = 1;
    for (const k of PAA) {
        n += p[k] * g;
        g *= PLASS[k];
    }
    return p.bar ? n + g : n;
};
const kanBrukes = (q: Skatteting): q is Skatteting & { spor: PaaSpor } =>
    (PAA as readonly string[]).includes(q.spor);
/** Kappene fra kjempene er en del av klærne, for dem kan du velge i speilet også. */
const kappa = (s: Eier) => lesUtseende(s.utseende ?? -1)?.kappe ?? 0;
const settKappa = (s: Eier, kappe: number) => {
    const v = lesUtseende(s.utseende ?? -1);
    if (v && v.kappe !== kappe) s.utseende = pakkUtseende({ ...v, kappe });
};
export const harPaa = (s: Eier, id: string) => {
    const q = skatt(id);
    if (!q || !kanBrukes(q)) return false;
    const naa = lesPaa(s.paa)[q.spor];
    return (naa || (q.spor === 'kappe' ? kappa(s) : 0)) === q.nr;
};
/** Tar på en ting du eier. Den som satt der fra før, kan du ta på igjen når du vil. */
export const taPaa = (s: Eier, id: string) => {
    const q = skatt(id);
    if (!q || !kanBrukes(q) || !har(s, id)) return false;
    const iSpeilet = q.spor === 'kappe' && q.nr <= KAPPER.length && !!lesUtseende(s.utseende ?? -1);
    if (q.spor === 'kappe') settKappa(s, iSpeilet ? q.nr : 0);
    s.paa = pakkPaa({ ...lesPaa(s.paa), [q.spor]: iSpeilet ? 0 : q.nr });
    return true;
};
export const taAv = (s: Eier, spor: PaaSpor) => {
    if (spor === 'kappe') settKappa(s, 0);
    s.paa = pakkPaa({ ...lesPaa(s.paa), [spor]: 0 });
};
/** Det andre får se: bare ting som finnes, og som eleven eier. */
export const rensPaa = (s: Eier) => {
    const p = lesPaa(s.paa);
    for (const k of PAA) {
        const q = p[k] ? skattNr(k, p[k]) : null;
        if (p[k] && !(q && har(s, q.id))) p[k] = 0;
    }
    return pakkPaa(p);
};
/** Fargen på lyset du bærer med deg, eller null. Det du har ved siden av deg, lyser sterkest. */
export const lysetDitt = (n: number | undefined) => {
    if (!n) return null;
    const p = lesPaa(n);
    return skattNr('folge', p.folge)?.lys ?? skattNr('hatt', p.hatt)?.lys ?? null;
};

/* ---------- gamle lagringer ---------- */
/** Den som tømte huler og slo kjemper før pynten kom, får tingene derfra med en gang. */
export const fornySkatter = (s: Eier) => {
    if (s.gjort.skatter) return 0;
    s.gjort.skatter = 1;
    const fra: string[] = [];
    for (const k in s.gjort) {
        const [hva, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
        if (hva === 'hjerte') fra.push(`hule:${id}`);
        if (hva === 'kjempe') fra.push(k);
    }
    let n = 0;
    for (const f of fra) {
        const q = skattFra(f);
        if (q && (q.spor !== 'vinge' || s.gjort.vinge) && gi(s, q.id)) n++;
    }
    return n;
};
