# Jeg prøvde å vedta en lov på to minutter (Samfunn speedrun)

Første video i kanalen. Kilde: `/samfunnskunnskap/styringsformer/stortinget`.

- **Idé:** Zara kom for seint på skolen og vil ha en lov om at den begynner klokka ti. Hun har to minutter. Juksekoden «Én bestemmer alt» virker på fire sekunder, helt til naboen Odd tar krona og bestemmer klokka fem. Da må hun ta den lange veien, og det ender på klokka ni.
- **Lengde:** 3 min 36 s, 31 replikker, 428 ord, 66 % tale. Ett stemmeopptak (Laomedeia). Målt stemmeskifte 0,77, grensa er 1,0.
- **Stil:** kanalens egen. Klossene, figuren, ansiktet og skiltene ligger i `stiler/zara.js`, og prøveklippet `kanal-zara` bruker samme fil. Alle folk er `figur()` med ulike farger. Ingen 3D: hver kloss er tre flate firkanter.
- **Kamera:** seks øyer i én verden, ingen klipp og ingen varsler om nøling.
- **Tid:** rundt 0,8 s per bilde i 1080p i skyøkta. Hos GitHub 1,1 til 1,9 s. Hele kjøringen tok 13 minutter med 32 biter.
- **Porter:** alle grønne på den ferdige videoen. `sammenlign.py`: median 4,8, største avvik 5,8 (grensa er 18).

## Rettet underveis

- **Liten skrift ble feil hos GitHub.** Teksten på lovarket ble til «k D», fordi skrifter under én piksel som skaleres opp, får avrundet bokstavbredde der. `tekst()` tegner nå små skrifter i 100 px og krymper dem. Første rendring hadde feilen, og **både portene og `sammenlign.py` var grønne** (største avvik 12,8). Se alltid på teksten i den ferdige videoen.
- Klokka på skoletaket ble skjult av taket. Sorteringen av klosser sjekker nå om de faktisk dekker hverandre.

## Fakta

Tinget, 5,6 millioner, 169 representanter, valg hvert fjerde år, partiene, løvene, tredelingen og at én lov må komme fra Stortinget står i artikkelen. At regjeringen «setter lovene ut i livet» står i `km-15-norsk-demokrati`. At 85 er flertall av 169, er regnet ut.

Dikt: loven om skolestart, Odd, juksekoden og representanten fra Finnmark. Zara sier selv at loven er på liksom, men reglene er ekte.

## Fornøyd med

Odd med krona. Eleven ser hvorfor makten er delt før Zara sier det.

## Ikke bra nok

- Lovbehandlingen er forenklet til én avstemning. Artikkelen sier ikke noe om hvordan et lovforslag behandles.
- Fra 125 til 142 s står kameraet stille over salen. Partiene hopper etter tur, men det er smått på en mobil.
- Bussen fra Finnmark er liten og går fort forbi.
- Representantene er bare tre klosser, så ansiktene synes ikke.
- De tre navnene på tårnene står i bildet samtidig.

## Ikke sjekket

Ingen har hørt på lyden. Nivåene er målt (musikk 20,0 dB og effekter 33,2 dB under stemmen), og talegjenkjenning fant igjen alle replikkene i miksen. Jeg har sett den ferdige videoen som kontaktark, ikke i bevegelse.
