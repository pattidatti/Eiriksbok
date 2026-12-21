#!/usr/bin/env node
// Skjermbilder av en artikkelfilm: ett bilde per replikk (scene x beat), kontaktark per
// scene, og en kort ekte avspilling fra startskjermen. Feiler ved sidefeil, konsollfeil
// eller visualer som mangler.
//
// Krever en Vite-dev-server (låsen ?scene=&beat= finnes bare i dev).
//
// Bruk:
//   node scripts/shots-film.mjs historie/industriell-revolusjon/titanic
//   node scripts/shots-film.mjs <sti> --port 5173 --scener 0,5   # bare noen scener
//
// Ut: .screenshots/film/<leksjon>/sNN-bM.png og .screenshots/film/<leksjon>/ark-sNN.png
// Les arkene (ett bilde per scene, og ark-sNN-2.png når scenen har mer enn seks beats), ikke
// enkeltbildene.
//
// Med --scener tas bare de scenene på nytt. Bildene og arkene for de andre scenene blir
// liggende, så vurdereren alltid kan få hele settet.
//
// Hvert bilde sjekkes også for tekst som overlapper annen tekst, er kuttet i bildekanten,
// står kloss inntil en annen SVG-merkelapp, stikker ut av SVG-kortet sitt (en `rect` rett før
// teksten i samme gruppe, eller en `circle`/`ellipse` som kort), har en fylt SVG-figur tegnet oppå seg, eller ligger under en
// HTML-boks (målt i DOM, også merkelapper over 3D-lerretet og HTML-tekst uten egen bakgrunn).
// Loddrett SVG-tekst (rotate(-90)) måles langs sin egen linje. Den melder også en pil (`marker-end`)
// som går gjennom SVG-tekst, og to kort (SVG-`rect` med tekst, eller HTML-bokser med bakgrunn)
// som ligger oppå hverandre, og et SVG-kort som stikker ut over bildekanten. Funnene står i overlapp.txt og
// stopper skriptet. Tekst tegnet inne i WebGL ser sjekken ikke.
//
// 3D-scener venter til kameraet har glidd fram (se ventTilRo). Mangler sharp, lages
// kontaktarket med Playwright i stedet.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const sti = args.find((a) => !a.startsWith('--') && !/^\d/.test(a));
const opt = (n, d) => {
    const i = args.indexOf(`--${n}`);
    return i >= 0 ? args[i + 1] : d;
};
if (!sti) {
    console.error('Bruk: node scripts/shots-film.mjs <fag>/<emne>/<leksjon> [--port 5173] [--scener 0,3]');
    process.exit(2);
}
const port = opt('port', '5173');
const kunScener = opt('scener', null)?.split(',').map(Number);
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const manus = JSON.parse(fs.readFileSync(path.join(ROT, 'src/features/film/manus', `${sti}.json`), 'utf8'));
const ut = path.join(ROT, '.screenshots/film', path.basename(sti));
if (kunScener) {
    // Bare scenene som tas på nytt. Resten av settet beholdes til vurderingen.
    fs.mkdirSync(ut, { recursive: true });
    const nr = new Set(kunScener.map((n) => String(n).padStart(2, '0')));
    for (const f of fs.readdirSync(ut)) {
        const m = f.match(/^(?:ark-)?s(\d{2})/);
        if (m && nr.has(m[1])) fs.rmSync(path.join(ut, f));
    }
} else {
    fs.rmSync(ut, { recursive: true, force: true });
    fs.mkdirSync(ut, { recursive: true });
}

/**
 * Tekst som overlapper annen tekst, eller som går ut over bildekanten. Kjøres i siden.
 * Hver tekstnode måles med Range (den faktiske teksten, ikke boksen rundt). Tekst som
 * nesten er usynlig (opacity < 0,35) teller ikke, for det er bevisst dempet bakgrunn.
 */
