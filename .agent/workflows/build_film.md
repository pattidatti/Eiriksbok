---
description: Bygg en artikkelfilm - en artikkel fortalt som film med stemme, teksting, 2D- og 3D-grafikk. Titanic er referansen.
---

> **Gjelder bare de eldre filmene**, som tegnes i nettleseren. Nye filmer lages etter `storfilm/FILMRUTINE.md`.

# Skill: Bygg artikkelfilm

En artikkelfilm er en artikkel som eleven kan **spille av**. En innspilt fortellerstemme leser et
manus, tekstingen står under bildet, og bildet **viser** det stemmen sier: skipet som synker, 2200
prikker der bare 1178 får plass i livbåtene, kartet der redningsskipet kommer for sent. Tenk
PowerPoint på steroider, eller en kort dokumentar.

**Referansen er Titanic:** `/film/historie/industriell-revolusjon/titanic`
(manus: `src/features/film/manus/historie/industriell-revolusjon/titanic.json`). Eieren kalte den
«fuckings amazing». Les manuset før du skriver ditt eget. Det er malen for tempo, språk og
hvor ofte bildet skifter.

---

## 1. Slik virker det (les før du skriver noe)

- **Manuset styrer alt.** Et manus er en liste scener. Hver scene har ÉN visual og 2-6 replikker
  (`validate-film` stopper flere enn 6).
- **Beat = replikken som leses nå** (0, 1, 2 ...). Visualen får `beat` og endrer bildet når
  beaten skifter. Synken går per replikk, ikke per sekund, for stemmen er ulik fra maskin til
  maskin. Bruk derfor aldri faste sekunder for å treffe et ord. Bruk beats.
- **Stemmen lages for deg.** Innen en time etter at manuset er merget, lager Actionen
  `.github/workflows/film-lyd.yml` fortellerstemmen (Gemini TTS, «Algieba», hele filmen i ett kall, inntil 10 filmer i døgnet),
  sjekker den med Whisper og legger den i Cloudflare R2. Du lager aldri lyd selv og legger aldri
  lydfiler i repoet. Til lyden er klar, og når et manus er endret siden sist, leser nettleserens
  stemme. Tidene i lydfila styrer beatene, så synken per replikk gjelder fortsatt. Uttaler
  stemmen noe feil, rett det med `uttale` på replikken.
- **Uten stemme i det hele tatt går filmen i tekstmodus:** hver replikk står så lenge det tar å
  lese den. Filmen må derfor fungere uten lyd.
- **Teksting ligger i eget felt UNDER bildet.** Hele 16:9-flaten er din, også nederste kant.
  Kapittelnavnet står i kontrollinja under bildet, ikke i bildet, så det aldri dekker
  grafikken din.
- **Sluttskjermen lager seg selv.** Etter filmen får eleven tre spørsmål hentet fra
  artikkelens egen `Quiz` (de som filmen dekker best), en lenke til artikkelen og kildene i
  artikkelens `Kildeliste`. Du skriver ingenting til den. Filmen gir XP (`film-watched`) og
  måles i `/admin/stats` (Aktivitet -> Filmer): hvor mange som starter, ser ferdig, og hvilken
  scene de gir seg på.
- **Bakgrunnslyd** settes per scene med `lyd` (se tabellen under). Den lages i nettleseren,
  ligger svakt under stemmen og har egen av-knapp. Et dypt, mykt slag markerer nytt kapittel.
- **Filer, og hvorfor de ligger der:**

| Hva | Hvor |
|---|---|
| Manus | `src/features/film/manus/<fag>/<emne>/<leksjon>.json` - stien SKAL speile artikkelen i `public/content/` |
| Filmens egne visualer | `src/features/film/visuals/<film-id>/<Navn>.tsx` - fila eksporterer `export function <Navn>` |
| Generelle visualer | `src/features/film/visuals/*.tsx`, registrert i `visuals/index.ts` (`GENERELLE`) |
| Spiller, forteller | `FilmPage.tsx`, `useFilmNarrator.ts` |
| Innspilt stemme | `scripts/film-lyd/lag_lyd.py` (Action `film-lyd.yml` hver time) → R2-bøtta `eiriksbok-lyd`, vist av Workeren i `cloudflare/lyd-worker/`. Rør dem ikke i en film-PR |

Filmer og egne visualer **finnes automatisk** (`import.meta.glob`). En ny film legger bare til
nye filer - den endrer aldri `index.ts`, `filmIndex.ts`, `App.tsx` eller artikkelen. «Se som
film»-knappen i artikkelen dukker opp av seg selv. Rør ikke de delte filene i en film-PR.

---

## 2. Manuset

```json
{
  "id": "titanic",
  "tittel": "Titanic: Skipet som ikke kunne synke",
  "kilde": "/historie/industriell-revolusjon/titanic",
  "bilde": "/images/industriell-revolusjon/titanic-hero.webp",
  "utenforArtikkel": [
    { "tall": 2469, "begrunnelse": "Galdhøpiggens høyde, brukt som sammenligning. Kartverket." }
  ],
  "scener": [
    {
      "id": "natt",
      "kapittel": "Natten",
      "visual": { "type": "TitanicHavet", "props": { "modus": "kollisjon" } },
      "klokke": ["23.38", "23.39", "23.40", "23.40", "23.41"],
      "replikker": [
        { "si": "Det er natt, den fjortende april 1912. Vi er midt ute på Atlanterhavet." },
        { "si": "Klokka 23.40 roper utkikken i masta: Isfjell rett forut!",
          "uttale": "Klokka tjue på tolv roper utkikken i masta: Isfjell rett forut!" }
      ]
    }
  ]
}
```

| Felt | Regel |
|---|---|
| `kilde` | Artikkelens sti, nøyaktig. |
| `bilde` | Artikkelens `heroImage`. Startskjermen og Tittelkort bruker det. |
| `kapittel` | Settes på første scene i hver del. Vises i kontrollinja under bildet, med et kapittelslag i lyden. 4-7 kapitler. |
| `lyd` | Valgfri. Bakgrunnslyd fra denne scenen til en senere scene setter en annen: `hav`, `vind`, `storm`, `ild`, `regn`, `rom` (lav klang, innendørs og alvor) eller `stille`. Sett den der filmen er et sted (havet, vidda, en brann, en sal), og `stille` når den går over til kart og tall. Ikke på folkemord og terror mot sivile. |
| `klokke` | Valgfri. Én verdi per replikk (`null` = skjul). Bare klokkeslett som står i artikkelen, pluss minuttene rett før for oppbygging. |
| `si` | Teksten som vises og leses. 1-3 korte setninger. Stemmen leser én setning om gangen, og Chrome kutter en ytring etter ca. 15 sekunder, så ingen setning over 30 ord høyt (et tall som «1825» teller fire). `validate-film` stopper lengre setninger. |
| `uttale` | Når stemmen skal si noe annet enn tekstingen: klokkeslett («tjue på tolv»), forkortelser, tall stemmen leser feil. |
| `utenforArtikkel` | Hvert tall i filmen som ikke står i artikkelen, med begrunnelse og kilde. Helst tom. Også målestokker i prikkfelt (700 prikker = 700 000) og tall regnet ut fra artikkelen. |
| `vurdering` | Skrives av nattrutinen etter den uavhengige vurderingen: `{ "dato", "viser", "lesbart", "variasjon", "forstaelig", "tro", "sum" }`. Forbedringskjøringen velger filmen med lavest sum. |

### Lengde og tempo

- **12-16 scener, 550-1100 ord** (4-7 minutter med stemme). Titanic: 15 scener, 930 ord.
- **Bildet skal endre seg på hver beat.** Noe nytt dukker opp, noe flytter seg, et tall teller
  opp. En beat der bildet står stille mens stemmen snakker, er en død beat.
  Endringen skal skje i motivet. Kameraflytting alene teller ikke.
- **Ny visual minst hvert 40. sekund.** Bytt mellom 3D, kart, data og store setninger.
- **Samme visual i høyst 4 scener, høyst 3 på rad, og høyst ett Punktkort.** (Tittelkort og
  Sluttkort teller ikke.) `validate-film` stopper filmen som bryter det. Fire kartscener på rad
  leste vurdereren som én lang scene; legg en annen visualtype midt i rekka. Et kart med sju moduser er fortsatt ett
  kart for eleven. Punktkort er lysbilder; vis heller det som skjer.
  En egen visual i fire scener bør ha minst én modus som ser helt annerledes ut, ellers trekker
  vurdereren Variasjon. Bryter et kart regelen, flytt de minst stedbundne modusene til en ny,
  lett 2D-visual og slett dem fra kartet i samme PR. En kalender eller et hjul i fire scener ble
  lest som monotont selv med ulike moduser (Høytider): la 3D-scenen bære minst tre scener og
  hjulet høyst tre.
- **Bærer artikkelen poenget i en metafor** (slegge mot pinsett), vil vurdereren se metaforen i
  bildet. Planlegg metaforobjektet i scenelista. Samme 3D-setting i fire scener (havna med
  bommen) leses som «samme bilde med ny overskrift».
