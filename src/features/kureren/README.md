# Kureren (gråboks)

Snikespill fra okkupasjonstida. Rute: `/test/kureren`. Ikke lenket fra Øving før eieren har spilt det.

**Spørsmålet gråboksen skal svare på:** er det spennende å snike seg forbi vaktene, og kjenner eleven
at det betyr noe hvem som får avisene?

## Løkka

Tre netter på samme kart. Hent avisene i trykkeriet, og velg selv hvor de skal: til Kari eller Olav, som
bor nær, men ser hvem du er, eller til et gjemmested lenger unna, der ingen ser deg.

**Fagregelen:** det folk ikke vet, kan de ikke røpe.

- Stedet du brukte sist, får en vakt neste natt, og én til for hver gang du har brukt det. Det lønner seg å
  bytte. I første utkast var samme gjemmested tre ganger det letteste, så dette er nå en test.
- Før natt tre blir noen tatt. Har personen sett deg, leter to vakter ved huset ditt.

## Reglene

- Månen står øverst til venstre. Gata er lys eller mørk, og vakta ser 7,5 ruter i lys, 4 i skygge og 1,3
  inn i et portrom. Kjeglene på skjermen viser akkurat det vakta ser.
- Å gå er stille. Å løpe høres 4,5 ruter unna, men er fortere enn vakta.
- En stein lokker vakter. Tre steiner hver natt.
- Vakta er rolig, sjekker, jakter eller leter. Ropet når den jakter, får de nærmeste til å komme.

| Fil                                     | Hva                                                              |
| --------------------------------------- | ---------------------------------------------------------------- |
| `kart.ts`                               | Kartet, stedene og rundene til vaktene                           |
| `sim.ts`                                | Reglene og tallene (`TALL`). Ingen tegning, ingen tilfeldigheter |
| `robot.ts`                              | Robotene: rett fram, og en som venter til vaktene har gått       |
| `scene.ts`, `KurerenPage.tsx`, `lyd.ts` | Tegning, styring, kort og lyd                                    |

`VIS=1 npx vitest run src/features/kureren --silent=false` viser hvor lang tid roboten bruker etter hvert valg.

## Forenklinger

Byen, Kari og Olav er oppdiktet. At folk visste lite om hverandre, er ekte. At vaktene står akkurat der du
var i går, er en spillregel. Det er ikke lagring, artikkellenke eller ferdig grafikk her.

## Prøv dette

1. Løp rett til trykkeriet. Du skal bli tatt.
2. Gå til Kari først, og kjenn på natt tre. Spill så igjen med bare gjemmestedene.
3. Bli oppdaget med vilje, løp rundt et hjørne og stå i et portrom.
