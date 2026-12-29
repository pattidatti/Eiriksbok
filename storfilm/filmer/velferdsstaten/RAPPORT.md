# Rapport: Velferdsstaten, nettet et fattig land knyttet

Film til `/historie/norge-i-moderne-tid/velferdsstaten`. 27 replikker, 536 ord, 225 sekunder (3:45).

## Stil og idé

Plakat, som er godkjent og hører til 1900-tallet. De tre siste artikkelfilmene er utklippet papir (`eneveldet`), skyggeteater (`krigsbarna`) og Delfter fliser (`pietismen`). Ingen hel artikkelfilm har brukt plakat før. Hodene og kroppene kommer fra `rock-plakat`. Klærne, stedene og tingene er nye.

`rock-plakat` klippet ofte. Her er hele filmen **én lang plakatvegg uten klipp**, og kameraet flytter seg sju ganger.

**Tråden er et nett.** I 1935 har det store hull, og bonden faller gjennom. Så knyttes det, én farge for hver lov. Til slutt faller han fra det samme taket, og nettet tar imot.

| Tid | Bilde |
|---|---|
| 0:00 | Bonden på låvetaket i 1935, fallet, den tomme gryta, og hva som hadde skjedd i dag |
| 0:39 | Naboene, fattigkassa med den høye skranken, og lua i hånda |
| 0:56 | Fabrikkarbeideren som blir tatt imot, og nettet med store hull |
| 1:15 | Krigen, de brente husene, kupongene, og partiene som er enige |
| 1:40 | Hjelpen fra USA, kraftverk, fabrikk og blokker, og skatten |
| 1:58 | Lovene fra 1946, 1956, 1957 og 1960, folketrygden, og to partier i samme tau |
| 2:48 | Det samme fallet, med nett under, og oljen som kommer etterpå |
| 3:14 | De som holder nettet i dag, de fire forslagene, og to ungdommer som tar tauet |

## Fremmedtesten, bare med det stemmen sier

1. **Hva handler det om?** Velferdsstaten: et land der loven lover alle hjelp hvis de trenger det.
2. **Hva gjorde de, og hvorfor?** Partiene ville at alle skulle være trygge. Derfor vedtok de én trygd om gangen, og samlet dem i folketrygden.
3. **Hvorfor endte det slik?** Norge bygde kraftverk, fabrikker og boliger først, så flere fikk jobb og kunne betale skatt. Skatten betaler nettet.
4. **Får spørsmålene svar?** «Hvem skal skaffe mat?», «Hvem skal betale?» og «Hvem holder nettet oppe?» får svar. De siste spørsmålene er det partiene som er uenige om, og det siste er til eleven.
5. **Hvor og når?** Norge fra 1935 til i dag. Skilt og årstall viser det samme.

## Artikkelen er rettet

Jeg fant tre feil da jeg sjekket kildene:

- **Åpningen:** en mann falt fra et stillas i 1935 uten å ha noen sykepenger å søke om. Fra 1931 var ansatte med i syketrygden. Nå er han en bonde med egen gård, som ikke var med.
- **Stemmeretten:** det sto at du kunne miste den i 1935. Regelen ble opphevet i 1919 (Store norske leksikon).
- **Syketrygden:** det sto 1946. Loven som tok med alle som bor i landet, kom i 1956 (Rikstrygdeverket).

Jeg har også rettet at folketrygden ble samlet i to omganger, i 1967 og 1971, og lagt til målet partiene var enige om og sitatet om lua. Kildene står i lista.

## Dette må eieren se på

**Komponenten `Sikkerhetsnettet` viser fortsatt syketrygd i 1946**, og den står i den samme artikkelen, rett under lista som nå sier 1956. Den brukes også i «Nav og folketrygden». Årstallet ligger i `src/components/content/interactive/Sikkerhetsnettet.tsx`, som filmrutinen ikke har lov til å endre.

## Annet eieren bør vite