- **Filmer om regler og rettigheter** blir lett tre DOM-visualer med ikonkort (krav, unntak,
  klagetrapp). Vurdereren leser dem som lysbilder og gir Variasjon 3, selv med en god 3D-scene.
  Vis heller en ting som skjer: pakker som sorteres, en sak som flytter seg opp trappa.
- **Filmer uten et sted** (begreper i KRLE, etikk, språk) mister Variasjon for «ingen kart».
  Planlegg ett lite kart og én dataviz med tall allerede i scenelista (Fosen og Eikesdalen på
  Norgeskartet, 71 mot 80 turbiner). Et innfelt `Oversiktskart` over åpningsscenen i 3D (Athen i
  Hellas) var nok til at vurdereren godtok kravet, uten en egen kartvisual.
  Har artikkelen nesten ingen tall (en filosofiartikkel med to årstall), trekker vurdereren
  Variasjon for «ingen dataviz» selv med en tidslinje. Planlegg en dataviz uten tall fra start:
  en matrise eller to akser der begrepene plasseres (sofistene mot Sokrates), ikke et Punktkort.
  Seks eller flere 2D-scener i samme stil (pinnefigurer på samme bakgrunn) ga Variasjon 3 selv
  med ulike visual-navn og tre 3D-rom (Sokrates). Gi de egne 2D-visualene ulik bakgrunn og ulik
  bildetype (snitt, kart, diagram, nærbilde) fra start.
- **Begynn i en scene, ikke med en tittel.** Titanic åpner på havet klokka 23.38, og tittelen
  kommer i scene 2. Første setning skal sette eleven et sted.
- **Slutt med hva det betyr.** Sluttkort med 2-4 store setninger, og den siste er uthevet.

### Språk (samme krav som artiklene)

- **Skriv for en 14-åring, og skriv for øret.** Korte setninger. «Tenk deg ...». Spørsmål til
  eleven. Gjentakelse er lov i tale.
- Ekte æ, ø, å. Aldri tankestrek eller em-dash. Ingen markdown.
- Hvert fagord forklares i samme replikk.
- **Ord som høres ut som noe annet.** Rett etter at filmen har telt («tre røtter»), høres «tre»
  (treverk) ut som et tall. «Slaver» er både treller og de slaviske folkene: skriv «det slaviske
  folket» om folket.
- **Syn, hypoteser og parter trenger avsender i hver scene, også i bildet.** Artikkelens «ifølge
  denne hypotesen» står én gang over flere avsnitt, men filmen bytter scene, og en overskrift
  som står alene leses som fakta. Gi hver scene og hvert kort sin markør («Østerrikerne:», «De
  mener:»), sett spørsmålstegn i kapittelnavn som er påstander, bruk samme avsender som
  artikkelen («israelske myndigheter», ikke «mange israelere»), og sett navnet på en tredje
  part (FN) på kortet. Faktasjekken finner flest feil nettopp i tekst i bildet. Det gjelder også
  gamle religioner: en merkelapp i presens på et kart («fjell og sjøer har en egen kraft») leses
  som fakta. Skriv «Troen:» eller folket i merkelappen.
- **Forbeholdet følger tallet.** Står artikkelens forbehold («kildene gir ulike tall») etter en
  liste med tall, og filmen deler tallene på to scener, mister den første scenen forbeholdet. Sett
  avsenderen («ifølge én kilde») i replikken og i tittelen på det første tallet.
- **Avviser artikkelen et vanlig syn** («energiovergang som stafett»), sniker det vanlige synet
  seg lett inn igjen i tittelscenen og i overgangene («gikk fra A til B»). Les intro og
  kapitteloverganger mot artikkelens hovedpoeng, ikke bare mot faktaene.
- **En film om noe som ikke fantes** (et vedtak, et bevis) viser ikke selve dokumentet med tittel
  og tekstlinjer, heller ikke som rekvisitt: «Lilletingets vedtak» med fulle sider ble lest som at
  vedtaket fantes. Vis tomme sider med merkelappen på, og legg påstanden på avsenderen
  («Høyesterett: et vedtak?»).
- **Tegnerens bilde er ikke et sitat.** En merkelapp som forklarer hvordan bildet tegner en
  metafor («Lyktene er øyne / Skuffa er en munn» ved gravemaskinen) ble lest som sitat fra diktet.
  Skriv at det er tegningen («Her tegnet med lykter som øyne»), eller bruk bare artikkelens ord.
- **Sammenligningsfilmer med to akser** (plikt eller frivillig, målet eller veien dit) blander
  dem lett til én motsetning i Sluttkortet. Hold aksene adskilt i hver setning.
- **Et ord som betyr to ting i filmen** forklares der begge brukes. «Parlamentet» i Bordeaux var
  en domstol, det engelske parlamentet lagde lover. Uten forklaring i begge scenene hørte eleven at
  Montesquieu var dommer i en lovgivende forsamling.
- **Et regelnavn i en replikk** («regelen lyv aldri gir mer nytte») smelter sammen med ordene etter
  seg når det leses høyt. Sett navnet i anførselstegn, og la det stå sist eller foran et komma.
- **Forfatterens kommentar til en øvelse** i artikkelen («Prøv selv ... dette er en forenkling»)
  blir en slutning fra statistikken når filmen setter den rett etter tallene med «altså». Hold
  kommentaren adskilt fra tallene, med artikkelen som avsender.
- **En kilde i overskriften på et Punktkort** («Skolen, ifølge OECD») blir avsender for alle
  punktene, også artikkelens egne slutninger. Sett kilden i `tekst` på punktene den gjelder.
- **«I dag» er artikkelens i dag.** Har det skjedd store ting etter at artikkelen ble skrevet
  (krigen i Gaza fra 2023), kall ikke kapitlet «I dag» uten forbehold. Skriv «Slik beskriver
  artikkelen det» eller tidfest scenen, legg ikke til nye fakta, og meld artikkelen i rapporten.
- **To nesten like tall om ulike ting** (Murmansk ca. 200 km fra grensa, grensa er 198 km lang)
  trenger enheten og hva tallet måler i begge replikkene, ellers hører eleven samme tall to ganger.
- **En bildetekst i artikkelen** beskriver det ene bildet («seremonirommet er uten religiøse
  symboler»), ikke en regel. Ikke gjør den til en generell påstand.
- **Det et trossamfunn avviser, tegnes ikke på deres bygg.** Et rødt kors på mormonkirkens spir
  med «Ikke korset» ved siden av ble lest som at kirken har kors. Vis det tomme spiret og la
  merkelappen bære avvisningen. Enkle «nøytrale» tegn (en strek med tverrstrek) på et hellig
  objekt fra en annen religion leses som kors: små «+» på runebommen ble lest som kristne symboler.
  Bruk pinnefolk, dyr eller sol, og se etter kors på alt som skal vise den gamle troen.
- **Analysefilmer (norsk) har samme avsenderregel.** Skribentens påstander trenger «skribenten
  mener» i replikken og på merkelappen, ellers sier fortelleren dem med egen stemme. Artikkelens
  generelle sjangertrekk («den yngste vinner kongsdatteren») merkes «i mange eventyr», så de ikke
  blir hendelser i eksempelteksten.
- **Flere personer eller grupper i én oversikt** (elevene Mengzi og Xun Zi, kritikerne Mozi og
  Laozi) blandes lett til én gruppe. Skriv gruppen hver person hører til i replikken og på kortet.
- **Et dempet panel for neste beat** («den andre siden» med lav opacity) leses likevel, og
  faktasjekken leser etiketten som en påstand. Gi det bare en nøytral overskrift («Hvem
  betaler?») til sin egen beat.
- **Overskriften på et kort handler om replikken på samme beat.** «USA: aldri med» mens stemmen
  snakker om Tyskland og Sovjetunionen ble fanget av både faktasjekk og vurderer.
- **Et foto fra artikkelen i en beat fra en annen tid** leses som et bilde fra den tiden.
  Speilsalen med hoffolk i 1600-tallsklær bak «1919: fredsavtalen» ble lest som 1919. Sjekk klær
  og folk i bildet, og demp eller dropp det.
- **Et sitat som ble sagt et annet sted eller en annen dag** enn scenen som vises, leses som sagt
  der, selv med dato i merkelappen. Bytt bilde for sitatet (en sal, et tomt kort) i stedet for å
  legge det over scenen.
- **Merkelapper som forkorter en regel mister vilkåret.** «Domstolene kan si nei», «Kongen
  bestemte», «Ingen fengsel» sier mer enn artikkelen. Skriv vilkåret inn i merkelappen fra start
  («... hvis loven bryter Grunnloven»), også når stemmen sier det. I rettsstat-filmen var 6 av 11
  funn i faktasjekken tekst i bildet. Bruk samme kvantor som replikken («det meste av malmen»,
  ikke «malmkjøringen tar slutt») og samme sted. Det gjelder også overskriftsbrikken per beat i
  egne visualer: faktasjekken leser hver brikke som en påstand, og tre av åtte funn i Medici-filmen
  var slagord som hadde mistet kvantoren («Den rikeste mannen»).
