---
description: Designprinsipper og teknisk implementasjon for nye interaktive læringskomponenter. Håndhever lyst tema, pedagogisk fokus og juicy feedback.
---

# Skill: Build Interactive Component

Bruk denne skillet når du skal lage en ny interaktiv læringskomponent til artikler eller læringsstier.

---

## Design Law — Ikke forhandlingsbart

### 1. Lys bakgrunn alltid
- Base: `bg-side` (hvit), med `bg-band` for flater inni. **Aldri** `bg-slate-900`, `bg-gray-900` eller andre mørke baser som default.
- Komponenten har ikke sin egen mørk-modus — den arver omgivelsene.

### 2. Én pedagogisk kjerne
Definer **lyspære-øyeblikket** FØR du skriver én linje kode:
> *"Etter denne interaksjonen skal eleven forstå/føle/kunne: ___"*

Én ting. Ikke tre. Én. Resten er støy.

### 3. Fem-sekunders-regelen
Eleven skal vite **nøyaktig hva de skal gjøre** innen 5 sekunder. Ingen velkomstmodal. Ingen instruksjonsmodus. Ingen forklaringsskjerm. Handlingen er synlig og åpenbar fra første render.

### 4. Juicy feedback — checklist
- [ ] **Umiddelbar respons** på absolutt alle klikk/dra/skriv (visuelt, ikke bare state)
- [ ] **Suksessanimasjon** ved fullføring (Framer Motion, ikke bare fargeskift)
- [ ] **Tydelig completion-state** — eleven vet utvetydig at de er ferdige
- [ ] **Reset-knapp** alltid tilgjengelig (aldri skjult bak en annen modal)

### 5. Ingen intern scrolling
Hele komponenten passer i sin plass i artikkelen. Ingen `overflow-y-auto` inni komponenten. Hvis innholdet er for mye, del det opp i steg — ikke skroll.

---

## Visuell Standard — Color & Shape Law

Alle oppgaver deler ett skall. Det ligger i `src/styles/tema.css` (klassene `oppgave`, `oppgave-topp`,
`oppgave-tittel`, `oppgave-under`), så rammen til alle oppgavene endres på ett sted. Se det på
`/admin/design`. Skriv aldri egen ramme eller topp. Farger inni oppgaven skal bety noe (riktig, feil,
to sider mot hverandre), ikke pynte.

| Element | Tailwind-klasser |
|---|---|
| Ramme | `oppgave` (kant, hjørner og bakgrunn) |
| Topp | `oppgave-topp` med `oppgave-tittel` og `oppgave-under` |
| Flate inni oppgaven | `bg-band rounded-rad` |
| Kort og valg inni | `border-2 border-linje rounded-rad`, valgt: `border-blekk bg-valgt` |
| Tekst | `text-blekk`, forklaringer `text-dempet`. Minst `text-under` (15 px) |
| Fokus | `focus-ring` på alt som kan trykkes |
| Skygge, gradient, glass | Ikke bruk |
| Ikon ved tittelen, STORE BOKSTAVER | Ikke bruk |
| Primær CTA | `<Button>` fra `src/components/ui/Button` |
| Sekundær CTA | `<Button variant="rolig">` |
| Skrivefelt, valg, faner | `TextField`, `Choices`, `SelectField`, `Tabs` fra `src/components/ui/` |
| Suksess-tilstand | `bg-emerald-50 text-emerald-900 rounded-rad` |
| Feil-tilstand | `bg-rose-50 text-rose-900 rounded-rad` |
| Nøytral info | `bg-band text-blekk rounded-rad` |
| Ikoner | Lucide React, bare der de forklarer noe |
| Animasjoner | Framer Motion **kun** — ikke CSS transitions for state-endringer |

---

## Anbefalt Anatomisk Struktur

```
┌───────────────────────────────────────┐
│ Komponenttittel / Mål                 │  ← Lys header, klar hensikt
├───────────────────────────────────────┤
│                                       │
│  [Primær interaksjonsflate]           │  ← Kjerneaktiviteten
│                                       │
├───────────────────────────────────────┤
│ [Feedback-sone]                       │  ← Alltid synlig (ikke conditional render)
├───────────────────────────────────────┤
│ [Primær CTA]          [Tilbakestill] │  ← Faste posisjoner, konsistente på tvers
└───────────────────────────────────────┘
```

