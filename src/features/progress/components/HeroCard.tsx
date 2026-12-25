// Toppen av «Min læring»: hilsen, dager på rad og nivå, det ene neste steget,
// og dagens mål med avhuking fra dagens hendelser.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { PageTitle, Section } from '../../../components/ui/Headings';
import { PictureCard } from '../../../components/ui/PictureCard';
import { SplitBanner } from '../../../components/ui/SplitBanner';
import { ProgressBar, Stats } from '../../../components/ui/Stats';
import { levelProgress } from '../xp';
import { useCelebration } from '../useCelebration';
import { useCountUp } from './useCountUp';
import type { DailyGoal } from '../types';

export interface PrimaryAction {
    title: string;
    subtitle: string;
    link: string;
    image?: string;
}

// Fagkort i velkomstvarianten for helt nye elever.
export interface WelcomeSubject {
    subjectId: string;
    title: string;
    image?: string;
    link: string;
}

interface HeroCardProps {
    nickname: string | null;
    avatarEmoji: string;
    streak: number;
    streakAlive: boolean;
    bestStreak: number;
    freezes: number;
    multiplier: number;
    totalXp: number;
    badgeCount: number;
    primaryAction: PrimaryAction | null;
    goals: { goal: DailyGoal; progress: number }[];
    // Dagens gnistmål - gir ekstra XP og markeres med gnist og glød.
    bonusGoalId?: string | null;
    // Streaken lever, men dagens innsats er ikke i mål ennå.
    streakAtRisk?: boolean;
    onEditProfile: () => void;
    // Satt for helt nye elever - bytter heroen til en velkomstvariant.
    welcome?: WelcomeSubject[] | null;
}

// Nivå med strek mot neste. Et trykk viser fram nivået.
const LevelInline = ({ totalXp }: { totalXp: number }) => {
    const { level, into, needed } = levelProgress(totalXp);
    const shownXp = useCountUp(totalXp);
    const celebrate = useCelebration((s) => s.celebrate);
    return (
        <button
            type="button"
            onClick={() => celebrate({ type: 'levelup', level })}
            title="Vis fram nivået ditt"
            className="focus-ring w-56 rounded-lg text-left"
        >
            <span className="flex items-baseline justify-between gap-3">
                <span className="text-seksjon text-blekk">Nivå {level}</span>
                <span className="text-under text-dempet tabular-nums">
                    {shownXp.toLocaleString('nb-NO')} XP
                </span>
            </span>
            <span className="my-1.5 block">
                <ProgressBar value={into / needed} label={`Veien til nivå ${level + 1}`} />
            </span>
            <span className="block text-under text-dempet">
                {needed - into} XP til nivå {level + 1}
            </span>
        </button>
    );
};

// Avataren og navnet. Hele feltet åpner profilen.
const Greeting = ({
    nickname,
    avatarEmoji,
    onEditProfile,
    hello,
}: {
    nickname: string | null;
    avatarEmoji: string;
    onEditProfile: () => void;
    hello: string;
}) => (
    <div className="flex items-center gap-4">
        <span
            aria-hidden
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-band text-4xl"
        >
            {avatarEmoji}
        </span>
        <div className="min-w-0">
            <PageTitle>
                {hello}
                {nickname ? `, ${nickname}` : ''}!
            </PageTitle>
            <button
                type="button"
                onClick={onEditProfile}
                className="focus-ring mt-1 rounded text-under font-bold text-aksent hover:underline"
            >
                {nickname ? 'Endre navn og figur' : 'Velg navn og figur'}
            </button>
        </div>
    </div>
);