- **Bare fakta fra artikkelen.** Artikkelen er kildebelagt, filmen er det ikke. Du skriver om
  for øret, du legger ikke til nye fakta. Et nytt tall krever `utenforArtikkel` med kilde, og
  da bør det være en sammenligning (fjell, fotballbaner), ikke en ny påstand.
  `validate-film` sjekker at alle tall står i artikkelen, også tall skrevet med ord («ti år»,
  «tjue»), og at «19» står som eget tall (ikke bare inni «1912»). Påstander uten tall fanger
  den ikke. Dem tar faktasjekken i §5.
- **Feil i selve artikkelen.** Finner faktasjekken en feil i artikkelen, gjentar ikke filmen
  den. Si det trygge, og meld feilen i rapporten på en egen linje, så innholdsrutinen kan rette
  artikkelen. Det gjelder også tingene i bildet: et SOLGT-skilt på gruva sa den tvilsomme
  påstanden selv etter at replikken var rettet.
- **Sluttsetningene skal ikke snu et forbehold.** Korte, slagkraftige setninger på slutten
  («asken drepte byen og tok vare på den») glemmer lett en presisering artikkelen gjør tidligere.
  Les Sluttkortet mot artikkelens forbehold, og opptellinger («bare to og en mekler») mot filmens
  egne scener (støttepersoner, to meklere).

### Tall og forhold i bildet

Bildet er også en påstand. Eleven teller, måler og sammenligner det som står i bildet.

- **Si et antall, vis nøyaktig så mange.** Sier stemmen «fem trinn», skal eleven kunne telle fem.
  En rekke 3D-figurer sett på skrå kan ikke telles (42 guder ble lest som «over 25 på hver side»):
  vis tellbare mengder rett forfra eller ovenfra med luft mellom, eller sett tallet i en teller
  ved rekka.
  En bunn eller nullsone tegnet som en søyle blir telt med; merk trinnene med nummer. Det samme
  gjelder myntstabler og andre symbolske mengder: 1000 mot 1100 kroner er 10 mot 11 mynter,
  ikke 5 mot 6.
- **Ord som «de fleste» og «gikk lengst» tegnes ikke som tellbare figurer eller stolper med
  lengde.** Da leser eleven et forhold (60 mot 3) som artikkelen ikke gir. Bruk en tett, utellbar
  mengde, eller ord. Det gjelder også egne visualer, ikke bare Prikkfelt.
- **En påstand uten tall tegnes ikke som prikker.** Et prikkfelt eller spredte prikker på et kart
  for «det meste skjer utenfor faste trossamfunn» ble lest som data, selv merket «tenkt eksempel».
  Vis den som et kort eller en merkelapp.
- **Tellbare ting i en tegning blir et tall.** Et ribbehvelv har fire hjørner, og merkelappen
  sa «fire punkter» der artikkelen sier «noen få punkter». Bruk artikkelens kvantor også når
  tegningen kan telles. En nummerert liste (1, 2, 3) gjør navnene til plasseringer: vis dem uten
  tall når artikkelen ikke gir rekkefølgen.
- **Ulike spørsmål fra samme undersøkelse** (42 %, en tredjedel, 23 %) på de samme 100 figurene
  ser ut som delmengder av hverandre, for Prikkfelt farger de første. Gi hvert spørsmål sitt bilde,
  eller gi stegene ulik `fyllFra` (`slutt`, `spredt`).
- **Et felt som viser at «noe ble stående»** ved siden av stolper for hver gruppe leses som et tall:
  med høyden til den høyeste stolpen (80) leste faktasjekken 80 turbiner, ikke 71 + 80. Gi feltet
  en nøytral høyde over alle stolpene og navngi gruppene i det, uten å skrive summen.
- **To tidspunkter for samme gruppe** (147 medlemmer i 1948, 356 i dag) tegnes ikke som en delmengde
  av én total i Prikkfelt: det sier at alle de første fortsatt er med. Vis to tall hver for seg
  (Tittelkort-tall), med mindre artikkelen sier at gruppen bare har vokst.
- **Tall med ulik nevner** (30 000 gjennom Tromsø, «70 prosent av dem», 18 000 til Sør-Norge)
  tegnes ikke som deler av én helhet. Eleven regner og ser at det ikke går opp.
- **Sammenlign med den gruppen artikkelen sammenligner med.** Sier artikkelen «resten av
  befolkningen» og gir ikke det tallet, ikke sett snittet for alle ved siden av. La stemmen bære
  sammenligningen.
- **Et kort med en annen enhet enn kurven** (12 millioner født på en kurve over barn per kvinne)
  sier hva tallet er («fødte»), og står ved riktig år på x-aksen. Ellers leser eleven det som et
  punkt på kurven.
- **Tall fra koden til en interaktiv komponent i artikkelen** (HybelBudsjett, Minstebelopsfellen)
  regnes som artikkelen, men før dem i `utenforArtikkel` med komponentnavnet, for
  `validate-film` ser dem ikke. En kurve regnet med komponentens modell merkes «Tenkt
  eksempel», ikke «Skisse».
- **En kurve mellom to endepunkter er en skisse.** Gir artikkelen bare start og slutt, merk
  grafen «Skisse: bare tallene som er skrevet, er ekte», og sett hvert tall der artikkelen
  plasserer det i tid. Tall som er målt ulikt, legges ikke på samme akse uten å si det.
- **Stolper før og etter** har det forholdet artikkelen gir, også når effekten «sprenger
  skalaen». «Over 2500 prosent» er 26 ganger, ikke en stolpe som skyter ut av bildet (40 ganger),
  og «sju år kortere» av 66 er ca. 11 prosent kortere, ikke 15.
- **Et mål er ikke et forløp.** Myntstabler som krymper under «statens utgifter: ned, ned, ned»
  viser at det skjedde, mens artikkelen bare sier at Ueland ville det. Når en animasjon viser et
  mål eller ønske, sier merkelappen det («Uelands mål: ...»).
- **Ting som hører til en hendelse, dukker opp på beaten der hendelsen skjer**, også når settingen
  er den samme. Lavvoen på Eidsvolls plass (12. november 2024) som sto der fra beat 0 («over ett år
  med rapporten»), ble lest som en anakronisme. Det samme med parter: to grupper ved et bord leses
  som partene i den avtalen stemmen nevner. Har scenen to avtaler med ulike parter (kriseforliket og
  hovedavtalen), kommer hver part først på beaten der deres avtale nevnes. Går et 3D-sted over flere
  perioder i samme scene (Jorvik 867 og så høymiddelalderen), tar beatene for den senere tiden bort
  det som hører til den første (vikingskipene).
- **Et element som ikke endrer seg, skifter ikke farge** for å bli pekt ut. Ringen utenpå brødet
  som ble gul for å vise «det samme som før», ble lest som at den endret seg. Pek ut med merkelapp
  eller kontur.
- **Personer som skal skilles, får farger fra hver sin ende av hjulet** (blå «du» og mørkeblå nabo
  ble lest som samme person), og én person har samme farge gjennom hele filmen.
- **En vekt tipper mot den tunge siden.** Regn ut fortegnet på bomvinkelen ut fra hvilken side
  som skal synke. En vekt som tippet feil vei sa det motsatte av stemmen, og ingen port så det.
- **A mot B side om side:** bytter du etiketten på den ene siden på siste beat («Land med olje»
  -> «Bananrepublikk»), leser eleven de to som samme ting. Et nytt motbilde trenger et nytt
  grunnlag i bildet (plantasjer i stedet for olje i bakken), ikke bare en ny overskrift.
- **Områder uten skarpe grenser** (dialekter, påvirkning) tegnes som uskarpe skyer
  (`feGaussianBlur` klippet med en `clipPath` av landet), ikke som streker artikkelen ikke gir.
  En grunnfarge for «resten av landet» må spare ut området som kommer i neste beat.
- **En by eller bystat** (Genève 1712) markeres med punktet alene. Fargelegger du dagens land rundt
  den (Sveits), leses det som at bystaten var hele landet, også når merkelappen sier «Genève».
- **Kart med dagens grenser om eldre riker** merkes «omtrentlig», og et land som var delt
  (Polen 1914), vises delt.
- **Et kart med samme «medlem»-farge i flere tidsperioder** (NATO 1949 og 2022) tegner
  medlemmene for året beaten handler om. Hele dagens NATO under «1949: Norge og Danmark velger
  NATO» fanger ingen port. Det samme gjelder Norge: polygonet i `useFilmVerden` tar med Svalbard,
  så et kart fra før 1925 klipper det bort (`clipPath` sør for ca. 72,2° N, se `EgedeKart.tsx`).
- **En teller i bildet** (årstall 1938 → 1961) stopper før verdien til neste beat. Ellers står
  «1961» der mens stemmen ennå sier at ingen kvinne er ordinert. Sett sluttverdien når det skjer.
- **En kalender eller oversikt over «slik ble det innført»** (år 46 fvt.) viser navnene slik de
  var da. «Juli» og «august» i beat 0 ble lest som en påstand, for de ble oppkalt senere.

---

## 3. Visualene

**Utseende.** Filmen skal være vakker og rolig, som en god dokumentar. Bruk himmelen, vannet,
bakteppet og overskriften i `src/features/film/stil/`, og la artikkelbildet være bakteppe der det
passer. Bevegelse skal vise det stemmen sier akkurat nå, én ting om gangen, og stoppe når poenget
er vist. Resten ligger nesten stille. En film-PR endrer ingenting i `stil/`.