- **Header**: Tittel + én-linje-beskrivelse av hva eleven skal gjøre
- **Interaksjonsflate**: Kjernen. Ingen distraksjoner rundt den.
- **Feedback-sone**: Alltid til stede i DOM-et. Vis en nøytral placeholder-tekst når ingen feedback ennå.
- **Kontrollrad**: Primær CTA til venstre, "Tilbakestill"-knapp til høyre.

---

## Tilstandsmaskin-mønster

Alle komponenter følger én av disse to modellene — velg én og hold deg til den:

**Enkel (for enkeltinteraksjoner):**
```
idle → active → complete
```

**Flerstegs (for sekvensielle aktiviteter):**
```
step-0 → step-1 → step-2 → ... → done
```

Bruk en `type State = 'idle' | 'active' | 'complete'` union type — aldri en løs streng.

---

## Teknisk Implementasjon

### Filstruktur
- Fil: `src/components/content/interactive/[KomponentNavn].tsx`
- Named export **kun** — ingen default export
- Inline prop-interface øverst i filen

### Kodemal

```tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../ui/Button';

interface [KomponentNavn]Props {
    title?: string;
    // ... props
}

type Phase = 'idle' | 'active' | 'complete';

export function [KomponentNavn]({ title = 'Standard tittel', ...props }: [KomponentNavn]Props) {
    const [phase, setPhase] = useState<Phase>('idle');

    const handleReset = () => {
        setPhase('idle');
        // reset other state
    };

    return (
        <div className="oppgave my-8">
            {/* Header */}
            <div className="oppgave-topp">
                <div>
                    <h3 className="oppgave-tittel">{title}</h3>
                    <p className="oppgave-under">Én linje — hva eleven skal gjøre</p>
                </div>
            </div>

            {/* Primær interaksjonsflate */}
            <div className="p-6">
                {/* ... */}
            </div>

            {/* Feedback-sone */}
            <AnimatePresence mode="wait">
                {phase !== 'idle' && (
                    <motion.div
                        key={phase}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mx-6 mb-4 rounded-rad bg-emerald-50 px-4 py-3 text-emerald-900"
                    >
                        {/* Feedback-tekst */}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Kontrollrad */}
            <div className="px-6 pb-5 flex items-center justify-between">
                <Button onClick={() => setPhase('complete')}>Bekreft / Send</Button>
                <Button variant="rolig" onClick={handleReset}>
                    Tilbakestill
                </Button>
            </div>
        </div>
    );
}
```

### Registrering i ComponentRegistry

1. Legg til lazy import i `src/components/ComponentRegistry.tsx`:
```tsx
const [KomponentNavn] = lazy(() =>
    import('./content/interactive/[KomponentNavn]').then((m) => ({ default: m.[KomponentNavn] }))
);
```

2. Legg til i `componentRegistry`-objektet:
```tsx
[KomponentNavn]: [KomponentNavn],
```

### JSON-referanse i artikler

```json
{ "type": "component", "name": "[KomponentNavn]", "props": { ... } }
```

---

## Valideringsliste — Sjekkpunkter før du er ferdig

- [ ] Skallet `oppgave` og knappene fra `src/components/ui/` er brukt, ingen egne hex-koder
- [ ] `node scripts/check-dead-classes.mjs` er grønn
- [ ] Lyst tema — ingen `bg-slate-900` eller annen mørk base
- [ ] Lyspære-øyeblikket er definert og tydelig i UX
- [ ] Fem-sekunders-regelen bestås — ingen instruksjonsskjerm nødvendig
- [ ] Feedback på absolutt alle interaksjoner
- [ ] Suksessanimasjon ved fullføring (Framer Motion)
- [ ] Reset-knapp er synlig og funksjonell
- [ ] Ingen intern scrolling (`overflow-y-auto` er forbudt inni komponenten)
- [ ] Responsiv ned til 768px bredde
- [ ] Named export (ikke default)
- [ ] Prop-interface er inline og typet
- [ ] Framer Motion for animasjoner — ikke CSS transitions for state
- [ ] Registrert i `ComponentRegistry.tsx` med lazy import
- [ ] Testet i en artikkel med `{ "type": "component", "name": "..." }`
