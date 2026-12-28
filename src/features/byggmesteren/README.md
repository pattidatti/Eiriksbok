# Byggmesteren (gråboks)

Rute: `/oving/byggmesteren`. Et fysikkspill der eleven lærer hvorfor steinbygg står eller raser, ved å bygge
dem. Åtte korte brett i byggeskolen og tre store bygg.

`Byggmester({ onUt })` i `Byggmester.tsx` er hele spillet. Det bruker ikke ruter, layout, lager eller filer i
`public/`, så det kan pakkes som egen side. Det fyller høyden til forelderen, høyst `100dvh`. Uten `onUt`
vises ikke «Ut». `ByggmesterenPage.tsx` pakker det inn for nettstedet.

## Ideen

Som Poly Bridge, men med stein. Eleven drar opp steinrader, trykker «Ta bort stillaset» og ser om det står.
Stein tåler trykk, men nesten ikke strekk. Derfor sprekker en lang, rett bjelke, og en bue holder. Buen skyver
til sidene og trenger noe som holder imot.

**Ett grep for alt:** dra fra et punkt til et annet, og dra midten opp for å bøye. Bjelke, bue, pilar, skråstøtte og
strebebue er samme del med ulik form. Derfor går veien fra feil til riktig svar gjennom ett drag: ta den rette
bjelken som sprakk, og dra midten opp.

## Byggeskolen

Én ny ting på hvert brett. Hånda viser grepet, og på fire av brettene ser eleven feilen skje først. Teksten øverst
er det første steget som ikke er gjort (`steg` i `skolen.ts`). Bommer eleven, kommer hånda tilbake.

| Brett          | Lærer bort                                 | Raser hvis eleven overser det       |
| -------------- | ------------------------------------------ | ----------------------------------- |
| Søyla          | Stein tåler å bli klemt                    | Ingen eller skjev søyle             |
| Bjelken        | Stein tåler ikke strekk, kort spenn holder | Lang bjelke, også en tykk           |
| Buen           | En bue blir klemt, ikke strukket           | Rett bjelke                         |
| Flat eller høy | Flat bue skyver hardest                    | Den flate buen                      |
| Veggen         | Noe må skyve tilbake                       | Ingen pilar, for lav pilar          |
| Tyngden        | Tung stein på toppen fører kraften ned     | For lite stein på toppen            |
| Strebebuen     | Støtten må treffe høyt                     | Ingen støtte, for lavt feste        |
| Nå du!         | Alt sammen, uten hånd                      | Bjelke, bue på tynne vegger         |
| Elva           | Buen må tåle vekt som flytter seg          | Rett bjelke, høy og tynn bue        |
| Hallen         | Taket skyver veggene utover                | Alle buer uten støtte, lave pilarer |
| Kirka          | Støtt der skyvet er                        | Tykke vegger (ikke stein nok)       |

Skriv en setning i `funn` om det eleven fant ut, og en i `ekte` om et ekte byggverk. Beskjeder er høyst 34 tegn.

## Tegnestilene

**Eierens ord 28.12.2026:** «Ikke velg for meg. Kom med flere forslag». Åtte stiler ligger derfor side om side i
`stiler.ts`, i alfabetisk rekkefølge og uten noe forvalg. Første gang åpner spillet galleriet
(`Stilgalleri.tsx`), og inne i spillet blar «Bytt stil» videre. En stil er bare farger og tegnefunksjoner, og rører
aldri reglene. `piksler` tegner alt lite og blåser det opp (`src/utils/pikslet.ts`).

Når eieren har valgt: behold den ene stilen, slett galleriet, «Bytt stil» og `lesStil`/`lagreStil`, og lag
nytt bilde til Spill-siden (`public/images/spill/byggmesteren.webp` viser nå alle åtte i strimler).

## Mobil

Knappene ligger under byggeplassen på stående skjerm og ved siden av på lav, liggende skjerm. På stående skjerm vises
bare høyre halvdel når eleven bygger likt på begge sider. Et drag inn til midten går da helt over. Feste og
treffområder regnes i skjermpiksler, og en lupe viser det som er under fingeren.

## Modellen

Hver stein er en stiv kloss i 2D. Fugene er rader med fem fjærer som tåler så mye trykk det skal være, men
sprekker ved litt strekk. Sprukne fuger bærer fortsatt trykk og friksjon. Når to steiner er helt fra hverandre,
blir de løse og kan treffe alt. **Ingen regel i `sim.ts` vet hva en bue eller en pilar er.** At buer holder og
vegger velter, kommer ut av klossene.

