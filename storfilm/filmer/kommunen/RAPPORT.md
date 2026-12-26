# Rapport: Kommunen, da elleve kvinner styrte øya

Film til `/samfunnskunnskap/styringsformer/kommunen`. 30 replikker, 459 ord, 280 sekunder (4:40). Ingen harde klipp.

## Stil og idé

Plakat med sprayet trykk. Stilen passer til valg og politikk, og ingen av de siste artikkelfilmene brukte den (`urfolk` er akvarell, `norgesveldet` broderi, `ar-null` skyggeteater, `stillehavet` perlemor). Ordførerklubba går gjennom filmen, fra Sivert til Aasa og tilbake. Til slutt ligger den og venter. Hver scene ligger inne i den forrige: et vindu, et kart, en skjerm, en plakat eller et ark.

| Tid | Bilde |
|---|---|
| 0:00 | Utsira. Lista skrives, stemmene telles, og klubba går til Aasa |
| 1:02 | Slaget blir til kartet. Kongens hånd, loven fra 1837, 357 kommuner |
| 1:39 | Skoleveien og naboen, og så inn i kommunestyret |
| 2:18 | Gata: det loven krever, er boltet fast. Klubben står på mynter |
| 2:44 | Oslo om kvelden, folkemengden, klossene som stemples |
| 3:13 | Valglokalet, ungdomsrådet, 300 navn, og fem navn på Utsira |
| 3:55 | 1926 og 1928, og rekka som ender ved klubba |

## Tid

| | |
|---|---|
| Fra start til ferdig film i R2 | 02.31 til rundt 03.44 UTC |
| Et bilde i 1080p i skyøkta | 0,7 til 0,9 sekunder (målt tre steder) |
| Et bilde i 1080p hos GitHub | 1,1 til 1,9 sekunder (stikkprøve på 6 av 48 biter) |
| Kjøringen hos GitHub | rundt 45 minutter, én kjøring |

## Porter

Alle er grønne på den ferdige fila: 62 % tale, 17 pauser på minst tre sekunder, 0 harde klipp, ingen svarte eller hvite bilder, 1,3 sekunder som lengste stille bilde. Kameraet nøler ingen steder. `sammenlign.py` på 140 bilder ga største avvik 8,6 (grensen er 18).

Den lille prøverendringen av hele filmen var rød på ett punkt (for raske bevegelser ved 1:18, 3:38 og 3:41). Jeg rettet dem og kontrollerte de delene på nytt, men rendret ikke hele den lille utgaven igjen før GitHub-kjøringen.

## Lyd

Nyskrevet musikk: én liten vals som går igjen i fele, pizzicato og strykere. Mens stemmen snakker, ligger musikken 19,8 dB og effektene 23,6 dB under. `NIVÅ` er ikke endret. Ett opptak av stemmen.

## Fornøyd med

- At vi går inn i hver ny scene uten klipp.
- Gata, der det som står i loven er boltet fast, og klubben synker når myntene tar slutt.
- Klubba som binder sammen begynnelsen og slutten.

## Ikke bra nok

- Alle ansikter er tegnet i samme vinkel, og folk står ofte med hendene i siden.
- Armer som holder klubba, er stive og bøyer seg litt rart.
- Møterommet ved 0:39 til 0:58 og kommunestyret ved 1:53 til 2:14 står lenge med lite bevegelse.
- De lange skjørtene i rekka ser litt ut som ballonger.
- I gata er det mye tom jord nederst i bildet.
- Kongens hånd griper mer enn den peker.

## Valg eieren bør vite om

- Flatene på kartet er tilfeldige. Bare antallet, 357, er riktig. Kartet viser ikke Svalbard og Jan Mayen.
- Aasa og Sivert er tegnet fritt, ikke etter fotografier. Bare Aasa Helgesen har lesbart navn på lista. Resten er kruseduller.
- «Går ganske bra» på avisa er en forkortet gjengivelse, ikke den ekte overskriften.
- Klossene viser prinsippet. Antallet er ikke målt.
- Skiltene som slukner i Oslo, viser forslag om kutt, ikke hvor mange klubber som faktisk ble lagt ned.
- Hjertene på plakatene, kommunevåpenet og jenta i gul genser er diktet.
- Tallet på demonstranter kommer i artikkelen fra seks stortingspolitikere som ville ha en lov. Stemmen sier ikke det.

## Ikke sjekket

- Ingen har hørt lyden. Den er bare målt. Talegjenkjenning på miksen er ikke kjørt, så lytt gjerne til «Aasa» og årstallene.
- Jeg har sett filmen som bilder tett etter hverandre, ikke i vanlig fart med lyd.
- Klær, hus, fyr og møterom er tegnet etter det jeg vet, ikke sammenlignet med bilder fra Utsira.

## Til de neste

- `dykk()` i `film.js` går sømløst inn i en flate i bildet, eller ut av den. Den kan brukes i alle filmer som tegner med `Ark`.
- `figurer.js` er en kopi av den i `rock-plakat`, med skaut, lue, hijab, skjegg, sjal, strikket genser og lange skjørt i tillegg.
