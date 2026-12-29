# Rapport: Like store brøker (Mattebyen, T17)

42 replikker, 466 ord, 190 sekunder. Selma har 30 % av ordene. Kontrollert av rutinen 2026-12-29. Eieren har ikke sett den før den ble lagt ut.

| Tid | Bilde |
|---|---|
| 0:00 | Selmas brødbod. Én venn får en halv, den andre to firedeler. Legges bitene ved siden av hverandre, er de like lange |
| 0:40 | Hvorfor: begge halvdelene kuttes i to, så i tre. Flere biter, men like mye brød |
| 1:12 | En kunde vil ha to tredeler av et brød i tolv skiver. Selma endrer bare tallet nederst, og kunden får for lite |
| 1:47 | Regelen. Utvide og forkorte |
| 2:15 | Seks av tolv episoder er halvveis |
| 2:25 | Din tur: hvor mange åttedeler er tre firedeler? Selma plusser først, så ganger hun |

## Regnet ut med kode

`regn.py` (python, `fractions`) regner ut alle tallene og stopper ved feil: 1/2 = 2/4 = 3/6 = 6/12, 2/3 = 8/12, 3/4 = 6/8 = 9/12, 2/12 er 2 ruter, 7/8 er 1/8 mer enn 3/4. Regelen har med «bare ikke null».

## Kontrollert på den ferdige videoen

- To bilder per replikk (84), og fire bilder tett rundt hver av 18 skifter på skiltet (72). Skiltet snur seg når innholdet byttes, tegnene «· 4» kommer ved begge tallene samtidig, og tall som ikke er regnet ut, er «?». Ingen gale tall er sett.
- Alle portene er grønne: tale 79 %, bevegelse 5,3 (kravet er 4), noe tydelig skjer i 90 % av replikkene (kravet er 85 %), ingen klipp.
- Kameraet har fire flyttinger, uten varsler.
- Ett stemmeopptak, stemmeskifte 0,58 (grensen er 1,2). Talegjenkjenningen kjente igjen replikkene i den ferdige miksen. `sammenlign.py` fant ingen figurer som mangler.
- 1,3 sekunder per bilde i økta.

## Fremmedtesten

1. Filmen handler om brøker som er like store selv om tallene er ulike. Stemmen sier det etter 35 sekunder.
2. Selma skal gi like mye brød til to venner, og riktig mengde til en kunde.
3. Brøkene er like store fordi alle bitene kuttes i like mange nye biter.
4. Spørsmålene får svar: like lange biter, åtte skiver, seks åttedeler.
5. Mattebyen er et oppdiktet sted, så land og tid gjelder ikke.

## Ikke bra nok

- Det skjer lite i bildet ved fire replikker (0:18, 1:26, 1:30 og 2:21).
- «Brødbod» kan høres ut som «brødbol», og «brød» i replikk 40 er litt utydelig. Tekstingen er riktig.
- Bitene som løftes, dekker så vidt det lille skiltet med 1/2 i noen øyeblikk i første scene.
- Musikken er målt, men ikke hørt av et menneske.

## Lært

Står under «Stilen» i `storfilm/MATTERUTINE.md`.
