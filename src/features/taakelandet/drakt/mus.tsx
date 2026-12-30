// Ei mus tegnet i blekk, der den knappen det gjelder, lyser. Brukes i vinkene ute og i boka.
//   <Mus lyser="hoyre" />            høyre knapp lyser
//   <Mus lyser="venstre" drar />     og ei pil viser at du skal dra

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
