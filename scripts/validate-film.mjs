#!/usr/bin/env node
// Validerer manus for artikkelfilmer (src/features/film/manus/**/*.json).
//
// Nattrutinen gjetter ellers prop-navn og dikter opp tall. Denne vakta stopper begge:
// skjema og props per visual, beats som finnes, norsk tegnbruk, lengde, og at hvert
// tall i filmen står i artikkelen (eller er ført opp i `utenforArtikkel` med begrunnelse).
//
// Bruk:
//   node scripts/validate-film.mjs                       # alle filmer
//   node scripts/validate-film.mjs historie/andre-verdenskrig/d-dagen
//   node scripts/validate-film.mjs --streng              # alle filmer med dagens regler
//   node scripts/validate-film.mjs --streng --json       # { sti: antall feil } (film-forbedring)
//
// Variasjonsreglene (høyst MAKS_REPLIKKER replikker per scene, samme visual i høyst
// MAKS_SCENER_PER_VISUAL scener og høyst MAKS_PA_RAD scener på rad, høyst ett
// Punktkort med høyst MAKS_PUNKTER punkter, Prikkfelt der tallet endrer seg fra steg til steg og totalene ikke
// spriker mer enn MAKS_PRIKK_FORHOLD, prefiks på Tittelkort-tall stemmen sier «minst» om) er
// feil når én film sjekkes, slik nattrutinen gjør. I helsjekken av alle filmer er de
// advarsler, for filmene fra før reglene kom bryter dem. `vurdering.sum` må alltid stemme.
// Helsjekken lister til slutt filmene som ville stoppet om de ble sjekket alene. Titanic sto
// der en stund uten at noen så det, og forbedringskjøringen fikk en rød referansefilm.
//
// Exit 1 ved feil. Advarsler stopper ikke.

import fs from 'node:fs';
import path from 'node:path';

const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MANUS_DIR = path.join(ROT, 'src/features/film/manus');
const VISUAL_DIR = path.join(ROT, 'src/features/film/visuals');

// Props-kontrakten for de generelle visualene. Hold i takt med komponentene.
const GENERELLE = {
    Tittelkort: { krav: ['tittel'], lister: { tall: ['verdi', 'etikett', 'fraBeat'] } },
    Prikkfelt: { krav: ['steg'], lister: { steg: ['fraBeat', 'total', 'farget', 'tittel'] } },
    Livbater: { krav: ['bater'], lister: { bater: ['navn', 'plasser', 'brukt', 'fraBeat'] } },
    Andeler: { krav: ['tittel', 'rader'], lister: { rader: ['etikett', 'reddet', 'totalt', 'fraBeat', 'farge'] } },
    Punktkort: { krav: ['tittel', 'punkter'], lister: { punkter: ['ikon', 'tittel', 'fraBeat'] } },
    Dypet: { krav: ['dybde'], lister: {} },
    Sluttkort: { krav: ['setninger'], lister: { setninger: ['tekst', 'fraBeat'] } },
};
const IKONER = ['livbat', 'radio', 'is', 'avtale', 'skip', 'penger', 'hest', 'haer', 'stjerne', 'hus', 'snakk', 'bombe', 'fabrikk', 'hval', 'lampe', 'vann', 'vind', 'skjold', 'tog', 'kirke', 'kvinne', 'las', 'latter', 'utenfor'];
const MAKS_SCENER_PER_VISUAL = 4;
// Fire scener på rad med samme kart leste vurdereren som én lang scene (Geopolitikk), selv
// når de fire er alle filmen bruker visualen.
const MAKS_PA_RAD = 3;
const MAKS_PUNKTKORT = 1;
/** Replikker per scene (§2: 2-6). */
const MAKS_REPLIKKER = 6;
/** Et Punktkort med flere punkter enn dette blir en rad tekstkort på rad (vurdereren trekker Viser). */
const MAKS_PUNKTER = 4;
/** Prikkfelt skalerer figurene etter største `total`. Et steg med 400 etter et med 9 gjør de små stegene ulesbare. */
const MAKS_PRIKK_FORHOLD = 10;
const VURDERING_AKSER = ['viser', 'lesbart', 'variasjon', 'forstaelig', 'tro'];
/** Bakgrunnslyden en scene kan ha (se useFilmAmbiens.ts). */
const LYDER = ['hav', 'vind', 'storm', 'ild', 'regn', 'rom', 'stille'];
/** Tallord som må stå i artikkelen, akkurat som sifre. «hundre» og «tusen» sjekkes når de står alene. */
const TALLORD = {
    ti: 10, elleve: 11, tolv: 12, tretten: 13, fjorten: 14, femten: 15, seksten: 16, sytten: 17,
    atten: 18, nitten: 19, tjue: 20, tretti: 30, 'førti': 40, femti: 50, seksti: 60, sytti: 70,
    'åtti': 80, nitti: 90, hundre: 100, tusen: 1000,
};
/** Ca. 12 sekunder tale. Lengre enkeltsetninger risikerer å bli kuttet av Chrome. */
const MAKS_TALTE_ORD_PER_SETNING = 30;

