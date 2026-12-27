# Halvferdig: Datamaskinen og internettet, fra sal til lomme

Film til `/historie/teknologi-og-hverdagsliv/datamaskinen-og-internettet`. **Ingen film er rendret ennå.**

## Hvorfor den stoppet (27. desember 2026)

Stemmen ble lest inn, men bytter klang underveis: 1,11 ved replikk 19, og grensen er 1,0. Dagens ene omtak var allerede brukt, så jobben ble rød. Oppskriften sier at en film ikke skal bygges på et slikt opptak.

## Neste kjøring, i denne rekkefølgen

1. Vent til etter 08 UTC 28. desember. Da er det et nytt omtak.
2. Sett `"opptak": 2` i `manus.json` og push. Ikke endre noe annet i manuset uten grunn.
3. Er jobben grønn: `tidslinje.py`, `ordtid.py` og `pust.py`. Det gamle opptaket varte 223 sekunder, så det er plass til noen pauser.
4. Bygg scenene etter planen under. Knytt alt til ordene med `O(replikk, 'ord')`.

## Ferdig

- `manus.json`: 30 replikker, 571 ord. Portene for manus er grønne, og hver replikk er sjekket mot artikkelen. Artikkelen er ikke endret.
- `verktoy.js`: pikselkunst i 480 x 270, folk, katten fra siden, kattebildet i fem størrelser, øyne til maskinene, mobil, snakkebobler og skrift med æ, ø og å. Også tidsfunksjoner, kamera og tre overganger: `dykk`, `vend` og `skyv`.
- `data/kart.json` fra `lag_kart.mjs`: vestkysten av USA, Nord-Atlanteren og Norden, med Kjeller, London, Paris og de fire stedene i USA.
- `prove.js`: prøvebilder av folk, katt, skrift og kart. Lag en midlertidig mappe under `filmer/` med en `film.js` som bruker den.

Folkene, katten, skriften og kartene er sett på som stillbilder. **Overgangene, kameraet og `folk` i bevegelse er ikke prøvd.** Et prøvebilde tok 0,2 til 0,5 sekunder i skyøkta, men det er ikke målt i 1080p på en ferdig scene.

## Stil

Pikselkunst, som er godkjent. Ingen av de siste filmene har brukt den (plakat, utklippet papir, tegneserie, Delfter fliser). Den passer fordi filmen handler om at alt er brytere og punkter. Stilen har fått merkelappen «svakest», så tegningene må løftes: store figurer, tydelige ansikter og få ting om gangen.

To ting går igjen: **katten**, som blir fotografert, delt opp og satt sammen igjen, og **øynene på maskinene**, fra kjempen i 1946 til mobilen i dag.

## Scenplan

| Replikk | Bilde |
|---|---|
| 0 | Nærbilde av en kvinne og katten i en mørk sal. Lampene tennes, «1946». Kameraet går ut, og to målere åpner seg som øyne: rommet er maskinen |
| 1 | En tenåring går inn med mobilen. Film på skjermen, kattebildet flyr av gårde. Lampene danner «?» |
| 2 | «ENIAC» i lampene. Gulvet lyser rute for rute, 167 m². Regnestykker spretter ut, telleren går til 357 |
| 3 | Et brett med 75 ruter. Setningen skrives inn mens den sies. De siste 13 tegnene faller på gulvet, og katten leker med dem |
| 4 | Dykk inn i øyet. En vegg av lamper viser en katt som går. Alt slukner unntatt én bryter, og så blir veggen full av brytere, av og på |
| 5 | Én stor bryter: 0 og 1. Sju til faller ned. Mønstrene raser forbi til 256 |
| 6 | Mønsteret blir et tall. To mennesker tar hverandre i hånda på «65 = ?» |
| 7 | 01000001 og 65 blir en kjempestor A, så «AHA!» (65 72 65 33) |
| 8 | Ruter med tall fra 0 til 255 får lysstyrke. Rutene blir mindre til katten er der |
| 9 | Høyttaleren dytter på lufta, håret blafrer, folk danser |
| 10 | Katten og noten løses opp i tall og går inn i samme maskin, som teller |
| 11 | Oppskriftskortet «SKATT» byttes med «RAKETT». Dagen blir natt, og raketten går utenfor vinduet |
| 12 | Maskinen krymper ned på et skrivebord, 1968. Så stua med Apple II, 1977, og katten oppå |
| 13 | Stua er mørk, maskinen sier «HEI?». Årstallet spoles tilbake til 1969 |
| 14 | Kartet over vestkysten. Fire maskiner våkner og hilser |
| 15 | Kattebildet kommer linje for linje. Klokka går til 9:31, og mottakeren sovner. Regnestykket er 32 millioner av/på-signaler delt på 56 000 |
| 16 | Kartet over Atlanteren. Streken stopper ved London og Paris, og lander på Kjeller. Den er bare et bilde på forbindelsen, ikke en ekte kabel |
| 17 | Dykk inn i Norden. Norge lyser opp |
| 18 | Kattebildet deles i tolv |
| 19 | Nærbilde av én pakke: del av bildet, «TIL: VENN» og 7 |
| 20 | Pakkene går på små bein gjennom et nett av maskiner. Et skrivebord med skiltet «SJEF» og tom stol forsvinner |
| 21 | En kabel ryker, og pakkene snur |
| 22 | Nummer 7 legger seg på plass før nummer 2 |
| 23 | Nummer 5 er ødelagt og kommer på nytt. Katten er hel. Pause her |
| 24 | CERN: fysikere med papirbunker, og Tim Berners-Lee ved maskinen |
| 25 | Veier lyser opp. Så kommer nettsidene kjørende som biler |
| 26 | 1993: porten åpnes, tekstsiden får et bilde, folk strømmer til |
| 27 | Fire maskiner blir til hundre mennesker, og 96 lyser |
| 28 | Selve filmbildet blir til store ruter og så til brytere |
| 29 | Natt, to ungdommer langt fra hverandre, pakker over himmelen. Den tomme sjefsstolen en siste gang |

ENIAC skal ikke vises med nuller og enere. Artikkelen sier ikke hvordan den lagret tall.

## Fremmedtesten, bare med det stemmen sier

1. **Hva handler det om?** Hvordan datamaskinen gikk fra å fylle en sal til å ligge i lomma, og hvordan maskinene ble koblet sammen til internett.
2. **Hva gjorde de, og hvorfor?** Mennesker avtalte hva tallene i maskinen skal bety, så den kan vise tekst, bilder og lyd. Maskinene ble koblet sammen fordi en maskin alene ikke har noen å snakke med. Tim Berners-Lee laget World Wide Web så fysikere lett kunne dele dokumenter.
3. **Hvorfor endte det slik?** Maskinene krympet og flyttet hjem til folk. Pakkene kommer fram selv om en kabel ryker, fordi ingen sjef bestemmer ruta. I 1993 kunne alle bruke nettsidene fritt.
4. **Får spørsmålene svar?** Ja: hvordan maskinen kom i lomma, hvordan den kan vise film, hvordan bildet finner fram, og hvem som bestemmer veien (ingen).
