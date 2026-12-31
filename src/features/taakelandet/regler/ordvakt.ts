// Vakta som stopper det mest støtende, i navn og i chatten. Tjeneren sjekker alltid. Spillet bruker den samme
// lista bare for å svare fortere mens eleven skriver navnet sitt.
//
// Den skal ta de verste ordene og de vanlige triksene: tall for bokstaver, mellomrom og prikker inni ordet, og
// lange rekker av samme bokstav. Den skal IKKE stoppe vanlige navn og ord. Derfor gjelder ordene i listene hele
// ord. `*` på slutten tar med alt som begynner slik, og `*` foran det som slutter slik.
// Nye ord legges til her. Prøvene i ordvakt.test.ts passer på at vanlige navn fortsatt slipper gjennom.

/** Stoppes over alt. */
// prettier-ignore
const GROVT = [
    // Norsk
    'fitte*', '*fitte', 'fitta', 'kuk', 'kuken', 'kuker', 'kukk', 'kukken', 'kukhue*', 'pikk', 'pikken', 'pikker', 'pikkhue*',
    'hore', 'hora', 'horer', 'horene', 'horete', 'horunge*', 'horebukk*', 'horesønn', 'ludder', 'ludderet', 'tispe', 'tispa',
    'pule', 'puler', 'pulte', 'pula', 'knull*', 'mammaknuller*', 'morapuler*', 'runk', 'runke', 'runker', 'runka', 'runking',
    'rasshøl*', 'rasshull*', 'rævhøl*', 'rævhull*', 'rævpul*', 'sug meg', 'sug kuk*', 'sug pikk*', 'suger kuk*', 'suger pikk*',
    'neger', 'negere', 'negeren', 'negre', 'negrene', 'negerjævel*', 'svarting*', 'pakkis*', 'jødesvin*', 'jødefaen',
    'jødejævel*', 'apekatt neger', 'mongo', 'mongoen', 'mongis*', 'mongojævel*', 'evneveik*', 'retard', 'retardert*', 'homo(?! sapiens| erectus)',
    'homoer', 'homojævel*', 'homofaen', 'jævla homo*', 'soper', 'soperen', 'soperjævel*', 'jævla jøde*', 'jævla muslim*',
    'jævla svart*', 'transejævel*',
    'voldta', 'voldtar', 'voldtatt', 'voldtekt*', 'pedo', 'pedoen', 'pedofil*', 'porno*', 'porr', 'onani*', 'onaner*', 'dildo*',
    'nakenbilde*', 'send nudes', 'nudes', 'sex', 'analsex', 'oralsex', 'sexchat', 'anal', 'penis*', 'vagina*', 'puppene dine',
    'vis puppene', 'vis pupper', 'pupper',
    // Trusler
    'drep deg', 'drepe deg selv', 'ta livet av deg', 'heng deg', 'hopp fra en bru', 'gå og dø', 'håper du dør',
    'kys', 'kill yourself', 'kill urself', 'kill your self', 'go die', 'sieg heil', 'heil hitler', 'white power',
    // Engelsk
    'fuck*', '*fuck', '*fucker', '*fucking', 'fck', 'fuk', 'fuker', 'phuck', 'fuk u', 'stfu', 'cunt', 'cunts', 'bitch*', 'biatch',
    'whore*', 'slutty', 'sluts', 'nigger*', '*nigger', 'nigga*', 'niga', 'nigar', 'negro', 'faggot*', 'fagget', 'tranny',
    'retarded', 'dick', 'dicks', 'dickhead*', 'cock', 'cocks', 'cocksuck*', 'pussy', 'pussies', 'porn*', 'blowjob*', 'handjob*',
    'boobs', 'tits', 'titties', 'cum', 'cumming', 'cumshot', 'rapist', 'raped', 'asshole*', 'arsehole*', 'suck my', 'horny',
    'milf', 'hentai',
    // Andre språk elevene kan
    'kurwa', 'kurwy', 'chuj', 'huj', 'pizda', 'jebac', 'jebany', 'blyat', 'cyka', 'pidor*', 'puta', 'putas', 'puto', 'mierda',
    'sharmuta*', 'sharmota*', 'sharmouta*', 'orospu*', 'amina koy*', 'siktir', 'zebbi', 'nique ta mere', 'putain', 'connard',
    'fotze', 'hurensohn', 'fitta*', 'hynda',
];
/** Dette går an å si, men ingen skal hete det. */
// prettier-ignore
const BARE_NAVN = [
    'faen*', 'fanden', 'helvete*', 'helvette', 'jævel*', 'jævla*', 'jævlig*', 'satan*', 'dritt*', 'drit', 'driter', 'bæsj*',
    'tiss', 'promp*', 'fis', 'ræv', 'ræva', 'ass', 'arse', 'shit*', 'bullshit', 'damn', 'rumpe*', 'rompe*', 'pupp', 'puppene',
    'balle', 'baller', 'ballesekk', 'sperm*', 'sæd', 'sexy', 'sexgud', 'boob', 'tit', 'slut', 'hoe', 'nude', 'naken',
    'hitler*', 'nazi', 'nazist*', 'holocaust', 'utøya', 'breivik', 'stalin', 'putin', 'terrorist*', 'kkk',
    'idiot*', 'stygg', 'feit', 'feiting', 'taper', 'taperen', 'stygging', 'psyko', 'selvmord*', 'drapsmann', 'morder*',
    // Ingen skal kunne late som de bestemmer.
    'admin*', 'moderator*', 'lærer*', 'læreren', 'rektor*', 'eventyrmarka', 'ukjent',
];

