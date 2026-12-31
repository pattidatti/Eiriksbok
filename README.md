<p align="center">
  <a href="https://xn--lrmeg-sra.no/"><img src="public/delingsbilde.jpg" alt="LærMeg.no, lærebok på nett med artikler, filmer og spill" width="800"></a>
</p>

# LærMeg

**En gratis, norsk lærebok på nett for ungdomsskolen.** Elevene kan lese, se film, øve og spille seg gjennom norsk, samfunnskunnskap, historie, KRLE og musikk. Boken virker rett i nettleseren og er laget for Chromebook.

**[Åpne læreboken](https://xn--lrmeg-sra.no/)**

| | |
|---|---|
| ![Forsiden med søk, fag og snarveier](docs/bilder/forside.webp) | ![En artikkel om rikssamlingen](docs/bilder/artikkel.webp) |
| ![Spillsiden med Kjøpmannen og Eventyrmarka](docs/bilder/spill.webp) | ![Verdensatlaset med hendelser på kartet](docs/bilder/atlas.webp) |

## Dette finner du i boken

- **Over 700 artikler** skrevet for 14-åringer, med bilder, oppgaver og kilder.
- **Nesten 300 filmer**, fra korte klipp til hele serier om økonomi og matematikk.
- **Læringsstier** som tar eleven gjennom et helt tema, steg for steg.
- **Spill** der eleven driver handel i hansatiden, leder slag eller bygger katedraler, og over 200 mikrospill inne i artiklene.
- **Øving** med quiz, flashcards, kryssord, detektivsaker og tidsreiser.
- **Verdensatlas og tidslinje** som viser hvor og når ting skjedde.
- **Musikkstudio, gitarstudio og trommeskole** der eleven lager og spiller musikk selv.
- **Min læring**, der eleven ser fremgangen sin. Ingen konto trengs.

## For lærere

Alt er åpent, og elevene trenger ikke å logge inn. Oversikten over [kompetansemålene](https://xn--lrmeg-sra.no/oving/kompetansemal) viser hvilket innhold som passer til hvert mål i LK20. Noen av læringsstiene kan også vises som presentasjon i klassen.

Har du funnet en feil eller savner du noe? Bruk snakkeboblen øverst på siden.

## For utviklere

Boken er laget med React, TypeScript, Vite og Tailwind. Alt innhold er JSON-filer i `public/content/`, så en ny artikkel er en ny fil. Du trenger Node 22.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ferdig side i dist/
npm test
```

| Vil du vite mer om | Les |
|---|---|
| Hvordan alt henger sammen, i enkle ord | [Hvordan dette fungerer](docs/HVORDAN_DETTE_FUNGERER.md) |
| Artikler, tidslinje og begreper | [Innholdssystemet](docs/CONTENT_SYSTEM.md) |
| Læringsstier | [Læringssti v3](docs/LEARNING_PATH_V3.md) |
| Filmer | [Filmmotoren](storfilm/LESMEG.md) |
| 3D-spill | [Spillguiden](.agent/workflows/BUILD_GAME_GUIDE.md) |
| Regler for kode og språk | [CLAUDE.md](CLAUDE.md) |

Repoet og noen tekniske navn heter fortsatt `eiriksbok`, som var det gamle navnet på boken.