### 3a. Generelle (gjenbruk dem)

Alle tar `fraBeat`: elementet vises fra den replikken (0-basert) og ut scenen.

| Visual | Bruk når | Props |
|---|---|---|
| `Tittelkort` | Tittel over hero-bildet, tall som teller opp, et spørsmål | `tittel`, `undertittel?`, `bilde?`, `tall?: [{verdi, etikett, fraBeat, tone?: 'rod'\|'gronn', omtrent?: false, prefiks?}]`, `sporsmal?: {tekst, fraBeat}`. Tallene får «ca.» foran; `omtrent: false` for eksakte tall (52 gisler, 72 år), `prefiks: "minst"` / `"over"` når artikkelen sier det (skriv da ikke «minst» i etiketten). Sier replikken «minst 70» og tallet mangler `prefiks`, stopper `validate-film` det. Undertittelen har en mørk plate og tåler lyse foto. Årstall hører hjemme i tittel eller undertittel, ikke i `tall` («1 644»). Skriften krymper selv for lange ord, og bindestrek inni et ord («6-er») brytes ikke. Hold `tittel` kort og legg resten i `undertittel`. Heltebildet står i flere beats: viser det en person, sjekk at det er den stemmen navngir på de beatene, ellers dropp `bilde`. |
| `Prikkfelt` | «Hvor mange av hvor mange»: ett merke per menneske | `figur: 'prikk'\|'person'`, `steg: [{fraBeat, total, farget, farge?, restFarge?, tittel, fargeEtikett?, restEtikett?, visTall?: false}]`. Siste steg med `fraBeat <= beat` vises. Hold `total` under ca. 3000. Forklaringen viser `farget` og `total - farget` foran etikettene; er prikkene en skala (100 like store grupper, «tusenvis») eller en rate (344 av 1000 døde, da blir resten «656 levde», en ny påstand), sett `visTall: false` og la stemmen si skalaen. Med tall må `restEtikett` gi mening sammen med `total - farget` («99 friske», ikke «99 folket i området»). En andel av noe annet enn figurene (hvem som sto bak, ikke hvem som ble rammet) trenger et eget bilde. Har alle stegene samme `total` og `farget` (bare fargen skifter), står bildet stille; `validate-film` stopper det, og også to steg på rad der bare tittelen skifter (et fargebytte på rad gir en advarsel: sjekk arket). Vis da hendelsen med en egen visual. Er alle prikkene farget i hvert steg (3000 av 3000), er det ingen andel å se, og `validate-film` stopper det: vis tallet i Tittelkort eller på en tidslinje. Figurene skaleres etter største `total`, så bland ikke totaler som spriker mer enn 10 ganger (9 og 400); `validate-film` stopper det. Skal siste beat tolke forrige steg, endre totalen til undergruppen replikken handler om (26 dommere -> de 17 politikerne, 15 av 17), ikke bare fargen. `fyllFra: 'slutt' \| 'spredt'` på et steg farger de siste eller spredte figurer i stedet for de første: bruk det når stegene er ulike spørsmål, ikke delmengder. |
| `Livbater` | Kapasitet mot bruk (seter, plasser, senger) | `bater: [{navn, plasser, brukt, fraBeat}]` |
| `Andeler` | Andel per gruppe som stolper, til slutt to grupper som ringer | `tittel`, `kilde?`, `rader: [{etikett, reddet, totalt, fraBeat, farge}]`, `sammenlign?: {fraBeat, venstre, hoyre, tittel, etter}`. `reddet` er bare telleren («hvor mange av `totalt`»). Med `sammenlign` MÅ du sette `tittel` (overskriften over ringene) og `etter` (ordet etter «X av Y», f.eks. «stemte ja»), ellers står Titanics «Kvinner og barn først» og «overlevde» i bildet. `validate-film` stopper det. «X av Y» får tusenskille («197 av 23 000»), en andel under 1 % står som «under 1 %» (over 99 % som «over 99 %»), og en stolpe over null er aldri smalere enn 1,5 %. |
| `Punktkort` | 2-4 følger, regler eller grunner (`validate-film` stopper flere enn 4). Hører punktene til ulike grupper, står gruppen i kortets `tekst` og i replikken. Tiltak og løsninger på slutten av en film vises heller med filmens egne visualer i en ny modus | `tittel`, `punkter: [{ikon, tittel, tekst?, fraBeat}]`. Hold punkttitlen kort (under ca. 28 tegn) og legg resten i `tekst`; lengre titler gjør alle kortene en størrelse mindre. Ikon: `livbat`, `radio`, `is`, `avtale`, `skip`, `penger`, `hest`, `haer`, `stjerne`, `hus`, `snakk` (vanlig snakkeboble), `bombe`, `fabrikk`, `hval`, `lampe`, `vann`, `vind`, `skjold`, `tog`, `kirke`, `kvinne`, `las` |
| `Dypet` | Dybde eller høyde i riktig målestokk | `dybde`, `fjell?: {navn, hoyde, fraBeat}`, `vrakFraBeat?` |
| `Sluttkort` | Store setninger til slutt | `setninger: [{tekst, fraBeat, uthevet?}]`. Hver beat viser bare sine egne setninger. Ingen beat uten setning. |

Mangler du et ikon i `Punktkort`, kan du legge til et lucide-ikon i `IKONER` i `Punktkort.tsx` og i
`IKONER` i `scripts/validate-film.mjs`. Det er den eneste delte endringen en film-PR får gjøre.
Første punkt i `Punktkort` har `fraBeat: 0`; ellers viser beat 0 et tomt kort med bare tittelen,
og `validate-film` stopper en ny film (eldre filmer får en advarsel). Er beat 0 bare en innledning
(«Mer endret seg også»), står første punkt i bildet før stemmen sier det, og vurdereren trekker for
det. Slå innledningen sammen med første punkt i samme replikk.
En generell visual som ikke passer, bygger du heller som filmens egen.

### 3b. Filmens egne visualer (signaturen)

**Hver film har minst én egen visual, og den bærende scenen bør være 3D.** Titanic har fire:
`TitanicHavet` (3D: kollisjon, størrelse, forlis), `TitanicSkott` (snitt: rommene som fylles),
`TitanicKlasser` (snitt: hvor klassene bodde) og `TitanicKart` (kart: Carpathia). Det er de som
gjør filmen til en film. Eieren vil ha unike signaturer, aldri gjenbruk av en annen films.

Velg det artikkelen handler om **og som kan vises**:

- **En ting i 3D:** skip, fly, bygning, maskin, våpen, mur, verktøy. Bygg den av primitiver
  (bokser, sylindere, `ExtrudeGeometry`), toon/flat-shaded, ikke fotorealistisk.
- **Et forløp i 3D:** kollisjon, utbrudd, slag, bygging, forfall. Kamera og objekter endrer seg
  per beat.
- **Et kart (d3-geo):** hvor ting skjedde, ruter, fronter, grenser som flytter seg. Hent
  verdenskartet med `useFilmVerden()` fra `src/features/film/kart/` (lokalt, aldri CDN):
  - Uten argument gir det det grove kartet (1:110 mill.). Det holder for verden og store regioner,
    men ikke når et lite land skal fargelegges: Danmark ble en tynn flik øst for Jylland. Gi da
    utsnittet, også på et regionkart.
  - Zoomer kartet inn på et lite område (en landsdel, en fjord, en by), gi utsnittet:
    `useFilmVerden([[vest, sør], [øst, nord]])`. Da får du det fine kartet (1:50 mill., med
    fjorder og øyer), men bare landene i utsnittet. Har kartet flere moduser, gi utsnittet for
    modusen, eller `undefined` for de vide. Aldri hele verden i fint kart: det ga over ett
    sekund per bilde på Chromebook-nivå.
  - Zoomer kartet inn på Ukraina med det fine kartet, bruk `KRIM_FIN` fra `kart/grenser.ts`
    (samme kyst som det fine kartet). `KRIM` har åtte punkter og blir en kantete femkant der;
    den passer bare på det grove kartet.
  - Et kart over Europa fra 1949 til 1990 tegner Øst-Tyskland i østblokkens farge. Bruk
    `OST_TYSKLAND` og `VEST_BERLIN` fra `kart/grenser.ts`, klippet etter Tyskland (se kommentaren
    der). Sjøruter følger havet med mellompunkter (Bab el-Mandeb, Gibraltar), aldri én bue
    mellom to havner, og et skip som seiler ruta bruker de samme punktene.
  - Noe som beveger seg over det fine kartet (en buss langs en rute) legges i en egen `<svg>`
    over grunnkartet, og grunnkartet får `will-change: transform`. I samme `<svg>` tegnes hele
    kartet på nytt hvert bilde: avspillingen falt til 0 bilder i sekundet, og `shots-film` fikk
    timeout på `avspilling.png`.
  - Et merke som flyttes «ut i havet» for å gi plass, kan lande på et annet land (PKI-sirkelen
    fra Indonesia havnet på Australia). Legg merket på hav som grenser til landet det navngir, og se
    på arket etter hver flytting. `shots-film` ser ikke tekst over feil land.
  - Fyllfarger på land skal skille seg fra havet. Lyseblått (`#bfdbfe`) mot lyseblått hav
    (`#cfe3f1`) gjorde medlemslandene usynlige. Bruk varme eller mørke nok farger.
  - En pil fra et opphavsland (Iran → Roma) leses som en spredningsrute. Beskriver ikke artikkelen
    hvordan noe flyttet seg, marker de to stedene uten pil.
  - Zoomer kartet så langt inn at landegrensene ikke lenger forteller hvor vi er, legg på
    `<Oversiktskart utsnitt={...} omrade={...} etikett="Norge" />` fra samme mappe: et lite
    kart i hjørnet med en rød ramme rundt utsnittet. Se `RorosKart.tsx`. Gi `omrade` når utsnittet
    er bredere enn ca. 15 lengdegrader, og se på hjørnekartet i arket. Uten `omrade` velges et
    område rundt utsnittet (høyst 60 lengdegrader bredere). Standardstørrelsen (200x140, etikett
    13 px) er bare en støtte. Skal oversikten bære beaten alene (over en 3D-scene), gi `stor`
    (320x224, etikett 20 px): begge vurderingene av Benin-filmen leste den lille som uleselig.
