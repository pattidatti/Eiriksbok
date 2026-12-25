import React, { useState } from 'react';
import { Button } from './ui/Button';
import { PageTitle } from './ui/Headings';
import { TextField } from './ui/TextField';

const ADMIN_PASSWORD = 'admin'; // Simple hardcoded password for now

interface AdminGuardProps {
    children: React.ReactNode;
}

export const AdminGuard: React.FC<AdminGuardProps> = ({ children }) => {
    // Leses én gang når komponenten monteres. Som effect ble første render alltid
    // vist som «ikke innlogget», slik at admin så et glimt av login-skjemaet.
    const [isAuthenticated, setIsAuthenticated] = useState(
        () => sessionStorage.getItem('admin_authenticated') === 'true'
    );
    const [password, setPassword] = useState('');
    const [error, setError] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            sessionStorage.setItem('admin_authenticated', 'true');
            setIsAuthenticated(true);
            setError(false);
        } else {
            setError(true);
            setPassword('');
        }
    };

    if (isAuthenticated) {
        return <>{children}</>;
    }

    return (
        <div className="mx-auto flex max-w-md flex-col gap-7 px-4 pt-10 pb-18">
            <PageTitle text="Skriv passordet for å komme inn.">For lærere</PageTitle>
            <form onSubmit={handleLogin} className="flex flex-col gap-5">
                <TextField
                    label="Passord"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={error}
                    autoFocus
                />
                {error && (
                    <p role="alert" className="rounded-rad bg-rose-50 p-4 font-bold text-rose-900">
                        Feil passord. Prøv igjen.
                    </p>
                )}
                <Button type="submit">Logg inn</Button>
            </form>
        </div>
    );
};
