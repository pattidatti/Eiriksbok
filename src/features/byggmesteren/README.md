# Byggmesteren (gråboks)

Rute: `/test/byggmesteren`. Et fysikkspill som skal svare på ett spørsmål: er det gøy å bygge i stein og se
om det står? Grå flater, tre brett, ingen meny, lagring eller lyd.

## Ideen

Som Poly Bridge, men med stein. Eleven drar opp steinrader, trykker «Ta bort stillaset» og ser om det står.
Stein tåler trykk, men nesten ikke strekk. Derfor sprekker en lang, rett bjelke, og en bue holder. Buen skyver
til sidene og trenger noe som holder imot.

**Ett grep for alt:** dra fra et punkt til et annet, og dra midten opp for å bøye. Bjelke, bue, pilar, skråstøtte og
strebebue er samme del med ulik form. Derfor går veien fra feil til riktig svar gjennom ett drag: ta den rette
bjelken som sprakk, og dra midten opp.

| Brett  | Lærer bort          | Raser                                                  | Står                                        |
| ------ | ------------------- | ------------------------------------------------------ | ------------------------------------------- |
| Elva   | Strekk og trykk     | Rett bjelke, høy og tynn bue når oksen kommer          | Bue, spissbue                               |
| Hallen | Buen skyver utover  | Alle buer uten støtte, for lave pilarer                | Pilarer, skråstøtter, tykke murer           |
| Kirka  | Støtt der skyvet er | Tykke vegger (det er ikke stein nok), for lave pilarer | Pilar og strebebue, strebebue rett i bakken |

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
| `brett.ts`                  | De tre brettene                                     |
| `bygg.ts`                   | Feste, bøye, tykkelse og lik bygging på begge sider |
| `dom.ts`                    | Hvor det sviktet først, og setningen om hvorfor     |
| `tegn.ts`, `Byggeplass.tsx` | Tegning, grep og knapper                            |

## Tallene som styrer balansen

- `TALL.strekk` (150 kN/m²): lavere gir kortere bjelker. Nå holder en bjelke på 0,6 m omtrent 3 m.
- `stein` i `brett.ts`: 9, 17 og 22,5. I Kirka må tallet være lavere enn den billigste løsningen med tykke
  vegger (22,7), ellers forsvinner poenget. Testen passer på det.
- `TYKKELSER` i `bygg.ts`, vekten på oksen (20 kN) og veggene (0,8 m tykke).

```bash
npx vitest run src/features/byggmesteren         # robotene
VIS=1 npx vitest run src/features/byggmesteren   # hva hver robot bygde, og dommen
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

## Det eieren bør prøve

1. Elva: dra rett over, ta bort stillaset, og dra så midten opp. Sitter grepet med en gang?
2. Elva igjen med 0,4 m og en veldig høy bue. Se på den gule streken når oksen går over.
3. Hallen: bare en bue først. Skjønner du av bildet hva som gikk galt, før du leser setningen?
4. Kirka: prøv tykkere vegger først, så en støtte utenfra. Bøy støtten litt.
5. Prøv å klare hvert brett med minst mulig stein. Får du lyst til det?

Spørsmålet å svare på: vil du ta bort stillaset én gang til?
