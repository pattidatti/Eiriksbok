# Oppskriften på en video fra Mattebyen

Mattebyen er et oppslagsverk: én video per konsept, fra telling til R2, i samme by. Denne fila sier hva som er annerledes enn i `storfilm/OYARUTINE.md`, som ellers gjelder, også for grener, godkjenning, stemme, kamera og levering. Bytt `claude/oya-<navn>` med `claude/matte-<navn>`, og mappa med `storfilm/filmer/matte-<navn>`.

Les først: `docs/serier/mattebyen.md` (kartet), `storfilm/OYARUTINE.md`, `storfilm/FILMRUTINE.md` og forrige video i `storfilm/filmer/matte-*/`.

## Rekkefølgen

1. Er figurene og byen ikke godkjent av eieren ennå, tegner du dem først: ett bilde av Torget og ett av Selma og Gjert, med koden i `storfilm/stiler/matte.js`. Send bildene og spør. Ingen stemme før det er godkjent.
2. Så kommer «Første kjede» i kartet, i rekkefølge. Deretter spør du eieren hvilken bydel som er neste.

En video er ferdig når den står under «Ferdige videoer» i kartet.

## Manus

- Følg de seks stegene i «Slik er hver video bygd opp». Mønsteret er `docs/serier/mattebyen/manus/T16-hva-er-en-brok.md`.
- **Se hvorfor før formelen.** Ingen formel eller regel kommer før eleven har sett i bildet hvorfor den virker.
- **Selma** spør, prøver og gjør feilen det er lett å gjøre. Hun finner ut av den selv, og har rundt en tredjedel av ordene. **Gjert** bygger og måler, men sier aldri noe. Fortelleren setter navn på ting.
- 400 til 480 ord. Et oppslag skal være kort, men 400 er grensen i kontrollen.
- Én video, ett konsept. Bruk bare det som står under «Kunne først» i kartet.
- Slutt med en oppgave, minst fire sekunder pause, og fasit.
- Tall og tegn skrives slik de skal sies i `uttale`: «tre firedeler», ikke «3/4».
- Språket følger trinnet: R2-eleven tåler flere fagord enn femteklassingen.

## Alt skal være riktig

Eieren er ikke mattelærer og kan ikke være kontrollen.

- Skriv «Kontrollregning» nederst i manuset, med hvert tall og hver påstand i videoen.
- Regn ut alt med kode (`python3` med `fractions` eller `sympy`), ikke i hodet, og skriv i `RAPPORT.md` hva du kjørte.
- Tegn deler, vinkler og grafer ut fra tallene, aldri på øyemål. En tredel skal være nøyaktig en tredel av bredden.
- Se på bildet for hver utregning etter rendring, og les av tallene en gang til.
- Er du i tvil om en regel eller når den gjelder, sier du det til eieren.
