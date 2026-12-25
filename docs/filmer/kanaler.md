# Kanalene

På `/oving/filmer` har hver film en kanal. To er Eiriksboks egne: **Eiriksbok Film** (de nye videoene) og
**Eiriksbok Arkiv** (de eldre). Resten er youtubere: figurer med egen personlighet, stil, stemme og tone.
Kanalene står i `src/features/film/kanaler.ts`. En youtuber vises i menyen når den første videoen er publisert.

## Regler for alle youtuberne

- **Faget først.** Figuren kan være morsom, men alle påstander om faget skal stå i artikkelen videoen bygger på. Det som er dikt (tidsmaskinen, samtaler), skal være tydelig dikt.
- **Én idé per video**, med en tittel eleven vil trykke på. Tittelen lover aldri mer enn videoen holder.
- **Figuren vil noe.** Den er sulten, nysgjerrig, irritert eller redd. Faget er det som skjer på veien.
- **Et fast grep** eleven kjenner igjen, og en fast slutt.
- **Hver kanal ser ut som sin egen verden.** Ulik teknikk, ikke bare andre farger: egen måte å bygge figurer og ansikter på, egen skrift, eget kamera og egen musikk. `ansikt()` og `kropp()` i vloggstilen er bare Tuvas. Prøven: legg bildene ved siden av hverandre. Kan to av dem være fra samme kanal, må den ene endres.
- **Alvor får ro.** Når noen dør eller lider, slutter spøkene. Holocaust, folkemord og overgrep er aldri tema i en youtuber-kanal.
- Ingen tigging om likes eller abonnement, og ingen merkevarer. Figuren ligner aldri en ekte youtuber.
- Ellers gjelder `storfilm/FILMRUTINE.md`: 350-550 ord, 3-5 minutter, rolig kamera, lite tekst i bildet og grønne porter. I vloggstilen er det høyst ett klistremerke om gangen.

## Tuva i feil tid (valgt som den første)

- **Hvem:** Tuva er i slutten av tenårene. Nysgjerrig, modig, sulten og litt for rask. Hun innrømmer når hun tar feil.
- **Mikke** er mikrobølgeovnen hennes, og en tidsmaskin. 79 sekunder på klokka gir år 79. Han sier bare «pling».
- **Grep:** kjøkkenet, tallet, pling, og så rett ut i en vanlig dag i fortida. Hverdagen først, den store hendelsen etterpå.
- **Fast del:** «Hvordan vi vet det», der hun viser sporene forskerne har.
- **Slutt:** en stille tanke, og «Mikke? Vi drar hjem.»
- **Stil:** `stiler/vlogg.js` og `stiler/tuva.js`. Tykk blekkstrek, varme farger, uskarp bakgrunn, tusj og klistremerker. Hun holder kameraet selv.
- **Stemme:** `"stemme": "Leda"` med egen `"regi"` i `manus.json`. Ikke prøvd ennå.
- **Første video:** `storfilm/filmer/tuva-pompeii/manus.json`, «Jeg spiste lunsj i Pompeii».
- **Neste:** «24 timer som munk» (klostrene), «Jeg prøvde å finne veien uten kart» (Stillehavets sjøfarere).

## Forslag, ikke bestemt

Bildene ligger i `storfilm/filmer/kanalforslag/` (`node motor/render.mjs kanalforslag bilder 4,5,6,7`). `gym.js`, `kraaka.js`, `speedrun.js` og `ulost.js` har hver sin teknikk, som blir en egen stil når kanalen velges.

| Kanal | Vert | Fag | Grep | Stil |
|---|---|---|---|---|
| Grammatikk-gymmen | Kåre, treneren med barten | norsk | Setninger er vekter. Han løfter dem, mister dem og retter på teknikken | silketrykt idrettsplakat: fire trykkfarger, korn, ingen strek, enorm kropp og lite hode |
| Kråka spør | Kråka, som aldri er fornøyd med svaret | KRLE | Ett vanskelig spørsmål, to svar, og hun krangler med begge. Seeren velger selv | klipt papir i lag med skygger |
| Samfunn speedrun | Zara, som spiller samfunnet som et spill | samfunnskunnskap | Hun prøver å runde Stortinget på tid, og reglene stopper henne | byggeklosser i skrå fugleperspektiv. Zara er bygd av klosser, som alt annet |
| Uløst | Vera Natt, detektiv i fortida | historiens store gåter | Hun henger opp spor, veier dem, og sier høyt hva vi ikke vet | gammel kriminalfilm i svart og hvitt: silhuetter, lys og skygge, bare rødt som farge |

## Lage en video til en youtuber

1. Skriv `storfilm/filmer/<film>/manus.json` som vanlig, og legg til `"kanal": "tuva"`, `"beskrivelse"`, `"stemme"` og `"regi"`. `"kilde"` er artikkelen videoen bygger på. Ikke lag `kilde.txt`.
2. Følg `FILMRUTINE.md` fra stemmen og utover.
3. `node storfilm/motor/publiser.mjs <film>` legger videoen på `/film/kanal/<kanal>/<film>`. Artikkelen kan fortsatt få sin egen film, og køen (`ko.mjs`) hopper over kanalvideoene.