/** Tegn som ligner på en bokstav. */
// prettier-ignore
const LIGNER: Record<string, string> = {
    '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '9': 'g', '@': 'a', '$': 's', '€': 'e', '!': 'i', '|': 'i',
};
/** Små bokstaver uten pynt. Å, æ og ø er egne bokstaver, og blir som de er. */
const enkel = (t: string) =>
    t
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[äá]/g, (c) => (c === 'ä' ? 'æ' : 'a'))
        .replace(/ö/g, 'ø')
        .replace(/[^åæø]/gu, (c) => c.normalize('NFD').replace(/\p{M}/gu, ''))
        // Tegn ingen ser.
        .replace(/[\p{Cf}\p{M}]/gu, '');
/** Ordene, med enslige bokstaver etter hverandre satt sammen: «f i t.t e» er ett ord. */
const ordene = (t: string) => {
    const ut: string[] = [];
    let lost = false;
    for (const o of t.split(/[^\p{L}\p{N}]+/u)) {
        if (!o) continue;
        const ett = o.length === 1;
        if (ett && lost) ut[ut.length - 1] += o;
        else ut.push(o);
        lost = ett;
    }
    return ut;
};
/** Alle måtene teksten kan leses på, med ett mellomrom rundt hvert ord. */
const lesninger = (tekst: string) => {
    const ren = enkel(tekst),
        // Et utropstegn etter et ord er bare et utropstegn. Inni et ord ligner det på en i.
        byttet = ren
            .replace(/[!|](?=\p{L})/gu, 'i')
            .replace(/[@$€]/g, (c) => LIGNER[c])
            .replace(/[\p{L}\p{N}]*\p{L}[\p{L}\p{N}]*/gu, (o) =>
                o.replace(/\d/g, (c) => LIGNER[c] ?? c)
            )
            // «f 1 t t 3»: tallene står alene, men mellom enslige bokstaver.
            .replace(
                /(?<=(?:^|[^\p{L}\p{N}])\p{L}[^\p{L}\p{N}]+)\d(?![\p{L}\p{N}])/gu,
                (c) => LIGNER[c] ?? c
            ),
        ut = new Set<string>();
    for (const t of [ren, byttet])
        for (const lang of ['$1$1', '$1']) {
            const l = ordene(t.replace(/(\p{L})\1{2,}/gu, lang));
            ut.add(` ${l.join(' ')} `);
            // Delt i to: «fit te».
            if (l.length > 1)
                ut.add(
                    ` ${l
                        .slice(1)
                        .map((o, i) => l[i] + o)
                        .join(' ')} `
                );
        }
    return [...ut];
};
const lag = (l: string[]) =>
    new RegExp(
        ` (?:${l.map((o) => o.replace(/^\*/, '[^ ]*').replace(/\*$/, '[^ ]*')).join('|')}) `,
        'u'
    );
const GROV = lag(GROVT),
    NAVN = lag([...GROVT, ...BARE_NAVN]);
/** Lenker, e-post og telefonnumre. De skal ikke deles med noen her. */
const KONTAKT =
    /https?:|www\.|\S@\S+\.\S|\b[\w-]+\.(?:com|no|net|org|gg|io|me|tv|link|ly)\b|(?:\d[ .-]?){8,}/i;

export const erGrovt = (t: string) => t.includes('🖕') || lesninger(t).some((q) => GROV.test(q));
export const erKontakt = (t: string) => KONTAKT.test(t);

/* ---------- navnet eleven velger ---------- */
export const NAVNELENGDE = 16;
const NAVNEFORM = /^\p{Script=Latin}+(?:[ '-]\p{Script=Latin}+){0,2}$/u;
/** Uten mellomrom ytterst og dobbelt inni, og med stor forbokstav. */
export const stellNavn = (t: string) => {
    const n = t.normalize('NFC').replace(/\s+/g, ' ').trim();
    return n.charAt(0).toLocaleUpperCase('nb') + n.slice(1);
};
/** Hvorfor navnet ikke går an, eller tomt når det er greit. */
export const navnefeil = (n: string): '' | 'kort' | 'tegn' | 'ord' => {
    if (n.length < 2) return 'kort';
    if (n.length > NAVNELENGDE || !NAVNEFORM.test(n)) return 'tegn';
    // Et navn er kort, så her prøver vi også uten mellomrom i det hele tatt.
    return [n, n.replace(/[ '-]/g, '')].flatMap(lesninger).some((q) => NAVN.test(q)) ? 'ord' : '';
};
/** To navn som ser like ut, regnes som det samme. */
export const navnelikt = (a: string, b: string) =>
    enkel(a).replace(/[^\p{L}]/gu, '') === enkel(b).replace(/[^\p{L}]/gu, '');

/* ---------- det eleven skriver i chatten ---------- */
export const CHATLENGDE = 100;
/** Bare bokstaver vakta kan lese, tall, vanlige tegn og smilefjes. */
const FREMMED =
    /[^\p{Script=Latin}\p{N}\p{P}\p{Zs}\p{Sc}+<>=|~^°\p{Extended_Pictographic}\p{Emoji_Component}]/u;
export const stellTekst = (t: string) =>
    [
        ...t
            .normalize('NFC')
            .replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, ' ')
            .trim(),
    ]
        .slice(0, CHATLENGDE)
        .join('');
export const chatfeil = (t: string): '' | 'tegn' | 'ord' | 'kontakt' =>
    FREMMED.test(t) ? 'tegn' : erGrovt(t) ? 'ord' : erKontakt(t) ? 'kontakt' : '';
