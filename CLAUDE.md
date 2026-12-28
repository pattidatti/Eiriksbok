# CLAUDE.md — Gravity Eiriksbok

This file provides guidance for AI assistants working on this codebase.

---

## Project Overview

**Gravity Eiriksbok** is a Norwegian digital textbook (lærebok) for middle/high school students, deployed at https://bok.haaland.de/. It covers _Historie_ (History), _Norsk_ (Norwegian Language), _KRLE_ (Religion & Ethics), _Samfunnskunnskap_ (Social Studies), and _Musikk_ (Music) through immersive, interactive lessons.

The core philosophy: content is _architected_ before it is _built_. A Blueprint defines a topic's soul, narrative arc, and visual identity before any JSON or code is written.

---

## Språklige krav til innhold

Alt innhold i Eiriksbok skal være forståelig for en gjennomsnittlig 14-åring.

- Bruk enkle, direkte setninger. Velg det korteste ordet som gir riktig mening.
- Unngå faglige og akademiske uttrykk når et hverdagslig ord dekker det samme.
- Hvis et fremmedord eller fagbegrep må brukes, forklar det når det introduseres.
- Skriv aktivt ("Harald samlet Norge") fremfor passivt ("Norge ble samlet av Harald").
- Bruk alltid korrekte norske tegn: **å, ø, æ** - aldri aa, oe, ae som erstatning.
- Test deg selv: Ville en 14-åring forstått dette uten hjelp? Hvis ikke - skriv om.

### Skriv for 14-åringen, ikke for kollegaen din

Den vanligste svakheten i tekstene våre er ikke faktafeil, men voksen essayist-stemme: korte,
tettpakkede setninger som høres skarpe ut for en voksen, men som ikke gir eleven noe bilde.
Fire feiltyper går igjen:

1. **Fortettet metafor uten dekning.** «Men døden eier tradisjonen.» «En plikt bytter eier.»
   «Sikhismen bruker samme grep rundt noe annet.» Eleven må gjette hva som faktisk skjer.
   Skriv hva som skjer i klartekst først. Bildet kan komme etterpå, men bare hvis det gjør
   noe klarere.
2. **Fremmedord der hverdagsordet holder.** motsats, resitere, nøktern, obligatorisk,
   ensartet, forpliktet, tilskrives, opphav, praksis, forestilling. Velg det korteste ordet
   som gir riktig mening.
3. **Fagbegrep uten forklaring i samme setning.** Skriver du samskara, minjan, qibla,
   kremasjon, sakrament eller besegling, må forklaringen stå der og da - ikke i en ordliste
   eleven ikke åpner.
4. **Abstrakt substantiv der en handling hører hjemme.** «Det religiøse innslaget er kort»
   → «selve seremonien er kort». «Riten ble regnet som nødvendig for de tre øverste
   varna-gruppene» → «bare gutter fra de tre øverste lagene i samfunnet fikk lov».

Testen: les setningen høyt og spør _hva ser en 14-åring for seg her?_ Får du ikke et bilde,
skriv om. En setning som er upresis men forstått, slår en setning som er elegant men ubrukelig.

---

## Tech Stack

| Layer               | Technology                                                                          |
| ------------------- | ----------------------------------------------------------------------------------- |
| Framework           | React 19                                                                            |
| Build tool          | Vite 5                                                                              |
| Language            | TypeScript 5.9                                                                      |
| Styling             | Tailwind CSS v4 (utility-first, no dark mode). Temaet bor i `src/styles/tema.css`   |
| Animations          | Framer Motion 12                                                                    |
| State               | Zustand 5                                                                           |
| Routing             | React Router v6 (browser router, lazy-loaded pages)                                 |
| Data fetching       | TanStack React Query 5                                                              |
| Backend/Realtime    | Firebase 12 (Firestore, Realtime DB — for Quiz Battle & feedback)                   |
| CMS                 | Ingen. Innhold redigeres direkte som JSON under `public/content/` og `public/data/` |
| 3D (artikler)       | React Three Fiber + Drei                                                            |
| 3D (mini-spill)     | Raw Three.js (imperativ, ingen R3F)                                                 |
| Fysikk (mini-spill) | Rapier3D (`@dimforge/rapier3d-compat`, WASM, lazy-lastet)                           |
| Charts              | Chart.js + react-chartjs-2                                                          |
| Maps                | d3-geo + topojson-client                                                            |
| Drag-and-drop       | @dnd-kit                                                                            |
| Audio               | Tone.js                                                                             |
| Search              | Fuse.js                                                                             |
| PWA                 | vite-plugin-pwa (autoUpdate, selfDestroying SW)                                     |

---

## Repository Structure

