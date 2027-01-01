// Små, flate figurer til labbene. Tegnes inni en annen svg, med føttene i (0, 0).

export function Figur({
    drakt,
    kant = '#fff',
    hode = 'haar',
    skjold,
}: {
    drakt: string;
    kant?: string;
    hode?: 'haar' | 'krans' | 'hjelm' | 'krone' | 'skaut';
    skjold?: string;
}) {
    return (
        <g>
            <path d="M-9 -6 V0 M9 -6 V0" stroke="#8a5a3a" strokeWidth="6" strokeLinecap="round" />
            <path d="M-20 -6 Q-23 -50 -13 -62 H13 Q23 -50 20 -6 Z" fill={drakt} />
            <path d="M-13 -62 Q10 -42 20 -6 H10 Q2 -38 -17 -50 Z" fill={kant} opacity="0.85" />
            <circle cx="0" cy="-76" r="15" fill="#e2ab82" />
            <circle cx="-5" cy="-76" r="1.8" fill="#3a2417" />
            <circle cx="5" cy="-76" r="1.8" fill="#3a2417" />
            {hode === 'haar' && (
                <path d="M-15 -78 Q-14 -95 0 -94 Q14 -95 15 -78 Q0 -88 -15 -78Z" fill="#4a2f1d" />
            )}
            {hode === 'skaut' && (
                <path
                    d="M-16 -70 Q-19 -97 0 -96 Q19 -97 16 -70 Q11 -88 0 -87 Q-11 -88 -16 -70Z"
                    fill="#b5713c"
                />
            )}
            {hode === 'krans' && (
                <>
                    <path
                        d="M-15 -78 Q-14 -95 0 -94 Q14 -95 15 -78 Q0 -88 -15 -78Z"
                        fill="#9b958c"
                    />
                    <path
                        d="M-16 -80 Q0 -92 16 -80"
                        stroke="#5f9a4b"
                        strokeWidth="5"
                        fill="none"
                        strokeLinecap="round"
                    />
                </>
            )}
            {hode === 'krone' && (
                <>
                    <path
                        d="M-15 -78 Q-14 -92 0 -91 Q14 -92 15 -78 Q0 -86 -15 -78Z"
                        fill="#4a2f1d"
                    />
                    <path
                        d="M-15 -86 L-17 -106 L-7 -96 L0 -110 L7 -96 L17 -106 L15 -86 Z"
                        fill="#ffd34d"
                        stroke="#b98500"
                        strokeWidth="1.5"
                    />
                </>
            )}
            {hode === 'hjelm' && (
                <>
                    <path
                        d="M-16 -72 V-82 Q-14 -96 0 -96 Q14 -96 16 -82 V-72 L11 -76 V-82 H-11 V-76 Z"
                        fill="#aeb7c6"
                    />
                    <path d="M-12 -95 Q0 -112 12 -95 Z" fill="#c8452f" />
                </>
            )}
            {skjold && (
                <>
                    <rect
                        x="-17"
                        y="-52"
                        width="34"
                        height="46"
                        rx="7"
                        fill={skjold}
                        stroke="#ffd34d"
                        strokeWidth="2.5"
                    />
                    <circle cx="0" cy="-29" r="5.5" fill="#ffd34d" />
                </>
            )}
        </g>
    );
}