export const HeroCard = ({
    nickname,
    avatarEmoji,
    streak,
    streakAlive,
    bestStreak,
    freezes,
    multiplier,
    totalXp,
    badgeCount,
    primaryAction,
    goals,
    bonusGoalId = null,
    streakAtRisk = false,
    onEditProfile,
    welcome = null,
}: HeroCardProps) => {
    const shownStreak = streakAlive ? streak : 0;
    // Vis multiplikatoren bare når den faktisk gir noe (levende streak > 0).
    const showMultiplier = shownStreak > 0 && multiplier > 1;
    const countedStreak = useCountUp(shownStreak, 700, 200);

    // Mål som akkurat gikk fra uferdig til ferdig får hake-spring og gull-glød.
    // Guarded state-justering under render (React-dokumentert mønster):
    // ved sideinnlasting står alt ferdige stille, kun ekte overganger glør.
    const doneIds = goals
        .filter(({ goal, progress }) => progress >= goal.target)
        .map(({ goal }) => goal.id)
        .sort();
    const doneKey = doneIds.join(',');
    const [prevDoneKey, setPrevDoneKey] = useState<string | null>(null);
    const [glowIds, setGlowIds] = useState<string[]>([]);
    if (doneKey !== prevDoneKey) {
        const prevSet = new Set((prevDoneKey ?? '').split(','));
        setGlowIds(prevDoneKey === null ? [] : doneIds.filter((id) => !prevSet.has(id)));
        setPrevDoneKey(doneKey);
    }
    const justDone = (goalId: string): boolean => glowIds.includes(goalId);

    // Helt ny elev: hilsen og fagvalg i stedet for tall og mål.
    if (welcome) {
        return (
            <>
                <Greeting
                    nickname={nickname}
                    avatarEmoji={avatarEmoji}
                    onEditProfile={onEditProfile}
                    hello="Velkommen"
                />
                <Section title="Hvor vil du starte?">
                    <p className="-mt-2 text-lg text-dempet">
                        Velg et fag og les den første artikkelen. Da får du dine første poeng, og
                        denne siden begynner å fylle seg.
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
                        {welcome.map((subject) => (
                            <PictureCard
                                key={subject.subjectId}
                                to={subject.link}
                                title={subject.title}
                                image={subject.image}
                            />
                        ))}
                    </div>
                </Section>
            </>
        );
    }

    const extras = [
        showMultiplier &&
            `Du får ×${multiplier
                .toFixed(2)
                .replace(/\.?0+$/, '')
                .replace('.', ',')} XP fordi du øver hver dag.`,
        freezes > 0 &&
            `Du kan ta fri ${freezes === 1 ? 'én dag' : `${freezes} dager`} uten å miste rekka.`,
    ].filter(Boolean);

    return (
        <>
            <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
                    <Greeting
                        nickname={nickname}
                        avatarEmoji={avatarEmoji}
                        onEditProfile={onEditProfile}
                        hello="Hei"
                    />
                    <div className="flex flex-wrap items-start gap-x-9 gap-y-4">
                        <Stats
                            items={[
                                {
                                    value: (
                                        <>
                                            <span
                                                aria-hidden
                                                className={
                                                    shownStreak > 0 ? '' : 'opacity-50 grayscale'
                                                }
                                            >
                                                🔥
                                            </span>{' '}
                                            {countedStreak}
                                        </>
                                    ),
                                    label: shownStreak === 1 ? 'dag på rad' : 'dager på rad',
                                },
                                ...(bestStreak > shownStreak
                                    ? [{ value: bestStreak, label: 'rekord' }]
                                    : []),
                                { value: badgeCount, label: 'utmerkelser' },
                            ]}
                        />
                        <LevelInline totalXp={totalXp} />
                    </div>
                </div>
                {extras.length > 0 && <p className="text-under text-dempet">{extras.join(' ')}</p>}
            </div>

            {/* Neste steg - det viktigste på hele siden */}
            {primaryAction && (
                <SplitBanner label="Fortsett her" image={primaryAction.image}>
                    <p className="font-bold text-himmel">Fortsett her</p>
                    <h2 className="text-dor text-balance">{primaryAction.title}</h2>
                    <p className="mb-4 text-himmel">{primaryAction.subtitle}</p>
                    <Button to={primaryAction.link} variant="gul">
                        Fortsett
                    </Button>
                </SplitBanner>
            )}

            <Section title="Dagens mål">
                {/* Rekka er i fare: vennlig dytt, ikke alarm. */}
                {streakAtRisk && (
                    <p className="-mt-2 text-dempet">
                        Klarer du ett mål i dag, holder du rekka på {streak}{' '}
                        {streak === 1 ? 'dag' : 'dager'} i gang.
                    </p>
                )}
                {goals.length === 0 && (
                    <p className="text-dempet">Ingen mål i dag. Finn noe du har lyst til å lese!</p>
                )}
                <ul className="grid gap-3 lg:grid-cols-3">
                    {goals.map(({ goal, progress }) => {
                        const done = progress >= goal.target;
                        const isBonus = goal.id === bonusGoalId;
                        return (
                            <li key={goal.id}>
                                <Link
                                    to={goal.link}
                                    className={`pressable focus-ring group flex h-full min-h-18 items-center gap-3.5 rounded-rad px-4 py-3 text-blekk no-underline transition-colors ${
                                        done
                                            ? 'bg-side ring-2 ring-linje ring-inset'
                                            : 'bg-band hover:bg-valgt'
                                    } ${justDone(goal.id) ? 'animate-goal-glow' : ''}`}
                                >
                                    <span
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                            done ? 'bg-blekk text-white' : 'border-2 border-blekk'
                                        }`}
                                    >
                                        {done && (
                                            <motion.span
                                                initial={justDone(goal.id) ? { scale: 0 } : false}
                                                animate={{ scale: 1 }}
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 300,
                                                    damping: 12,
                                                }}
                                                className="flex"
                                            >
                                                <Check
                                                    aria-label="Ferdig"
                                                    className="h-4.5 w-4.5"
                                                />
                                            </motion.span>
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span
                                            className={`block font-bold ${done ? 'text-dempet' : 'group-hover:underline'}`}
                                        >
                                            {goal.label}
                                        </span>
                                        {!done && (goal.target > 1 || isBonus) && (
                                            <span className="block text-sm text-dempet">
                                                {[
                                                    goal.target > 1 &&
                                                        `${progress} av ${goal.target}`,
                                                    isBonus && 'Gir ekstra XP',
                                                ]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </Section>
        </>
    );
};