```
/
├── public/
│   ├── content/               # All article JSON files (the "database")
│   │   ├── manifest.json      # App skeleton: Subjects → Topics → Lessons
│   │   ├── global-timeline.json  # Single source of truth for all timeline events
│   │   ├── historie/          # History subject folder
│   │   ├── norsk/             # Norwegian subject folder
│   │   ├── krle/              # KRLE subject folder
│   │   ├── samfunnskunnskap/  # Social Studies subject folder
│   │   ├── musikk/            # Music subject folder
│   │   ├── interactive/       # Detective cases and other interactive content data
│   │   ├── scenarios/         # Time-travel scenario JSON files
│   │   ├── kompetansemal/     # Curriculum competence-goal mappings
│   │   ├── people/            # Person gallery data
│   │   ├── concepts/          # Flashcard concept JSON (redigeres direkte)
│   │   └── config/            # Misc content configuration
│   ├── data/
│   │   ├── concepts.json      # Auto-generated flashcard concept database
│   │   ├── glossary.json      # Auto-generated glossary
│   │   ├── religion/          # Per-religion JSON data (7-dimension model)
│   │   └── philosophy/        # Per-philosopher JSON data
│   └── images/                # Static images organized by topic
├── src/
│   ├── App.tsx                # Root component: router setup, context providers
│   ├── routes.ts              # Centralized lazy-load route factories
│   ├── pages/                 # Top-level page components
│   ├── components/
│   │   ├── ComponentRegistry.tsx  # Maps component names to React components (used by JSON content)
│   │   ├── content/interactive/   # 60+ interactive learning components
│   │   ├── games/             # Mini-game components
│   │   ├── ui/                # Generic UI primitives
│   │   └── ...                # Layout, navigation, modals
│   ├── features/
│   │   ├── music/             # Music subject feature module
│   │   ├── infrastruktur/     # Infrastruktur-Atlas (samfunnskunnskap)
│   │   ├── feltherren/        # Feltherren - strategispill på 2D-kart, i fullskjerm. Ren simulering (sim.ts, ki.ts) med balansetester
│   │   └── rpg/               # Minnevokteren - 2D-rollespill (Phaser, prosedyral grafikk). Se features/rpg/README.md
│   ├── games/
│   │   ├── engine/            # Mini-spillmotor (Three.js + Rapier3D). Underkataloger: systems/, builders/, declarative/, dsl/, prefabs/, shaders/, settings/, utils/. API + fallgruver: BUILD_GAME_GUIDE.md
│   │   ├── demo-world/        # Lysalvendalen — referanse-showcase for alle motor-features
│   │   ├── watt-lab/          # James Watt-spill (ett-rom)
│   │   ├── lindisfarne-793/   # Vikingraid (fler-fase utendørs)
│   │   ├── caesar-ides/       # Idene mars — Roma-scenario
│   │   ├── skjoldborg/        # Slaget ved Stamford Bridge — skjoldborg-scenario
│   │   ├── ford-factory/      # Ford-fabrikken — samlebånd og industrialisering
│   │   ├── oljeplattform/     # Norsk oljeeventyr — plattform-scenario
│   │   ├── blueprint-quest/   # Designsystem-demo for engine
│   │   ├── chrono-glider/     # R3F-basert (eldre arkitektur)
│   │   ├── concept-snake/     # Konseptslange (eldre)
│   │   ├── word-sorter/       # Ordsortering (eldre)
│   │   └── GameRegistry.ts    # Eldre spill-registry (ikke brukt av engine-systemet)
│   ├── hooks/                 # Custom React hooks
│   ├── context/               # React context providers (GlossaryContext, LayoutContext)
│   ├── stores/                # Zustand stores
│   ├── data/                  # TypeScript data files (glossary.ts, textLibraryData.ts, etc.)
│   ├── types/                 # Shared TypeScript types
│   └── utils/                 # Utility functions
├── scripts/                   # Node.js build/maintenance scripts
├── docs/                      # Documentation and design blueprints
│   ├── Design documents/      # Topic blueprints ([topic]-blueprint.md)
│   └── THE_ARCHITECTS_HANDBOOK.md
├── .agent/workflows/          # AI agent workflow definitions
│   ├── LEARNING_PATH_GUIDE.md # Guide for creating learning paths
│   ├── BUILD_GAME_GUIDE.md    # Guide for 3D-mini-spillmotoren
│   ├── plan_topic.md / build_topic.md
│   ├── plan_article.md / plan_krle_article.md
│   ├── plan_scenario.md / build_scenario.md
│   ├── plan_learning_path.md / build_learning_path.md
│   ├── plan_minigame.md / build_interactive.md
│   └── ...                    # Flere arkitekt-/byggemodul-workflows
└── Ideer/                     # Planning/ideas documents (Norwegian)
```

---

## Development Commands

```bash
npm install            # Install dependencies
npm run dev            # Start dev server at localhost:5173 (auto-runs scan:content first)
npm run build          # Production build (gen-version + scan:content + optimize-images + tsc -b + vite build + copy-404.js)
npm run lint           # ESLint check
npm run preview        # Preview production build
npm run scan:content   # Regenerate content-index.json + sync manifest dates
npm run scan:concepts  # Scan articles for potential new flashcard concepts
npm run optimize-images # Optimaliser WebP under public/ (kjøres automatisk i build; --tving for å presse på nytt)
npm run gen-version    # Write public/version.json (epoch timestamp; brukt av PWA-update-prompt)
```

> After `git pull`, always run `npm install` if `package.json` changed.

---

## URL Structure / Routing

The app uses a manifest-driven routing system:

```
/                               Landing page
/sok                            Search
/:subjectId                     Subject page (e.g. /historie)
/:subjectId/:topicId            Topic page (e.g. /historie/vikingtiden)
/:subjectId/:topicId/:lessonId  Lesson page (e.g. /historie/vikingtiden/rikssamlingen)
/:subjectId/:topicId/:subTopicId/:lessonId  Nested lesson

/norsk/bibliotek                Text library
/norsk/bibliotek/:textId        Text reader
/norsk/virkemidler/desk         Virkemiddel-verksted (skrivebord-layout)
/norsk/ordklasser/sortering     Ordklassesortering (drag-and-drop)
/tidslinje                      Global timeline
/atlas                          Verdensatlas (fullskjerms kart-tidslinje)
/laeringsstier                  Learning paths hub
/min-laering                    «Min læring» - elevdashboard (XP, streak, badges, fag-mestring, synk-kode)
/persongalleri                  Person gallery
/persongalleri/:slug            Person gallery - enkeltperson
/colonization                   Kolonisering-kart (verdenshistorie)
/infrastruktur-atlas            Infrastruktur-Atlas (samfunnskunnskap)
/himmel                         Stjernehimmelen
/samfunnskunnskap/okonomi/verden  Økonomi i verden (kartvisning)

/spill                          Spill-siden: Kjøpmannen og Feltherren øverst, så et utvalg (`src/data/games.ts`)

/mikrospill                     Mikrospill-galleri (lette inline-spill)
/mikrospill/:gameId             Enkelt mikrospill (brukes også av MicroGame-komponenten)

/musikk/komposisjon             Komposisjonsverktøy (notesett)
/musikk/studio                  Studio (DAW: rutenett, tidslinje, bibliotek, effekter, opptak). Egen lydmotor uten Tone.js i features/music/studio/. Nye lyder i sounds.ts, beats i beats.ts, trommelydene i drumSounds.ts, effekter i devices.ts + effects.ts. Bølgesynthen (dubstep/neuro): synth.ts, wavetables.ts, synthVoice.ts, SynthView.tsx. Hintene for nye brukere: hints.ts og Tips.tsx. De ferdige låtene: songs*.ts, skrevet i notespråket i songKit.ts (én takt = 16 ruter). Mobil og Fold: screen.ts velger oppsett (bred, fold, mobil, liggende), touch.ts har fingerbevegelsene (hold inne = høyreklikk/løft), MobileBar/MobileNav/TouchKeys er egne flater
/musikk/oving/rytme             Rytmetrening (Rhythm Tapper)
/musikk/oving/gehortrening      Gehørtrening
/musikk/gitarstudio             Gitarstudio

/oving                          Practice hub
/oving/dagens-okt               Dagens økt (daglig repetisjon)
/oving/loype                    Kunnskapsløypa
/oving/flashcards               Flashcards (alias /flashcards)
/oving/quiz                     Quiz (alias /quiz)
/oving/chrono                   Chrono card game
/oving/chrono-glider            Chrono Glider (R3F)
/oving/konsept-snake            Konseptslange (norsk-spill)
/oving/retorikk                 Retorikk-spill
/oving/hengemann                Hengemann (ordgjetting)
/oving/kryssord                 Kryssord (begreps- og persondrevet, m/ «det du har lest»-modus)
/oving/hansaen                  Kjøpmannen (hansaspillet: byer og handelsruter, `src/games/nettverk/README.md`)
/oving/kjedereaksjonen          Kjedereaksjonen (2D-sidescroller om årsak og virkning)
/oving/virkemidler              Virkemiddel-verkstedet
/oving/detektiv                 Detektiv-hub
/oving/detektiv/:caseId         Detective case
/oving/etikk                    Ethics experiment
/oving/tidsreise                Tidsreise-hub
/oving/tidsreise/:scenarioId    Time travel scenario
/oving/spill                    Mini-spill galleri (historiske 3D-spill)
/oving/spill/:gameId            Enkelt mini-spill (f.eks. /oving/spill/watt-lab)
/oving/rpg                      Minnevokteren — 2D-rollespill i sanntid (Phaser)
/oving/feltherren               Feltherren - strategispill i fullskjerm: korte øvelser, så ekte slag (sanntid med pause)
/oving/kureren                  Kureren - snikespill fra okkupasjonstida: åtte øvelser, så tre netter
/oving/byggmesteren             Byggmesteren - fysikkspill om å bygge i stein: byggeskole, så bru, hall og kirke
/oving/kompetansemal            Kompetansemål-oversikt

/quiz-battle                    Multiplayer quiz lobby
/quiz-battle/host/:pin          Host-skjerm (admin-guarded)
/quiz-battle/play/:pin          Spiller-klient
/quiz-battle/admin-999          Quiz-admin (admin-guarded)

/krle/sammenlign                Religion comparison
/krle/sammenlign/tema/:tag      Topic comparison på tvers av religioner
/krle/religion/:religionId      Religion-detaljside (7-dimensjons-modell)
/krle/religionsrommet           Religionsrommet - hub med linser, temaer og innholdskart
/krle/filosofi/odyssey          Philosophy odyssey
/krle/filosofi/sammenlign       Philosophy comparison

/historie/vikingtiden/detektiv  Vikingtid-detektivsak (snarvei)

/admin                          Admin dashboard (guarded)
/admin/stats                    Bruksstatistikk
/admin/design                   Farger, skrift og byggeklosser
/admin/inventory                Innholdsinventar
/admin/links                    Lenkesjekk
/admin/scanner                  Innholdsskanner

/film/:subjectId/:topicId/:lessonId                Artikkelfilm. Nye filmer er ferdig video (`storfilm/`, spilles fra Cloudflare R2); de eldre tegnes i nettleseren (se build_film.md)
                                                   Finnes begge, vises videoen. Eldre filmer har innspilt stemme (`scripts/film-lyd/`)
/:subjectId/:topicId/present/:lessonId             Presentasjonsmodus for leksjon
/:subjectId/:topicId/present/:lessonId/projector   Presentasjon — projektor-view
```

