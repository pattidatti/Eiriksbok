# Stilbiblioteket

Se på bildene i `referanser/` før du velger. De viser kvaliteten en ny film skal nå.

**Status:** «godkjent» betyr at eieren har sett stilen og liker den. «prøve» betyr at eieren ikke har svart ennå: bruk den ikke igjen før statusen er endret.

| Stil | Status | Verktøy | Se på filmen | Passer til |
|---|---|---|---|---|
| Papirteater (utbrettsbok) | godkjent, mest behagelig å se | `motor/papir.js`, `papirtegning.js` | `asatro-papir` | myter, eventyr, religion |
| Glassmaleri | godkjent, «nydelig» | `glass.js` (`verksted()`) | `klostrene`, referansen for en hel film | middelalder, kirke, lys og tro |
| Tegneserie i halvtone | godkjent | `tegneserie.js`. Raster, bobler og folk med ansikt: `filmer/watergate/verktoy.js` og `folk.js`. Barn, familier, klær fra 1970 til i dag, dør, koffert, kart, vei, tog og kyst: `filmer/innvandring/felles.js` og `folk.js` | `ajax-tegneserie`, `watergate` og `innvandring` (hele filmer) | 1900-tallet, spioner, politikk, samfunn. Rask: under 1 s per bilde i skyøkta |
| Broderi | godkjent | `broderi.js` | `normandie-broderi`, `norgesveldet` (hel film uten klipp, med kart), `nodsarene` (hel film uten klipp) | vikinger, middelalder, kart. Ta med `norgesveldet/cpu.js`, ellers kan lag falle ut hos GitHub. Folk fra rundt 1809, seilskip, dansk kornlager, stue og kirke, på farget ull: `filmer/nodsarene/folk.js` og `ting.js`. Rask: under 1 s per bilde i skyøkta |
| Skyggeteater | godkjent | `skygge.js`. Lyse papirdukker med ansikt, fra fire år til gammel: `filmer/krigsbarna/barn.js` | `finnmark-skygge`, `krigsbarna` (hel film) | krig, flukt, natt. **Brukt for ofte:** ikke bruk den når en av de to siste alvorlige filmene hadde den. Den må da også se tydelig annerledes ut enn mørke figurer foran en lampe på vevd duk |
| Akvarell og blekk | godkjent | `akvarell.js` | `lofotfisket-akvarell` | natur, hav, reiser, eventyr. Figurer og delt skjerm uten klipp: se `klipp-eventyrlinja`. Hel film med folk fra 1700-tallet, kart, hærer og farge som renner ut: `peter` (rundt 2 s per bilde hos GitHub). Åser med terrasser, hytter, kyr, folk i Rwanda fra 1933 til i dag, og `blek()`, som vasker fargen ut av noe: `filmer/rwanda/` |
| Plakat | godkjent | `plakat.js`. Folk fra 1935 til i dag, låve, nett og steder på én lang vegg: `filmer/velferdsstaten/folk.js` og `ting.js` | `rock-plakat`, `velferdsstaten` og `krigsseilerne` (hele filmer uten klipp) | musikk, reklame, 1900-tallet, politikk og samfunn. Rask: rundt 1 s per bilde i skyøkta. Alvorlig drakt i nattblått og rust, med ett langt hav, sjøfolk fra 1940-årene, tankskip, konvoi, ubåt, fly, skipsvindu, kart over Atlanterhavet og bølger: `filmer/krigsseilerne/` |
| Trefigurer | godkjent | `trefigurer.js`, `trelek.js` | `roller-tre` | samfunn, hverdag, begreper. Treg: rundt 9 s per bilde |
| Leire | **ikke i bruk**: for treg i skyen | `bl.py` (Blender) | `doggerland-leire` | eieren likte den svært godt, men den tar over 45 s per bilde uten skjermkort |
| Miniatyrby | **ikke i bruk**: for treg i skyen | `bl.py` (Blender) | `silkeveien-miniatyr` | samme motor som leire, med dobbelt så mange bilder |
| Pikselkunst | godkjent. Eieren om `datamaskinen`: «Super denne» | `piksel.js`, `filmer/datamaskinen/verktoy.js` (folk, katt, skrift, kamera og overganger). Folk fra 1700-tallet, dampmaskin, ovn, fabrikk, skip, kart, vinduer og ruter, på én lang spillverden: `filmer/storbritannia/verktoy.js` og `ting.js` | `datamaskinen` og `storbritannia` (hele filmer), `legionen-piksel` | teknologi, systemer, hærer. Rask: under 1 s per bilde i skyøkta |
| Perlemor i tre | godkjent («skamnice»), men **ikke i bruk** før den er tre ganger så rask | `perlemor.js`, `perlemor-folk.js` | `stillehavet` | Stillehavet, sjøfart, himmel og hav, natt. Ekte 3D. **For treg:** rundt 19 s per bilde hos GitHub |
| Vlogg | prøve, bare til youtuber-kanaler (`docs/filmer/kanaler.md`) | `vlogg.js`, `tuva.js` | `kanalforslag`, `tuva-prove` | bare Tuva. Andre kanaler får sin egen teknikk. Rask: under 1 s per bilde |
| Utklippet papir | godkjent, «amazing» | `Papir` i `filmer/klipp-tvbytte/figurer.js`. Hele dukker på 1700-tallet, teaterramme og kulisser: `filmer/katarina/folk.js` og `sett.js`. Klær fra 1660, 1814 og i dag, og én lang vei uten klipp: `filmer/eneveldet/folk.js` og `ting.js`. Polarfolk i pels og vindtøy, hunder, hest, pingvin, revne snølag, seilskip og jordklode med ekte land: `filmer/sydpolen/folk.js`, `ting.js` og `verktoy.js` | `klipp-tvbytte`, `katarina` (hel film på en teaterscene), `eneveldet` (hel film uten klipp), `sydpolen` (hel film uten klipp) | humor, studio, økonomi, hverdag. Flate ark med skygge under, sterke farger. Svært rask: rundt 0,2 s per bilde i skyøkta |
| Jukset dybde | prøve | `dybde.js` | `kanal-kraaka`, `kanal-kaare` | 3D-følelse uten 3D. Under 1 s per bilde i skyøkta |
| Delfter fliser | godkjent | `delft.js` | `bill-of-rights` | 1600- og 1700-tallet, Nederland, England, handel, lov og makt. Blått på hvit glasur, og gull bare på det viktigste. Hele filmen er én vegg, så kameraet glir fra felt til felt. **Uten fuger:** eieren likte stilen, men ikke strekene mellom flisene (2026-12-26). Rask: under 1 s per bilde |
| Lakkskrin | prøve | `lakk.js`, `filmer/livegne/folk.js` (folk med to ledd i armer og bein, eldes med `eldre()`) og `ting.js` (landskap, hus, kirke, sol, mynter) | `livegne` | Russland, Øst-Europa, eventyr, 1700- og 1800-tallet. Lysende farger og gullstreker på svart lakk. Alt som ikke er malt, er svart. Rask: rundt 1 s per bilde i skyøkta |
| Sjakkbrikker i hvalrosstann | prøve | `brikker.js` (flate tegninger som får høyde og lys, så de ser skåret ut i bein, tre og gull), `filmer/borgerkrigstiden/folk.js` (brikker med ansikt og armer), `ting.js` (vegger, bord, kart, skilt) og `felles.js` | `borgerkrigstiden` | middelalder, konger, makt, regler og spill. Brikkene hopper og velter i stedet for å gå, så ingen går på stedet. Hele filmen er ett langt bord med søyler mellom stedene. Rask: 0,2 til 0,9 s per bilde i skyøkta |
| Potettrykk | prøve | `potettrykk.js` (`trykkeri()`: stempler med ujevn maling, lagres én gang), `filmer/irland/folk.js` (24 folk fra 1840-tallet, med ansikt, armer og bein i ledd, `person()`), `ting.js` (himmel, åker, hytte, skip, mat, hus) og `verktoy.js` (`trykk()`: stempelet treffer arket) | `irland` | landsbygd, mat, landbruk, 1800-tallet, fattigdom og utvandring. Tykk maling på ujevnt papir, og ting blir stemplet inn på ordet. Malerull og ark som trekkes videre gir overganger uten klipp. Tåler alvor. Rask: under 1 s per bilde i skyøkta |
| Tresnitt | **aldri** | | | |

**Ikke lag filmer i Blender.** Eieren vurderte det 2026-12-24 som bortkastet når ett bilde tar nesten et minutt. En ny stil skal tegnes i nettleseren og ta under 6 sekunder per bilde i 1080p uten skjermkort.

**Unngå 3D.** Eieren sa det 2026-12-25: 3D tar for lang tid å rendre, så dybden skal jukses. Bruk `dybde.js`:
flate lag med ferdig skygge (`Lag`), kamera med parallakse (`Rom`) og gulv i perspektiv (`gulv()`). Trenger du en
figur som ser rund ut, bygg den i `trelek.js` og ta bilde av hver del én gang i `start()`, som `kanal-kaare` gjør.
Det gjelder også nye filmer i papirteater og trefigurer.

Filmene er laget før kravene til tempo kom. Lær av tegningene, ikke av klippingen: plakat, trefigurer, broderi og skyggeteater klipper altfor ofte.
