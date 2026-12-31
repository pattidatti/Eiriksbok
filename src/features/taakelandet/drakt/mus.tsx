// Ei mus tegnet i blekk, der den knappen det gjelder, lyser. Brukes i vinkene ute og i boka.
//   <Mus lyser="hoyre" />            høyre knapp lyser
//   <Mus lyser="venstre" drar />     og ei pil viser at du skal dra
//   <Trackpad />                    to fingre som glir

export type Museknapp = 'venstre' | 'hoyre' | 'begge';
const VENSTRE =
        'M21.2 3.6C12.4 3.4 6.6 8.6 6.2 17.4C6.1 20.2 6.2 22.4 6.4 24.2C11.4 23.5 16.4 23.3 21.2 23.4Z',
    HOYRE =
        'M23.4 3.6C32.4 3.6 37.8 8.8 38.2 17.6C38.3 20.4 38.2 22.6 38 24.3C33 23.6 28.2 23.3 23.4 23.4Z';
export const Mus = ({
    lyser,
    drar = false,
    className = '',
}: {
    lyser?: Museknapp;
    drar?: boolean;
    className?: string;
}) => (
    <svg
        viewBox="0 0 44 56"
        className={`taake-mus ${className}`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path
            className="skall"
            d="M22.2 3.4C32.6 3.2 38.2 9.2 38.4 19.4C38.6 25 38.4 30.4 37.8 35.6C36.8 45.6 31.4 51.8 22 51.8C12.8 51.8 7.4 45.8 6.4 35.8C5.8 30.4 5.7 25 6 19.2C6.4 9.2 12 3.4 22.2 3.4Z"
            strokeWidth="2.3"
        />
        {lyser !== 'hoyre' && lyser && <path className="lys" d={VENSTRE} />}
        {lyser !== 'venstre' && lyser && <path className="lys to" d={HOYRE} />}
        <path
            d="M22.3 3.8C22 10.4 22.4 17 22.2 23.6M6.6 24C16.8 22.8 27.4 22.9 37.8 24"
            strokeWidth="1.9"
        />
        <path d="M22.2 9.6C21.9 11.6 22.4 13.6 22.2 15.8" strokeWidth="4.4" />
        {drar && (
            <path
                className="drar"
                d="M13.4 38.6C18.8 37.4 25 37.4 30.8 38.6M16.6 34.8C15.4 36 14.2 37.4 13 38.7C14.4 39.8 15.8 41 17.2 42.4M27.6 34.8C28.8 36 30 37.4 31.2 38.7C29.8 39.8 28.4 41 27 42.4"
                strokeWidth="2"
            />
        )}
    </svg>
);
/** En trackpad med to fingre som glir bortover. */
export const Trackpad = ({ className = '' }: { className?: string }) => (
    <svg
        viewBox="0 0 64 56"
        className={`taake-mus taake-trackpad ${className}`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path
            className="skall"
            d="M8.4 5.2C24 4.2 40 4.3 55.8 5.1C59 5.3 60.4 7 60.6 10C61.3 22 61.2 34 60.5 46C60.3 49.2 58.8 50.7 55.6 50.9C40 51.8 24 51.7 8.6 50.8C5.4 50.6 3.8 49 3.6 45.9C2.9 34 2.9 22 3.6 10.2C3.8 7 5.3 5.4 8.4 5.2Z"
            strokeWidth="2.3"
        />
        <path
            className="lys"
            d="M20.6 50.6C20.4 40 20.4 30 20.8 20.6C21 12.6 30.2 12.6 30.4 20.6C30.7 30 30.7 40 30.5 51.4Z"
        />
        <path
            className="lys to"
            d="M33.4 51.4C33.2 39 33.2 28 33.6 17.6C33.8 9.6 43 9.6 43.2 17.6C43.5 28 43.5 39 43.3 50.8Z"
        />
        <path
            className="drar"
            d="M15.4 28.2C13.4 28 11.6 28 9.6 28.3M13.4 24C12 25.4 10.8 26.8 9.4 28.3C10.8 29.7 12.2 31 13.6 32.4M48.6 28.2C50.6 28 52.4 28 54.4 28.3M50.6 24C52 25.4 53.2 26.8 54.6 28.3C53.2 29.7 51.8 31 50.4 32.4"
            strokeWidth="2.4"
        />
    </svg>
);
