# Rapport: Den fjerde statsmakt, teipbiten og presidenten

Film til `/samfunnskunnskap/styringsformer/den-fjerde-statsmakt`. 29 replikker, 520 ord, 227 sekunder (3:47). Ingen harde klipp.

## Stil og idé

Tegneserie i halvtone. Stilen er godkjent, passer til spioner og politikk på 1970-tallet, og ingen av de tre siste artikkelfilmene brukte den (`bill-of-rights` er Delfter fliser, `kommunen` plakat, `urfolk` akvarell). Alt er tegnet nytt.

Den gule teipen går igjen i hele filmen. Den fører fra døra til presidenten, dekker navnet på kilden, river bort scener og ligger til slutt foran eleven selv.

| Tid | Bilde |
|---|---|
| 0:00 | Teipen på døra fører til en president som går |
| 0:10 | Watergate om natta. Vekteren river av teipen, og så sitter det en ny der |
| 0:30 | Telefonen, letingen, og fem menn med hendene i været |
| 0:47 | Valgkampen, Nixon nekter og vinner. Skuffen som to hender stopper |
| 1:05 | Avisa, parkeringshuset, og journalistene som blir gråhåret før Mark Felt tar av seg hatten |
| 1:43 | Mange drar i statuen. Lydbåndene. Nixon flyr bort |
| 2:07 | De tre statsmaktene, den fjerde søyla og vaktbikkja |
| 2:47 | Bikkja bjeffer på feil person. Reglene, PFU og ryktet på mobilen |
| 3:25 | Journalisten i fengsel, og tilbake til vekteren og teipen |

## Tid

| | |
|---|---|
| Fra start til ferdig film i R2 | 09.31 til 10.32 UTC, rundt en time |
| Et bilde i 1080p i skyøkta | 0,3 til 0,7 sekunder |
| Et bilde i 1080p hos GitHub | 1,1 til 1,8 sekunder (stikkprøve på 8 av 48 biter) |
| Kjøringen hos GitHub | 30 minutter, én kjøring |

## Porter

Alle er grønne på den ferdige fila: 79 % tale, 4 pauser på minst tre sekunder, bevegelse 12,9 mens stemmen snakker, noe tydelig skjer i alle replikkene, 0 harde klipp, ingen svarte eller hvite bilder, og 0,9 sekunder som lengste stille bilde. Verken «Kamera nøler» eller «Kamera haster» ga varsel.

`sammenlign.py` ble rød: fire bilder i helikopterscenen fikk 18,8 til 18,9 (grensen er 18). Jeg så på dem side om side, og innholdet er likt. Skriptet tegner bildene små, og da blir rasterprikkene på gresset lysere enn når videoen forminskes. Tegnet i full størrelse og forminsket på samme måte er avviket på de fire 3,9. Resten av bildene var under grensen.

## Lyd

Nyskrevet spionjazz i d-moll, 104 slag i minuttet, med gående bass, vibrafon og sordinert trompet. Fire toner hører til teipen og får først en avslutning i dur når eleven tar over lykta. Mens stemmen snakker, ligger musikken 19,4 dB og effektene 25,6 dB under. `NIVÅ` er ikke endret. Ett opptak av stemmen, og jobben meldte ikke om bytte av klang. Talegjenkjenning på miksen fant årstallene. Tre replikker den hoppet over, ble hørt riktig da de ble sjekket alene.

## Kontrollert

- Manuset er sammenlignet med artikkelen replikk for replikk.
- Den ferdige videoen er sett som stillbilder hvert 1,6 sekund. Overgangene er sett tettere, i en prøveutgave før rendringen.

## Ikke bra nok

- Mye rører seg. Strålene i bakgrunnen går igjen i mange scener og kan bli ensformige.
- Alle ansikter er tegnet i samme vinkel, og mange ligner hverandre.
- I PFU-scenen krysser armene hverandre et øyeblikk når de sju rekker opp hånda.
- «MAKT»-hjulet står nesten stille i rundt fire sekunder.
- De to journalistene er tegnet fritt og ligner lite på de virkelige.
- Nixon er litt karikert.

## Valg eieren bør vite om

- Artikkelen nevner ikke helikopteret. At Nixon forlot Det hvite hus i helikopter i august 1974, er allment kjent, men jeg slo det ikke opp i en kilde.
- Overskriftene i avisene («Innbruddet», «Hvem sto bak?», «Nytt spor», «Hva visste Nixon?», «Hvem hjelper dem?») er diktet og ikke hentet fra The Washington Post.
- Statuen, søylene, vaktbikkja, tyven og kvinnen med kaka er bilder på en tanke. Kvinnen er ingen virkelig person.
- Opptakeren under skrivebordet er forenklet. Artikkelen sier bare at Nixon tok opp i hemmelighet.
- Telleren går fra 1972 til 2005. Den viser «over 30 år».
- Tolga-saken og tallene om unges nyhetsbruk er ikke med. De står i artikkelen.

## Ikke sjekket

- Ingen har hørt lyden. Lytt gjerne til «Woodward», «Bernstein» og «på seg jobben selv»: talegjenkjenningen hørte dem feil.
- Filmen er ikke sett i vanlig fart med lyd.
- Uniformer, bil, bygning og kontor er tegnet etter det jeg vet, ikke sammenlignet med fotografier.

## Til de neste

- `verktoy.js` har raster som følger figuren og går fort, teip, ruter og lyskjegler. `folk.js` har figurer med armer, bein og ansikter som viser følelser.
- `underarm()` tegner hender ved ansiktet. Sett da armen til `null` i `arm`, ellers får figuren en arm for mye.
