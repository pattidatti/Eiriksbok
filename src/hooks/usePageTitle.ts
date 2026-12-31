import { useEffect } from 'react';

export const NAVN = 'LærMeg';

/** Teksten i fanen, og overskriften i Google: «Rikssamlingen - LærMeg». */
export const usePageTitle = (title: string) => {
    useEffect(() => {
        document.title = title.includes(NAVN) ? title : `${title} - ${NAVN}`;
        return () => {
            document.title = NAVN;
        };
    }, [title]);
};
