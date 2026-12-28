# Rapport: Datamaskinen og internettet, fra sal til lomme

Film til `/historie/teknologi-og-hverdagsliv/datamaskinen-og-internettet`. 30 replikker, 571 ord, 241 sekunder (4:01).

## Stemmen bytter klang, og eieren har sagt ja til det

**Avgjort 27. desember 2026.** Eieren har sett filmen: «Super denne, ingen store nok avvik i stemmen til at det gjør noe.» Stemmen skal ikke byttes, og grensen er hevet til 1,2.

Opptaket får 1,11 i `stemmesjekk.py`, med skillet ved replikk 19 (2:33, «Hver pakke får med seg»). Grensen er 1,0. Dagens omtak var brukt, og filmen lå halvferdig til eieren skrev 27. desember 2026: «Bruk stemmen du har fått, kan evt bytte senere.»

**Vil du bytte stemmen senere:** øk `"opptak"` til 2 i `manus.json` og push til grenen `claude/storfilm-datamaskinen`. Bildet er knyttet til ordene, så kjør `tidslinje.py`, `ordtid.py` og `pust.py datamaskinen 3:2.4,10:2.3,17:2.6,23:2.8,26:1.2,29:1.2`, og rendre på nytt. Bare å bytte lyden går ikke, for tidene blir andre.

## Stil og idé

Pikselkunst, som er godkjent. Ingen av de siste filmene har brukt den. Den passer fordi filmen handler om at alt er brytere og punkter. Alt er tegnet nytt i 480 x 270. To ting går igjen: katten, som blir fotografert, delt i tolv og satt sammen igjen, og øynene på maskinene, fra kjempen i 1946 til mobilen.

| Tid | Bilde |
|---|---|
| 0:00 | Salen våkner, og to målere blir øyne. Mobilen, 167 m², 357 regnestykker, og setningen som ikke får plass på 75 ruter |
| 0:40 | Veggen av lamper, én bryter, åtte brytere, og 65 som blir A. Tall blir til katt og musikk |
| 1:29 | SKATT byttes med RAKETT. Maskinen krymper, og Apple II kommer hjem |
| 1:54 | Fire maskiner, ti minutter på ett bilde, og streken som lander på Kjeller |
| 2:26 | Bildet deles i tolv pakker på små bein. Sjefen forsvinner, kabelen ryker, og katten blir hel |
| 3:06 | CERN, veiene med nettsider som biler, og porten som åpnes i 1993 |
| 3:34 | 96 av 100. Filmen selv blir til brytere. Natt, og en tom sjefsstol |

## Fremmedtesten, bare med det stemmen sier

1. **Hva handler det om?** Hvordan datamaskinen gikk fra å fylle en sal til å ligge i lomma, og hvordan maskinene ble koblet sammen til internett.
2. **Hva gjorde de, og hvorfor?** Mennesker avtalte hva tallene i maskinen skal bety, så den kan vise tekst, bilder og lyd. Maskinene ble koblet sammen fordi en maskin alene ikke har noen å snakke med. Tim Berners-Lee laget World Wide Web så fysikere lett kunne dele dokumenter.
3. **Hvorfor endte det slik?** Maskinene krympet og flyttet hjem til folk. Pakkene kommer fram selv om en kabel ryker, fordi ingen sjef bestemmer ruta. I 1993 kunne alle bruke nettsidene fritt.
4. **Får spørsmålene svar?** Ja: hvordan maskinen kom i lomma, hvordan den kan vise film, hvordan bildet finner fram, og hvem som bestemmer veien (ingen).

## Valg eieren bør vite om

- Alle personene er tegnet fritt, også Tim Berners-Lee.
- ENIAC har fått øyne og en tavle av lamper. Slik så den ikke ut. Tavla på 75 ruter er et bilde på lagringsplassen, med én bokstav per byte.
- Maskinene i kontoret og verkstedet er oppdiktede typer. Bare HP-maskinen (1968) og Apple II (1977) er laget etter ekte forbilder, og forenklet.
- De fire stedene i USA, London, Paris og Kjeller er plassert riktig på kartet. Strekene viser forbindelsen, ikke ekte kabler.
- Klokka går til 9:31: fire megabyte er 32 millioner av/på-signaler, delt på 56 000 i sekundet.
- Vennen som blir gråhåret av å vente, er en spøk.

## Lyd

Nyskrevet musikk, 112 slag i minuttet. Den begynner med lave strykere og klikk, og får firkantbølger som i et dataspill når bryterne kommer. Musikken ligger 19,8 dB og effektene 27,3 dB under stemmen. `NIVÅ` er ikke endret. Talegjenkjenning på miksen fant nesten alle replikkene. Noen få falt ut i skjøtene mellom bitene den hørte på, men de ble hørt i opptaket alene.

## Porter og kontroll av den ferdige videoen

Alle portene er grønne: 571 ord, 241 sekunder, 85 % tale, 4 pauser på minst tre sekunder, bevegelse 7,0 mens stemmen snakker (minst 4), noe tydelig skjer i alle replikkene, 0 harde klipp, ingen svarte eller hvite bilder, og 2,1 sekunder som lengste stille bilde. `sammenlign.py` på 121 bilder ga største avvik 6,8 (grensen er 18). Kameraet verken nøler eller haster.

Jeg har sett hele den ferdige videoen med litt over ett bilde i sekundet. Første rendring hadde fire feil som portene ikke så: A-en falt før stemmen sa den, «HEI!» ble ikke ferdig, kortet «RAKETT» forsvant før det kunne leses, og telleren mot 256 sa ikke hva den telte. De er rettet, og de fire bitene er rendret på nytt og sett på.

## Tid

| | |
|---|---|
| Første økt, til stemmen stoppet den | fra 18.31 UTC |
| Første rendring ferdig | 19.43 UTC, 14 minutter hos GitHub |
| Ferdig film i R2 | 19.52 UTC |
| Et bilde i 1080p i skyøkta | 0,9 sekunder |
| Et bilde i 1080p hos GitHub | 0,9 til 1,6 sekunder (stikkprøve på 6 av 48 biter) |

## Fornøyd med

- Setningen som skrives inn mens den blir sagt, og faller ut av maskinen.
- Rutene med tall som blir til en katt.
- Pakkene på små bein, og filmen som til slutt blir til brytere selv.

## Ikke bra nok

- Stemmen bytter klang, se øverst.
- ENIAC-scenen står med samme utsnitt i rundt 30 sekunder.
- Regnestykkene som spretter ut, ligger litt oppå hverandre og øynene.
- Pakkene står tett ved mottakeren når mange kommer samtidig.
- Mange overganger er den samme: bildet vendes flis for flis.
- Andelen tale er 85 %, rett under grensen på 86.

## Ikke sjekket

- Ingen har hørt lyden. Den er bare målt og kjørt gjennom talegjenkjenning. Lytt gjerne til «Tim Berners-Lee» og «CERN».
- Filmen er sett som bilder, ikke i vanlig fart.

## Til de neste

- `O(replikk, 'ord')` tar det første ordet som *begynner* med bokstavene. `'a'` traff «at», og `'og'` traff «også». Bruk tallet bak for å velge riktig treff.
- `verktoy.js` har folk, katt, skrift og kamera i piksler. Kamera og overganger skjer på det store lerretet, så pikslene ikke flimrer.
