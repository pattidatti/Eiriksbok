# Landnåm - prøver til undersøkelsen

Hører til `docs/Design documents/mmo-undersokelse.md`. Ingenting her er koblet til appen.

## Stilprøven (`index.html`, `spill.js`, `verden.js`, `lyd.js`)

En liten spillbar prøve som svarer på ett spørsmål: kan dette bli nydelig og juicy i nettleseren med mange
elever på skjermen? Medelevene er roboter. Ingenting sendes over nettet. Alt er tegnet i kode, uten
bildefiler og lydfiler. Three.js hentes fra jsdelivr.

```bash
npx vite Ideer/spill/landnam
```

`window.__prove` brukes av testene: `steg(dt)` flytter spillet fram uten å vente på klokka.

## Servertesten (`server/`)

- `worker.js`: en verden i ett Durable Object. Serveren eier posisjon, monstre, varer og penger.
- `bot.mjs`: kobler til N roboter som går, slår og handler, og sjekker at ingen varer blir til eller forsvinner.
- `okonomi.mjs`: leker gjennom seks uker økonomi med 1, 5, 30 og 300 elever. Tallene er gjettet. Bare
  sammenhengene er interessante.

```bash
cd Ideer/spill/landnam/server
npx wrangler@4 dev --port 8799
```

I et annet vindu (Node 22 eller nyere):

```bash
node bot.mjs 60 12 klynge
```

Uten `klynge` sprer robotene seg over kartet. Med `klynge` står alle på samme sted, som er det tyngste.