---

## Content Architecture (JSON-Driven)

### manifest.json

The skeleton of the entire app. **Always update this when adding new content.**

```json
{
    "subjects": [
        {
            "id": "historie",
            "title": "Historie",
            "topics": [
                {
                    "id": "vikingtiden",
                    "title": "Vikingtiden",
                    "tools": [
                        {
                            "id": "vikingtiden-sti",
                            "title": "Læringssti: Vikingtiden",
                            "description": "...",
                            "link": "/historie/vikingtiden/vikingtiden-sti",
                            "icon": "map"
                        }
                    ],
                    "lessons": [
                        {
                            "id": "rikssamlingen",
                            "title": "Rikssamlingen",
                            "description": "...",
                            "image": "/images/...",
                            "tags": ["norge", "kongemakt"],
                            "createdDate": "2024-01-01T00:00:00Z"
                        }
                    ]
                }
            ]
        }
    ]
}
```

- Learning paths go under `tools`, **not** `lessons`
- Et nytt emne må også inn i `topicGroups` på faget. Det er gruppene i sidemenyen på fagsiden, og de
  bestemmer rekkefølgen på emnene. Glemmer du det, havner emnet under «Flere emner».
- `image` på faget er banneret på fagsiden, og `image` på emnet er banneret på emnesiden
- Stier i `tools` vises som «Læringssti» på emnesiden, andre verktøy som knapper under «Mer om emnet»
- Tags must be consistent across articles and the global timeline

### Article JSON Files

Location: `public/content/[subjectId]/[topicId]/[lessonId].json`

```json
{
  "id": "rikssamlingen",
  "title": "Rikssamlingen",
  "layout": "rich",
  "year": "872",
  "category": "Norge",
  "readTime": "8 min lesning",
  "heroImage": "/images/vikingtiden/rikssamlingen-hero.webp",
  "details": ["Nøkkelpunkt 1", "Nøkkelpunkt 2"],
  "externalUrl": "https://snl.no/rikssamlingen",
  "content": [
    { "type": "text", "content": "Første avsnitt..." },
    { "type": "header", "text": "Seksjonstittel" },
    { "type": "text", "content": "Tekst under seksjon..." },
    { "type": "list", "items": ["Punkt 1", "Punkt 2"] },
    { "type": "component", "name": "ScenarioRoleplay", "props": { ... } }
  ],
  "timeline": []
}
```

**Critical rules for article content:**

- `content` array must be **flat** — no nested `section` blocks. Use `header` blocks for sections.
- **Never use bold text** (`**word**`) inside `text` blocks. The concepts system handles term highlighting.
- **Never use markdown lists** (`- item`) inside `text` blocks. Use `{ "type": "list", "items": [...] }`.
- `"layout": "rich"` activates the immersive sidebar with timeline, maps, and TOC.
- Sidebaren viser «Sist oppdatert» i klartekst. Datoen hentes automatisk fra `lastUpdated`
  i `manifest.json` (satt av `scripts/sync-manifest-dates.js` ut fra git-historikken).
  Tidssensitive artikler bør i tillegg ha `"factChecked": "2026-07-24"` på toppnivå — da
  vises også en «Faktasjekket»-linje. Git-datoen sier når fila sist ble rørt;
  `factChecked` sier når et menneske sist kontrollerte at innholdet stemmer.
- `timeline` array should always be `[]` — all events go in `global-timeline.json`.
- `TimelineComponent` inside articles must always have `compact: true` in props.

### Article Layouts

| Layout        | Trigger                                 | Sidebar                                                                          |
| ------------- | --------------------------------------- | -------------------------------------------------------------------------------- |
| Standard      | Default                                 | `LessonSidebar` (concepts, quotes, links)                                        |
| Rich          | `"layout": "rich"`                      | `RichSidebar`: innhold, kort fortalt, læringssti, les også, tidslinje, nøkkelord |
| Norsk Rich    | `"layout": "rich"` + `subject: "norsk"` | Genre info + related links                                                       |
| Text Reader   | Route `/norsk/bibliotek/:textId`        | None (focus mode)                                                                |
| Learning Path | `"layout": "learning-path"`             | Path steps navigator                                                             |