function finnOverlapp() {
    const rot = document.querySelector('.aspect-video');
    if (!rot) return [];
    const R = rot.getBoundingClientRect();
    const bokser = [];
    const gaa = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = gaa.nextNode())) {
        const tekst = n.textContent.replace(/\s+/g, ' ').trim();
        if (!tekst) continue;
        let o = 1;
        let skjult = false;
        for (let e = n.parentElement; e && e !== rot.parentElement; e = e.parentElement) {
            const cs = getComputedStyle(e);
            if (cs.display === 'none' || cs.visibility === 'hidden') skjult = true;
            o *= parseFloat(cs.opacity || '1');
        }
        if (skjult || o < 0.35) continue;
        const r = document.createRange();
        r.selectNodeContents(n);
        // Loddrett SVG-tekst (aksetitler med rotate(-90)): linja går nedover, så overlapp måles
        // med aksene byttet om. Ellers kuttet målingen bort endene, der to aksetitler møtes.
        const ctm = n.parentElement?.closest('text')?.getScreenCTM();
        const loddrett = !!ctm && Math.abs(ctm.b) > Math.abs(ctm.a);
        for (const b of r.getClientRects()) {
            if (b.width < 3 || b.height < 3) continue;
            // Helt utenfor bildet (et sted kartet har zoomet forbi) er ikke synlig og ikke en feil.
            if (b.right <= R.left || b.left >= R.right || b.bottom <= R.top || b.top >= R.bottom) continue;
            bokser.push({ tekst, node: n, b, loddrett });
        }
    }
    const funn = [];
    for (const { tekst, b } of bokser) {
        const ut = Math.max(R.left - b.left, b.right - R.right, R.top - b.top, b.bottom - R.bottom);
        if (ut > 4) funn.push(`«${tekst.slice(0, 50)}» er kuttet i bildekanten`);
    }
    const snu = (b) => ({ left: b.top, right: b.bottom, top: b.left, bottom: b.right, width: b.height, height: b.width });
    for (let i = 0; i < bokser.length; i++) {
        for (let j = i + 1; j < bokser.length; j++) {
            const begge = bokser[i].loddrett && bokser[j].loddrett;
            const a = begge ? { ...bokser[i], b: snu(bokser[i].b) } : bokser[i];
            const c = begge ? { ...bokser[j], b: snu(bokser[j].b) } : bokser[j];
            if (a.node === c.node) continue;
            // Linjeboksen er høyere enn bokstavene (plass til Å og g). Tett stablet tekst, et
            // stort tall over etiketten sin, har boksene oppå hverandre uten at bokstavene
            // rører. Sammenlign derfor bare det midterste av hver boks.
            const kutt = (b) => ({ top: b.top + b.height * 0.18, bottom: b.bottom - b.height * 0.18 });
            const ka = kutt(a.b);
            const kc = kutt(c.b);
            const w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left);
            const h = Math.min(ka.bottom, kc.bottom) - Math.max(ka.top, kc.top);
            // To SVG-merkelapper på samme linje som står kloss inntil hverandre, leses som én
            // tekst («Hvalfett» + «To ganger om dagen»), selv om de ikke overlapper.
            const tA = a.node.parentElement?.closest('text');
            const tC = c.node.parentElement?.closest('text');
            if (tA && tC && tA !== tC && h > 4 && w <= 2 && -w < 10) {
                funn.push(`«${a.tekst.slice(0, 50)}» står kloss inntil «${c.tekst.slice(0, 50)}»`);
                continue;
            }
            if (w <= 2 || h <= 4) continue;
            // To merkelapper på samme linje som går inn i hverandre (en tidslinje der «...ned en
            // kommisjon» møter «rapporten kommer») er en feil selv om overlappet er smalt.
            // Linjer over hverandre (et stort tall over etiketten sin) er det ikke, selv om
            // linjeboksene deres overlapper: da ligger midtpunktene for langt fra hverandre.
            const midtA = (a.b.top + a.b.bottom) / 2;
            const midtC = (c.b.top + c.b.bottom) / 2;
            const sammeLinje = Math.abs(midtA - midtC) < Math.min(a.b.height, c.b.height) / 2;
            const minste = Math.min(a.b.width * a.b.height, c.b.width * c.b.height) * 0.64;
            if (!sammeLinje && (w * h) / minste < 0.15) continue;
            // Samme tekst nesten nøyaktig oppå seg selv er en node som er lagt inn to ganger (et
            // strengbytte som traff to steder), ikke et layoutproblem.
            const likBoks = Math.abs(a.b.left - c.b.left) < 3 && Math.abs(a.b.top - c.b.top) < 3;
            if (a.tekst === c.tekst && likBoks) {
                funn.push(`«${a.tekst.slice(0, 50)}» står to ganger oppå seg selv - duplisert node i koden, sjekk siste strengbytte`);
                continue;
            }
            funn.push(`«${a.tekst.slice(0, 50)}» overlapper «${c.tekst.slice(0, 50)}»`);
        }
    }
    // Tekst som ligger under en HTML-boks med bakgrunn (et faktakort over kartet, et sitatkort
    // over en DOM-etikett uten bakgrunn). Tekst mot tekst fanger ikke det, for boksen kan ha
    // annen tekst eller ingen.
    for (const { tekst, node, b } of bokser) {
        const svg = node.parentElement?.closest('svg');
        const eier = svg ?? node.parentElement;
        if (!eier) continue;
        const x = (b.left + b.right) / 2;
        const y = (b.top + b.bottom) / 2;
        if (x < R.left || x > R.right || y < R.top || y > R.bottom) continue;
        const topp = document.elementFromPoint(x, y);
        if (!topp || topp instanceof SVGElement || topp.tagName === 'CANVAS' || topp.contains(eier) || topp.contains(node) || eier.contains(topp)) continue;
        // En boks som står før teksten i DOM-en er tegnet under den. Tekst med
        // `pointer-events: none` (overskriftsbrikken) blir hoppet over av elementFromPoint, som
        // da traff bakgrunnen til <Flate bakgrunn> under og meldte «ligger under en boks».
        if (topp.compareDocumentPosition(eier) & Node.DOCUMENT_POSITION_FOLLOWING) continue;
        // HTML-tekst: bare bokser inne i bildet (ikke spillerens egne lag over det).
        if (!svg && !rot.contains(topp)) continue;
        for (let e = topp; e && !e.contains(eier) && (svg || rot.contains(e)); e = e.parentElement) {
            const cs = getComputedStyle(e);
            const alfa = cs.backgroundColor.match(/[\d.]+/g)?.[3];
            const dekker = cs.backgroundColor !== 'transparent' && (alfa === undefined || parseFloat(alfa) > 0.5);
            if (dekker && parseFloat(cs.opacity) > 0.5) {
                funn.push(`«${tekst.slice(0, 50)}» ligger under en boks («${(e.textContent ?? '').trim().slice(0, 30)}»)`);
                break;
            }
        }
    }
    // SVG-tekst som en figur er tegnet oppå (legioner over et bynavn): en fylt SVG-form senere i
    // treet ligger øverst midt på teksten, eller på minst to av fire punkter langs den (et ikon
    // som dekker halve ordet, «København» under en krone, treffer ikke midten).
    const figurOver = (t, x, y) => {
        if (x < R.left || x > R.right || y < R.top || y > R.bottom) return null;
        const topp = document.elementFromPoint(x, y);
        if (!(topp instanceof SVGGeometryElement) || topp.closest('text') || !t.ownerSVGElement?.contains(topp)) return null;
        if (!(t.compareDocumentPosition(topp) & Node.DOCUMENT_POSITION_FOLLOWING)) return null;
        const cs = getComputedStyle(topp);
        const fyllAlfa = parseFloat(cs.fill.match(/rgba\(.*,\s*([\d.]+)\)$/)?.[1] ?? '1');
        // En figur i en gruppe som er skjult med opacity 0 (innhold fra en senere beat) treffes
        // likevel av elementFromPoint. Gang derfor med opaciteten til alle foreldrene.
        let synlig = fyllAlfa * parseFloat(cs.fillOpacity);
        for (let e = topp; e && e !== rot.parentElement; e = e.parentElement) {
            const ce = getComputedStyle(e);
            if (ce.display === 'none' || ce.visibility === 'hidden') synlig = 0;
            synlig *= parseFloat(ce.opacity || '1');
        }
        return cs.fill === 'none' || synlig < 0.5 ? null : topp;
    };
    for (const { tekst, node, b, loddrett } of bokser) {
        const t = node.parentElement?.closest('text');
        if (!t) continue;
        const midt = figurOver(t, (b.left + b.right) / 2, (b.top + b.bottom) / 2);
        const langs = [0.15, 0.3, 0.7, 0.85]
            .map((f) => (loddrett ? figurOver(t, (b.left + b.right) / 2, b.top + b.height * f) : figurOver(t, b.left + b.width * f, (b.top + b.bottom) / 2)))
            .filter(Boolean);
        // Et kort (en `rect` minst like høy som teksten) som dekker bare enden av en kartetikett,
        // er nok: Lofthus-kortet over et stedsnavn traff ett av fire punkter og ble ikke meldt.
        const kort = langs.find((f) => f.tagName.toLowerCase() === 'rect' && f.getBoundingClientRect().height >= b.height);
        const topp = midt ?? (langs.length >= 2 ? langs[0] : (kort ?? null));
        if (topp) funn.push(`«${tekst.slice(0, 50)}» har en figur (${topp.tagName.toLowerCase()}) tegnet oppå seg`);
    }
    // SVG-tekst som stikker ut av kortet sitt: en `rect` (eller en `circle`/`ellipse`) med fyll
    // før teksten i samme gruppe, som teksten står midt i («Over åpent terreng = nesten
    // selvmord», «en annen» i en sirkel med r 110). Bakgrunner som dekker nesten hele bildet er
    // ikke kort. I en sirkel måles teksten mot bredden sirkelen har i tekstens høyde.
    for (const { tekst, node, b } of bokser) {
        const t = node.parentElement?.closest('text');
        if (!t || !t.parentElement) continue;
        const x = (b.left + b.right) / 2;
        const y = (b.top + b.bottom) / 2;
        let kort = null;
        let rund = false;
        for (let e = t.previousElementSibling; e; e = e.previousElementSibling) {
            const tag = e.tagName.toLowerCase();
            if (tag !== 'rect' && tag !== 'circle' && tag !== 'ellipse') continue;
            const fyll = getComputedStyle(e).fill;
            if (!fyll || fyll === 'none' || /rgba\(.*,\s*0\)$/.test(fyll)) continue;
            const r = e.getBoundingClientRect();
            if (r.width > R.width * 0.8 && r.height > R.height * 0.8) continue;
            if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
            kort = r;
            rund = tag !== 'rect';
            break;
        }
        if (!kort) continue;
        let [venstre, hoyre] = [kort.left, kort.right];
        if (rund) {
            // Halve bredden til sirkelen/ellipsen i tekstens høyde (midten av linja).
            const [cx, cy] = [(kort.left + kort.right) / 2, (kort.top + kort.bottom) / 2];
            const [rx, ry] = [kort.width / 2, kort.height / 2];
            const dy = Math.min(1, Math.abs(y - cy) / ry);
            const hb = rx * Math.sqrt(1 - dy * dy);
            [venstre, hoyre] = [cx - hb, cx + hb];
        }
        const ut = Math.max(venstre - b.left, b.right - hoyre);
        if (ut > (rund ? 6 : 3)) funn.push(`«${tekst.slice(0, 50)}» stikker ${Math.round(ut)} px ut av ${rund ? 'sirkelen sin' : 'kortet sitt'}`);
    }
    /** Opaciteten elementet faktisk vises med (0 når det eller en forelder er skjult). */
    const synlighet = (el) => {
        let o = 1;
        for (let e = el; e && e !== rot.parentElement; e = e.parentElement) {
            const ce = getComputedStyle(e);
            if (ce.display === 'none' || ce.visibility === 'hidden') return 0;
            o *= parseFloat(ce.opacity || '1');
        }
        return o;
    };
    const dekkende = (farge) => {
        if (!farge || farge === 'none' || farge === 'transparent') return false;
        const alfa = farge.match(/[\d.]+/g)?.[3];
        return alfa === undefined || parseFloat(alfa) > 0.5;
    };
    const kortTekst = (e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 30);
    // En pil (SVG-linje med `marker-end`) som går gjennom en SVG-merkelapp («Staten krever mer»
    // ble kuttet av pila). Linja prøves med punkter langs hele lengden.
    // Dempede bakgrunnsnavn (et stort «KINA» under rutene på kartet) skal rutene gå over.
    const svgTekst = bokser.filter(({ node }) => node.parentElement?.closest('text') && synlighet(node.parentElement) >= 0.7);
    /** Tekst med hvit kontur rundt bokstavene (`paint-order: stroke`) tåler en strek under seg. */
    const harKontur = (node) => {
        const t = node.parentElement?.closest('text');
        if (!t) return false;
        const cs = getComputedStyle(t);
        return cs.stroke !== 'none' && parseFloat(cs.strokeWidth) >= 2 && cs.paintOrder.startsWith('stroke');
    };
    /**
     * Tekstene en strek går synlig gjennom. Ingenting fylt mellom streken og teksten: en pil som
     * ender under kortet teksten står på, er dekket av kortet. `minTreff` er hvor mange punkter
     * langs streken som må treffe teksten.
     */
    const gjennom = (el, { minTreff = 1, konturHjelper = false } = {}) => {
        const ctm = el.getScreenCTM();
        let lengde = 0;
        try {
            lengde = el.getTotalLength();
        } catch {
            return [];
        }
        if (!ctm || !(lengde > 0)) return [];
        const treff = new Map();
        for (let l = 0; l <= lengde; l += Math.max(2, lengde / 120)) {
            const pt = el.getPointAtLength(l).matrixTransform(ctm);
            for (const { tekst, node, b } of svgTekst) {
                if (el.contains(node) || (konturHjelper && harKontur(node))) continue;
                const inn = b.height * 0.2;
                if (!(pt.x > b.left + 2 && pt.x < b.right - 2 && pt.y > b.top + inn && pt.y < b.bottom - inn)) continue;
                const stabel = document.elementsFromPoint(pt.x, pt.y);
                const iPil = stabel.indexOf(el);
                const iTekst = stabel.findIndex((e) => e.contains(node));
                if (iPil < 0 || iTekst < 0) continue;
                if (iPil < iTekst || stabel.slice(iTekst + 1, iPil).every((e) => !(e instanceof SVGGeometryElement) || getComputedStyle(e).fill === 'none'))
                    treff.set(tekst, (treff.get(tekst) ?? 0) + 1);
            }
        }
        return [...treff].filter(([, n]) => n >= minTreff).map(([t]) => t);
    };
    for (const pil of rot.querySelectorAll('svg [marker-end]')) {
        if (!(pil instanceof SVGGeometryElement) || getComputedStyle(pil).stroke === 'none' || synlighet(pil) < 0.5) continue;
        for (const t of gjennom(pil)) funn.push(`en pil går gjennom «${t.slice(0, 50)}»`);
    }
    // En vanlig strek uten pil (en stiplet grenselinje, en forsyningsstrek, en kurve) som krysser
    // en merkelapp uten kontur. Vurdereren fant fire slike i Den store nordiske krig. Lange,
    // rette akser og rutenett (`line` langs x eller y) er med vilje, og tynne eller svake streker
    // (gradnett) leses ikke som brudd i teksten.
    for (const el of rot.querySelectorAll('svg line, svg path, svg polyline')) {
        if (!(el instanceof SVGGeometryElement) || el.hasAttribute('marker-end') || el.closest('text, marker, clipPath, mask, defs')) continue;
        const cs = getComputedStyle(el);
        if (cs.stroke === 'none' || !/^(none|rgba\(.*,\s*0\))$/.test(cs.fill)) continue;
        const ctm = el.getScreenCTM();
        const skala = ctm ? Math.hypot(ctm.a, ctm.b) : 1;
        if (parseFloat(cs.strokeWidth) * skala < 1.5 || parseFloat(cs.strokeOpacity) * synlighet(el) < 0.5) continue;
        const rr = el.getBoundingClientRect();
        if (el.tagName.toLowerCase() === 'line' && (rr.width < 2 || rr.height < 2) && (rr.width > R.width * 0.4 || rr.height > R.height * 0.4)) continue;
        for (const t of gjennom(el, { minTreff: 2, konturHjelper: true })) funn.push(`en strek (${el.tagName.toLowerCase()}) går gjennom «${t.slice(0, 50)}» - stopp streken før merkelappen, eller gi teksten hvit kontur (paint-order: stroke)`);
    }
    // To SVG-kort som ligger oppå hverandre («Revidert nasjonalbudsjett» over «Vedtatt» i en
    // tidslinje). Et kort er en fylt `rect` med en tekst etter seg i samme gruppe som står inni den.
    const svgKort = [];
    for (const r of rot.querySelectorAll('svg rect')) {
        if (!dekkende(getComputedStyle(r).fill) || synlighet(r) < 0.5) continue;
        const rr = r.getBoundingClientRect();
        if (rr.width < 8 || rr.height < 8 || (rr.width > R.width * 0.8 && rr.height > R.height * 0.8)) continue;
        let tekst = null;
        let tekstFlate = 0;
        for (let e = r.nextElementSibling; e; e = e.nextElementSibling) {
            if (e.tagName.toLowerCase() !== 'text' || !kortTekst(e)) continue;
            const tb = e.getBoundingClientRect();
            const [x, y] = [(tb.left + tb.right) / 2, (tb.top + tb.bottom) / 2];
            if (!(x > rr.left && x < rr.right && y > rr.top && y < rr.bottom)) continue;
            tekst ??= kortTekst(e);
            tekstFlate += tb.width * tb.height;
        }
        // Et bånd eller felt med en liten etikett («Hungersnød» over en periode) er ikke et kort.
        // Et kort som er rotert (en lapp hengt skjevt opp i en bunke), får gå litt inn i naboen.
        const m = r.getScreenCTM();
        const rotert = !!m && Math.abs(m.b) > 0.01 * Math.abs(m.a);
        if (tekst && rr.width * rr.height <= tekstFlate * 12) svgKort.push({ r, rr, tekst, rotert });
    }
    // Et SVG-kort som stikker ut over kanten av bildet (slagordkortet sentrert nær høyre kant).
    // Teksten inni kan være helt synlig, så tekstsjekken over ser det ikke.
    for (const { rr, tekst } of svgKort) {
        const ut = Math.max(R.left - rr.left, rr.right - R.right, R.top - rr.top, rr.bottom - R.bottom);
        const synligDel = rr.right > R.left && rr.left < R.right && rr.bottom > R.top && rr.top < R.bottom;
        if (synligDel && ut > 4) funn.push(`kortet «${tekst}» er kuttet i bildekanten`);
    }
    // HTML-bokser med bakgrunn og tekst som ligger oppå hverandre (et lite merke i hjørnet over
    // en lang overskrift). Tekst mot tekst ser det ikke når bare boksene møtes.
    const domKort = [];
    for (const e of rot.querySelectorAll('div, span, p, h1, h2, h3, h4')) {
        if (e.closest('svg') || !kortTekst(e)) continue;
        if (!dekkende(getComputedStyle(e).backgroundColor) || synlighet(e) < 0.5) continue;
        const rr = e.getBoundingClientRect();
        if (rr.width < 8 || rr.height < 8 || rr.width > R.width * 0.8) continue;
        domKort.push({ r: e, rr, tekst: kortTekst(e) });
    }
    for (const [liste, andel] of [[svgKort, 0.1], [domKort, 0]]) {
        for (let i = 0; i < liste.length; i++) {
            for (let j = i + 1; j < liste.length; j++) {
                const a = liste[i];
                const c = liste[j];
                if (a.r.contains(c.r) || c.r.contains(a.r) || a.tekst === c.tekst) continue;
                // En ramme rundt andre kort (en ytre SVG-ramme med tittel, et panel bak merkene sine)
                // er ikke et kort oppå et kort. Bare kort som går delvis inn i hverandre meldes.
                const inni = (x, y) => x.left >= y.left - 1 && x.right <= y.right + 1 && x.top >= y.top - 1 && x.bottom <= y.bottom + 1;
                if (inni(a.rr, c.rr) || inni(c.rr, a.rr)) continue;
                const w = Math.min(a.rr.right, c.rr.right) - Math.max(a.rr.left, c.rr.left);
                const h = Math.min(a.rr.bottom, c.rr.bottom) - Math.max(a.rr.top, c.rr.top);
                // SVG-kort som så vidt går inn i hverandre (lapper hengt skjevt opp i en bunke) er med
                // vilje. Rette kort er det ikke: to tidslinjekort som gikk 5 % inn i hverandre
                // (Landssvikoppgjøret) slapp gjennom med grensen 10 %. En HTML-brikke som bare så
                // vidt dekker en overskrift, er heller ikke med vilje.
                const grense = andel && !a.rotert && !c.rotert ? 0.01 : andel;
                const minste = Math.min(a.rr.width * a.rr.height, c.rr.width * c.rr.height);
                if (w > 4 && h > 4 && (w * h) / minste > grense) {
                    funn.push(`kortet «${a.tekst}» ligger oppå kortet «${c.tekst}»`);
                    continue;
                }
                // To rette SVG-kort kant i kant (under 4 px luft, langs mer enn halve kortet) leses
                // som ett kort. Vurdereren fant det på arket, porten gjorde ikke.
                // Like store ruter side om side er en tabell eller matrise, og de skal stå tett.
                const likeRuter = Math.abs(a.rr.width - c.rr.width) < 1.5 && Math.abs(a.rr.height - c.rr.height) < 1.5;
                if (liste === svgKort && !a.rotert && !c.rotert && !likeRuter) {
                    const kortest = (x, y) => Math.min(x, y) * 0.5;
                    const kantX = w > -4 && w <= 4 && h > kortest(a.rr.height, c.rr.height);
                    const kantY = h > -4 && h <= 4 && w > kortest(a.rr.width, c.rr.width);
                    if (kantX || kantY) funn.push(`kortet «${a.tekst}» står kant i kant med kortet «${c.tekst}» (under 4 px luft)`);
                }
            }
        }
    }
    return [...new Set(funn)];
}
const overlapp = [];

