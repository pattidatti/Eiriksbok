// Profildialog: velg kallenavn og avatar. Avatarer låses opp med nivå.

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Lock } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { AVATARS } from '../avatars';
import { useProgressStore } from '../useProgressStore';
import { levelForXp } from '../xp';

interface ProfileDialogProps {
    open: boolean;
    onClose: () => void;
}

export const ProfileDialog = ({ open, onClose }: ProfileDialogProps) => {
    const profile = useProgressStore((s) => s.profile);
    const totalXp = useProgressStore((s) => s.totalXp);
    const setNickname = useProgressStore((s) => s.setNickname);
    const setAvatar = useProgressStore((s) => s.setAvatar);
    const level = levelForXp(totalXp);

    const [name, setName] = useState(profile.nickname ?? '');

    const handleSave = () => {
        setNickname(name);
        onClose();
    };

    // Rett i body, ellers legger toppmenyen seg over.
    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-blekk/50"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.92, y: 16, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.92, y: 16, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 26 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Profilen din"
                        className="max-h-full w-full max-w-md overflow-y-auto rounded-flate bg-side p-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-seksjon text-blekk">Profilen din</h2>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-full hover:bg-band transition-colors"
                                aria-label="Lukk"
                            >
                                <X className="w-5 h-5 text-dempet" />
                            </button>
                        </div>

                        <label htmlFor="kallenavn" className="mb-1.5 block font-bold text-blekk">
                            Kallenavn
                        </label>
                        <input
                            id="kallenavn"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value.slice(0, 20))}
                            placeholder="Hva skal vi kalle deg?"
                            className="focus-ring mb-5 h-12 w-full rounded-full border-2 border-blekk px-5 font-medium text-blekk placeholder:text-dempet"
                        />

                        <p className="font-bold text-blekk">Figur</p>
                        <p className="mb-2.5 text-under text-dempet">
                            Du får flere når du når et nytt nivå.
                        </p>
                        <div className="grid grid-cols-4 gap-2 mb-5">
                            {AVATARS.map((avatar) => {
                                const isLocked = level < avatar.unlockLevel;
                                const isSelected = profile.avatarId === avatar.id;
                                return (
                                    <button
                                        key={avatar.id}
                                        disabled={isLocked}
                                        onClick={() => setAvatar(avatar.id)}
                                        title={
                                            isLocked
                                                ? `Låses opp på nivå ${avatar.unlockLevel}`
                                                : avatar.label
                                        }
                                        className={`relative aspect-square focus-ring rounded-rad flex items-center justify-center text-3xl transition-colors ${
                                            isSelected
                                                ? 'bg-valgt ring-3 ring-aksent'
                                                : isLocked
                                                  ? 'bg-band opacity-50 grayscale cursor-not-allowed'
                                                  : 'bg-band hover:bg-valgt'
                                        }`}
                                    >
                                        {avatar.emoji}
                                        {isLocked && (
                                            <span className="absolute bottom-0.5 right-0.5 flex items-center gap-0.5 bg-white rounded-md px-1 text-xs font-bold text-blekk">
                                                <Lock className="w-2.5 h-2.5" />
                                                {avatar.unlockLevel}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <Button onClick={handleSave} className="w-full">
                            Lagre
                        </Button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};