### Global Timeline

File: `public/content/global-timeline.json`

```json
{
    "id": "event-id",
    "title": "Tittel",
    "description": "Beskrivelse",
    "startDate": 872,
    "endDate": 872,
    "displayDate": "872",
    "type": "event",
    "subjectId": "historie",
    "topicId": "vikingtiden",
    "link": "/historie/vikingtiden/rikssamlingen",
    "tags": ["norge", "kongemakt"]
}
```

Edit this file directly. Never store events in individual article JSON files.

---

## Verdensatlas (`/atlas`)

Et fullskjerms verdenskart der eleven scrubber/spiller av en tidslinje og ser **hvor**
historien skjer. Bygger på de samme `global-timeline.json`-eventene som `/tidslinje`, men
plasserer dem geografisk. Hovedmål: elev-utforskning (Chromebook 1366×768 baseline).

**Slik fungerer det:**

1. **Sted-ordbok** — `scripts/data/place-coordinates.json` mapper geografiske tags
   (`norge`, `roma`, `romerriket`, `athen` …) til `{ lat, lng, label, kind, countryId }`.
   `kind` ∈ `by | land | imperium | region`. `countryId` = ISO 3166-1 numerisk (= world-atlas
   `geo.id`) og brukes for land-klikk. Fila genereres av `scripts/generate-place-coordinates.js`
   (kjøres i `scan:content`) fra en innebygd, kuratert gazetteer. Tags den ikke kjenner havner
   i `_unmapped` for manuell vask. Sett `"source": "manual"` på en place for å beskytte den mot
   regenerering. **Aliases** (f.eks. `midtosten`→`midtøsten`, `USA`→`usa`) normaliserer tag-rot.

2. **Geo-beriking av events** — `scripts/generate-timeline.js` stempler hvert event med
   `lat/lng`, `placeLabel`, `placeCountryId` og `geoConfidence`. Mest presise tag vinner
   (`by` > `land`/`imperium` > `region`). Events uten geo-tag faller tilbake til fag
   (`subjectFallback`, f.eks. `norsk`→Norge) og merkes `geoConfidence: 'guess'`. Events uten
   noe treff får ingen koordinat og vises ikke på kartet.

3. **Kartet** (`src/components/atlas/AtlasWorldMap.tsx`) — `d3-geo` (`geoNaturalEarth1`) med
   verdensgeometri lastet **lokalt** fra `public/data/world/countries-110m.json` (aldri CDN —
   unngår blank skjerm på ustabilt klasseromsnett). Land fargelegges som et **aktivitets-
   heatmap** (hvor mye innhold er aktivt i tidsvinduet). Hendelser vises som klyngede pins med
   **akkumuler + fade**: alt som har skjedd blir liggende, eldre dempes mens nåtid lyser. Fade
   måles i piksler langs `timelineLayout.ts` (`yearToX`), ikke i år.

4. **Land-klikk** → `AtlasEventPanel.tsx` lister alle events med matchende `placeCountryId`,
   deduplisert på lenke, med lenke til artikkelen. Pin-klikk gjør det samme for klyngens events.

**Filer:** `src/pages/AtlasPage.tsx` (orkestrering + avspillingsløkke), `src/components/atlas/`
(`AtlasWorldMap`, `AtlasTimeline`, `AtlasEventPanel`, `atlasFade.ts`, `useAtlasWorld.ts`).
Ruten er full-bredde via `FULL_WIDTH_PATHS` i `src/context/LayoutContext.tsx`.

**Utvide dekningen:** legg nye steder i gazetteeren i `generate-place-coordinates.js` (ikke
direkte i JSON-en med mindre `source: "manual"`), kjør `npm run scan:content`, og sjekk at
`_unmapped` krymper. MVP kuraterer Historie-tags grundig; andre fag berikes automatisk og
finpusses ved behov.

---

## Component System (ComponentRegistry)

Interactive components in articles are referenced by string name in JSON and resolved at runtime via `src/components/ComponentRegistry.tsx`.

**To add a new interactive component:**

1. Create the component in `src/components/content/interactive/`
2. Add a lazy import and entry to `componentRegistry` in `ComponentRegistry.tsx`
3. Bruk det felles skallet: `oppgave` ytterst, `oppgave-topp` med `oppgave-tittel` og `oppgave-under`
   (ligger i `src/styles/tema.css`, vises på `/admin/design`). Ingen egen ramme, skygge eller gradient.
   Hovedknappen er `bg-blekk text-white rounded-full`.
4. Reference in JSON: `{ "type": "component", "name": "MyComponent", "props": { ... } }`

### Available Interactive Components (selection)