const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
});
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const feil = [];
page.on('pageerror', (e) => feil.push(`sidefeil: ${e.message.slice(0, 200)}`));
page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    // Firebase/nett i sandkassen er ikke filmens feil.
    if (/firebase|ERR_CERT|net::|Failed to load resource|WebSocket/i.test(t)) return;
    // Kommer fra nettleseren eller dev-serveren, ikke filmen: samme scener var rene ved neste
    // kjøring (Krigen i Stillehavet).
    if (/Permissions policy violation: unload/i.test(t)) return;
    feil.push(`konsoll: ${t.slice(0, 200)}`);
});

/**
 * Hvor lenge en 3D-scene må gå før kameraet og figurene har glidd fram. Visualene teller tid
 * med `Math.min(delta, 0.05)`, så med få bilder i sekundet (swiftshader) går filmens klokke
 * saktere enn veggklokka, og bildet ble tatt mens kameraet ennå gled. Vi måler bilder i sekundet
 * og venter til filmens klokke har gått ca. 4,5 sekunder (kameraet er da 99 % framme).
 */
async function ventTilRo() {
    const fps = await page.evaluate(
        () =>
            new Promise((ferdig) => {
                let n = 0;
                const t0 = performance.now();
                const tell = () => (performance.now() - t0 < 1000 ? (n++, requestAnimationFrame(tell)) : ferdig(n));
                requestAnimationFrame(tell);
            })
    );
    const fart = Math.min(1, 0.05 * Math.max(fps, 1));
    return Math.min(20000, Math.max(2500, (4500 / fart) - 1000));
}

