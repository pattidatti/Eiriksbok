/** Snø som faller, eller tåke som driver over marka. Bare til pynt, og tegnet av nettleseren alene. */
import type { Kart } from './typer';

export function Vaer({
    kart,
    letter = 0,
}: {
    kart: Kart;
    /** 0-1: så mye av tåka har lettet. */ letter?: number;
}) {
    if (kart.vaer !== 'snoe' && kart.vaer !== 'taake') return null;
    return (
        <div
            className={`fh-vaer fh-${kart.vaer}`}
            style={{ opacity: 1 - letter * 0.65 }}
            aria-hidden="true"
        />
    );
}