| Name                | Purpose                                                                                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ScenarioRoleplay`  | Branching choice scenarios                                                                                                                                                                                                                 |
| `PackTheBag`        | Resource management puzzles                                                                                                                                                                                                                |
| `DebateSimulator`   | Argumentation practice                                                                                                                                                                                                                     |
| `DragDropTimeline`  | Event ordering                                                                                                                                                                                                                             |
| `BiasLens`          | Perspective/source criticism                                                                                                                                                                                                               |
| `MapCarousel`       | Historical map lightbox                                                                                                                                                                                                                    |
| `Quiz`              | Inline quizzes                                                                                                                                                                                                                             |
| `Oppgaver`          | Felles oppgavesett nederst i artikkelen (Bloom-trapp: Forstå/Reflekter/Gå videre) med "kopier oppgaver"-knapp — plasseres rett før Quiz                                                                                                    |
| `TimelineComponent` | Compact inline timeline                                                                                                                                                                                                                    |
| `FactBox`           | Info callout box                                                                                                                                                                                                                           |
| `QuoteBlock`        | Styled quote                                                                                                                                                                                                                               |
| `Kildeliste`        | Kollapsbar APA-kildeliste (`props.sources`: array av ferdigformaterte APA-strenger, støtter `*kursiv*` og `[tekst](url)`) - plasseres rett før Oppgaver; vises alltid før «Jobb med stoffet» (rendreren flytter den fram om den står sist) |
| `Gallery`           | Image gallery                                                                                                                                                                                                                              |
| `GlossaryTooltip`   | Concept tooltip                                                                                                                                                                                                                            |
| `HanseaticTradeMap` | Hansa-handelsrutekart med byer/varer                                                                                                                                                                                                       |
| `CableBreakSim`     | Simulering av kabelbrudd (infrastruktur-atlas)                                                                                                                                                                                             |
| `PropagandaDecoder` | Avkode propagandaplakater (etterkrigstid)                                                                                                                                                                                                  |
| `NuclearSimulator`  | Kjernevåpen-yield-simulator                                                                                                                                                                                                                |
| `MicroGame`         | Embed et lett mikrospill inline (`props.gameId`, se `.agent/workflows/build_microgame.md`)                                                                                                                                                 |

Full list in `src/components/ComponentRegistry.tsx`.

### Mikrospill i artikler

Lette, embeddbare spill bor i `src/components/microgames/` (egen `MicroGameFrame`, registrert i
`registry.ts`). Slipp et spill inn i en artikkel med
`{ "type": "component", "name": "MicroGame", "props": { "gameId": "<id>" } }`, eller i et
læringssti-steg via `microGameId`. Bygg nye med `.agent/workflows/build_microgame.md`. Dette er et
eget, lett spor adskilt fra den tunge 3D-motoren i `src/games/engine/` — embed aldri fullmotoren i
en artikkel.

---

## Learning Paths

Learning paths are JSON files stored alongside articles: `public/content/[subject]/[topic]/[topic]-sti.json`.

**Ny motor (v3, «Stien»):** `"layout": "learning-path-v3"` + `learningPathV3Data`. Faser med
steg der hvert steg har fire trinn: Les (fortelling med alle svarene) → Spill (mikrospill, stort
3D-spill, sortering, rekkefølge) → Svar (sjekk-spørsmål rett i stien) → Skriv (oppgaver til
skriveboka), og tre stjerner. Dypdykk med artikler etter hver del.
Romerriket-stien er referansen. Nye stier og migreringer skal bygges i v3 - se
`docs/LEARNING_PATH_V3.md`. v2 er fjernet; resten under beskriver v1-stiene som ennå ikke er migrert.

They use a **3-act narrative structure**:

- **Akt 1: Opptakten** (Setup)
- **Akt 2: Konfrontasjonen** (Conflict / deep content)
- **Akt 3: Resolusjonen** (Resolution / reflection)

Every path must begin with **Steg 0 (Prolog)** — a zero-prerequisite introduction.

Tasks within each step follow **Bloom's Taxonomy**:

1. Recall (Fakta — find it in the text)
2. Understanding (Forståelse — explain mechanisms)
3. Analysis/Ethics (Refleksjon — evaluate dilemmas)

If a step requires reading an article, the first task **must** be:

```
"Les artikkelen [Tittel](/absolute/path/to/article)"
```

See `.agent/workflows/LEARNING_PATH_GUIDE.md` for the full JSON schema.

---

## Content Authoring Workflow

### Adding a New Lesson

1. **Create content file**: `public/content/[subject]/[topic]/[lesson-id].json`
2. **Update manifest**: Add entry under the correct topic in `manifest.json`
3. **Scan concepts**: `npm run scan:concepts` — review suggestions, and add new terms as JSON in `public/content/concepts/`
4. **Add timeline events**: Append any new events to `global-timeline.json`
5. **Verify**: Start dev server, check article loads, concepts appear, timeline events show

### Adding a New Topic (Architect Workflow)

1. **Create Blueprint**: `docs/Design documents/[topic]-blueprint.md` — define narrative arc, beats, image prompts
2. **Plan**: Use `/plan_topic` workflow (see `.agent/workflows/plan_topic.md`)
3. **Build**: Use `/build_topic` workflow after Blueprint is approved
4. **Register**: Add topic to `manifest.json`

### Adding a New Concept (Flashcard Term)

- Add a JSON file directly: `public/content/concepts/[term].json`

---

## Mini-spill-system

Historiske 3D-mini-spill bor under `/oving/spill` og bruker et gjenbrukbart rammeverk i `src/games/engine/` (raw Three.js + Rapier3D, lazy-lastet). Hvert spill er et `GameConfig`-objekt med `setupScene`-callback. Motoren håndterer scene, input, fysikk, dialog, quester, inventar, monolog, vær, sky/time-of-day, kamera, audio, og save/load.

**Legge til et nytt spill:**

1. Opprett `src/games/[id]/[Id]Config.ts` + `[Id]Assets.ts`
2. Registrer i `HISTORICAL_GAMES` (`src/pages/MiniGamesPage.tsx`) og `GAME_REGISTRY` (`src/pages/GamePage.tsx`)

**For alt annet — skjema, API-er, fallgruver, best practices, eksempler — se `.agent/workflows/BUILD_GAME_GUIDE.md`.** Det er den autoritative guiden. Arbeid med mini-spill skal alltid begynne med å lese den.

---

## Code Conventions

### TypeScript

- Strict mode enabled (`tsconfig.app.json`)
- All components use **named exports**
- Props typed with inline interfaces (no `React.FC<>` wrapper)

### Prettier (auto-enforced)

```json
{
    "semi": true,
    "singleQuote": true,
    "tabWidth": 4,
    "trailingComma": "es5",
    "printWidth": 100
}
```

### Styling

**Alt utseende styres fra `src/styles/tema.css`** (Tailwind v4 `@theme`): farger, fagfarger, skrift,
tekststørrelser, hjørner og skygger. Se resultatet på `/admin/design`.

- Nye sider bruker **rollene** i temaet: `text-blekk`, `text-dempet`, `bg-band`, `bg-pille`,
  `border-linje`, `bg-aksent`, `text-tittel`, `text-seksjon`, `rounded-flate`, `rounded-bilde`,
  `max-w-side`. Ikke skriv egne hex-koder i sider og komponenter.
- Nye sider bygges av **byggeklossene** i `src/components/ui/`: `Button`, `Pill`, `SearchField`,
  `Door`, `CoverCard`, `PictureCard`, `PictureRow`, `PictureLine`, `SideMenu`, `Band`, `SplitBanner`,
  `Choices`, `SelectField`, `TextField`, `Tabs`, `Stats`, `ProgressBar`, og `PageTitle`/`Section` (`Headings.tsx`).
  Toppen av en artikkel er `ArticleHeader` (`src/components/article/`), toppen av en læringssti er
  `PathHeader` (`src/components/content/`).
  Startsiden til et øvingsverktøy er `ToolPage`: gi den adressen (`to`), så henter den navn, tekst og
  bilde fra `src/data/practice.ts`. Det samme navnet brukes i brødsmulene.
  Mangler noe, utvid klossen - ikke lag en ny knapp eller et nytt kort ved siden av.
- **Fagfarger** hentes med `getSubjectColor(fagId)` (`src/utils/subjectColors.ts`) eller klassene
  `bg-fag-norsk`, `text-fag-historie-tekst` osv. Tekst oppå en hel fagflate bruker `onBg`.
- Utseendet er lyst og flatt: hvit side, marine tekst, kobolt som aksent. Ingen gradienter eller
  glasseffekt på nye sider.
- `slate`, `indigo`, `violet` og `purple` er stemt om i temaet, så eldre sider følger samme tone.
  `violet` og `purple` er med vilje ikke blå: oppgaver bruker dem til å skille ting fra hverandre.
- Skrift: Schibsted Grotesk (selvhostet). Outfit lastes bare for mikrospill og filmer som nevner den.
- Mikrospill og filmer har sin egen verden og velger farger og skrift selv.
- `dark:` virker bare med klassen `.dark`. Appen har ikke mørk modus.
- `scripts/check-dead-classes.mjs` (i `scan:content`) stopper klasser som viser til en temafarge som
  ikke finnes.
- **Chromebook-first**: De fleste brukere har Chromebook med lav skjermoppløsning (typisk 1366x768). Design for denne skjermstørrelsen som baseline - ikke full-HD. Unngå layout som kun ser bra ut på store skjermer.

### React Patterns

- All pages are **lazy-loaded** via `React.lazy()` + `Suspense`
- Route factories centralized in `src/routes.ts`
- Wrap admin pages with `<AdminGuard>`
- Use `<ErrorBoundary>` for fault isolation
- `usePresence()` runs at app root for Firebase presence tracking

---

## Image Guidelines

- Format: **WebP** (use `scripts/optimize-images.js` for conversion)
- Aspect ratio: **16:9** for all hero and inline images
- Resolution: max 2560px wide for maps, 1600px for standard images
- File size targets: maps < 500KB (target ~300KB), standard < 100KB, quality 75–80%
- Use `<Image priority={true} />` for above-the-fold images (sets `fetchpriority="high"`)
- Use `<MapCarousel>` for historical maps (built-in lightbox, no cropping)
- Store images under `public/images/[topic]/`

**AI image generation prompt template:**

```
A highly realistic 4K cinematic photograph of [scene], [time period].
[Lighting description]. [Composition/camera angle]. 16:9 ratio.
```

### Bilder som ikke er generert ennå

Artikkel-workflowene skriver `"/images/placeholder.webp"` inn i JSON-en som en _markør_:
"her skal det et bilde, men det er ikke laget ennå". Fila finnes med vilje ikke på disk -
det er slik `/bilde`-workflowen finner ut hva som skal genereres.

**Regelen i appen: et bilde som ikke er der, vises ikke.** Markøren blir stående i JSON-en
til bildet faktisk er generert, og i samme øyeblikk fila legges inn dukker bildet opp av seg
selv. Ingen JSON skal redigeres for å skjule eller vise et bilde.

- Kilden er `src/utils/imageAvailability.ts` (`isPendingImage`). Bruk den - aldri
  strengsammenlikning mot `'/images/placeholder.webp'` direkte.
- `src/hooks/useImageAvailability.ts` legger på lag to: et bilde som feiler ved lasting
  (skrivefeil i stien, slettet fil) skrus av på samme måte som en markør.
- **Inline bildeblokker** (`{ "type": "image" }`) rendres av `src/components/ArticleImage.tsx`,
  som fjerner hele figuren - også bildeteksten. En bildetekst som henger under ingenting ser
  like ødelagt ut som den brutte bilderammen den skulle forklare.
- **Hero-bilder og leksjonskort** beholder det genererte mønsteret (`PlaceholderImage`), fordi
  en tom flate der ville brutt layouten. Send `hideWhenMissing` til `Image` /
  `ImageWithFallback` om et enkelt sted heller skal vise ingenting.
- **Gallery, MapCarousel og tidslinja** filtrerer bort bilder som mangler før de teller
  elementer, slik at to ekte bilder blir to kolonner - ikke to av fire hull.

Ikke slett placeholder-blokker fra JSON for å "rydde opp". Da mister `/bilde` sporet av hva
som skal genereres, og artikkelen ender uten bilder for godt.

---

## Firebase / Backend

- Config in `src/lib/firebase.ts`
- Used for: Quiz Battle (Realtime DB), user feedback (`FeedbackWidget`), presence tracking,
  bruksstatistikk under `analytics/` (se `docs/STATISTIKK.md`),
  and the shared hall in Minnevokteren (`rpg-hub`)
- Database rules live in `database.rules.json` — the one file `firebase.json` deploys.
  Deploy them with `firebase deploy --only database` after editing.
- Feedback data is **not** publicly readable. To export:
    ```bash
    node scripts/fetch_feedback.cjs YOUR_DATABASE_SECRET
    ```

---

## Build & Performance

- Bundle splitting configured in `vite.config.ts`:
    - `vendor` chunk: react, react-dom, react-router-dom, framer-motion
    - `ui` chunk: lucide-react, @heroicons/react
    - `three` chunk: three.js + fiber/drei
- PWA: auto-update service worker, `selfDestroying: true` to prevent caching issues
- Bundle analysis: `npm run build` generates `stats.html` (rollup-plugin-visualizer)
- Content index regenerated automatically on `npm run dev` and `npm run build`

---

## Scripts Reference

| Script                                  | Purpose                                                                                                                                                                                                                                                                                            |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/generateContentIndex.js`       | Builds `content-index.json` for fast search                                                                                                                                                                                                                                                        |
| `scripts/lib/manifest-io.cjs`           | Eneste lovlige lese-/skrivevei til `manifest.json`. Eier formatet (innrykk 2 + avsluttende linjeskift)                                                                                                                                                                                             |
| `scripts/sync-manifest-dates.js`        | Syncs `createdDate` in manifest                                                                                                                                                                                                                                                                    |
| `scripts/generate-timeline.js`          | Rebuilds `global-timeline.json` + geo-beriker events (lat/lng/placeCountryId)                                                                                                                                                                                                                      |
| `scripts/generate-place-coordinates.js` | Genererer `scripts/data/place-coordinates.json` (tag → koordinat-ordbok for `/atlas`)                                                                                                                                                                                                              |
| `scripts/generate-quest-bank.mjs`       | Bygger `public/data/rpg/quest-bank.json` fra Quiz-komponentene i artiklene (spørsmålsbanken til rollespillet)                                                                                                                                                                                      |
| `scripts/validate-kjeder.mjs`           | Validerer årsakskjedene i `public/content/kjeder/` og genererer `kjede-oversikt.json` (Kjedereaksjonen)                                                                                                                                                                                            |
| `scripts/generate-glossary-articles.js` | Bygger `public/data/glossary-articles.json` (reversindeks begrep → artikler, brukt av Kryssord sin «det du har lest»-modus)                                                                                                                                                                        |
| `scripts/scan-image-queue.js`           | Prioritert kø over manglende artikkelbilder (hero før inline). Inngangen til bildegenereringen i `.agent/workflows/generate_article_images.md`                                                                                                                                                     |
| `scripts/scan-concepts.js`              | Scans articles for potential new concept terms                                                                                                                                                                                                                                                     |
| `scripts/sim-microgame.mts`             | Simuleringsport for mikrospill (`npx tsx`): 200 seedede runder per robot mot `game.ts` uten nettleser - avgjør balansen (vinner/taper, ferdighetstrapp, spillfølelse) på sekunder. Kontrakten er `src/components/microgames/sim.ts` (+ `<mappe>/sim.ts` per spill)                                 |
| `scripts/playtest-microgame.mjs`        | Selvspill-røyktest for mikrospill i nettleseren: liv, tekst over spillet, Chromebook, konsollfeil og én vinnerrunde som sammenlignes med simuleringen (`--full` for alle roboter). Kontrakten er `src/components/microgames/playtest.ts`. Kjøres i CI og av nattsporet `eiriksbok-daily-microgame` |
| `scripts/microgame-api.mjs`             | API-kort for mikrospill: signaturene til `kit/`, `arcade/` og sim-kontrakten, generert fra koden med TypeScript-API-et (også returtyper som bare er utledet). Erstatter å lese hele referansespill for å finne API-et                                                                              |
| `scripts/guide-microgame.mjs`           | Skriver ut delene av `build_microgame.md` én rolle i nattrutinen trenger (`--rolle designer\|bygg\|forbedrer\|dirigent`), valgt på overskrift                                                                                                                                                      |
| `scripts/kvittering-microgame.mjs`      | Hva et mikrospill kostet å lage: tokens, steg, leseandel og rettelses-commits, fra de lokale Claude Code-loggene. `--alle --skriv` oppdaterer `docs/microgames/kvitteringer.md` (sammenligningsgrunnlaget)                                                                                         |
| `scripts/kontaktark-microgame.mjs`      | Setter skjermbildene fra selvspill og scene-audit sammen til ark på 6 ruter med filnavn (`.screenshots/kontaktark/`) - ett bilde å lese i stedet for seks                                                                                                                                          |
| `scripts/film-lyd/lag_lyd.py`           | Fortellerstemmen (Gemini TTS, gratisnivå, 10 opptak i døgnet, tider med Whisper). Brukes av `storfilm/motor/stemme.py` for nye filmer. `.github/workflows/film-lyd.yml` lager stemme til de eldre filmene, bare for hånd                                                                           |
| `scripts/validate-film.mjs`             | Validerer manus for artikkelfilmer: skjema, props per visual, beats, norsk, og at alle tall står i artikkelen                                                                                                                                                                                      |
| `storfilm/motor/ko.mjs`                 | Køen til filmrutinen: dagens artikkel, halvferdige filmer, eierens kø, så resten. `--oversikt` viser hvor mye som gjenstår (`scripts/film-etterslep.mjs` er den gamle køen)                                                                                                                        |
| `storfilm/motor/publiser.mjs`           | Gjør en ferdigrendret film synlig: sjekker at videoen kan spilles av fra R2 og skriver `src/features/film/video/<sti>.json`                                                                                                                                                                        |
| `scripts/shots-film.mjs`                | Skjermbilder av en artikkelfilm (ett per replikk) + kontaktark + ekte avspilling. Krever Vite-dev-server                                                                                                                                                                                           |
| `scripts/optimize-images.js`            | Optimaliserer WebP-bilder under `public/`. Kvitterer for hver fil i `scripts/image-ledger.json`, så et bilde komprimeres én gang - ikke én gang per build                                                                                                                                          |
| `scripts/copy-404.js`                   | Copies `index.html` to `404.html` for SPA routing on static hosts                                                                                                                                                                                                                                  |
| `scripts/fetch_feedback.cjs`            | Exports Firebase feedback data                                                                                                                                                                                                                                                                     |
| `scripts/update-learning-paths.cjs`     | Updates learning path hub registry (navn, stegtall og bilde). `shortTitle` og `hubImage` på toppnivå i stifila overstyrer navnet og bildet i listene                                                                                                                                               |
| `scripts/content-manager.cjs`           | Content management utilities                                                                                                                                                                                                                                                                       |

