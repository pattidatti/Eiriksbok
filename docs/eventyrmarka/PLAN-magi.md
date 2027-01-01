# Linja, våpenevnene og trolldommen

Eieren valgte 1. januar 2027 «Våpenruter og frie ruter»: tre ruter følger våpenet, og fire velger eleven selv.

## Linja nederst

| Rute  | Hva                                                                     | Kode                              |
| ----- | ----------------------------------------------------------------------- | --------------------------------- |
| 1 - 3 | Evnene til våpenet i hånda, på nivå 10, 22 og 35. `V` bytter våpen       | `regler/aktiv.ts`, `aktiv.ts`     |
| 4     | Krukka. Hold inne for å sikte. Høyreklikk eller hold fingeren for å bytte | `regler/trolldom.ts` (`krukka`)   |
| 5 - 7 | Formler eleven velger. Høyreklikk på ruta, eller dra fra Svartboka        | `regler/trolldom.ts` (`linja`)    |

Mat (`Q`), vern (`R`) og våpenbytte (`V`) står ved siden av. En rute vises først når eleven har noe å legge i den.
Selve linja er `skjerm/evnelinje.tsx`, og boka er `svartbok.tsx` (tast `N`).

## Evner og formler

- Hvert treff har et navn i `EVNESLAG` (`regler/aktiv.ts`), og navnet går over nettet. `regler/aktiv.ts` må ikke
  importere noe.
- Formlene står i `FORMLER` (`regler/trolldom.ts`): nivå, rune, ventetid, XP og tekst. Det de gjør, står i `formler.ts`.
- Tau og klatretak (`takene.ts`) lager ikke nye vegger. De gjør klatringen rask og gratis der fjellet kan klatres fra før.
- Reisene tar noen sekunder og stopper hvis du blir slått. Runa brukes opp først når du er framme.

## Runene

Leirrune, skinnrune, silkerune og jernrune er laget av vanlige varer og brukes opp. De kan selges i Handelshallen.
Leirrune og skinnrune risses på en runestein på bakken. Silkerune og jernrune risses bare på steinen øverst på en
klatrevei. Oppskriftene står i `regler/ting.ts`.

## Oppdraget om Svartboka

Haldis bor nord for Elva og roper på eleven fra kampnivå 12 (`BOKNIVA`). Steder, skritt og replikker står i
`regler/trollfolk.ts`, det som skjer i `hendelser/svartboka.ts`, modellene i `scene/bokdeler.ts` og kampene i
`regler/manus.ts` (`bokbaal`, `bokgrav`, `bokhaand`, `bokring`, `bokskriver`). Steinhånda er klatreveien `kv4`.

Steinringen lukker seg når eleven tar den siste sida, og bare Hjemgang får hen ut. Har eleven brukt opp runa, er formelen
gratis der inne (`formler.gratis`), så ingen blir sittende fast.

## Ikke bygd ennå

- Evnene på nivå 35
- Glorune og stjernerune, og formlene som hører til
- Sider i hvert land som gir nye formler
- Klatring opp frosne fosser med Frostpust
