# Er det alltid galt å lyve? (Kråka spør)

Første video i kanalen. Kilde: `/krle/etikk/pliktetikk`.

- **Idé:** Kråka har løyet til reven for å redde haren, og får ikke sove. Hun spør Kant, som sier at det alltid er galt, og en utilitarist med en vekt, som sier nei. Så viser det seg at haren har sneket seg ut, til skogen, akkurat dit hun sendte reven.
- **Lengde:** 3 min 53 s, 35 replikker, 557 ord, 84 % tale. Ett stemmeopptak (Gacrux).
- **Stil:** kanalens egen utbrettsbok. Kråka, boka og de faste klippene ligger i `stiler/kraaka.js`, og prøveklippet `kanal-kraaka` bruker samme fil. Hode, kropp, nebb og vinger er egne papirklipp. Øyne, lokk og bryn males oppå. Tingene til denne filmen ligger i `ting.js`.
- **Overganger:** ingen klipp. Klippene legger seg ned, sida blas om, og nye spretter opp. Kråka er med hele veien.
- **Tid:** rundt 0,9 s per bilde i 1080p i skyøkta.

## Fremmedtesten

1. **Hva handler det om?** Om det alltid er galt å lyve. Pliktetikk blir sagt og forklart: du skal gjøre plikten din, uansett hvordan det går.
2. **Hva gjorde de, og hvorfor?** Kråka løy for å redde haren. Kant sier nei til alle løgner, fordi en regel må tåle at alle følger den.
3. **Hvorfor endte det slik?** Haren ble redd og løp til skogen, dit løgnen hadde sendt reven. Han snudde fordi han hadde glemt tøflene. Det var flaks, og Kråka sier det.
4. **Får spørsmålene svar?** Hovedspørsmålet får to svar og blir stående åpent. Det er den faste slutten i kanalen.
5. **Hvor og når?** Kant bodde i Königsberg, som ligger i Russland i dag (stemme og kart), og skrev om morderen på døra i 1797.

## Fakta

Fra artikkelen: 1797, morderen på døra, at det alltid er galt å lyve, prøven med løfter, at du ikke vet hva løgnen fører til, at morderen har ansvaret for det han gjør, at de færreste er enige, og at filosofene fortsatt diskuterer. At Kant levde hele livet i Königsberg, står i `/krle/filosofi/kant`. At byen i dag heter Kaliningrad og ligger i Russland, er allmenn kunnskap. Grensene i kartet er fra Natural Earth.

Dikt: Kråka, reven, haren, bakeren, grisen og tøflene. At prøven med løfter også gjelder løgner, sier Kråka som sin egen tanke («sånn er det vel»). Artikkelen åpner med Gestapo. Det er utelatt, fordi folkemord aldri er tema i en youtuber-kanal.

## Rettet underveis

- To replikker var delt på feil sted i opptaket: slutten av 12 lå i 13, og slutten av 22 lå i 23. Grensene er rettet for hånd i `data/tidslinje.json`. Kjøres `tidslinje.py` på nytt, må det gjøres om igjen.
- Reven sto foran den lukkede døra de første sekundene. Portene så det ikke.

## Kontroll av den ferdige videoen

- **Portene:** alle grønne. Bevegelse under tale 4,6, tydelige hendelser i 91 % av replikkene, ingen harde klipp.
- **`sammenlign.py`:** median 4,8, største avvik 6,9 (grensa er 18).
- **Tid hos GitHub:** 1,1 til 1,8 s per bilde i de fire bitene jeg så på. Hele kjøringen tok 20 minutter med 32 biter.
- **Lyd:** musikk 21,2 dB og effekter 36,5 dB under stemmen. Talegjenkjenning på miksen traff 97 % av ordene i manuset.
- Sett på ett bilde hvert andre sekund i hele videoen, og tett over to av sidebladningene.

## Unngått fra forrige videoer

- Kåre og Zara hadde for lite tale (63 % og 66 %). Her er det 84 %.
- Zara hadde ansikter som var for små til å synes. Her er alle figurene store nok til at vi ser hva de føler.

## Ikke bra nok

- Haren under senga er liten på en mobil, også i nærbildet.
- Fra 46 til 53 s forteller Kråka hvem Kant er, og nesten bare Kant rører seg.
- Haren som sniker seg ut av vinduet (162 s), er delvis skjult av gardinen og nebbet til Kråka.
- Bankingen på døra er lav under stemmen, fordi effektene dempes når hun snakker.
- Nebbet kan ikke smile, så Kråka viser glede bare med øyne, bryn og vinger.

## Ikke sjekket

Ingen har hørt på lyden. Jeg har sett den ferdige videoen som kontaktark, ikke i bevegelse. Teksten «mann med parykk» ble hørt som «mann med park» av talegjenkjenningen, så slutten av ordet kan være utydelig.