---

## Key Files

| File                                      | Role                                                                                                                                                                                                                                                                                               |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/content/manifest.json`            | App skeleton — subjects, topics, lessons, tools                                                                                                                                                                                                                                                    |
| `public/content/global-timeline.json`     | All historical timeline events (geo-beriket for `/atlas`)                                                                                                                                                                                                                                          |
| `scripts/data/place-coordinates.json`     | Tag → koordinat/land-ordbok for Verdensatlaset (bygge-input, sendes ikke til elevene)                                                                                                                                                                                                              |
| `src/pages/AtlasPage.tsx`                 | Verdensatlas — fullskjerms kart-tidslinje (`/atlas`)                                                                                                                                                                                                                                               |
| `public/data/concepts.json`               | Auto-generated concept/flashcard database                                                                                                                                                                                                                                                          |
| `src/components/ComponentRegistry.tsx`    | Maps component names to React components                                                                                                                                                                                                                                                           |
| `src/styles/tema.css`                     | Temaet: farger, fagfarger, skrift, hjørner og skygger for hele appen                                                                                                                                                                                                                               |
| `src/components/ui/`                      | Byggeklossene alle nye sider bygges av. Vises på `/admin/design`                                                                                                                                                                                                                                   |
| `src/components/SiteHeader.tsx`           | Toppmenyen                                                                                                                                                                                                                                                                                         |
| `src/data/practice.ts`                    | Alt som vises på Øving-siden, i grupper. Nye øvingsverktøy legges til her                                                                                                                                                                                                                          |
| `src/data/games.ts`                       | Alt som vises på Spill-siden (`/spill`). Et utvalg av de beste spillene, ikke en full oversikt                                                                                                                                                                                                     |
| `src/data/dailyQuestions.ts`              | Bildespørsmålene øverst på Øving-siden, ett per dag                                                                                                                                                                                                                                                |
| `src/App.tsx`                             | Router setup, context providers                                                                                                                                                                                                                                                                    |
| `src/routes.ts`                           | Lazy-load route factories                                                                                                                                                                                                                                                                          |
| `src/lib/firebase.ts`                     | Firebase configuration                                                                                                                                                                                                                                                                             |
| `src/lib/analytics.ts`                    | Eneste lovlige skrivevei for bruksmåling (visninger, lesetid, søk, fullføringer). Nye stier må også åpnes i `database.rules.json`. Se `docs/STATISTIKK.md`                                                                                                                                         |
| `src/pages/admin/stats/`                  | Dashbordet på `/admin/stats`: ett abonnement (`useStatsData`), rene utregninger (`statsModel`), paneler som bare tegner                                                                                                                                                                            |
| `src/games/engine/`                       | Mini-spillmotor (typer, GameEngine, systems/, builders/). Se `BUILD_GAME_GUIDE.md` for API-er.                                                                                                                                                                                                     |
| `src/features/progress/`                  | Progresjonssystemet bak «Min læring» (`/min-laering`): `useProgressStore.recordActivity()` kalles fra alle fullføringspunkter og eier XP/nivå, streak, badges, dagens mål, fag-mestring og Firebase-synk via tre-ords-kode. Nye moduler som gir eleven fullføringer skal kalle `recordActivity()`. |
| `src/pages/MiniGamesPage.tsx`             | Galleriside — legg til nye spill i HISTORICAL_GAMES her                                                                                                                                                                                                                                            |
| `src/pages/GamePage.tsx`                  | Enkeltspill-side — legg til spill-ID i GAME_REGISTRY her                                                                                                                                                                                                                                           |
| `docs/THE_ARCHITECTS_HANDBOOK.md`         | Workflow philosophy                                                                                                                                                                                                                                                                                |
| `docs/CONTENT_SYSTEM.md`                  | Comprehensive content system reference                                                                                                                                                                                                                                                             |
| `.agent/workflows/LEARNING_PATH_GUIDE.md` | Learning path JSON schema and guide                                                                                                                                                                                                                                                                |
| `.agent/workflows/BUILD_GAME_GUIDE.md`    | Guide for å lage nye 3D-mini-spill                                                                                                                                                                                                                                                                 |
| `docs/image-style-guide.md`               | Image generation and optimization standards                                                                                                                                                                                                                                                        |

---

## Common Pitfalls

1. **Duplicate manifest IDs ("ghost data")**: Before adding a topic/lesson, search `manifest.json` for the `id` to ensure it does not already exist. Duplicates cause stale data.
2. **Norwegian character encoding**: Always save files as UTF-8. Broken characters (`Ã¦`, `Ã¸`, `Ã¥`) must be fixed immediately.
3. **Nested section blocks**: The content renderer does not support nested `section` blocks — use `header` blocks for section separation.
4. **Bold in article text**: Never use `**bold**` in article body text. Use the concepts system.
5. **Markdown lists in text blocks**: Use `{ "type": "list" }` blocks instead.
6. **Timeline-data i artikler**: Sett `year` (eller `date`) på toppnivå i artikkel-JSON-en for at artikkelen skal vises som event i `/tidslinje`. Sub-events for samme artikkel legges i artikkelens `timeline[]`-array (de blir automatisk plukket opp). `public/content/global-timeline.json` regenereres av `scripts/generate-timeline.js` (kjøres som del av `npm run scan:content`) — **ikke rediger fila direkte**. Hand-kuraterte events uten tilhørende leksjon legges i `public/content/global-timeline.manual.json`.
7. **Learning paths in `lessons`**: Learning paths (`-sti.json`) must be registered under `tools`, not `lessons` in the manifest.
8. **Relative links in tasks**: Always use absolute paths starting with `/` in learning path task links.
9. **Skriv aldri `manifest.json` med rå `JSON.stringify`**: Bruk `writeManifest()` fra
   `scripts/lib/manifest-io.cjs`. Tre skript skriver denne fila, og da de var uenige om
   innrykk flip-floppet den mellom 2 og 4 tretten ganger - hver flipp en commit på 10 000
   linjer der ingenting egentlig var endret. `public/` ligger i `.prettierignore` av samme
   grunn: prettier formaterer JSON på en tredje måte og ville blitt en fjerde part i krigen.
10. **Mini-spill (3D-motor)**: Egne fallgruver for `userData.solid`-kollisjon, sol/hemi-registrering, dollhouse-tak, prosedyrale plasseringer, hav-overlapp og fysikk-damping er dokumentert i `BUILD_GAME_GUIDE.md` §6.1 og §8. Les de seksjonene før du tester et nytt `preset: 'open'`-spill.

---

## Documentation Index

- `docs/THE_ARCHITECTS_HANDBOOK.md` — Philosophy and workflow manifesto
- `docs/CONTENT_SYSTEM.md` — Full content system reference (layouts, feature systems, troubleshooting)
- `docs/CONTENT_STYLE_GUIDE.md` — Writing style rules
- `docs/TECHNICAL_ARCHITECTURE.md` — Architecture overview
- `docs/DEVELOPER_SETUP.md` — Machine setup guide
- `docs/HVORDAN_DETTE_FUNGERER.md` — Plain-norwegian forklaring av hele systemet
- `docs/TERMINOLOGI_OG_STRUKTUR.md` — Terminologi og struktur-referanse
- `docs/NAVIGATION_PROPOSALS.md` — Forslag/historikk for navigasjon
- `docs/image-style-guide.md` — Image generation and WebP optimization
- `docs/STATISTIKK.md` — Bruksmåling og admin-dashbordet (`/admin/stats`)
- `docs/DETEKTIV_GUIDE.md` — Detective case system
- `docs/SCENARIO_DESIGN_GUIDE.md` — Tidsreise-scenario design
- `docs/KRLE_PEDAGOGICAL_GUIDE.md` — KRLE content guidelines
- `docs/KRLE_OPPRUSTNING.md` — Statusoversikt og arbeidsliste for å løfte KRLE-artiklene til plan_article-standard
- `docs/motor-update.md` — Mini-spillmotor changelog/oppgraderingsnotat
- `docs/Design documents/` — Per-topic blueprints
- `docs/laereplaner/` — Læreplaner og kompetansemål per fag
- `.agent/workflows/LEARNING_PATH_GUIDE.md` — Learning path JSON schema and guide
- `docs/LEARNING_PATH_V3.md` — Læringssti v3 («Stien»): skjema, aktivitetstyper og prinsipper
- `.agent/workflows/BUILD_GAME_GUIDE.md` — Guide for å lage nye historiske 3D-mini-spill
- `storfilm/FILMRUTINE.md` — Artikkelfilmer som ferdig video: manus, stil, porter, rendring og levering. Følges av rutinen `eiriksbok-daily-film`. Håndverket står i `storfilm/STILFILM.md`, motoren i `storfilm/LESMEG.md`
- `docs/filmer/kanaler.md` — Youtuber-kanalene på `/oving/filmer`: personligheter, regler og hvordan en kanalvideo lages
- `storfilm/KANALRUTINE.md` — Oppskriften til rutinen `eiriksbok-daily-kanal`: én kanalvideo og to korte klipp (Tidsklipp, i ett stemmeopptak) i døgnet, og køen `storfilm/motor/kanalko.mjs` bestemmer hva som er neste
- `.agent/workflows/build_film.md` — De eldre filmene (`src/features/film/manus/`), som tegnes i nettleseren
- `.agent/workflows/plan_minigame.md` — Designfase for nytt mini-spill
- `.agent/workflows/build_interactive.md` — Bygge ny interaktiv komponent
- `Ideer/` — Ideas and planning documents (Norwegian)
