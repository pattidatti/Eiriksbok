import React from 'react';
import { Band } from '../components/ui/Band';
import { Button } from '../components/ui/Button';
import { ComparisonPage } from '../features/comparison/ComparisonPage';
import { philosophyConfig } from '../features/comparison/configs';

export const PhilosophyComparisonPage: React.FC = () => {
    return (
        <ComparisonPage
            config={philosophyConfig}
            footerExtra={() => (
                <Band
                    title="Møt filosofene"
                    text="Snakk med tenkerne og finn ut hva du selv mener."
                >
                    <Button to="/krle/filosofi/odyssey">Gå til Odysseen</Button>
                </Band>
            )}
        />
    );
};
