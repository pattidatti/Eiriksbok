// Overskrifta i boka.

/** Tittelen, med den første bokstaven i et rødt felt. */
export const Tittel = ({ children }: { children: string }) => (
    <h2
        aria-label={children}
        className={children.length > 15 ? 'langt' : children.length > 10 ? 'middels' : ''}
    >
        <span className="initial">{children[0]}</span>
        {children.slice(1)}
    </h2>
);
