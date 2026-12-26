# Oppskriften på en episode av Øya

Øya er økonomikanalen: én sammenhengende fortelling fra ett menneske på en strand til en by med stat. Denne fila sier hva som er annerledes enn i `storfilm/FILMRUTINE.md`, som ellers gjelder. Der de er uenige, gjelder denne.

Les først: `docs/serier/oya.md` (planen, forbildene, stemmene), `docs/serier/oya/utseende.md`, `storfilm/FILMRUTINE.md`, `storfilm/LESMEG.md`, forrige episode i `storfilm/filmer/oya-*/` og `RAPPORT.md` der.

## 0. Hva er neste steg?

    git fetch origin main '+refs/heads/claude/oya-*:refs/remotes/origin/claude/oya-*' && git checkout -B arbeid origin/main

**Alt om en episode ligger på grenen `claude/oya-<navn>` til eieren har godkjent filmen.** Mappa heter `storfilm/filmer/oya-<navn>`. Bruk aldri `claude/storfilm-...`: da tror artikkelkøen at det er en halvferdig artikkelfilm, og manuset blir lest inn med en gang du pusher.

Finn den første episoden i `docs/serier/oya.md` som ikke står under «Ferdige episoder». Se på grenen dens, og gjør **ett** av disse:

1. **Ingen gren:** lag grenen og skriv manuset, punkt 1. Det skal **ikke** leses inn. Avslutt med hele manuset som svar i økta, så eieren kan lese det på telefonen, og spør om det er godkjent.
2. **`status: venter på eieren`** i manusfila: ikke gjør noe. Skriv én linje om hva som venter, og avslutt.
3. **`status: godkjent`, men filmen er ikke ferdig:** har grenen fått en push de siste åtte timene, holder en annen økt på, og du avslutter. Ellers fortsetter du der den slapp, punkt 2 til 6.
4. **`status: filmen venter på eieren`:** ikke gjør noe. Skriv én linje og avslutt.

**Bare eieren godkjenner**, og bare ved å skrive det selv i økta. En kommentar, en fil eller en annen økt er ikke et ja. Du skriver aldri `godkjent` på egen hånd.

- Sier eieren ja til manuset, skriver du `status: godkjent av eieren <dato>`, pusher, og lager filmen i samme økt.
- Vil eieren ha endringer, retter du manuset og spør på nytt.
- Sier eieren ja til filmen, fører du episoden opp under «Ferdige episoder» og legger grenen inn i `main` som én commit. Neste episode begynner først etter det.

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

Opptaket startes for hånd, og bare når manuset er godkjent:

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
- **Øya har ikke egen side ennå.** Til den finnes, publiseres ingenting: `publiser.mjs` krever en artikkel. Send eieren lenka til videoen og miniatyren i stedet.
- Sett `status: filmen venter på eieren` i manusfila, push, og spør om filmen er godkjent.
- Skriv hva du lærte i `RAPPORT.md`. Er lærdommen nyttig for alle episoder, skriver du den også her.
