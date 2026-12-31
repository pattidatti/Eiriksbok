# Flytte læreboken til lærmeg.no

Læreboken flytter fra `bok.haaland.de` til `lærmeg.no`. Maskiner skriver den nye adressen
`xn--lrmeg-sra.no`. Bruk den skrivemåten i Cloudflare og andre innstillinger.

## Slik henger det sammen

- **lærmeg.no ligger hos Cloudflare** (`cloudflare/bok/`), som alt har filmene og tjeneren til
  Eventyrmarka. **bok.haaland.de ligger på GitHub Pages** som før. Hver deploy legger ut begge.
- Derfor kan alt prøves på lærmeg.no mens elevene bruker den gamle adressen.
- Til slutt blir bok.haaland.de en liten side som sender alle videre til samme sted på lærmeg.no.
- Fremgangen til eleven ligger i nettleseren og hører til adressen. `bok.haaland.de/index.html`
  sender den med, og `public/flytt.html` tar den imot. `node flytting/prov.mjs` prøver begge.
- Lydopptak eleven har gjort selv i Studio, er for store og følger ikke med.
- Domenet er kjøpt hos Domeneshop. DNS for bok.haaland.de skal ikke røres.

## Stegene

1. **Slå sammen PR-en med denne fila.** Da ligger boken på testadressen
   <https://laermeg.eiriksbok.workers.dev>. Elevene merker ingenting.
2. **Flytt styringen av domenet til Cloudflare.**
   - Cloudflare: «Add a domain», `xn--lrmeg-sra.no`, gratisplanen. Du får to navnetjenere.
   - Domeneshop: «Mine domener», lærmeg.no, «Navnetjenere». Slå av DNSSEC, og vent et døgn.
     Det var på 2026-12-31. Byttes navnetjenerne for tidlig, kan domenet slutte å virke for noen.
   - Domeneshop: bytt så navnetjenerne til de to fra Cloudflare. Det kan ta opptil et døgn.
3. **Koble domenet til boken.** Når Cloudflare viser domenet som «Active», tas `#` bort foran
   `routes` i `cloudflare/bok/wrangler.toml`, og `cloudflare/www/` legges ut. Stopper det på
   tilgang, må nøkkelen `CLOUDFLARE_API_TOKEN` få «Zone, Workers Routes, Edit» for domenet.
4. **Tillat adressen hos Google.** Har nettnøkkelen i Google Cloud (prosjektet `eiriksbok`,
   «Credentials») en liste over nettsteder, legges `https://xn--lrmeg-sra.no/*` til. Legg også
   domenet til i Firebase: Authentication, Settings, «Authorized domains».
5. **Prøv lærmeg.no:** en artikkel, Min læring, en film, Quiz Battle og Eventyrmarka.
6. **Gjør lærmeg.no til hovedadressen.** Bytt `https://bok.haaland.de` til `https://xn--lrmeg-sra.no` i
   `og:image` i `index.html`, og vent til det er lagt ut. Da peker delingsbilder, sidekartet og
   hovedadressen til Google på lærmeg.no. Dette må skje **før** steg 7, ellers forsvinner bildene.
7. **Send elevene videre.** Skriv `GAMMEL_ADRESSE: videresend` i `.github/workflows/deploy.yml`.
   Går noe galt, skriver du `boken` igjen.

## Etter byttet

- **Google:** Gå til <https://search.google.com/search-console>, velg «Domene» og skriv `xn--lrmeg-sra.no`.
  Google gir en TXT-linje som legges inn i DNS hos Cloudflare. Send så inn
  `https://xn--lrmeg-sra.no/sitemap.xml` under «Nettstedskart». Ikke gjør det for bok.haaland.de.
- Bytt `bok.haaland.de` i `README.md`, `CLAUDE.md`, `package.json`, `cloudflare/taakelandet/sjekk.mjs`,
  `storfilm/FILMRUTINE.md`, `storfilm/OYARUTINE.md`, `storfilm/MATTERUTINE.md` og
  `.agent/workflows/` (`daily_content_routine.md`, `daily_microgame_routine.md`,
  `film_vedlikehold.md`). Skriv `https://xn--lrmeg-sra.no/` i lenker og `lærmeg.no` i tekst.
  `public/CNAME` skal stå.
- Bytt adressen i rutinen `eiriksbok-daily-tilbakemelding` på claude.ai/code/routines. Den står
  også i tre rutiner som er av: kompetansemal-sync, feedback-digest og quality-audit.
- Filmer som er ferdige, viser den gamle adressen på rulleteksten. De trenger ikke lages på nytt.
- La videresendingen stå så lenge du eier haaland.de. Da virker lenker i Teams og på ark.
- Etter et skoleår: ta bort den gamle adressen fra `src/lib/adresse.ts`,
  `cloudflare/taakelandet/wrangler.toml` og lenka i «Min læring».
