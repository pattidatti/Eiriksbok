# Rapport: År null, byen som ble tømt

Film til `/historie/den-kalde-krigen/rode-khmer-kambodsja`. 30 replikker, 457 ord, 287 sekunder (4:47). Ett sammenhengende bilde uten harde klipp.

## Stil

Skyggeteater, fordi temaet er folkemord og filmen skal være rolig og verdig. Kambodsja har sin egen tradisjon med skyggedukker skåret i skinn, så figurene har rader av små hull i klærne, og «år null» vises i en rund plate som ligner de store skyggeteaterplatene. Ingen drap vises. Verken `klostrene` (glass) eller `stillehavet` (perlemor) brukte denne stilen. `finnmark-skygge` er en eldre prøve i samme stil, men alt her er tegnet nytt.

En jente med jadegrønt skjerf er med gjennom hele filmen. Moren gir henne nøkkelen til huset når døra låses. Til slutt gir hun den videre til et barnebarn.

| Tid | Bilde |
|---|---|
| 0:00 | Byen vinker, soldatene kommer, døra låses, nøkkelen |
| 0:43 | Veien. En syk mann bæres i hengekøye |
| 0:55 | Tre prikker på himmelen blir til 1360, én for hver dag |
| 1:09 | Plata: soldatene, bombeflyene, byen, og alt som skrapes bort |
| 1:46 | Pengene faller, og skolen, markedet og tempelet slukner. Rismarkene, barna, Angkar |
| 2:31 | Tre ting i jorda, og faren som graver ned bok og briller |
| 2:41 | Skolen blir S-21. Sju lysende mennesker går ut. Arkivet |
| 3:20 | Januar 1979, én av fire, elva, rettssalen med den tomme stolen |
| 4:16 | Skolen i dag |

## Tid

| | |
|---|---|
| Fra start til ferdig film i R2 | 10.42 til 12.47 UTC, to timer og fem minutter |
| Et bilde i 1080p i skyøkta | 1,1 til 1,5 sekunder |
| Et bilde i 1080p hos GitHub | 1,5 til 4,8 sekunder, median rundt 2,7. Grensen er 6 |
| Kjøringen som ble levert | 39 minutter |

Det var tre kjøringer. Den første ble avbrutt etter et minutt på grunn av hakkete palmer. Den andre ble ferdig, men hadde feil i bildet (se under).

Stemmen brukte to opptak, der det andre var et omtak. I det første leste stemmen 1979 som 1999. Årstallene er derfor skrevet med bokstaver i `uttale`.

## Porter

Alle er grønne på den ferdige fila: 457 ord, 287 sekunder, 59 % tale, 20 pauser på minst tre sekunder, 0 harde klipp, ingen svarte eller hvite bilder, og 0,1 sekunder som lengste stille bilde. Kameraet nøler ingen steder. `kontroll.py` finner ett lite hopp, ved 157,5 sekunder, når faren tar av seg brillene.

Musikken ligger 19,3 dB og effektene 26,4 dB under stemmen mens den snakker. `NIVÅ` er ikke endret.

## Fornøyd med

- Nøkkelen, som binder sammen begynnelsen og slutten.
- De 1360 prikkene. Det er antallet dager fra 17. april 1975 til 6. januar 1979.
- «Én av fire»: nøyaktig hver fjerde figur blir til lys.
- Den tomme stolen i rettssalen.

## Ikke bra nok

- Alle figurene står i profil. Ansiktene er små og mørke, så følelsene ligger mest i holdningen.
- Folk går litt stivt, og på rismarkene bøyer alle seg på samme måte.
- Når soldatene marsjerer forbi (0:20 til 0:28), dekker de familien en stund.
- Plata på himmelen står i ro i 25 sekunder. Det skjer noe inni den hele tida, men det er den roligste delen.
- Tre ting i jorda skal bety lærere, leger og munker. Det er ikke sikkert at alle skjønner tiggerskålen.
- De sju som går ut av S-21, går ut sammen og er tegnet som menn, kvinner og en gutt. Det er et bilde på tallet, ikke på hvem de var eller hvordan det skjedde.

## Valg eieren bør vite om

- Familien, nøkkelen, hengekøya, faren som graver og barnebarnet er mine egne bilder. Artikkelen forteller ikke om dem.
- Angkar er en figur uten ansikt, og Pol Pot får bare et ett-tall på brystet. Ingen er tegnet etter en virkelig person. Portrettene i arkivet er også diktet, og ingen virkelige fanger er brukt.
- I manuset står det «nesten to millioner døde». Artikkelen sier mellom 1,7 og 2 millioner, og «nesten to millioner» et annet sted.
- Dommen mot de tre vises som én rettssal. I virkeligheten var det flere saker.

## Ikke sjekket

- Ingen har hørt lyden. Den er bare målt, og talegjenkjenning er kjørt på stemmen. Åpningsreplikken ble hørt feil av to modeller, mens «hovedstaden», «Kambodsja» og «1975» ble gjenkjent. Lytt gjerne til de første åtte sekundene og til hvordan Phnom Penh og Khmer uttales.
- Jeg har sett filmen som bilder tett etter hverandre, ikke avspilt i vanlig fart med lyd.
- Bygninger, klær, uniformer og båter er tegnet etter det jeg vet, ikke sammenlignet med fotografier.

## Til de neste

- **Se på den ferdige videoen fra GitHub, ikke bare på egne prøvebilder.** Chromium hos GitHub (Playwright 1.61) kan vise forrige innhold av et lerret når alt i et lag er utenfor bildet. Da gikk det folk gjennom rettssalen, og skyggene lå dobbelt. Portene så det ikke. `merk()` i `film.js` løser det ved å sette et usynlig punkt i hvert lag. Forslag: legg det samme i `leggLag` i `stiler/skygge.js`, og bruk samme versjon av Playwright begge steder.
- Sammenlign videoen med lokale bilder, ett i sekundet. Det tok under to minutter og fant nøyaktig hvor feilen var.
- Kontroller årstall i stemmen med talegjenkjenning før bildene bygges.
- Uskarphet og skygger regnet ut i kvart størrelse sparer tid uten skjermkort. Bruk det ikke på uskarphet under to piksler, for da blir kantene hakkete.

## Endret utenfor filmens mappe

Bare `src/features/film/video/historie/den-kalde-krigen/rode-khmer-kambodsja.json`, som gjør filmen synlig. `motor/` og `stiler/` er ikke rørt.
