import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export interface TimelineEvent {
    year?: string;
    date?: string;
    title: string;
    description: string;
    link?: string;
}

interface TimelineComponentProps {
    events: TimelineEvent[];
    title?: string;
    compact?: boolean;
}

export const TimelineComponent: React.FC<TimelineComponentProps> = ({
    events = [],
    title,
    compact = false,
}) => {
    if (compact) {
        return (
            <div className="py-2">
                {title && <h3 className="mb-3 text-kort text-blekk">{title}</h3>}
                <ol className="flex flex-col gap-4 border-l-2 border-linje pl-4">
                    {events.map((event, index) => {
                        const displayDate = event.year || event.date;
                        const linkClass =
                            'focus-ring rounded font-bold text-blekk no-underline hover:underline';
                        return (
                            <li key={index} className="relative text-under">
                                <span className="absolute top-1.5 -left-[1.4375rem] h-3 w-3 rounded-full border-2 border-side bg-blekk" />
                                {displayDate && (
                                    <span className="block text-sm text-dempet">{displayDate}</span>
                                )}
                                {!event.link ? (
                                    <span className="font-bold text-blekk">{event.title}</span>
                                ) : event.link.startsWith('http') ? (
                                    <a
                                        href={event.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={linkClass}
                                    >
                                        {event.title}
                                    </a>
                                ) : (
                                    <Link to={event.link} className={linkClass}>
                                        {event.title}
                                    </Link>
                                )}
                                <p className="text-sm text-dempet">{event.description}</p>
                            </li>
                        );
                    })}
                </ol>
            </div>
        );
    }

    return (
        <div className="my-10">
            {title && <h3 className="mb-6 text-center text-seksjon text-blekk">{title}</h3>}

            <div className="relative">
                {/* Vertical Line */}
                <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-linje transform md:-translate-x-1/2" />

                <div className="space-y-6 md:space-y-10">
                    {events.map((event, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.4, delay: index * 0.05 }}
                            className={`relative flex flex-col md:flex-row ${
                                index % 2 === 0 ? 'md:flex-row-reverse' : ''
                            }`}
                        >
                            {/* Dot on the line */}
                            <div className="absolute left-4 md:left-1/2 w-3 h-3 bg-blekk rounded-full transform -translate-x-1/2 mt-5 z-10 hidden md:block" />

                            {/* Content */}
                            <div className="ml-12 md:ml-0 md:w-1/2 md:px-8 group">
                                <div
                                    className={`relative p-5 rounded-bilde bg-band ${
                                        index % 2 === 0 ? 'md:text-left' : 'md:text-right'
                                    }`}
                                >
                                    {(event.year || event.date) && (
                                        <span className="mb-1 block text-sm text-dempet">
                                            {event.year || event.date}
                                        </span>
                                    )}
                                    <h4 className="text-lg font-bold text-text-main mb-2 ">
                                        {event.title}
                                    </h4>
                                    <p className="text-text-muted text-sm leading-relaxed">
                                        {event.description}
                                    </p>
                                </div>
                            </div>

                            {/* Empty space for the other side */}
                            <div className="md:w-1/2" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};
