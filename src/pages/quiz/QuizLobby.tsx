import { useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/TextField';
import { ToolPage } from '../../components/ui/ToolPage';
import { db } from '../../lib/firebase';
import { ref, get, set, child } from 'firebase/database';
import { useNavigate } from 'react-router-dom';

export function QuizLobby() {
    const [pin, setPin] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [joining, setJoining] = useState(false);
    const navigate = useNavigate();

    const joinGame = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setJoining(true);

        if (!pin || !name) {
            setError('Skriv både kode og kallenavn.');
            setJoining(false);
            return;
        }

        try {
            const roomRef = ref(db, `rooms/${pin}`);
            const snapshot = await get(roomRef);

            if (snapshot.exists()) {
                const playerId = `${name.replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`;

                await set(child(roomRef, `players/${playerId}`), {
                    name: name,
                    score: 0,
                    status: 'active',
                });

                sessionStorage.setItem('quiz_player_id', playerId);
                sessionStorage.setItem('quiz_room_pin', pin);

                navigate(`/quiz-battle/play/${pin}`);
            } else {
                setError('Vi finner ikke noe spill med den koden. Sjekk tallene.');
            }
        } catch (err) {
            console.error(err);
            setError('Vi fikk ikke koblet deg til. Sjekk nettet og prøv igjen.');
        } finally {
            setJoining(false);
        }
    };

    const [showAdminInput, setShowAdminInput] = useState(false);
    const [adminPwd, setAdminPwd] = useState('');

    const openAdmin = () => {
        if (adminPwd === 'admin123') {
            navigate('/quiz-battle/admin-999');
        } else {
            alert('Feil passord');
            setShowAdminInput(false);
            setAdminPwd('');
        }
    };

    return (
        <ToolPage
            to="/quiz-battle"
            text="Skriv koden læreren viser på skjermen, og velg et kallenavn."
        >
            <form onSubmit={joinGame} className="flex w-full max-w-md flex-col gap-5">
                <TextField
                    label="Kode"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    placeholder="0000"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="h-20! text-center text-5xl! tracking-[0.3em] tabular-nums"
                />
                <TextField
                    label="Kallenavn"
                    autoComplete="off"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                {error && (
                    <p role="alert" className="rounded-rad bg-rose-50 p-4 font-bold text-rose-900">
                        {error}
                    </p>
                )}
                <Button type="submit" disabled={joining} className="min-h-14 text-lg!">
                    {joining ? 'Kobler til...' : 'Bli med'}
                </Button>
            </form>

            {showAdminInput ? (
                <div className="flex max-w-md items-end gap-3">
                    <div className="min-w-0 flex-1">
                        <TextField
                            label="Passord for lærere"
                            type="password"
                            autoFocus
                            value={adminPwd}
                            onChange={(e) => setAdminPwd(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') openAdmin();
                                if (e.key === 'Escape') setShowAdminInput(false);
                            }}
                        />
                    </div>
                    <Button variant="rolig" onClick={openAdmin}>
                        Åpne
                    </Button>
                </div>
            ) : (
                <div>
                    <Button variant="rolig" size="liten" onClick={() => setShowAdminInput(true)}>
                        Jeg er lærer
                    </Button>
                </div>
            )}
        </ToolPage>
    );
}
