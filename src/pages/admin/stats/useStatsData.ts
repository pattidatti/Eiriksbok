// Ett abonnement for hele dashbordet.
//
// Hver panel-komponent kunne lyttet for seg, men da ville seks paneler åpnet
// seks strømmer mot de samme nodene. Her lyttes det én gang, og panelene får
// ferdig normaliserte tall som props.

import { useEffect, useMemo, useState } from 'react';
import { ref, onValue, query, orderByKey, startAt, limitToLast } from 'firebase/database';
import { db } from '../../../lib/firebase';
import { useManifest } from '../../../hooks/useManifest';
import {
    byggDagsserie,
    byggFilmrader,
    byggSideregister,
    byggSiderader,
    sisteDager,
    tomStats,
    type DagPunkt,
    type FilmRad,
    type RaaStats,
    type SideRad,
} from './statsModel';
import { fraNullpunkt, NULLPUNKT } from './nullpunkt';

// Hvor mange dager trendene tegner.
const DAGER_TILBAKE = 120;

// Søkeloggen er en push-liste som bare vokser. Panelene bruker den til «siste
// søk» og «mest søkt», og begge svarer på hva elevene leter etter nå - ikke i
// fjor. Hele listen ville vært en nedlasting som ble tyngre for hver uke.
// Den fulle oversikten over hva som mangler ligger uansett i `zero_hits`,
// som er tellere og ikke en logg.
const SOK_TILBAKE = 500;

export interface StatsData {
    raa: RaaStats;
    siderader: SideRad[];
    filmrader: FilmRad[];
    serie: DagPunkt[];
    dager: string[];
    laster: boolean;
}

export const useStatsData = (): StatsData => {
    const { data: manifest } = useManifest();
    const [alt, setRaa] = useState<RaaStats>(tomStats);
    const raa = useMemo(() => fraNullpunkt(alt), [alt]);
    const [laster, setLaster] = useState(true);

    useEffect(() => {
        const sett = <K extends keyof RaaStats>(noekkel: K) => (snap: { val: () => unknown }) => {
            setRaa((forrige) => ({
                ...forrige,
                [noekkel]: (snap.val() as RaaStats[K]) ?? ({} as RaaStats[K]),
            }));
        };

        // Totalene summeres fra dagsbøttene, så alt fra nullpunktet må hentes.
        const dagligQuery = query(ref(db, 'analytics/daily'), orderByKey(), startAt(NULLPUNKT));

        const abonnementer = [
            onValue(dagligQuery, (snap) => {
                sett('daily')(snap);
                setLaster(false);
            }),
            onValue(ref(db, 'analytics/reading_time'), sett('readingTime')),
            onValue(ref(db, 'analytics/unique_users'), sett('uniqueUsers')),
            onValue(ref(db, 'analytics/active_users'), sett('activeUsers')),
            onValue(
                query(ref(db, 'analytics/searches'), limitToLast(SOK_TILBAKE)),
                sett('searches')
            ),
            onValue(ref(db, 'analytics/games/hangman'), sett('hangman')),
        ];

        // Dashbordet skal ikke stå og laste i evighet om en node er tom eller
        // utilgjengelig - etter fem sekunder viser vi det vi har.
        const nodutgang = setTimeout(() => setLaster(false), 5000);

        return () => {
            clearTimeout(nodutgang);
            abonnementer.forEach((av) => av());
        };
    }, []);

    const register = useMemo(() => byggSideregister(manifest), [manifest]);
    const siderader = useMemo(() => byggSiderader(raa, register), [raa, register]);
    const dager = useMemo(() => sisteDager(DAGER_TILBAKE), []);
    const serie = useMemo(() => byggDagsserie(raa, dager), [raa, dager]);
    const filmrader = useMemo(() => byggFilmrader(raa, register), [raa, register]);

    return { raa, siderader, filmrader, serie, dager, laster };
};
