// Det som ligger oppå spillet mens du spiller. Hver del følger bare sine egne tall.

import { Beroring } from './beroring';
import { Skattelapp } from './skattelapp';
import { urolig, useFramme, useVelg } from './brukspill';
import { Byggerad } from './byggerad';
import { Falt, Nivaafeiring, Nivaopp, Sjef, Sted, Varsler, Vink } from './skjerm/beskjeder';
import { Byhint } from './skjerm/byhint';
import { Chat } from './skjerm/chat';
import { Folge } from './skjerm/folge';
import { Evnelinje } from './skjerm/evnelinje';
import { Bruk, Knapper, Rop } from './skjerm/knapper';
import { Dybde, Kompass } from './skjerm/kompass';
import { Lagestrek } from './skjerm/lagestrek';
import { Temmer } from './skjerm/temmer';
import { Kanten, Liv, Maal, Skilt } from './skjerm/topp';
import { harFaatt } from './regler/spiller';
import type { Spill } from './spill';
import { gevinst } from './stand';
import { Viser } from './viser';
import { Bakkelapper } from './skjerm/bakkelapper';

export const Hud = ({
    s,
    ikon,
    beroring,
}: {
    s: Spill;
    ikon: Record<string, string>;
    beroring: boolean;
}) => {
    const flyr = useVelg(s, (q) => q.tavle.s.flyr),
        vindu = useVelg(s, (q) => q.tavle.s.vindu === 'speil'),
        kjempe = useVelg(s, (q) => !!q.tavle.s.sjef),
        bygger = useVelg(s, (q) => !!q.tavle.s.bygger),
        iHula = useVelg(s, (q) => !!q.tavle.s.rom),
        roper = useVelg(s, (q) => q.tavle.s.rop),
        tips = useVelg(s, (q) => q.tavle.s.tips),
        nede = useVelg(s, (q) => !!q.tavle.s.fall),
        lager = useVelg(s, (q) => !!q.tavle.s.lager),
        temmer = useVelg(s, (q) => q.temming.paa),
        kart = useVelg(s, (q) => harFaatt(q.sp, 'kart')),
        slaass = useFramme(s, () => 0, urolig, 0),
        stort = useVelg(s, (q) => gevinst(q.tavle.s)),
        skatt = useVelg(s, (q) => q.tavle.s.skatt),
        klasser = [
            beroring && 'beroring',
            flyr && 'flyr',
            vindu && 'speiler',
            vindu && 'bak',
            stort && 'gevinst',
            skatt && 'fikk-skatt',
            slaass && 'slaass',
            nede && 'nede',
            kjempe && 'kamp',
            bygger && 'bygger',
        ];
    return (
        <>
            <div className={`taake-hud ${klasser.filter(Boolean).join(' ')}`}>
                {flyr === 'ny' && (
                    <div className="taake-tittel">
                        <strong>Eventyrmarka</strong>
                    </div>
                )}
                {(flyr === 'tur' || flyr === 'land') && (
                    <div className="taake-tur">
                        {flyr === 'land' && <strong>Tåkelandet</strong>}
                        <span>{beroring ? 'Trykk for å hoppe over' : 'Hopp over med en tast'}</span>
                    </div>
                )}
                <Kanten s={s} />
                <div className="taake-topp">
                    <Liv s={s} ikon={ikon} />
                    <Skilt s={s} />
                    {!kjempe && !bygger && <Maal s={s} ikon={ikon} />}
                </div>
                {iHula ? <Dybde s={s} /> : !kjempe && kart && <Kompass s={s} />}
                <Viser s={s} ikon={ikon} />
                <Knapper s={s} beroring={beroring} />
                <Byhint s={s} beroring={beroring} />
                <Folge s={s} beroring={beroring} />
                {!flyr && <Chat s={s} beroring={beroring} />}
                <Sjef s={s} />
                <Sted s={s} ikon={ikon} />
                {skatt && <Skattelapp q={skatt} />}
                <Nivaopp s={s} />
                <Nivaafeiring s={s} />
                {!vindu && !nede && <Bakkelapper s={s} ikon={ikon} />}
                <Varsler s={s} ikon={ikon} />
                {!vindu && <Temmer s={s} beroring={beroring} />}
                {roper && !vindu && <Rop s={s} beroring={beroring} />}
                {tips && !vindu && <div className="taake-tips">{tips}</div>}
                {bygger && !vindu && <Byggerad s={s} ikon={ikon} beroring={beroring} />}
                {!beroring && !lager && <Vink s={s} />}
                {!vindu && !bygger && !nede && !lager && <Bruk s={s} beroring={beroring} />}
                {!vindu && <Lagestrek s={s} ikon={ikon} />}
                {!bygger && <Evnelinje s={s} ikon={ikon} beroring={beroring} />}
                {beroring && !vindu && !nede && !temmer && <Beroring s={s} ikon={ikon} />}
                <Falt s={s} />
            </div>
        </>
    );
};
