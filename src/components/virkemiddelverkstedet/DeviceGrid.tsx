import type { WorkshopMode } from '../../data/virkemiddelverkstedet/types';
import { devices } from '../../data/virkemiddelverkstedet/devices';
import { useVirkemiddelStore } from '../../stores/useVirkemiddelStore';
import { Section } from '../ui/Headings';
import { DeviceCard } from './DeviceCard';

interface DeviceGridProps {
    mode: WorkshopMode;
    onSelectDevice: (deviceId: string) => void;
}

const GROUPS = [
    { id: 'virkemiddel', title: 'Virkemidler' },
    { id: 'analyse', title: 'Slik undersøker du en tekst' },
] as const;

export const DeviceGrid = ({ mode, onSelectDevice }: DeviceGridProps) => {
    const { getDeviceProgress, getApplyDeviceProgress } = useVirkemiddelStore();
    const getProgress = mode === 'analyser' ? getDeviceProgress : getApplyDeviceProgress;

    return (
        <>
            {GROUPS.map((group) => (
                <Section key={group.id} title={group.title}>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {devices
                            .filter((d) => d.category === group.id)
                            .map((device) => (
                                <DeviceCard
                                    key={device.id}
                                    device={device}
                                    mode={mode}
                                    progress={getProgress(device.id)}
                                    onClick={() => onSelectDevice(device.id)}
                                />
                            ))}
                    </div>
                </Section>
            ))}
        </>
    );
};
