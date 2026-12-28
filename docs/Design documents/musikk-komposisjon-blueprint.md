# Komposisjon - blueprint

> Status 2026-12-27: Eieren vil ha begge verktøyene. Planen er derfor bygget som et eget verktøy,
> Låtverksted (`/musikk/latverksted`, `src/features/music/latverksted/`). Komposisjon står urørt.
> To ting ble annerledes enn planen: låtene lagres på elevens maskin og deles med en lenke som
> inneholder hele låta (ingen database, men heller ikke samarbeid i sanntid), og gamle sanger fra
> Komposisjon åpnes bare der. Lagring som bilde er ikke med.

Status: forslag 2026-12-27, venter på eierens ja. Adresse: `/musikk/komposisjon`

## Målet
En elev uten noteforkunnskaper skal ha laget og hørt sin egen låt i løpet av fem minutter.
Kompetansemål: mus-10-4, 10-6 og 10-7 (skape musikk, utvikle ideer, bruke gehør og notasjon).

## Hva som er galt i dag
- Verktøyet lager ikke lyd. Eleven får aldri høre notene.
- Notene har ingen tonehøyde, så det går ikke an å lage en melodi.
- Instrumentknappene gjør ingenting.
- Akkorder følger notens nummer, ikke slaget. Med åttedeler eller halvnoter havner de feil.
- Ny sang er tomme takter uten noe å starte fra. Skriften er 9-10 px og nesten uten kontrast.

## Slik blir det
Sangen er en rad med deler (vers, refreng ...). Hver del har akkorder, melodi, komp og tekst.
Én stor spilleknapp, alltid synlig.

1. **Start med noe som låter.** Eleven velger stemning og stil, og får fire akkorder med komp.
2. **Akkorder.** Én rute per takt. Kort med akkordene som passer i tonearten, med lyd ved trykk.
3. **Komp.** Trommer, bass og piano slås av og på og høres med en gang.
4. **Melodi.** Rutenett: bortover er tid, oppover er toner i tonearten. Ingen toner blir sure.
   Akkordtonene er merket. Notelinja under skrives av seg selv.
5. **Tekst.** Ett felt under hver takt, som lyser i takt med sangen.
6. **Form.** Dra delene i rekkefølge, kopier og gjenta.

## Det som beholdes
Lagring på nett med lenke, flere som jobber samtidig, bilde av noteark, «Mine sanger».
Gamle sanger åpnes og spilles. Rytmen deres vises på én tone til eleven velger toner.

## Teknisk
- Samme datamodell, utvidet: `pitch` på notene finnes alt. Nye felt: `version`, `style`.
- Akkorder flyttes fra notenummer til slag når en gammel sang åpnes (`version` mangler).
- Lyd: utvid `backingTrackEngine` og bruk pianoet fra Gehørtrening.
- Avspilling følger `audibleTime` fra Rytmetrening.

## Byggetrinn
1. Hør sangen: avspilling, riktig plass til akkordene, komp. Prøves på kopier av sanger.
2. Nytt utseende: akkordkort, deler, start med stemning.
3. Melodirutenett med notelinje.
4. Tekst, lagring, deling og bilde. Prøves med to nettlesere samtidig.

Ferdig når en robot har laget, spilt, lagret og åpnet en sang, og eieren har hørt resultatet.
