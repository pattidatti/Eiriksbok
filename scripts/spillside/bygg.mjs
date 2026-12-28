// Pakker et spill som én HTML-fil uten resten av nettsiden, så det kan prøves på mobil fra en lenke.
//   node scripts/spillside/bygg.mjs kureren ut/kureren.html
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SPILL = {
    kureren: {
        tittel: 'Kureren',
        komponent: 'Kureren',
        sok: 'Snikespill fra Norge i 1943, på norsk. Spilleren er kurer, går i skyggen forbi vakter, kaster stein, henter nyheter fra en skjult radio og bygger en gruppe der få kjenner hverandre. Åtte korte øvelser og tre netter. Mørkt kart sett ovenfra, stealth.',
        bunn: '#1d2433',
    },
    byggmesteren: {
        tittel: 'Byggmesteren',
        komponent: 'Byggmester',
        sok: 'Fysikkspill på norsk om å bygge med stein. Spilleren tegner bjelker, buer og støtter, tar bort stillaset og ser om bygget står. Korte øvelser om trykk, strekk og skyv, så bru, hall og kirke. Brobygger, bridge builder.',
        bunn: '#e3e7ec',
    },
};

const [, , navn, ut] = process.argv;
const spill = SPILL[navn];
if (!spill || !ut) {
    console.error('Bruk: node scripts/spillside/bygg.mjs <kureren|byggmesteren> <fil.html>');
    process.exit(1);
}
const rot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkdtempSync(join(rot, 'node_modules/.spillside-'));
try {
    writeFileSync(
        join(tmp, 'side.css'),
        `@import 'tailwindcss' source(none);
@import '${rot}/src/styles/tema.css';
@source '${rot}/src/features/${navn}';
@source '${rot}/src/components/ui';
html, body { margin: 0; height: 100%; overflow: hidden; overscroll-behavior: none; background: ${spill.bunn}; }
body { font-family: var(--font-sans); color: var(--color-blekk); -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
#rot { position: fixed; inset: 0; }`
    );
    writeFileSync(
        join(tmp, 'side.tsx'),
        `import { createRoot } from 'react-dom/client';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import './side.css';
import { ${spill.komponent} as Spill } from '${rot}/src/features/${navn}/${spill.komponent}';
createRoot(document.getElementById('rot')!).render(<Spill />);`
    );
    await build({
        root: rot,
        configFile: false,
        publicDir: false,
        logLevel: 'warn',
        plugins: [react()],
        define: { 'process.env.NODE_ENV': '"production"' },
        build: {
            outDir: join(tmp, 'ut'),
            assetsInlineLimit: 1e8,
            cssCodeSplit: false,
            lib: {
                entry: join(tmp, 'side.tsx'),
                formats: ['iife'],
                name: 'Spillside',
                fileName: 'side',
            },
        },
    });
    const filer = readdirSync(join(tmp, 'ut'));
    const les = (slutt) =>
        readFileSync(
            join(
                tmp,
                'ut',
                filer.find((f) => f.endsWith(slutt))
            ),
            'utf8'
        );
    const js = les('.js').replaceAll('</script', '<\\/script');
    mkdirSync(dirname(resolve(ut)), { recursive: true });
    writeFileSync(
        ut,
        `<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="utf-8">
<title>${spill.tittel}</title>
<meta name="claude:search" content="${spill.sok}">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>${les('.css')}</style>
</head>
<body>
<div id="rot"></div>
<script>${js}</script>
</body>
</html>
`
    );
    console.log(`${ut}: ${(readFileSync(ut).length / 1024).toFixed(0)} kB`);
} finally {
    rmSync(tmp, { recursive: true, force: true });
}
