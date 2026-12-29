// Går noe galt i ett vindu, skal ikke hele spillet falle. Da lukkes vinduet, og eleven spiller videre.

import { Component, type ReactNode } from 'react';
import type { Spill } from './spill';

export class Vern extends Component<{ s: Spill; children: ReactNode }, { feil: boolean }> {
    state = { feil: false };
    static getDerivedStateFromError() {
        return { feil: true };
    }
    componentDidCatch(feil: unknown) {
        const { s } = this.props;
        console.error('Et vindu i Tåkelandet falt ut', feil);
        s.vindu(null);
        s.tavle.si('Det vinduet virket ikke akkurat nå. Prøv igjen.', 'varsel');
    }
    render() {
        return this.state.feil ? null : this.props.children;
    }
}