// Prop-navn som bærer fakta. Tallene i dem må stå i artikkelen.
const FAKTA_PROPS = new Set(['verdi', 'total', 'farget', 'reddet', 'totalt', 'plasser', 'brukt', 'dybde', 'hoyde', 'antall']);
const ENGELSK_ERSTATNING = /\b(paa|naar|ogsaa|aar|foer|faa|goer|moete|stoerre|hoey|soer)\b/i;

function filmVisualer() {
    const navn = new Map();
    for (const mappe of fs.readdirSync(VISUAL_DIR, { withFileTypes: true })) {
        if (!mappe.isDirectory()) continue;
        for (const fil of fs.readdirSync(path.join(VISUAL_DIR, mappe.name))) {
            if (!fil.endsWith('.tsx')) continue;
            const n = fil.replace(/\.tsx$/, '');
            const kilde = fs.readFileSync(path.join(VISUAL_DIR, mappe.name, fil), 'utf8');
            if (!new RegExp(`export function ${n}\\b|export const ${n}\\b`).test(kilde)) continue;
            if (navn.has(n)) navn.set(n, `DUPLIKAT: ${navn.get(n)} og ${mappe.name}/${fil}`);
            else navn.set(n, `${mappe.name}/${fil}`);
        }
    }
    return navn;
}

function alleManus(dir = MANUS_DIR, ut = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) alleManus(p, ut);
        else if (e.name.endsWith('.json')) ut.push(p);
    }
    return ut;
}

/** All tekst i artikkelen, med tall normalisert (1 500 -> 1500, 23:40 -> 23.40). */
function artikkelTekst(artikkel) {
    const deler = [];
    const samle = (x) => {
        if (typeof x === 'string') deler.push(x);
        else if (typeof x === 'number') deler.push(String(x));
        else if (Array.isArray(x)) x.forEach(samle);
        else if (x && typeof x === 'object') Object.values(x).forEach(samle);
    };
    samle(artikkel);
    return normaliser(deler.join(' \n '));
}

function normaliser(t) {
    return t
        .replace(/(\d)[\s  ](?=\d{3}\b)/g, '$1')
        .replace(/(\d{1,2}):(\d{2})/g, '$1.$2');
}

/** Tall fra tekst: hele tall >= 10 og klokkeslett (23.40). */
function tallI(tekst) {
    const t = normaliser(tekst);
    const ut = new Set();
    for (const m of t.matchAll(/\b\d{1,2}\.\d{2}\b|\b\d+(?:,\d+)?\b/g)) {
        const v = m[0];
        if (/^\d+$/.test(v) && Number(v) < 10) continue;
        ut.add(v);
    }
    return ut;
}

