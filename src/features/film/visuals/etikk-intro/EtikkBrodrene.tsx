import type { VisualProps } from '../../types';
import { FONT } from './felles';
import { Kort, Overskrift, Person, SvgFlate, Vis } from './Svg';

/**
 * De to brødrene som hjelper moren. Utenfra gjør de det samme (vasker, handler, prater).
 * Tankeboblene viser grunnen: den ene er glad i henne, den andre håper på arven.
 */

const A = 430;
const B = 1170;
const BUNN = 720;

function Aktiviteter({ x }: { x: number }) {
    return (
        <g>
            <Kort x={x} y={462} tekst="Vasker, handler, prater" str={34} farge="#f1f5f9" />
        </g>
    );
}

function Boble({ x, children }: { x: number; children: React.ReactNode }) {
    return (
        <g>
            <ellipse
                cx={x}
                cy={300}
                rx={130}
                ry={88}
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <circle cx={x + 10} cy={405} r={12} fill="#ffffff" stroke="#94a3b8" strokeWidth={3} />
            {children}
        </g>
    );
}

function Hjerte({ x, y }: { x: number; y: number }) {
    return (
        <path
            transform={`translate(${x} ${y}) scale(2.2)`}
            d="M 0 12 C -22 -4 -14 -22 0 -10 C 14 -22 22 -4 0 12 Z"
            fill="#dc2626"
        />
    );
}

function Mynter({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {[0, 1, 2, 3].map((i) => (
                <ellipse
                    key={i}
                    cx={x - 34}
                    cy={y + 30 - i * 14}
                    rx={30}
                    ry={11}
                    fill="#facc15"
                    stroke="#a16207"
                    strokeWidth={3}
                />
            ))}
            {[0, 1].map((i) => (
                <ellipse
                    key={i}
                    cx={x + 34}
                    cy={y + 30 - i * 14}
                    rx={30}
                    ry={11}
                    fill="#facc15"
                    stroke="#a16207"
                    strokeWidth={3}
                />
            ))}
        </g>
    );
}

export function EtikkBrodrene({ beat }: VisualProps) {
    const overskrift = [
        'To brødre hjelper moren',
        'Utenfra: helt likt',
        'Den ene: glad i henne',
        'Den andre: håper på arven',
        'Like mye verdt?',
        'Følgene eller sinnelaget?',
    ][Math.min(beat, 5)];
    const dempB = beat === 4;
    return (
        <SvgFlate bakgrunn="#f5efe4">
            <rect x={0} y={BUNN} width={1600} height={180} fill="#e7dcc6" />
            {/* Moren i stolen */}
            <g>
                <rect x={740} y={560} width={130} height={20} rx={8} fill="#92400e" />
                <rect x={850} y={430} width={22} height={150} rx={8} fill="#92400e" />
                <rect x={748} y={580} width={14} height={140} fill="#78350f" />
                <rect x={848} y={580} width={14} height={140} fill="#78350f" />
                <Person x={800} y={640} farge="#7c3aed" boyd skala={0.95} />
                <text
                    x={800}
                    y={BUNN + 60}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={700}
                    fill="#57534e"
                    style={FONT}
                >
                    Moren
                </text>
            </g>
            <Person x={A} y={BUNN} farge="#2563eb" skala={1.25} />
            <g opacity={dempB ? 0.4 : 1}>
                <Person x={B} y={BUNN} farge="#0f766e" skala={1.25} />
            </g>

            <Vis vis={beat >= 1}>
                <Aktiviteter x={A} />
                <Aktiviteter x={B} />
            </Vis>
            <Vis vis={beat >= 2}>
                <Boble x={A}>
                    <Hjerte x={A} y={290} />
                </Boble>
            </Vis>
            <Vis vis={beat >= 3}>
                <g opacity={dempB ? 0.4 : 1}>
                    <Boble x={B}>
                        <Mynter x={B} y={280} />
                    </Boble>
                </g>
            </Vis>
            <Vis vis={beat === 4}>
                <Kort
                    x={800}
                    y={300}
                    tekst="De fleste: nei"
                    str={42}
                    farge="#0f172a"
                    kant="#0f172a"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <Kort
                    x={800}
                    y={168}
                    tekst="Sinnelaget: hva vil de inni seg?"
                    str={32}
                    farge="#1d4ed8"
                    kant="#1d4ed8"
                    tekstFarge="#ffffff"
                />
                <Kort
                    x={800}
                    y={820}
                    tekst="Følgene: moren får hjelp uansett"
                    str={38}
                    farge="#0f766e"
                    kant="#0f766e"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Overskrift tekst={overskrift} />
        </SvgFlate>
    );
}
