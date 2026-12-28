# Rapport: Fossekraften, da Norge fikk strøm og fabrikker

Film til `/historie/industriell-revolusjon/fossekraften`. 30 replikker, 548 ord, 241 sekunder (4:01).

## Stil og idé

Plakat, som er godkjent. De tre siste artikkelfilmene er Delfter fliser (`frihetstiden`), lakkskrin (`livegne`) og skyggeteater (`armenerne`). Trykte plakater hører til tida, og fjell, foss og fabrikk er typiske plakatmotiver. Folkene tegnes av figurmotoren til `kommunen`. Landskapet, bygningene og tingene er nye og ligger i `ting.js`.

**Gult er strøm og makt.** Ildskiva fra uhellet åpner to av scenene. Til slutt går det gule fra fossen inn til lampa hos en jente i dag.

| Tid | Bilde |
|---|---|
| 0:00 | Laboratoriet i Kristiania, smellet, ildskiva, og Norge med fabrikker inne i skiva |
| 0:23 | Kullet som driver Storbritannia, og kaia der først varene og så folkene drar |
| 0:42 | Elva kaster seg utfor, saga som må stå inntil fossen, kraftverket og ledningen |
| 1:09 | To fall med ulik høyde, fjellvannet som batteri, og fossene som får prislapp |
| 1:28 | Eyde møter Birkeland. Nitrogenet rives løs, og planten vokser |
| 2:01 | Notodden på kartet, verden rundt, og byen på Rjukan som lyser opp |
| 2:21 | Regningen, pengene fra tre land, 85 prosent, og fossene som blir solgt |
| 2:45 | Stortinget mellom to dører, panikkloven, avtalen, og 60 år på klokka |
| 3:21 | Jordet og låven |
| 3:29 | Hele dalen, fellesskapet som løfter fossen, oljen, og lampa |

## Fremmedtesten, bare med det stemmen sier

1. **Hva handler det om?** Hvordan fossene ga det fattige Norge strøm og store fabrikker, og hvem som skulle eie dem.
2. **Hva gjorde de, og hvorfor?** Birkeland fant ildskiva ved et uhell. Eyde hadde fosser og trengte noe å bruke strømmen til. Sammen laget de kunstgjødsel av luft. Pengene kom fra Sverige, Frankrike og Tyskland, fordi Norge ikke hadde råd.
3. **Hvorfor endte det slik?** Utlendinger styrte det meste av industrien som brukte mye strøm. Sa Stortinget nei, ble fossene ubrukt. Sa de ja, kunne utlendinger eie dem for alltid. Derfor fikk selskapene bygge, men staten overtok gratis etter 60 år.
4. **Får spørsmålene svar?** Hvordan uhellet kunne gi fabrikker: ja, gjennom gjødselen. Hva strømmen skulle brukes til: ja. Om landet ble kjøpt opp foss for foss: nei, på grunn av hjemfallet.
5. **Hvor og når?** Oslo i 1903, Norge, Notodden i Telemark i 1905, Rjukan, og Stortinget i 1906 og 1909. Skilt og kart viser det samme.

## Artikkelen er rettet

Kristiania er nå forklart som dagens Oslo.

## Dette bør eieren vite om

- Artikkelen kaller fabrikken på Notodden «verdens første fabrikk for kunstgjødsel». Det ser ikke riktig ut: annen kunstgjødsel, som superfosfat, ble laget i fabrikker på 1800-tallet. Den var først ute med å lage gjødsel av nitrogen fra lufta på denne måten. Filmen sier ikke «verdens første». Setningen, og oppgaven som spør om det, bør sjekkes.
- Artikkelen sier at 5 prosent levde av industri i 1870, og at rundt 250 000 jobbet i fabrikk, gruve eller på anlegg i 1875. Tallene passer dårlig sammen. Filmen bruker ingen av dem.
- Birkeland og Eyde er tegnet fritt, ikke etter fotografier.
- Mye er bilder på en tanke: batteriet, hattene på fabrikkene, dørene, nøkkelen, kista og folkene som løfter fossen.
- De 20 fabrikkene viser andelen: 17 av 20 er 85 prosent. Det fantes ikke akkurat 20.

## Porter og kontroll

Alle portene er grønne på den ferdige videoen: 241 sekunder, 83 % tale, 2 pauser på minst tre sekunder, bevegelse 6,3 mens stemmen snakker (minst 4), noe tydelig skjer i alle replikkene, og ingen svarte eller hvite bilder. Porten teller ett hardt klipp ved 3:00. Det er stempelet «PANIKKLOVEN» som smeller ned, ikke et klipp. Kameraet verken nøler eller haster. `sammenlign.py` på 120 bilder ga størst avvik 6,4 (grense 18).

Musikken ligger 20,2 dB og effektene 22,1 dB under stemmen. Talegjenkjenningen fant 520 av 548 ord i miksen. Ti av de manglende var halve replikken om fisk og tømmer. Den ble gjenkjent helt da den ble kjørt alene.

Videoen er sett i bilder med rundt 0,65 sekunders mellomrom. Etter første rendring ble to ting rettet: pannen til Birkeland var kuttet mens kameraet hvilte, og små folk gikk foran Ola og Kari på kaia. Bare fire biter ble rendret på nytt.

## Tidsbruk

Rundt 1,3 sekunder per bilde i skyøkta og 2,1 hos GitHub. Første rendring tok 37 minutter. Hele jobben tok rundt en time og tre kvarter.

## Svakheter fra de siste filmene som jeg prøvde å unngå

- **Mørk film** (`livegne`, `armenerne`): lyse flater nesten hele veien. Natt bare i Rjukan og på slutten.
- **Lang åpning uten at noe skjer** (`livegne`): åpningen glir fra vinduet til laboratoriet, og smellet kommer etter ni sekunder.
- **Mange kameraflyttinger** (`frihetstiden`): åtte kamerabevegelser i hele filmen. Ellers glir scenene over i hverandre.
- **Like navn på kurver** (`armenerne`): alt er rene funksjoner av tida.

## Ikke bra nok

- Mange scener skifter ved at bildet skyves til siden, opp eller ned. Det er rolig, men litt likt hver gang. Skyvingen er ikke med i tallet på kamerabevegelser.
- Folk står ofte med hendene i siden, og mennene fra andre land ligner hverandre.
- Fra 0:43 til 0:46 står fjellet nesten stille før fossen kommer.
- «Bestemme» vises bare med en knyttneve, og bildet er likt i rundt tre sekunder.
- Folkene som løfter fossen, har armene foran ansiktene et øyeblikk på vei opp, og hendene ligger foran planken.
- Flaggstanga på 2:38 står foran den midterste fossen.
- Ola og Kari er mye større enn folkene på kaia bak dem.

## Ikke sjekket

- Ingen har hørt lyden. Den er bare målt og kjørt gjennom talegjenkjenning. Lytt gjerne til «Eyde», «Notodden» og «Rjukan».
- Filmen er sett som bilder, ikke i vanlig fart.
- Kanonen, ildskiva, klær og bygninger er tegnet etter det jeg vet, ikke sammenlignet med fotografier.