/** Tallord i teksten («ti år», «tusen mennesker») som [ordet, tallet]. Vage «flere hundre» telles ikke. */
function tallordI(tekst) {
    const ut = [];
    const ord = tekst.toLowerCase().split(/[^a-zæøå0-9]+/).filter(Boolean);
    ord.forEach((o, i) => {
        if (!(o in TALLORD)) return;
        if ((o === 'hundre' || o === 'tusen') && /^(flere|mange|noen|par|hundre|ett|et|to|tre|fire|fem|seks|sju|syv|åtte|ni)$/.test(ord[i - 1] ?? '')) return;
        ut.push([o, TALLORD[o]]);
    });
    return ut;
}

function sjekk(fil, visualer, streng) {
    const feil = [];
    const adv = [];
    const rel = path.relative(MANUS_DIR, fil).replace(/\.json$/, '');
    let m;
    try {
        m = JSON.parse(fs.readFileSync(fil, 'utf8'));
    } catch (e) {
        return { feil: [`ugyldig JSON: ${e.message}`], adv };
    }

    const artikkelFil = path.join(ROT, 'public/content', `${rel}.json`);
    if (!fs.existsSync(artikkelFil)) feil.push(`fant ikke artikkelen public/content/${rel}.json (manus-stien må speile artikkelen)`);
    if (m.kilde !== `/${rel}`) feil.push(`kilde må være "/${rel}", er "${m.kilde}"`);
    for (const k of ['id', 'tittel', 'kilde', 'scener']) if (m[k] === undefined) feil.push(`mangler toppnivå-feltet "${k}"`);
    if (m.bilde && !fs.existsSync(path.join(ROT, 'public', m.bilde))) adv.push(`bilde ${m.bilde} finnes ikke ennå (startskjermen blir uten bilde)`);
    if (!Array.isArray(m.scener)) return { feil, adv };

    const artikkel = fs.existsSync(artikkelFil) ? JSON.parse(fs.readFileSync(artikkelFil, 'utf8')) : {};
    const fasit = artikkelTekst(artikkel);
    // Hele tall, ikke tekstbiter: «19» skal ikke godkjennes fordi «1912» står i artikkelen.
    const fasitTall = tallI(fasit);
    const fasitOrd = new Set(fasit.toLowerCase().split(/[^a-zæøå0-9]+/).filter(Boolean));
    const tillatt = new Set((m.utenforArtikkel ?? []).map((u) => String(u.tall)));
    for (const u of m.utenforArtikkel ?? []) if (!u.begrunnelse) feil.push(`utenforArtikkel ${u.tall} mangler begrunnelse`);

    let ord = 0;
    const brukte = new Set();
    const antallPerVisual = new Map();
    const ids = new Set();
    let paRad = 0;
    m.scener.forEach((s, i) => {
        const hvor = `scene ${i} (${s.id ?? '?'})`;
        if (!s.id) feil.push(`${hvor}: mangler id`);
        if (ids.has(s.id)) feil.push(`${hvor}: id brukt to ganger`);
        ids.add(s.id);
        if (!Array.isArray(s.replikker) || s.replikker.length === 0) {
            feil.push(`${hvor}: har ingen replikker`);
            return;
        }
        const antall = s.replikker.length;
        // Kontaktarket og vurdereren er laget for 2-6 replikker per scene, og en lang scene står
        // stille for lenge. Del scenen.
        if (antall > MAKS_REPLIKKER)
            (streng ? feil : adv).push(`${hvor}: ${antall} replikker (maks ${MAKS_REPLIKKER}) - del scenen i to`);
        const type = s.visual?.type;
        if (!type) feil.push(`${hvor}: mangler visual.type`);
        else if (GENERELLE[type]) {
            const spec = GENERELLE[type];
            const p = s.visual.props ?? {};
            for (const k of spec.krav) if (p[k] === undefined) feil.push(`${hvor}: ${type} mangler props.${k}`);
            for (const [liste, felt] of Object.entries(spec.lister)) {
                for (const [j, el] of (p[liste] ?? []).entries()) {
                    for (const f of felt) if (el[f] === undefined) feil.push(`${hvor}: ${type}.${liste}[${j}] mangler "${f}"`);
                    if (typeof el.fraBeat === 'number' && el.fraBeat >= antall)
                        feil.push(`${hvor}: ${type}.${liste}[${j}].fraBeat=${el.fraBeat}, men scenen har bare ${antall} replikker`);
                    if (liste === 'punkter' && el.ikon && !IKONER.includes(el.ikon)) feil.push(`${hvor}: ukjent ikon "${el.ikon}" (lov: ${IKONER.join(', ')})`);
                }
            }
            // Regler som filmene fra før de kom bryter: feil når én film sjekkes, ellers advarsel.
            const regel = streng ? feil : adv;
            if (type === 'Punktkort' && (p.punkter ?? []).length > MAKS_PUNKTER)
                regel.push(`${hvor}: Punktkort med ${p.punkter.length} punkter (maks ${MAKS_PUNKTER}) - vis resten med filmens egne visualer i en ny modus`);
            // Første punkt fra beat 1 gir et kort med bare tittelen på beat 0, og vurdereren kaller det dødt.
            // Over 50 eldre filmer gjør det, så regelen stopper bare nye filmer (uten `vurdering`) og
            // fyller ikke forbedringskøen.
            if (type === 'Punktkort' && (p.punkter ?? []).length && Math.min(...p.punkter.map((pk) => pk.fraBeat ?? 0)) > 0)
                (streng && !m.vurdering ? feil : adv).push(`${hvor}: første punkt i Punktkort kommer på beat ${Math.min(...p.punkter.map((pk) => pk.fraBeat ?? 0))} - beat 0 viser et tomt kort. Gi første punkt fraBeat: 0`);
            if (type === 'Prikkfelt' && (p.steg ?? []).length > 1) {
                // Samme tall i hvert steg (bare fargen skifter) er en død beat for eleven.
                const like = p.steg.every((st) => st.total === p.steg[0].total && st.farget === p.steg[0].farget);
                if (like)
                    regel.push(`${hvor}: alle Prikkfelt-stegene har samme total og farget - bildet står stille. Bruk Prikkfelt bare når tallet endrer seg, og vis ellers det som skjer`);
                else {
                    // To steg på rad med samme tall er også en død beat når bare tittelen skifter
                    // (vurdereren kalte det dødt to ganger). Bytter fargen, er det en advarsel: Titanics
                    // «nesten halvparten uten plass» (grå rest blir rød) bærer beaten, men et fargebytte
                    // alene ble også lest som «den bleke resten er borte».
                    const ordnet = [...p.steg].sort((a, b) => (a.fraBeat ?? 0) - (b.fraBeat ?? 0));
                    for (let j = 1; j < ordnet.length; j++) {
                        const [a, b] = [ordnet[j - 1], ordnet[j]];
                        if (a.total !== b.total || a.farget !== b.farget || a.fraBeat === b.fraBeat) continue;
                        const nyFarge = (a.farge ?? '') !== (b.farge ?? '') || (a.restFarge ?? '') !== (b.restFarge ?? '');
                        (nyFarge ? adv : regel).push(
                            `${hvor}: Prikkfelt-steget på beat ${b.fraBeat} («${b.tittel}») har samme total og farget som steget før` +
                                (nyFarge ? ', bare fargen skifter - sjekk på arket at beaten ikke er død' : ' - bare tittelen skifter, og beaten er død. Gi beaten et nytt tall, et fargebytte som betyr noe, eller en annen visual')
                        );
                    }
                }
            }
            // 3000 av 3000 i hvert steg: ingenting å sammenligne med, og vurdereren leser bare en grå
            // flate (og en fargeendring som en ny gruppe). Er tallet ikke en andel, vis det som et stort tall.
            if (type === 'Prikkfelt' && (p.steg ?? []).length > 0 && p.steg.every((st) => st.farget === st.total)) {
                const like = p.steg.every((st) => st.total === p.steg[0].total);
                if (!like || p.steg.length === 1)
                    regel.push(`${hvor}: Prikkfelt der alle prikkene er farget i hvert steg - det er ingen andel å se. Vis tallet i Tittelkort eller som en tidslinje i stedet`);
            }
            if (type === 'Prikkfelt' && (p.steg ?? []).length > 1) {
                const totaler = p.steg.map((st) => st.total).filter((t) => t > 0);
                const [min, maks] = [Math.min(...totaler), Math.max(...totaler)];
                if (min > 0 && maks / min > MAKS_PRIKK_FORHOLD)
                    regel.push(`${hvor}: Prikkfelt blander total ${min} og ${maks} - figurene skaleres etter den største, så det lille steget blir ulesbart. Ta det store tallet i stemmen eller i en egen scene`);
            }
            if (type === 'Tittelkort')
                for (const t of p.tall ?? []) {
                    // Stemmen sier «minst 70», bildet viser «ca. 70».
                    const v = String(t.verdi);
                    const sagt = s.replikker.map((r) => normaliser(r.si)).join(' ');
                    const ord = sagt.match(new RegExp(`\\b(minst|over|mer enn|opptil)\\s+${v}\\b`, 'i'));
                    if (ord && t.prefiks === undefined)
                        regel.push(`${hvor}: replikken sier «${ord[0]}», men Tittelkort-tallet ${v} har ingen prefiks og vises som «ca. ${v}» - sett prefiks: "${ord[1].toLowerCase()}"`);
                }
            if (type === 'Prikkfelt')
                for (const st of p.steg ?? []) {
                    if (st.farget > st.total) feil.push(`${hvor}: Prikkfelt farget > total`);
                    if (st.fyllFra !== undefined && !['start', 'slutt', 'spredt'].includes(st.fyllFra))
                        feil.push(`${hvor}: Prikkfelt-steget «${st.tittel}» har ukjent fyllFra «${st.fyllFra}» (start, slutt eller spredt)`);
                    // Uten tall er etiketten alt eleven ser i forklaringen.
                    if (st.visTall === false && ((st.farget > 0 && !st.fargeEtikett) || (st.total > st.farget && !st.restEtikett)))
                        feil.push(`${hvor}: Prikkfelt-steget «${st.tittel}» har visTall: false, men mangler fargeEtikett/restEtikett`);
                }
            if (type === 'Livbater') for (const b of p.bater ?? []) if (b.brukt > b.plasser) feil.push(`${hvor}: Livbater brukt > plasser`);
            // Andeler har Titanics ord som standard («Kvinner og barn først», «overlevde»).
            if (type === 'Andeler' && p.sammenlign && m.id !== 'titanic' && (!p.sammenlign.tittel || !p.sammenlign.etter))
                feil.push(`${hvor}: Andeler.sammenlign mangler tittel/etter - uten dem står Titanics «Kvinner og barn først» og «overlevde» i bildet`);
        } else if (!visualer.has(type)) {
            feil.push(`${hvor}: ukjent visual "${type}" (verken generell eller fil i src/features/film/visuals/<film>/${type}.tsx)`);
        } else if (visualer.get(type).startsWith('DUPLIKAT')) {
            feil.push(`${hvor}: ${visualer.get(type)}`);
        }
        brukte.add(type);
        antallPerVisual.set(type, (antallPerVisual.get(type) ?? 0) + 1);
        paRad = i > 0 && m.scener[i - 1].visual?.type === type ? paRad + 1 : 1;
        if (paRad === MAKS_PA_RAD + 1 && type !== 'Sluttkort')
            (streng ? feil : adv).push(`${hvor}: ${type} i ${paRad} scener på rad (maks ${MAKS_PA_RAD}) - legg en annen visual imellom`);
        if (s.lyd !== undefined && !LYDER.includes(s.lyd)) feil.push(`${hvor}: ukjent lyd "${s.lyd}" (lov: ${LYDER.join(', ')})`);
        if (s.klokke && s.klokke.length !== antall) feil.push(`${hvor}: klokke har ${s.klokke.length} verdier, men scenen har ${antall} replikker`);

        // Fakta i props.
        const gaa = (x) => {
            if (Array.isArray(x)) x.forEach(gaa);
            else if (x && typeof x === 'object')
                for (const [k, v] of Object.entries(x)) {
                    // 10 og 100 er grunntall i «ni av ti»-prikkfelt, ikke fakta.
                    if (type === 'Prikkfelt' && (k === 'total' || k === 'farget') && (v === 10 || v === 100)) continue;
                    if (FAKTA_PROPS.has(k) && typeof v === 'number' && v >= 10 && !fasitTall.has(String(v)) && !tillatt.has(String(v)))
                        feil.push(`${hvor}: tallet ${v} (props.${k}) står ikke i artikkelen - rett det, eller før det i utenforArtikkel med begrunnelse`);
                    else gaa(v);
                }
        };
        gaa(s.visual?.props);

        s.replikker.forEach((r, j) => {
            const h = `${hvor} replikk ${j}`;
            if (!r.si) {
                feil.push(`${h}: mangler "si"`);
                return;
            }
            ord += r.si.split(/\s+/).filter(Boolean).length;
            const setninger = r.si.split(/(?<=[.!?])\s+/).length;
            if (setninger > 3) adv.push(`${h}: ${setninger} setninger (maks 3 per replikk - del den)`);
            for (const tekst of [r.si, r.uttale ?? '']) {
                if (/[–—]/.test(tekst)) feil.push(`${h}: tankestrek/em-dash - bruk bindestrek eller punktum`);
                if (/\*\*/.test(tekst)) feil.push(`${h}: markdown-fet skrift`);
                if (ENGELSK_ERSTATNING.test(tekst)) feil.push(`${h}: aa/oe/ae i stedet for å/ø/æ ("${tekst.match(ENGELSK_ERSTATNING)[0]}")`);
            }
            for (const t of tallI(r.si)) {
                if (!fasitTall.has(t) && !tillatt.has(t)) feil.push(`${h}: tallet ${t} står ikke i artikkelen - rett det, eller før det i utenforArtikkel med begrunnelse`);
            }
            // «Hver prikk er tusen mennesker» er målestokken, ikke en påstand.
            const maalestokk = /\b(hver|én|en)\s+(prikk|figur|rute|merke)\b/i.test(r.si);
            for (const [o, v] of maalestokk ? [] : tallordI(r.si)) {
                if (!fasitOrd.has(o) && !fasitTall.has(String(v)) && !tillatt.has(String(v)) && !tillatt.has(o))
                    feil.push(`${h}: «${o}» (${v}) står ikke i artikkelen, verken som ord eller tall - rett det, eller før det i utenforArtikkel`);
            }
            // Stemmen leser én setning om gangen, og Chrome kutter en ytring etter ca. 15 sekunder.
            // Tall teller som fire ord, for «1825» blir «atten hundre og tjuefem» høyt.
            for (const setning of (r.uttale ?? r.si).split(/(?<=[.!?])\s+/)) {
                const talt = setning
                    .split(/\s+/)
                    .filter(Boolean)
                    .reduce((sum, o) => sum + (/\d{2,}/.test(o) ? 4 : 1), 0);
                if (talt > MAKS_TALTE_ORD_PER_SETNING)
                    feil.push(`${h}: en setning er ${talt} ord høyt (maks ${MAKS_TALTE_ORD_PER_SETNING}, tall teller 4) - Chrome kutter stemmen etter ca. 15 sekunder. Del setningen.`);
            }
            if (/\b\d{1,2}\.\d{2}\b/.test(r.si) && !r.uttale) adv.push(`${h}: klokkeslett uten "uttale" - stemmen leser "23.40" som tall`);
        });
    });

    if (m.vurdering) {
        // Vurdereren har oppgitt en sum som ikke stemte med aksene (21 mot 20).
        const v = m.vurdering;
        const akser = VURDERING_AKSER.map((k) => v[k]);
        if (akser.some((a) => typeof a !== 'number')) feil.push(`vurdering mangler en av aksene ${VURDERING_AKSER.join(', ')}`);
        else if (akser.reduce((a, b) => a + b, 0) !== v.sum)
            feil.push(`vurdering.sum er ${v.sum}, men aksene gir ${akser.reduce((a, b) => a + b, 0)} - regn ut summen selv`);
    }
    if (ord < 550 || ord > 1100) feil.push(`manuset er ${ord} ord (skal være 550-1100, rundt 4-7 minutter)`);
    if (m.scener.length < 10) adv.push(`bare ${m.scener.length} scener (sikt på 12-16)`);
    const variasjon = streng ? feil : adv;
    for (const [type, n] of antallPerVisual) {
        if (type === 'Sluttkort' || type === 'Tittelkort') continue;
        if (type === 'Punktkort' && n > MAKS_PUNKTKORT)
            variasjon.push(`Punktkort brukes i ${n} scener (maks ${MAKS_PUNKTKORT}) - vis det heller som noe som skjer`);
        else if (n > MAKS_SCENER_PER_VISUAL)
            variasjon.push(`${type} brukes i ${n} scener (maks ${MAKS_SCENER_PER_VISUAL}) - bytt bilde oftere`);
    }
    const egne = [...brukte].filter((t) => !GENERELLE[t]);
    if (egne.length === 0) feil.push('filmen har ingen egen visual - minst én signaturvisual skal være laget for emnet');
    return { feil, adv, ord, scener: m.scener.length, egne };
}