Hvorfor ikke Rapier: den finner kreftene med tilnærming, og høye stabler av stive klosser siger eller dirrer
uten mye tilpasning. Her trenger vi kraften i hver fuge, både til å avgjøre strekk og til å tegne kraftlinja. Med egne
fjærer får vi den rett ut. Små faste tidssteg (1/2400 s) gjør det stabilt og likt hver gang. Det koster lite,
for det er rundt hundre klosser.

Den gule streken er den ekte kraftlinja: der trykket går gjennom hver fuge. Så lenge den er inne i steinen, står
det. Når den når kanten, åpner fugen seg. Rødt er strekk og sprekker.

| Fil                         | Hva                                                 |
| --------------------------- | --------------------------------------------------- |
| `geometri.ts`               | Fra strek til steiner, og flater som møtes          |
| `sim.ts`                    | Fysikken og tallene (`TALL`)                        |
| `brett.ts`, `skolen.ts`     | De store byggene og byggeskolen                     |
| `Meny.tsx`, `lagring.ts`    | Menyen, og hva som er klart (localStorage)          |
| `robot.ts`                  | Robotene testene bruker                             |
| `bygg.ts`                   | Feste, bøye, tykkelse og lik bygging på begge sider |
| `dom.ts`                    | Hvor det sviktet først, og setningen om hvorfor     |
| `tegn.ts`, `Byggeplass.tsx` | Tegning, grep og knapper                            |
| `lyd.ts`                    | Lydene, laget med Web Audio                         |

## Tallene som styrer balansen

- `TALL.strekk` (150 kN/m²): lavere gir kortere bjelker. Nå holder en bjelke på 0,6 m omtrent 3 m.
- `stein` i `brett.ts`: 9, 17 og 32. I Kirka må tallet være lavere enn den billigste løsningen med tykke
  vegger (rundt 35), ellers forsvinner poenget. Testen passer på det.
- `TYKKELSER` i `bygg.ts`, vekten på oksen (20 kN) og veggene (0,8 m tykke).

```bash
npx vitest run src/features/byggmesteren   # robotene
```

## Forenklinger vi vet om

- Alt er en skive på én meter. En ekte strebepilar står bare her og der langs veggen og sparer mye mer stein enn
  her. Et ekte krysshvelv samler også skyvet i noen få punkter.
- Fugene holder like godt overalt, og stein blir aldri knust av trykk. Steinen er «mykere» enn i virkeligheten, men
  den gir seg bare noen centimeter.
- Stillaset senkes over 1,4 sekunder, og steinene bremses litt mens det skjer.
- Buene er parabler, ikke halvsirkler. Det gir en enkel regel: høyere bue skyver mindre. Ekte rundbuer må være
  tykkere for å stå.
- En pilar inntil veggen er murt sammen med den.
- Bakken er helt stiv, og det blåser ikke.

- «Skyvet før og nå» regnes med vegger som ikke gir seg (`fulltSkyv` i `sim.ts`). Ellers ville den flate buen rase før
  hele vekten var på, og tallet bli for lavt.

## Kilder til setningene om ekte byggverk

De fleste er lest som sammendrag i søk, ikke som hele sider. Sjekk dem før spillet blir mer enn en gråboks.

- Parthenon, søyler av trommer: https://www.pbs.org/wgbh/nova/parthenon/rest-10.html
- Greske templer, tette søyler: https://www.metmuseum.org/toah/hd/grarc/hd_grarc.htm
- Pont du Gard, rundt år 50: https://pontdugard.fr/en/discover/monument
- Spisse buer skyver mindre: https://web.mit.edu/masonry/projects/projects_romano.html
- Strebepilar og vekten av spirene: https://snl.no/strebepilar, https://en.wikipedia.org/wiki/Pinnacle
- Notre-Dame i Paris, strebebuer: https://en.wikipedia.org/wiki/Notre-Dame_de_Paris
- Regler for mål og form i middelalderen: https://ingenia.org.uk/articles/why-ancient-cathedrals-stand-up-the-structural-design-of-masonry/
  Hvor mye som kom fra prøving og feiling, er omstridt.
- Ponte Fabricio, 62 før Kristus: https://en.wikipedia.org/wiki/Pons_Fabricius
- Beauvais 1284, omstridt årsak: https://en.wikipedia.org/wiki/Beauvais_Cathedral
- Nidarosdomen, strebebuer: https://snl.no/Nidarosdomen

## Det eieren bør prøve

1. Spill byggeskolen på mobilen. Kan du si etterpå hvorfor en bue trenger støtte?
2. Er det lett å treffe med fingeren, og hjelper lupen?
3. «Nå du!» har ingen hånd. Vet du hva du skal prøve først?
4. Hallen og Kirka: skjønner du av bildet hva som gikk galt, før du leser setningen?

Spørsmålet å svare på: vil du ta bort stillaset én gang til?
