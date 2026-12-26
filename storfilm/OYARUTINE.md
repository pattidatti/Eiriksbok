# Oppskriften på en episode av Øya

Øya er økonomikanalen: én sammenhengende fortelling fra ett menneske på en strand til en by med stat. Denne fila sier hva som er annerledes enn i `storfilm/FILMRUTINE.md`, som ellers gjelder. Der de er uenige, gjelder denne.

Les først: `docs/serier/oya.md` (planen, forbildene, stemmene), `docs/serier/oya/utseende.md`, `storfilm/FILMRUTINE.md`, `storfilm/LESMEG.md`, forrige episode i `storfilm/filmer/oya-*/` og `RAPPORT.md` der.

## 0. Hva er neste steg?

    git fetch origin main '+refs/heads/claude/oya-*:refs/remotes/origin/claude/oya-*' && git checkout -B arbeid origin/main

**Alt om en episode ligger på grenen `claude/oya-<navn>` til filmen er ute.** Mappa heter `storfilm/filmer/oya-<navn>`. Bruk aldri `claude/storfilm-...`: da tror artikkelkøen at det er en halvferdig artikkelfilm, og manuset blir lest inn med en gang du pusher.

Eieren stoler på manusene og rekker ikke å godkjenne alle (sagt 2026-12-26). **Du er kontrollen**, og neste episode venter ikke på et ja. En episode er ute når den står under «Ferdige episoder» i `docs/serier/oya.md` på `main`. Finn den siste episoden som har en gren, og gjør ett av disse:

1. **Filmen på grenen er ikke ferdig:** har grenen fått en push de siste åtte timene, holder en annen økt på, og du avslutter. Ellers gjør du den ferdig.
2. **Filmen er ferdig, eller ingen gren finnes:** begynn på neste episode i planen. Er forrige episode ikke i `main` ennå, starter du den nye grenen fra den forrige, så historien henger sammen.

Skriv manuset om minst én gang. Gå så gjennom det replikk for replikk mot kravene under, planen og kildene. Skriv `status: kontrollert av rutinen <dato>`, aldri at eieren har godkjent det, og lag filmen i samme økt.

**Filmen skal ut uten at eieren godkjenner den** (sagt 2026-12-26). Du er siste kontroll før elevene ser den. Følg punkt 6.

## 1. Manus

Ligger i `docs/serier/oya/manus/NN-<navn>.md`, med samme oppsett som `01-skipbruddet-v2.md`: tabellen `Hvem | Replikk | Det som skjer`, der **fet skrift** er ordet hendelsen skal treffe.

- Følg de seks stegene i «Slik er hver episode bygd opp». Begrepet kommer sent, når eleven alt har sett det skje.
- 440 til 540 ord. Ingen replikk over 25 ord. Nesten hver replikk har noe som **skjer**, ikke bare noe som sies.
- **Liv tenker høyt** og har omtrent en tredjedel av ordene: hva hun vil, hva hun tror, hva hun lærte. Hver replikk er på minst fem ord. Fortelleren setter scenen, sier det hun ikke kan vite, og forklarer begrepet. Liv forklarer aldri fag. Måkon skriker bare. Mønsteret er `docs/serier/oya/manus/01-skipbruddet-v2.md`.
- Bygg videre på forrige episode: det som er bygd, stjålet eller lært, er der fortsatt. Hakkene i pinnen teller det Liv har lært.
- Sier fortelleren noe bare noen økonomer mener, sier han det. Tall og historie skal ha kilde.
- Skriv nederst hva som spares til senere episoder. Hullet i papiret er alternativkostnad og hører til episode 3.

## 2. Stemme: ett opptak

`manus.json` som i `oya-skipbruddet`: `"serie": "oya"`, `"kilde": ""` (også når episoden har en artikkel, ellers får ikke artikkelen sin egen film), `"omtak": false`, og `stemmer` med **forteller = Algieba** og **liv = Autonoe**. Bruk regien ordrett.

- Hver regi begynner med `Norwegian`. Uten det ordet hørtes stemmen engelsk ut (prøvd 2026-12-26).
- Svært korte replikker gir rar tone. I første opptak hadde Liv seks korte, og eieren syntes hun hørtes litt rar ut. I andre opptak fikk hun femten lengre, og talegjenkjenningen fikk med seg nesten alt.
- Liv kan ha sin egen korte `regi` per replikk. Den skal si stemning, ikke fortelle historien.
- Kvoten er ti opptak i døgnet for hele Eiriksbok. En episode bruker ett. Ikke øk `"opptak"` uten at eieren har bedt om det.

Opptaket startes for hånd, og bare når manuset er ferdig kontrollert:

    gh api -X POST repos/pattidatti/eiriksbok/actions/workflows/storfilm-stemme.yml/dispatches -f ref=claude/oya-<navn> -f "inputs[film]=oya-<navn>"

Etter opptaket:

    python storfilm/motor/tidslinje.py storfilm/<film> <film>
    python storfilm/motor/hent_stemme.py <film> stemme.mp3
    python storfilm/motor/ordtid.py <film> stemme.mp3      # når hvert ord blir sagt, og hva som ble hørt
    python storfilm/motor/pust.py <film> 8:2.3,20:2.9      # pausene fra manuset
    python storfilm/motor/munn.py <film>                   # alltid etter pust.py

Les det `ordtid.py` hørte. Kommer det engelske ord, stopper du og spør eieren.

## 3. Bilde

