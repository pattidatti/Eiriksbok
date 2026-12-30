# Rapport: Fisk eller hytte? (Øya, episode 2)

33 replikker, 485 ord, 206 sekunder (3:26). Liv har 31 % av ordene.

| Tid | Bilde |
|---|---|
| 0:00 | Samme kveld som i Skipbruddet. Fire fingre mellom sola og havet, og to ting som tar tre hver |
| 0:34 | Alt på én gang: snøret i støvelen, taket ved treet, og fisken som drar Liv ned bakken |
| 1:10 | Tre fingre igjen. To tankebobler, og valget |
| 1:31 | Én ting: hun står stille, får fisken og steker den. Så kommer regnet |
| 2:07 | KNAPPHET: ordet har åtte bokstaver, og brettet har plass til sju |
| 2:35 | Hos oss: døgnet, kassa med 24 timer, og Stortinget med én bunke penger |
| 3:03 | Natta under treet. Hva betalte hun med? |

## Fremmedtesten

1. **Hva handler det om?** Knapphet: vi vil ha mer enn det vi har, rekker til. Ordet blir forklart i replikk 22.
2. **Hva gjorde hun, og hvorfor?** Prøvde begge deler for å slippe å velge. Så valgte hun fisk, for uten mat orker hun ingenting i morgen.
3. **Hvorfor gikk det slik?** To jobber tar seks fingre, og hun hadde fire.
4. **Får spørsmålene svar?** «Rekker hun begge deler?» ja. Det siste spørsmålet er med vilje åpent og hører til episode 3.
5. **Hvor og når?** Ei oppdiktet øde øy. Delen «Hos oss» er i Norge i dag.

## Stemmen

Ett opptak. Forteller Algieba, Liv Autonoe. Stemmeskifte 0,64 (grensen er 1,2). Alle ord er norske og på plass. Navnet «Måkon» høres av maskinen som «mokon».
Klippet mellom replikk 28 og 29 lå midt i «ja til alt». Grensen er flyttet i `data/tidslinje.json` til det stille punktet.
`ordtid.py` hang i over to minutter fordi talegjenkjenningen gikk i ring på én replikk. Med `temperature=0.0` og `max_new_tokens=90` tok den 45 sekunder.

## Bilde

- Landet, havet, regnet og fiskebeinet ligger nå i `stiler/oya.js` (`landskap`, `forvann`, `regn`, `bakke`), så neste episode slipper å kopiere dem. Episode 1 tegnes helt likt som før.
- Sola er regnet ut fra hvor mange fingre som er igjen. Den synker bare når tida går i historien.
- Lua er lavere resten av serien, for garnet er brukt opp.

## Rettet før rendring

Fiskebeinet dekket ansiktet. Måkon gikk inn i bålet. T-en falt før ordet var lest. Regnet la seg i striper. Pinnen med hakkene syntes ikke. En stokk forsvant brått.

## Kontrollert på den ferdige videoen (2026-12-30)

Alle portene er grønne: tale 81 %, bevegelse mens stemmen snakker 4,4, noe tydelig skjer i 79 % av replikkene (lov når det første tallet er i orden), ingen klipp, ingen svarte eller hvite bilder. Ingen varsler om kameraet.
`sammenlign.py`: størst avvik 5,4 (grensen er 18). To bilder fra hver replikk er sett på. Talegjenkjenning på miksen fikk med seg stemmen i de tre partiene som ble prøvd.
Rendringen tok 15 minutter hos GitHub og 0,67 sekunder per bilde i økta.

## Ikke bra nok

- Seks steder er det lite som rører seg i forhold til hele bildet, mest i det vide bildet der taket bygges (0:34 til 1:00).
- Vindstrimlene går over ansiktet til Liv et øyeblikk når hun puster (rundt 2:21).
- Når Liv løper hjem med fisken, svever den så vidt over hånda.
- Forslaget til tak i siste bilde ligger oppå trekrona og er litt svakt.
- Musikk og effekter er målt, men ikke hørt av et menneske.
