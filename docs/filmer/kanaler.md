# Kanalene

På `/oving/filmer` har hver film en kanal. To er Eiriksboks egne: **Eiriksbok Film** (de nye videoene) og
**Eiriksbok Arkiv** (de eldre). Resten er youtubere: figurer med egen personlighet, stil, stemme og tone.
Kanalene står i `src/features/film/kanaler.ts`. En youtuber vises i menyen når den første videoen er publisert.

To kanaler er serier og ikke youtubere: **Øya** (økonomi) og **Mattebyen** (matematikk). De bygger ikke på
artikler, men på planene i `docs/serier/`. Kanalsiden viser hele planen, med de ferdige filmene først. Reglene
under gjelder ikke dem. De har `storfilm/OYARUTINE.md` og `storfilm/MATTERUTINE.md`.

## Regler for alle youtuberne

- **Faget først.** Figuren kan være morsom, men alle påstander om faget skal stå i artikkelen videoen bygger på. Det som er dikt (tidsmaskinen, samtaler), skal være tydelig dikt.
- **Én idé per video**, med en tittel eleven vil trykke på. Tittelen lover aldri mer enn videoen holder.
- **Figuren vil noe.** Den er sulten, nysgjerrig, irritert eller redd. Faget er det som skjer på veien.
- **Et fast grep** eleven kjenner igjen, og en fast slutt.
- **Hver kanal ser ut som sin egen verden.** Ulik teknikk, ikke bare andre farger: egen måte å bygge figurer og ansikter på, egen skrift, eget kamera og egen musikk. `ansikt()` og `kropp()` i vloggstilen er bare Tuvas. Prøven: legg bildene ved siden av hverandre. Kan to av dem være fra samme kanal, må den ene endres.
- **Alvor får ro.** Når noen dør eller lider, slutter spøkene. Holocaust, folkemord og overgrep er aldri tema i en youtuber-kanal.
- Ingen tigging om likes eller abonnement, og ingen merkevarer. Figuren ligner aldri en ekte youtuber.
- Ellers gjelder `storfilm/FILMRUTINE.md`, med de samme kravene som alle andre filmer (`storfilm/KONTROLL.md`), rolig kamera og lite tekst i bildet. I vloggstilen er det høyst ett klistremerke om gangen.

## Tuva i feil tid

- **Hvem:** Tuva er i slutten av tenårene. Nysgjerrig, modig, sulten og litt for rask. Hun innrømmer når hun tar feil.
- **Mikke** er mikrobølgeovnen hennes, og en tidsmaskin. 79 sekunder på klokka gir år 79. Han sier bare «pling».
- **Grep:** kjøkkenet, tallet, pling, og så rett ut i en vanlig dag i fortida. Hverdagen først, den store hendelsen etterpå.
- **Fast del:** «Hvordan vi vet det», der hun viser sporene forskerne har.
- **Slutt:** en stille tanke, og «Mikke? Vi drar hjem.»
- **Stil:** `stiler/vlogg.js` og `stiler/tuva.js`. Tykk blekkstrek, varme farger, uskarp bakgrunn, tusj og klistremerker. Hun holder kameraet selv.
- **Stemme:** `"stemme": "Leda"` med egen `"regi"` i `manus.json`. Ikke prøvd ennå.
- **Første video:** `storfilm/filmer/tuva-pompeii/manus.json`, «Jeg spiste lunsj i Pompeii».

## De fire andre

Hver kanal har et stumt prøveklipp på 8 sekunder i `storfilm/filmer/`: `kanal-kaare`, `kanal-kraaka`, `kanal-zara` og `kanal-vera`. **Velg stil fra `storfilm/stiler/STILER.md` før du finner på en ny.** Eieren avviste svart-hvitt («lame») og grovt korn, og vil ikke ha ekte 3D.

| Kanal | Vert | Fag | Grep | Fast slutt | Stil |
|---|---|---|---|---|---|
| Grammatikk-gymmen (`kaare`) | Kåre, treneren med barten. Roper høyt, og gråter når noen får det til | norsk | Setninger er vekter. Han løfter dem, mister dem og retter på teknikken | «Og nå: hvile. Verbet også.» | lakkert trefigur. Delene er fotografert én gang og flyttes som flate bilder (`trelek.js` + `dybde.js`) |
| Kråka spør (`kraaka`) | Kråka, som aldri er fornøyd med svaret | KRLE | Ett vanskelig spørsmål, to svar, og hun krangler med begge | «Jeg vet ikke. Hva mener du?» | utbrettsbok av flate papirlag (`dybde.js`): alt spretter opp av sida |
| Samfunn speedrun (`zara`) | Zara, som spiller samfunnet som et spill | samfunnskunnskap | Hun prøver å runde noe på tid, og reglene stopper henne | «Ny rekord. Nesten.» | byggeklosser i skrå fugleperspektiv. Zara er bygd av klosser, som alt annet |
| Uløst (`vera`) | Vera Natt, detektiv i fortida | historiens store gåter | Hun følger den røde tråden mellom sporene, veier dem, og sier høyt hva vi ikke vet | «Saken er fortsatt åpen.» | broderi i sterke farger på nattblått lin (`broderi.js`) |

## Stemmer

