import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

import { visualizer } from 'rollup-plugin-visualizer';

// Pakke -> vendor-chunk. Matches på eksakt pakkenavn (ikke prefiks), slik at
// f.eks. 'react' ikke sluker 'react-chartjs-2'.
const CHUNK_BY_PACKAGE: Record<string, string> = {
  react: 'vendor',
  'react-dom': 'vendor',
  'react-router': 'vendor',
  'react-router-dom': 'vendor',
  'framer-motion': 'vendor',
  scheduler: 'vendor',
  // Små, app-brede biblioteker. Uten eksplisitt plassering hoister byggeverktøyet dem
  // inn i en vilkårlig delt chunk - zustand havnet i 'three' og dro hele
  // Three.js inn i kritisk sti.
  // Kun pakker som allerede er eager (brukes fra Layout/App). canvas-confetti
  // og react-tooltip er bevisst utelatt: de brukes kun av lazy-lastede
  // komponenter, og skal bli liggende i sine egne chunks.
  zustand: 'vendor',
  clsx: 'vendor',
  'fuse.js': 'vendor',
  'lucide-react': 'ui',
  '@heroicons/react': 'ui',
  three: 'three',
  '@react-three/fiber': 'three',
  '@react-three/drei': 'three',
  '@dimforge/rapier3d-compat': 'rapier',
  firebase: 'firebase',
  'chart.js': 'charts',
  'react-chartjs-2': 'charts',
  'd3-geo': 'd3',
  'd3-scale': 'd3',
  'topojson-client': 'd3',
  '@dnd-kit/core': 'dnd',
  '@dnd-kit/sortable': 'dnd',
  '@dnd-kit/utilities': 'dnd',
  '@tanstack/react-query': 'query',
};

/** Trekker ut pakkenavnet ('@scope/navn' eller 'navn') fra en modul-id. */
function packageOf(id: string): string | null {
  const marker = 'node_modules/';
  const i = id.lastIndexOf(marker);
  if (i === -1) return null;
  const parts = id.slice(i + marker.length).split('/');
  return parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];
}

/**
 * Kode byggeverktøyet lager selv. Den tilhører ingen pakke, og havner ellers i en
 * vilkårlig chunk. Da må forsiden laste hele den chunken (Three.js eller diagrammene)
 * for å få tak i noen få linjer.
 */
const HJELPEKODE = [
  'vite/preload-helper',
  'vite/modulepreload-polyfill',
  'commonjsHelpers',
  '@oxc-project+runtime',
  '@oxc-project/runtime',
];

/** Hvilken fast chunk en modul skal ligge i. null = la Rolldown bestemme. */
function chunkFor(id: string): string | null {
  if (HJELPEKODE.some((navn) => id.includes(navn))) return 'vendor';

  const pkg = packageOf(id);
  if (!pkg) return null;

  // Firebase sine interne @firebase/*-pakker skal følge 'firebase'.
  if (pkg.startsWith('@firebase/')) return 'firebase';

  return CHUNK_BY_PACKAGE[pkg] ?? null;
}

// Rekkefølgen betyr noe: en chunk drar med seg det den bygger på, med mindre en
// tidligere chunk alt har tatt det. 'vendor' må stå først. Ellers tar 'three' med seg
// react og zustand, og hele Three.js lastes på HVER side.
// Ikke bruk `includeDependenciesRecursively: false` i stedet: da bygger alt grønt, men
// filene kjører i feil rekkefølge og hele siden blir blank.
const FASTE_CHUNKS = [
  'vendor',
  'ui',
  'query',
  'firebase',
  'd3',
  'dnd',
  'charts',
  'rapier',
  'three',
];

// https://vitejs.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    // Bundle-statistikk (stats.html) er bare nødvendig når man analyserer bundelen.
    // Med gzip/brotli-beregning for over 2000 chunks kostet den mye minne og tid i
    // hvert bygg. Kjør `ANALYZE=1 npx vite build` når du trenger den.
    ...(process.env.ANALYZE
      ? [
          visualizer({
            open: false,
            gzipSize: true,
            brotliSize: true,
            filename: 'stats.html',
          }),
        ]
      : []),
  ],
  optimizeDeps: {
    exclude: ['@dimforge/rapier3d-compat'],
  },
  build: {
    // Vite 8 krever ellers Chrome 111 eller nyere. Mange elever har eldre Chromebooker.
    target: ['es2020', 'chrome87', 'edge88', 'firefox78', 'safari14'],
    chunkSizeWarningLimit: 1500,
    // Vite gzip-beregner hver chunk bare for å skrive ut størrelser i loggen.
    reportCompressedSize: false,
    rolldownOptions: {
      // Strip støyende logging fra prod-bundle; warn/error beholdes
      treeshake: { manualPureFunctions: ['console.log', 'console.count', 'console.debug'] },
      output: {
        codeSplitting: {
          groups: FASTE_CHUNKS.map((navn, i) => ({
            name: navn,
            priority: FASTE_CHUNKS.length - i,
            test: (id: string) => chunkFor(id) === navn,
          })),
        },
      },
    },
  },
});
