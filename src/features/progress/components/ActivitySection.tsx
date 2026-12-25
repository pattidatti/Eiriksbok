// Historikk: ukesoppsummering, aktivitetskalender (GitHub-stil) og
// XP-graf over de siste 30 dagene.

import { useMemo, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
} from 'chart.js';
import { Section } from '../../../components/ui/Headings';
import { addDays, todayLocal } from '../../../utils/reviewScheduler';
import type { DayStats } from '../types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const WEEKS_IN_CALENDAR = 16;

// Chart.js tegner på canvas og kan ikke lese klasser. Fargene hentes fra temaet.
const themeColor = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();

interface ActivitySectionProps {
    dayLog: Record<string, DayStats>;
}

// Mandag i uka som inneholder gitt dag
const mondayOf = (day: string): string => {
    const [y, m, d] = day.split('-').map(Number);
    const date = new Date(y, m - 1, d, 12);
    const weekday = (date.getDay() + 6) % 7; // 0 = mandag
    return addDays(day, -weekday);
};

const intensityClass = (activities: number): string => {
    if (activities === 0) return 'bg-pille';
    if (activities <= 2) return 'bg-himmel';
    if (activities <= 5) return 'bg-indigo-400';
    return 'bg-aksent';
};

export const ActivitySection = ({ dayLog }: ActivitySectionProps) => {
    const today = todayLocal();
    const [chartColors] = useState(() => ({
        line: themeColor('aksent'),
        fill: themeColor('band'),
        text: themeColor('dempet'),
        grid: themeColor('linje'),
    }));

    const { weekXp, weekActivities } = useMemo(() => {
        const monday = mondayOf(today);
        let xp = 0;
        let activities = 0;
        for (let i = 0; i < 7; i++) {
            const day = addDays(monday, i);
            if (day > today) break;
            const stats = dayLog[day];
            if (stats) {
                xp += stats.xp;
                activities += stats.activities;
            }
        }
        return { weekXp: xp, weekActivities: activities };
    }, [dayLog, today]);

    // Kalender: WEEKS_IN_CALENDAR uker, kolonne = uke, rad = ukedag
    const calendarWeeks = useMemo(() => {
        const thisMonday = mondayOf(today);
        const weeks: { day: string; activities: number }[][] = [];
        for (let w = WEEKS_IN_CALENDAR - 1; w >= 0; w--) {
            const monday = addDays(thisMonday, -7 * w);
            const week: { day: string; activities: number }[] = [];
            for (let d = 0; d < 7; d++) {
                const day = addDays(monday, d);
                week.push({ day, activities: day > today ? -1 : (dayLog[day]?.activities ?? 0) });
            }
            weeks.push(week);
        }
        return weeks;
    }, [dayLog, today]);

    const chart = useMemo(() => {
        const labels: string[] = [];
        const data: number[] = [];
        for (let i = 29; i >= 0; i--) {
            const day = addDays(today, -i);
            labels.push(`${Number(day.slice(8))}.${Number(day.slice(5, 7))}.`);
            data.push(dayLog[day]?.xp ?? 0);
        }
        return { labels, data };
    }, [dayLog, today]);

    const weekText = `Denne uka: ${weekXp} XP og ${weekActivities} ${weekActivities === 1 ? 'aktivitet' : 'aktiviteter'}.`;

    // Ny elev: 16 uker tomme ruter og en flat graf demotiverer. Vis heller en
    // vennlig start-tilstand - og ikke montér Chart.js i det hele tatt
    // (sparer arbeid på svake Chromebooks).
    const activeDays = Object.keys(dayLog).length;
    if (activeDays < 5) {
        const last7 = Array.from({ length: 7 }, (_, i) => {
            const day = addDays(today, i - 6);
            return { day, active: (dayLog[day]?.activities ?? 0) > 0 };
        });
        return (
            <Section title="Aktiviteten din">
                <p className="-mt-2 text-dempet">
                    Hver dag du øver, får du en blå rute.
                    {weekXp > 0 && ` ${weekText}`}
                </p>
                <div className="flex items-center gap-2">
                    {last7.map(({ day, active }) => (
                        <div
                            key={day}
                            className={`h-9 w-9 rounded-mini ${active ? 'bg-aksent' : 'bg-pille'}`}
                        />
                    ))}
                </div>
            </Section>
        );
    }

    return (
        <Section title="Aktiviteten din">
            <p className="-mt-2 text-dempet">{weekText}</p>
            <div className="grid gap-x-12 gap-y-6 lg:grid-cols-2">
                {/* Kalender */}
                <div>
                    <p className="mb-2 font-bold text-blekk">Siste {WEEKS_IN_CALENDAR} uker</p>
                    <div className="flex gap-[3px]">
                        {calendarWeeks.map((week, wi) => (
                            <div
                                key={wi}
                                className="flex flex-col gap-[3px] flex-1 animate-cell-in"
                                style={{ animationDelay: `${wi * 30}ms` }}
                            >
                                {week.map(({ day, activities }) => (
                                    <div
                                        key={day}
                                        title={
                                            activities >= 0
                                                ? `${day}: ${activities} ${activities === 1 ? 'aktivitet' : 'aktiviteter'}`
                                                : undefined
                                        }
                                        className={`aspect-square rounded-[3px] ${
                                            activities < 0
                                                ? 'bg-transparent'
                                                : intensityClass(activities)
                                        }`}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-1.5 mt-2 text-sm text-dempet">
                        <span>Mindre</span>
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-pille" />
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-himmel" />
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-indigo-400" />
                        <span className="w-2.5 h-2.5 rounded-[3px] bg-aksent" />
                        <span>Mer</span>
                    </div>
                </div>

                {/* XP-graf */}
                <div>
                    <p className="mb-2 font-bold text-blekk">XP siste 30 dager</p>
                    <div className="h-36">
                        <Line
                            data={{
                                labels: chart.labels,
                                datasets: [
                                    {
                                        data: chart.data,
                                        borderColor: chartColors.line,
                                        backgroundColor: chartColors.fill,
                                        fill: true,
                                        tension: 0.35,
                                        pointRadius: 0,
                                        pointHitRadius: 8,
                                    },
                                ],
                            }}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } },
                                scales: {
                                    x: {
                                        grid: { display: false },
                                        ticks: {
                                            maxTicksLimit: 6,
                                            font: { size: 13 },
                                            color: chartColors.text,
                                        },
                                    },
                                    y: {
                                        beginAtZero: true,
                                        grid: { color: chartColors.grid },
                                        ticks: {
                                            maxTicksLimit: 4,
                                            font: { size: 13 },
                                            color: chartColors.text,
                                        },
                                    },
                                },
                            }}
                        />
                    </div>
                </div>
            </div>
        </Section>
    );
};