/** Kontaktark uten sharp (libvips lot seg ikke laste ned): et HTML-rutenett skjermdumpet med Playwright. */
async function arkUtenSharp(filer, ut) {
    const side = await browser.newPage({ viewport: { width: 1366, height: 400 } });
    const ruter = filer
        .map((f) => `<figure><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"><figcaption>${path.basename(f)}</figcaption></figure>`)
        .join('');
    await side.setContent(
        `<style>body{margin:0;background:#111;display:grid;grid-template-columns:1fr 1fr;gap:4px;width:1366px;align-content:start}figure{margin:0;position:relative}img{width:100%;display:block}figcaption{position:absolute;left:6px;top:6px;background:#000c;color:#fff;font:600 16px sans-serif;padding:2px 6px}</style>${ruter}`
    );
    await side.screenshot({ path: ut, fullPage: true });
    await side.close();
}

const base = `http://localhost:${port}/film/${sti}`;
// Varm opp Vite (første transform av three tar tid).
await page.goto(base, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(3000);

for (const [si, sc] of manus.scener.entries()) {
    if (kunScener && !kunScener.includes(si)) continue;
    const tre = /Havet|3D|Scene/i.test(sc.visual.type) || !['Tittelkort', 'Prikkfelt', 'Livbater', 'Andeler', 'Punktkort', 'Dypet', 'Sluttkort'].includes(sc.visual.type);
    for (let b = 0; b < sc.replikker.length; b++) {
        await page.goto(`${base}?scene=${si}&beat=${b}`);
        await page.waitForTimeout(tre ? 3000 : 4000);
        if (tre) await page.waitForTimeout(await ventTilRo());
        if (await page.getByText('Mangler visual').count()) feil.push(`scene ${si}: Mangler visual ${sc.visual.type}`);
        if (await page.getByText(/Noe gikk galt/).count()) feil.push(`scene ${si} beat ${b}: ErrorBoundary slo inn`);
        await page.screenshot({ path: path.join(ut, `s${String(si).padStart(2, '0')}-b${b}.png`) });
        for (const o of await page.evaluate(finnOverlapp)) overlapp.push(`scene ${si} (${sc.visual.type}) beat ${b}: ${o}`);
    }
    // Sortert etter beat som tall (b10 etter b9), og ett ark per seks bilder. Kontaktarket tar
    // høyst seks ruter, så beat 6 og høyere i en scene med sju replikker ble aldri sett.
    const filer = fs
        .readdirSync(ut)
        .filter((f) => f.startsWith(`s${String(si).padStart(2, '0')}-`))
        .sort((a, b) => Number(a.match(/-b(\d+)/)?.[1] ?? 0) - Number(b.match(/-b(\d+)/)?.[1] ?? 0))
        .map((f) => path.join(ut, f));
    for (let del = 0; del * 6 < filer.length; del++) {
        const bit = filer.slice(del * 6, del * 6 + 6);
        const ark = path.join(ut, `ark-s${String(si).padStart(2, '0')}${del ? `-${del + 1}` : ''}.png`);
        try {
            execFileSync('node', [path.join(ROT, 'scripts/kontaktark-microgame.mjs'), '--filer', ...bit, '--out', ark], { stdio: 'ignore' });
        } catch {
            try {
                await arkUtenSharp(bit, ark);
            } catch {
                feil.push(`scene ${si}: kontaktark feilet`);
            }
        }
    }
    if (filer.length > 6) console.log(`  (scene ${si} har ${filer.length} beats: arket er delt i ark-s${String(si).padStart(2, '0')}.png og -2.png)`);
    console.log(`scene ${si} (${sc.id}, ${sc.visual.type}): ${sc.replikker.length} bilder`);
}

// Ekte avspilling: startskjerm -> spill av -> tekstingen skal gå videre av seg selv.
if (!kunScener) {
    await page.goto(base);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(ut, 'start.png') });
    await page.getByLabel('Spill av').first().click();
    await page.waitForTimeout(1500);
    const forste = await page.locator('p.line-clamp-3').first().textContent().catch(() => '');
    await page.waitForTimeout(14000);
    const senere = await page.locator('p.line-clamp-3').first().textContent().catch(() => '');
    await page.screenshot({ path: path.join(ut, 'avspilling.png') });
    if (!forste || forste === senere) feil.push('avspilling: tekstingen gikk ikke videre av seg selv på 14 sekunder');
    else console.log('avspilling: ok (tekstingen går videre)');
}

await browser.close();
console.log(`\nBilder: ${path.relative(ROT, ut)}/ (les ark-sNN.png)`);
// En tom fil leste vurdereren som at sjekken kanskje ikke gikk. Si det.
fs.writeFileSync(path.join(ut, 'overlapp.txt'), overlapp.length ? overlapp.join('\n') + '\n' : 'Ingen feil.\n');
if (overlapp.length) {
    console.log(`\nTekst som overlapper eller er kuttet (${overlapp.length}, også i overlapp.txt):`);
    for (const o of overlapp) console.log(`  ${o}`);
    feil.push(`${overlapp.length} tekstoverlapp - flytt merkelappene og ta scenene på nytt med --scener`);
}
if (feil.length) {
    console.log(`\n${feil.length} feil:\n` + [...new Set(feil)].map((f) => `  ${f}`).join('\n'));
    process.exit(1);
}
console.log('Ingen feil.');
