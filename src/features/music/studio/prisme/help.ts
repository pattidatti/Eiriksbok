/* Én setning om hver knott, i vanlige ord. Vises nederst i vinduet når eleven er på knotten. */

const OSC: Record<string, string> = {
    pa: 'Skrur denne bølgen av og på.',
    bolge: 'Hvilken familie av bølger lyden er laget av.',
    form: 'Blar gjennom bølgene i familien. Få noe til å bevege denne, så lever lyden.',
    okt: 'Flytter bølgen hele oktaver opp eller ned.',
    halv: 'Flytter bølgen i halvtoner. +7 gir en kraftig kvint.',
    fin: 'Stemmer bølgen bittelitt surt. To nesten like toner gir en tykk lyd.',
    stem: 'Hvor mange kopier av bølgen som spiller samtidig. Mange kopier gir stor lyd.',
    spred: 'Hvor ulikt kopiene er stemt. Mer spredning gir en bredere og villere lyd.',
    bred: 'Hvor langt ut til sidene kopiene spres.',
    boytype: 'Måten bølgen bøyes på.',
    boy: 'Hvor mye bølgen bøyes. Her finnes mange av de hissige lydene.',
    niva: 'Hvor sterk denne bølgen er i blandingen.',
    side: 'Flytter bølgen mot venstre eller høyre øre.',
};
const REST: Record<string, string> = {
    sub_niva: 'En dyp tone under resten. Gir lyden tyngde.',
    sub_okt: 'Hvor dypt subben ligger.',
    sub_form: 'Sinus er rundest. Firkant høres best på små høyttalere.',
    stoy_niva: 'Legger sus oppå tonen. Fint til vind, luft og anslag.',
    stoy_type: 'Hva slags sus.',
    f_type: 'Hva filteret slipper gjennom.',
    f_apning: 'Filteret kutter lyden her. Lukk det for mørk lyd, åpne det for lys.',
    f_spiss: 'Løfter lyden akkurat der filteret kutter. Høyt gir en hylende lyd.',
    f_driv: 'Presser lyden inn i filteret, så den blir varm og sprukken.',
    f_folg: 'Lar filteret åpne seg mer på lyse toner.',
    f_miks: 'Blander lyden med og uten filter.',
    tone: 'Flytter hele lyden opp eller ned. Få en kurve til å bevege den, så faller tonen.',
    glid: 'Tonen glir opp eller ned til den neste i stedet for å hoppe.',
    mono: 'Akkorder, eller bare én tone om gangen. Bundet betyr at toner som overlapper, henger sammen.',
    volum: 'Styrken på hver tone. Få en puls til å bevege den, så hakker eller pumper lyden.',
    ut: 'Hvor sterk hele synthen er.',
    x_vreng: 'Ødelegger lyden på en god måte. Lite gir varme, mye gir sinne.',
    x_vrengtype: 'Hva slags vreng.',
    x_press: 'Presser bass, midt og topp hver for seg. Hemmeligheten bak mange dubsteplyder.',
    x_kor: 'Flere litt ustemte kopier. Gjør lyden bred og myk.',
    x_ekko: 'Lyden gjentas i takt med låta.',
    x_ekkotid: 'Hvor lang tid det går mellom hvert ekko.',
    x_ekkoigjen: 'Hvor mange ganger ekkoet kommer tilbake.',
    x_rom: 'Plasserer lyden i et rom.',
    x_romstr: 'Fra et lite rom til en katedral.',
};
const ENV: Record<string, string> = {
    a: 'Hvor lang tid det tar før kurven når toppen.',
    d: 'Hvor fort kurven faller etter toppen.',
    s: 'Høyden kurven holder mens tangenten er nede.',
    r: 'Hvor lenge kurven varer etter at tangenten er sluppet.',
};

export function helpFor(id: string): string {
    if (/^[ab]_/.test(id)) return OSC[id.slice(2)] ?? '';
    if (/^e\d_/.test(id)) return ENV[id.slice(3)] ?? '';
    if (/^m\d$/.test(id)) return 'En makro skrur på flere knotter samtidig.';
    return REST[id] ?? '';
}

/** Hva hver kilde er, når den er valgt. */
export const SOURCE_HELP: Record<string, string> = {
    e1: 'Kurve 1 er selve volumet: hvordan tonen starter, holder og dør ut.',
    e2: 'Kurve 2 starter på nytt for hver tone. Dra den til en knott.',
    e3: 'Kurve 3 starter på nytt for hver tone. Dra den til en knott.',
    l1: 'Puls 1 går rundt og rundt i takt. Tegn formen selv.',
    l2: 'Puls 2 går rundt og rundt i takt. Tegn formen selv.',
    l3: 'Puls 3 går rundt og rundt i takt. Tegn formen selv.',
    slag: 'Hvor hardt tangenten trykkes ned.',
    hoyde: 'Hvor lys tonen er. Midt på tangentene er null.',
    slump: 'Et nytt, tilfeldig tall for hver tone.',
    m1: 'Makro 1 skrur på flere knotter samtidig.',
    m2: 'Makro 2 skrur på flere knotter samtidig.',
    m3: 'Makro 3 skrur på flere knotter samtidig.',
    m4: 'Makro 4 skrur på flere knotter samtidig.',
};