const flagg = process.argv.slice(2).filter((a) => a.startsWith('--'));
const filter = process.argv.slice(2).find((a) => !a.startsWith('--'));
const alltidStreng = flagg.includes('--streng');
const visualer = filmVisualer();
let feilTotalt = 0;
const filer = alleManus().filter((f) => !filter || f.includes(filter));
if (filer.length === 0) {
    console.error(`Fant ingen manus${filter ? ` som matcher "${filter}"` : ''}.`);
    process.exit(1);
}
if (flagg.includes('--json')) {
    const ut = {};
    for (const fil of filer) ut[path.relative(MANUS_DIR, fil).replace(/\.json$/, '')] = sjekk(fil, visualer, true).feil.length;
    console.log(JSON.stringify(ut, null, 2));
    process.exit(0);
}
const rodAlene = [];
for (const fil of filer) {
    const streng = alltidStreng || filer.length === 1;
    const r = sjekk(fil, visualer, streng);
    const navn = path.relative(MANUS_DIR, fil);
    if (!streng && r.feil.length === 0 && sjekk(fil, visualer, true).feil.length) rodAlene.push(navn.replace(/\.json$/, ''));
    console.log(`\n${r.feil.length ? '✗' : '✓'} ${navn}${r.ord ? `  (${r.scener} scener, ${r.ord} ord, egne visualer: ${r.egne.join(', ') || 'ingen'})` : ''}`);
    for (const f of r.feil) console.log(`  FEIL  ${f}`);
    for (const a of r.adv) console.log(`  adv.  ${a}`);
    feilTotalt += r.feil.length;
}
if (rodAlene.length)
    console.log(
        `\n${rodAlene.length} filmer er grønne her, men stopper når de sjekkes alene (regler som kom etter dem).` +
            ` film-forbedring setter dem først i køen. Se med: node scripts/validate-film.mjs --streng\n` +
            rodAlene.map((n) => `  ${n}`).join('\n')
    );
console.log(feilTotalt ? `\n${feilTotalt} feil.` : '\nAlt grønt.');
process.exit(feilTotalt ? 1 : 0);
