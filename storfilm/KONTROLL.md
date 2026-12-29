# Kontroll før en film går ut

Gjelder **alle** filmer: artikkelfilmer, youtuber-kanalene, klipp, Øya og Mattebyen. Eieren bestemte 2026-12-26 at alle skal ha samme arbeidsgang og samme målestokk. Kravene står bare her og i `motor/porter.py`. Er en annen fil uenig, gjelder denne. Lærer du noe som er nyttig for alle filmene, skriver du det her.

Ingen godkjenner filmen etter deg. Du er siste kontroll før elevene ser den.

## 1. Portene

    python storfilm/motor/porter.py <film> <video.mp4>

Alle skal være grønne på den ferdige videoen.

| | Alle filmer | Alvorlige (`"tone": "rolig"`) | Klipp |
|---|---|---|---|
| Ord i manus | 400-580 | 400-580 | 60-230 |
| Lengde | 3-5 minutter | 3-5 minutter | 30-110 sekunder |
| Andel tale | 72-86 % | 65-86 % | høyst 85 % |
| Bevegelse mens stemmen snakker | 4 | 1,5 | måles ikke |
| Replikker der noe tydelig skjer | 85 % | 60 % | måles ikke |

**Bevegelse:** ett av de to tallene kan være litt lavt, men aldri under 3 eller 70 %. Er begge under kravet, er filmen for stille. Det passer med Skipbruddet (4,9 og 74 %) og «Hva er en brøk?» (3,2 og 90 %), som eieren har godkjent. `porter.py` regner dette ut selv. Alvorlige filmer har ikke dette slingringsrommet, for kravene deres er alt lave.

Mangler det bevegelse, gjør du hendelsene i bildet større. **Aldri mer kamera.** `"tone": "rolig"` er bare for alvorlige temaer, ikke for å slippe kravene. Endre aldri portene for å få en film gjennom.

## 2. Se på den ferdige videoen

Ikke bare bildene fra før rendringen. Se minst ett bilde per replikk, og flere tett i tett der noe regnes ut, flyttes eller skifter. Legg dem ved siden av en film eieren har godkjent. Alt dette skal stemme:

- **Fakta.** Alle fakta, tall og tegn er riktige og har dekning i artikkelen eller en kilde, både i det som sies og i det som vises, også midt i en overgang.
- **Historien henger sammen.** En som aldri har hørt om saken, kan si hva som skjedde og hvorfor, bare ut fra det stemmen sier. Se Fremmedtesten i `FILMRUTINE.md`.
- **Hvor, hvilket land og når.** Handler filmen om et sted eller en hendelse, får eleven vite hvor det er, hvilket land det er i dag, og når det skjedde.
- **Bildet viser det stemmen sier.** Hver replikk har bildet manuset lover.
- **Riktige figurer.** Ingen står i en scene de ikke hører til. En figur som snakker, er i bildet.
- **Ingenting er kuttet eller skjult:** ansikter, skilt og viktige ting er hele når kameraet hviler.
- **Rolig kamera.** `hast(KP)` og «Kamera nøler» gir ingen varsler, og det er få, faste utsnitt.
- **Tegningen er ferdig.** Hav, himmel, regn og bakke ser ut som i de godkjente filmene, ikke som en skisse.
- **Lyd.** Stemme, musikk og teksting er på plass. Stemmen er norsk og bytter ikke klang.
- **I matte:** hver utregning er regnet ut med kode, og skiltet viser aldri noe usant.

En prøve 2026-12-26 viste hvorfor lista trengs: en gutt fra sluttscenen sto på øya om natta, havet var en blå firkant, og skiltet viste 3/8 midt i veien fra 6/8 til 3/4. Portene så ingen av delene, og det sto ikke i rapporten.

## 3. Ut, eller holdes tilbake

Rett det du finner, og rendre på nytt. Skriv i `RAPPORT.md` hva du kontrollerte, tallene fra portene og hva som ikke er bra nok.

- **Stemmer alt:** legg ut filmen slik oppskriften din sier.
- **Stemmer ikke alt, og du får ikke rettet det:** filmen blir liggende på grenen. Skriv i `RAPPORT.md` hva som mangler, og si det til eieren til slutt i økta og på issue #12. En feil film hos elevene er verre enn en dag uten film.

Trenger feilen et nytt stemmeopptak, følger du reglene for opptak i oppskriften din.

## 4. Dette har eieren sagt

Én linje per tilbakemelding: dato, film, hva eieren sa, og regelen som følger av det. Nyeste øverst. Får du en tilbakemelding, skriver du den her samme dag, ikke bare i rapporten til filmen. Eldre tilbakemeldinger står i `LESMEG.md` og `FILMRUTINE.md`.

- **2026-12-29, Er det alltid galt å lyve? (Kråka spør):** «KRÅKEN er dårligste video jeg har sett siste. Det var litt kjedelige, litt lame. Tanken var at disse kanalene skulle være naturlige youtubere, men kråken er jo bare... Klein?» **Regel:** verten i en youtuber-kanal skal virke som en naturlig youtuber, ikke som en oppleser i en figur. Les manuset høyt før opptaket: høres det kleint eller kjedelig ut, skriver du det om. Eieren vil ha Kråka gjort om («Gjør om»), og sa «Dette er bedre» til forslaget under. Videoen som ligger ute, skal ikke erstattes.
  **Kråka fra neste video** (går foran det som står om henne i `docs/filmer/kanaler.md`):
  - Ung, frekk og litt for sikker på seg selv. Hun roter seg bort i trøbbel og prøver å snakke seg ut av det.
  - Snakker kjapt og rett til seeren, som til en venn. Avbryter seg selv og ombestemmer seg. Ikke eventyrtone, ikke «sier reven, sier haren», ikke lange forklaringer.
  - Ung og lys stemme, ikke `Gacrux` og ikke den gamle regien. Bruk en stemme ingen annen kanal har, og behold den siden.
  - Hun har gjort noe dumt i dag og vil høre at det var greit. Den som er uenig, svarer henne selv, så det blir en ekte krangel. Et opptak tar høyst to stemmer, så det er Kråka og én til.
  - Til slutt må hun velge, og det koster henne noe. Så spør hun hva seeren ville gjort.
  - Utbrettsboka kan bli, men Kråka er nærmere kameraet og har større miner.
  - Slik begynte eksempelet: «Ok, jeg har løyet. Men hør på meg først!» «Reven sto på døra. Han ville spise bestevennen min. Så jeg sa at haren var i skogen.» «Han var under senga. Det var jo en bra løgn! Ikke sant?» Kant: «Nei.» «Hvem slapp inn han her?»
- **2026-12-29, Borgerkrigstiden:** «Borgerkrig stilen var veldig kul, ser faktisk ut som 3d.» **Regel:** stilen med sjakkbrikker kan brukes igjen.
- **2026-12-27, Datamaskinen og internettet:** «Super denne, ingen store nok avvik i stemmen til at det gjør noe.» Opptaket fikk 1,11 for bytte av klang. **Regel:** grensen er hevet fra 1,0 til 1,2 i `motor/stemmesjekk.py`.
- **2026-12-27, Swahilikysten:** «Suveren video. God stil.» Men eieren savnet å få vite hvilket land byen lå i. **Regel:** si og vis hvor det er, hvilket land det er i dag, og når det skjedde.
