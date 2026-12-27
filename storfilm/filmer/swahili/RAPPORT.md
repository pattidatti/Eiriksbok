# Rapport: Swahilikysten, byen som ble rik av vinden

Film til `/historie/afrikanske-riker/swahili-kysten`. 30 replikker, 518 ord, 239 sekunder (3:59). Ingen harde klipp.

## Andre utgave

Eieren likte filmen, men savnet å få vite hvilket land byen ligger i. Nå står «I dagens Tanzania» under navnet Kilwa. Kartet over byene viser grensene til Somalia, Kenya, Tanzania og Mosambik slik de er i dag, og det står «Tanzania i dag» over ruinene. Stemmen og musikken er de samme. **Lært:** en film om et sted skal vise hvilket land det er i dag.

Alle porter er grønne på den nye videoen også: bevegelse 5,6, 0 harde klipp, og største avvik i `sammenlign.py` er 6,7. Jeg så på tolv bilder rundt de nye skiltene.

## Stil og idé

Utklippet papir. Eieren har godkjent stilen («amazing») fra klippet `klipp-tvbytte`, og ingen artikkelfilm har brukt den før. De tre siste er tegneserie (`watergate`), Delfter fliser (`bill-of-rights`) og plakat (`kommunen`). `Papir` er hentet fra `klipp-tvbytte/figurer.js`. Alt annet er tegnet nytt.

Vinden er papirbånd. De farer over kartet, snur når monsunen snur, og visker bort scenene. En kjøpmann i rosa drakt følger oss fra skipet til familien på stranda, og kommer tilbake som skygge til slutt.

| Tid | Bilde |
|---|---|
| 0:00 | Ibn Battuta går i land. Byen reiser seg hus for hus. Én vakt, en liten åker og en tom kiste |
| 0:39 | Vinden over kartet, om bord i en dhow, og et år i kalenderen |
| 1:13 | Fast i havna: hus, bod, bryllup og barn. Språkene møtes. Kokosnøtta. Kyst-kysten |
| 2:01 | Over tretti byer, sultanene som krangler, og varene over kaia |
| 2:28 | Natt: menneskene som ble solgt |
| 2:37 | Mynter, palasset med over hundre rom, og fatet i veggen |
| 2:51 | Fatet blir til havet der portugiserne kommer. «Mitt hav!» Byen tømmes |
| 3:23 | Ruinene, porselensbitene, kartet, og stranda i kveld |

## Fremmedtesten, bare med det stemmen sier

1. **Hva handler det om?** Kilwa, en by på en øy i Øst-Afrika, og de over tretti handelsbyene på Swahilikysten.
2. **Hva gjorde de, og hvorfor?** De handlet over havet med vind som snur to ganger i året. Kjøpmenn måtte vente i månedsvis, stiftet familie, og swahili vokste fram.
3. **Hvorfor endte det slik?** Portugal ville bestemme over havet og hadde kanoner. Kilwa hadde nesten ingen hær og levde av skipene.
4. **Får spørsmålene svar?** Ja: hvordan byen ble rik (vinden, og at den lå midt imellom), hva du gjør når du sitter fast, og hva byen manglet (en hær).

## Kontrollert mot artikkelen

Alle tall, navn og årstall står i artikkelen. Artikkelen er ikke endret. «Kystkysten» er en spøk som bygger på at navnet kommer av det arabiske ordet for kyst.

- På kartet er bare Mogadishu, Kilwa og Sofala plassert riktig. De andre byene er jevnt fordelt langs kysten.
- Kjøpmannen, familien, vakten og sultanene er tegnet fritt. Det samme gjelder palasset.
- Snakkeboblene viser mønstre, ikke ord, så ingen språk er gjengitt feil.

## Lyd

Nyskrevet musikk med marimba, kalimba, fløyte og håndtrommer. Temaet går oppover, og baklengs når vinden snur. Trommene tier når menneskene blir solgt. Musikken ligger 19,5 dB og effektene 24,5 dB under stemmen. `NIVÅ` er ikke endret.

Ett opptak, uten bytte av klang (0,64, grensen er 1,0). Grensen mellom replikk 21 og 22 lå feil i opptaksfila og er rettet for hånd i `data/tidslinje.json` og `data/ord.json`. **Kjøres `tidslinje.py` eller `ordtid.py` på nytt, må det rettes igjen.** Talegjenkjenning på hele miksen fant alle replikkene.

## Porter og kontroll av den ferdige videoen

Alle er grønne: 518 ord, 239 sekunder, 81 % tale, 5 pauser på minst tre sekunder, bevegelse 5,6 mens stemmen snakker (minst 4), noe tydelig skjer i 97 % av replikkene, 0 harde klipp, ingen svarte eller hvite bilder, og 0,7 sekunder som lengste stille bilde. Kameraet verken nøler eller haster. `sammenlign.py` på 119 bilder ga største avvik 6,7 (grensen er 18).

Jeg har sett to bilder per replikk av den ferdige videoen, og ett bilde annethvert sekund av den lille utgaven før rendring.

## Tid

| | |
|---|---|
| Fra start til ferdig film i R2 | 12.31 til 13.11 UTC, 40 minutter |
| Et bilde i 1080p i skyøkta | 1,2 sekunder i den tyngste scenen, mens to andre jobber gikk |
| Et bilde i 1080p hos GitHub | 1,1 til 2,0 sekunder (stikkprøve på 8 av 48 biter). Grensen er 6 |
| Kjøringen hos GitHub | 16 minutter, én kjøring |

## Fornøyd med

- Vinden, som både er tema, overgang og melodi.
- Fatet i veggen som blir til havet der portugiserne kommer.
- Vakten, som er en spøk i starten og blir alvor senere.

## Ikke bra nok

- Scenen på stranda (1:13 til 2:01) står med samme utsnitt i 48 sekunder. Det skjer noe hele tida, men et nærbilde av familien hadde gjort godt.
- Folkene ser alltid rett mot oss. Figurene har ingen profil, så de som går, ser litt stive ut.
- Skiltet «HARD REGEL» dekker toppen av turbanen til kjøpmannen et øyeblikk.
- «Vasco da Gama» høres litt sammentrukket ut i opptaket.

## Ikke sjekket

Ingen har hørt på lyden. Den er bare målt og kjørt gjennom talegjenkjenning. Jeg har sett filmen som bilder, ikke i bevegelse.
