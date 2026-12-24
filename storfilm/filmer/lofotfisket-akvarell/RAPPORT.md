# Rapport: Lofotfisket i akvarell og blekk

Replikk 0 til 12, 100,5 sekunder, 24 klipp. Ferdige filer ligger i R2 under `video/lofotfisket-akvarell/`.

## Ideen

Filmen er en skissebok fra Lofoten i 1890. Pennen tegner fjellene først, så flyter fargen ut i papiret. Hvert nytt bilde vasker bort det gamle på samme måte: først blekk, så farge. Første del er dramaet i Trollfjorden. Så tegner pennen én fisk, og den svømmer ut av arket og inn i kartet. Til slutt ser vi at kartet ligger i skisseboka på et bord.

## Tid

| Hva | Tid |
|---|---|
| Fra start til ferdig film | 11.42 til 16.10 (UTC), fire og en halv time. Rundt to timer av dette sto økta stille etter en omstart |
| Et bilde i 1080p i skyøkta | rundt 2 sekunder |
| Et bilde i 1080p hos GitHub | 2,0 til 4,0 sekunder |
| Hele filmen hos GitHub, 16 biter | 16 minutter, medregnet lyd, montering og opplasting |

Første hele kjøring brukte opptil 11,5 sekunder per bilde i kartklippene, over grensen på 6. I skyøkta var de samme klippene raske, så det syntes bare hos GitHub. Jeg antar at de brede fargestrekene langs kysten var årsaken. Nå males havet én gang og brukes om igjen, og tidene er nede på nivå med resten.

## Lyd

Musikken er nyskrevet: ett tema i to drakter, stramt og mørkt i Trollfjorden, lyst i dur når vi følger skreien. Fele, cello, harpe, horn og kor. Nivåene i `NIVÅ` er ikke endret.

- Mens fortelleren snakker, ligger musikken 20,1 dB og effektene 26,0 dB under stemmen.
- Talegjenkjenning på den ferdige videoen fant alle 13 replikkene. Feilene er skrivemåter («skrej», «Barentsave»), ikke ord som er borte.

## Dette er jeg fornøyd med

- Åpningen, der pennen tegner og fargen kommer etter.
- Nota sett fra siden. Den viser med ett blikk hvorfor de andre er stengt ute.
- Fiskerne og skipseieren har ansikt og humør som tåler nærbilde.
- Nordlyset over Vestfjorden med skreien under.
- Torsken: tre ryggfinner, to gattfinner, skjeggtråd og lys sidelinje.

## Dette er ikke bra nok

- Kroppene er stive. Armene bøyer seg pent, men folk flytter seg lite, og hendene er enkle.
- Roerne i de små båtene har ikke ansikt, og alle årene i en båt går helt likt.
- Skumspruten når sperringen ryker, ser litt klippet ut.
- De tre kartklippene fra 75 til 86 sekunder ligner hverandre. En 14-åring kan falle litt av der.
- «Haugesund» på kartet ligger tett på en rød flekk.
- Fiskene i stimen er enkle og ganske like.

## Riktig og usikkert

- Kysten er ekte kartdata (Natural Earth). Veien fisken og eggene følger, er tegnet på frihånd og viser bare retningen.
- Trollfjorden sett ovenfra er en fri tegning, ikke et kart. Fjellene er heller ikke tegnet etter bilder av stedet.
- Klær, dampskip, rorbuer og stua er tegnet ut fra allmenn kunnskap om tida. Jeg har ikke sjekket dem mot museumsbilder.
- Fargene på båtene, ansiktene og bordet hjemme er diktet. Skipseieren er ikke ment å ligne en bestemt person.
- Artikkelen sier at noen ble skåldet av varmt vann. Det sier ikke stemmen, så filmen viser bare vannstråler.

## Ikke sjekket

- Jeg kan ikke høre. Om musikken er fin og passer, må et menneske avgjøre.
- Jeg har ikke sett filmen i vanlig fart, bare stillbilder, bilder tett etter hverandre og målinger av hopp.
- Avspilling rett fra R2 er ikke prøvd. Jeg har sett på de samme filene fra GitHub.
- Ingen elev har sett filmen.

## Til de neste

- `stiler/akvarell.js` har fått klassen `Ark`: farge, blekk, hvit dekkfarge, penn som tegner strek for strek, og overganger der fargen flyter. Stilprøven som lå der fra før, er ikke rørt. Ingenting i `motor/` er endret.
- Unngå brede, gjennomsiktige strek langs lange kystlinjer i hvert bilde. Mal dem én gang.
- Lås antall linjer i mønstre som beveger seg. Nota hoppet fordi antall masker ble regnet ut på nytt mens den svaiet.
- `gjenbruk` i `rendre.json` virker bare når de gamle bitene mangler. Jeg ba om to nye biter som også fantes i den gamle kjøringen, og da stoppet monteringen («24 av 22 biter»). Forslag: la `monter.py` hoppe over gamle biter som står i `mangler`. Jeg endret ikke motoren, men rendret hele filmen på nytt.
- Stimer og båter er tegnet på forhånd med `opptak()` og spilles av. Da er 110 fisk like raskt som tre.
