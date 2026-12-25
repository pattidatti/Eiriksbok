import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// Schibsted Grotesk er skriften i hele appen (valgt i src/styles/tema.css). Den
// selvhostes via Fontsource, så woff2-en kommer fra samme origin som appen og
// ikke fra fonts.googleapis.com, som ofte er tregt på skolenett. Det er én
// variabel fil for alle vektene, og nettleseren henter bare latin-utgaven
// (æ, ø og å ligger i Latin-1).
import '@fontsource-variable/schibsted-grotesk/wght.css';
// Outfit brukes ikke lenger i selve appen, men over hundre mikrospill og filmer
// nevner den ved navn. En vekt lastes først ned når tekst på siden bruker den.
import '@fontsource/outfit/latin-300.css';
import '@fontsource/outfit/latin-400.css';
import '@fontsource/outfit/latin-500.css';
import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-700.css';
import '@fontsource/outfit/latin-900.css';
// OpenDyslexic selvhostes via Fontsource. Nettleseren laster først ned woff2-en
// når dysleksimodus faktisk er på og tekst matcher @font-face, så dette koster
// ingenting for elever som ikke bruker modusen.
import '@fontsource/opendyslexic/400.css';
import '@fontsource/opendyslexic/700.css';
import './index.css';
import App from './App.tsx';
import { fetchRegistry, fetchManifest } from './utils/contentLoader';

// Boot-prefetch: varm opp modulcachen i contentLoader mens appen laster,
// slik at første navigasjon ikke venter på manifest + content-index (~550 KB).
fetchRegistry().catch(() => {});
fetchManifest().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity, // Content is static for the session
      refetchOnWindowFocus: false,
    },
  },
});

const rootElement = document.getElementById('root');

if (!rootElement) {
  document.body.innerHTML = '<div style="color: red; padding: 20px;">Critical Error: Root element not found.</div>';
} else {
  try {
    createRoot(rootElement).render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </StrictMode>,
    );
  } catch (e) {
    console.error("Failed to render app:", e);
    rootElement.innerHTML = `<div style="color: red; padding: 20px;">
      <h1>Critical Startup Error</h1>
      <pre>${e instanceof Error ? e.message : String(e)}</pre>
      <pre>${e instanceof Error ? e.stack : ''}</pre>
    </div>`;
  }
}
