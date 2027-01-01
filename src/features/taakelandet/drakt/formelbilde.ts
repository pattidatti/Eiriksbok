// Bildet av hver formel: et tegn risset i en mørk stein, med lyset til formelen i strekene.

import { FORMLER, FORMLENE, type Formel } from '../regler/trolldom';

const STREK: Record<Formel, string> = {
    gnist: '<path d="M33 9C36 20 47 24 46 38C45 49 38 54 32 54C24 54 18 48 18 39C18 32 23 29 25 22C28 25 29 28 29 31C33 26 34 18 33 9Z" fill="F" fill-opacity=".35"/><path d="M32 54C27 52 26 46 29 42C31 39 33 38 33 34C37 38 39 42 38 47C37 51 35 53 32 54Z" fill="#fff6c8" stroke="none"/>',
    hjemgang:
        '<path d="M14 33L32 17L50 33M19 30V50H45V30" /><path d="M28 50V39H36V50" fill="F" fill-opacity=".4"/><path d="M32 8V3M20 11L17 7M44 11L47 7"/>',
    trollvind:
        '<path d="M10 24H38C46 24 46 13 39 13C35 13 33 16 34 19M10 33H48C56 33 56 45 48 45C44 45 42 42 43 39M14 42H31C38 42 38 53 31 53C28 53 26 51 27 48"/>',
    frostpust:
        '<path d="M32 9V55M12 20.5L52 43.5M52 20.5L12 43.5"/><path d="M26 13L32 19L38 13M26 51L32 45L38 51M13 29L21 26L19 17M51 29L43 26L45 17M13 35L21 38L19 47M51 35L43 38L45 47" stroke-width="2.6"/>',
    berggrep:
        '<path d="M8 55L26 14L37 36L43 26L56 55Z" fill="F" fill-opacity=".18"/><path d="M22 47H29M27 38H34M21 30H27M35 46H42" stroke-width="5"/>',
    veihopp:
        '<path d="M12 52C20 44 12 38 22 34"/><path d="M22 34C34 6 48 14 48 30" stroke-dasharray="4 5"/><path d="M48 52C40 42 39 38 39 34C39 28 43 25 48 25C53 25 57 28 57 34C57 38 56 42 48 52Z" fill="F" fill-opacity=".4"/><circle cx="48" cy="34" r="2.5" fill="#fff"/>',
    vennekall:
        '<circle cx="21" cy="24" r="7" fill="F" fill-opacity=".4"/><circle cx="43" cy="24" r="7" fill="F" fill-opacity=".4"/><path d="M9 50C9 38 15 35 21 35C26 35 29 37 32 41C35 37 38 35 43 35C49 35 55 38 55 50"/><path d="M32 8V16M28 12H36" stroke-width="2.6"/>',
    lynslag: '<path d="M37 7L17 35H30L25 57L48 27H34Z" fill="F" fill-opacity=".5"/>',
    steinham:
        '<path d="M32 8L52 15V31C52 43 44 51 32 56C20 51 12 43 12 31V15Z" fill="F" fill-opacity=".35"/><path d="M12 27L26 31L32 8M26 31L23 52M26 31L41 36L52 23M41 36L38 53" stroke-width="2.2"/>',
};
const bildet = (f: Formel) => {
    const c = FORMLER[f].farge,
        svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${c}" stop-opacity=".62"/><stop offset=".62" stop-color="#2b2440"/><stop offset="1" stop-color="#15111f"/></radialGradient></defs><path d="M17 3L46 2L61 16L62 45L48 61L18 62L3 47L2 18Z" fill="url(#g)" stroke="#0d0a14" stroke-width="2.5"/><path d="M18.500 6L45 5L58 17.500L59 44" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.600"/><g transform="translate(6.400 6.400) scale(.8)" fill="none" stroke="${c}" stroke-width="7" stroke-opacity=".35" stroke-linecap="round" stroke-linejoin="round">${STREK[f]}</g><g transform="translate(6.400 6.400) scale(.8)" fill="none" stroke="#fffdf2" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round">${STREK[f]}</g></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg.replaceAll('"F"', `"${c}"`))}`;
};
export const FORMELBILDER: Record<string, string> = Object.fromEntries(
    FORMLENE.map((f) => [`formel:${f}`, bildet(f)])
);