- **Et snitt eller en mekanisme i SVG:** hvordan noe virker (skottene, en dampmaskin, en
  demning, et parlament).

**Mal for en 3D-visual** (se `visuals/slaveriets-avskaffelse/AvskaffelseHavna.tsx`):

```tsx
export function DdagenStranda({ beat, playing }: VisualProps<{ modus: string }>) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            {/* Merkelapper og tall som DOM over lerretet, ikke som 3D-tekst */}
        </div>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor); // stil/kamera.ts
    return (
        <>
            <Himmel /> {/* himmel, tåke og lys. stil/Natur.tsx, også Hav og Kontaktskygge */}
            <Hav playing={playing} />
        </>
    );
}
```

Ting med mange faste deler (skip, hus, fort) slås sammen til én geometri med `useSamlet` i
`stil/former.ts`, ellers går det tregt på Chromebook. `stil/Liv.tsx` har gynging, flagg, skum,
røyk og måker.

- **`resize={{ offsetSize: true }}` er påbudt.** Filmen tegnes alltid minst 1000 px bred og
  skaleres ned som et bilde på mobil (`Lerret` i `FilmPage.tsx`). Uten flagget måler lerretet
  den nedskalerte størrelsen og blir bittelite. Tegn derfor for 1000x562 og bruk vanlige
  px/rem-størrelser; ikke `vw`/`vh` (bruk `cqw`/`cqh` om noe skal følge bildets størrelse).
- **Beat-klokke:** i `useFrame`: `const dt = playing ? Math.min(delta, 0.05) : 0`; nullstill
  `beatTid` når `beat` skifter. Alt animeres ut fra `(beat, beatTid)`. På pause fryser bildet.
- **Kameraet filmer som i en dokumentar.** `useBeatKamera` glir til målet
  `kameraFor(beat, t) -> { pos, se }`. Hver bevegelse skal ha en hensikt: vise noe nytt, gå rolig
  nærmere det stemmen snakker om, eller følge noe som flytter seg. Skjer det noe dramatisk, kan
  det flytte seg raskt. Ellers står det stille, og flere replikker kan dele samme utsnitt. Aldri
  svai fram og tilbake, og aldri drift eller kretsing som ikke stopper: skriv `rolig(t) * 0.3`, ikke
  `t * 0.3`. Unntaket er når kameraet følger noe som flytter seg; bruk da samme klokke som det.
  Ta `useBeatKamera` og `rolig` fra `stil/kamera.ts`, ikke skriv en egen.
- **Overganger skal tåle hopp.** Eleven kan hoppe rett til beat 3 uten å ha sett beat 0-2. Bruk
  dempet glidning mot et mål for hver beat, ikke hendelser som må ha skjedd før.
- **Bakgrunn og lys** kommer fra `<Himmel />`. Endre aldri `scene` fra `useThree()` direkte.
- Chromebook: ingen ekte skygger, ingen postprosessering, under ca. 80 mesher (slå sammen med
  `useSamlet`, eller bruk instanser).

**DOM-visualer med faste mål** (kort, sjekklister) legges i `<Flate>` fra `visuals/shared.tsx`:
en flate på 1000x562 som skaleres til hele bildet. Uten den havner visualen i hjørnet når
lerretet er bredere.

**2D-visualer:** SVG med `viewBox="0 0 1600 900"` og `preserveAspectRatio="xMidYMid meet"`,
framer-motion for overganger. Animerte SVG-attributter (`y`, `height`, `pathLength`, `d`) går
fint med `motion.rect` osv. **Ikke** send en `MotionValue` til `transform` på en `<g>`, for det
blir `[object Object]`. Les verdien inn i state med `useMotionValueEvent` og skriv en vanlig
streng.

### 3c. Lærdommer fra Titanic (feil som ble rettet - ikke gjør dem igjen)

1. **Svart hav.** Mørk havfarge under nattlys blir helt svart. Gi havet `emissive` og lys tåke.
2. **Kameraet inni modellen.** Sjekk at kameraposisjonen for hver beat ligger utenfor alle
   objekter (skorsteiner, master).
3. **Røyk eller partikler foran kameraet** dekker alt. Hold kameraet unna utslippet.
4. **Grå «rullebane».** En flat, gjennomsiktig plate (kjølvann) ser ut som en vei. Dropp den.
5. **Tom beat.** Prikkfelt med `total: 0` og Sluttkort uten setning på beat 0 ga blankt bilde.
   Hver beat skal ha noe å se på.
6. **Kartet zoomet inn på tomt hav.** Zoom til et utsnitt der det er land eller noe å se.
7. **Oppdiktede klokkeslett.** 00.45 og 01.30 sto ikke i artikkelen. Bruk `null`.
8. **Telleanimasjoner som ikke teller.** En overgang på en verdi som allerede er der ved
   montering, animerer ikke. Start fra 0 og sett målet etter montering.
9. **Merkelapp under overskriften.** Bykart og 3D-merker havner lett oppå filmens egen
   overskrift øverst i midten, eller i bildekanten når kameraet flytter seg. `shots-film`
   finner det nå (se §5). Skjul merket i beatene der kameraet står for nær.
10. **`motion.text` med `y`** blir en transform i tillegg til attributtet, så etiketten flyttes
    dobbelt. Animer bare `opacity` på SVG-tekst.
11. **`vectorEffect="non-scaling-stroke"` + animert `pathLength`** i et kart som skaleres med
    `transform` gir en brutt linje. Bruk `strokeWidth={n / skala}` på linjer som tegnes opp.
12. **`geoNaturalEarth1().fitExtent` med en Polygon-ramme** gir hele verden (feil vinding).
    Bruk `MultiPoint` med hjørnene. Skal kartet vise hele verden, tilpass med `{ type: 'Sphere' }`:
    `MultiPoint` på hjørnene gir ikke kantene til kloden, og New Zealand havnet utenfor bildet.
13. **Komponentnavn med Æ/Ø/Å først** (`Åker`) regnes ikke som komponent av hooks-linten.
    Bruk ASCII-forbokstav.
14. **Heltebilde med slagord** på politisk følsomme tema, eller med en annen person enn den
    stemmen navngir: Tittelkort viser bildet i flere beats. Sjekk bildet, eller dropp `bilde`. Sett aldri sitattegn eller utropstegn på
    parafraser i merkelapper.
15. **Krim tegnes som russisk** i verdenskartet. Handler filmen om tiden før 2014, tegn `KRIM`
    fra `src/features/film/kart/grenser.ts` over Russland i Ukrainas farge.
16. **Kjegleprojeksjon tilpasset to hjørner** (`geoConicConformal`) kutter sørkanten, fordi
    breddegradene bøyer seg. Tilpass med `rammePunkter(sørvest, nordøst)` fra samme fil (et
    rutenett som `MultiPoint`). Det løser også punkt 12.
17. **`rotate` med `transformOrigin` på en SVG-`<g>`** (framer-motion) roterte en målernål rundt
    feil punkt. Regn ut endepunktet og animer `x2`/`y2` direkte.
18. **Vilkårlige Tailwind-klasser** (`h-[15rem]`) i en ny visual-fil ble ikke laget i en
    dev-server som allerede kjørte, og boksen fikk null høyde. Bruk inline `style` for faste mål.
    Det gjelder også vanlige farger med opasitet som ingen annen fil bruker (`bg-blue-800/90`):
    merkelappene ble hvit tekst på hvit bakgrunn. Bruk inline `style` for bakgrunnsfarger.
19. **Merkelapper i et stolpediagram** legges utenfor stolpeområdet, ikke oppå stolpene.
20. **For mange ord etter faktasjekken.** Rettelser gjør replikkene lengre, og en film nær 1100
    ord går over taket. Kort ned fyllord og gjentakelser, aldri presiseringene faktasjekken ba om.
21. **drei-`<Html>` i en skjult `<group>`.** `visible = false` i `useFrame` skjuler ikke
    `<Html>`. Rendre merkelappen betinget: `{beat <= 1 && <Html ... />}`.
