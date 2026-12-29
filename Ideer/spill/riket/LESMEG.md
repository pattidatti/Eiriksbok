# Riket: prøve på et sandkasse-MMO

En prøve, ikke en del av appen. Bakgrunnen og planen står i `docs/Design documents/mmo-undersokelse.md`.

**Privat lenke:** https://claude.ai/artifact/AvzEDPPd1n6CfcZtHAGTh3

| Fil | Hva |
|---|---|
| `index.html` | Siden, knappene og utseendet rundt spillet |
| `riket.js` | Spillet: teiger, bygging, folk, naboriker, titler, kamp, kamera |
| `land.js` | Terrenget, sekskantene, grensene, stiene, vannet og gresset |
| `modeller.js` | Alle husene, trærne og figurene, bygd i kode |
| `lyd.js` | Lyder laget i nettleseren |
| `server/` | Testtjener for Cloudflare Durable Objects, og roboter som måler den. **Ikke koblet til spillet ennå, og ikke lagt ut.** |

## Kjøre den lokalt

Three.js hentes fra jsdelivr, så maskinen må være på nett. Fra denne mappa:

```bash
npx serve .
```

`window.__prove` gir tilgang til spillet for tester: `steg(sekunder)`, `begynn()`, `seVekst()`, `taOver()`.

## Måle tjeneren

Krever Node 22 og `wrangler`. Fra `server/`:

```bash
npx wrangler dev --port 8798 --local
```

I et annet vindu, 100 roboter på samme torg i to minutter:

```bash
SAMLET=1 node bot.mjs 100 120
```

`/tall` og `/tak` i `worker.js` er bare for testen, og må bort før noe legges ut.
