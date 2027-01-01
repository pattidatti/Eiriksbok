// Tegnene på knappene. Pennestreker i samme farge som teksten rundt, så de passer både i lufta og på papir.

import type { ReactNode } from 'react';

const TEGN = {
    sekk: (
        <>
            <path
                d="M9.4 11.4C7.4 15 6.7 21.2 7.5 26.8C12 28.6 20.3 28.3 24.7 26.6C25.3 21 24.6 15 22.5 11"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2.1"
            />
            <path
                d="M9.2 11.6C12 9.5 19.6 9.1 22.8 11.2C23.6 14.8 21 18.3 16.2 18.5C11 18.5 8.4 15.2 9.2 11.6Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="1.8"
            />
            <path d="M12.3 9.7C11.4 3.6 19.8 3.3 19.7 9.3" fill="none" strokeWidth="2" />
            <path d="M14.5 16.6H17.9L17.7 21.6H14.4Z" fill="none" strokeWidth="1.6" />
            <path d="M10.8 24.2C14 25 18.4 25 21.5 24" fill="none" strokeWidth="1.4" />
        </>
    ),
    kart: (
        <>
            <path
                d="M4 8.6L12 5.4L20.2 8.9L28.2 5.8L27.8 23.7L20 26.9L12.2 23.4L4.2 26.3Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path d="M12.1 5.8L12.3 23.2M20.2 9.2L20 26.5" fill="none" strokeWidth="1.3" />
            <path
                d="M7.2 20.6C8.8 15 12.6 19.8 15 15.6S19 14 21.2 12.4"
                fill="none"
                strokeWidth="1.8"
                strokeDasharray="2.4 2.6"
            />
            <path d="M22.2 9.8L25.6 13.4M25.8 9.6L22 13.6" fill="none" strokeWidth="2" />
        </>
    ),
    prat: (
        <>
            <path
                d="M5 6.2C11 4.2 22 4.4 27 6.4C29.6 10 29.4 16.6 27 20.2C23 21.8 18.4 22 14.6 21.6L8.2 27.4L8.8 20.8C6.6 20.6 5.6 20.2 4.8 19.6C2.8 15.8 3 9.6 5 6.2Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path d="M9.4 11.4L22.8 11M9.6 15.8L18.4 15.6" fill="none" strokeWidth="1.8" />
        </>
    ),
    rop: (
        <>
            <path
                d="M4.3 17.8C7.6 23.4 17.6 22.4 19.6 7.6L27.8 10.6C26.4 24.6 12 31.2 4.6 22.8C2.8 20.6 3 18.6 4.3 17.8Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path
                d="M19.4 7.8C19.8 5.6 28.4 8.4 27.9 10.7C27.2 12.6 19 10.2 19.4 7.8Z"
                fill="none"
                strokeWidth="1.8"
            />
            <path d="M12.6 18.6L16 25.4M9.6 19.6L11.6 25.8" fill="none" strokeWidth="1.4" />
            <path
                d="M22.4 4.2L23.6 1.6M27.2 5L29.6 2.8M29.6 8.6L31.6 8"
                fill="none"
                strokeWidth="1.6"
            />
        </>
    ),
    meny: (
        <>
            <path
                d="M16 11.2C19 11 21 13.2 20.9 16C20.8 19 18.8 20.9 16 20.8C13 20.8 11.1 18.8 11.2 16C11.2 13.2 13.2 11.2 16 11.2Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path
                d="M16 4.4L16.1 8M16 24L15.9 27.6M4.4 16.1L8 16M24 16L27.6 15.9M7.9 7.7L10.4 10.4M21.7 21.8L24.2 24.2M24.2 7.8L21.6 10.4M10.4 21.6L7.8 24.1"
                fill="none"
                strokeWidth="2.4"
            />
        </>
    ),
    hammer: (
        <>
            <path
                d="M14.6 13.6L18 13.8L17.1 28.6C16 29.4 14 29.3 13 28.6Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="1.9"
            />
            <path
                d="M5.2 10C8 5.2 13.2 3.8 21.4 4.8L21.3 13.6C15.4 14.6 9.6 13.8 8.2 12.8Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path
                d="M21.4 4L26.6 4.2L26.4 14.2L21.3 14.2Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
        </>
    ),
    folk: (
        <>
            <path
                d="M3.4 27.4C3 18.6 19 18.4 18.8 27.2"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2.1"
            />
            <path
                d="M11 7.4C14 7.3 15.9 9.4 15.8 12.2C15.8 15 13.8 17 11.1 17C8.3 17 6.3 14.9 6.4 12.1C6.4 9.4 8.3 7.4 11 7.4Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path
                d="M21.4 9.4C24 9.4 25.6 11.1 25.5 13.4C25.4 15.8 23.8 17.4 21.5 17.4C20 17.4 18.8 16.8 18 15.7M20.8 20.4C25.6 19.8 28.8 22.4 28.7 26.8"
                fill="none"
                strokeWidth="1.9"
            />
        </>
    ),
    hjerte: (
        <>
            <path
                d="M16 27.4C6 20.6 3.2 15 4.6 10.2C6.2 5 12.8 4.2 16 9.8C18.8 4.2 25.8 4.8 27.4 10C28.8 15 26 20.4 16 27.4Z"
                fill="none"
                strokeWidth="2.2"
                className="fyll"
            />
        </>
    ),
    mynt: (
        <>
            <path
                d="M16 4.2C23 4.1 27.9 9.2 27.8 16C27.8 23 22.8 27.9 16 27.8C9 27.8 4.1 22.8 4.2 16C4.2 9 9.2 4.2 16 4.2Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path
                d="M16 9.4L17.8 14.2L22.6 16L17.8 17.8L16 22.6L14.2 17.8L9.4 16L14.2 14.2Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="1.6"
            />
        </>
    ),
    sol: (
        <>
            <path
                d="M16 10.4C19.4 10.3 21.7 12.8 21.6 16C21.6 19.4 19.2 21.7 16 21.6C12.6 21.6 10.3 19.2 10.4 16C10.4 12.6 12.8 10.4 16 10.4Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
            <path
                d="M16 3.4V6.6M16 25.4V28.6M3.4 16H6.6M25.4 16H28.6M7.2 7.1L9.4 9.4M22.6 22.6L24.9 24.8M24.8 7.2L22.6 9.4M9.4 22.6L7.1 24.9"
                fill="none"
                strokeWidth="2"
            />
        </>
    ),
    maane: (
        <>
            <path
                d="M20.6 5A11.8 11.8 0 1 0 27.4 20.4A9.8 9.8 0 0 1 20.6 5Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
        </>
    ),
    seng: (
        <>
            <path
                d="M3.6 7.4L3.8 25.8M28.6 17L28.4 25.8M3.8 21.8H28.4"
                fill="none"
                strokeWidth="2.4"
            />
            <path
                d="M12.6 21V14.6C19 13.6 27.4 14.4 28.4 18V21.4"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="1.9"
            />
            <path
                d="M5 17.4C6 14.8 10.6 14.8 11.6 17.4C10.6 20 6 20 5 17.4Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="1.7"
            />
        </>
    ),
    lukk: (
        <>
            <path
                d="M8.4 8.2C13 12.8 19 19 23.8 23.9M23.7 8.1C18.8 13 13 19 8.2 23.8"
                fill="none"
                strokeWidth="3.6"
            />
        </>
    ),
    hake: (
        <>
            <path
                d="M6 17.4C8.6 19.4 10.8 21.8 12.8 24.4C16 17.6 20.4 12 26.4 7.4"
                fill="none"
                strokeWidth="3.6"
            />
        </>
    ),
    tilbake: (
        <>
            <path
                d="M27 16.4C20 15.6 13 15.8 6 16M13.6 7.4C11.4 10.6 8.8 13.4 5.4 16C8.6 18.6 11.4 21.4 13.6 24.8"
                fill="none"
                strokeWidth="3"
            />
        </>
    ),
    venstre: (
        <path d="M20.5 6.4C16.6 9.4 13 12.6 10.4 16C13.2 19.4 16.6 22.8 20.8 25.6" fill="none" />
    ),
    hoyre: (
        <path d="M11.5 6.4C15.4 9.4 19 12.6 21.6 16C18.8 19.4 15.4 22.8 11.2 25.6" fill="none" />
    ),
    pluss: (
        <>
            <path d="M16 5.4L16.2 26.6M5.4 16.2L26.6 16" fill="none" strokeWidth="3.4" />
        </>
    ),
    minus: (
        <>
            <path d="M5.4 16.2L26.6 16" fill="none" strokeWidth="3.4" />
        </>
    ),
    vri: (
        <>
            <path
                d="M26 17.6C25.4 23.2 20.8 27 15.6 26.6C9.8 26.2 5.6 21.6 6 16C6.4 10 11.4 6 17 6.4C19 6.6 20.8 7.4 22.4 8.6M23 2.6L23.2 9.2L16.6 9"
                fill="none"
                strokeWidth="3"
            />
        </>
    ),
    angre: (
        <>
            <path
                d="M12 6.2L5.2 12.8L12.2 19.2M5.6 12.8C10 12.4 14.4 12.4 18.8 12.6C28.6 13.2 28.4 26.4 18.6 26.4L12.4 26.2"
                fill="none"
                strokeWidth="3"
            />
        </>
    ),
    hopp: (
        <>
            <path
                d="M7.2 16.6L16 7.4L24.8 16.4M7.2 26L16 16.8L24.8 25.8"
                fill="none"
                strokeWidth="3.4"
            />
        </>
    ),
    rull: (
        <>
            <path
                d="M3.4 12.2C9 11.6 14 11.8 19 12C25 11.8 24.8 4 19.4 4.4C17.4 4.6 16.4 6 16.6 7.6M3.6 18.4L25 18.6C30.6 19 29.4 27.6 24.2 26.6C22.6 26.2 21.8 25 22 23.6M4 24.8C7.4 24.4 10.8 24.4 14 24.8"
                fill="none"
                strokeWidth="2.7"
            />
        </>
    ),
    dyr: (
        <>
            <path
                d="M11.2 26.8C6.4 20.4 5.4 5.4 16 5.4C26.6 5.4 25.6 20.4 20.8 26.8"
                fill="none"
                strokeWidth="4.6"
            />
            <path d="M8.4 27.6H13.4M18.6 27.6H23.6" fill="none" strokeWidth="2.6" />
        </>
    ),
    laas: (
        <>
            <path d="M9.8 14.4C8.4 2.4 23.4 2.2 22.2 14.2" fill="none" strokeWidth="2.4" />
            <path
                d="M6.2 14.4C12.6 13.8 19.4 13.8 25.8 14.4C26.4 18.8 26.2 23.2 25.6 27.6C19 28.4 13 28.4 6.4 27.6C5.8 23.2 5.8 18.8 6.2 14.4Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2.1"
            />
            <path d="M16 19V23.6" fill="none" strokeWidth="3" />
        </>
    ),
    riv: (
        <>
            <path
                d="M9 4.4L12.2 3.4L20.4 27.8L17 29Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="1.8"
            />
            <path
                d="M13.4 5C19.4 2.6 25.6 5.6 27.6 13C23.6 11.2 19 12.6 16.2 14.4Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2"
            />
        </>
    ),
    finn: (
        <>
            <path
                d="M16 4.2C23 4.1 27.9 9.2 27.8 16C27.8 23 22.8 27.9 16 27.8C9 27.8 4.1 22.8 4.2 16C4.2 9 9.2 4.2 16 4.2Z"
                fill="none"
                strokeWidth="2"
            />
            <path
                d="M16 7L19 16L16 25L13 16Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="1.7"
            />
            <path d="M13.4 16H18.6" fill="none" strokeWidth="1.4" />
        </>
    ),
    lupe: (
        <>
            <path
                d="M13.4 4.4C18.8 4.3 22.6 8.2 22.5 13.4C22.5 18.7 18.6 22.5 13.3 22.4C8.1 22.4 4.3 18.6 4.4 13.4C4.4 8.2 8.2 4.4 13.4 4.4Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2.2"
            />
            <path d="M20 20.2L27.4 27.6" fill="none" strokeWidth="3.4" />
        </>
    ),
    terning: (
        <>
            <path
                d="M5.4 5.6C12.4 4.8 19.6 4.8 26.6 5.4C27.2 12.4 27.2 19.6 26.6 26.6C19.6 27.2 12.4 27.2 5.4 26.6C4.8 19.6 4.8 12.6 5.4 5.6Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2.1"
            />
            <path
                d="M10.6 10.6V10.7M21.4 10.6V10.7M16 16V16.1M10.6 21.4V21.5M21.4 21.4V21.5"
                fill="none"
                strokeWidth="4"
            />
        </>
    ),
    torg: (
        <>
            <path
                d="M5 13L8.2 5.4L24 5L27 13C26 17 21 17 19.7 13C18.5 17 13.5 17 12.3 13C11 17 6 17 5 13Z"
                fill="currentColor"
                fillOpacity="0.2"
                strokeWidth="2.1"
            />
            <path d="M8 16.4V27.2M24 16.4V27M6.4 21.6H25.6" fill="none" strokeWidth="2.1" />
        </>
    ),
    hus: (
        <>
            <path
                d="M7.4 14.4V27.2H24.6V14.4"
                fill="currentColor"
                fillOpacity="0.2"
                strokeWidth="2.1"
            />
            <path d="M3.8 16.4L16 5L28.2 16.4" fill="none" strokeWidth="2.3" />
            <path d="M13.4 27V19.6H18.6V27" fill="none" strokeWidth="1.8" />
        </>
    ),
    sverd: (
        <>
            <path d="M6.2 5.6L21.4 21.2M25.8 5.6L10.6 21.2" fill="none" strokeWidth="2.4" />
            <path d="M17.8 24.4L24.6 17.8M14.2 24.4L7.4 17.8" fill="none" strokeWidth="2.1" />
            <path d="M22 22L26 26.4M10 22L6 26.4" fill="none" strokeWidth="2.6" />
        </>
    ),
    flagg: (
        <>
            <path d="M8.4 28.4V4" fill="none" strokeWidth="2.4" />
            <path
                d="M8.6 5C14 2.6 18 8.4 26 5.4L22.8 11L26.4 16.6C18.4 19.4 14 13.8 8.6 16.4Z"
                fill="currentColor"
                fillOpacity="0.22"
                strokeWidth="2.1"
            />
        </>
    ),
    deg: (
        <>
            <circle
                cx="16"
                cy="9.6"
                r="5.2"
                fill="currentColor"
                fillOpacity="0.18"
                strokeWidth="2.1"
            />
            <path
                d="M6.2 27.4C6.6 20 10.4 17.4 16 17.4S25.4 20 25.8 27.4Z"
                fill="currentColor"
                fillOpacity="0.18"
                strokeWidth="2.1"
            />
        </>
    ),
    bok: (
        <>
            <path
                d="M16 8.4C12.4 5.6 8 5.2 3.8 6.4V25C8 23.8 12.4 24.2 16 27C19.6 24.2 24 23.8 28.2 25V6.4C24 5.2 19.6 5.6 16 8.4Z"
                fill="currentColor"
                fillOpacity="0.18"
                strokeWidth="2.1"
            />
            <path d="M16 8.6V26.6" fill="none" strokeWidth="1.8" />
        </>
    ),
    naal: (
        <>
            <path
                d="M16 29C9.4 20.4 6.4 16.6 6.4 12.2C6.4 6.8 10.6 3 16 3C21.4 3 25.6 6.8 25.6 12.2C25.6 16.6 22.6 20.4 16 29Z"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2.1"
            />
            <path
                d="M16 9C18 9 19.2 10.2 19.2 12.2C19.2 14.2 18 15.4 16 15.4C14 15.4 12.8 14.2 12.8 12.2C12.8 10.2 14 9 16 9Z"
                fill="none"
                strokeWidth="1.9"
            />
        </>
    ),
    // Et løp fram mot et treff.
    stormlop: (
        <>
            <path d="M3 10H12M2 16H14M4 22H12" fill="none" strokeWidth="2.6" />
            <path d="M16 7L28 16L16 25L19 16Z" fill="currentColor" strokeWidth="2" />
        </>
    ),
    // Et sprang i bue, og klinga rett ned.
    fallhugg: (
        <>
            <path
                d="M3 21C4 9 11 4 19 5"
                fill="none"
                strokeWidth="2.4"
                strokeDasharray="3.500 3.500"
            />
            <path d="M20 4H27M23.500 4V9" fill="none" strokeWidth="2.800" />
            <path d="M20.600 9H26.400L23.500 24Z" fill="currentColor" strokeWidth="2" />
            <path
                d="M14 28H30M17 23.500L15 21.500M29 23.500L31 21.500"
                fill="none"
                strokeWidth="2.400"
            />
        </>
    ),
    // Et bredt sveip som deler alt foran seg.
    flerrehugg: (
        <>
            <path d="M3 21C6 8 21 3 29 12C22 9 12 12 3 21Z" fill="currentColor" strokeWidth="2" />
            <path
                d="M6 27C12 19 22 17 29 20M13 29C17 25.500 23 24.500 28 26"
                fill="none"
                strokeWidth="2.400"
            />
        </>
    ),
    // En pil som har dratt et tau opp på kanten.
    taupil: (
        <>
            <path d="M18 9H30M18 9V15M18 9L8 3" fill="none" strokeWidth="2.800" />
            <path d="M8 3L14 2.500M8 3L10 8.500" fill="none" strokeWidth="2.400" />
            <path
                d="M18 12C12 15 15 19 11 21C7 23.500 11 27 7 30"
                fill="none"
                strokeWidth="2.400"
            />
        </>
    ),
    // En bok med en rune på permen.
    svartbok: (
        <>
            <path
                d="M7 5.500C7 4 8 3.500 9.500 3.500H25V25H9.500C8 25 7 25.800 7 27C7 28.300 8 29 9.500 29H25"
                fill="currentColor"
                fillOpacity="0.16"
                strokeWidth="2.200"
            />
            <path d="M7 6V27" fill="none" strokeWidth="2.200" />
            <path d="M16 8V20.500M12 9.500L16 13.500L20 9.500" fill="none" strokeWidth="2.400" />
        </>
    ),
    // Noe tungt i bakken, og det spruter til sidene.
    bakkesmell: (
        <>
            <path d="M16 3V17M10 12L16 19L22 12" fill="none" strokeWidth="3" />
            <path
                d="M3 27H29M7 22L3 18M25 22L29 18M11 24L10 21M21 24L22 21"
                fill="none"
                strokeWidth="2.4"
            />
        </>
    ),
    // En pil som står i bakken, med en ring rundt.
    bindepil: (
        <>
            <path d="M25 3L15 23M21 3L25 3L27 8" fill="none" strokeWidth="2.6" />
            <path d="M12 19L14 26L20 23Z" fill="currentColor" strokeWidth="1.6" />
            <path d="M8 23C3 24.5 5 29 16 29C27 29 29 24.5 24 23" fill="none" strokeWidth="2.4" />
        </>
    ),
} satisfies Record<string, ReactNode>;
export type Tegnet = keyof typeof TEGN;

export const Tegn = ({ n, className = '' }: { n: Tegnet; className?: string }) => (
    <svg
        viewBox="0 0 32 32"
        className={`tegn ${n} ${className}`}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {TEGN[n]}
    </svg>
);