Alt som går igjen, ligger i `storfilm/stiler/oya.js`: `folk()` med ledd, blikk og munn, `maakon()`, planker, fisk, tre, vind, sprut og papirkorn. Nye figurer legges der, ut fra `docs/serier/oya/skisser.cjs`.

- Hver hendelse festes til ordet med `W(replikk, 'ord')`, aldri til et tall. Da følger den med når pausene flyttes. Lyden bruker de samme ordene.
- Øya er ett sammenhengende sted, og kameraet flytter seg i det. Ingen harde klipp.
- Kameraet står stille i faste utsnitt og flytter seg sakte, som `FLYTT` i `oya-skipbruddet/film.js`. `hast(KP)` skal ikke gi et eneste varsel. Pass på at ingen figur blir stående halvveis utenfor bildet når kameraet hviler.
- Dette gikk galt første gang, så se etter det:
  - Måkon, greiner og steiner foran ansiktet til den som snakker.
  - Ting som står på vannlinja, blir skjult av bølgene foran.
  - Viktige ting havner så vidt utenfor bildet. Se på et ark med ett bilde for hvert **fet** ord.
  - Hendene er målt fra bakken. Når Liv sitter (`hip: 82`), må de rundt 80 lavere, ellers havner de foran ansiktet.
  - Fisk og annet som kommer opp av havet, tegnes før bølgene foran. Ikke lapp over med en egen bit hav.
  - For mye mørkt hav nederst i de vide bildene. Løft kameraet.
- Se på minst 60 bilder før du rendrer: `node storfilm/motor/render.mjs <film> bilder 1,2,3 --w 640 --kol 5 --ut ark.png`

## 4. Lyd

`oya-skipbruddet/lyd.py` er mønsteret. Livs lille melodi (`LIV`) går igjen i alle episoder, resten er nytt. Havet ligger under på øya og er borte i «hos oss»-scenen. Pulsen stopper i pausene.

## 5. Porter, miniatyr og rendring

Som i FILMRUTINE. Miniatyren viser én ting fra episoden stort, med to eller tre ord. Vent til ingen annen `Storfilm`-kjøring er i gang, og start for hånd:

    gh api -X POST repos/pattidatti/eiriksbok/actions/workflows/storfilm.yml/dispatches -f ref=claude/oya-<navn> -f "inputs[film]=oya-<navn>"

Porten «replikker der noe tydelig skjer» var rød i Skipbruddet (74 %, kravet er 85 %), og eieren godkjente filmen likevel. Rolig kamera er viktigst. Prøv å nå kravet med større hendelser, aldri med mer kamera, og si tallet til eieren.

## 6. Levering

- Film, miniatyr og `RAPPORT.md` ligger på grenen. Se hele videoen som et ark med ett bilde per replikk etter rendring, ikke bare før.
- **Filmen skal ligge på kanalsiden.** Skriv `"serie"`, `"episode"` (nummeret i planen) og `"beskrivelse"` (én eller to setninger til eleven) i `manus.json`. Når filmen er ferdig rendret, kjører du `node storfilm/motor/publiser.mjs <film>` på grenen. Den lager fila i `src/features/film/video/kanal/`, og filmen blir synlig for elevene når grenen er i `main`.
- Endrer du planen i `docs/serier/`, kjører du `node storfilm/motor/serier.mjs`, så siden viser den nye planen.
- Sett `status: ferdig film <dato>` i manusfila.
- Skriv hva du lærte i `RAPPORT.md`. Er lærdommen nyttig for alle episoder, skriver du den også her.

### Kontroll før filmen går ut

Se på den ferdige videoen, ikke bare bildene fra før rendringen: minst ett bilde per replikk, og flere tett i tett der noe regnes ut, flyttes eller skifter. Sammenlign med forrige godkjente film. Rett det du finner, og rendre på nytt. Filmen går **bare** ut når alt dette stemmer:

- Alle fakta, tall og tegn er riktige, både i det som sies og i det som vises.
- Hver replikk har bildet manuset lover, og ingen figur står i en scene den ikke hører til.
- Den som snakker, er i bildet. Ingen ansikter, skilt eller viktige ting er kuttet eller skjult.
- Lyd, stemme og teksting er på plass, og stemmen er norsk.
- Portene er grønne. Unntaket er de to for bevegelse, der rolig kamera er viktigst: minst 3 i bevegelse og minst 70 % av replikkene, omtrent som i filmene eieren har godkjent.

Stemmer ikke alt, og du ikke får rettet det, **legger du ikke ut filmen**. La den ligge på grenen, skriv i `RAPPORT.md` hva som mangler, og si det til eieren. En feil film hos elevene er verre enn en dag uten film. Et nytt stemmeopptak krever fortsatt ja fra eieren.

### Ut på nettsiden

Før filmen opp under «Ferdige episoder» (i matte: «Ferdige videoer») med dato og «kontrollert av rutinen». Flett inn `origin/main`, og sjekk med `git diff --stat origin/main` at du bare har endret det som hører til filmen. Push grenen, og lag en pull request:

    gh api repos/pattidatti/eiriksbok/pulls -f base=main -f head="claude/oya-<navn>" -f title="film: <Tittel> (Øya)" -f body="Spill av: https://bok.haaland.de/film/kanal/oya/oya-<navn>

    eiriksbok-daily-film"

Ordet `eiriksbok-daily-film` gjør at den går inn av seg selv når Lint er grønn. Sjekk etter et kvarter at den gjorde det (`gh api repos/pattidatti/eiriksbok/pulls/<nr> --jq .merged`), og rett det som eventuelt er rødt. Aldri `push --force`, og aldri push rett til `main`. Send så eieren lenka til filmen på nettsiden.
