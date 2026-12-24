# Rapport: Roller i tre

78 sekunder, 1920 x 1080, replikk 0-7, 14-18 og 24 fra `samfunnskunnskap/samfunnet-og-deg/roller`. Replikkene er ordrette.
Ferdig i R2 under `video/roller-tre/`: `film-1080.mp4` (46 MB), `film-720.mp4` (19 MB), `film-720-med-tekst.mp4` (18 MB) og `tekst.vtt`.

## Ideen

Et leketeater på et bord. Seks rom står på en dreieskive med tannhjul, og hovedpersonen står på en liten sokkel foran.
Når skiva dreier, snurrer figuren rundt og får nye klær mens ryggen er til. Ansiktet, håret og fregnene er de samme hele veien.
Musikken gjør det samme: ett tema går gjennom filmen, og får nye instrumenter for hver rolle.

## Tall

| | |
|---|---|
| Tid i økta før rendring | rundt 35 minutter arbeid. I tillegg sto økta stille i drøyt to timer fordi den ble avbrutt og startet på nytt |
| Sekunder per bilde i økta, 1080p uten skjermkort | 5 til 6,5 (målt på fire bilder om gangen i tre klipp) |
| Sekunder per bilde på GitHub | 28,5, 47,1 og 46,5 i de tre loggene jeg leste. Bitene tok fra 32 minutter til nær to timer |
| Hele kjøringen på GitHub | 2 timer og 9 minutter, fra 14:25 til 16:34 (UTC), med litt kø |
| Musikk og effekter under stemmen | 19,7 dB og 29,1 dB. `NIVÅ` er ikke endret |

**Kravet om under 9 sekunder per bilde holder i økta, men ikke på GitHub.** Der var det fem til åtte ganger tregere.
Jeg vet ikke sikkert hvorfor. Økta har en egen mappe med en rask utgave av SwiftShader (`/opt/swiftshader-llvm-fast`), og det kan være forklaringen.
Den tregeste biten brukte 119 av de 150 minuttene den hadde lov til. En lengre film i denne stilen bør derfor deles i flere biter enn 16 per 78 sekunder.

## Det jeg er fornøyd med

- Figurene. Ansiktene er malt på nytt for hvert uttrykk, så de kan snakke, gjespe, lure på noe og rope.
- Kroppsspråket. Rett rygg i telefonen, slengt i sofaen med hetta på, og armene i været på banen. Forskjellen på rollene synes uten lyd.
- Slutten: hodet står stille mens kroppen snurrer gjennom klærne.
- Humoren i det små: gjøken, bestemor som ser for seg barnebarnet med solbriller og bart, og bokstaven som må dyttes på plass.

## Det som ikke er bra nok

- Når skiva dreier fort, ser en noen steder flere tynne kanter i stedet for jevn uskarphet. Hvert bilde er snittet av bare 8 delbilder.
- Disken i butikken forsvinner ned i gulvet på tre bilder (65,6 s). Det er med vilje, men litt brått.
- Lupa til sosiologen ligger litt lavere enn øyet den skal forstørre, og hånda holder ikke tydelig i skaftet.
- Hendene er kuler med tommel. De holder ikke ordentlig rundt telefon, kort og vaffel når en ser nøye etter.
- Utdraget slutter der manuset egentlig fortsetter. De siste tre sekundene uten tale er en avslutning jeg har laget.

## Det jeg har lagt til selv

- «hvordan gikk det??» i chatten står ikke i manuset. Det er der for at svaret skal gi mening.
- Bestefar, forelderen, læreren og vennene er vist som bestemte personer. Manuset sier ikke hvordan de ser ut.
- Hovedpersonen har ikke tydelig kjønn, og replikken «sønn eller datter» får stå åpen.

## Sjekket

- Kontaktark av hele filmen i liten størrelse to ganger, og utvalgte bilder i full størrelse. Jeg rettet blant annet hull i sjalet til bestemor, en figur som manglet i to klipp, og munnen.
- `kontroll.py` på den ferdige filmen: 21 klipp, og disken i butikken. Ingen andre hopp.
- Talegjenkjenning på den ferdige filmen: alle replikkene er med. Avvikene er stavefeil og likelydende ord, for eksempel «skylt» for «skyt».

## Ikke sjekket

- Jeg kan ikke høre. Om musikken er fin, og om effektene treffer og høres godt nok, må et menneske avgjøre. Effektene ligger lavere enn i Titanic (29,1 mot 22,2 dB under stemmen).
- Jeg har sett bilder, ikke filmen avspilt i vanlig fart.
- Ingen 14-åring har sett den.

## Til de neste filmene

`stiler/trelek.js` er byggesettet: lakkert tre, avrundede klosser, dukker med ledd og ansikt, myke skygger, lys og kamera.
Alt som gjelder denne filmen, ligger i `filmer/roller-tre/` (`folk.js`, `rom.js`, `film.js`, `lyd.py`). Ingenting i `motor/` er endret.
Det som hjalp mest på farten: tegn bare dybden først, så farges hver piksel bare én gang. Det halverte tida i det tyngste klippet.