- «Bonden» er en tenkt person. Nettet, hullene, forstørrelsesglasset og tauet er bilder på en tanke.
- Barnetrygden kom i 1946 fra barn nummer to for gifte par. Stemmen sier bare at både rike og fattige familier fikk den.
- Alderstrygden ble vedtatt i 1957 og betalt ut fra 1959. Filmen bruker 1957, som artikkelen.
- I låvescenen rekker en hjelper i hvitt fram pengene. Det er et bilde på staten.
- Klær, skip, kraftverk og hus er tegnet etter det jeg vet, ikke sammenlignet med bilder.

## Svakheter fra de siste filmene som jeg prøvde å unngå

- **For stille steder** (`eneveldet`, `krigsbarna`): bevegelsen er over 4, ikke bare over 3.
- **Mange kameraflyttinger** (`pietismen`): sju på hele filmen, under to i minuttet.
- **Hendene foran magen** (`pietismen`): armene henger ned, eller de holder i noe.
- **Folkemengder som bare står** (`eneveldet`): de som er med, holder nettet, stemmer, bygger eller strekker seg.

## Lyd

Nyskrevet musikk, 108 slag i minuttet: en liten vise på fele og horn i G-dur, og en figur på fem toner for nettet. Figuren får én ny tone for hver lov. Musikken ligger 19,5 dB og effektene 23,4 dB under stemmen. `NIVÅ` er ikke endret, men effektene er løftet 3 dB i filmens egen `lyd.py`, fordi de lå lavere enn i de andre filmene. Ett opptak, og stemmejobben godkjente klangen.

«Men hvem skal betale?» lå hos feil replikk i tidene fra stemmejobben. Det er rettet i tidslinja.

## Porter og kontroll

Alle er grønne på den ferdige videoen: 536 ord, 225 sekunder, 84 % tale, 2 pauser på minst tre sekunder, 0 harde klipp, bevegelse 4,4 mens stemmen snakker (minst 4), noe tydelig skjer i 93 % av replikkene, ingen svarte eller hvite bilder, og ingen stille bilder. Kameraet verken nøler eller haster. `sammenlign.py` på 113 bilder ga største avvik 10,4 (grensen er 18).

Jeg har sett hele den ferdige videoen med ett bilde i sekundet, og prøvefilmen med to. Talegjenkjenning på miksen fant 510 av 536 ord, én replikk om gangen. I to replikker (12 og 21) stoppet den før slutten. Da den leste det rene opptaket, fant den alle ordene i replikk 12 og slutten på replikk 21. Resten er mest skrivemåter («syke trygd»).

## Tid

| | |
|---|---|
| Fra start til rendring | 09.31 til 10.00 UTC |
| Rendring hos GitHub, medregnet lyd og montering | 26 minutter |
| Et bilde i 1080p i skyøkta | 1,1 sekunder (sluttscenen) |
| Et bilde i 1080p hos GitHub | 1,2 til 2,0 sekunder (stikkprøve på 6 av 48 biter). Grensen er 6 |

## Fornøyd med

- Det samme fallet to ganger, først uten nett og så med.
- Nettet som blir tettere for hver lov, og ungdommene som tar tauet.
- Fattigkassa, der familien krymper foran den høye skranken.

## Ikke bra nok

- Bildet med nettet har samme utsnitt i over 45 sekunder (2:00 til 2:47). De fire som knytter, gjør nesten det samme hele tida.
- Bonden står og går lenge før han klatrer (0:00 til 0:05). Porten fant det samme.
- Fra 2:18 til 2:24 skjer det lite mens uføretrygden forklares.
- Folk i nettet er små på mobil, og oljeplattformen ved låven er delvis skjult.
- Ansiktene er tegnet i samme vinkel, som i `rock-plakat`, og de eldre ligner på hverandre.
- Ringene av knutetau foran pannene kan se ut som små glorier.
- Banneret i 1945 er tomt i to sekunder før teksten kommer.

## Ikke sjekket

- Ingen har hørt lyden. Lytt gjerne til «uføretrygden» og «syketrygd».
- Filmen er sett som bilder, ikke i vanlig fart.
- Nettsiden og testene er ikke kjørt lokalt. Lint kjører på GitHub.
