# Kureren (gråboks)

Snikespill fra okkupasjonstida. Rute: `/oving/kureren`.

**Eierens krav 28.12.2026:** «Spillene må ha gameplay som lærer elevene spillets innhold. Slik som
Feltherren.» Derfor kurerskolen: motstandsarbeidet er selve spillmekanikken, og kortet etter brettet sier
bare det eleven alt har gjort.

## Kurerskolen (`skolen.ts`)

| Brett      | Eleven gjør                                      | Eleven lærer                                            |
| ---------- | ------------------------------------------------ | ------------------------------------------------------- |
| Mørket     | går omveien i skyggen                            | byene var mørklagt                                      |
| Vent       | står i et portrom til vakta har gått             | en kurer bar beskjeder mellom folk som ikke kunne møtes |
| Lyden      | kaster en stein forbi vakta                      | arbeidet var livsfarlig                                 |
| Nyhetene   | bærer nyheten fra radio til trykkeri til leser   | hvorfor de hemmelige avisene fantes                     |
| To kurerer | gjemmer pakka, og er så den andre som henter den | et gjemmested skiller folk fra hverandre                |
| Gruppa     | tegner hvem som kjenner hvem, og ser én bli tatt | den som ikke vet, kan ikke røpe                         |
| Nå du!     | det samme med åtte personer, uten hjelp          | små grupper                                             |
| Grensa     | leder en flyktning til Sverige                   | grenseloser                                             |
| Tre netter | velger selv hvem som får avisene                 | alt sammen, med følger fra natt til natt                |

I Tre netter får stedet du brukte sist, én vakt for hver gang det er brukt. Før natt tre blir noen tatt. Har
personen sett deg, leter to vakter ved huset ditt.

## Tegnestilene

**Eierens ord 28.12.2026:** «Ikke velg for meg. Kom med flere forslag». Åtte stiler ligger derfor side om side i
`stiler/`, i alfabetisk rekkefølge og uten noe forvalg. Første gang åpner spillet galleriet
(`Stilgalleri.tsx`), og inne i spillet blar «Bytt stil» videre. En stil er bare farger og tegnefunksjoner, og rører
aldri reglene. `piksler` tegner alt lite og blåser det opp (`src/utils/pikslet.ts`).

Når eieren har valgt: behold den ene stilen, slett galleriet, «Bytt stil» og `lesStil`/`lagreStil`, og lag
nytt bilde til Spill-siden (`public/images/spill/kureren.webp` viser nå alle åtte i strimler).

## Reglene

- Vakta ser 7,5 ruter i månelys, 4 i skygge og bare helt inntil seg i et portrom. Kjeglene viser det vakta ser.
- Å gå er stille. Å løpe høres 4,5 ruter unna, men er fortere enn vakta.
- I Gruppa blir alltid den verste tatt. Høyst tre kan bruke samme gjemmested.

| Fil                                        | Hva                                                        |
| ------------------------------------------ | ---------------------------------------------------------- |
| `by.ts`, `kart.ts`                         | Kart med skygge, sikt og veier. Den store byen             |
| `sim.ts`, `gruppa.ts`, `netter.ts`         | Reglene. Ingen tegning, ingen tilfeldigheter               |
| `robot.ts`                                 | Robotene: rett fram, og en som venter til vaktene har gått |
| `Kureren.tsx`                              | Meny og kort. Trenger verken ruter eller toppmeny          |
| `Spill.tsx`, `scene.ts`, `Gruppetavle.tsx` | Styring og tegning                                         |

`VIS=1 npx vitest run src/features/kureren --silent=false` viser hvor lang tid robotene bruker.
`node scripts/spillside/bygg.mjs kureren <fil.html>` pakker spillet som én fil, til å prøve på mobil.

## Fakta og forenklinger

- Radioene ble tatt høsten 1941, og dødsstraff for hemmelige aviser kom i oktober 1942: https://snl.no/okkupasjonen
- 3000-4000 arrestert for hemmelige aviser: https://lokalhistoriewiki.no/wiki/Illegal_avis
- Nærmere 50 000 flyktet til Sverige: https://snl.no/grenselos
- XU og beskjeder uten navn: https://en.wikipedia.org/wiki/XU. Bør sjekkes mot en norsk kilde.
- Arrestasjonene høsten 1941 og sikkerheten i Milorg: Moland, https://www.staff.ncl.ac.uk/j.p.boulton/xread/Moland.htm
- Mørklegging: https://snl.no/m%C3%B8rklegging
- Byen og personene er oppdiktet. At vaktene står der du var i går, og at tre kan dele et gjemmested, er
  spillregler.
