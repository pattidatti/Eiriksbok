// Det som ligger oppå spillet mens du spiller. Hver del følger bare sine egne tall.

import { Beroring } from './beroring';
import { useVelg } from './brukspill';
import { Byggerad } from './byggerad';
import { Nivaopp, Sjef, Sted, Varsler, Vink } from './skjerm/beskjeder';
import { Belte, Bruk, Folge, Knapper, Rop } from './skjerm/knapper';
import { Dybde, Kompass } from './skjerm/kompass';
import { Liv, Maal, Skilt } from './skjerm/topp';
import type { Spill } from './spill';
import { Viser } from './viser';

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
        vindu = useVelg(s, (q) => q.tavle.s.vindu),
        kjempe = useVelg(s, (q) => !!q.tavle.s.sjef),
        bygger = useVelg(s, (q) => !!q.tavle.s.bygger),
        iHula = useVelg(s, (q) => !!q.tavle.s.rom),
        roper = useVelg(s, (q) => q.tavle.s.rop),
        tips = useVelg(s, (q) => q.tavle.s.tips),
        slaatt = useVelg(s, (q) => q.tavle.s.slaatt),
        klasser = [
            beroring && 'beroring',
            flyr && 'flyr',
            vindu === 'speil' && 'speiler',
            vindu && 'bak',
            kjempe && 'kamp',
            bygger && 'bygger',
        ];
    return (
        <div className={`taake-hud ${klasser.filter(Boolean).join(' ')}`}>
            {flyr === 'ny' && (
                <div className="taake-tittel">
                    <strong>Tåkelandet</strong>
                </div>
            )}
            <div className="taake-topp">
                <Liv s={s} />
                <Skilt s={s} />
                {!kjempe && !bygger && <Maal s={s} ikon={ikon} />}
            </div>
            {iHula ? <Dybde s={s} /> : !kjempe && <Kompass s={s} />}
            <Viser s={s} ikon={ikon} />
            <Knapper s={s} beroring={beroring} />
            <Folge s={s} beroring={beroring} />
            <Sjef s={s} />
            <Sted s={s} />
            <Nivaopp s={s} ikon={ikon} />
            <Varsler s={s} ikon={ikon} />
            {roper && !vindu && <Rop s={s} beroring={beroring} />}
            {tips && !vindu && <div className="taake-tips">{tips}</div>}
            {bygger && !vindu && <Byggerad s={s} ikon={ikon} beroring={beroring} />}
            {!beroring && <Vink s={s} />}
            {!vindu && !bygger && <Bruk s={s} beroring={beroring} />}
            {!bygger && <Belte s={s} ikon={ikon} beroring={beroring} />}
            {slaatt && (
                <div className="taake-slaatt">
                    <strong>Du falt</strong>
                    <span>Noen bærer deg hjem.</span>
                </div>
            )}
            {beroring && !vindu && <Beroring s={s} ikon={ikon} />}
        </div>
    );
};
