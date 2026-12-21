// Tall fra før målingen ble ryddet inneholder roboter og testkjøringer. Totalene i
// databasen kan ikke renses, så dashbordet regner dem på nytt fra dagsbøttene.
// Ingenting slettes.

import type { RaaStats } from './statsModel';

/** Første hele dag med ren måling. */
export const NULLPUNKT = '2026-12-22';

const legg = (ut: Record<string, number>, inn: Record<string, number> | undefined) => {
    for (const [k, v] of Object.entries(inn ?? {})) ut[k] = (ut[k] ?? 0) + v;
};

/** Summerer poster med tallfelt, også nøstede (film/{side}/scener/{n}). */
const leggDypt = (ut: Record<string, unknown>, inn: object | undefined) => {
    for (const [k, v] of Object.entries(inn ?? {})) {
        if (typeof v === 'number') ut[k] = ((ut[k] as number) ?? 0) + v;
        else if (typeof v === 'string') ut[k] = v;
        else if (v) leggDypt((ut[k] ??= {}) as Record<string, unknown>, v as object);
    }
};

export const fraNullpunkt = (raa: RaaStats, fra: string = NULLPUNKT): RaaStats => {
    const start = new Date(`${fra}T00:00:00`).getTime();
    const etter = <T>(poster: Record<string, T>, tid: (p: T) => number | undefined) =>
        Object.fromEntries(Object.entries(poster).filter(([, p]) => (tid(p) ?? 0) >= start));

    const ut: RaaStats = {
        ...raa,
        views: {},
        daily: {},
        clock: {},
        devices: {},
        browsers: {},
        activity: {},
        quiz: {},
        film: {},
        zeroHits: {},
        readingTime: {},
        searches: etter(raa.searches, (s) => s.timestamp),
        hangman: etter(raa.hangman, (h) => h.timestamp),
        uniqueUsers: etter(raa.uniqueUsers, (u) => u.lastSeen),
    };

    for (const [side, malinger] of Object.entries(raa.readingTime)) {
        const nye = etter(malinger, (m) => m.timestamp);
        if (Object.keys(nye).length) ut.readingTime[side] = nye;
    }

    for (const [dag, rad] of Object.entries(raa.daily)) {
        if (dag < fra) continue;
        ut.daily[dag] = rad;
        legg(ut.views, rad.sider);
        legg((ut.clock[String(new Date(`${dag}T12:00:00`).getDay())] ??= {}), rad.timer);
        legg(ut.devices, rad.enheter);
        legg(ut.browsers, rad.nettlesere);
        legg(ut.activity, rad.kinds);
        leggDypt(ut.quiz as Record<string, unknown>, rad.quiz);
        leggDypt(ut.film as Record<string, unknown>, rad.film);
        leggDypt(ut.zeroHits as Record<string, unknown>, rad.utenTreff);
    }
    return ut;
};
