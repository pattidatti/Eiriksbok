# Rapport: Brenningen av Finnmark som skyggeteater

Film: `finnmark-skygge`, 78 sekunder, replikk 0-7 og 16-17, ordrett.

## Det du ser

Familien er papirdukker med ledd: far, mor med småbarnet, bestemor og jenta. Jentas gule skjerf er den ene faste fargen, så du finner henne i alle bilder. Lyset går fra kaldt blått på kaia, gjennom fiolett, til oransje når huset, fjøset, skolen og kirken tar fyr. De tar fyr akkurat når stemmen nevner dem.

| Tid | Bilde |
|---|---|
| 0-7 | Lampa tennes, og fiskeværet skyves inn i lag |
| 7-16 | Familien på kaia, nærmere på dynene, så soldaten som peker mot båten |
| 16-24 | Båten legger fra. Dukkene snus én og én. Den første røyken |
| 24-35 | De fire bygningene, så hele bygda i flammer, med tittelen. Ingen musikk |
| 35-40 | Papiret brenner bort, og kartet kommer fram bak |
| 40-52 | Følget på vei. Bestemor holder i dørkarmen, og slipper |
| 52-61 | Huset brenner opp som papir. Pipa står igjen. Et nytt hus tegnes i lys |
| 61-78 | Oktober 1944: opplesningen, de få som reiser, gården, båten og kua. Lyset går |

## Tall

- Arbeidstid: rundt 25 minutter på manus, tegning, musikk og prøvebilder, og en kort runde med retting etterpå. Økta sto stille et par timer midt i, og ventingen på GitHub kommer i tillegg.
- Tegning i 1080p uten skjermkort: 0,6 til 0,8 sekunder per bilde når fire rendringer gikk samtidig. Kravet var under 6.
- GitHub: 2,1 til 5,0 sekunder per bilde, og 5 til 10 minutter per bit. Fra start til ferdig opplasting gikk det 38 minutter (14.10 til 14.48 UTC). Én maskin hang på installeringen av Chromium, så jeg stoppet kjøringen og kjørte den ene biten om igjen. Uten det ville det tatt rundt et kvarter. En tidligere kjøring ble avbrutt fordi jeg rettet en feil i vinduene. Filene er på 40 MB (1080p) og 12 MB (720p).
- Lyd: musikken ligger 19,7 dB og effektene 23,5 dB under stemmen mens den snakker. Nivåene i `NIVÅ` er ikke endret.

## Fornøyd med

- Lyset forteller historien også uten lyd.
- Papiret som brenner bort, både i overgangen til kartet og når huset forsvinner.
- Bestemor i døra, og jenta med kua til slutt.
- Stillheten fra 30 til 35 sekunder, der bare ilden høres.

## Ikke bra nok

- Alle figurene står i profil. Uttrykkene er små, og armene er stive på nært hold.
- Familien står nesten stille på kaia og foran gården. Det passer tonen, men de kunne gjort mer.
- Fjellene er de samme i nesten alle klipp.
- Røyken er bygd av sirkler, og det synes på store søyler.
- Bakken er svart og tom i noen bilder, mest der de fire bygningene står.

## Valg du bør vite om

- Prikkene på kartet er lagt ut tilfeldig langs kysten øst for Lyngen, pluss tre innlandssteder. De viser «hundrevis av steder», ikke nøyaktig hvilke. Prikkene langs Tana er også tilfeldig plassert.
- «Oktober 1944» står i bildet. Årstallet og måneden kommer fra artikkelen, ikke fra replikken.
- Offiseren som leser fra et ark, bestemor i døra og familien ved den brente tomta er mine egne bilder. Artikkelen beskriver ikke disse scenene.
- Husene, båten og klærne er tegnet etter det jeg vet om tida. Jeg har ikke sammenlignet dem med fotografier.

## Ikke sjekket

- Jeg kan ikke høre lyden. Den er bare målt, og talegjenkjenning på miksen fanget alle replikkene, med noen feilhørte ord.
- Den ferdige videoen fra GitHub har riktig lengde, lyd og teksting. Det er ingen hopp i bildet utenom klippene, heller ikke mellom bitene. Jeg har sett på enkeltbilder fra den, men ikke sett den avspilt med lyd.
- Filene er lastet opp til R2 under `video/finnmark-skygge/` ifølge loggen. Jeg har ikke åpnet dem derfra.

## Forslag til motoren

Installeringen i `storfilm.yml` bør få en egen tidsgrense på noen minutter. Nå kan en maskin som henger, holde igjen filmen i inntil 150 minutter.

## Endret utenfor filmens mappe

- `stiler/skygge.js` har fått verktøy andre filmer kan bruke: saks, lampe, røyk, flammer, snø, papir som brenner og lerretsduk. Stilprøven som lå der, er ikke endret.
- `rendre.json` peker på denne filmen. Ingenting i `motor/` er rørt.
