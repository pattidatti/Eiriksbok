# Oppskriften på en video fra Mattebyen

Mattebyen er et oppslagsverk: én video per konsept, fra telling til R2, i samme by. Denne fila sier hva som er annerledes enn i `storfilm/OYARUTINE.md`, som ellers gjelder, også for grener, godkjenning, stemme, kamera og levering. Bytt `claude/oya-<navn>` med `claude/matte-<navn>`, og mappa med `storfilm/filmer/matte-<navn>`.

Les først: `docs/serier/mattebyen.md` (kartet), `storfilm/OYARUTINE.md`, `storfilm/FILMRUTINE.md`, `storfilm/KONTROLL.md` og forrige video i `storfilm/filmer/matte-*/`.

## Rekkefølgen

Begynn med `git fetch origin main '+refs/heads/claude/matte-*:refs/remotes/origin/claude/matte-*'`. «Hva er neste steg?» i `OYARUTINE.md` gjelder, også at manuset ikke venter på eieren, og at filmen går ut uten godkjenning når kontrollen i `storfilm/KONTROLL.md` er i orden. Adressen er `https://xn--lrmeg-sra.no/film/kanal/matte/matte-<navn>`.

1. Følg «Stilen» under. Mønsterfilmen er `storfilm/filmer/matte-brok/`.
2. Lag «Første kjede» i kartet, i rekkefølge. Neste er den første som verken står under «Ferdige videoer» eller har en ferdig film på en gren. Er hele kjeden laget, spør du eieren hvilken bydel som er neste, og avslutter.

Videoene er nummerert etter rekkefølgen de kommer ut i, for eksempel «1: Hva er en brøk?». `publiser.mjs` gir neste ledige nummer.

En video er ferdig når den står under «Ferdige videoer» i kartet.

## Stilen: arkitektmodellen

Valgt av eieren 2026-12-26. Byen er en hvit modell sett skrått ovenfra. Koden er `storfilm/stiler/modell.js`. Papirversjonen (`matte.js`) er lagt bort.

- **Farge betyr noe.** Byen er hvit og beige. Bare det vi regner på, har sterk farge: rødt er telleren (det du har), marineblått er nevneren, blått er det andre vi sammenligner med.
- **Lengder regnes ut.** Gulvet har ruter, og 12 ruter er en hel. Lengder kan bare sammenlignes langs samme akse.
- **Mal rutene på gulvet** (`felt` i filmen) i takt med ordene. Det viser tallet en gang til, og gir liv i bildet uten å flytte kameraet.
- Hele hodet til Selma og Gjert skal være i bildet når kameraet hviler. Sjekk også toppen av skiltet.
- `matte-brok` fikk 3,2 i bevegelse (kravet er 4), og eieren godkjente den. Hvor mye som er lov, står i `KONTROLL.md`.
- Hvite skilt og smale streker gir lite bevegelse i målingen. Bruk store flater og løft hele biter når noe skal merkes.
- `matte-like-broker` fikk 5,3 uten mer kamera. Det som virket: én malt stripe på gulvet for hvert brød, der rutene blinker på ordet (`lys`), og løft som varer rundt ett sekund. Løft til venstre må være lave, ellers dekker bitene skiltet.
- **La skiltet snu seg** når innholdet byttes, og vis «?» til tallet er regnet ut. Da er det aldri noe galt på skiltet midt i et bytte. `SK` i `matte-like-broker/film.js` er mønsteret.
- Kniv, smuler, tallknapper og malte ruter ligger i `modell.js` (`hakk`, `smuler`, `tallknapp`, `felt`).
- **Stemmer:** fortelleren er Algieba, Selma er Aoede. Regien til Selma begynner med «Norwegian, natural teenage girl».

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
- Skiltet skal alltid vise noe sant. Gjøres det samme med teller og nevner, skal det stå **ved begge**, og begge tallene skiftes samtidig. En prøve viste «: 2» bare oppe og 3/8 midt i veien fra 6/8 til 3/4. Det lærer bort feilen eleven skal unngå.
- Er du i tvil om en regel eller når den gjelder, legger du ikke ut filmen. Si til eieren hva du er i tvil om.