22. **`strokeDasharray` + animert `pathLength`** blir en hel strek, for framer-motion bruker
    dasharray til å tegne opp linja. En stiplet linje som skal tegnes opp, trenger en maske,
    eller en vanlig `path` med `opacity`-overgang.
23. **Samme `ref` på flere materialer i en `.map()`** peker bare på det siste. Bruk en
    array-ref: `ref={(m) => { refs.current[i] = m; }}`. Et `useMemo`-materiale som endres i
    `useFrame` stoppes av lint (react-hooks/immutability); bruk ref.
24. **`instancedMesh` med matriser satt i `useEffect`** får grensekula fra identitetsmatrisene
    og forsvinner når kameraet ser bort fra origo. Sett `frustumCulled={false}`.
25. **Flate former som ligger ned** (`circleGeometry` med `rotation={[-Math.PI / 2, 0, 0]}`)
    skaleres `[x, z, 1]`, ikke `[x, 1, z]`. Skaleringen skjer før rotasjonen. Det samme gjelder
    `torusGeometry`, som ligger i XY-planet: en kant rundt et skinn eller lokk som ligger ned,
    trenger `rotation={[Math.PI / 2, 0, 0]}`, ellers står den loddrett som en hank.
26. **HTML i `foreignObject`** tegnes på en flate på 1000x562, ikke 1600x900. På 1600-flaten
    blir `text-3xl` ulesbart lite.
27. **`setState` i en `requestAnimationFrame`-løkke** (en viser som går) holdt
    `document.fonts` i «loading», og `shots-film` fikk timeout. Skriv attributtene direkte
    via ref.
28. **Kameraet under vannflaten i et 3D-snitt** ser toppen gjennom den gjennomsiktige blokken,
    og alt blekner. Hold kameraet over vannet. DOM-merkelapper plasseres med
    `vektor.project(kamera)`, ikke regnet for hånd.
29. **Tekst i et SVG-kort (`rect`)** flyter ut av kortet når teksten er lengre enn du trodde.
    Mål kortbredden ut fra tekstlengden (ca. 0,55 x skriftstørrelse per tegn, 0,62 for fet
    skrift med `fontWeight` 700-800), eller bryt
    teksten. `shots-film` melder det når kortet er en `rect`, `circle` eller `ellipse` før teksten
    i samme `<g>` (i en sirkel mot bredden i tekstens høyde).
    Står kortet et annet sted i treet, ser sjekken det ikke.
30. **framer-motion skriver over `transform` i `style`.** En `motion.div` som animerer `x`/`y`
    (eller `scale`) mister `translate(-50%, -50%)` og `translateX(-50%)`, og merket havner
    skjevt eller kuttes i kanten. Sentrer med en ytre boks (`absolute inset-x-0 flex
    justify-center`, eller en vanlig div med forskyvningen) og legg `motion.div` inni. Det samme
    gjelder drei-`<Html>`.
31. **Keyframes på `cx`/`cy`** (`animate={{ cx: [a, b] }}` på `motion.circle`) gir konsollfeilen
    «attribute cx: Expected length, "undefined"», og `shots-film` stopper. Animer `x`/`y`. Og
    `motion.rect` med både `x`-prop og `animate={{ x }}` flytter klossen dobbelt (som punkt 10).
    `animate={{ r }}` på `motion.circle` animerer ikke i det hele tatt: ringene ble usynlige uten
    feilmelding. Bruk SMIL (`<animate attributeName="r" ... />`) eller `scale`.
32. **Merkelapper over 3D** (drei-`<Html>` eller DOM) med `text-lg` blir ca. 10 px på
    Chromebook. Bruk minst `text-2xl` på landnavn og merker.
33. **Merkelapper på en rekke 3D-objekter sett på skrå** kolliderer i perspektivet uten at
    `shots-film` alltid ser det. Projiser et punkt i fast høyde over foten (ikke toppen av noe
    som velter), legg merkene i vekslende rader, og dropp merket som havner under
    scenetittelen. Det samme gjelder et merke på en brikke bak en annen, og et kort oppå en
    brikke: porten ser ikke dybden, bare vurdereren gjør det. Se på arkene. Et merke over taket
    på et bygg havner foran bygget nærmere kameraet og leses som dets; fest det på siden av bygget
    det navngir. Brikker som velter mot naboen: fest merket foran foten i bordplanet (`y = 0`,
    `z = foran + 0,25`) og la det henge nedover i vekslende rader, for foten flytter seg aldri. En
    sittende figur i nærbilde (kameraet i øyehøyde) mister merket over hodet ut av bildet: fest det
    på brystet, ca. 0,3 under haka, og ha merket over hodet bare i totalbilder.
34. **Partikler fra forrige modus** (snø, gnister) blir liggende og ser ut som stjerner på
    skjermbildet. Skru av partikler som ikke hører til beaten.
35. **Strek over tekst** for å vise «ikke lov» går gjennom små bokstaver og kan ikke leses på
    projektor. Sett et rødt kryss ved siden av, og la teksten stå urørt.
36. **Noe som flytter seg hele tiden** (en kolonne på marsj) er borte fra et fast kamerapunkt
    når bildet tas. La kameraet følge objektet med samme tidsfunksjon som flytter det.
37. **`whitespace-nowrap` i en DOM-boks** kuttes i bildekanten når faktasjekken gjør
    merkelappen lengre. Ta alle scener med endret tekst i bildet på nytt etter rettelsene,
    ikke bare de med endrede replikker.
38. **`motion.div` som fylles fra et `left`-punkt** (en del i høyre ende av en søyle) trenger
    `width` i `style`. Uten den blir feltet usynlig, og ingen port melder det.
39. **Halvtak og hvelv av `cylinderGeometry`** med `thetaLength: Math.PI` trenger
    `rotation={[-Math.PI / 2, 0, 0]}` og `thetaStart: -Math.PI / 2`. Med `[PI/2, 0, PI/2]`
    (Euler XYZ roterer Z først) ligger aksen på tvers, og hvelvet skjærer gjennom rommet.
40. **`fitExtent` med et utsnitt som er høyere enn 16:9**, sammen med
    `preserveAspectRatio="xMidYMid slice"`, kutter nord og sør uten varsel (Nord-Afrika
    forsvant). Velg et utsnitt litt bredere enn 16:9 i projeksjonens mål, eller bruk `meet`.
41. **`planeGeometry` vises bare fra forsiden.** En dreid flate (en foss) var usynlig fordi
    kameraet så på baksiden. Snu dreiningen mot kameraet, eller bruk `side={THREE.DoubleSide}`.
42. **Kort i hjørnene av en SVG med `meet`** på 1600x900 ligger helt i bildekanten, for flaten
    har ingen marg i 16:9. Plasser kort ut fra tegningen (ved plattformen, skipet), og sjekk at
    kortet ikke dekker det det forklarer.
43. **Figurer som glir mot målet med `damp`** står på forrige plass når eleven hopper til en
    beat. En handling som må synes på en bestemt beat, settes rett på plass når beaten starter.
    `shots-film` venter nå til kameraet har glidd fram, men et vidt oversiktsbilde trenger
    likevel god margin i kameramålet.
44. **drei-`<Html>` over visualens egen DOM-overskrift** ble ikke alltid fanget av `shots-film`
    når overlappet var lite. Skjul merket i beatene der det kan nå overskriften (som punkt 9).
45. **Et åpent 3D-skrog med bunnen under vannflaten** (et lasterom sett ovenfra) viser havet
    gjennom gulvet. Løft skipet over bølgehøyden i den modusen, eller skjul havet.
46. **`position`-prop på en `<group>` som glir med `damp`.** R3F setter posisjonen på nytt ved
    hver render, så figuren hopper i stedet for å gå. Sett startplassen én gang
    (`const [start] = useState(mal)`) og la `useFrame` ta resten.
47. **En rad som skal forsvinne fra et kort** med bare `opacity`/`y` etterlater et tomt felt
    som vurdereren leser som en feil. Animer `height: 0` med `overflow: hidden`.
48. **Et merke på elva med bakken i samme farge** (blå kant ved blå elv) ser ut til å stå på
    feil side. Gi bakken en farge som skiller seg tydelig fra vannet.
49. **En animasjon som går i syklus** (en tunge som slår, en pendel, en sol som går) tas av
    `shots-film` ved en tilfeldig t, så samme beat ser ulik ut fra kjøring til kjøring.
    `shots-film` tar bildene i låst modus (`?scene=&beat=`) med `playing = true`, så det holder
    ikke å stoppe på pause. La animasjonen ende i nøkkelstillingen og bli stående der (ikke gå i
    loop), eller la syklusen gå bare ett slag per beat. Er bevegelsen selve poenget (en fugl som
    flyr ut og kommer tilbake), skal nøkkelstillingen være midt i bevegelsen (langt ute, på vei
    tilbake) med en stiplet bane (drei `Line`) og et merke. Ender den i hvilestilling, ser alle
    beatene like ut.
50. **Tekst i en `display: flex`-rad mister mellomrommet** rundt et inline `<span>` («brus<span>,
    </span> og» ble «brus,og»). Legg blandet tekst i én `<span>` inni flex-raden, eller bruk
    `&nbsp;`. I språkfilmer er mellomrommet selve poenget.
