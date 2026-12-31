# Flytte læreboken til lærmeg.no

Læreboken flytter fra `bok.haaland.de` til `lærmeg.no`. Maskiner skriver den nye adressen
`xn--lrmeg-sra.no`. Bruk den skrivemåten i GitHub og andre innstillinger.

## Slik henger det sammen

- Boken ligger på GitHub Pages i repoet `Eiriksbok`. Ett repo kan bare ha ett domene.
- Derfor trengs et lite repo til, `bok-flytting`. Det holder på det domenet boken ikke bruker.
- Før byttet eier `bok-flytting` det nye domenet, så vi ser at DNS og hengelås virker.
- På flyttedagen bytter de to repoene domene. Da sender `bok-flytting` alle gamle lenker videre.
- Fremgangen til eleven ligger i nettleseren og hører til adressen. `bok.haaland.de/index.html`
  sender den med, og `public/flytt.html` tar den imot. `node flytting/prov.mjs` prøver begge.
- Lydopptak eleven har gjort selv i Studio, er for store og følger ikke med.
- Fila `public/CNAME` styrer ingenting, fordi siden legges ut med GitHub Actions. Domenet
  settes under Settings, Pages.

## 1. Før byttet

1. Vent til lærmeg.no er registrert. Sjekk på <https://www.norid.no/domeneoppslag/>.
2. Slå sammen PR-en med denne fila, og se at Deploy og Tåkelandet-tjener ble grønne.
3. Lag et offentlig repo som heter `bok-flytting`. Legg inn de to filene fra
   `flytting/bok.haaland.de/`. Slå på Pages: Settings, Pages, «Deploy from a branch», `main`.
4. Bekreft at domenet er ditt: <https://github.com/settings/pages>, «Add a domain»,
   `xn--lrmeg-sra.no`. GitHub viser en TXT-linje. Legg den inn hos domeneforhandleren.
5. I `bok-flytting`: Settings, Pages, Custom domain: `xn--lrmeg-sra.no`.
6. Legg inn dette i DNS hos domeneforhandleren. Fjern andre A- og AAAA-linjer for `@` og `www`.

   | Type | Navn | Verdi |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | AAAA | @ | 2606:50c0:8000::153 |
   | AAAA | @ | 2606:50c0:8001::153 |
   | AAAA | @ | 2606:50c0:8002::153 |
   | AAAA | @ | 2606:50c0:8003::153 |
   | CNAME | www | pattidatti.github.io |

7. Vent til <https://lærmeg.no> viser «Lærmeg.no kommer snart» uten advarsel. Det kan ta et
   døgn. Kryss av for «Enforce HTTPS».
8. Google Cloud, prosjektet `eiriksbok`, «Credentials»: har nettnøkkelen en liste over tillatte
   nettsteder, legger du til `https://xn--lrmeg-sra.no/*`. Uten det kan ikke Quiz Battle startes.
   Legg også domenet til i Firebase under Authentication, Settings, «Authorized domains».

## 2. Flyttedagen

Velg en kveld. Boken kan være nede noen minutter, i verste fall en time.

1. `bok-flytting`: Settings, Pages, fjern domenet.
2. `Eiriksbok`: Settings, Pages, sett Custom domain til `xn--lrmeg-sra.no`.
3. `bok-flytting`: sett Custom domain til `bok.haaland.de`.
4. Sett på «Enforce HTTPS» i begge. DNS for `bok.haaland.de` skal ikke røres.
5. Prøv: en gammel lenke, Min læring, en film, Quiz Battle og Eventyrmarka.

Går noe galt: bytt domenene tilbake i samme rekkefølge.

## 3. Etter byttet

- Bytt `bok.haaland.de` i dokumenter og rutiner i repoet: `CLAUDE.md`, `package.json`,
  `public/CNAME`, `cloudflare/taakelandet/sjekk.mjs`, `docs/STATISTIKK.md`,
  `storfilm/FILMRUTINE.md`, `storfilm/OYARUTINE.md`, `storfilm/MATTERUTINE.md`,
  `.agent/workflows/daily_content_routine.md`, `daily_microgame_routine.md` og
  `film_vedlikehold.md`. Skriv `https://xn--lrmeg-sra.no/` i lenker og `lærmeg.no` i tekst.
- Bytt adressen i rutinen `eiriksbok-daily-tilbakemelding` på claude.ai/code/routines. Den står
  også i tre rutiner som er av: kompetansemal-sync, feedback-digest og quality-audit.
- Filmer som er ferdige, viser den gamle adressen på rulleteksten. De trenger ikke lages på nytt.
- La `bok-flytting` stå så lenge du eier haaland.de. Lenker i Teams og på ark virker da.
- Etter et skoleår: ta bort den gamle adressen fra `src/lib/adresse.ts`, `wrangler.toml` og
  lenka i «Min læring».
