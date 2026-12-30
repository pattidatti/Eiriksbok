// Samlingen: alt det rare du finner og aldri mister. Det ligger ikke i sekken, og alle kan se det på deg.
// Hver ting kommer fra ett bestemt sted, likt for alle. Hva du eier står i `gjort`, og hva du har på i ett tall.

import { FRO, KISTE, funnMed, harGjort, type Funnslag } from './funn';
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
export const SPORNAVN: Record<Spor, string> = {
    hatt: 'Hatter',
    kappe: 'Kapper',
    vinge: 'Vinger',
    sekk: 'Sekker',
    vaapen: 'Våpen',
    folge: 'Følge',
    hilsen: 'Rop',
    bygg: 'Til hjemmet',
};
/** 1 er fin, 2 er sjelden, 3 er eventyrlig. */
export type Sjelden = 1 | 2 | 3;
export const SJELDEN: Record<Sjelden, string> = { 1: 'Fin', 2: 'Sjelden', 3: 'Eventyrlig' };

export type Skatteting = {
    id: string;
    navn: string;
    /** Det du leser når du får den. */
    om: string;
    /** Det du får vite før du har den. */
    hint: string;
    spor: Spor;
    /** Nummeret i sporet sitt, fra 1. Det er dette som sendes til de andre. */
    nr: number;
    sjelden: Sjelden;
    /** Hvor den kommer fra: «funn:molle», «hule:sopp», «kjempe:dal» … */
    fra: string;
    /** Tingen lyser litt opp rundt deg når det er mørkt. */
    lys?: string;
};
type Rad = [id: string, navn: string, sjelden: Sjelden, fra: string, om: string, hint: string];
/** Tingene i hvert spor. Nye legges alltid sist: nummeret er lagret hos dem som har tingen på. */
// prettier-ignore
const RADER: Record<Spor, Rad[]> = {
    hatt: [
        ['mollehatt', 'Møllehatten', 1, 'funn:molle', 'Vingene snurrer når du løper. Ingen vet hva den maler.', 'I ei gammel mølle'],
        ['trollskog', 'Trollskogen', 3, 'hule:snork', 'Den grodde på hodet til trollet. Nå gror den på ditt.', 'Den som snorker, ligger på den'],
        ['krans', 'Sankthanskransen', 1, 'funn:blomsterring', 'Sju slags blomster. Legg den under puta, så drømmer du noe rart.', 'Midt i en ring av blomster'],
        ['reir', 'Reiret', 1, 'funn:hultre', 'Mora er ute og henter mark. Ikke nikk for fort.', 'I et tre som er hult'],
        ['krone', 'Den glemte krona', 3, 'funn:hvelv', 'Kongen som eide den, står ikke i noen bok.', 'Under en stein som er hul'],
        ['ravnelue', 'Ravnelua', 1, 'funn:taarn', 'Ravnene i tårnet tror du er sjefen deres.', 'Høyt oppe i et tårn'],
        ['nokk', 'Nøkken', 3, 'funn:dam', 'Han sitter på hodet ditt og ser etter folk ved vannet.', 'Ved en stille dam'],
        ['fluesopp', 'Fluesopphatten', 1, 'funn:sopper', 'Regnet når deg aldri. Ikke smak på den.', 'Der soppene er større enn deg'],
        ['kraake', 'Fugleskremselhatten', 1, 'funn:gaard', 'Den skulle skremme kråker. Ei kråke flyttet inn.', 'På en gård ingen bor på'],
        ['rev', 'Revelua', 1, 'funn:leir', 'Halen holder nakken varm og svinger når du løper.', 'I leiren til en jeger'],
        ['steiner', 'De ni søstrene', 3, 'funn:steinring', 'Ni steiner som aldri ble ferdige med å danse.', 'I en ring av høye steiner'],
        ['bjelle', 'Bjellelua', 1, 'funn:klokker', 'Alle hører deg komme. Nissen har lett etter den i hundre år.', 'Der tre klokker henger'],
        ['lyskrone', 'Lyskrona', 2, 'funn:ildskaaler', 'Fire lys som aldri blåser ut. Ikke engang når du faller.', 'Der fire skåler venter på ild'],
        ['sydvest', 'Sydvesten', 2, 'funn:vrak', 'Skipperen ble borte. Krabba ble med på kjøpet.', 'I et skip som ligger på land'],
        ['drake', 'Ormehjelmen', 3, 'funn:skjelett', 'Den siste dragen i landet. Du ser ut gjennom gapet dens.', 'Blant beina til noe stort'],
        ['balje', 'Trollbalja', 2, 'funn:kilde', 'Trollet badet i den én gang. Det holdt.', 'Ved vann som er varmt'],
        ['krystall', 'Krystallkrona', 2, 'funn:krystall', 'Holder du hodet stille, hører du den synge.', 'Der steinene gror'],
        ['fyr', 'Fyrhatten', 3, 'funn:fyr', 'Lyset går rundt og rundt. Et skip kommer nok snart.', 'I et fyr ved havet'],
        ['ulv', 'Ulvehetta', 2, 'hule:ekko', 'Ulvene i Ekkohula blir stille når de ser den.', 'Der fjellet svarer deg'],
        ['tusse', 'Haugtussehetta', 2, 'kammer', 'Nå hører du hva tussene sier om deg. Det er ikke pent.', 'I et sidekammer i Dalgrotta'],
        ['hjelm', 'Hjelmen uten horn', 1, 'leir', 'Vikingene hadde aldri horn på hjelmen. Nå vet du det.', 'I en leir med vakter'],
        ['gevir', 'Tåkegeviret', 3, 'hjort', 'Hjorten mister geviret hver vinter. I år fikk du det.', 'Gå en stund ved siden av Tåkehjorten'],
        ['snohetta', 'Snøhetta', 3, 'fjellmor', 'Et helt fjell på hodet. Det bor noen i den lille hytta.', 'Følg Fjellmor uten å bli tråkket på'],
        ['krims', 'Krimskramskrona', 3, 'hule:krims', 'Skjeer, knapper og en nøkkel. Tusseungen inni vil ikke gå hjem.', 'Noen stjeler ting i byen'],
        ['barkekrone', 'Barkekrona', 3, 'festning:skog', 'Lauvet på den visner aldri. Barkekallen vil ha den tilbake.', 'Slå Barkekallen i Barkeborgen'],
        ['hushatt', 'Hushatten', 3, 'hule:haug', 'Noen har fyrt opp i peisen. Det lukter vafler.', 'Et hus i øst gikk sin vei'],
        ['brudekrone', 'Brudekrona', 3, 'hule:bryllup', 'Sølvet synger når du danser. Astrid ville ikke ha den.', 'Et brev i byen kom hundre år for sent'],
        ['bukkehorn', 'Bukkehornene', 3, 'hule:brutroll', 'De er tyngre enn deg. Alle geiter hilser nå.', 'Et troll vest for byen trenger fri'],
        ['draughatt', 'Draughatten', 3, 'festning:kyst', 'Den lukter tang. Kapteinen har hatt den på i to hundre år.', 'Slå Draugkapteinen i Vrakborgen'],
        ['fimbulhorn', 'Fimbulhornene', 3, 'festning:fjell', 'De smelter aldri, ikke engang ved bålet.', 'Slå Fimbulven i Frostgapet'],
        ['slaggkrone', 'Slaggkrona', 3, 'festning:ild', 'Laget av verktøyet til alle han har slått.', 'Slå Slaggkongen i Slaggverket'],
        ['vevkrone', 'Vevkrona', 3, 'festning:taake', 'Edderkoppen følger med. Den er ganske snill.', 'Slå Vevmora i Spinnerborgen'],
    ],
    kappe: [
        ['gullkappe', KAPPER[0].navn, 3, 'kjempe:dal', 'Haugkallen brukte den som lommetørkle.', 'Slå Haugkallen'],
        ['rimkappe', KAPPER[1].navn, 3, 'kjempe:ishall', 'Den er kald å ta på, men du fryser aldri i den.', 'Slå Rimkallen'],
        ['glokappe', KAPPER[2].navn, 3, 'kjempe:glo', 'Det ryker litt av den når du løper.', 'Slå Glokallen'],
        ['mosekappe', 'Mosekappa', 1, 'funn:bue', 'Den lå så lenge under steinbuen at den begynte å gro.', 'Under en bue av stein'],
        ['slorkappe', 'Slørkappa', 2, 'funn:foss', 'Vevd av en foss. Den drypper, men du blir ikke våt.', 'Bak en foss'],
        ['fillerye', 'Fillerya', 1, 'funn:hengebru', 'Hver stripe er en kjole noen har danset i.', 'Ved ei bru som henger'],
        ['nattkappe', 'Nattkappa', 3, 'funn:obelisk', 'Noen klipte et stykke av natta. Stjernene fulgte med.', 'Ved ei svart nål i tåka'],
        ['lauvkappe', 'Lauvkappa', 2, 'hule:rot', 'Rød og gul hele året. Skogen vil ha den tilbake.', 'Der alle røttene møtes'],
        ['smedkappe', 'Mesterkappa til smeden', 3, 'mester:smed', 'Embla sydde den selv. Brennmerkene er med vilje.', 'Klar alle prøvene hos Embla'],
        ['snekkerkappe', 'Mesterkappa til snekkeren', 3, 'mester:snekker', 'Det sitter fortsatt litt spon i kanten.', 'Klar alle prøvene hos Tyra'],
        ['kokkekappe', 'Mesterkappa til kokken', 3, 'mester:kokk', 'Den lukter suppe når det regner.', 'Klar alle prøvene hos Oda'],
        ['krukkekappe', 'Mesterkappa til krukkemakeren', 3, 'mester:krukkemaker', 'Leif sier at flekkene er et mønster.', 'Klar alle prøvene hos Leif'],
        ['handelskappe', 'Mesterkappa til handelsfolket', 3, 'mester:marked', 'Den har tretti lommer. Solveig har telt dem.', 'Klar alle prøvene hos Solveig'],
        ['vaktkappe', 'Mesterkappa til vaktene', 3, 'mester:vaktsjef', 'Vaktene hilser når du går forbi.', 'Klar alle prøvene hos Sigrun'],
    ],
    vinge: [
        ['skyvinge', 'Skyvingen', 1, 'funn:svevestein', 'Nedenfra ser du ut som en sky som flyr feil vei.', 'Der steiner svever'],
        ['ornevinge', 'Ørnevingen', 2, 'funn:varde', 'Ørna på varden røyter. Noen har sydd fjærene sammen.', 'Øverst på en varde'],
        ['sommerfugl', 'Sommerfuglvingen', 2, 'funn:heller', 'Larven ventet på at noen skulle gå de fem rette stegene.', 'Der du må gå i riktig rekkefølge'],
        ['runevinge', 'Runevingen', 3, 'funn:runeport', 'Runene lyser når du svever. Ingen kan lese dem ennå.', 'Ved en port i Tåkelandet'],
        ['svermer', 'Nattsvermeren', 2, 'hule:sopp', 'Øynene på vingene skremmer ugler. Og noen folk.', 'Der alt som vokser, lyser'],
        ['svartseil', 'Svarteseilet', 2, 'hule:smugler', 'Seilet til et skip ingen så komme.', 'Der smuglerne gjemte seg'],
        ['nordlys', 'Nordlysvingen', 3, 'lysfro', 'Du fant ti lysfrø. Himmelen ga deg en bit av seg selv.', 'Finn ti lysfrø'],
    ],
    sekk: [
        ['kramsekk', 'Kramsekken', 1, 'funn:vogn', 'Kjøpmannen kom aldri tilbake. Grytene skramler fortsatt.', 'I ei vogn uten hest'],
        ['ekornsekk', 'Ekornstubben', 2, 'funn:trehytte', 'En stubbe med luke. Ekornet følger med på kjøpet.', 'I ei hytte oppe i et tre'],
        ['mosesekk', 'Mosesekken', 1, 'funn:rothule', 'Setter du den fra deg i skogen, finner du den aldri igjen.', 'I et rom under et tre'],
    ],
    vaapen: [
        ['tannstikker', 'Tannstikkeren', 3, 'skogkall', 'Skogkallen pirket tennene med den. For deg er det ei hel gran.', 'Følg Skogkallen uten å bli tråkket på'],
        ['trollkolle', 'Trollkølla', 2, 'trollrom', 'Den veier mer enn deg. Ikke spør hvordan du løfter den.', 'Slå det første trollet i Dalgrotta'],
        ['dryppstein', 'Dryppsteinen', 1, 'hule:draape', 'Fjellet brukte tusen år på å lage spissen.', 'Under stupet der du begynte'],
        ['rubinkolle', 'Rubinkølla', 2, 'hule:rubin', 'Steinhuggeren lette etter den hele livet.', 'Der veggene er røde'],
        ['istapp', 'Istappen', 2, 'funn:iskjempe', 'Den hang i nesa på en frossen kjempe.', 'Hos en som har frosset fast'],
        ['hvalribbein', 'Hvalribbeinet', 2, 'funn:hvalbein', 'Legg øret inntil, så hører du hvalen synge.', 'Der en hval strandet'],
    ],
    folge: [
        ['holme', 'Himmelholmen', 3, 'funn:himmeloy', 'Et lite stykke øy som slet seg løs og fulgte etter deg.', 'På ei øy i lufta'],
        ['lykt', 'Den trofaste lykta', 1, 'funn:helligsted', 'Den svever foran deg og slukner aldri.', 'Der noen har tent lys'],
        ['blaalys', 'Blålyset', 3, 'funn:lyktemann', 'Før lokket det folk ut i myra. Nå er det du som bestemmer.', 'Følg lyset som lokker'],
        ['skyunge', 'Skyungen', 2, 'funn:damphull', 'Den regner litt når den blir lei seg.', 'Der bakken puster damp'],
        ['frosk', 'Brønnfrosken', 1, 'funn:bronn', 'Den sier at den er en prins. Det sier de alle.', 'Nede i en brønn'],
        ['ravnunge', 'Ravnungen', 2, 'hule:ravn', 'Den kan ett ord. Det er ikke et pent ord.', 'Under borgen til Ragna'],
        ['ormunge', 'Ormungen', 3, 'orm', 'Den tror du er mora.', 'Kom tett på Sjøormen'],
    ],
    hilsen: [
        ['ropLur', 'Hoi-ho!', 1, 'topper', 'Du heiste flagget på fem topper. Nå hører hele dalen deg.', 'Heis flagget på fem topper'],
        ['ropHysj', 'Hysj!', 2, 'rise', 'Du sto rett ved Lyktemannen, og han så deg ikke.', 'Snik deg innpå Lyktemannen om natta'],
        ['ropSeier', 'Stedet er vårt!', 2, 'tattsted', 'Monstrene hører det helt til neste dal.', 'Jag monstrene ut av et sted'],
    ],
    bygg: [
        ['snorkestein', 'Snorkesteinen', 1, 'samling8', 'Den fant en hage som var myk nok. Nå sover den hos deg.', 'Samle åtte ting'],
        ['lyktetre', 'Lyktetreet', 2, 'samling20', 'Det tenner en lykt for hvert sted du har funnet.', 'Samle tjue ting'],
        ['trollkonge', 'Trollkongen', 3, 'samling40', 'Han satt stille én dag for lenge. Krona er ekte.', 'Samle førti ting'],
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
    RADER[spor].map(([id, navn, sjelden, fra, om, hint], i) => ({
        id,
        navn,
        om,
        hint,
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
export const skattPaaFunn = (slag: Funnslag) => skattFra(`funn:${slag}`);
export const skattNr = (spor: Spor, nr: number) =>
    SKATTER.find((q) => q.spor === spor && q.nr === nr) ?? null;

/* ---------- det eleven eier ---------- */
type Eier = { gjort: Record<string, number>; paa?: number; utseende?: number };
const NY = 1,
    SETT = 2;
export const har = (s: Eier, id: string) => !!s.gjort[`skatt:${id}`];
/** Er tingen ny, så du ikke har sett på den i boka ennå? */
export const erNy = (s: Eier, id: string) => s.gjort[`skatt:${id}`] === NY;
export const merkSett = (s: Eier, id: string) => {
    if (har(s, id)) s.gjort[`skatt:${id}`] = SETT;
};
/** Gir eleven en ting. Svarer med tingen hvis den var ny, ellers null. */
export const gi = (s: Eier, id: string): Skatteting | null => {
    const q = skatt(id);
    if (!q || har(s, id)) return null;
    s.gjort[`skatt:${id}`] = NY;
    return q;
};
export const antallSkatter = (s: Eier) => SKATTER.filter((q) => har(s, q.id)).length;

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
/** Tar på en ting du eier. Den som satt der fra før, legges tilbake i samlingen. */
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

/* ---------- boka ---------- */
export type Bokside = Skatteting & { har: boolean; paa: boolean; ny: boolean };
/** Alt som finnes, i rekkefølge. Det du ikke har, viser boka som en skygge med et hint. */
export const boka = (s: Eier): Bokside[] =>
    SKATTER.map((q) => ({
        ...q,
        har: har(s, q.id),
        paa: harPaa(s, q.id),
        ny: erNy(s, q.id),
    }));

/* ---------- gamle lagringer ---------- */
/** Den som fant steder og slo kjemper før samlingen kom, får tingene derfra med en gang. */
export const fornySkatter = (s: Eier) => {
    if (s.gjort.skatter) return 0;
    s.gjort.skatter = 1;
    const fra: string[] = [];
    for (const k in s.gjort) {
        const [hva, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
        if (hva === 'funn' && (harGjort(s, { id }, KISTE) || harGjort(s, { id }, FRO))) {
            const f = funnMed(id);
            // Noen steder har bare et frø. Ellers er det kista som teller.
            if (f && (harGjort(s, f, KISTE) || f.slag === 'blomsterring'))
                fra.push('funn:' + f.slag);
        }
        if (hva === 'hjerte') fra.push(`hule:${id}`);
        if (hva === 'kjempe') fra.push(k);
    }
    if ((s.gjort.lysfro ?? 0) >= 10) fra.push('lysfro');
    if ((s.gjort.topp ?? 0) >= 5) fra.push('topper');
    if (s.gjort.tattsted) fra.push('tattsted');
    if (s.gjort.leir) fra.push('leir');
    if ((s.gjort.rom ?? 0) >= 6) fra.push('trollrom');
    let n = 0;
    for (const f of fra) if (gi(s, skattFra(f)?.id ?? '')) n++;
    return n;
};