51. **Detaljer på forsiden av en `extrudeGeometry` med `bevelEnabled`** ligger på
    `depth + bevelThickness` i z, ikke `depth`. Runene lå inni bevelen og var usynlige.
52. **En DOM-brikke øverst i bildet** (top 6 %) dekker SVG-kort som starter rundt y 120 på
    1600x900-flaten, og `shots-film` ser det ikke (tekst over en `rect`, ikke tekst over tekst).
    Hold SVG-kort under y ≈ 160 i beats med en brikke. Skisse- og kildemerker legges nederst,
    ikke øverst ved overskriften: overskriften blir lengre etter faktasjekken.
53. **En `Vis`-hjelper i en 2D-visual** bør returnere `null` når innholdet er skjult, ikke bare
    sette opacity 0. Skjult innhold ligger ellers i veien for musa og for skjermleseren.
    (`shots-film` hopper nå over figurer med opacity 0, så de gir ikke lenger falske funn.)
54. **Hjelpefunksjoner og konstanter som flere visualer deler** (`damp`, `useBeatTid`, en
    fargetabell) ligger i en egen `.ts`-fil i filmmappa (som `chile-1973/felles3d.ts`). En
    `.tsx`-fil som eksporterer både komponenter og funksjoner stoppes av lint
    (`react-refresh/only-export-components`).
55. **`useFrame` som bare animerer `position.y`** (en stråle, en partikkel) lar x og z stå på 0.
    Tre kranstråler havnet midt i bøtta. Sett hele startposisjonen i JSX
    (`position={[x, y, z]}`) når `useFrame` bare rører én akse.
56. **Lavpolyhoder** (`sphereGeometry` med få segmenter og `flatShading`) ser pikselerte og
    «sladdet» ut i nærbilde. Hoder og runde former som kan komme nær kameraet, trenger 32x24
    segmenter og glatt skygge.
57. **Ting som faller ned på et hus i forgrunnen** ser i perspektiv ut til å lande på byggene bak.
    Hold fallet kort (noen få enheter over målet) og demp byggene bak i de beatene.
58. **En flat SVG-tidslinje over mange hundreår** (100 fvt til 1445) presser de tidlige
    hendelsene sammen i venstre kant. Bruk en brutt akse (sikksakk) etter siste tidlige hendelse,
    og hold merkene minst ca. 290 px fra hverandre på 1600-flaten med 38 px tekst.
59. **Et DOM-kort i hjørnet over en 3D-scene** (søyler, bygg) dekker toppen av det som står der,
    og `shots-film` ser ikke WebGL bak DOM. Flytt kameraet så det viktige står unna kortsiden, og
    se på arkene. Det samme med kart: et kort nede til venstre på et verdenskart sentrert på Asia
    ligger over Latin-Amerika. Legg kortet over havet.
60. **DOM-merkelapper som flyttes hver frame i 3D** (projiserte merker): lint
    (react-hooks/immutability) stopper `el.style` skrevet i `useFrame` når `ref`-objektet sendes
    som prop. Lag en `useCallback` i forelderen, `plasser(id, x, y)`, som skriver stilen, og gi
    `Scene` bare funksjonen. En `let`-teller i `useMemo` (frøet tilfeldighet) legges på modulnivå.
61. **Etiketter på én kolonne i en matrise** (rader x kolonner med like merker) kolliderer med
    merkene i neste kolonne. Demp de andre kolonnene nesten bort (opacity ca. 0,1) på beaten der
    én kolonne får etiketter. Det er tekst over en sirkel, og `shots-film` ser det ikke.
62. **Flate detaljer på en vegg** (fliser, skriftbånd) ligger foran veggboksens innerflate
    (senter ± halv tykkelse), ikke foran senteret. Fliser på x = ±11,92 i en vegg på ±12 med
    tykkelse 0,2 lå inni veggen og var usynlige.
63. **En `status(modus, beat, id)`-funksjon med tidlige `return`** lar en «skjul alt annet»-regel
    for en senere beat tape for de tidligere grenene. Sett skjul-regelen først. Bare arket viste
    at rettene ble stående.
64. **Et ikon under en etikett på kartet** (en krone under «København») dekker ordet. `shots-film`
    melder nå en figur som dekker teksten på flere punkter, men ikke tekst tegnet oppå et ikon.
    Sett ikonet ved siden av etiketten.
65. **En 3D-jordklode sett fra siden** legger alt over ca. 70° N bak overskriften øverst. Sett
    kameramålet over polen (f.eks. `se = (0, 3.4, 0)` med radius 5) eller se fra høy breddegrad,
    og skjul DOM-merker på kloden i øverste ca. 30 % av bildet.
66. **Et fremhevet merke på ett kort i en haug av SVG-kort** (en flekk på ett røntgenbilde) dekkes
    av kortene som tegnes etter det. Legg det fremhevede kortet sist i lista, eller tegn merket i
    en egen gruppe etter haugen. Ingen port ser det.
67. **Mørke innendørsrom i 3D** (bakgrunn rundt `#4a4038`, mørkt gulv) blir for svak kontrast på
    projektor, og figurene forsvinner. Bruk lys bakgrunn og lyst gulv (rundt `#d2c2a6`) og
    `hemisphereLight` på ca. 1,5.
68. **Tekst på en `CanvasTexture`** blir klemt når lerretet og flaten (`planeGeometry`) har ulikt
    sideforhold. Regn lerretets høyde fra flaten: `h = b × flatens høyde / flatens bredde`. Fet
    skrift i store bokstaver trenger ca. 0,76 x skriftstørrelse per tegn, ikke 0,62 («EKSAMEN» ble
    «KSAME»). To skilt som overlapper på samme 3D-vegg ser ikke `shots-film` (WebGL-tekst): se på arket.
69. **Fjell i 3D:** halvkuler med høyde 6 mot radius 24 ble lest som «flate pannekaker». Et fjell
    som bærer poenget trenger høyde minst en tredjedel av radien, eller en kjegle eller rygg. Men
    lavpolygonale kjegler (6 sider) leses som pyramider og flytter scenen til Egypt: i Midtøsten
    ellers, bruk avrundede åser (skalerte kuler).
70. **Skrifter som mangler i sky-miljøet** (devanagari) blir firkanter i skjermbildene. Tegnet om
    vises trygt som emojien U+1F549, både i SVG-tekst og i `CanvasTexture`. Se på arket når filmen
    har tegn utenfor latin, gresk og kyrillisk.
71. **Grå undertekst på hvite kort** (`#64748b`, slate-500) er for svak på projektor. Bruk minst
    `#475569` (slate-600).
72. **Navn bakt inn i en figur eller hjelpekomponent** (laurbærkransen med «Keiseren», en vekt med
    figurene `karl`/`karl2`) følger med når den brukes om en annen person: Cæsar ble «Keiseren»,
    Karl ble 1688-kongen. Send teksten inn som prop, gi figuren en navnløs variant fra start, og
    sjekk merkelappen mot årstallet i beaten.
73. **En figur som holder noe rett opp over hodet** (armene ca. 165°) får tingen bak hodet sett
    forfra, og en hvit skive bak hodet leses som en glorie. Hold armene skrått fram (ca. 130°).
74. **Et mørkt overlegg** (`absolute inset-0` med bakgrunn) som står etter overskriftsbrikken i
    JSX, legger seg over brikken. Sett overlegget før brikken.
75. **Et 3D-rom bak en mur** (figurer som går inn en dør) synes ikke fra et kamera i øyehøyde. Legg
    kameraet så høyt at sikten over murkanten treffer gulvet der figurene står.
76. **En 3D-ting som glir inn i en annen modell** (hvalen opp slippen og «inn på dekk») ender lett
    skjult inni den. `shots-film` tar bildet når bevegelsen er ferdig, så beaten ser tom ut. Sjekk
    sluttposisjonen mot boksene i modellen, og stopp tingen der den synes.
77. **Lys `emissive` på fargede 3D-objekter** (gul glød, 0,5) bleker fargen til pastell, og lyste
    stoler ble lest som «spøkelser». Marker fokus med plassering eller en lysflekk på gulvet.
78. **Kort og etiketter i et zoomet SVG-kart med `slice`** (utsnitt på 5-14 lengdegrader) med
    skrift 30 ble ca. 11 px på Chromebook. Bruk minst 38 fra start, og plasser kortene ut fra den
    endelige størrelsen, så de ikke dekker stedsnavn.
79. **En `instancedMesh` som gjenbrukes til en kortere liste** (ringer rundt galeier i stedet for
    lasteskip) lar instansene du ikke setter stå med identitetsmatrise: de tegnes i full størrelse
    ved origo, som en løs bue midt i scenen. La løkka gå over hele `count` og krymp de ubrukte
    (`scale` 0).
80. **Et oversiktsbilde av en lang, smal 3D-gang** (30 x 4) fra høyt og skrått gjør personen til
    en prikk og en `EdgesGeometry`-ramme til løse streker. Vis et begrep («filmens verden») med
    kameraet i gangen og et DOM-kort, ikke ved å zoome ut.
