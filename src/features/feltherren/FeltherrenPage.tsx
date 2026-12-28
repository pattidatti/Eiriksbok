// Feltherren (`/oving/feltherren`): et spill i fullskjerm. Menyen, øvelsene og slagene
// ligger på samme bord. Designet: docs/Design documents/minigames/feltherren-blueprint.md

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLayout } from '../../context/LayoutContext';
import { useProgressStore } from '../progress/useProgressStore';
import type { Dom } from './dom';
import { fullskjerm } from './fullskjerm';
import { gradFor } from './grader';
import { etterSeier, nyttFelttog, slagFor, velgVei, type Bytte, type Felttog } from './felttog';
import { FelttogKart } from './FelttogKart';
import { lagreFelttog, lagreFriSeier, lagreStjerner, lesFelttog, lesStjerner } from './lagring';
import { aapneLyd } from './lyd';
import { ANTALL, Meny } from './Meny';
import { SKOLEN } from './skolen';
import { lagFrittSlag, SLAG, type SlagData } from './slagene';
import { Slagmark, type Oppdrag } from './Slagmark';

/** Fritt slag blir vanskeligere for hver andre seier. */
const nyttFrittSlag = (seire: number): SlagData =>
    lagFrittSlag(
        Math.floor(Math.random() * 1e6),
        seire < 2 ? 'svak' : seire < 4 ? 'jevn' : 'sterk',
        seire + 1
    );

const forsteUklare = (stjerner: Record<string, number>) => {
    const i = [...SKOLEN.map((l) => `skole-${l.id}`), ...SLAG.map((s) => s.id)].findIndex(
        (id) => !stjerner[id]
    );
    return i < 0 ? ANTALL - 1 : i;
};

export function FeltherrenPage() {
    const { setHideHeader } = useLayout();
    const navigate = useNavigate();
    const [stjerner, setStjerner] = useState(lesStjerner);
    const [spill, setSpill] = useState<{ nr: number; runde: number; oppdrag: Oppdrag } | null>(
        null
    );

    const [felttog, setFelttog] = useState<Felttog>(() => lesFelttog() ?? nyttFelttog());
    const [paaTog, setPaaTog] = useState(false);
    /** Slaget står fast mens det spilles, selv om felttoget går videre ved seier. */
    const [togslag, setTogslag] = useState<SlagData | null>(null);
    const [bytte, setBytte] = useState<Bytte | null>(null);
    const settFelttog = (f: Felttog) => {
        setFelttog(f);
        lagreFelttog(f);
    };

    useEffect(() => {
        setHideHeader(true);
        return () => {
            setHideHeader(false);
            void fullskjerm(false);
        };
    }, [setHideHeader]);

    useEffect(aapneLyd, []);

    const aapne = (nr: number) => {
        const n = Math.min(nr, ANTALL - 1);
        const leksjon = SKOLEN[n];
        const data = SLAG[n - SKOLEN.length] ?? nyttFrittSlag(lesStjerner()['fri-seire'] ?? 0);
        setSpill((s) => ({
            nr: n,
            runde: (s?.runde ?? 0) + 1,
            oppdrag: leksjon ? { leksjon } : { data },
        }));
    };

    const lagre = (id: string, title: string, dom?: Dom) => {
        const antall = dom?.stjerner ?? 1;
        const foer = gradFor(lesStjerner());
        if (id === 'fritt') lagreFriSeier();
        const alle = lagreStjerner(id, antall);
        setStjerner(alle);
        useProgressStore.getState().recordActivity({
            kind: 'practice-game',
            activityId: `feltherren/${id}`,
            subjectId: 'historie',
            score: dom && antall / 3,
            title: `Feltherren: ${title}`,
        });
        const naa = gradFor(alle);
        return naa.nr > foer.nr ? naa.navn : undefined;
    };

    if (togslag)
        return (
            <Slagmark
                key={`tog-${togslag.id}`}
                data={togslag}
                onVant={(dom, slag) => {
                    const grad = lagre(togslag.id, togslag.navn, dom);
                    const [neste, fikk] = etterSeier(felttog, slag!, dom!.stjerner);
                    settFelttog(neste);
                    setBytte(fikk);
                    return grad;
                }}
                onNeste={() => setTogslag(null)}
                onMeny={() => setTogslag(null)}
            />
        );
    if (paaTog)
        return (
            <FelttogKart
                felttog={felttog}
                bytte={bytte}
                onVelg={(nr) => settFelttog(velgVei(felttog, nr))}
                onSlag={() => setTogslag(slagFor(felttog))}
                onNytt={() => {
                    setBytte(null);
                    settFelttog(nyttFelttog());
                }}
                onMeny={() => setPaaTog(false)}
            />
        );
    if (!spill)
        return (
            <Meny
                stjerner={stjerner}
                neste={forsteUklare(stjerner)}
                onSpill={aapne}
                onFelttog={() => {
                    setBytte(null);
                    setPaaTog(true);
                }}
                paaFelttog={felttog.etappe > 0 || felttog.valgt !== undefined}
                onUt={() => navigate('/spill')}
            />
        );
    const { leksjon, data } = spill.oppdrag;
    return (
        <Slagmark
            key={spill.runde}
            {...spill.oppdrag}
            onVant={(dom) =>
                leksjon
                    ? lagre(`skole-${leksjon.id}`, leksjon.navn)
                    : lagre(data!.id, data!.navn, dom)
            }
            onNeste={() => aapne(spill.nr + 1)}
            onMeny={() => setSpill(null)}
        />
    );
}