Stemmene er valgt ut fra beskrivelsene til Gemini. Ingen er hørt av eieren ennå. Bruk dem ordrett i `manus.json`.

| Kanal | `stemme` | `regi` |
|---|---|---|
| `tuva` | `Leda` | cheerful young Norwegian video blogger talking to her viewers, natural and playful, clear pronunciation, slows down and becomes quiet and sincere when the story turns serious |
| `kaare` | `Algenib` | big warm-hearted Norwegian gym coach, gravelly voice, energetic and encouraging, clear pronunciation, never screaming, suddenly soft and moved when someone succeeds |
| `kraaka` | `Gacrux` | wise and grumpy old Norwegian crow, dry humour, unhurried, clear pronunciation, truly curious when she asks a question |
| `zara` | `Laomedeia` | fast and upbeat Norwegian teenage gamer commenting on her own game, playful, clear pronunciation, never so fast that words are lost |
| `vera` | `Achernar` | soft-spoken Norwegian detective telling a mystery late at night, calm, close to the microphone, clear pronunciation, small pauses before what matters |

## Tidsklipp

Kanalen `klipp` har ingen fast vert. Der ligger alt det andre YouTube er fullt av: talkshow, mobilfilm, matlaging og værmeldinger, fra alle tider. Rutinen finner på ideene selv og lager to klipp annethvert oppdrag. Reglene står under «Klipp» i `storfilm/KANALRUTINE.md`. Vil du bestille et klipp, skriv det på issue #12 med ordet «ønske».

## Idékø

Rutinen (`storfilm/KANALRUTINE.md`) går mandag, torsdag og søndag, annenhver gang med én kanalvideo og annenhver gang med to klipp, alle med stemme. De to klippene deler ett opptak. En kjøring bruker ett av de ti stemmeopptakene i døgnet, så artikkelfilmene har åtte. Kanalen som har ventet lengst, er neste, og den tar sin første ubrukte linje her. Vil du ha noe laget snart, legg det øverst.

- tuva: /historie/romerriket/pompeii Jeg spiste lunsj i Pompeii
- tuva: /historie/middelalderen/klostrene 24 timer som munk
- tuva: /historie/menneskets-tidlige-historie/stillehavets-sjofarere Jeg prøvde å finne veien uten kart
- tuva: /historie/antikkens-hellas/olympiske-leker Jeg meldte meg på de første olympiske leker
- tuva: /historie/middelalderen/hanseatene Jeg fikk sommerjobb på Bryggen
- tuva: /historie/vikingtiden/skipsteknologi Jeg ble med på et vikingskip, og angret
- kaare: /norsk/setningsoppbygging/niva-3-v2-regelen Verbet på plass to! Ti repetisjoner!
- kaare: /norsk/grammatikk/tegnsetting Kommaet som reddet bestemor
- kaare: /norsk/grammatikk/setningsanalyse Jeg tok en setning fra hverandre, bit for bit
- kaare: /norsk/setningsoppbygging/niva-4-leddsetninger Denne setningen veier 200 kilo
- kaare: /norsk/retorikk/argumentasjonsfeil Du taper krangelen fordi du jukser
- kaare: /norsk/ordklasser/adjektiv Adjektivet som ville bli størst
- zara: /samfunnskunnskap/styringsformer/stortinget Jeg prøvde å vedta en lov på to minutter
- zara: /samfunnskunnskap/okonomi/inflasjon-og-rente Kan jeg bare trykke mer penger?
- zara: /samfunnskunnskap/okonomi/monopol-og-konkurranse Jeg kjøpte alle butikkene i byen
- zara: /samfunnskunnskap/personlig-okonomi/kjop-na-betal-senere Gratis nå! Hva kan gå galt?
- zara: /samfunnskunnskap/rettsstaten/domstolene Jeg prøvde å vinne en rettssak uten bevis
- zara: /samfunnskunnskap/personlig-okonomi/svindel Jeg lot som jeg var svindleren
- kraaka: /krle/etikk/pliktetikk Er det alltid galt å lyve?
- kraaka: /krle/etikk/dyreetikk Er det greit å spise naboen min?
- kraaka: /krle/etikk/kunstig-intelligens-og-etikk Kan en robot gjøre noe galt?
- kraaka: /krle/etikk/utilitarisme Ville du ofret én for å redde fem?
- kraaka: /krle/filosofi/descartes Hvordan vet du at du ikke drømmer nå?
- kraaka: /krle/filosofi/sokrates Mannen som spurte til folk ble rasende
- vera: /historie/historiens-store-gater/roanoke 117 mennesker forsvant. Ett ord sto igjen
- vera: /historie/historiens-store-gater/anastasia Hvem var egentlig Anastasia?
- vera: /historie/historiens-store-gater/antikythera-mekanismen Maskinen som ikke skulle finnes
- vera: /historie/historiens-store-gater/kong-arthur Fantes kong Arthur?
- vera: /historie/historiens-store-gater/amelia-earhart Flyet som aldri landet
- vera: /historie/historiens-store-gater/atlantis Byen alle leter etter

## Lage en video til en youtuber

Følg `storfilm/KANALRUTINE.md`. `node storfilm/motor/kanalko.mjs --oversikt` viser hvem som står for tur.