81. **En sone som bare gjelder over havet** (radar som «så ut over havet») tegnes FØR landene i
    SVG-en, så landfyllet skjuler den over land. Tegnet oppå ble 320 km-sirklene en sky over hele
    England. Landnavn med hvit fyll og hvit kontur blir usynlige der teksten går ut over det mørke
    landet: gi konturen en mørk farge.
82. **Et 3D-rom med søyler eller stolper tettere enn ca. 2 m** gir bare brune flater med kameraet i
    øyehøyde mellom dem. Lag rommet større enn modellen og se ned fra under taket, så alle søylene
    kan telles.
83. **Et SVG-ikon ved siden av et kort som er sentrert på x** (et `Kort` i filmens `felles.tsx`)
    havner delvis under kortet. Kortets venstre kant er `x - bredde / 2`. `shots-film` melder ikke en
    figur under et kort, bare tekst: se på arket.

---

## 4. Tone

- **Tragedier, krig og terror:** filmen viser **aldri animert vold mot mennesker**. Ingen fly
  inn i tårn, ingen skudd, ingen døende. Vis det gjennom kart (hvor), tid (klokke), tall
  (prikkfelt), følger (punktkort), og ting (en tom stol, et vrak på havbunnen). Titanic viser
  skipet som synker, men aldri menneskene i vannet - bare tomt hav og livbåter.
- **Ingen humor** på alvorlige tema.
- Folkemord og terror mot sivile: bare kart, tall, følger og minne. Er du i tvil, velg en annen
  artikkel og nevn det i rapporten.

---

## 5. Portene (alt må være grønt før PR)

```bash
node scripts/validate-film.mjs <fag>/<emne>/<leksjon>      # skjema, props, beats, tall, variasjon, språk
npx tsc -b && npx eslint src/features/film                   # kompilerer og lint
node scripts/shots-film.mjs <fag>/<emne>/<leksjon> --port 5173   # bilder + overlapp + avspilling, krever Vite
node scripts/film-grunnlag.mjs <fag>/<emne>/<leksjon> > /tmp/grunnlag.md   # artikkel + replikker til vurderingen
```

`shots-film` lager ett kontaktark per scene i `.screenshots/film/<leksjon>/ark-sNN.png` (seks
ruter; en scene med flere beats får også `ark-sNN-2.png`). **Se på hvert ark** og sjekk mot
rubrikken. Les arkene, ikke enkeltbildene. En boks som står før teksten i DOM-en (bakgrunnen til
`<Flate bakgrunn>`) regnes ikke som at teksten ligger under den.

`shots-film` måler også all tekst i bildet (også merkelapper over 3D) og stopper når tekst
overlapper annen tekst (også to merkelapper på samme linje som så vidt går inn i hverandre),
når to SVG-merkelapper på samme linje står kloss inntil hverandre, når SVG-tekst stikker ut av kortet sitt (en `rect`, `circle` eller `ellipse` før teksten), når en fylt SVG-figur er
tegnet oppå SVG-tekst, når SVG-tekst ligger under
en HTML-boks med bakgrunn, eller når tekst er kuttet i bildekanten. Funnene står i `overlapp.txt` i samme
mappe. Rett dem og ta de scenene på nytt med `--scener 3,7`: de andre scenenes bilder og ark
blir liggende, så settet er alltid helt. Tekst tegnet inne i WebGL ser sjekken ikke. Er sjekken
ren, står «Ingen feil.» i fila. Står samme tekst oppå seg selv, melder den en duplisert node
(et strengbytte i koden som traff to steder): sjekk at et bytte treffer nøyaktig én gang før du
gjør det. Figurer i en gruppe med opacity 0 regnes som usynlige. Den melder også en pil
(`marker-end`) som går gjennom SVG-tekst, to SVG-kort (en `rect` med teksten sin) som ligger
oppå hverandre, to HTML-bokser med bakgrunn som overlapper (et merke i hjørnet over
overskriften), et SVG-kort som stikker ut over bildekanten, og et kort som dekker bare enden av
en etikett. Rette SVG-kort meldes når de går mer enn 1 % inn i hverandre (roterte lapper i en
bunke får 10 %), og når de står kant i kant med under 4 px luft (like store ruter i en tabell
meldes ikke). En vanlig strek uten pil (en grenselinje, en forsyningsstrek, en kurve) som går
gjennom en SVG-merkelapp meldes også: stopp streken før merkelappen, eller gi teksten hvit kontur
(`stroke="#fff" strokeWidth={6} paintOrder="stroke"`). Lange rette akser og tynne gradnett meldes ikke.
Konsollfeilen «Permissions policy violation: unload» kommer fra nettleseren og stopper ikke porten. Et kort som ligger helt inni et annet (en ramme rundt kortene, et panel bak
merkene sine) meldes ikke. HTML-tekst uten egen bakgrunn som dekkes av et HTML-kort, meldes, og
loddrette aksetitler (rotate(-90)) måles langs sin egen linje. Rediger ikke filmens filer mens `shots-film` går: Vite laster om midt i
kjøringen, og bildene blir en blanding av gammel og ny kode.

### Rubrikken (5 akser, 1-5, terskel 19/25 og ingen akse under 3)

| Akse | 5 betyr |
|---|---|
| **Viser** | Bildet viser det stemmen sier på hver beat. Ingen bilde-beat er bare pynt. |
| **Lesbart** | Ingenting kuttes, overlapper eller er for lite for en Chromebook på 1366×768. Kontrast holder på projektor. |
| **Variasjon** | Minst én overbevisende 3D-scene, minst ett kart eller snitt, minst én dataviz. Bildet skifter ofte. |
| **Forståelig** | En 14-åring henger med uten artikkelen. Fagord forklart. Kort tale. |
| **Tro mot artikkelen** | Ingen nye fakta. Tall stemmer med bildene. Tonen passer emnet. |

Vurderingen gjøres av **to ferske underagenter** som ikke har skrevet filmen og ikke ser koden:

`film-grunnlag` tar med artikkelens nøkkelpunkter (`details`) og alle blokkene (også sitater,
faktabokser, `expandable` og interaktive komponenter, også tekst som bare står i komponentens
kode, som valgene i RubiconChoice), teksten i hver scenes visual-props («Tekst i bildet») og
teksten i koden til filmens egne visualer (også `data.ts`, og også når mappa ikke heter som
filmens id: den finnes ut fra visualene manuset bruker). Et kort med flere linjer
(`linjer={[...]}`, `tekst: [...]`) står som én tekst med « / » mellom linjene, så faktasjekkeren
ikke melder at et vilkår mangler når det står på linja under. Tittelkort-tall står slik eleven
ser dem («ca. 30 000», «minst 70»), og korte merkelapper («Ord», «Nei») og tekst med små
bokstaver («greit lol») er med. Tallene i komponent-props
(punktene i en PlotGraph) og tallkonstanter i komponentkoden (`{ navn: 'Husleie', belop: 5000 }`)
er med. Tekst i en komponent som er delt i faser eller grupper, får nøkkelen foran seg
(`kaos: Mørke over dypet`), og kildene i artikkelens `Kildeliste` står til slutt. Styreverdier (`tone`, `farge`, hex-farger) er tatt bort. Tekst som bygges av variabler (`${tall} år`), ser den ikke.

Bildene tas i låst modus (`?scene=&beat=`), så kontrollinja under bildet viser alltid første
kapittel og 0:00. Si det til vurdereren, så den ikke melder det som en feil. Visualen får likevel
`playing = true` (se §3c punkt 49).

1. **Faktasjekkeren** får `grunnlag.md` (artikkelen + replikkene + tekst i bildet). Merkelapper
   er påstander på lik linje med replikkene. Den går gjennom hver
   replikk og lister alt som ikke står i artikkelen, er skjerpet, har mistet en presisering
   («Afghanistan-krigen *alene*»), eller kan misforstås når to tall står etter hverandre.
   Svar per replikk: `scene.beat: problem -> forslag`. Ingen funn er et gyldig svar.
2. **Vurdereren** får `grunnlag.md`, kontaktarkene og `overlapp.txt`. Den scorer rubrikken og
   lister konkrete rettelser («scene 4 beat 2: kameraet er inni skorsteinen - flytt til ...»).
   Står det noe i `overlapp.txt`, kan Lesbart ikke få mer enn 3. Den skal bruke hele skalaen:
   4 betyr «ingen merkbare feil», 5 betyr «på høyde med Titanic».

Rett alt fra faktasjekkeren, så vurdererens punkter, og vurder på nytt. Maks tre runder.

---

## 6. Sjekkliste før PR

- [ ] `validate-film`, `tsc -b`, `eslint src/features/film` og `shots-film` (også overlapp) er grønne.
- [ ] Faktasjekken har gått gjennom alle replikker mot artikkelen, og funnene er rettet.
- [ ] `vurdering` er skrevet inn i manuset.
- [ ] Hvert kontaktark sett. Ingen tom beat, ikke noe inni modellen, ingenting kuttet.
- [ ] Uavhengig vurdering >= 19/25 (eller PR merket «(under terskel)», se rutinen).
- [ ] PR-en inneholder BARE manus-fila og `src/features/film/visuals/<film-id>/`.
- [ ] Ingen skjermbilder committet (`.screenshots/` er ignorert).
